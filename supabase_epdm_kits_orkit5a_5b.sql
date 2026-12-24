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
  SELECT v_shop_id, 'ST-ORE-KIT-5A-RED', 'O-RING EPDM RED BOX KIT ORKIT-5A (AS568 · 30 SIZES · 382 PCS) (ชุดโอริง EPDM กล่องแดง)', 'ORKIT-5A', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true, 'ชุดโอริง EPDM กล่องแดง 382 ตัว/กล่อง 30 ขนาด (AS568)
[[BOM64:eyJzdG9ja19tb2RlIjoicHVyY2hhc2VkX2JveCIsInNvdXJjZSI6IlNFQUxUSEFJIEVQRE0gS2l0IFNlZWQiLCJyZWZlcmVuY2Vfa2l0X2Nvc3QiOjAsImNvbXBvbmVudHMiOlt7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMi45MCB4IE9EIDYuNDYgeCBDUyAxLjc4IG1tIChBUzU2OC0wMDYpIiwic2t1IjoiT1ItRVAtMDAyLjkwLTAxLjc4RTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMy42OSB4IE9EIDcuMjUgeCBDUyAxLjc4IG1tIChBUzU2OC0wMDcpIiwic2t1IjoiT1ItRVAtMDAzLjY5LTAxLjc4RTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNC40NyB4IE9EIDguMDMgeCBDUyAxLjc4IG1tIChBUzU2OC0wMDgpIiwic2t1IjoiT1ItRVAtMDA0LjQ3LTAxLjc4RTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNS4yOSB4IE9EIDguODUgeCBDUyAxLjc4IG1tIChBUzU2OC0wMDkpIiwic2t1IjoiT1ItRVAtMDA1LjI5LTAxLjc4RTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNi4wNyB4IE9EIDkuNjMgeCBDUyAxLjc4IG1tIChBUzU2OC0wMTApIiwic2t1IjoiT1ItRVAtMDA2LjA3LTAxLjc4RTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNy42NSB4IE9EIDExLjIxIHggQ1MgMS43OCBtbSAoQVM1NjgtMDExKSIsInNrdSI6Ik9SLUVQLTAwNy42NS0wMS43OEU3IiwicXR5IjoyMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDkuMjUgeCBPRCAxMi44MSB4IENTIDEuNzggbW0gKEFTNTY4LTAxMikiLCJza3UiOiJPUi1FUC0wMDkuMjUtMDEuNzhFNyIsInF0eSI6MjB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCA5LjE5IHggT0QgMTQuNDMgeCBDUyAyLjYyIG1tIChBUzU2OC0xMTApIiwic2t1IjoiT1ItRVAtMDA5LjE5LTAyLjYyRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTAuNzcgeCBPRCAxNi4wMSB4IENTIDIuNjIgbW0gKEFTNTY4LTExMSkiLCJza3UiOiJPUi1FUC0wMTAuNzctMDIuNjJFNyIsInF0eSI6MTN9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAxMi4zNyB4IE9EIDE3LjYxIHggQ1MgMi42MiBtbSAoQVM1NjgtMTEyKSIsInNrdSI6Ik9SLUVQLTAxMi4zNy0wMi42MkU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDEzLjk1IHggT0QgMTkuMTkgeCBDUyAyLjYyIG1tIChBUzU2OC0xMTMpIiwic2t1IjoiT1ItRVAtMDEzLjk1LTAyLjYyRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTUuNTQgeCBPRCAyMC43OCB4IENTIDIuNjIgbW0gKEFTNTY4LTExNCkiLCJza3UiOiJPUi1FUC0wMTUuNTQtMDIuNjJFNyIsInF0eSI6MTN9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAxNy4xMiB4IE9EIDIyLjM2IHggQ1MgMi42MiBtbSAoQVM1NjgtMTE1KSIsInNrdSI6Ik9SLUVQLTAxNy4xMi0wMi42MkU3IiwicXR5IjoxM30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDE4LjcyIHggT0QgMjMuOTYgeCBDUyAyLjYyIG1tIChBUzU2OC0xMTYpIiwic2t1IjoiT1ItRVAtMDE4LjcyLTAyLjYyRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTguNjQgeCBPRCAyNS43MCB4IENTIDMuNTMgbW0gKEFTNTY4LTIxMCkiLCJza3UiOiJPUi1FUC0wMTguNjQtMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyMC4yMiB4IE9EIDI3LjI4IHggQ1MgMy41MyBtbSAoQVM1NjgtMjExKSIsInNrdSI6Ik9SLUVQLTAyMC4yMi0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDIxLjgyIHggT0QgMjguODggeCBDUyAzLjUzIG1tIChBUzU2OC0yMTIpIiwic2t1IjoiT1ItRVAtMDIxLjgyLTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjMuMzkgeCBPRCAzMC40NSB4IENTIDMuNTMgbW0gKEFTNTY4LTIxMykiLCJza3UiOiJPUi1FUC0wMjMuMzktMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyNS4wMCB4IE9EIDMyLjA2IHggQ1MgMy41MyBtbSAoQVM1NjgtMjE0KSIsInNrdSI6Ik9SLUVQLTAyNS4wMC0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDI2LjU3IHggT0QgMzMuNjMgeCBDUyAzLjUzIG1tIChBUzU2OC0yMTUpIiwic2t1IjoiT1ItRVAtMDI2LjU3LTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjguMTcgeCBPRCAzNS4yMyB4IENTIDMuNTMgbW0gKEFTNTY4LTIxNikiLCJza3UiOiJPUi1FUC0wMjguMTctMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyOS43NSB4IE9EIDM2LjgxIHggQ1MgMy41MyBtbSAoQVM1NjgtMjE3KSIsInNrdSI6Ik9SLUVQLTAyOS43NS0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDMxLjM0IHggT0QgMzguNDAgeCBDUyAzLjUzIG1tIChBUzU2OC0yMTgpIiwic2t1IjoiT1ItRVAtMDMxLjM0LTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzIuOTIgeCBPRCAzOS45OCB4IENTIDMuNTMgbW0gKEFTNTY4LTIxOSkiLCJza3UiOiJPUi1FUC0wMzIuOTItMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzNC41MiB4IE9EIDQxLjU4IHggQ1MgMy41MyBtbSAoQVM1NjgtMjIwKSIsInNrdSI6Ik9SLUVQLTAzNC41Mi0wMy41M0U3IiwicXR5IjoxMH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDM2LjEwIHggT0QgNDMuMTYgeCBDUyAzLjUzIG1tIChBUzU2OC0yMjEpIiwic2t1IjoiT1ItRVAtMDM2LjEwLTAzLjUzRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMzcuNzAgeCBPRCA0NC43NiB4IENTIDMuNTMgbW0gKEFTNTY4LTIyMikiLCJza3UiOiJPUi1FUC0wMzcuNzAtMDMuNTNFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzNy40NyB4IE9EIDQ4LjE1IHggQ1MgNS4zNCBtbSAoQVM1NjgtMzI1KSIsInNrdSI6Ik9SLUVQLTAzNy40Ny0wNS4zNEU3IiwicXR5Ijo3fSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNDAuNjUgeCBPRCA1MS4zMyB4IENTIDUuMzQgbW0gKEFTNTY4LTMyNikiLCJza3UiOiJPUi1FUC0wNDAuNjUtMDUuMzRFNyIsInF0eSI6N30seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDQzLjgyIHggT0QgNTQuNTAgeCBDUyA1LjM0IG1tIChBUzU2OC0zMjcpIiwic2t1IjoiT1ItRVAtMDQzLjgyLTA1LjM0RTciLCJxdHkiOjd9XSwidmVyc2lvbiI6MSwiY29uZmlybWVkX2R1cGxpY2F0ZSI6ZmFsc2V9]]'
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'ST-ORE-KIT-5A-RED');

  -- 3) Kit BOM: Blue Box (ST-ORE-KIT-5B-BLUE)
  INSERT INTO public.products (shop_id, sku, name, part_no, category, material, sell_price, purchase_price, current_cost, stock_qty, active, application_note)
  SELECT v_shop_id, 'ST-ORE-KIT-5B-BLUE', 'O-RING EPDM BLUE BOX KIT ORKIT-5B (JIS P/G · 30 SIZES · 382 PCS) (ชุดโอริง EPDM กล่องน้ำเงิน)', 'ORKIT-5B', 'โอริง EPDM', 'EPDM', 0, 0, 0, 0, true, 'ชุดโอริง EPDM กล่องน้ำเงิน 382 ตัว/กล่อง 30 ขนาด (JIS P/G)
