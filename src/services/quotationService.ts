import { sb } from '../config/supabase';
import { Product } from '../types';
import { getProductPurchasePriceTHB, calcProfitMetrics } from '../utils/pricing';
import { escapeHTML } from '../utils/formatters';
import { InventoryLedgerService } from './inventoryLedger';

export type CustomerTier = 'RETAIL' | 'MECHANIC' | 'FACTORY_B2B' | 'DEALER';

export interface Customer {
  id: string;
  code?: string;
  name: string;
  customer_tier?: string;
  tax_id?: string;
  branch_code?: string;
  billing_address?: string;
  phone?: string;
  credit_term_days?: number;
}

export interface QuotationLineItem {
  product: Product;
  qty: number;
  sell_price: number;
  discount: number; // Discount per item or line
  discount_type: 'FIXED' | 'PERCENT';
  total: number;
}

export interface SaveQuotationPayload {
  shop_id: string;
  customer_id?: string | null;
  customer_name: string;
  customer_contact?: string | null;
  customer_phone?: string | null;
  customer_address?: string | null;
  customer_tax_id?: string | null;
  customer_tier?: CustomerTier | string;
  credit_term_days?: number;
  valid_days?: number; // e.g. 15, 30 days
  note?: string;
  items: QuotationLineItem[];
}

export interface SaveQuotationResult {
  quotation_id: string;
  quote_no: string;
  quote_date: string;
  valid_until: string;
  total_amount: number;
  total_cost: number;
  total_profit: number;
  profit_margin_percent: number;
  items_count: number;
}

export class QuotationService {
  /**
   * Generates a unique Quotation Number in QT-YYYYMMDD-XXXX format (Bangkok Local Time)
   */
  static generateQuoteNo(): string {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const today = formatter.format(now).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `QT-${today}-${rand}`;
  }

  /**
   * Calculates Tier-based suggested discount percentage
   * RETAIL: 0%, MECHANIC: 10%, FACTORY_B2B: 15%, DEALER: 25%
   */
  static getTierDiscountPercent(tier: CustomerTier | string): number {
    switch (tier) {
      case 'MECHANIC': return 10;
      case 'FACTORY_B2B': return 15;
      case 'DEALER': return 25;
      case 'RETAIL':
      default: return 0;
    }
  }

  /**
   * Fetches customer list for quick dropdown selection
   */
  static async searchCustomers(shopId: string, query = ''): Promise<Customer[]> {
    let q = sb
      .from('customers')
      .select('id, code, name, customer_tier, tax_id, branch_code, billing_address, phone, credit_term_days')
      .eq('shop_id', shopId)
      .eq('is_active', true)
      .limit(30);

    if (query.trim()) {
      q = q.ilike('name', `%${query.trim()}%`);
    }

    const { data, error } = await q;
    if (error) {
      console.warn('[QuotationService] Failed to fetch customers:', error);
      return [];
    }
    return (data || []) as Customer[];
  }

  /**
   * Creates an official Quotation and line items in Supabase
   */
  static async createQuotation(payload: SaveQuotationPayload): Promise<SaveQuotationResult> {
    if (!payload.items || payload.items.length === 0) {
      throw new Error('กรุณาเลือกสินค้าอย่างน้อย 1 รายการเพื่อออกใบเสนอราคา');
    }

    // Validate quantities and pricing
    for (const item of payload.items) {
      if (!item.qty || item.qty <= 0 || !Number.isFinite(item.qty)) {
        throw new Error(`จำนวนสินค้าไม่ถูกต้อง (${item.product.name}): ต้องมากกว่า 0`);
      }
      if (item.sell_price < 0 || !Number.isFinite(item.sell_price)) {
        throw new Error(`ราคาขายไม่ถูกต้อง (${item.product.name})`);
      }
    }

    const quoteNo = this.generateQuoteNo();
    const now = new Date();
    const localDateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now);

    const validDays = payload.valid_days && payload.valid_days > 0 ? payload.valid_days : 30;
    const validUntilDate = new Date(now.getTime() + validDays * 24 * 60 * 60 * 1000);
    const validUntilStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(validUntilDate);

    let totalAmount = 0;
    let totalCost = 0;

