import { sb } from '../../config/supabase';
import { Product } from '../../types/product';
import { ProductService } from '../../services/productService';
import { SaveDraftPOPayload } from '../../services/purchasingService';
import { getProductPurchasePriceTHB } from '../../utils/pricing';

export interface ROPItemAlert {
  product: Product;
  current_stock: number;
  factory_stock: number;
  reorder_point: number;
  safety_stock: number;
  moq: number;
  pack_size: number;
  suggested_qty: number;
  unit_cost: number; // ราคา Min
  estimated_cost: number;
  urgency: 'CRITICAL' | 'WARNING' | 'NORMAL';
}

export interface SupplierPOSuggestion {
  supplier_id: string | null;
  supplier_name: string;
  total_items: number;
  total_units: number;
  total_investment: number;
  items: ROPItemAlert[];
}

export class ROPEngine {
  /**
   * Calculates ROP alert and suggested purchase quantity for a single product.
   */
  static calculateProductROP(p: Product): ROPItemAlert | null {
    const stock = Number(p.stock_qty) || 0;
    const factoryStock = Number(p.factory_stock) || 0;
    const minSafety = Number(p.min_safety_stock_qty) || 0;
    const manualRop = p.manual_reorder_point !== null && p.manual_reorder_point !== undefined 
      ? Number(p.manual_reorder_point) 
      : null;

    // Determine reorder threshold: manual ROP takes priority, then min_safety, default fallback 3
    const ropThreshold = manualRop !== null ? manualRop : (minSafety > 0 ? minSafety : 3);

    // Only alert if current shop stock is at or below threshold
    if (stock > ropThreshold) {
      return null;
    }

    const moq = Math.max(1, Number(p.moq) || 1);
    const packSize = Math.max(1, Number(p.pack_size) || 1);
    const targetStock = Math.max(ropThreshold * 2, moq, 10);
    const deficit = Math.max(1, targetStock - stock);

    // Round up to nearest pack size and meet MOQ
    let qty = Math.max(deficit, moq);
    if (packSize > 1) {
      qty = Math.ceil(qty / packSize) * packSize;
    }

    const unitCost = getProductPurchasePriceTHB(p);
    const estimatedCost = Math.round(qty * unitCost * 100) / 100;

    let urgency: ROPItemAlert['urgency'] = 'NORMAL';
    if (stock <= 0 && factoryStock <= 0) {
      urgency = 'CRITICAL';
    } else if (stock <= 0) {
      urgency = 'WARNING';
    }

    return {
      product: p,
      current_stock: stock,
      factory_stock: factoryStock,
      reorder_point: ropThreshold,
      safety_stock: minSafety,
      moq,
      pack_size: packSize,
      suggested_qty: qty,
      unit_cost: unitCost,
      estimated_cost: estimatedCost,
      urgency
    };
  }

  /**
   * Scans all products in shop without 1,000-row truncation, and groups replenishment needs by Supplier.
   */
  static async scanAndSuggestPOs(shopId: string): Promise<{
    suggestions: SupplierPOSuggestion[];
    totalAlerts: number;
    totalCapitalRequired: number;
  }> {
    // 1. Fetch live suppliers map
    const supplierNamesMap = new Map<string, string>();
    try {
      const { data: sups } = await sb
        .from('suppliers')
        .select('id, name')
        .eq('shop_id', shopId);

      (sups || []).forEach(s => {
        if (s.id && s.name) supplierNamesMap.set(s.id, s.name);
      });
    } catch {
      // Non-fatal if suppliers table is restricted
    }

    // 2. Fetch all products chunked (bypasses 1,000-row limit)
    const prods = await ProductService.getAllProductsChunked({
      shopId,
      columns: 'id, sku, name, brand, preferred_supplier_id, stock_qty, factory_stock, min_safety_stock_qty, manual_reorder_point, moq, pack_size, purchase_price, buy_price, current_cost, application_note, note, internal_note'
    });

    const alerts: ROPItemAlert[] = [];
    prods.forEach(p => {
      const alert = this.calculateProductROP(p);
      if (alert) alerts.push(alert);
    });

    // 3. Group alerts by supplier
    const supplierMap = new Map<string, SupplierPOSuggestion>();

    alerts.forEach(item => {
      const rawSuppId = item.product.preferred_supplier_id;
      const groupKey = rawSuppId || 'UNASSIGNED';

      let suppName: string;
      if (rawSuppId && supplierNamesMap.has(rawSuppId)) {
        suppName = supplierNamesMap.get(rawSuppId)!;
      } else if (item.product.brand) {
        suppName = `${item.product.brand} (ผู้จำหน่ายตามแบรนด์)`;
      } else {
        suppName = 'ผู้จำหน่ายหลัก: Ecoseal (ราคา Min)';
      }

      if (!supplierMap.has(groupKey)) {
        supplierMap.set(groupKey, {
          supplier_id: rawSuppId || null,
          supplier_name: suppName,
          total_items: 0,
          total_units: 0,
          total_investment: 0,
          items: []
        });
      }

      const group = supplierMap.get(groupKey)!;
      group.items.push(item);
      group.total_items += 1;
      group.total_units += item.suggested_qty;
      group.total_investment = Math.round((group.total_investment + item.estimated_cost) * 100) / 100;
    });

    const suggestions = Array.from(supplierMap.values()).sort((a, b) => b.total_investment - a.total_investment);
    const totalCapitalRequired = suggestions.reduce((sum, s) => sum + s.total_investment, 0);

    return {
      suggestions,
      totalAlerts: alerts.length,
      totalCapitalRequired: Math.round(totalCapitalRequired * 100) / 100
    };
  }

  /**
   * Converts a suggestion group into an official Draft Purchase Order matching the live Supabase schema.
   */
  static createDraftPOFromSuggestion(shopId: string, suggestion: SupplierPOSuggestion): SaveDraftPOPayload {
    const today = new Date().toISOString().slice(0, 10);
    const todayCode = today.replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const poNo = `PO-${todayCode}-${randomSuffix}`;

    const items = suggestion.items.map(item => ({
      product_id: item.product.id,
      product_name: item.product.name,
      qty_ordered: item.suggested_qty,
      unit_cost: item.unit_cost,
      internal_note: `Auto-ROP (Stock: ${item.current_stock}, ROP: ${item.reorder_point})`
    }));

    return {
      shop_id: shopId,
      po_no: poNo,
      supplier_id: suggestion.supplier_id,
      supplier_name: suggestion.supplier_name,
      po_date: today,
      total_amount: suggestion.total_investment,
      vat_type: 'exclude',
      status: 'draft',
      note: `Auto-generated by ROP Engine for ${suggestion.supplier_name}`,
      items
    };
  }
}
