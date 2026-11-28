export type OrderStatus = 'draft' | 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id?: string;
  product_id: string;
  sku: string;
  name: string;
  qty: number;
  unit_price: number;
  cost_price: number;
  discount: number;
  total: number;
  profit: number;
  note?: string;
}

export interface Order {
  id: string;
  shop_id: string;
  order_no: string;
  customer_name: string;
  customer_phone?: string;
  customer_tax_id?: string;
  status: OrderStatus;
  channel: 'B2B' | 'Walk-in' | 'Shopee' | 'Lazada' | 'Line';
  subtotal: number;
  discount_total: number;
  tax_amount: number;
  grand_total: number;
  total_cost: number;
  total_profit: number;
  items: OrderItem[];
  created_at: string;
}

export interface Quotation {
  id: string;
  shop_id: string;
  quotation_no: string;
  customer_name: string;
  valid_days: number;
  grand_total: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'converted';
  items: OrderItem[];
  created_at: string;
}
