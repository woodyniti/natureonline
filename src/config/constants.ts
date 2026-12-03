export const APP_CONFIG = {
  APP_NAME: 'SEALTHAI ERP & Shop Dashboard',
  VERSION: '5.1.0',
  DEFAULT_CURRENCY: 'THB',
  VAT_RATE: 0.07, // 7%
  WAREHOUSES: {
    SHOP: { id: 'SHOP', label: 'หน้าร้าน (Shop Floor)', description: 'สต๊อกพร้อมหยิบขายหน้าร้าน' },
    FACTORY: { id: 'FACTORY', label: 'โรงงาน (Factory Stock)', description: 'สต๊อกที่คลังโรงงานใหญ่' },
    TRANSIT: { id: 'TRANSIT', label: 'ระหว่างขนส่ง (In Transit)', description: 'สินค้ากำลังเดินทางเข้า' },
    DEFECT: { id: 'DEFECT', label: 'ชำรุด (Defective/Return)', description: 'สินค้าชำรุดหรือรอเคลม' }
  },
  DEFAULT_SUPABASE_URL: 'https://omlqnxnlsxwiayryloki.supabase.co',
  DEFAULT_SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9tbHFueG5sc3h3aWF5cnlsb2tpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwODc2NzcsImV4cCI6MjA5MTY2MzY3N30.p3EJbbUPQHNt_6v_8TTnBVICsDT1nX016S-ZgfsNJOY'
} as const;
