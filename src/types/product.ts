export type VatType = 'included' | 'excluded' | 'no_vat';

export interface Product {
  id: string;
  shop_id: string;
  sku: string;
  name: string;
  category: string;
  seal_type?: string | null;
  material?: string | null;
  
  // Dimensions
  inner_diameter?: number | null;
  outer_diameter?: number | null;
  width?: number | null;
  unit_dim?: string; // 'mm' | 'inch'

  // Pricing & Cost
  // IMPORTANT:
  // - purchase_price: True Sealthai Purchase Price (ราคา Min - Price List 06)
  // - current_cost: Weighted-average inventory cost (including landed cost / freight / import)
  sell_price: number;
  purchase_price: number;
  current_cost: number;
  buy_price?: number | null;
  purchase_price_usd?: number | null;
  buy_vat_type?: VatType | string | null;
  purchase_vat_type?: VatType | string | null;
  
  // Inventory Quantities
  stock_qty: number;        // Shop stock (หน้าร้าน)
  factory_stock: number;    // Factory stock (โรงงาน)
  stock_prev_year?: number;
  min_safety_stock_qty?: number;
  safety_stock_days?: number;
  manual_reorder_point?: number | null;

  // Supplier & Metadata
  brand?: string | null;
  part_no?: string | null;
  supplier_sku?: string | null;
  supplier_description?: string | null;
  preferred_supplier_id?: string | null;
  supplier_lead_time_days?: number;
  moq?: number;
  pack_size?: number;
  image_url?: string | null;
  note?: string | null;
  internal_note?: string | null;
  application_note?: string | null;
  machine_model?: string | null;
  drawing_no?: string | null;
  hs_code?: string | null;
  
  active: boolean;
  created_at?: string;
}

export interface ProductCrossReference {
  id: string;
  shop_id: string;
  product_id: string;
  brand: string;
  reference_part_no: string;
  note?: string | null;
  created_at: string;
}

export interface ProductStockSummary {
  product_id: string;
  sku: string;
  name: string;
  category: string;
  shop_stock: number;
  factory_stock: number;
  total_available: number;
  current_cost: number;
  purchase_price: number;
  total_valuation: number;
}