    for (const item of payload.items) {
      const disc = Math.max(0, item.discount || 0);
      let unitPrice = item.sell_price;
      if (item.discount_type === 'PERCENT') {
        unitPrice = unitPrice * (1 - disc / 100);
      } else {
        unitPrice = Math.max(0, unitPrice - disc);
      }
      const lineTotal = item.qty * unitPrice;
      const minCost = getProductPurchasePriceTHB(item.product);
      const lineCost = item.qty * minCost;

      totalAmount += lineTotal;
      totalCost += lineCost;
    }

    totalAmount = Math.round(totalAmount * 100) / 100;
    totalCost = Math.round(totalCost * 100) / 100;
    const { profit, marginPercent } = calcProfitMetrics(totalAmount, totalCost);

    // 1. Insert Quotation Header
    const { data: quoteHeader, error: quoteErr } = await sb
      .from('quotations')
      .insert({
        shop_id: payload.shop_id,
        quote_no: quoteNo,
        quote_date: localDateStr,
        valid_until: validUntilStr,
        customer_name: payload.customer_name?.trim() || 'ลูกค้าทั่วไป (General)',
        customer_contact: payload.customer_contact?.trim() || null,
        customer_phone: payload.customer_phone?.trim() || null,
        customer_address: payload.customer_address?.trim() || null,
        customer_id: payload.customer_id || null,
        customer_tier: payload.customer_tier || 'RETAIL',
        total_amount: totalAmount,
        status: 'draft',
        note: payload.note || `ใบเสนอราคา B2B (กำหนดยืนราคา ${validDays} วัน / เครดิตเทอม ${payload.credit_term_days || 0} วัน)`
      })
      .select('id, quote_no')
      .single();

    if (quoteErr) {
      console.error('[QuotationService] Failed to insert quotation:', quoteErr);
      throw new Error(`ไม่สามารถบันทึกใบเสนอราคาได้: ${quoteErr.message}`);
    }

    const quoteId = quoteHeader.id;

    // 2. Insert Quotation Items
    const itemsRows = payload.items.map(item => ({
      quotation_id: quoteId,
      product_id: item.product.id,
      product_name: item.product.name,
      qty: item.qty,
      sell_price: item.sell_price,
      discount: item.discount || 0,
      discount_type: item.discount_type || 'FIXED'
    }));

    const { error: itemsErr } = await sb.from('quotation_items').insert(itemsRows);
    if (itemsErr) {
      console.error('[QuotationService] Failed to insert quotation items:', itemsErr);
      // Clean up orphaned header
      await sb.from('quotations').delete().eq('id', quoteId);
      throw new Error(`ไม่สามารถบันทึกรายการสินค้าในใบเสนอราคาได้: ${itemsErr.message}`);
    }

