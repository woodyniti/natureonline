import { sb } from '../config/supabase';
import { InventoryTransaction, InventoryLedgerFilter } from '../types/inventory';
import { getProductPurchasePriceTHB } from '../utils/pricing';

export interface RecordTxPayload {
  shop_id: string;
  product_id: string;
  tx_type: InventoryTransaction['tx_type'];
  warehouse_id?: InventoryTransaction['warehouse_id'];
  qty_delta: number;
  unit_cost?: number;
  ref_doc_type?: InventoryTransaction['ref_doc_type'];
  ref_doc_id?: string;
  ref_doc_no?: string;
  actor_name?: string;
  notes?: string;
  metadata?: Record<string, unknown>;
}

export class InventoryLedgerService {
  /**
   * Records an inventory transaction into the immutable ledger and updates product stock atomically via RPC.
   * Throws on any authorization, validation, or database failure. Never falls back to unbacked inserts.
   */
  static async recordTransaction(payload: RecordTxPayload): Promise<InventoryTransaction> {
    const warehouse = payload.warehouse_id || 'SHOP';
    
    // 1. If unit_cost is not provided, fetch purchase_price (ราคา Min) from product
    let unitCost = payload.unit_cost;
    if (unitCost === undefined) {
      const { data: p, error: fetchErr } = await sb
        .from('products')
        .select('purchase_price, current_cost, application_note, internal_note')
        .eq('id', payload.product_id)
        .eq('shop_id', payload.shop_id)
        .single();
      
      if (fetchErr) {
        throw new Error(`Failed to lookup product ${payload.product_id}: ${fetchErr.message}`);
      }
      unitCost = getProductPurchasePriceTHB(p);
    }

    // 2. Execute via secure atomic stored procedure
    const { data, error } = await sb.rpc('record_inventory_tx', {
      p_shop_id: payload.shop_id,
      p_product_id: payload.product_id,
      p_tx_type: payload.tx_type,
      p_warehouse_id: warehouse,
      p_qty_delta: payload.qty_delta,
      p_unit_cost: unitCost || 0,
      p_ref_doc_type: payload.ref_doc_type || null,
      p_ref_doc_id: payload.ref_doc_id || null,
      p_ref_doc_no: payload.ref_doc_no || null,
      p_actor_name: payload.actor_name || null,
      p_notes: payload.notes || null,
      p_metadata: payload.metadata || {}
    });

    if (error) {
      throw new Error(`Inventory transaction failed: ${error.message} (${error.details || ''})`);
    }

    if (!data) {
      throw new Error('Inventory transaction failed: empty response from server.');
    }

    return data as InventoryTransaction;
  }

  /**
   * Queries ledger transactions with filtering and pagination.
   */
  static async getHistory(filter: InventoryLedgerFilter): Promise<InventoryTransaction[]> {
    let query = sb
      .from('inventory_transactions')
      .select('*')
      .order('created_at', { ascending: false });

    if (filter.productId) query = query.eq('product_id', filter.productId);
    if (filter.shopId) query = query.eq('shop_id', filter.shopId);
    if (filter.warehouseId) query = query.eq('warehouse_id', filter.warehouseId);
    if (filter.txType) query = query.eq('tx_type', filter.txType);
    if (filter.refDocNo) query = query.ilike('ref_doc_no', `%${filter.refDocNo}%`);
    if (filter.startDate) query = query.gte('created_at', filter.startDate);
    if (filter.endDate) query = query.lte('created_at', filter.endDate);

    const limit = filter.limit || 50;
    const offset = filter.offset || 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error } = await query;
    if (error) throw error;
    return data as InventoryTransaction[];
  }
}
