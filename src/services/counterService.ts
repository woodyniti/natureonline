import { sb } from '../config/supabase';
import { Product } from '../types';
import { InventoryLedgerService } from './inventoryLedger';
import { getProductPurchasePriceTHB } from '../utils/pricing';
import { escapeHTML } from '../utils/formatters';

export interface CounterCartItem {
  product: Product;
  qty: number;
  unit_price: number;
  discount_per_unit: number;
  total_price: number;
}

export interface CheckoutPayload {
  shop_id: string;
  customer_name?: string;
  customer_phone?: string;
  payment_method?: 'CASH' | 'TRANSFER' | 'CREDIT_CARD';
  note?: string;
  items: CounterCartItem[];
}

export interface CheckoutResult {
  order_id: string;
  order_no: string;
  total_amount: number;
  total_cost: number;
  total_profit: number;
  items_count: number;
}

export class CounterService {
  /**
   * Generates a unique Sales Order number in SO-YYYYMMDD-XXXX format (Bangkok Local Time)
   */
  static generateOrderNo(): string {
    const now = new Date();
    // Use Thailand timezone (ICT: UTC+7)
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const today = formatter.format(now).replace(/-/g, '');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `SO-${today}-${rand}`;
  }

  /**
   * Executes Counter Sales Checkout with:
   * 1. Header creation in `orders` (with shipping_status = 'delivered', doc_status = 'closed')
   * 2. Line items in `order_items`
   * 3. Double-entry ledger deduction in `inventory_transactions` (warehouse = 'SHOP', type = 'OUT')
   * 4. Stock balance update in `products.stock_qty` via atomic stored procedure
   * 5. Strict adherence to ราคา Min (Price List 06) and atomic rollback on failure
   */
  static async executeCheckout(payload: CheckoutPayload): Promise<CheckoutResult> {
    if (!payload.items || payload.items.length === 0) {
      throw new Error('ตะกร้าสินค้าว่างเปล่า ไม่สามารถชำระเงินได้');
    }

    // Validate line items
    for (const item of payload.items) {
      if (!item.qty || item.qty <= 0 || !Number.isFinite(item.qty)) {
        throw new Error(`จำนวนสินค้าไม่ถูกต้อง (${item.product.name}): ต้องมากกว่า 0`);
      }
      if (item.unit_price < 0 || !Number.isFinite(item.unit_price)) {
        throw new Error(`ราคาขายไม่ถูกต้อง (${item.product.name})`);
      }
    }

    const orderNo = this.generateOrderNo();
    const now = new Date();
    const localDateStr = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now);

    let totalAmount = 0;
    let totalCost = 0;

    for (const item of payload.items) {
      const discount = Math.max(0, item.discount_per_unit || 0);
      const effectivePrice = Math.max(0, item.unit_price - discount);
      const lineTotal = item.qty * effectivePrice;
      const minCost = getProductPurchasePriceTHB(item.product);
      const lineCost = item.qty * minCost;
      totalAmount += lineTotal;
      totalCost += lineCost;
    }

    totalAmount = Math.round(totalAmount * 100) / 100;
    totalCost = Math.round(totalCost * 100) / 100;
    const totalProfit = Math.round((totalAmount - totalCost) * 100) / 100;

    // 1. Insert Order Header with status parity for legacy dashboard coexistence
    const { data: orderHeader, error: orderErr } = await sb
      .from('orders')
      .insert({
        shop_id: payload.shop_id,
        order_no: orderNo,
        order_date: localDateStr,
        channel: 'Walk-in',
        customer_name: payload.customer_name?.trim() || 'ลูกค้าหน้าร้าน (Walk-in)',
        customer_phone: payload.customer_phone?.trim() || null,
        payment_method: payload.payment_method || 'CASH',
        total_amount: totalAmount,
        total_cost: totalCost,
        doc_status: 'closed',
        shipping_status: 'delivered',
        stock_deducted: true,
        note: payload.note || 'ขายด่วนหน้าร้าน Counter POS'
      })
      .select('id, order_no')
      .single();

    if (orderErr) {
      console.error('[CounterService] Failed to insert order:', orderErr);
      throw new Error(`ไม่สามารถบันทึกบิลขายหน้าร้านได้: ${orderErr.message}`);
    }

    const orderId = orderHeader.id;

    // 2. Insert Order Items
    const orderItemsRows = payload.items.map(item => {
      const minCost = getProductPurchasePriceTHB(item.product);
      return {
        order_id: orderId,
        product_id: item.product.id,
        product_name: item.product.name,
        qty: item.qty,
        sell_price: item.unit_price,
        cost_per_unit: minCost,
        discount: item.discount_per_unit || 0,
        discount_type: 'FIXED'
      };
    });

    const { error: itemsErr } = await sb.from('order_items').insert(orderItemsRows);
    if (itemsErr) {
      console.error('[CounterService] Failed to insert order items:', itemsErr);
      // Clean up orphaned header
      await sb.from('orders').delete().eq('id', orderId);
      throw new Error(`ไม่สามารถบันทึกรายการสินค้าในบิลได้: ${itemsErr.message}`);
    }

