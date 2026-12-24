-- EPDM O-Ring Kits: ST-ORE-KIT-5A-RED (AS568) & ST-ORE-KIT-5B-BLUE (JIS P/G)
-- Generated for Shop Dashboard Supabase (60 component SKUs + 2 BOM Kit products)
-- Safe to re-run (skips existing SKUs in the same shop).

DO $$
DECLARE
  v_shop_id uuid;
BEGIN
  SELECT id INTO v_shop_id FROM public.shops ORDER BY created_at ASC LIMIT 1;
  IF v_shop_id IS NULL THEN RAISE EXCEPTION 'No shop found in public.shops'; END IF;

  -- 1) Component SKUs (60 items, Category: โอริง EPDM, Material: EPDM)
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-002.90-01.78E7', 'O-Ring EPDM ID 2.90 x OD 6.46 x CS 1.78 mm (AS568-006)', 'AS568-006', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-002.90-01.78E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-003.69-01.78E7', 'O-Ring EPDM ID 3.69 x OD 7.25 x CS 1.78 mm (AS568-007)', 'AS568-007', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-003.69-01.78E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-004.47-01.78E7', 'O-Ring EPDM ID 4.47 x OD 8.03 x CS 1.78 mm (AS568-008)', 'AS568-008', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-004.47-01.78E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-005.29-01.78E7', 'O-Ring EPDM ID 5.29 x OD 8.85 x CS 1.78 mm (AS568-009)', 'AS568-009', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-005.29-01.78E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-006.07-01.78E7', 'O-Ring EPDM ID 6.07 x OD 9.63 x CS 1.78 mm (AS568-010)', 'AS568-010', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-006.07-01.78E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-007.65-01.78E7', 'O-Ring EPDM ID 7.65 x OD 11.21 x CS 1.78 mm (AS568-011)', 'AS568-011', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-007.65-01.78E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-009.25-01.78E7', 'O-Ring EPDM ID 9.25 x OD 12.81 x CS 1.78 mm (AS568-012)', 'AS568-012', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-009.25-01.78E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-009.19-02.62E7', 'O-Ring EPDM ID 9.19 x OD 14.43 x CS 2.62 mm (AS568-110)', 'AS568-110', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-009.19-02.62E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-010.77-02.62E7', 'O-Ring EPDM ID 10.77 x OD 16.01 x CS 2.62 mm (AS568-111)', 'AS568-111', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-010.77-02.62E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-012.37-02.62E7', 'O-Ring EPDM ID 12.37 x OD 17.61 x CS 2.62 mm (AS568-112)', 'AS568-112', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-012.37-02.62E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-013.95-02.62E7', 'O-Ring EPDM ID 13.95 x OD 19.19 x CS 2.62 mm (AS568-113)', 'AS568-113', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-013.95-02.62E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-015.54-02.62E7', 'O-Ring EPDM ID 15.54 x OD 20.78 x CS 2.62 mm (AS568-114)', 'AS568-114', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-015.54-02.62E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-017.12-02.62E7', 'O-Ring EPDM ID 17.12 x OD 22.36 x CS 2.62 mm (AS568-115)', 'AS568-115', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-017.12-02.62E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-018.72-02.62E7', 'O-Ring EPDM ID 18.72 x OD 23.96 x CS 2.62 mm (AS568-116)', 'AS568-116', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-018.72-02.62E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-018.64-03.53E7', 'O-Ring EPDM ID 18.64 x OD 25.70 x CS 3.53 mm (AS568-210)', 'AS568-210', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-018.64-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-020.22-03.53E7', 'O-Ring EPDM ID 20.22 x OD 27.28 x CS 3.53 mm (AS568-211)', 'AS568-211', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-020.22-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-021.82-03.53E7', 'O-Ring EPDM ID 21.82 x OD 28.88 x CS 3.53 mm (AS568-212)', 'AS568-212', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-021.82-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-023.39-03.53E7', 'O-Ring EPDM ID 23.39 x OD 30.45 x CS 3.53 mm (AS568-213)', 'AS568-213', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-023.39-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-025.00-03.53E7', 'O-Ring EPDM ID 25.00 x OD 32.06 x CS 3.53 mm (AS568-214)', 'AS568-214', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-025.00-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-026.57-03.53E7', 'O-Ring EPDM ID 26.57 x OD 33.63 x CS 3.53 mm (AS568-215)', 'AS568-215', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-026.57-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-028.17-03.53E7', 'O-Ring EPDM ID 28.17 x OD 35.23 x CS 3.53 mm (AS568-216)', 'AS568-216', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-028.17-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-029.75-03.53E7', 'O-Ring EPDM ID 29.75 x OD 36.81 x CS 3.53 mm (AS568-217)', 'AS568-217', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-029.75-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-031.34-03.53E7', 'O-Ring EPDM ID 31.34 x OD 38.40 x CS 3.53 mm (AS568-218)', 'AS568-218', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-031.34-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-032.92-03.53E7', 'O-Ring EPDM ID 32.92 x OD 39.98 x CS 3.53 mm (AS568-219)', 'AS568-219', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-032.92-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-034.52-03.53E7', 'O-Ring EPDM ID 34.52 x OD 41.58 x CS 3.53 mm (AS568-220)', 'AS568-220', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-034.52-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-036.10-03.53E7', 'O-Ring EPDM ID 36.10 x OD 43.16 x CS 3.53 mm (AS568-221)', 'AS568-221', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-036.10-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-037.70-03.53E7', 'O-Ring EPDM ID 37.70 x OD 44.76 x CS 3.53 mm (AS568-222)', 'AS568-222', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-037.70-03.53E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-037.47-05.34E7', 'O-Ring EPDM ID 37.47 x OD 48.15 x CS 5.34 mm (AS568-325)', 'AS568-325', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-037.47-05.34E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-040.65-05.34E7', 'O-Ring EPDM ID 40.65 x OD 51.33 x CS 5.34 mm (AS568-326)', 'AS568-326', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-040.65-05.34E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-043.82-05.34E7', 'O-Ring EPDM ID 43.82 x OD 54.50 x CS 5.34 mm (AS568-327)', 'AS568-327', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-043.82-05.34E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-002.80-01.90E7', 'O-Ring EPDM ID 2.80 x OD 6.60 x CS 1.90 mm (JIS P3)', 'JIS P3', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-002.80-01.90E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-003.80-01.90E7', 'O-Ring EPDM ID 3.80 x OD 7.60 x CS 1.90 mm (JIS P4)', 'JIS P4', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-003.80-01.90E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-004.80-01.90E7', 'O-Ring EPDM ID 4.80 x OD 8.60 x CS 1.90 mm (JIS P5)', 'JIS P5', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-004.80-01.90E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-005.80-01.90E7', 'O-Ring EPDM ID 5.80 x OD 9.60 x CS 1.90 mm (JIS P6)', 'JIS P6', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-005.80-01.90E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-006.80-01.90E7', 'O-Ring EPDM ID 6.80 x OD 10.60 x CS 1.90 mm (JIS P7)', 'JIS P7', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-006.80-01.90E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-007.80-01.90E7', 'O-Ring EPDM ID 7.80 x OD 11.60 x CS 1.90 mm (JIS P8)', 'JIS P8', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-007.80-01.90E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-008.80-01.90E7', 'O-Ring EPDM ID 8.80 x OD 12.60 x CS 1.90 mm (JIS P9)', 'JIS P9', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-008.80-01.90E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-009.80-02.40E7', 'O-Ring EPDM ID 9.80 x OD 14.60 x CS 2.40 mm (JIS P10A)', 'JIS P10A', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-009.80-02.40E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-010.80-02.40E7', 'O-Ring EPDM ID 10.80 x OD 15.60 x CS 2.40 mm (JIS P11)', 'JIS P11', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-010.80-02.40E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-011.80-02.40E7', 'O-Ring EPDM ID 11.80 x OD 16.60 x CS 2.40 mm (JIS P12)', 'JIS P12', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-011.80-02.40E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-013.80-02.40E7', 'O-Ring EPDM ID 13.80 x OD 18.60 x CS 2.40 mm (JIS P14)', 'JIS P14', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-013.80-02.40E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-015.80-02.40E7', 'O-Ring EPDM ID 15.80 x OD 20.60 x CS 2.40 mm (JIS P16)', 'JIS P16', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-015.80-02.40E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-017.80-02.40E7', 'O-Ring EPDM ID 17.80 x OD 22.60 x CS 2.40 mm (JIS P18)', 'JIS P18', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-017.80-02.40E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-019.80-02.40E7', 'O-Ring EPDM ID 19.80 x OD 24.60 x CS 2.40 mm (JIS P20)', 'JIS P20', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-019.80-02.40E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-020.00-03.00E7', 'O-Ring EPDM ID 20.00 x OD 26.00 x CS 3.00 mm (JIS G20)', 'JIS G20', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-020.00-03.00E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-022.00-03.00E7', 'O-Ring EPDM ID 22.00 x OD 28.00 x CS 3.00 mm (JIS G22)', 'JIS G22', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-022.00-03.00E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-022.10-03.50E7', 'O-Ring EPDM ID 22.10 x OD 29.10 x CS 3.50 mm (JIS P22.4)', 'JIS P22.4', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-022.10-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-024.40-03.10E7', 'O-Ring EPDM ID 24.40 x OD 30.60 x CS 3.10 mm (JIS G25)', 'JIS G25', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-024.40-03.10E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-024.70-03.50E7', 'O-Ring EPDM ID 24.70 x OD 31.70 x CS 3.50 mm (JIS P25)', 'JIS P25', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-024.70-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-025.70-03.50E7', 'O-Ring EPDM ID 25.70 x OD 32.70 x CS 3.50 mm (JIS P26)', 'JIS P26', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-025.70-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-029.40-03.10E7', 'O-Ring EPDM ID 29.40 x OD 35.60 x CS 3.10 mm (JIS G30)', 'JIS G30', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-029.40-03.10E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-029.70-03.50E7', 'O-Ring EPDM ID 29.70 x OD 36.70 x CS 3.50 mm (JIS P30)', 'JIS P30', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-029.70-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-031.70-03.50E7', 'O-Ring EPDM ID 31.70 x OD 38.70 x CS 3.50 mm (JIS P32)', 'JIS P32', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-031.70-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-033.70-03.50E7', 'O-Ring EPDM ID 33.70 x OD 40.70 x CS 3.50 mm (JIS P34)', 'JIS P34', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-033.70-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-034.40-03.10E7', 'O-Ring EPDM ID 34.40 x OD 40.60 x CS 3.10 mm (JIS G35)', 'JIS G35', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-034.40-03.10E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-035.70-03.50E7', 'O-Ring EPDM ID 35.70 x OD 42.70 x CS 3.50 mm (JIS P36)', 'JIS P36', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-035.70-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-039.40-03.10E7', 'O-Ring EPDM ID 39.40 x OD 45.60 x CS 3.10 mm (JIS G40)', 'JIS G40', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-039.40-03.10E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-039.70-03.50E7', 'O-Ring EPDM ID 39.70 x OD 46.70 x CS 3.50 mm (JIS P40)', 'JIS P40', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-039.70-03.50E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-044.40-03.10E7', 'O-Ring EPDM ID 44.40 x OD 50.60 x CS 3.10 mm (JIS G45)', 'JIS G45', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-044.40-03.10E7');
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active)
  SELECT v_shop_id, 'OR-EP-047.70-03.50E7', 'O-Ring EPDM ID 47.70 x OD 54.70 x CS 3.50 mm (JIS P48)', 'JIS P48', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'OR-EP-047.70-03.50E7');

  -- 2) Kit BOM: Red Box (ST-ORE-KIT-5A-RED)
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active, application_note)
  SELECT v_shop_id, 'ST-ORE-KIT-5A-RED', 'O-RING EPDM RED BOX KIT ORKIT-5A (AS568 · 30 SIZES · 382 PCS) (ชุดโอริง EPDM กล่องแดง)', 'ORKIT-5A', 'โอริง EPDM', 'EPDM', 0, 532.50, 532.50, 0, true, 'ชุดโอริง EPDM กล่องแดง 382 ตัว/กล่อง 30 ขนาด (AS568)
