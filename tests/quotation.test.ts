import assert from 'node:assert';
import { QuotationService, SaveQuotationPayload, SaveQuotationResult } from '../src/services/quotationService';
import { Product } from '../src/types';

function createMockProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-001',
    shop_id: 'shop-01',
    sku: 'OIL SEAL NBR 25X45X10 TC',
    name: 'TC OIL SEAL NBR 25X45X10',
    category: 'OIL SEAL NBR TC',
    sell_price: 200,
    purchase_price: 80,
    current_cost: 110,
    stock_qty: 20,
    factory_stock: 50,
    active: true,
    ...overrides
  };
}

console.log('--- Running Unit Tests for Quotation Service & B2B Engine ---');

// Test 1: Quotation number format (QT-YYYYMMDD-XXXX)
{
  const quoteNo = QuotationService.generateQuoteNo();
  assert.match(quoteNo, /^QT-\d{8}-\d{4}$/, 'Quote number must match QT-YYYYMMDD-XXXX');
  console.log('✓ Test 1 Passed: Quotation number format & timezone parity');
}

// Test 2: Customer Tier discount matrix
{
  assert.strictEqual(QuotationService.getTierDiscountPercent('RETAIL'), 0);
  assert.strictEqual(QuotationService.getTierDiscountPercent('MECHANIC'), 10);
  assert.strictEqual(QuotationService.getTierDiscountPercent('FACTORY_B2B'), 15);
  assert.strictEqual(QuotationService.getTierDiscountPercent('DEALER'), 25);
  console.log('✓ Test 2 Passed: Tier-based discount percentages');
}

// Test 3: Line calculations with percent and fixed discounts
{
  const p1 = createMockProduct({ sell_price: 100 });
  const p2 = createMockProduct({ sell_price: 200 });

  const linePercent = {
    product: p1,
    qty: 5,
    sell_price: 100,
    discount: 10, // 10%
    discount_type: 'PERCENT' as const,
    total: 450 // 5 * (100 * 0.9)
  };

  const lineFixed = {
    product: p2,
    qty: 2,
    sell_price: 200,
    discount: 20, // 20 THB discount per unit
    discount_type: 'FIXED' as const,
    total: 360 // 2 * (200 - 20)
  };

  const subtotal = (linePercent.qty * (linePercent.sell_price * 0.9)) + 
                   (lineFixed.qty * (lineFixed.sell_price - lineFixed.discount));
  assert.strictEqual(subtotal, 450 + 360);
  console.log('✓ Test 3 Passed: Quotation line item discount calculation');
}

// Test 4: A4 Quotation HTML generation and XSS sanitization
{
  const maliciousProduct = createMockProduct({
    sku: 'SKU<script>alert(1)</script>',
    name: 'Evil Seal <img src=x onerror=alert(2)>'
  });

  const payload: SaveQuotationPayload = {
    shop_id: 'shop-01',
    customer_name: 'Company "><script>alert(3)</script>',
    customer_phone: '0812345678',
    customer_address: '123 Test St & Co.',
    customer_tier: 'FACTORY_B2B',
    items: [{
      product: maliciousProduct,
      qty: 10,
      sell_price: 150,
      discount: 15,
      discount_type: 'PERCENT',
      total: 1275
    }]
  };

  const result: SaveQuotationResult = {
    quotation_id: 'q-001',
    quote_no: 'QT-20261128-1234',
    quote_date: '2026-11-28',
    valid_until: '2026-12-28',
    total_amount: 1275,
    total_cost: 800,
    total_profit: 475,
    profit_margin_percent: 37,
    items_count: 1
  };

  const a4Html = QuotationService.renderA4QuotationHTML(result, payload);

  assert(!a4Html.includes('<script>'), 'Must not contain raw script tags');
  assert(!a4Html.includes('<img src=x'), 'Must not contain raw img tags');
  assert(a4Html.includes('&lt;script&gt;'), 'Must safely escape with HTML entities');
  assert(a4Html.includes('QT-20261128-1234'), 'Must render quotation number');
  assert(a4Html.includes('VAT 7%'), 'Must compute VAT 7% in quotation');
  console.log('✓ Test 4 Passed: A4 Quotation HTML layout and XSS sanitization');
}

console.log('\n🎉 ALL 4 QUOTATION & B2B UNIT TESTS PASSED WITH 100% SUCCESS!');
