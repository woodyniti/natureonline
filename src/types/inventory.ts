export type InventoryTxType =
  | 'IN'             // รับเข้าคลัง (จาก PO/GR หรือ Supplier นำส่ง)
  | 'OUT'            // เบิกจ่ายออก (การขาย SO, ตัดสต๊อกคำสั่งซื้อ)
  | 'TRANSFER_IN'    // รับโอนย้ายจากคลังอื่น (เช่น โรงงาน -> หน้าร้าน)
  | 'TRANSFER_OUT'   // โอนย้ายออกไปคลังอื่น (เช่น หน้าร้าน -> โรงงาน)
  | 'ADJUST_PLUS'    // ปรับยอดสต๊อกเพิ่ม (ตรวจนับพบเกิน, แก้ไข)
  | 'ADJUST_MINUS'   // ปรับยอดสต๊อกลด (สูญหาย, ชำรุด, เสียหาย)
  | 'RESERVE'        // ล็อกสต๊อกจอง (ออกใบเสนอราคา/เตรียมส่ง)
  | 'RELEASE'        // ปลดล็อกสต๊อกจอง (ลูกค้ายกเลิกคำสั่งซื้อ)
  | 'BOM_UNPACK'     // แกะกล่องชุดคิทเป็นสินค้าย่อย
  | 'CATALOG_MERGE'  // ถ่ายโอนสต๊อกจากการรวม SKU ซ้ำ
  | 'INITIAL_AUDIT'; // สต๊อกตั้งต้นยกมา

export type WarehouseLocation = 'SHOP' | 'FACTORY' | 'TRANSIT' | 'DEFECT';

export type RefDocType =
  | 'PO'
  | 'SO'
  | 'GR'
  | 'DO'
  | 'STOCK_ADJUST'
  | 'COUNT_CHECK'
  | 'MERGE_CATALOG'
  | 'LEGACY_MOVEMENT';

export interface InventoryTransaction {
  id: string;
  shop_id: string;
  product_id: string;
  created_at: string;
  
  tx_type: InventoryTxType;
  warehouse_id: WarehouseLocation;
  qty_delta: number;
  balance_after: number;
  unit_cost: number;
  total_cost?: number;
  currency: string;
  
  ref_doc_type?: RefDocType | null;
  ref_doc_id?: string | null;
  ref_doc_no?: string | null;
  
  actor_id?: string | null;
  actor_name?: string | null;
  notes?: string | null;
  metadata?: Record<string, unknown>;
}

export interface InventoryLedgerFilter {
  productId?: string;
  shopId?: string;
  warehouseId?: WarehouseLocation;
  txType?: InventoryTxType;
  refDocNo?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}