[[BOM64:eyJzdG9ja19tb2RlIjoicHVyY2hhc2VkX2JveCIsInNvdXJjZSI6IlNFQUxUSEFJIEVQRE0gS2l0IFNlZWQiLCJyZWZlcmVuY2Vfa2l0X2Nvc3QiOjUzMi41LCJjb21wb25lbnRzIjpbeyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDIuOTAgeCBPRCA2LjQ2IHggQ1MgMS43OCBtbSAoQVM1NjgtMDA2KSIsInNrdSI6Ik9SLUVQLTAwMi45MC0wMS43OEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDMuNjkgeCBPRCA3LjI1IHggQ1MgMS43OCBtbSAoQVM1NjgtMDA3KSIsInNrdSI6Ik9SLUVQLTAwMy42OS0wMS43OEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDQuNDcgeCBPRCA4LjAzIHggQ1MgMS43OCBtbSAoQVM1NjgtMDA4KSIsInNrdSI6Ik9SLUVQLTAwNC40Ny0wMS43OEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDUuMjkgeCBPRCA4Ljg1IHggQ1MgMS43OCBtbSAoQVM1NjgtMDA5KSIsInNrdSI6Ik9SLUVQLTAwNS4yOS0wMS43OEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDYuMDcgeCBPRCA5LjYzIHggQ1MgMS43OCBtbSAoQVM1NjgtMDEwKSIsInNrdSI6Ik9SLUVQLTAwNi4wNy0wMS43OEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDcuNjUgeCBPRCAxMS4yMSB4IENTIDEuNzggbW0gKEFTNTY4LTAxMSkiLCJza3UiOiJPUi1FUC0wMDcuNjUtMDEuNzhFNyIsInF0eSI6MjB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCA5LjI1IHggT0QgMTIuODEgeCBDUyAxLjc4IG1tIChBUzU2OC0wMTIpIiwic2t1IjoiT1ItRVAtMDA5LjI1LTAxLjc4RTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgOS4xOSB4IE9EIDE0LjQzIHggQ1MgMi42MiBtbSAoQVM1NjgtMTEwKSIsInNrdSI6Ik9SLUVQLTAwOS4xOS0wMi42MkU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDEwLjc3IHggT0QgMTYuMDEgeCBDUyAyLjYyIG1tIChBUzU2OC0xMTEpIiwic2t1IjoiT1ItRVAtMDEwLjc3LTAyLjYyRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTIuMzcgeCBPRCAxNy42MSB4IENTIDIuNjIgbW0gKEFTNTY4LTExMikiLCJza3UiOiJPUi1FUC0wMTIuMzctMDIuNjJFNyIsInF0eSI6MTN9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAxMy45NSB4IE9EIDE5LjE5IHggQ1MgMi42MiBtbSAoQVM1NjgtMTEzKSIsInNrdSI6Ik9SLUVQLTAxMy45NS0wMi42MkU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDE1LjU0IHggT0QgMjAuNzggeCBDUyAyLjYyIG1tIChBUzU2OC0xMTQpIiwic2t1IjoiT1ItRVAtMDE1LjU0LTAyLjYyRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTcuMTIgeCBPRCAyMi4zNiB4IENTIDIuNjIgbW0gKEFTNTY4LTExNSkiLCJza3UiOiJPUi1FUC0wMTcuMTItMDIuNjJFNyIsInF0eSI6MTN9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAxOC43MiB4IE9EIDIzLjk2IHggQ1MgMi42MiBtbSAoQVM1NjgtMTE2KSIsInNrdSI6Ik9SLUVQLTAxOC43Mi0wMi42MkU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDE4LjY0IHggT0QgMjUuNzAgeCBDUyAzLjUzIG1tIChBUzU2OC0yMTApIiwic2t1IjoiT1ItRVAtMDE4LjY0LTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjAuMjIgeCBPRCAyNy4yOCB4IENTIDMuNTMgbW0gKEFTNTY4LTIxMSkiLCJza3UiOiJPUi1FUC0wMjAuMjItMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyMS44MiB4IE9EIDI4Ljg4IHggQ1MgMy41MyBtbSAoQVM1NjgtMjEyKSIsInNrdSI6Ik9SLUVQLTAyMS44Mi0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDIzLjM5IHggT0QgMzAuNDUgeCBDUyAzLjUzIG1tIChBUzU2OC0yMTMpIiwic2t1IjoiT1ItRVAtMDIzLjM5LTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjUuMDAgeCBPRCAzMi4wNiB4IENTIDMuNTMgbW0gKEFTNTY4LTIxNCkiLCJza3UiOiJPUi1FUC0wMjUuMDAtMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyNi41NyB4IE9EIDMzLjYzIHggQ1MgMy41MyBtbSAoQVM1NjgtMjE1KSIsInNrdSI6Ik9SLUVQLTAyNi41Ny0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDI4LjE3IHggT0QgMzUuMjMgeCBDUyAzLjUzIG1tIChBUzU2OC0yMTYpIiwic2t1IjoiT1ItRVAtMDI4LjE3LTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjkuNzUgeCBPRCAzNi44MSB4IENTIDMuNTMgbW0gKEFTNTY4LTIxNykiLCJza3UiOiJPUi1FUC0wMjkuNzUtMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzMS4zNCB4IE9EIDM4LjQwIHggQ1MgMy41MyBtbSAoQVM1NjgtMjE4KSIsInNrdSI6Ik9SLUVQLTAzMS4zNC0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDMyLjkyIHggT0QgMzkuOTggeCBDUyAzLjUzIG1tIChBUzU2OC0yMTkpIiwic2t1IjoiT1ItRVAtMDMyLjkyLTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzQuNTIgeCBPRCA0MS41OCB4IENTIDMuNTMgbW0gKEFTNTY4LTIyMCkiLCJza3UiOiJPUi1FUC0wMzQuNTItMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzNi4xMCB4IE9EIDQzLjE2IHggQ1MgMy41MyBtbSAoQVM1NjgtMjIxKSIsInNrdSI6Ik9SLUVQLTAzNi4xMC0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDM3LjcwIHggT0QgNDQuNzYgeCBDUyAzLjUzIG1tIChBUzU2OC0yMjIpIiwic2t1IjoiT1ItRVAtMDM3LjcwLTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzcuNDcgeCBPRCA0OC4xNSB4IENTIDUuMzQgbW0gKEFTNTY4LTMyNSkiLCJza3UiOiJPUi1FUC0wMzcuNDctMDUuMzRFNyIsInF0eSI6N30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDQwLjY1IHggT0QgNTEuMzMgeCBDUyA1LjM0IG1tIChBUzU2OC0zMjYpIiwic2t1IjoiT1ItRVAtMDQwLjY1LTA1LjM0RTciLCJxdHkiOjd9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCA0My44MiB4IE9EIDU0LjUwIHggQ1MgNS4zNCBtbSAoQVM1NjgtMzI3KSIsInNrdSI6Ik9SLUVQLTA0My44Mi0wNS4zNEU3IiwicXR5Ijo3fV0sInZlcnNpb24iOjEsImNvbmZpcm1lZF9kdXBsaWNhdGUiOmZhbHNlfQ==]]'
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'ST-ORE-KIT-5A-RED');

  -- 3) Kit BOM: Blue Box (ST-ORE-KIT-5B-BLUE)
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active, application_note)
  SELECT v_shop_id, 'ST-ORE-KIT-5B-BLUE', 'O-RING EPDM BLUE BOX KIT ORKIT-5B (JIS P/G · 30 SIZES · 382 PCS) (ชุดโอริง EPDM กล่องน้ำเงิน)', 'ORKIT-5B', 'โอริง EPDM', 'EPDM', 0, 532.50, 532.50, 0, true, 'ชุดโอริง EPDM กล่องน้ำเงิน 382 ตัว/กล่อง 30 ขนาด (JIS P/G)
