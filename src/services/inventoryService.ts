import { sb } from '../config/supabase';
import { InventoryLedgerService } from './inventoryLedger';
import { ProductService } from './productService';
import { WarehouseLocation, InventoryTransaction } from '../types/inventory';
import { getProductPurchasePriceTHB } from '../utils/pricing';

export interface StockAdjustmentPayload {
  shop_id: string;
  product_id: string;
  warehouse_id: WarehouseLocation;
  adjust_type: 'ADJUST_PLUS' | 'ADJUST_MINUS';
  qty: number;
  reason: string;
  actor_name?: string;
}

export interface StockTransferPayload {
  shop_id: string;
  product_id: string;
  from_warehouse: WarehouseLocation;
  to_warehouse: WarehouseLocation;
  qty: number;
  note?: string;
  actor_name?: string;
}

export class InventoryService {
  /**
   * Performs an audit stock adjustment (plus or minus) and logs to the immutable ledger.
   */
  static async adjustStock(payload: StockAdjustmentPayload): Promise<InventoryTransaction> {
    if (!Number.isFinite(payload.qty) || payload.qty <= 0) {
      throw new Error('Quantity must be a positive finite number.');
    }

    const qtyDelta = payload.adjust_type === 'ADJUST_PLUS' ? payload.qty : -payload.qty;
    const refDocNo = `ADJ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    return await InventoryLedgerService.recordTransaction({
      shop_id: payload.shop_id,
      product_id: payload.product_id,
      tx_type: payload.adjust_type,
      warehouse_id: payload.warehouse_id,
      qty_delta: qtyDelta,
      ref_doc_type: 'STOCK_ADJUST',
      ref_doc_no: refDocNo,
      actor_name: payload.actor_name || 'Staff',
      notes: payload.reason,
      metadata: {
        adjusted_at: new Date().toISOString(),
        adjustment_type: payload.adjust_type
      }
    });
  }

  /**
   * Transfers stock between two warehouses atomically (e.g. FACTORY -> SHOP).
   * Attempts single atomic database RPC (transfer_inventory_stock) first; falls back to paired ledger entries.
   */
  static async transferStock(payload: StockTransferPayload): Promise<{ outTx: InventoryTransaction; inTx: InventoryTransaction }> {
    if (payload.from_warehouse === payload.to_warehouse) {
      throw new Error('Source and destination warehouses cannot be identical.');
    }
    if (!Number.isFinite(payload.qty) || payload.qty <= 0) {
      throw new Error('Transfer quantity must be a positive finite number.');
    }

    const transferDocNo = `TRF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const noteText = payload.note || `โอนย้าย ${payload.from_warehouse} -> ${payload.to_warehouse}`;

    // 1. Fetch unit_cost once to ensure exact cost parity between both ledger rows
    const { data: p } = await sb
      .from('products')
      .select('purchase_price, buy_price, current_cost, application_note, note, internal_note')
      .eq('id', payload.product_id)
      .eq('shop_id', payload.shop_id)
      .single();
    
    const unitCost = getProductPurchasePriceTHB(p);

    // 2. Attempt atomic DB RPC
    try {
      const { data, error } = await sb.rpc('transfer_inventory_stock', {
        p_shop_id: payload.shop_id,
        p_product_id: payload.product_id,
        p_from_warehouse: payload.from_warehouse,
        p_to_warehouse: payload.to_warehouse,
        p_qty: payload.qty,
        p_unit_cost: unitCost,
        p_transfer_doc_no: transferDocNo,
        p_notes: noteText,
        p_actor_name: payload.actor_name || 'Staff'
      });

      if (!error && data?.out_tx && data?.in_tx) {
        return {
          outTx: data.out_tx as InventoryTransaction,
          inTx: data.in_tx as InventoryTransaction
        };
      }
    } catch {
      // Fall through to paired client execution
    }

    // 3. Fallback: Paired transaction
    const outTx = await InventoryLedgerService.recordTransaction({
      shop_id: payload.shop_id,
      product_id: payload.product_id,
      tx_type: 'TRANSFER_OUT',
      warehouse_id: payload.from_warehouse,
      qty_delta: -payload.qty,
      unit_cost: unitCost,
      ref_doc_type: 'DO',
      ref_doc_no: transferDocNo,
      actor_name: payload.actor_name || 'Staff',
      notes: `${noteText} (ต้นทาง)`,
      metadata: {
        transfer_partner: payload.to_warehouse,
        transfer_doc_no: transferDocNo
      }
    });

    const inTx = await InventoryLedgerService.recordTransaction({
      shop_id: payload.shop_id,
      product_id: payload.product_id,
      tx_type: 'TRANSFER_IN',
      warehouse_id: payload.to_warehouse,
      qty_delta: payload.qty,
      unit_cost: unitCost,
      ref_doc_type: 'DO',
      ref_doc_no: transferDocNo,
      actor_name: payload.actor_name || 'Staff',
      notes: `${noteText} (ปลายทาง)`,
      metadata: {
        transfer_partner: payload.from_warehouse,
        transfer_doc_no: transferDocNo
      }
    });

    return { outTx, inTx };
  }

  /**
   * Calculates overall stock valuation across shop and factory without 1,000-row truncation.
   */
  static async getInventoryOverview(shopId: string) {
    const prods = await ProductService.getAllProductsChunked({
      shopId,
      columns: 'id, sku, name, stock_qty, factory_stock, purchase_price, buy_price, current_cost, application_note, note, internal_note'
    });

    let totalShopUnits = 0;
    let totalFactoryUnits = 0;
    let totalShopValuation = 0;
    let totalFactoryValuation = 0;
    let lowStockCount = 0;

    prods.forEach(p => {
      const shopStock = Number(p.stock_qty) || 0;
      const factoryStock = Number(p.factory_stock) || 0;
      const cost = getProductPurchasePriceTHB(p);

      totalShopUnits += shopStock;
      totalFactoryUnits += factoryStock;
      totalShopValuation += shopStock * cost;
      totalFactoryValuation += factoryStock * cost;

      if (shopStock < 5) lowStockCount++;
    });

    return {
      totalProducts: prods.length,
      totalShopUnits,
      totalFactoryUnits,
      totalUnits: totalShopUnits + totalFactoryUnits,
      totalShopValuation: Math.round(totalShopValuation * 100) / 100,
      totalFactoryValuation: Math.round(totalFactoryValuation * 100) / 100,
      totalValuation: Math.round((totalShopValuation + totalFactoryValuation) * 100) / 100,
      lowStockCount
    };
  }
}
