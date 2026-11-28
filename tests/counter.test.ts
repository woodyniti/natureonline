import assert from 'node:assert';
import { SealSearchEngine, SealSearchParams } from '../src/modules/counter/sealSearchEngine';
import { LabelGenerator } from '../src/modules/counter/labelGenerator';
import { getProductPurchasePriceTHB } from '../src/utils/pricing';
import { Product } from '../src/types';

function createMockProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-001',
    shop_id: 'shop-01',
    sku: 'OIL SEAL NBR 25X45X10 TC',
    name: 'TC OIL SEAL NBR 25X45X10',
    category: 'OIL SEAL NBR TC',
    seal_type: 'TC',
    material: 'NBR',
    brand: 'SOG',
    inner_diameter: 25,
    outer_diameter: 45,
    width: 10,
    unit_dim: 'mm',
    sell_price: 150,
    purchase_price: 60,
    current_cost: 65,
    stock_qty: 15,
    factory_stock: 50,
    active: true,
    ...overrides
  };
}

console.log('--- Running Unit Tests for SealSearchEngine & Counter Module ---');

// Test 1: Exact dimension matching
{
  const p = createMockProduct({ inner_diameter: 25, outer_diameter: 45, width: 10 });
  const params: SealSearchParams = { inner_diameter: 25, outer_diameter: 45, width: 10, tolerance: 0 };
  const res = SealSearchEngine.matchProduct(p, params);

  assert(res !== null, 'Should match exact dimensions');
  assert.strictEqual(res.matchQuality, 'EXACT');
  assert.strictEqual(res.deltaScore, 0);
  assert(res.deltaDescription.includes('ตรงกันเป๊ะ'));
  console.log('✓ Test 1 Passed: Exact dimension match');
}

// Test 2: Near dimension matching within tolerance (±0.5mm)
{
  const p = createMockProduct({ inner_diameter: 25.2, outer_diameter: 45.4, width: 10 });
  const params: SealSearchParams = { inner_diameter: 25, outer_diameter: 45, width: 10, tolerance: 0.5 };
  const res = SealSearchEngine.matchProduct(p, params);

  assert(res !== null, 'Should match within 0.5mm tolerance');
  assert.strictEqual(res.matchQuality, 'NEAR_DIMENSION');
  assert.strictEqual(res.deltaScore, 0.6); // 0.2 + 0.4
  assert(res.substituteNote?.includes('ขนาดใกล้เคียง'));
  console.log('✓ Test 2 Passed: Near dimension matching within tolerance');
}

// Test 3: Tolerance rejection (diff exceeds tolerance)
{
  const p = createMockProduct({ inner_diameter: 25, outer_diameter: 46.5, width: 10 });
  const params: SealSearchParams = { inner_diameter: 25, outer_diameter: 45, width: 10, tolerance: 0.5 };
  const res = SealSearchEngine.matchProduct(p, params);

  assert.strictEqual(res, null, 'Should reject when OD diff 1.5 > 0.5');
  console.log('✓ Test 3 Passed: Tolerance limit strictly enforced');
}

// Test 4: Substitute Material Upgrade (Requested NBR, found FKM/Viton with same dimensions)
{
  const p = createMockProduct({
    sku: 'OIL SEAL VITON 25X45X10 TC',
    name: 'TC OIL SEAL VITON 25X45X10',
    material: 'VITON',
    category: 'OIL SEAL VITON TC',
    inner_diameter: 25,
    outer_diameter: 45,
    width: 10
  });
  const params: SealSearchParams = {
    inner_diameter: 25,
    outer_diameter: 45,
    width: 10,
    material: 'NBR',
    allowSubstitutes: true
  };
  const res = SealSearchEngine.matchProduct(p, params);

  assert(res !== null);
  assert.strictEqual(res.matchQuality, 'SUBSTITUTE_MATERIAL');
  assert(res.substituteNote?.includes('Viton/FKM'), 'Should highlight Viton upgrade');
  console.log('✓ Test 4 Passed: Substitute material upgrade detection');
}

// Test 5: Fallback dimension extraction from text when columns are null
{
  const parsed3 = SealSearchEngine.parseDimensionsFromText('TC OIL SEAL NBR 58X80X8 SOG');
  assert.strictEqual(parsed3.id, 58);
  assert.strictEqual(parsed3.od, 80);
  assert.strictEqual(parsed3.w, 8);

  const parsedOring = SealSearchEngine.parseDimensionsFromText('O-RING VITON 350X6');
  assert.strictEqual(parsedOring.id, 350);
  assert.strictEqual(parsedOring.w, 6);
  assert.strictEqual(parsedOring.od, 362); // 350 + 2*6

  const pNoCols = createMockProduct({
    inner_diameter: null,
    outer_diameter: null,
    width: null,
    sku: 'OIL SEAL NBR 30X50X10 TC',
    name: 'TC OIL SEAL 30X50X10'
  });
  const res = SealSearchEngine.matchProduct(pNoCols, { inner_diameter: 30, outer_diameter: 50, width: 10 });
  assert(res !== null, 'Should resolve dimensions from text fallback');
  assert.strictEqual(res.matchQuality, 'EXACT');
  console.log('✓ Test 5 Passed: Text fallback dimension extraction');
}

