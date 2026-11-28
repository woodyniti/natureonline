import assert from 'node:assert';
import { 
  getProductPurchasePriceTHB, 
  getProductBuyVatType, 
  getProductPurchasePriceNet, 
  getProductPurchasePriceVatAmount, 
  getProductPurchasePriceInclusive,
  calcProfitMetrics 
} from '../src/utils/pricing';
import { Product } from '../src/types/product';

console.log('--- Running Comprehensive Unit Tests for Pricing & Cost Parity ---');

// Test 1: Direct purchase_price (ราคา Min) takes absolute precedence
const p1: Product = {
  id: '00000000-0000-0000-0000-000000000001',
  shop_id: '00000000-0000-0000-0000-000000000001',
  active: true,
  category: 'OIL SEAL VITON',
  stock_qty: 0,
  factory_stock: 51,
  sku: '107018V',
  name: 'TC OIL SEAL VITON 130X170X12',
  sell_price: 1138,
  current_cost: 698.00,
  purchase_price: 698.00,
  buy_price: 323.99,
  buy_vat_type: 'excluded',
  application_note: '[THB_BUY:323.99]\n[BUY_VAT:excluded]'
};
assert.strictEqual(getProductPurchasePriceTHB(p1), 698.00, 'Direct purchase_price must override outdated note');
console.log('✓ Test 1 Passed: purchase_price (ราคา Min) takes precedence over buy_price and notes');

// Test 2: buy_price fallback when purchase_price is 0/absent
const p2: Partial<Product> = {
  sku: 'SAMPLE-BUY-PRICE',
  sell_price: 500,
  purchase_price: 0,
  buy_price: 150.00,
  current_cost: 400.00 // Must NOT be picked over buy_price!
};
assert.strictEqual(getProductPurchasePriceTHB(p2), 150.00, 'buy_price must be selected when purchase_price is 0');
console.log('✓ Test 2 Passed: buy_price fallback works (does not use current_cost)');

// Test 3: Note fallback for both [THB_BUY:xxx] and [BUY_THB:xxx]
const p3a: Partial<Product> = {
  sku: 'SAMPLE-TAG-A',
  purchase_price: 0,
  application_note: '[THB_BUY:250.50]'
};
assert.strictEqual(getProductPurchasePriceTHB(p3a), 250.50, '[THB_BUY:xxx] fallback works');

const p3b: Partial<Product> = {
  sku: 'SAMPLE-TAG-B',
  purchase_price: 0,
  note: '[BUY_THB:180.75]'
};
assert.strictEqual(getProductPurchasePriceTHB(p3b), 180.75, '[BUY_THB:xxx] fallback works');
console.log('✓ Test 3 Passed: Both note tag formats ([THB_BUY] and [BUY_THB]) work');

// Test 4: Profit & Margin calculation
const metrics = calcProfitMetrics(1138, 698.00);
assert.strictEqual(metrics.profit, 440.00, 'Profit should be 440.00');
assert.strictEqual(metrics.marginPercent, 38.7, 'Margin should be 38.7%');
console.log('✓ Test 4 Passed: Profit and Margin metrics are exact');

// Test 5: Explicit buy_vat_type: 'excluded' is not overridden by note
const p5: Partial<Product> = {
  buy_vat_type: 'excluded',
  application_note: '[BUY_VAT:included]'
};
assert.strictEqual(getProductBuyVatType(p5), 'excluded', 'Explicit buy_vat_type excluded must take precedence');

assert.strictEqual(getProductBuyVatType({ buy_vat_type: 'included' }), 'included');
assert.strictEqual(getProductBuyVatType({ buy_vat_type: 'no_vat' }), 'no_vat');
console.log('✓ Test 5 Passed: VAT type determination with strict precedence');

// Test 6: Net, VAT amount, and Inclusive amounts
const p6: Partial<Product> = { purchase_price: 107, buy_vat_type: 'included' };
const net = getProductPurchasePriceNet(p6);
assert.strictEqual(net, 100, 'Net for 107 included VAT should be 100');
const vatAmt = getProductPurchasePriceVatAmount(p6);
assert.strictEqual(vatAmt, 7, 'VAT amount for 107 included VAT should be 7');
const incl = getProductPurchasePriceInclusive({ purchase_price: 100, buy_vat_type: 'excluded' });
assert.strictEqual(incl, 107, 'Inclusive for 100 excluded VAT should be 107');
console.log('✓ Test 6 Passed: VAT Net, Amount, and Inclusive formulas');

console.log('\n🎉 ALL 6 COMPREHENSIVE UNIT TESTS PASSED WITH 100% SUCCESS!');
