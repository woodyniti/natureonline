-- ==============================================================================
-- SEALTHAI ERP v5.1: Inventory Ledger Security Hardening & Coexistence Sync
-- File: supabase_inventory_transactions_v5_hardening.sql
-- Description: รันต่อจากไฟล์ v5.0 เพื่อเพิ่ม Immutability Trigger, Coexistence Trigger,
--              สิทธิ์การดูประวัติสำหรับ Shop Dashboard, และยืนยันยอด Backfill
-- รันไฟล์นี้ใน: Supabase Dashboard > SQL Editor
-- ==============================================================================

-- 1. เพิ่ม Trigger ป้องกันการแก้ไข/ลบประวัติสต็อกย้อนหลัง (Absolute Immutability)
CREATE OR REPLACE FUNCTION public.prevent_inventory_ledger_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'ไม่อนุญาตให้แก้ไขหรือลบประวัติสต็อก inventory_transactions (Immutable Ledger)';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_inventory_ledger_mutation ON public.inventory_transactions;
CREATE TRIGGER trg_prevent_inventory_ledger_mutation
  BEFORE UPDATE OR DELETE ON public.inventory_transactions
  FOR EACH ROW EXECUTE FUNCTION public.prevent_inventory_ledger_mutation();

-- 2. เปิดสิทธิ์ SELECT ให้สามารถดูประวัติสต็อกผ่าน Dashboard ได้เหมือน stock_movements
GRANT SELECT ON public.inventory_transactions TO authenticated, anon;

DROP POLICY IF EXISTS "allow_read_inventory_transactions" ON public.inventory_transactions;
CREATE POLICY "allow_read_inventory_transactions" ON public.inventory_transactions
  FOR SELECT TO authenticated, anon
  USING (true);

-- 3. สร้าง Coexistence Sync Trigger: เมื่อ index.html เดิมบันทึก stock_movements
--    ระบบจะ Replicate ข้อมูลเข้าสู่ inventory_transactions อัตโนมัติทันที
CREATE OR REPLACE FUNCTION public.sync_legacy_stock_movement_to_ledger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_delta numeric;
  v_tx_type varchar;
  v_ref_type varchar;
  v_ref_no text;
  v_cur_bal numeric;
BEGIN
  IF LOWER(NEW.move_type) = 'out' THEN
    v_delta := -ABS(COALESCE(NEW.qty, 0));
    v_tx_type := 'OUT';
  ELSIF LOWER(NEW.move_type) = 'in' THEN
    v_delta := ABS(COALESCE(NEW.qty, 0));
    v_tx_type := 'IN';
  ELSE
    v_delta := COALESCE(NEW.qty, 0);
    v_tx_type := CASE WHEN v_delta >= 0 THEN 'ADJUST_PLUS' ELSE 'ADJUST_MINUS' END;
  END IF;

  IF v_delta = 0 THEN
    RETURN NEW;
  END IF;

  IF NEW.note LIKE 'ขาย SO-%' THEN
    v_ref_type := 'SO';
    v_ref_no := (regexp_match(NEW.note, 'SO-[0-9]{8}-[0-9]+'))[1];
  ELSIF NEW.note LIKE 'GR|%' OR NEW.lot_name LIKE 'PO-%' THEN
    v_ref_type := 'GR';
    v_ref_no := COALESCE((regexp_match(NEW.note, 'GR-[0-9]{8}-[A-Za-z0-9]+'))[1], NEW.lot_name);
  ELSIF NEW.po_id IS NOT NULL THEN
    v_ref_type := 'PO';
    v_ref_no := NEW.lot_name;
  ELSE
    v_ref_type := 'LEGACY_MOVEMENT';
    v_ref_no := NEW.lot_name;
  END IF;

  SELECT COALESCE(stock_qty, 0) INTO v_cur_bal FROM public.products WHERE id = NEW.product_id;

  INSERT INTO public.inventory_transactions (
    shop_id,
    product_id,
    created_at,
    tx_type,
    warehouse_id,
    qty_delta,
    balance_after,
    unit_cost,
    ref_doc_type,
    ref_doc_id,
    ref_doc_no,
    notes,
    metadata
  ) VALUES (
    NEW.shop_id,
    NEW.product_id,
    COALESCE(NEW.created_at, NEW.move_date::timestamptz, now()),
    v_tx_type,
    'SHOP',
    v_delta,
    COALESCE(v_cur_bal, 0),
    COALESCE(NEW.cost_per_unit, 0),
    v_ref_type,
    NEW.po_id::text,
    v_ref_no,
    NEW.note,
    jsonb_build_object(
      'legacy_movement_id', NEW.id,
      'synced_by_bridge', true,
      'created_at', now()
    )
  )
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_legacy_stock_movement ON public.stock_movements;
CREATE TRIGGER trg_sync_legacy_stock_movement
  AFTER INSERT ON public.stock_movements
  FOR EACH ROW EXECUTE FUNCTION public.sync_legacy_stock_movement_to_ledger();

