-- ==============================================================================
-- SEALTHAI ERP v5.0: Enterprise Double-Entry Inventory Ledger Migration
-- File: supabase_inventory_transactions_v5.sql
-- Description: Creates the immutable inventory_transactions ledger table,
--              constraints, indexes, RLS security policies, immutability trigger,
--              hardened atomic RPC, coexistence sync trigger, and historical backfill.
-- Run this script in: Supabase Dashboard > SQL Editor
-- ==============================================================================

-- 1. Create table public.inventory_transactions
CREATE TABLE IF NOT EXISTS public.inventory_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id uuid NOT NULL REFERENCES public.shops(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  
  -- Transaction Type Classification with strict check constraint
  tx_type varchar(30) NOT NULL,
  
  -- Warehouse / Storage Location ('SHOP', 'FACTORY', 'TRANSIT', 'DEFECT')
  warehouse_id varchar(20) NOT NULL DEFAULT 'SHOP',
  
  -- Quantity Delta: Positive for additions (+), Negative for deductions (-)
  qty_delta numeric(12,2) NOT NULL,
  
  -- Snapshot of product stock balance at the transaction moment
  balance_after numeric(12,2) NOT NULL DEFAULT 0,
  
  -- Financial Unit Cost (ราคา Min / Purchase Price THB ณ ขณะทำรายการ)
  unit_cost numeric(12,2) NOT NULL DEFAULT 0,
  
  -- Computed Total Cost (abs(qty_delta) * unit_cost)
  total_cost numeric(14,2) GENERATED ALWAYS AS (ROUND(ABS(qty_delta) * unit_cost, 2)) STORED,
  currency varchar(10) NOT NULL DEFAULT 'THB',
  
  -- Source Document References
  -- 'PO', 'SO', 'GR', 'DO', 'STOCK_ADJUST', 'COUNT_CHECK', 'MERGE_CATALOG', 'LEGACY_MOVEMENT'
  ref_doc_type varchar(30),
  ref_doc_id text,
  ref_doc_no text,
  
  -- Audit Actor Tracking
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_name text,
  
  -- Additional contextual details and audit payload
  notes text,
  metadata jsonb DEFAULT '{}'::jsonb,

  CONSTRAINT check_inv_tx_type CHECK (
    tx_type IN (
      'IN', 'OUT', 'TRANSFER_IN', 'TRANSFER_OUT',
      'ADJUST_PLUS', 'ADJUST_MINUS', 'RESERVE', 'RELEASE',
      'BOM_UNPACK', 'CATALOG_MERGE', 'INITIAL_AUDIT'
    )
  ),
  CONSTRAINT check_inv_warehouse CHECK (
    warehouse_id IN ('SHOP', 'FACTORY', 'TRANSIT', 'DEFECT')
  ),
  CONSTRAINT check_inv_qty_nonzero CHECK (qty_delta <> 0),
  CONSTRAINT check_inv_unit_cost_nonneg CHECK (unit_cost >= 0)
);

-- 2. Performance & Analytical Indexes
CREATE INDEX IF NOT EXISTS idx_inv_tx_product_date 
  ON public.inventory_transactions(product_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_inv_tx_shop_date 
  ON public.inventory_transactions(shop_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_inv_tx_ref_doc 
  ON public.inventory_transactions(shop_id, ref_doc_no);

CREATE INDEX IF NOT EXISTS idx_inv_tx_warehouse 
  ON public.inventory_transactions(shop_id, warehouse_id, product_id);

CREATE INDEX IF NOT EXISTS idx_inv_tx_type 
  ON public.inventory_transactions(shop_id, tx_type);

-- Partial index for legacy movement backfill deduplication
CREATE UNIQUE INDEX IF NOT EXISTS idx_inv_tx_legacy_unique 
  ON public.inventory_transactions(((metadata->>'legacy_movement_id')::uuid)) 
  WHERE metadata ? 'legacy_movement_id';

-- 3. Row Level Security (RLS) & Immutability Trigger
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;

-- Explicit privilege revokes: Never allow UPDATE or DELETE on historical ledger records
REVOKE ALL ON TABLE public.inventory_transactions FROM PUBLIC, anon;
GRANT SELECT, INSERT ON TABLE public.inventory_transactions TO authenticated;
REVOKE UPDATE, DELETE ON TABLE public.inventory_transactions FROM authenticated;

-- Database-level Immutability Trigger (Blocks UPDATE/DELETE even if permissions or RLS are bypassed)
CREATE OR REPLACE FUNCTION public.prevent_inventory_ledger_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'Inventory transactions are immutable and cannot be updated or deleted.';
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_inventory_ledger_mutation ON public.inventory_transactions;
CREATE TRIGGER trg_prevent_inventory_ledger_mutation
  BEFORE UPDATE OR DELETE ON public.inventory_transactions
  FOR EACH ROW EXECUTE FUNCTION public.prevent_inventory_ledger_mutation();

-- RLS Policy: Select
DROP POLICY IF EXISTS "shop members inventory read" ON public.inventory_transactions;
CREATE POLICY "shop members inventory read" ON public.inventory_transactions
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.shops s WHERE s.id = inventory_transactions.shop_id AND s.owner_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.shop_members m
      WHERE m.shop_id = inventory_transactions.shop_id
        AND m.user_id = auth.uid()
        AND COALESCE(m.active, true)
    )
  );

