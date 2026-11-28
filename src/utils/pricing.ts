import { Product, VatType } from '../types/product';
import { APP_CONFIG } from '../config/constants';

// Regex exactly matching index.html:3741, 3771-3772
export const THB_BUY_NOTE_RE = /\[(?:THB_BUY|BUY_THB):([0-9.]+)\]/i;
export const BUY_VAT_NOTE_RE = /\[(?:BUY_VAT|PURCHASE_VAT):([a-z_]+)\]/i;
export const BUY_VAT_GLOBAL_RE = /\[(?:BUY_VAT|PURCHASE_VAT):[a-z_]+\]/gi;

/**
 * Returns the true Sealthai purchase price (ต้นทุน/ราคาซื้อร้าน ซีลไทย = ราคา Min / Price List 06)
 * Strict logic matching legacy index.html:3757-3768:
 * 1. Checks p.purchase_price ?? p.buy_price
 * 2. If absent/zero, checks [THB_BUY:xxx] or [BUY_THB:xxx] in application_note / note
 * 3. Never falls back to weighted-average inventory cost (current_cost).
 */
export function getProductPurchasePriceTHB(p: Partial<Product> | null | undefined): number {
  if (!p) return 0;
  
  // 1. Direct purchase_price / buy_price column (ราคา Min)
  const purch = Number(p.purchase_price);
  if (!isNaN(purch) && purch > 0) return purch;
  const buy = Number(p.buy_price);
  if (!isNaN(buy) && buy > 0) return buy;
  
  // 2. Note fallback tag [THB_BUY:xxx] or [BUY_THB:xxx]
  const note = String(p.application_note || p.note || p.internal_note || '');
  const m = note.match(THB_BUY_NOTE_RE);
  if (m) {
    const parsed = parseFloat(m[1]);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 0;
}

/**
 * Determines VAT treatment on purchase side.
 * Strict logic matching legacy index.html:3774-3782:
 * 1. Honors explicit buy_vat_type (including 'excluded')
 * 2. Honors explicit purchase_vat_type
 * 3. Fallback to [BUY_VAT:xxx] tag in note
 * 4. Default is 'excluded' (ยังไม่รวม VAT 7%).
 */
export function getProductBuyVatType(p: Partial<Product> | null | undefined): VatType {
  if (!p) return 'excluded';
  if (p.buy_vat_type) return String(p.buy_vat_type).toLowerCase() as VatType;
  if (p.purchase_vat_type) return String(p.purchase_vat_type).toLowerCase() as VatType;
  
  const note = String(p.application_note || p.note || p.internal_note || '');
  const m = note.match(BUY_VAT_NOTE_RE);
  if (m) {
    const vt = m[1].toLowerCase();
    if (vt === 'included' || vt === 'no_vat') return vt as VatType;
  }
  return 'excluded';
}

/**
 * Appends or replaces the BUY_VAT note tag on a product note.
 */
export function noteWithProductBuyVat(currentNote: string | null | undefined, vatType: VatType): string {
  let note = String(currentNote || '');
  note = note.replace(BUY_VAT_GLOBAL_RE, '').trim();
  const vt = String(vatType || 'excluded').toLowerCase();
  note = note ? `${note}\n[BUY_VAT:${vt}]` : `[BUY_VAT:${vt}]`;
  return note.trim();
}

/**
 * Net Purchase Price excluding VAT (matching index.html:3792-3798)
 */
export function getProductPurchasePriceNet(p: Partial<Product> | null | undefined): number {
  const rawPrice = getProductPurchasePriceTHB(p) || Number(p?.purchase_price || 0);
  if (!(rawPrice > 0)) return 0;
  const vatType = getProductBuyVatType(p);
  if (vatType === 'included') {
    return Math.round((rawPrice / (1 + APP_CONFIG.VAT_RATE)) * 1000) / 1000;
  }
  return rawPrice;
}

/**
 * Purchase Price VAT Amount (matching index.html:3800-3810)
 */
export function getProductPurchasePriceVatAmount(p: Partial<Product> | null | undefined): number {
  const rawPrice = getProductPurchasePriceTHB(p) || Number(p?.purchase_price || 0);
  if (!(rawPrice > 0)) return 0;
  const vatType = getProductBuyVatType(p);
  if (vatType === 'no_vat') return 0;
  if (vatType === 'included') {
    const net = rawPrice / (1 + APP_CONFIG.VAT_RATE);
    return Math.round((rawPrice - net) * 1000) / 1000;
  }
  return Math.round(rawPrice * APP_CONFIG.VAT_RATE * 1000) / 1000;
}

/**
 * Purchase Price Inclusive of VAT (matching index.html:3812-3819)
 */
export function getProductPurchasePriceInclusive(p: Partial<Product> | null | undefined): number {
  const rawPrice = getProductPurchasePriceTHB(p) || Number(p?.purchase_price || 0);
  if (!(rawPrice > 0)) return 0;
  const vatType = getProductBuyVatType(p);
  if (vatType === 'included' || vatType === 'no_vat') return rawPrice;
  return Math.round(rawPrice * (1 + APP_CONFIG.VAT_RATE) * 1000) / 1000;
}

/**
 * Calculates Gross Profit and Profit Margin (%)
 */
export function calcProfitMetrics(sellPrice: number, costPrice: number) {
  const sell = Number(sellPrice) || 0;
  const cost = Number(costPrice) || 0;
  const profit = sell - cost;
  const marginPercent = sell > 0 ? (profit / sell) * 100 : 0;
  return {
    profit: Math.round(profit * 100) / 100,
    marginPercent: Math.round(marginPercent * 10) / 10
  };
}
