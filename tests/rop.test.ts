import assert from 'node:assert';
import { ROPEngine } from '../src/modules/purchasing/ropEngine';
import { Product } from '../src/types/product';

console.log('--- Running Unit Tests for Auto PO & ROP Engine ---');

// Test 1: Sufficient stock -> no replenishment alert
const pNormal: Product = {
  id: '00000000-0000-0000-0000-000000000001',
  shop_id: 'shop-01',
  sku: 'OK-ITEM',
  name: 'Seal Normal Stock',
  category: 'OIL SEAL',
  sell_price: 200,
  purchase_price: 100,
  current_cost: 100,
  stock_qty: 25,
  factory_stock: 50,
  min_safety_stock_qty: 10,
  active: true
};
assert.strictEqual(ROPEngine.calculateProductROP(pNormal), null, 'Product with stock 25 > ROP 10 should not alert');
console.log('✓ Test 1 Passed: Sufficient stock triggers no alert');

// Test 2: Out of stock (0) with 0 factory stock -> CRITICAL urgency
const pCritical: Product = {
  id: '00000000-0000-0000-0000-000000000002',
  shop_id: 'shop-01',
  sku: 'CRITICAL-ITEM',
  name: 'Seal Out Of Stock',
  category: 'OIL SEAL',
  sell_price: 500,
  purchase_price: 250,
  current_cost: 250,
  stock_qty: 0,
  factory_stock: 0,
  min_safety_stock_qty: 10,
  moq: 5,
  pack_size: 1,
  active: true
};
const alertCrit = ROPEngine.calculateProductROP(pCritical);
assert.notStrictEqual(alertCrit, null, 'Must trigger alert');
assert.strictEqual(alertCrit!.urgency, 'CRITICAL', '0 stock and 0 factory must be CRITICAL');
assert.strictEqual(alertCrit!.unit_cost, 250, 'Must use ราคา Min (250)');
console.log('✓ Test 2 Passed: Zero stock & zero factory stock triggers CRITICAL alert');

// Test 3: Pack size rounding and MOQ constraint
const pPackSize: Product = {
  id: '00000000-0000-0000-0000-000000000003',
  shop_id: 'shop-01',
  sku: 'PACK-ITEM',
  name: 'O-Ring Pack Item',
  category: 'O-RING',
  sell_price: 50,
  purchase_price: 20,
  current_cost: 20,
  stock_qty: 2,
  factory_stock: 0,
  min_safety_stock_qty: 10, // Deficit to 20 is 18
  moq: 10,
  pack_size: 5, // 18 rounded up to nearest 5 is 20
  active: true
};
const alertPack = ROPEngine.calculateProductROP(pPackSize);
assert.notStrictEqual(alertPack, null);
assert.strictEqual(alertPack!.suggested_qty % 5, 0, 'Suggested qty must be multiple of pack_size (5)');
assert.strictEqual(alertPack!.suggested_qty, 20, '18 units deficit rounded to pack size 5 is 20');
assert.strictEqual(alertPack!.estimated_cost, 400, '20 * 20 = 400 THB');
console.log('✓ Test 3 Passed: Pack size rounding and MOQ arithmetic');

// Test 4: Factory stock fallback sets WARNING instead of CRITICAL
const pWarning: Product = {
  id: '00000000-0000-0000-0000-000000000004',
  shop_id: 'shop-01',
  sku: 'WARN-ITEM',
  name: 'Shop 0 but Factory 100',
  category: 'HYDRAULIC',
  sell_price: 800,
  purchase_price: 400,
  current_cost: 400,
  stock_qty: 0,
  factory_stock: 100, // Factory has stock!
  min_safety_stock_qty: 5,
  active: true
};
const alertWarn = ROPEngine.calculateProductROP(pWarning);
assert.notStrictEqual(alertWarn, null);
assert.strictEqual(alertWarn!.urgency, 'WARNING', 'Shop 0 with Factory > 0 should be WARNING (transfer possible)');
console.log('✓ Test 4 Passed: Factory stock dampens urgency to WARNING');

// Test 5: Draft PO Generation
const mockSuggestion = {
  supplier_id: 'SUPP-01',
  supplier_name: 'Ecoseal Co., Ltd.',
  total_items: 2,
  total_units: 30,
  total_investment: 6000,
  items: [alertCrit!, alertPack!]
};
const draftPo = ROPEngine.createDraftPOFromSuggestion('shop-01', mockSuggestion);
assert.strictEqual(draftPo.supplier_name, 'Ecoseal Co., Ltd.');
assert.strictEqual(draftPo.items?.length, 2);
assert.strictEqual(draftPo.total_amount, 6000);
assert.strictEqual(draftPo.status, 'draft');
assert.match(draftPo.po_no || '', /^PO-\d{8}-\d{4}$/, 'PO number must match PO-YYYYMMDD-XXXX');
console.log('✓ Test 5 Passed: Draft Purchase Order auto-generation');

console.log('\n🎉 ALL 5 ROP & AUTO-PO UNIT TESTS PASSED WITH 100% SUCCESS!');