[[BOM64:eyJzdG9ja19tb2RlIjoicHVyY2hhc2VkX2JveCIsInNvdXJjZSI6IlNFQUxUSEFJIEVQRE0gS2l0IFNlZWQiLCJyZWZlcmVuY2Vfa2l0X2Nvc3QiOjUzMi41LCJjb21wb25lbnRzIjpbeyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDIuODAgeCBPRCA2LjYwIHggQ1MgMS45MCBtbSAoSklTIFAzKSIsInNrdSI6Ik9SLUVQLTAwMi44MC0wMS45MEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDMuODAgeCBPRCA3LjYwIHggQ1MgMS45MCBtbSAoSklTIFA0KSIsInNrdSI6Ik9SLUVQLTAwMy44MC0wMS45MEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDQuODAgeCBPRCA4LjYwIHggQ1MgMS45MCBtbSAoSklTIFA1KSIsInNrdSI6Ik9SLUVQLTAwNC44MC0wMS45MEU3IiwicXR5IjoxOH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDUuODAgeCBPRCA5LjYwIHggQ1MgMS45MCBtbSAoSklTIFA2KSIsInNrdSI6Ik9SLUVQLTAwNS44MC0wMS45MEU3IiwicXR5IjoxOH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDYuODAgeCBPRCAxMC42MCB4IENTIDEuOTAgbW0gKEpJUyBQNykiLCJza3UiOiJPUi1FUC0wMDYuODAtMDEuOTBFNyIsInF0eSI6MTh9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCA3LjgwIHggT0QgMTEuNjAgeCBDUyAxLjkwIG1tIChKSVMgUDgpIiwic2t1IjoiT1ItRVAtMDA3LjgwLTAxLjkwRTciLCJxdHkiOjE4fSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgOC44MCB4IE9EIDEyLjYwIHggQ1MgMS45MCBtbSAoSklTIFA5KSIsInNrdSI6Ik9SLUVQLTAwOC44MC0wMS45MEU3IiwicXR5IjoxOH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDkuODAgeCBPRCAxNC42MCB4IENTIDIuNDAgbW0gKEpJUyBQMTBBKSIsInNrdSI6Ik9SLUVQLTAwOS44MC0wMi40MEU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDEwLjgwIHggT0QgMTUuNjAgeCBDUyAyLjQwIG1tIChKSVMgUDExKSIsInNrdSI6Ik9SLUVQLTAxMC44MC0wMi40MEU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDExLjgwIHggT0QgMTYuNjAgeCBDUyAyLjQwIG1tIChKSVMgUDEyKSIsInNrdSI6Ik9SLUVQLTAxMS44MC0wMi40MEU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDEzLjgwIHggT0QgMTguNjAgeCBDUyAyLjQwIG1tIChKSVMgUDE0KSIsInNrdSI6Ik9SLUVQLTAxMy44MC0wMi40MEU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDE1LjgwIHggT0QgMjAuNjAgeCBDUyAyLjQwIG1tIChKSVMgUDE2KSIsInNrdSI6Ik9SLUVQLTAxNS44MC0wMi40MEU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDE3LjgwIHggT0QgMjIuNjAgeCBDUyAyLjQwIG1tIChKSVMgUDE4KSIsInNrdSI6Ik9SLUVQLTAxNy44MC0wMi40MEU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDE5LjgwIHggT0QgMjQuNjAgeCBDUyAyLjQwIG1tIChKSVMgUDIwKSIsInNrdSI6Ik9SLUVQLTAxOS44MC0wMi40MEU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDIwLjAwIHggT0QgMjYuMDAgeCBDUyAzLjAwIG1tIChKSVMgRzIwKSIsInNrdSI6Ik9SLUVQLTAyMC4wMC0wMy4wMEU3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDIyLjAwIHggT0QgMjguMDAgeCBDUyAzLjAwIG1tIChKSVMgRzIyKSIsInNrdSI6Ik9SLUVQLTAyMi4wMC0wMy4wMEU3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDIyLjEwIHggT0QgMjkuMTAgeCBDUyAzLjUwIG1tIChKSVMgUDIyLjQpIiwic2t1IjoiT1ItRVAtMDIyLjEwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjQuNDAgeCBPRCAzMC42MCB4IENTIDMuMTAgbW0gKEpJUyBHMjUpIiwic2t1IjoiT1ItRVAtMDI0LjQwLTAzLjEwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjQuNzAgeCBPRCAzMS43MCB4IENTIDMuNTAgbW0gKEpJUyBQMjUpIiwic2t1IjoiT1ItRVAtMDI0LjcwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjUuNzAgeCBPRCAzMi43MCB4IENTIDMuNTAgbW0gKEpJUyBQMjYpIiwic2t1IjoiT1ItRVAtMDI1LjcwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjkuNDAgeCBPRCAzNS42MCB4IENTIDMuMTAgbW0gKEpJUyBHMzApIiwic2t1IjoiT1ItRVAtMDI5LjQwLTAzLjEwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjkuNzAgeCBPRCAzNi43MCB4IENTIDMuNTAgbW0gKEpJUyBQMzApIiwic2t1IjoiT1ItRVAtMDI5LjcwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzEuNzAgeCBPRCAzOC43MCB4IENTIDMuNTAgbW0gKEpJUyBQMzIpIiwic2t1IjoiT1ItRVAtMDMxLjcwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzMuNzAgeCBPRCA0MC43MCB4IENTIDMuNTAgbW0gKEpJUyBQMzQpIiwic2t1IjoiT1ItRVAtMDMzLjcwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzQuNDAgeCBPRCA0MC42MCB4IENTIDMuMTAgbW0gKEpJUyBHMzUpIiwic2t1IjoiT1ItRVAtMDM0LjQwLTAzLjEwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzUuNzAgeCBPRCA0Mi43MCB4IENTIDMuNTAgbW0gKEpJUyBQMzYpIiwic2t1IjoiT1ItRVAtMDM1LjcwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzkuNDAgeCBPRCA0NS42MCB4IENTIDMuMTAgbW0gKEpJUyBHNDApIiwic2t1IjoiT1ItRVAtMDM5LjQwLTAzLjEwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzkuNzAgeCBPRCA0Ni43MCB4IENTIDMuNTAgbW0gKEpJUyBQNDApIiwic2t1IjoiT1ItRVAtMDM5LjcwLTAzLjUwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNDQuNDAgeCBPRCA1MC42MCB4IENTIDMuMTAgbW0gKEpJUyBHNDUpIiwic2t1IjoiT1ItRVAtMDQ0LjQwLTAzLjEwRTciLCJxdHkiOjExfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNDcuNzAgeCBPRCA1NC43MCB4IENTIDMuNTAgbW0gKEpJUyBQNDgpIiwic2t1IjoiT1ItRVAtMDQ3LjcwLTAzLjUwRTciLCJxdHkiOjEwfV0sInZlcnNpb24iOjEsImNvbmZpcm1lZF9kdXBsaWNhdGUiOmZhbHNlfQ==]]'
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'ST-ORE-KIT-5B-BLUE');
END $$;