-- RLS Policy: Direct Insert (Must be authenticated and have stock permissions)
DROP POLICY IF EXISTS "shop members inventory insert" ON public.inventory_transactions;
CREATE POLICY "shop members inventory insert" ON public.inventory_transactions
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.shops s WHERE s.id = inventory_transactions.shop_id AND s.owner_id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.shop_members m
      WHERE m.shop_id = inventory_transactions.shop_id
        AND m.user_id = auth.uid()
        AND COALESCE(m.active, true)
        AND (m.role IN ('owner', 'admin') OR COALESCE(m.permissions->>'stock', 'false') = 'true')
    )
  );

-- 4. Hardened Stored Procedure: record_inventory_tx
-- Strictly authenticates caller, verifies shop permissions, locks product row,
-- updates stock atomically without clamping, and records immutable ledger row.
CREATE OR REPLACE FUNCTION public.record_inventory_tx(
  p_shop_id uuid,
  p_product_id uuid,
  p_tx_type varchar,
  p_warehouse_id varchar,
  p_qty_delta numeric,
  p_unit_cost numeric,
  p_ref_doc_type varchar DEFAULT NULL,
  p_ref_doc_id text DEFAULT NULL,
  p_ref_doc_no text DEFAULT NULL,
  p_actor_id uuid DEFAULT NULL,
  p_actor_name text DEFAULT NULL,
  p_notes text DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS public.inventory_transactions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_caller_id uuid;
  v_warehouse varchar;
  v_new_balance numeric;
  v_tx public.inventory_transactions;
  v_prod record;
BEGIN
  -- 1. Security & Authentication Check
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized: authenticated session required to record inventory transactions.';
  END IF;

  IF NOT (
    EXISTS (SELECT 1 FROM public.shops s WHERE s.id = p_shop_id AND s.owner_id = v_caller_id)
    OR EXISTS (
      SELECT 1 FROM public.shop_members m
      WHERE m.shop_id = p_shop_id
        AND m.user_id = v_caller_id
        AND COALESCE(m.active, true)
        AND (m.role IN ('owner', 'admin') OR COALESCE(m.permissions->>'stock', 'false') = 'true')
    )
  ) THEN
    RAISE EXCEPTION 'Forbidden: user % has insufficient stock permissions for shop %', v_caller_id, p_shop_id;
  END IF;

  -- 2. Input Validation & Normalization
  v_warehouse := COALESCE(p_warehouse_id, 'SHOP');

  IF p_qty_delta IS NULL OR p_qty_delta = 0 THEN
    RAISE EXCEPTION 'Invalid quantity delta: must be non-zero.';
  END IF;

  IF p_unit_cost IS NOT NULL AND p_unit_cost < 0 THEN
    RAISE EXCEPTION 'Invalid unit cost: cannot be negative.';
  END IF;

  -- 3. Lock Product Row & Verify Existence in Shop
  SELECT id, stock_qty, factory_stock
  INTO v_prod
  FROM public.products
  WHERE id = p_product_id AND shop_id = p_shop_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % not found in shop %', p_product_id, p_shop_id;
  END IF;

  -- 4. Atomically update product stock without artificial clamping (preserves true delta & backorders)
  IF v_warehouse = 'SHOP' AND p_tx_type NOT IN ('RESERVE', 'RELEASE') THEN
    UPDATE public.products
    SET stock_qty = COALESCE(stock_qty, 0) + p_qty_delta
    WHERE id = p_product_id AND shop_id = p_shop_id
    RETURNING stock_qty INTO v_new_balance;
  ELSIF v_warehouse = 'FACTORY' AND p_tx_type NOT IN ('RESERVE', 'RELEASE') THEN
    -- factory_stock is integer in products table
    UPDATE public.products
    SET factory_stock = COALESCE(factory_stock, 0) + ROUND(p_qty_delta)::integer
    WHERE id = p_product_id AND shop_id = p_shop_id
    RETURNING factory_stock INTO v_new_balance;
  ELSE
    -- For TRANSIT, DEFECT, or RESERVE/RELEASE, balance snapshot captures current shop stock
    v_new_balance := COALESCE(v_prod.stock_qty, 0);
  END IF;

  -- 5. Insert immutable ledger entry (actor_id always binds to authentic caller)
  INSERT INTO public.inventory_transactions (
    shop_id,
    product_id,
    tx_type,
    warehouse_id,
    qty_delta,
    balance_after,
    unit_cost,
    ref_doc_type,
    ref_doc_id,
    ref_doc_no,
    actor_id,
    actor_name,
    notes,
    metadata
  ) VALUES (
    p_shop_id,
    p_product_id,
    p_tx_type,
    v_warehouse,
    p_qty_delta,
    COALESCE(v_new_balance, 0),
    COALESCE(p_unit_cost, 0),
    p_ref_doc_type,
    p_ref_doc_id,
    p_ref_doc_no,
    v_caller_id,
    p_actor_name,
    p_notes,
    COALESCE(p_metadata, '{}'::jsonb)
  )
  RETURNING * INTO v_tx;

  RETURN v_tx;
END;
$$;

-- Grant execution to authenticated users only; revoke from public/anon
REVOKE ALL ON FUNCTION public.record_inventory_tx FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_inventory_tx TO authenticated;

-- 5. Coexistence Bridge Trigger: sync legacy stock_movements -> inventory_transactions
-- When legacy index.html writes to stock_movements, automatically replicate into inventory_transactions!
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
  -- Determine delta sign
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

  -- Parse reference document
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

  -- Current stock balance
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

-- 6. Historical Backfill from legacy stock_movements (Idempotent)
DO $$
DECLARE
  v_migrated_count integer := 0;
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'stock_movements') THEN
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
    ON CONFLICT DO NOTHING;
    
    GET DIAGNOSTICS v_migrated_count = ROW_COUNT;
    RAISE NOTICE 'Migrated % rows from stock_movements to inventory_transactions.', v_migrated_count;
  END IF;
END $$;
