import { InventoryLedgerService } from '../../services/inventoryLedger';
import { InventoryService } from '../../services/inventoryService';
import { ProductService } from '../../services/productService';
import { fmt, fmtB, formatDateThai, escapeHTML } from '../../utils/formatters';
import { InventoryTransaction, WarehouseLocation } from '../../types/inventory';

export class InventoryView {
  private container: HTMLElement;
  private shopId: string;
  private currentFilter: {
    warehouseId?: WarehouseLocation;
    txType?: InventoryTransaction['tx_type'];
    refDocNo?: string;
  } = {};

  constructor(container: HTMLElement, shopId = '90c6e123-c6ed-4499-88d9-28edb3768d72') {
    this.container = container;
    this.shopId = shopId;
  }

  async render() {
    this.container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
        <div>
          <h2 style="margin:0; font-size:20px; color:#1e293b;">ระบบจัดการคลังสินค้า &amp; ประวัติสต็อกคู่ (Double-Entry Ledger)</h2>
          <p style="margin:4px 0 0 0; font-size:13px; color:#64748b;">ติดตามความเคลื่อนไหวสต็อกหน้าร้านและโรงงานแบบเรียลไทม์ ตรวจสอบย้อนกลับได้ 100%</p>
        </div>
        <div style="display:flex; gap:10px;">
          <button id="btn-open-adjust" style="background:#2563eb; color:#fff; border:none; padding:8px 16px; border-radius:8px; font-weight:600; cursor:pointer; font-size:13px;">
            ➕ ปรับยอดสต็อก (Adjustment)
          </button>
          <button id="btn-open-transfer" style="background:#059669; color:#fff; border:none; padding:8px 16px; border-radius:8px; font-weight:600; cursor:pointer; font-size:13px;">
            🔄 โอนย้ายคลัง (Transfer)
          </button>
        </div>
      </div>

      <!-- Overview Stats Cards -->
      <div id="inv-stats-cards" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:16px; margin-bottom:24px;">
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <span style="font-size:12px; color:#64748b;">สต็อกรวมหน้าร้าน (Shop Floor)</span>
          <div id="stat-shop-units" style="font-size:22px; font-weight:700; color:#1e293b; margin-top:4px;">-</div>
          <span id="stat-shop-val" style="font-size:12px; color:#2563eb;">-</span>
        </div>
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <span style="font-size:12px; color:#64748b;">สต็อกรวมคลังโรงงาน (Factory Stock)</span>
          <div id="stat-factory-units" style="font-size:22px; font-weight:700; color:#d97706; margin-top:4px;">-</div>
          <span id="stat-factory-val" style="font-size:12px; color:#b45309;">-</span>
        </div>
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <span style="font-size:12px; color:#64748b;">มูลค่าสต็อกรวมทั้งระบบ (ราคา Min)</span>
          <div id="stat-total-val" style="font-size:22px; font-weight:700; color:#059669; margin-top:4px;">-</div>
          <span id="stat-total-desc" style="font-size:12px; color:#64748b;">-</span>
        </div>
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <span style="font-size:12px; color:#64748b;">สินค้าสต็อกต่ำกว่าเกณฑ์ (&lt; 5 ชิ้น)</span>
          <div id="stat-low-stock" style="font-size:22px; font-weight:700; color:#dc2626; margin-top:4px;">-</div>
          <span style="font-size:12px; color:#dc2626;">ต้องวางแผนเติมของ</span>
        </div>
      </div>

      <!-- Ledger Filters -->
      <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px 12px 0 0; padding:16px; display:flex; gap:12px; align-items:center; flex-wrap:wrap;">
        <input type="text" id="filter-doc-no" placeholder="ค้นหาเลขที่เอกสาร (เช่น SO-..., GR-...)" 
               style="padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px; width:260px;" />
        <select id="filter-warehouse" style="padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
          <option value="">ทุกคลังสินค้า</option>
          <option value="SHOP">หน้าร้าน (SHOP)</option>
          <option value="FACTORY">โรงงาน (FACTORY)</option>
        </select>
        <select id="filter-type" style="padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
          <option value="">ทุกประเภทรายการ</option>
          <option value="IN">รับเข้า (IN)</option>
          <option value="OUT">จ่ายออก (OUT)</option>
          <option value="TRANSFER_IN">รับโอน (TRANSFER_IN)</option>
          <option value="TRANSFER_OUT">โอนออก (TRANSFER_OUT)</option>
          <option value="ADJUST_PLUS">ปรับเพิ่ม (ADJUST_PLUS)</option>
          <option value="ADJUST_MINUS">ปรับลด (ADJUST_MINUS)</option>
        </select>
        <button id="btn-apply-filter" style="background:#f1f5f9; border:1px solid #cbd5e1; padding:8px 14px; border-radius:6px; font-size:13px; font-weight:600; cursor:pointer;">
          กรองข้อมูล
        </button>
      </div>

      <!-- Ledger Table -->
      <div id="inv-table-container" style="background:#fff; border:1px solid #e2e8f0; border-top:none; border-radius:0 0 12px 12px; overflow-x:auto;">
        <div style="padding:24px; text-align:center; color:#64748b;">กำลังโหลดประวัติการเคลื่อนไหวสต็อก...</div>
      </div>

      <!-- Modal Placeholder -->
      <div id="modal-container"></div>
    `;

    this.bindEvents();
    this.loadStats();
    this.loadLedger();
  }

  private bindEvents() {
    this.container.querySelector('#btn-open-adjust')?.addEventListener('click', () => this.showAdjustModal());
    this.container.querySelector('#btn-open-transfer')?.addEventListener('click', () => this.showTransferModal());
    this.container.querySelector('#btn-apply-filter')?.addEventListener('click', () => {
      const docInput = (this.container.querySelector('#filter-doc-no') as HTMLInputElement).value.trim();
      const whSelect = (this.container.querySelector('#filter-warehouse') as HTMLSelectElement).value as WarehouseLocation;
      const typeSelect = (this.container.querySelector('#filter-type') as HTMLSelectElement).value as InventoryTransaction['tx_type'];

      this.currentFilter = {
        refDocNo: docInput || undefined,
        warehouseId: whSelect || undefined,
        txType: typeSelect || undefined
      };
      this.loadLedger();
    });
  }

  private async loadStats() {
    try {
      const stats = await InventoryService.getInventoryOverview(this.shopId);
      const shopUnitsEl = this.container.querySelector('#stat-shop-units');
      const shopValEl = this.container.querySelector('#stat-shop-val');
      const factoryUnitsEl = this.container.querySelector('#stat-factory-units');
      const factoryValEl = this.container.querySelector('#stat-factory-val');
      const totalValEl = this.container.querySelector('#stat-total-val');
      const totalDescEl = this.container.querySelector('#stat-total-desc');
      const lowStockEl = this.container.querySelector('#stat-low-stock');

      if (shopUnitsEl) shopUnitsEl.textContent = `${fmt(stats.totalShopUnits)} ชิ้น`;
      if (shopValEl) shopValEl.textContent = `มูลค่า ${fmtB(stats.totalShopValuation)}`;
      if (factoryUnitsEl) factoryUnitsEl.textContent = `${fmt(stats.totalFactoryUnits)} ชิ้น`;
      if (factoryValEl) factoryValEl.textContent = `มูลค่า ${fmtB(stats.totalFactoryValuation)}`;
      if (totalValEl) totalValEl.textContent = fmtB(stats.totalValuation);
      if (totalDescEl) totalDescEl.textContent = `วิเคราะห์ ${fmt(stats.totalProducts)} รายการ`;
      if (lowStockEl) lowStockEl.textContent = `${fmt(stats.lowStockCount)} รายการ`;
    } catch (err) {
      console.error('[InventoryView] Failed to load inventory overview stats:', err);
    }
  }

  private async loadLedger() {
    const tableContainer = this.container.querySelector('#inv-table-container');
    if (!tableContainer) return;

    try {
      const txs = await InventoryLedgerService.getHistory({
        shopId: this.shopId,
        refDocNo: this.currentFilter.refDocNo,
        warehouseId: this.currentFilter.warehouseId,
        txType: this.currentFilter.txType,
        limit: 30
      });

      if (txs.length === 0) {
        tableContainer.innerHTML = '<div style="padding:32px; text-align:center; color:#64748b;">ไม่พบประวัติสต็อกตามเงื่อนไขที่ค้นหา</div>';
        return;
      }

      tableContainer.innerHTML = `
        <table style="width:100%; border-collapse:collapse; font-size:13px;">
          <thead>
            <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0; text-align:left;">
              <th style="padding:10px 14px;">วัน/เวลา</th>
              <th style="padding:10px;">ประเภท</th>
              <th style="padding:10px;">คลัง</th>
              <th style="padding:10px; text-align:right;">จำนวน</th>
              <th style="padding:10px; text-align:right;">ต้นทุน (ราคา Min)</th>
              <th style="padding:10px; text-align:right;">มูลค่ารวม</th>
              <th style="padding:10px;">เอกสารอ้างอิง</th>
              <th style="padding:10px;">หมายเหตุ</th>
            </tr>
          </thead>
          <tbody>
            ${txs.map(tx => {
              const isPositive = Number(tx.qty_delta) > 0;
              const typeColor = 
                tx.tx_type === 'IN' || tx.tx_type === 'ADJUST_PLUS' || tx.tx_type === 'TRANSFER_IN' ? '#15803d' : '#b91c1c';
              const typeBg = 
                tx.tx_type === 'IN' || tx.tx_type === 'ADJUST_PLUS' || tx.tx_type === 'TRANSFER_IN' ? '#dcfce7' : '#fee2e2';

              return `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:10px 14px; font-family:monospace; color:#64748b;">${escapeHTML(formatDateThai(tx.created_at))}</td>
                  <td style="padding:10px;">
                    <span style="font-size:11px; font-weight:700; padding:2px 8px; border-radius:4px; background:${typeBg}; color:${typeColor};">
                      ${escapeHTML(tx.tx_type)}
                    </span>
                  </td>
                  <td style="padding:10px; font-weight:600;">${escapeHTML(tx.warehouse_id)}</td>
                  <td style="padding:10px; text-align:right; font-weight:700; font-family:monospace; color:${isPositive ? '#16a34a' : '#dc2626'};">
                    ${isPositive ? '+' : ''}${fmt(tx.qty_delta)}
                  </td>
                  <td style="padding:10px; text-align:right; color:#7c3aed;">${fmtB(tx.unit_cost)}</td>
                  <td style="padding:10px; text-align:right; font-weight:600;">${fmtB(tx.total_cost || Math.abs(Number(tx.qty_delta)) * Number(tx.unit_cost))}</td>
                  <td style="padding:10px; font-family:monospace; color:#2563eb; font-weight:600;">${escapeHTML(tx.ref_doc_no || '-')}</td>
                  <td style="padding:10px; color:#64748b; max-width:260px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                    ${escapeHTML(tx.notes || '-')}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } catch (e: unknown) {
      tableContainer.innerHTML = `<div style="padding:24px; color:#dc2626;">เกิดข้อผิดพลาดในการโหลดประวัติ: ${escapeHTML(e instanceof Error ? e.message : String(e))}</div>`;
    }
  }

  private showAdjustModal() {
    const modalHost = this.container.querySelector('#modal-container');
    if (!modalHost) return;

    modalHost.innerHTML = `
      <div style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:9999;">
        <div style="background:#fff; border-radius:12px; width:480px; padding:24px; box-shadow:0 10px 25px rgba(0,0,0,0.15);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <h3 style="margin:0; font-size:18px;">➕ ปรับยอดสต็อกสินค้า (Stock Adjustment)</h3>
            <button id="modal-close" style="background:none; border:none; font-size:18px; cursor:pointer;">&times;</button>
          </div>

          <form id="adjust-form">
            <div style="margin-bottom:12px;">
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">ระบุรหัสสินค้า (SKU แน่นอน):</label>
              <input type="text" id="adj-sku" required placeholder="เช่น TC 10X22X7 NBR หรือ รหัส SKU" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;" />
              <div id="sku-hint" style="font-size:11px; color:#64748b; margin-top:2px;">* ระบบจะค้นหารหัส SKU ตรงตัวเพื่อป้องกันการแก้ไขผิดรายการ</div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
              <div>
                <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">คลังสินค้า:</label>
                <select id="adj-warehouse" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
                  <option value="SHOP">หน้าร้าน (SHOP)</option>
                  <option value="FACTORY">โรงงาน (FACTORY)</option>
                </select>
              </div>
              <div>
                <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">ประเภทการปรับ:</label>
                <select id="adj-type" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
                  <option value="ADJUST_PLUS">ตรวจนับเกิน (+ เพิ่ม)</option>
                  <option value="ADJUST_MINUS">สูญหาย/ชำรุด (- ลด)</option>
                </select>
              </div>
            </div>

            <div style="margin-bottom:12px;">
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">จำนวนที่ปรับ (ชิ้น):</label>
              <input type="number" id="adj-qty" required min="1" step="1" value="1" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;" />
            </div>

            <div style="margin-bottom:16px;">
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">เหตุผลในการปรับ:</label>
              <textarea id="adj-reason" required placeholder="เช่น ตรวจนับสต็อกประจำสัปดาห์, สินค้าปากซีลฉีกขาด" rows="2" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;"></textarea>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" id="modal-cancel" style="background:#f1f5f9; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">ยกเลิก</button>
              <button type="submit" id="modal-submit" style="background:#2563eb; color:#fff; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">ยืนยันบันทึกสต็อก</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const close = () => { modalHost.innerHTML = ''; };
    modalHost.querySelector('#modal-close')?.addEventListener('click', close);
    modalHost.querySelector('#modal-cancel')?.addEventListener('click', close);

    const form = modalHost.querySelector('#adjust-form') as HTMLFormElement;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = modalHost.querySelector('#modal-submit') as HTMLButtonElement;
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังบันทึก...';

      try {
        const rawSku = (modalHost.querySelector('#adj-sku') as HTMLInputElement).value.trim();
        const warehouse = (modalHost.querySelector('#adj-warehouse') as HTMLSelectElement).value as WarehouseLocation;
        const type = (modalHost.querySelector('#adj-type') as HTMLSelectElement).value as 'ADJUST_PLUS' | 'ADJUST_MINUS';
        const qty = parseFloat((modalHost.querySelector('#adj-qty') as HTMLInputElement).value);
        const reason = (modalHost.querySelector('#adj-reason') as HTMLTextAreaElement).value.trim();

        if (!rawSku) {
          alert('กรุณาระบุรหัสสินค้า (SKU)');
          submitBtn.disabled = false;
          submitBtn.textContent = 'ยืนยันบันทึกสต็อก';
          return;
        }

        // Exact SKU lookup to prevent mutating the wrong item
        const targetProd = await ProductService.getProductByExactSku(rawSku, this.shopId);
        if (!targetProd) {
          alert(`ไม่พบสินค้าที่มีรหัส SKU: "${rawSku}" ตรงตัวในระบบ\nกรุณาตรวจสอบรหัสให้ถูกต้อง`);
          submitBtn.disabled = false;
          submitBtn.textContent = 'ยืนยันบันทึกสต็อก';
          return;
        }

        await InventoryService.adjustStock({
          shop_id: this.shopId,
          product_id: targetProd.id,
          warehouse_id: warehouse,
          adjust_type: type,
          qty,
          reason
        });

        alert(`ปรับยอดสต็อกสินค้า ${targetProd.sku} (${targetProd.name}) เรียบร้อยแล้ว!`);
        close();
        this.loadStats();
        this.loadLedger();
      } catch (err: unknown) {
        alert(`เกิดข้อผิดพลาด: ${err instanceof Error ? err.message : String(err)}`);
        submitBtn.disabled = false;
        submitBtn.textContent = 'ยืนยันบันทึกสต็อก';
      }
    });
  }

  private showTransferModal() {
    const modalHost = this.container.querySelector('#modal-container');
    if (!modalHost) return;

    modalHost.innerHTML = `
      <div style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:9999;">
        <div style="background:#fff; border-radius:12px; width:480px; padding:24px; box-shadow:0 10px 25px rgba(0,0,0,0.15);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <h3 style="margin:0; font-size:18px;">🔄 โอนย้ายคลังสินค้า (Warehouse Transfer)</h3>
            <button id="trf-close" style="background:none; border:none; font-size:18px; cursor:pointer;">&times;</button>
          </div>

          <form id="transfer-form">
            <div style="margin-bottom:12px;">
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">รหัสสินค้า (SKU แน่นอน):</label>
              <input type="text" id="trf-sku" required placeholder="เช่น TC 10X22X7 NBR หรือ รหัส SKU" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;" />
              <div style="font-size:11px; color:#64748b; margin-top:2px;">* ค้นหาแบบตรงตัวเพื่อความถูกต้องของสต็อกทั้ง 2 คลัง</div>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">
              <div>
                <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">จากคลังต้นทาง:</label>
                <select id="trf-from" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
                  <option value="FACTORY">โรงงาน (FACTORY)</option>
                  <option value="SHOP">หน้าร้าน (SHOP)</option>
                </select>
              </div>
              <div>
                <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">ไปยังคลังปลายทาง:</label>
                <select id="trf-to" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;">
                  <option value="SHOP">หน้าร้าน (SHOP)</option>
                  <option value="FACTORY">โรงงาน (FACTORY)</option>
                </select>
              </div>
            </div>

            <div style="margin-bottom:12px;">
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">จำนวนที่โอนย้าย (ชิ้น):</label>
              <input type="number" id="trf-qty" required min="1" step="1" value="1" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;" />
            </div>

            <div style="margin-bottom:16px;">
              <label style="display:block; font-size:13px; font-weight:600; margin-bottom:4px;">บันทึกการโอนย้าย:</label>
              <textarea id="trf-note" placeholder="เช่น เบิกของจากโรงงานเติมสต็อกหน้าร้าน" rows="2" style="width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid #cbd5e1; border-radius:6px; font-size:13px;"></textarea>
            </div>

            <div style="display:flex; justify-content:flex-end; gap:8px;">
              <button type="button" id="trf-cancel" style="background:#f1f5f9; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">ยกเลิก</button>
              <button type="submit" id="trf-submit" style="background:#059669; color:#fff; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">ยืนยันการโอนย้าย</button>
            </div>
          </form>
        </div>
      </div>
    `;

    const close = () => { modalHost.innerHTML = ''; };
    modalHost.querySelector('#trf-close')?.addEventListener('click', close);
    modalHost.querySelector('#trf-cancel')?.addEventListener('click', close);

    const form = modalHost.querySelector('#transfer-form') as HTMLFormElement;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = modalHost.querySelector('#trf-submit') as HTMLButtonElement;
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังโอนย้าย...';

      try {
        const rawSku = (modalHost.querySelector('#trf-sku') as HTMLInputElement).value.trim();
        const fromWh = (modalHost.querySelector('#trf-from') as HTMLSelectElement).value as WarehouseLocation;
        const toWh = (modalHost.querySelector('#trf-to') as HTMLSelectElement).value as WarehouseLocation;
        const qty = parseFloat((modalHost.querySelector('#trf-qty') as HTMLInputElement).value);
        const note = (modalHost.querySelector('#trf-note') as HTMLTextAreaElement).value.trim();

        if (fromWh === toWh) {
          alert('คลังต้นทางและปลายทางต้องไม่เป็นคลังเดียวกัน');
          submitBtn.disabled = false;
          submitBtn.textContent = 'ยืนยันการโอนย้าย';
          return;
        }

        const targetProd = await ProductService.getProductByExactSku(rawSku, this.shopId);
        if (!targetProd) {
          alert(`ไม่พบสินค้าที่มีรหัส SKU: "${rawSku}" ตรงตัวในระบบ\nกรุณาตรวจสอบรหัสให้ถูกต้อง`);
          submitBtn.disabled = false;
          submitBtn.textContent = 'ยืนยันการโอนย้าย';
          return;
        }

        await InventoryService.transferStock({
          shop_id: this.shopId,
          product_id: targetProd.id,
          from_warehouse: fromWh,
          to_warehouse: toWh,
          qty,
          note
        });

        alert(`โอนย้ายสินค้า ${targetProd.sku} จำนวน ${qty} ชิ้น เรียบร้อยแล้ว!`);
        close();
        this.loadStats();
        this.loadLedger();
      } catch (err: unknown) {
        alert(`เกิดข้อผิดพลาด: ${err instanceof Error ? err.message : String(err)}`);
        submitBtn.disabled = false;
        submitBtn.textContent = 'ยืนยันการโอนย้าย';
      }
    });
  }
}