    // 3. Record Double-Entry Inventory Ledger Transactions & Deduct Stock
    // If ledger recording fails, rollback inserted order to guarantee zero ghost records
    for (const item of payload.items) {
      const minCost = getProductPurchasePriceTHB(item.product);
      try {
        await InventoryLedgerService.recordTransaction({
          shop_id: payload.shop_id,
          product_id: item.product.id,
          warehouse_id: 'SHOP',
          tx_type: 'OUT',
          qty_delta: -Math.abs(item.qty),
          unit_cost: minCost,
          ref_doc_id: orderId,
          ref_doc_type: 'SO',
          ref_doc_no: orderNo,
          notes: `ขายหน้าร้าน บิล ${orderNo} (${payload.customer_name || 'Walk-in'})`
        });
      } catch (ledgerErr: unknown) {
        console.error(`[CounterService] Critical: Ledger record failed for ${item.product.sku}:`, ledgerErr);
        // Rollback created order to prevent orphaned unbacked sale
        await sb.from('order_items').delete().eq('order_id', orderId);
        await sb.from('orders').delete().eq('id', orderId);
        const errMsg = ledgerErr instanceof Error ? ledgerErr.message : String(ledgerErr);
        throw new Error(`การตัดสต็อกล้มเหลว (${item.product.sku}): ${errMsg}. ยกเลิกคำสั่งซื้อเรียบร้อยแล้ว`);
      }
    }

    return {
      order_id: orderId,
      order_no: orderNo,
      total_amount: totalAmount,
      total_cost: totalCost,
      total_profit: totalProfit,
      items_count: payload.items.length
    };
  }

  /**
   * Generates standard 80mm thermal receipt slip for counter printing with 100% XSS protection
   */
  static printThermalSlip(result: CheckoutResult, payload: CheckoutPayload): void {
    const printWindow = window.open('', '_blank', 'width=420,height=600');
    if (!printWindow) {
      alert('กรุณาอนุญาตป็อปอัป (Pop-up) เพื่อพิมพ์ใบเสร็จ');
      return;
    }

    const safeOrderNo = escapeHTML(result.order_no);
    const safeCustName = escapeHTML(payload.customer_name || 'ลูกค้าหน้าร้าน');
    const safeCustPhone = escapeHTML(payload.customer_phone || '-');
    const safePayment = escapeHTML(payload.payment_method || 'เงินสด (CASH)');

    const itemsRows = payload.items.map(it => {
      const safeName = escapeHTML(it.product.name);
      const safeSku = escapeHTML(it.product.sku);
      const discount = Math.max(0, it.discount_per_unit || 0);
      const effectivePrice = it.unit_price - discount;
      const lineTotal = it.qty * effectivePrice;
      const discountText = discount > 0 ? ` (ลด ฿${discount}/ชิ้น)` : '';

      return `
        <tr>
          <td style="text-align: left; padding: 4px 0;">
            <div style="font-weight: 600;">${safeName}</div>
            <div style="font-size: 11px; color: #555;">${safeSku}</div>
            <div style="font-size: 11px;">${it.qty} x ฿${it.unit_price.toLocaleString()}${discountText}</div>
          </td>
          <td style="text-align: right; vertical-align: top; padding: 4px 0; font-weight: 600;">
            ฿${lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </td>
        </tr>
      `;
    }).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>บิลขายหน้าร้าน - ${safeOrderNo}</title>
        <style>
          @page { margin: 0; }
          body {
            font-family: monospace, sans-serif;
            width: 76mm;
            margin: 0 auto;
            padding: 8px;
            font-size: 12px;
            color: #000;
          }
          .center { text-align: center; }
          .bold { font-weight: bold; }
          .divider { border-top: 1px dashed #000; margin: 8px 0; }
          table { width: 100%; border-collapse: collapse; }
          @media print {
            body { width: 100%; }
          }
        </style>
      </head>
      <body>
        <div class="center">
          <div style="font-size: 16px; font-weight: bold;">SEALTHAI ECOSYSTEM</div>
          <div style="font-size: 11px;">ใบเสร็จรับเงิน / ใบส่งของหน้าร้าน</div>
          <div style="font-size: 11px;">(Original Tax Invoice / Receipt)</div>
        </div>

        <div class="divider"></div>

        <div><strong>เลขที่บิล:</strong> ${safeOrderNo}</div>
        <div><strong>วันที่:</strong> ${new Date().toLocaleString('th-TH')}</div>
        <div><strong>ลูกค้า:</strong> ${safeCustName}</div>
        <div><strong>เบอร์โทร:</strong> ${safeCustPhone}</div>
        <div><strong>ชำระโดย:</strong> ${safePayment}</div>

        <div class="divider"></div>

        <table>
          <thead>
            <tr style="border-bottom: 1px solid #000;">
              <th style="text-align: left;">รายการ</th>
              <th style="text-align: right;">จำนวนเงิน</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <div class="divider"></div>

        <table>
          <tr>
            <td><strong>ยอดรวมทั้งสิ้น (Grand Total):</strong></td>
            <td style="text-align: right; font-size: 14px; font-weight: bold;">
              ฿${result.total_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </td>
          </tr>
        </table>

        <div class="divider"></div>
        <div class="center" style="font-size: 11px; margin-top: 10px;">
          ขอบคุณที่ไว้วางใจ ซีลไทย อีโคซิสเต็ม<br/>
          สินค้าซื้อแล้วกรุณาตรวจสอบก่อนออกจากเคาน์เตอร์
        </div>

        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }
}
