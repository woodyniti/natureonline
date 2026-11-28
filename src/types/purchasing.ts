export type POStatus = 'draft' | 'ordered' | 'partial' | 'received' | 'cancelled';

export interface PurchaseOrderItem {
  id?: string;
  po_id: string;
  product_id: string;
  sku: string;
  name: string;
  qty: number;
  qty_received: number;
  unit_price: number;
  currency: string;
  discount_percent: number;
  line_total: number;
  internal_note?: string;
}

export interface PurchaseOrder {
  id: string;
  shop_id: string;
  po_no: string;
  supplier_id: string;
  supplier_name: string;
  status: POStatus;
  order_date: string;
  expected_date?: string;
  total_amount: number;
  currency: string;
  vat_type: 'include' | 'exclude' | 'none';
  items: PurchaseOrderItem[];
  created_at: string;
}

export interface GoodsReceipt {
  id: string;
  shop_id: string;
  gr_no: string;
  po_id: string;
  po_no: string;
  receipt_date: string;
  received_by: string;
  items: {
    product_id: string;
    sku: string;
    qty_received: number;
    unit_cost: number;
    warehouse_id: string;
  }[];
  created_at: string;
}