[[BOM64:eyJzdG9ja19tb2RlIjoicHVyY2hhc2VkX2JveCIsInNvdXJjZSI6IlNFQUxUSEFJIEVQRE0gS2l0IFNlZWQiLCJyZWZlcmVuY2Vfa2l0X2Nvc3QiOjAsImNvbXBvbmVudHMiOlt7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMi44MCB4IE9EIDYuNjAgeCBDUyAxLjkwIG1tIChKSVMgUDMpIiwic2t1IjoiT1ItRVAtMDAyLjgwLTAxLjkwRTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMy44MCB4IE9EIDcuNjAgeCBDUyAxLjkwIG1tIChKSVMgUDQpIiwic2t1IjoiT1ItRVAtMDAzLjgwLTAxLjkwRTciLCJxdHkiOjIwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNC44MCB4IE9EIDguNjAgeCBDUyAxLjkwIG1tIChKSVMgUDUpIiwic2t1IjoiT1ItRVAtMDA0LjgwLTAxLjkwRTciLCJxdHkiOjE4fSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNS44MCB4IE9EIDkuNjAgeCBDUyAxLjkwIG1tIChKSVMgUDYpIiwic2t1IjoiT1ItRVAtMDA1LjgwLTAxLjkwRTciLCJxdHkiOjE4fSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgNi44MCB4IE9EIDEwLjYwIHggQ1MgMS45MCBtbSAoSklTIFA3KSIsInNrdSI6Ik9SLUVQLTAwNi44MC0wMS45MEU3IiwicXR5IjoxOH0seyJyZWZlcmVuY2VfdW5pdF9wcmljZSI6MCwiYWxsb2NhdGVkX3VuaXRfY29zdCI6MCwibmFtZSI6Ik8tUmluZyBFUERNIElEIDcuODAgeCBPRCAxMS42MCB4IENTIDEuOTAgbW0gKEpJUyBQOCkiLCJza3UiOiJPUi1FUC0wMDcuODAtMDEuOTBFNyIsInF0eSI6MTh9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCA4LjgwIHggT0QgMTIuNjAgeCBDUyAxLjkwIG1tIChKSVMgUDkpIiwic2t1IjoiT1ItRVAtMDA4LjgwLTAxLjkwRTciLCJxdHkiOjE4fSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgOS44MCB4IE9EIDE0LjYwIHggQ1MgMi40MCBtbSAoSklTIFAxMEEpIiwic2t1IjoiT1ItRVAtMDA5LjgwLTAyLjQwRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTAuODAgeCBPRCAxNS42MCB4IENTIDIuNDAgbW0gKEpJUyBQMTEpIiwic2t1IjoiT1ItRVAtMDEwLjgwLTAyLjQwRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTEuODAgeCBPRCAxNi42MCB4IENTIDIuNDAgbW0gKEpJUyBQMTIpIiwic2t1IjoiT1ItRVAtMDExLjgwLTAyLjQwRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTMuODAgeCBPRCAxOC42MCB4IENTIDIuNDAgbW0gKEpJUyBQMTQpIiwic2t1IjoiT1ItRVAtMDEzLjgwLTAyLjQwRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTUuODAgeCBPRCAyMC42MCB4IENTIDIuNDAgbW0gKEpJUyBQMTYpIiwic2t1IjoiT1ItRVAtMDE1LjgwLTAyLjQwRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTcuODAgeCBPRCAyMi42MCB4IENTIDIuNDAgbW0gKEpJUyBQMTgpIiwic2t1IjoiT1ItRVAtMDE3LjgwLTAyLjQwRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMTkuODAgeCBPRCAyNC42MCB4IENTIDIuNDAgbW0gKEpJUyBQMjApIiwic2t1IjoiT1ItRVAtMDE5LjgwLTAyLjQwRTciLCJxdHkiOjEzfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjAuMDAgeCBPRCAyNi4wMCB4IENTIDMuMDAgbW0gKEpJUyBHMjApIiwic2t1IjoiT1ItRVAtMDIwLjAwLTAzLjAwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjIuMDAgeCBPRCAyOC4wMCB4IENTIDMuMDAgbW0gKEpJUyBHMjIpIiwic2t1IjoiT1ItRVAtMDIyLjAwLTAzLjAwRTciLCJxdHkiOjEwfSx7InJlZmVyZW5jZV91bml0X3ByaWNlIjowLCJhbGxvY2F0ZWRfdW5pdF9jb3N0IjowLCJuYW1lIjoiTy1SaW5nIEVQRE0gSUQgMjIuMTAgeCBPRCAyOS4xMCB4IENTIDMuNTAgbW0gKEpJUyBQMjIuNCkiLCJza3UiOiJPUi1FUC0wMjIuMTAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyNC40MCB4IE9EIDMwLjYwIHggQ1MgMy4xMCBtbSAoSklTIEcyNSkiLCJza3UiOiJPUi1FUC0wMjQuNDAtMDMuMTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyNC43MCB4IE9EIDMxLjcwIHggQ1MgMy41MCBtbSAoSklTIFAyNSkiLCJza3UiOiJPUi1FUC0wMjQuNzAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyNS43MCB4IE9EIDMyLjcwIHggQ1MgMy41MCBtbSAoSklTIFAyNikiLCJza3UiOiJPUi1FUC0wMjUuNzAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyOS40MCB4IE9EIDM1LjYwIHggQ1MgMy4xMCBtbSAoSklTIEczMCkiLCJza3UiOiJPUi1FUC0wMjkuNDAtMDMuMTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAyOS43MCB4IE9EIDM2LjcwIHggQ1MgMy41MCBtbSAoSklTIFAzMCkiLCJza3UiOiJPUi1FUC0wMjkuNzAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzMS43MCB4IE9EIDM4LjcwIHggQ1MgMy41MCBtbSAoSklTIFAzMikiLCJza3UiOiJPUi1FUC0wMzEuNzAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzMy43MCB4IE9EIDQwLjcwIHggQ1MgMy41MCBtbSAoSklTIFAzNCkiLCJza3UiOiJPUi1FUC0wMzMuNzAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzNC40MCB4IE9EIDQwLjYwIHggQ1MgMy4xMCBtbSAoSklTIEczNSkiLCJza3UiOiJPUi1FUC0wMzQuNDAtMDMuMTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzNS43MCB4IE9EIDQyLjcwIHggQ1MgMy41MCBtbSAoSklTIFAzNikiLCJza3UiOiJPUi1FUC0wMzUuNzAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzOS40MCB4IE9EIDQ1LjYwIHggQ1MgMy4xMCBtbSAoSklTIEc0MCkiLCJza3UiOiJPUi1FUC0wMzkuNDAtMDMuMTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCAzOS43MCB4IE9EIDQ2LjcwIHggQ1MgMy41MCBtbSAoSklTIFA0MCkiLCJza3UiOiJPUi1FUC0wMzkuNzAtMDMuNTBFNyIsInF0eSI6MTB9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCA0NC40MCB4IE9EIDUwLjYwIHggQ1MgMy4xMCBtbSAoSklTIEc0NSkiLCJza3UiOiJPUi1FUC0wNDQuNDAtMDMuMTBFNyIsInF0eSI6MTF9LHsicmVmZXJlbmNlX3VuaXRfcHJpY2UiOjAsImFsbG9jYXRlZF91bml0X2Nvc3QiOjAsIm5hbWUiOiJPLVJpbmcgRVBETSBJRCA0Ny43MCB4IE9EIDU0LjcwIHggQ1MgMy41MCBtbSAoSklTIFA0OCkiLCJza3UiOiJPUi1FUC0wNDcuNzAtMDMuNTBFNyIsInF0eSI6MTB9XSwidmVyc2lvbiI6MSwiY29uZmlybWVkX2R1cGxpY2F0ZSI6ZmFsc2V9]]'
  WHERE NOT EXISTS (SELECT 1 FROM public.products WHERE shop_id = v_shop_id AND sku = 'ST-ORE-KIT-5B-BLUE');
END $$;