// Test 6: In-stock prioritization in search sorting
{
  const pOutOfStock = createMockProduct({ id: 'p1', stock_qty: 0, factory_stock: 0 });
  const pFactoryOnly = createMockProduct({ id: 'p2', stock_qty: 0, factory_stock: 20 });
  const pShopReady = createMockProduct({ id: 'p3', stock_qty: 5, factory_stock: 10 });

  const list = [pOutOfStock, pFactoryOnly, pShopReady];
  const sorted = SealSearchEngine.search(list, { inner_diameter: 25, outer_diameter: 45, width: 10 });

  assert.strictEqual(sorted[0].product.id, 'p3', 'Shop ready must be ranked first');
  assert.strictEqual(sorted[1].product.id, 'p2', 'Factory stock must be ranked second');
  assert.strictEqual(sorted[2].product.id, 'p1', 'Out of stock must be ranked last');
  console.log('✓ Test 6 Passed: In-stock prioritization in search ranking');
}

// Test 7: Floating point tolerance boundary guard (25.1 vs 25 at tol = 0.1)
{
  const p = createMockProduct({ inner_diameter: 25.1, outer_diameter: 45, width: 10 });
  const res = SealSearchEngine.matchProduct(p, { inner_diameter: 25, outer_diameter: 45, width: 10, tolerance: 0.1 });
  assert(res !== null, 'IEEE-754 epsilon guard must accept 25.1 with tolerance 0.1');
  assert.strictEqual(res.matchQuality, 'NEAR_DIMENSION');
  console.log('✓ Test 7 Passed: IEEE-754 floating point tolerance boundary');
}

// Test 8: Synonyms and Aliases (FKM matches VITON, ORING matches O-RING, TB matches SB)
{
  const pFkm = createMockProduct({ material: 'FKM', category: 'OIL SEAL FKM TC' });
  const matchViton = SealSearchEngine.matchesMaterial(pFkm.material || '', 'VITON');
  assert.strictEqual(matchViton, true, 'FKM must match VITON');

  const pOring = createMockProduct({ seal_type: 'ORING', category: 'O-RING NBR' });
  const matchOring = SealSearchEngine.matchesSealType(pOring.category || '', 'O-RING');
  assert.strictEqual(matchOring, true, 'ORING must match O-RING');

  const pTb = createMockProduct({ seal_type: 'TB', category: 'OIL SEAL TB' });
  const matchSb = SealSearchEngine.matchesSealType(pTb.category || '', 'SB');
  assert.strictEqual(matchSb, true, 'TB must match SB/TB metal case');
  console.log('✓ Test 8 Passed: Material and Seal Type synonym normalization');
}

// Test 9: LabelGenerator XSS Escaping Protection
{
  const maliciousProduct = createMockProduct({
    sku: 'TEST<script>alert(1)</script>',
    name: 'Evil Seal " onmouseover="alert(2)"',
    brand: '<img src=x onerror=alert(3)>',
    material: 'Viton<svg/onload=alert(4)>',
    unit_dim: 'mm"><script>alert(5)</script>'
  });

  const labelHtml = LabelGenerator.renderLabelHTML(maliciousProduct, {
    size: 'SMALL_BAG',
    includePrice: true,
    includeVat: true,
    includeBarcode: false
  });

  assert(!labelHtml.includes('<script>'), 'Raw <script> tags must be sanitized');
  assert(!labelHtml.includes('<img src=x'), 'Raw <img> tags must be sanitized');
  assert(!labelHtml.includes('<svg/onload'), 'Raw <svg> tags must be sanitized');
  assert(labelHtml.includes('&lt;script&gt;'), 'Must be safely escaped with HTML entities');
  console.log('✓ Test 9 Passed: LabelGenerator XSS sanitization and entity escaping');
}

// Test 10: Strict adherence to ราคา Min (Price List 06)
{
  const pWithNotes = createMockProduct({
    purchase_price: 0,
    buy_price: null,
    current_cost: 300, // Weighted-average cost (must NOT be used)
    note: '[THB_BUY:120.50] Special Price'
  });

  const cost = getProductPurchasePriceTHB(pWithNotes);
  assert.strictEqual(cost, 120.50, 'Must extract ราคา Min from note tag, ignoring current_cost 300');
  console.log('✓ Test 10 Passed: Strict ราคา Min parity enforcement (Price List 06)');
}

console.log('\n🎉 ALL 10 SEAL SEARCH & COUNTER UNIT TESTS PASSED WITH 100% SUCCESS!');
