import { ROPEngine, SupplierPOSuggestion } from './ropEngine';
import { PurchasingService, SaveDraftPOPayload } from '../../services/purchasingService';
import { fmt, fmtB, escapeHTML } from '../../utils/formatters';

export class ROPView {
  private container: HTMLElement;
  private shopId: string;
  private suggestions: SupplierPOSuggestion[] = [];

  constructor(container: HTMLElement, shopId = '90c6e123-c6ed-4499-88d9-28edb3768d72') {
    this.container = container;
    this.shopId = shopId;
  }

  async render() {
    this.container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
        <div>
          <h2 style="margin:0; font-size:20px; color:#1e293b;">ระบบวางแผนสั่งซื้ออัตโนมัติ (Auto PO &amp; ROP Engine)</h2>
          <p style="margin:4px 0 0 0; font-size:13px; color:#64748b;">วิเคราะห์สินค้า 23,171 รายการ คำนวณยอดสั่งตาม MOQ และรวมเป็น Draft PO ตาม Supplier อัตโนมัติ (อิงราคา Min)</p>
        </div>
        <button id="btn-refresh-rop" style="background:#2563eb; color:#fff; border:none; padding:8px 16px; border-radius:8px; font-weight:600; cursor:pointer; font-size:13px;">
          🔄 สแกนวิเคราะห์สต็อกใหม่
        </button>
      </div>

      <!-- High-level Summary Cards -->
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:16px; margin-bottom:24px;">
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <span style="font-size:12px; color:#64748b;">สินค้าที่ต้องสั่งซื้อด่วน</span>
          <div id="stat-total-alerts" style="font-size:22px; font-weight:700; color:#dc2626; margin-top:4px;">-</div>
          <span style="font-size:12px; color:#64748b;">สต็อก &le; จุดสั่งซื้อ (ROP)</span>
        </div>
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <span style="font-size:12px; color:#64748b;">งบประมาณจัดซื้อโดยประมาณ</span>
          <div id="stat-total-capital" style="font-size:22px; font-weight:700; color:#059669; margin-top:4px;">-</div>
          <span style="font-size:12px; color:#64748b;">คำนวณจากราคา Min (Price List 06)</span>
        </div>
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
          <span style="font-size:12px; color:#64748b;">กลุ่ม Supplier ที่ต้องสั่ง</span>
          <div id="stat-total-suppliers" style="font-size:22px; font-weight:700; color:#2563eb; margin-top:4px;">-</div>
          <span style="font-size:12px; color:#64748b;">แยกจัดทำใบสั่งซื้อตามผู้ขาย</span>
        </div>
      </div>

      <!-- Supplier Groups Container -->
      <div id="rop-suggestions-container">
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:32px; text-align:center; color:#64748b;">
          กำลังสแกนวิเคราะห์สต็อกสินค้าทั้งหมด...
        </div>
      </div>

      <div id="rop-modal-container"></div>
    `;

    this.bindEvents();
    this.scanAndRender();
  }

  private bindEvents() {
    this.container.querySelector('#btn-refresh-rop')?.addEventListener('click', () => this.scanAndRender());
  }

  private async scanAndRender() {
    const listContainer = this.container.querySelector('#rop-suggestions-container');
    const alertsEl = this.container.querySelector('#stat-total-alerts');
    const capEl = this.container.querySelector('#stat-total-capital');
    const suppEl = this.container.querySelector('#stat-total-suppliers');

    if (!listContainer) return;
    listContainer.innerHTML = '<div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:32px; text-align:center; color:#64748b;">กำลังสแกนวิเคราะห์สต็อกสินค้าทั้งหมด...</div>';

    try {
      const res = await ROPEngine.scanAndSuggestPOs(this.shopId);
      this.suggestions = res.suggestions;

      if (alertsEl) alertsEl.textContent = `${fmt(res.totalAlerts)} รายการ`;
      if (capEl) capEl.textContent = fmtB(res.totalCapitalRequired);
      if (suppEl) suppEl.textContent = `${fmt(res.suggestions.length)} ราย`;

      if (res.suggestions.length === 0) {
        listContainer.innerHTML = `
          <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:12px; padding:32px; text-align:center; color:#065f46;">
            <div style="font-size:24px; margin-bottom:8px;">✓</div>
            <strong style="font-size:16px;">สต็อกสินค้าทั้งหมดอยู่ในเกณฑ์ปลอดภัย</strong>
            <p style="margin:4px 0 0 0; font-size:13px; color:#047857;">ไม่มีสินค้ารายการใดต่ำกว่าจุดสั่งซื้อใหม่ (ROP) ณ ขณะนี้</p>
          </div>
        `;
        return;
      }

      listContainer.innerHTML = res.suggestions.map((s, idx) => `
        <div style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:20px; overflow:hidden;">
          <div style="background:#f8fafc; border-bottom:1px solid #e2e8f0; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
            <div>
              <span style="font-size:11px; font-weight:700; color:#64748b; text-transform:uppercase;">ผู้จำหน่าย (Supplier)</span>
              <h3 style="margin:2px 0 0 0; font-size:16px; color:#1e293b;">${escapeHTML(s.supplier_name)}</h3>
            </div>
            <div style="display:flex; align-items:center; gap:16px;">
              <div style="text-align:right;">
                <span style="font-size:12px; color:#64748b;">รวม ${fmt(s.total_items)} รายการ (${fmt(s.total_units)} ชิ้น)</span>
                <div style="font-size:16px; font-weight:700; color:#059669;">งบสั่งซื้อ: ${fmtB(s.total_investment)}</div>
              </div>
              <button class="btn-create-po" data-index="${idx}" style="background:#059669; color:#fff; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer; font-size:13px;">
                📝 ออกใบสั่งซื้อร่าง (Draft PO)
              </button>
            </div>
          </div>

          <div style="overflow-x:auto;">
            <table style="width:100%; border-collapse:collapse; font-size:13px;">
              <thead>
                <tr style="border-bottom:1px solid #e2e8f0; color:#64748b; font-size:12px; text-align:left;">
                  <th style="padding:10px 16px;">สถานะ</th>
                  <th style="padding:10px;">SKU</th>
                  <th style="padding:10px;">ชื่อสินค้า</th>
                  <th style="padding:10px; text-align:right;">หน้าร้าน</th>
                  <th style="padding:10px; text-align:right;">โรงงาน</th>
                  <th style="padding:10px; text-align:right;">จุดสั่งซื้อ (ROP)</th>
                  <th style="padding:10px; text-align:right;">MOQ</th>
                  <th style="padding:10px; text-align:right; font-weight:700; color:#2563eb;">จำนวนที่แนะนำ</th>
                  <th style="padding:10px; text-align:right;">ราคา Min</th>
                  <th style="padding:10px 16px; text-align:right;">รวมเป็นเงิน</th>
                </tr>
              </thead>
              <tbody>
                ${s.items.map(it => {
                  const urgencyBadge = 
                    it.urgency === 'CRITICAL' ? '<span style="background:#fee2e2; color:#b91c1c; font-size:11px; font-weight:700; padding:2px 8px; border-radius:4px;">🚨 หมดสต็อก</span>' :
                    it.urgency === 'WARNING' ? '<span style="background:#fef3c7; color:#b45309; font-size:11px; font-weight:700; padding:2px 8px; border-radius:4px;">⚠️ มีที่โรงงาน</span>' :
                    '<span style="background:#f1f5f9; color:#475569; font-size:11px; font-weight:600; padding:2px 8px; border-radius:4px;">ต่ำกว่าเกณฑ์</span>';

                  return `
                    <tr style="border-bottom:1px solid #f8fafc;">
                      <td style="padding:10px 16px;">${urgencyBadge}</td>
                      <td style="padding:10px; font-family:monospace; font-weight:600;">${escapeHTML(it.product.sku)}</td>
                      <td style="padding:10px; color:#1e293b;">${escapeHTML(it.product.name)}</td>
                      <td style="padding:10px; text-align:right; font-weight:700; color:${it.current_stock <= 0 ? '#dc2626' : '#1e293b'};">${fmt(it.current_stock)}</td>
                      <td style="padding:10px; text-align:right; color:#d97706;">${fmt(it.factory_stock)}</td>
                      <td style="padding:10px; text-align:right; color:#64748b;">${fmt(it.reorder_point)}</td>
                      <td style="padding:10px; text-align:right; color:#64748b;">${fmt(it.moq)}</td>
                      <td style="padding:10px; text-align:right; font-weight:700; font-size:14px; color:#2563eb;">${fmt(it.suggested_qty)}</td>
                      <td style="padding:10px; text-align:right; color:#7c3aed;">${fmtB(it.unit_cost)}</td>
                      <td style="padding:10px 16px; text-align:right; font-weight:600; color:#059669;">${fmtB(it.estimated_cost)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `).join('');

      // Bind Draft PO preview buttons
      listContainer.querySelectorAll('.btn-create-po').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const idx = parseInt((e.currentTarget as HTMLElement).getAttribute('data-index') || '0', 10);
          this.showDraftPOModal(this.suggestions[idx]);
        });
      });

    } catch (err: unknown) {
      listContainer.innerHTML = `<div style="padding:24px; color:#dc2626;">เกิดข้อผิดพลาดในการวิเคราะห์ ROP: ${escapeHTML(err instanceof Error ? err.message : String(err))}</div>`;
    }
  }

  private showDraftPOModal(suggestion: SupplierPOSuggestion) {
    const modalHost = this.container.querySelector('#rop-modal-container');
    if (!modalHost) return;

    const draft: SaveDraftPOPayload = ROPEngine.createDraftPOFromSuggestion(this.shopId, suggestion);

    modalHost.innerHTML = `
      <div style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:9999;">
        <div style="background:#fff; border-radius:12px; width:720px; max-height:85vh; display:flex; flex-direction:column; padding:24px; box-shadow:0 10px 25px rgba(0,0,0,0.15);">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <div>
              <span style="font-size:12px; background:#dcfce7; color:#15803d; padding:2px 8px; border-radius:4px; font-weight:700;">DRAFT PO PREVIEW</span>
              <h3 style="margin:4px 0 0 0; font-size:18px;">ใบสั่งซื้อ: ${escapeHTML(draft.po_no)}</h3>
            </div>
            <button id="po-modal-close" style="background:none; border:none; font-size:20px; cursor:pointer;">&times;</button>
          </div>

          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px 16px; margin-bottom:16px; display:flex; justify-content:space-between;">
            <div>
              <span style="font-size:12px; color:#64748b;">ผู้ขาย:</span>
              <strong style="display:block; font-size:14px; color:#1e293b;">${escapeHTML(draft.supplier_name)}</strong>
            </div>
            <div>
              <span style="font-size:12px; color:#64748b;">วันที่สั่ง:</span>
              <strong style="display:block; font-size:14px; color:#1e293b;">${escapeHTML(draft.po_date)}</strong>
            </div>
            <div style="text-align:right;">
              <span style="font-size:12px; color:#64748b;">มูลค่ารวมสุทธิ (ราคา Min):</span>
              <strong style="display:block; font-size:18px; color:#059669;">${fmtB(draft.total_amount)}</strong>
            </div>
          </div>

          <div style="flex:1; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:16px;">
            <table style="width:100%; border-collapse:collapse; font-size:13px;">
              <thead>
                <tr style="background:#f8fafc; border-bottom:1px solid #e2e8f0; text-align:left; color:#64748b;">
                  <th style="padding:8px 12px;">#</th>
                  <th style="padding:8px;">ชื่อสินค้า</th>
                  <th style="padding:8px; text-align:right;">จำนวนที่สั่ง</th>
                  <th style="padding:8px; text-align:right;">ราคา Min</th>
                  <th style="padding:8px 12px; text-align:right;">รวมเป็นเงิน</th>
                </tr>
              </thead>
              <tbody>
                ${(draft.items || []).map((it, idx) => `
                  <tr style="border-bottom:1px solid #f1f5f9;">
                    <td style="padding:8px 12px; color:#64748b;">${idx + 1}</td>
                    <td style="padding:8px;">${escapeHTML(it.product_name)}</td>
                    <td style="padding:8px; text-align:right; font-weight:700; color:#2563eb;">${fmt(it.qty_ordered)}</td>
                    <td style="padding:8px; text-align:right; color:#7c3aed;">${fmtB(it.unit_cost)}</td>
                    <td style="padding:8px 12px; text-align:right; font-weight:600;">${fmtB(it.qty_ordered * it.unit_cost)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div id="po-save-status" style="margin-bottom:12px; font-size:13px; display:none;"></div>

          <div style="display:flex; justify-content:space-between; align-items:center;">
            <span style="font-size:12px; color:#64748b;">* ใบสั่งซื้อนี้คำนวณจากราคา Min (Price List 06) ของร้านซีลไทย</span>
            <div style="display:flex; gap:8px;">
              <button id="po-modal-cancel" style="background:#f1f5f9; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">ปิด</button>
              <button id="po-modal-confirm" style="background:#059669; color:#fff; border:none; padding:8px 16px; border-radius:6px; font-weight:600; cursor:pointer;">
                ✓ ยืนยันบันทึกใบสั่งซื้อ PO
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const close = () => { modalHost.innerHTML = ''; };
    modalHost.querySelector('#po-modal-close')?.addEventListener('click', close);
    modalHost.querySelector('#po-modal-cancel')?.addEventListener('click', close);

    const confirmBtn = modalHost.querySelector('#po-modal-confirm') as HTMLButtonElement;
    const statusDiv = modalHost.querySelector('#po-save-status') as HTMLDivElement;

    confirmBtn?.addEventListener('click', async () => {
      confirmBtn.disabled = true;
      confirmBtn.textContent = 'กำลังบันทึกลงฐานข้อมูล...';
      statusDiv.style.display = 'none';

      try {
        const result = await PurchasingService.saveDraftPO(draft);
        statusDiv.style.display = 'block';
        statusDiv.style.color = '#059669';
        statusDiv.innerHTML = `<strong>✓ บันทึกสำเร็จ:</strong> ใบสั่งซื้อเลขที่ <strong>${escapeHTML(result.po_no)}</strong> ถูกบันทึกลงฐานข้อมูล Supabase แล้ว`;

        confirmBtn.textContent = 'บันทึกเรียบร้อยแล้ว';
        setTimeout(() => {
          close();
          this.scanAndRender();
        }, 1500);
      } catch (err: unknown) {
        statusDiv.style.display = 'block';
        statusDiv.style.color = '#dc2626';
        statusDiv.textContent = `เกิดข้อผิดพลาดในการบันทึก: ${err instanceof Error ? err.message : String(err)}`;
        confirmBtn.disabled = false;
        confirmBtn.textContent = '✓ ยืนยันบันทึกใบสั่งซื้อ PO อีกครั้ง';
      }
    });
  }
}
