import { QuotationService, Customer, CustomerTier, SaveQuotationPayload, SaveQuotationResult } from '../../services/quotationService';
import { CounterCartItem } from '../../services/counterService';
import { escapeHTML } from '../../utils/formatters';

export class QuotationModal {
  private container: HTMLElement;
  private shopId: string;
  private onQuotationCreated?: (result: SaveQuotationResult) => void;

  constructor(container: HTMLElement, shopId: string, onQuotationCreated?: (result: SaveQuotationResult) => void) {
    this.container = container;
    this.shopId = shopId;
    this.onQuotationCreated = onQuotationCreated;
  }

  async open(cartItems: CounterCartItem[]): Promise<void> {
    if (!cartItems || cartItems.length === 0) {
      alert('กรุณาเลือกสินค้าลงตะกร้าก่อนออกใบเสนอราคา');
      return;
    }

    let customers: Customer[] = [];
    try {
      customers = await QuotationService.searchCustomers(this.shopId);
    } catch {
      customers = [];
    }

    let selectedTier: CustomerTier = 'FACTORY_B2B';
    let defaultDiscountPercent = QuotationService.getTierDiscountPercent(selectedTier);
    let validDays = 30;
    let creditTerms = 30;

    let modalEl = this.container.querySelector<HTMLElement>('#quotation-modal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'quotation-modal';
      modalEl.className = 'modal-backdrop';
      this.container.appendChild(modalEl);
    }

    const renderModalBody = () => {
      const subtotal = cartItems.reduce((sum, it) => {
        const unitPrice = it.unit_price * (1 - defaultDiscountPercent / 100);
        return sum + it.qty * unitPrice;
      }, 0);
      const vat = Math.round(subtotal * 0.07 * 100) / 100;
      const grandTotal = Math.round((subtotal + vat) * 100) / 100;

      const customerOptions = customers.map(c => `
        <option value="${c.id}" data-code="${escapeHTML(c.code || '')}" data-name="${escapeHTML(c.name)}" data-tax="${escapeHTML(c.tax_id || '')}" data-phone="${escapeHTML(c.phone || '')}" data-address="${escapeHTML(c.billing_address || '')}" data-tier="${escapeHTML(c.customer_tier || 'FACTORY_B2B')}">
          ${c.code ? `[${escapeHTML(c.code)}] ` : ''}${escapeHTML(c.name)} (${c.customer_tier || 'B2B'})
        </option>
      `).join('');

      const itemsRows = cartItems.map((it, idx) => {
        const discUnit = it.unit_price * (defaultDiscountPercent / 100);
        const effectiveUnit = it.unit_price - discUnit;
        const lineTotal = it.qty * effectiveUnit;

        return `
          <tr style="border-bottom: 1px solid #e2e8f0; font-size: 12px;">
            <td style="padding: 6px;">${idx + 1}</td>
            <td style="padding: 6px;">
              <div style="font-weight: 700; color: #0f172a;">${escapeHTML(it.product.name)}</div>
              <div style="font-size: 11px; color: #64748b; font-family: monospace;">${escapeHTML(it.product.sku)}</div>
            </td>
            <td style="padding: 6px; text-align: center;">${it.qty}</td>
            <td style="padding: 6px; text-align: right;">฿${it.unit_price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
            <td style="padding: 6px; text-align: center; color: #dc2626;">-${defaultDiscountPercent}%</td>
            <td style="padding: 6px; text-align: right; font-weight: 700;">฿${lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
          </tr>
        `;
      }).join('');

      modalEl!.innerHTML = `
        <div class="modal-dialog" style="max-width: 680px; max-height: 90vh; overflow-y: auto;">
          <div class="modal-header">
            <h3 style="margin: 0; font-size: 17px; color: #0f172a; display: flex; align-items: center; gap: 8px;">
              <span>📄 ออกใบเสนอราคา B2B (Official Quotation)</span>
              <span class="badge-pill badge-primary">${cartItems.length} รายการ</span>
            </h3>
            <button id="btn-close-quote-modal" class="btn-close">&times;</button>
          </div>

          <div class="modal-body" style="padding: 10px 0;">
            <!-- Customer Selector -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 14px;">
              <div style="font-weight: 700; font-size: 13px; color: #1e293b; margin-bottom: 8px;">🏢 ข้อมูลลูกค้า / บริษัทผู้สั่งซื้อ</div>
              
              <div style="display: flex; gap: 10px; margin-bottom: 10px; flex-wrap: wrap;">
                <div style="flex: 1; min-width: 220px;">
                  <label style="font-size: 11px; color: #475569; display: block; margin-bottom: 2px;">ค้นหา &amp; เลือกลูกค้าในระบบ (รหัส / ชื่อ / Tax ID)</label>
                  <input type="text" id="quote-cust-search" placeholder="🔍 พิมพ์รหัส (เช่น C0001) หรือชื่อ..." class="form-input" style="font-size: 12px; padding: 5px 10px; margin-bottom: 4px;" />
                  <select id="quote-cust-select" class="form-select" style="font-size: 12px; padding: 6px 10px;">
                    <option value="">-- ระบุลูกค้าใหม่ หรือเลือกจากฐานข้อมูล --</option>
                    ${customerOptions}
                  </select>
                </div>
                <div style="width: 170px;">
                  <label style="font-size: 11px; color: #475569; display: block; margin-bottom: 2px;">ระดับราคา (Price Tier)</label>
                  <select id="quote-tier-select" class="form-select" style="font-size: 12px; padding: 6px 10px;">
                    <option value="RETAIL" ${selectedTier === 'RETAIL' ? 'selected' : ''}>ลูกค้าทั่วไป (ลด 0%)</option>
                    <option value="MECHANIC" ${selectedTier === 'MECHANIC' ? 'selected' : ''}>ช่าง/อู่ซ่อม (ลด 10%)</option>
                    <option value="FACTORY_B2B" ${selectedTier === 'FACTORY_B2B' ? 'selected' : ''}>โรงงาน/จัดซื้อ (ลด 15%)</option>
                    <option value="DEALER" ${selectedTier === 'DEALER' ? 'selected' : ''}>ตัวแทน/ยี่ปั๊ว (ลด 25%)</option>
                  </select>
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 8px;">
                <div>
                  <label style="font-size: 11px; color: #475569;">ชื่อลูกค้า/บริษัท *</label>
                  <input type="text" id="quote-cust-name" value="บจก. ตัวอย่างอุตสาหกรรม (ลูกค้าโรงงาน)" class="form-input" style="font-size: 12px; padding: 6px 10px;" />
                </div>
                <div>
                  <label style="font-size: 11px; color: #475569;">เลขประจำตัวผู้เสียภาษี (Tax ID)</label>
                  <input type="text" id="quote-cust-tax" placeholder="01055xxxxxxxx" class="form-input" style="font-size: 12px; padding: 6px 10px;" />
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div>
                  <label style="font-size: 11px; color: #475569;">ผู้ติดต่อ &amp; เบอร์โทรศัพท์</label>
                  <input type="text" id="quote-cust-contact" placeholder="คุณสมชาย (ฝ่ายจัดซื้อ) • 081-xxx-xxxx" class="form-input" style="font-size: 12px; padding: 6px 10px;" />
                </div>
                <div>
                  <label style="font-size: 11px; color: #475569;">ที่อยู่ออกใบกำกับภาษี</label>
                  <input type="text" id="quote-cust-address" placeholder="123 ถ.สุขุมวิท ต.คลองเตย กทม." class="form-input" style="font-size: 12px; padding: 6px 10px;" />
                </div>
              </div>
            </div>

            <!-- Commercial Terms Grid -->
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-bottom: 14px;">
              <div>
                <label style="font-size: 11px; color: #475569;">กำหนดยืนราคา (วัน)</label>
                <select id="quote-valid-days" class="form-select" style="font-size: 12px; padding: 6px 10px;">
                  <option value="15" ${validDays === 15 ? 'selected' : ''}>15 วัน</option>
                  <option value="30" ${validDays === 30 ? 'selected' : ''}>30 วัน (มาตรฐาน)</option>
                  <option value="60" ${validDays === 60 ? 'selected' : ''}>60 วัน</option>
                </select>
              </div>
              <div>
                <label style="font-size: 11px; color: #475569;">เครดิตเทอม (Credit Term)</label>
                <select id="quote-credit-term" class="form-select" style="font-size: 12px; padding: 6px 10px;">
                  <option value="0" ${creditTerms === 0 ? 'selected' : ''}>ชำระเงินสด / โอนก่อนส่ง</option>
                  <option value="30" ${creditTerms === 30 ? 'selected' : ''}>เครดิต 30 วัน</option>
                  <option value="60" ${creditTerms === 60 ? 'selected' : ''}>เครดิต 60 วัน</option>
                </select>
              </div>
              <div>
                <label style="font-size: 11px; color: #475569;">ส่วนลดลูกค้า Tier (%)</label>
                <input type="number" id="quote-discount-percent" value="${defaultDiscountPercent}" min="0" max="90" class="form-input" style="font-size: 12px; padding: 6px 10px;" />
              </div>
            </div>

            <!-- Line Items Preview Table -->
            <div style="border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 12px;">
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="background: #f1f5f9; color: #475569; font-size: 12px;">
                    <th style="padding: 6px; width: 30px;">#</th>
                    <th style="padding: 6px; text-align: left;">รายการสินค้า</th>
                    <th style="padding: 6px; width: 50px;">จำนวน</th>
                    <th style="padding: 6px; width: 80px; text-align: right;">ราคาปลีก</th>
                    <th style="padding: 6px; width: 60px; text-align: center;">ส่วนลด</th>
                    <th style="padding: 6px; width: 90px; text-align: right;">รวมเงิน</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsRows}
                </tbody>
              </table>
            </div>

            <!-- Totals Box -->
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; display: flex; justify-content: flex-end;">
              <div style="width: 250px; font-size: 13px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                  <span style="color: #64748b;">รวมมูลค่าสินค้า:</span>
                  <span style="font-weight: 600;">฿${subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                  <span style="color: #64748b;">VAT 7%:</span>
                  <span style="font-weight: 600;">฿${vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
                <div style="display: flex; justify-content: space-between; border-top: 2px solid #0f172a; padding-top: 6px; font-size: 15px; font-weight: 800; color: #047857;">
                  <span>ยอดสุทธิ (Total):</span>
                  <span>฿${grandTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: 8px; border-top: 1px solid #e2e8f0; padding-top: 12px; margin-top: 10px;">
            <button id="btn-cancel-quote" class="btn btn-secondary">ยกเลิก</button>
            <button id="btn-submit-quote" class="btn btn-primary" style="padding: 10px 20px; font-size: 14px;">
              📄 บันทึกและพิมพ์ใบเสนอราคา (A4)
            </button>
          </div>
        </div>
      `;

      // Bind Modal Events
      modalEl!.querySelector('#btn-close-quote-modal')?.addEventListener('click', () => {
        modalEl!.style.display = 'none';
      });
      modalEl!.querySelector('#btn-cancel-quote')?.addEventListener('click', () => {
        modalEl!.style.display = 'none';
      });

      // Tier Change updates discount
      const tierSelect = modalEl!.querySelector<HTMLSelectElement>('#quote-tier-select');
      tierSelect?.addEventListener('change', () => {
        selectedTier = (tierSelect.value as CustomerTier) || 'RETAIL';
        defaultDiscountPercent = QuotationService.getTierDiscountPercent(selectedTier);
        renderModalBody();
      });

      // Customer search filters options by code, name, or tax_id
      const custSearch = modalEl!.querySelector<HTMLInputElement>('#quote-cust-search');
      const custSelect = modalEl!.querySelector<HTMLSelectElement>('#quote-cust-select');
      custSearch?.addEventListener('input', () => {
        if (!custSelect) return;
        const term = custSearch.value.trim().toLowerCase();
        const filtered = term
          ? customers.filter(c =>
              (c.code || '').toLowerCase().includes(term) ||
              (c.name || '').toLowerCase().includes(term) ||
              (c.tax_id || '').toLowerCase().includes(term)
            )
          : customers;
        custSelect.innerHTML = `<option value="">-- ระบุลูกค้าใหม่ หรือเลือกจากฐานข้อมูล (${filtered.length}) --</option>` +
          filtered.map(c => `
            <option value="${c.id}" data-code="${escapeHTML(c.code || '')}" data-name="${escapeHTML(c.name)}" data-tax="${escapeHTML(c.tax_id || '')}" data-phone="${escapeHTML(c.phone || '')}" data-address="${escapeHTML(c.billing_address || '')}" data-tier="${escapeHTML(c.customer_tier || 'FACTORY_B2B')}">
              ${c.code ? `[${escapeHTML(c.code)}] ` : ''}${escapeHTML(c.name)} (${c.customer_tier || 'B2B'})
            </option>
          `).join('');
        const exact = filtered.find(c => (c.code || '').toLowerCase() === term);
        if (exact) {
          custSelect.value = exact.id;
          custSelect.dispatchEvent(new Event('change'));
        }
      });

      // Customer select auto-fills fields
      custSelect?.addEventListener('change', () => {
        const opt = custSelect.selectedOptions[0];
        if (opt && opt.value) {
          const nameInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-name');
          const taxInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-tax');
          const phoneInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-contact');
          const addressInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-address');
          if (nameInput) nameInput.value = opt.dataset.name || '';
          if (taxInput) taxInput.value = opt.dataset.tax || '';
          if (phoneInput) phoneInput.value = opt.dataset.phone || '';
          if (addressInput) addressInput.value = opt.dataset.address || '';
          if (opt.dataset.tier) {
            selectedTier = opt.dataset.tier as CustomerTier;
            defaultDiscountPercent = QuotationService.getTierDiscountPercent(selectedTier);
            renderModalBody();
          }
        }
      });

      // Submit Quotation
      modalEl!.querySelector('#btn-submit-quote')?.addEventListener('click', async () => {
        const submitBtn = modalEl!.querySelector<HTMLButtonElement>('#btn-submit-quote');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = '⏳ กำลังบันทึกใบเสนอราคา...';
        }

        try {
          const nameInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-name');
          const taxInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-tax');
          const contactInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-contact');
          const addressInput = modalEl!.querySelector<HTMLInputElement>('#quote-cust-address');
          const validSelect = modalEl!.querySelector<HTMLSelectElement>('#quote-valid-days');
          const creditSelect = modalEl!.querySelector<HTMLSelectElement>('#quote-credit-term');
          const discInput = modalEl!.querySelector<HTMLInputElement>('#quote-discount-percent');

          const finalDiscount = Math.max(0, parseFloat(discInput?.value || '0'));
          const finalValidDays = parseInt(validSelect?.value || '30', 10);
          const finalCreditTerm = parseInt(creditSelect?.value || '30', 10);

          const payload: SaveQuotationPayload = {
            shop_id: this.shopId,
            customer_id: custSelect?.value || null,
            customer_name: nameInput?.value?.trim() || 'ลูกค้าโรงงาน B2B',
            customer_tax_id: taxInput?.value?.trim() || null,
            customer_contact: contactInput?.value?.trim() || null,
            customer_phone: contactInput?.value?.trim() || null,
            customer_address: addressInput?.value?.trim() || null,
            customer_tier: selectedTier,
            credit_term_days: finalCreditTerm,
            valid_days: finalValidDays,
            items: cartItems.map(it => {
              const unitPrice = it.unit_price * (1 - finalDiscount / 100);
              return {
                product: it.product,
                qty: it.qty,
                sell_price: it.unit_price,
                discount: finalDiscount,
                discount_type: 'PERCENT',
                total: it.qty * unitPrice
              };
            })
          };

          const result = await QuotationService.createQuotation(payload);
          modalEl!.style.display = 'none';

          if (this.onQuotationCreated) {
            this.onQuotationCreated(result);
          }

          // Show Success & Print Modal
          this.showQuotationSuccess(result, payload);
        } catch (err: unknown) {
          console.error('[QuotationModal] Submit error:', err);
          const msg = err instanceof Error ? err.message : String(err);
          alert(`ไม่สามารถบันทึกใบเสนอราคาได้: ${msg}`);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = '📄 บันทึกและพิมพ์ใบเสนอราคา (A4)';
          }
        }
      });
    };

    renderModalBody();
    modalEl.style.display = 'flex';
  }

  private showQuotationSuccess(result: SaveQuotationResult, payload: SaveQuotationPayload): void {
    let successModal = document.getElementById('quotation-success-modal');
    if (!successModal) {
      successModal = document.createElement('div');
      successModal.id = 'quotation-success-modal';
      successModal.className = 'modal-backdrop';
      document.body.appendChild(successModal);
    }

    successModal.innerHTML = `
      <div class="modal-dialog" style="max-width: 480px; text-align: center;">
        <div style="font-size: 48px; color: #2563eb; margin-bottom: 8px;">📄</div>
        <h3 style="margin: 0 0 6px 0; font-size: 19px; color: #0f172a;">ออกใบเสนอราคาสำเร็จ!</h3>
        <div style="font-size: 14px; color: #475569; margin-bottom: 12px;">
          เลขที่เอกสาร: <strong style="color: #2563eb; font-size: 16px;">${escapeHTML(result.quote_no)}</strong><br/>
          ลูกค้า: <strong>${escapeHTML(payload.customer_name)}</strong>
        </div>

        <div style="background: #f1f5f9; border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 13px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>ยอดรวมสินค้า:</span>
            <span>฿${result.total_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>กำหนดยืนราคาถึง:</span>
            <span style="font-weight: 700; color: #dc2626;">${result.valid_until}</span>
          </div>
          <div style="display: flex; justify-content: space-between; color: #047857; font-weight: 700;">
            <span>กำไรโดยประมาณ:</span>
            <span>฿${result.total_profit.toLocaleString('th-TH', { minimumFractionDigits: 2 })} (${result.profit_margin_percent}%)</span>
          </div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 8px;">
          <button id="btn-print-a4-now" class="btn btn-primary" style="padding: 11px; font-size: 14px; font-weight: 700;">
            🖨 พิมพ์ใบเสนอราคาทางการ (A4 / PDF)
          </button>
          <button id="btn-convert-to-order-now" class="btn btn-outline" style="padding: 10px; font-size: 13px; font-weight: 700; border-color: #047857; color: #047857;">
            ⚡ ลูกค้ายืนยันแล้ว: แปลงเป็นคำสั่งซื้อตัดสต็อกทันที (Convert to SO)
          </button>
          <button id="btn-close-quote-success" class="btn btn-secondary" style="padding: 8px; font-size: 12px; margin-top: 4px;">
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    `;

    successModal.style.display = 'flex';

    successModal.querySelector('#btn-print-a4-now')?.addEventListener('click', () => {
      const a4Html = QuotationService.renderA4QuotationHTML(result, payload);
      QuotationService.printA4Quotation(a4Html, `Quotation_${result.quote_no}`);
    });

    successModal.querySelector('#btn-convert-to-order-now')?.addEventListener('click', async () => {
      const btn = successModal!.querySelector<HTMLButtonElement>('#btn-convert-to-order-now');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ กำลังแปลงเป็นคำสั่งซื้อและตัดสต็อกคู่...';
      }
      try {
        const conv = await QuotationService.convertQuotationToOrder(result.quotation_id, this.shopId);
        alert(`แปลงเป็นคำสั่งซื้อสำเร็จ! เลขที่บิลขาย: ${conv.order_no} (ตัดสต็อกคลังหน้าร้านเรียบร้อยแล้ว)`);
        successModal!.style.display = 'none';
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        alert(`แปลงเป็นคำสั่งซื้อล้มเหลว: ${msg}`);
        if (btn) {
          btn.disabled = false;
          btn.textContent = '⚡ ลูกค้ายืนยันแล้ว: แปลงเป็นคำสั่งซื้อตัดสต็อกทันที (Convert to SO)';
        }
      }
    });

    successModal.querySelector('#btn-close-quote-success')?.addEventListener('click', () => {
      successModal!.style.display = 'none';
    });
  }
}