    return {
      quotation_id: quoteId,
      quote_no: quoteNo,
      quote_date: localDateStr,
      valid_until: validUntilStr,
      total_amount: totalAmount,
      total_cost: totalCost,
      total_profit: profit,
      profit_margin_percent: marginPercent,
      items_count: payload.items.length
    };
  }

  /**
   * Converts an approved Quotation into an actual Sales Order (SO) with Double-Entry Stock Deduction
   */
  static async convertQuotationToOrder(quotationId: string, shopId: string): Promise<{ order_id: string; order_no: string }> {
    // 1. Fetch quotation header
    const { data: quote, error: quoteErr } = await sb
      .from('quotations')
      .select('*')
      .eq('id', quotationId)
      .eq('shop_id', shopId)
      .single();

    if (quoteErr || !quote) {
      throw new Error(`ไม่พบใบเสนอราคา: ${quoteErr?.message || ''}`);
    }

    if (quote.status === 'converted') {
      throw new Error(`ใบเสนอราคานี้ถูกแปลงเป็นคำสั่งซื้อแล้ว (Order ID: ${quote.converted_order_id})`);
    }

    // 2. Fetch quotation items
    const { data: items, error: itemsErr } = await sb
      .from('quotation_items')
      .select('*')
      .eq('quotation_id', quotationId);

    if (itemsErr || !items || items.length === 0) {
      throw new Error('ไม่พบรายการสินค้าในใบเสนอราคา');
    }

    // Generate Order No
    const now = new Date();
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    const orderNo = `SO-${today}-${rand}`;

    // 3. Create Order
    const { data: orderHeader, error: orderErr } = await sb
      .from('orders')
      .insert({
        shop_id: shopId,
        order_no: orderNo,
        order_date: new Date().toISOString().slice(0, 10),
        channel: 'B2B',
        customer_name: quote.customer_name,
        customer_phone: quote.customer_phone,
        customer_id: quote.customer_id,
        customer_tier: quote.customer_tier,
        payment_method: 'TRANSFER',
        total_amount: quote.total_amount,
        total_cost: 0,
        doc_status: 'closed',
        shipping_status: 'delivered',
        stock_deducted: true,
        note: `แปลงจากใบเสนอราคา ${quote.quote_no}`
      })
      .select('id, order_no')
      .single();

    if (orderErr) {
      throw new Error(`ไม่สามารถสร้างคำสั่งซื้อได้: ${orderErr.message}`);
    }

    const orderId = orderHeader.id;

    // 4. Insert Order Items & Deduct Stock via Double-Entry Ledger
    const orderItemsRows = items.map(it => ({
      order_id: orderId,
      product_id: it.product_id,
      product_name: it.product_name,
      qty: it.qty,
      sell_price: it.sell_price,
      cost_per_unit: 0,
      discount: it.discount,
      discount_type: it.discount_type
    }));

    await sb.from('order_items').insert(orderItemsRows);

    for (const item of items) {
      try {
        await InventoryLedgerService.recordTransaction({
          shop_id: shopId,
          product_id: item.product_id,
          warehouse_id: 'SHOP',
          tx_type: 'OUT',
          qty_delta: -Math.abs(item.qty),
          ref_doc_id: orderId,
          ref_doc_type: 'SO',
          ref_doc_no: orderNo,
          notes: `แปลงจากใบเสนอราคา ${quote.quote_no}`
        });
      } catch (ledgerErr) {
        console.warn(`[QuotationService] Ledger record warning for product ${item.product_id}:`, ledgerErr);
      }
    }

    // 5. Update Quotation Status
    await sb
      .from('quotations')
      .update({
        status: 'converted',
        converted_order_id: orderId
      })
      .eq('id', quotationId);

    return {
      order_id: orderId,
      order_no: orderNo
    };
  }

  /**
   * Generates a formal, printable A4 Quotation HTML Document
   */
  static renderA4QuotationHTML(quote: SaveQuotationResult, payload: SaveQuotationPayload): string {
    const safeQuoteNo = escapeHTML(quote.quote_no);
    const safeCustName = escapeHTML(payload.customer_name);
    const safeCustPhone = escapeHTML(payload.customer_phone || '-');
    const safeCustAddress = escapeHTML(payload.customer_address || '-');
    const safeCustTaxId = escapeHTML(payload.customer_tax_id || '-');
    const safeCustContact = escapeHTML(payload.customer_contact || '-');

    const subtotal = payload.items.reduce((sum, it) => {
      const disc = Math.max(0, it.discount || 0);
      let unitPrice = it.sell_price;
      if (it.discount_type === 'PERCENT') {
        unitPrice = unitPrice * (1 - disc / 100);
      } else {
        unitPrice = Math.max(0, unitPrice - disc);
      }
      return sum + it.qty * unitPrice;
    }, 0);

    const vatRate = 0.07;
    const vatAmount = Math.round(subtotal * vatRate * 100) / 100;
    const grandTotal = Math.round((subtotal + vatAmount) * 100) / 100;

    const rows = payload.items.map((it, idx) => {
      const safeName = escapeHTML(it.product.name);
      const safeSku = escapeHTML(it.product.sku);
      const disc = Math.max(0, it.discount || 0);
      let unitPrice = it.sell_price;
      let discLabel = '-';
      if (it.discount_type === 'PERCENT' && disc > 0) {
        discLabel = `${disc}%`;
        unitPrice = unitPrice * (1 - disc / 100);
      } else if (disc > 0) {
        discLabel = `฿${disc}`;
        unitPrice = Math.max(0, unitPrice - disc);
      }
      const lineTotal = it.qty * unitPrice;

      return `
        <tr>
          <td style="text-align: center; padding: 8px 6px; border-bottom: 1px solid #e2e8f0;">${idx + 1}</td>
          <td style="padding: 8px 6px; border-bottom: 1px solid #e2e8f0;">
            <div style="font-weight: 700; color: #0f172a;">${safeName}</div>
            <div style="font-size: 11px; color: #64748b; font-family: monospace;">SKU: ${safeSku}</div>
          </td>
          <td style="text-align: center; padding: 8px 6px; border-bottom: 1px solid #e2e8f0;">${it.qty}</td>
          <td style="text-align: right; padding: 8px 6px; border-bottom: 1px solid #e2e8f0;">
            ฿${it.sell_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </td>
          <td style="text-align: center; padding: 8px 6px; border-bottom: 1px solid #e2e8f0; color: #dc2626;">
            ${discLabel}
          </td>
          <td style="text-align: right; padding: 8px 6px; border-bottom: 1px solid #e2e8f0; font-weight: 700;">
            ฿${lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="quotation-a4-page">
        <!-- Document Header -->
        <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 14px; margin-bottom: 16px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 24px; font-weight: 900; color: #2563eb; letter-spacing: -0.5px;">SEALTHAI</span>
              <span style="font-size: 14px; font-weight: 700; color: #0f172a;">บจก. ซีลไทย อีโคซิสเต็ม (สำนักงานใหญ่)</span>
            </div>
            <div style="font-size: 11px; color: #475569; margin-top: 4px; line-height: 1.5;">
              ผู้นำเข้าและจัดจำหน่าย ซีลไฮดรอลิก ซีลนิวเมติกส์ ออยซีล และโอริงมาตรฐานสากล<br/>
              เลขประจำตัวผู้เสียภาษี: 0105566000000 • โทร: 02-xxx-xxxx • อีเมล: sales@sealthai.com
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 20px; font-weight: 900; color: #0f172a;">ใบเสนอราคา</div>
            <div style="font-size: 12px; font-weight: 700; color: #64748b; font-family: monospace;">QUOTATION</div>
            <div style="font-size: 13px; font-weight: 800; color: #2563eb; margin-top: 4px;">เลขที่: ${safeQuoteNo}</div>
          </div>
        </div>

        <!-- Customer & Document Info Grid -->
        <div style="display: flex; gap: 16px; margin-bottom: 18px; font-size: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px;">
          <div style="flex: 1.2;">
            <div style="font-weight: 700; color: #0f172a; margin-bottom: 4px;">ข้อมูลลูกค้า (Customer):</div>
            <div><strong>ชื่อลูกค้า/บริษัท:</strong> ${safeCustName}</div>
            <div><strong>เลขประจำตัวผู้เสียภาษี:</strong> ${safeCustTaxId}</div>
            <div><strong>ที่อยู่:</strong> ${safeCustAddress}</div>
            <div><strong>ผู้ติดต่อ:</strong> ${safeCustContact} • <strong>โทร:</strong> ${safeCustPhone}</div>
          </div>
          <div style="flex: 0.8; border-left: 1px solid #cbd5e1; padding-left: 14px;">
            <div><strong>วันที่ออกเอกสาร:</strong> ${quote.quote_date}</div>
            <div><strong>กำหนดยืนราคาถึง:</strong> <span style="color: #dc2626; font-weight: 700;">${quote.valid_until}</span></div>
            <div><strong>เงื่อนไขการชำระเงิน:</strong> เครดิตเทอม ${payload.credit_term_days || 0} วัน</div>
            <div><strong>ระดับราคาลูกค้า:</strong> ${escapeHTML(payload.customer_tier || 'RETAIL')}</div>
          </div>
        </div>

        <!-- Line Items Table -->
        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 16px;">
          <thead>
            <tr style="background: #0f172a; color: #ffffff;">
              <th style="padding: 8px 6px; width: 40px; text-align: center;">ลำดับ</th>
              <th style="padding: 8px 6px; text-align: left;">รายการสินค้า / Specification</th>
              <th style="padding: 8px 6px; width: 60px; text-align: center;">จำนวน</th>
              <th style="padding: 8px 6px; width: 90px; text-align: right;">ราคา/หน่วย</th>
              <th style="padding: 8px 6px; width: 70px; text-align: center;">ส่วนลด</th>
              <th style="padding: 8px 6px; width: 100px; text-align: right;">จำนวนเงิน (฿)</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <!-- Totals & Notes -->
        <div style="display: flex; justify-content: space-between; gap: 20px; font-size: 12px; margin-bottom: 24px;">
          <div style="flex: 1; background: #fffbeb; border: 1px solid #fde68a; border-radius: 6px; padding: 10px;">
            <div style="font-weight: 700; color: #92400e; margin-bottom: 4px;">หมายเหตุ &amp; เงื่อนไขการสั่งซื้อ:</div>
            <div style="color: #78350f; font-size: 11px; line-height: 1.5;">
              1. สินค้าพร้อมส่งมอบตามสต็อกคงเหลือ ณ วันที่ยืนยันคำสั่งซื้อ<br/>
              2. โอนเงินเข้าบัญชี: บจก. ซีลไทย อีโคซิสเต็ม ธ.กสิกรไทย เลขที่ xxx-x-xxxxx-x<br/>
              3. โปรดลงนามยืนยันการสั่งซื้อและส่งกลับมายังบริษัทเพื่อดำเนินการจัดส่ง
            </div>
          </div>

          <div style="width: 260px;">
            <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
              <tr>
                <td style="padding: 4px 0; color: #64748b;">รวมมูลค่าสินค้า:</td>
                <td style="padding: 4px 0; text-align: right; font-weight: 600;">
                  ฿${subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </td>
              </tr>
              <tr>
                <td style="padding: 4px 0; color: #64748b;">ภาษีมูลค่าเพิ่ม (VAT 7%):</td>
                <td style="padding: 4px 0; text-align: right; font-weight: 600;">
                  ฿${vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </td>
              </tr>
              <tr style="border-top: 2px solid #0f172a; font-size: 14px; font-weight: 900; color: #0f172a;">
                <td style="padding: 8px 0;">ยอดรวมทั้งสิ้น (Grand Total):</td>
                <td style="padding: 8px 0; text-align: right; color: #047857;">
                  ฿${grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </table>
          </div>
        </div>

        <!-- Signature Section -->
        <div style="display: flex; justify-content: space-between; margin-top: 30px; padding-top: 10px; font-size: 12px;">
          <div style="width: 240px; text-align: center;">
            <div style="border-bottom: 1px dotted #64748b; height: 50px;"></div>
            <div style="margin-top: 6px; font-weight: 600;">ผู้มีอำนาจลงนาม / ลูกค้าผู้สั่งซื้อ</div>
            <div style="color: #64748b; font-size: 11px;">วันที่: _____/_____/_________</div>
          </div>
          <div style="width: 240px; text-align: center;">
            <div style="border-bottom: 1px dotted #64748b; height: 50px;"></div>
            <div style="margin-top: 6px; font-weight: 600;">ในนาม บจก. ซีลไทย อีโคซิสเต็ม</div>
            <div style="color: #64748b; font-size: 11px;">วันที่: ${quote.quote_date}</div>
          </div>
        </div>
      </div>
    `.trim();
  }

  /**
   * Opens standard browser print dialog for A4 Quotation
   */
  static printA4Quotation(quoteHtml: string, title = 'Quotation'): void {
    const printWindow = window.open('', '_blank', 'width=900,height=800');
    if (!printWindow) {
      alert('กรุณาอนุญาตป็อปอัป (Pop-up) เพื่อพิมพ์ใบเสนอราคา');
      return;
    }

    const safeTitle = escapeHTML(title);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${safeTitle}</title>
        <style>
          @page {
            size: A4;
            margin: 15mm 15mm 15mm 15mm;
          }
          body {
            font-family: 'Sarabun', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: #fff;
            color: #0f172a;
          }
          .quotation-a4-page {
            max-width: 800px;
            margin: 0 auto;
          }
          @media print {
            body { padding: 0; }
            .quotation-a4-page { max-width: 100%; }
          }
        </style>
      </head>
      <body>
        ${quoteHtml}
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }
}