-- 4. รัน Backfill ถ่ายโอนประวัติจาก stock_movements (2,041 รายการ) เข้าสู่ inventory_transactions
INSERT INTO public.inventory_transactions (
  shop_id,
  product_id,
  created_at,
  tx_type,
  warehouse_id,
  qty_delta,
  balance_after,
  unit_cost,
  ref_doc_type,
  ref_doc_id,
  ref_doc_no,
  notes,
  metadata
)
SELECT
  sm.shop_id,
  sm.product_id,
  COALESCE(sm.created_at, sm.move_date::timestamptz, now()),
  CASE 
    WHEN LOWER(sm.move_type) = 'in' THEN 'IN'
    WHEN LOWER(sm.move_type) = 'out' THEN 'OUT'
    WHEN COALESCE(sm.qty, 0) >= 0 THEN 'ADJUST_PLUS'
    ELSE 'ADJUST_MINUS'
  END,
  'SHOP',
  CASE 
    WHEN LOWER(sm.move_type) = 'out' THEN -ABS(COALESCE(sm.qty, 0))
    WHEN LOWER(sm.move_type) = 'in' THEN ABS(COALESCE(sm.qty, 0))
    ELSE COALESCE(sm.qty, 0)
  END,
  COALESCE(p.stock_qty, 0),
  COALESCE(sm.cost_per_unit, 0),
  CASE
    WHEN sm.note LIKE 'ขาย SO-%' THEN 'SO'
    WHEN sm.note LIKE 'GR|%' OR sm.lot_name LIKE 'PO-%' THEN 'GR'
    WHEN sm.po_id IS NOT NULL THEN 'PO'
    ELSE 'LEGACY_MOVEMENT'
  END,
  sm.po_id::text,
  CASE
    WHEN sm.note ~ 'SO-[0-9]{8}-[0-9]+' THEN (regexp_match(sm.note, 'SO-[0-9]{8}-[0-9]+'))[1]
    WHEN sm.note ~ 'GR-[0-9]{8}-[A-Za-z0-9]+' THEN (regexp_match(sm.note, 'GR-[0-9]{8}-[A-Za-z0-9]+'))[1]
    WHEN sm.lot_name ~ 'PO-[0-9]{8}-[0-9]+' THEN sm.lot_name
    ELSE sm.lot_name
  END,
  sm.note,
  jsonb_build_object(
    'legacy_movement_id', sm.id,
    'migrated_from', 'stock_movements',
    'migration_timestamp', now()
  )
FROM public.stock_movements sm
LEFT JOIN public.products p ON p.id = sm.product_id
WHERE COALESCE(sm.qty, 0) <> 0
  AND NOT EXISTS (
    SELECT 1 FROM public.inventory_transactions it 
    WHERE (it.metadata->>'legacy_movement_id')::uuid = sm.id
  );

-- 5. แสดงผลการตรวจสอบจำนวนแถวหลังรันเสร็จสิ้น
SELECT 
  (SELECT COUNT(*) FROM public.inventory_transactions) AS total_inventory_transactions,
  (SELECT COUNT(*) FROM public.stock_movements) AS total_legacy_stock_movements;
