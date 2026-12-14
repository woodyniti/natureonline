import { Product } from '../../types';
import { LabelGenerator, LabelSize } from './labelGenerator';

export class LabelModal {
  private container: HTMLElement;
  private labelProduct: Product | null = null;
  private labelSize: LabelSize = 'SMALL_BAG';
  private labelCopies = 1;
  private labelIncludePrice = true;
  private labelIncludeVat = true;
  private labelIncludeBrand = false;

  constructor(container: HTMLElement) {
    this.container = container;
    this.bindGlobalButtons();
  }

  open(product: Product): void {
    this.labelProduct = product;
    const modal = this.container.querySelector('#label-modal') as HTMLElement;
    const content = this.container.querySelector('#label-modal-content');
    if (!modal || !content) return;

    this.renderContent(content);
    modal.style.display = 'flex';
  }

  close(): void {
    const modal = this.container.querySelector('#label-modal') as HTMLElement;
    if (modal) modal.style.display = 'none';
  }

  private renderContent(content: Element): void {
    if (!this.labelProduct) return;
    const p = this.labelProduct;

    const labelHtml = LabelGenerator.renderLabelHTML(p, {
      size: this.labelSize,
      includePrice: this.labelIncludePrice,
      includeVat: this.labelIncludeVat,
      includeBarcode: true,
      includeBrand: this.labelIncludeBrand
    });

    content.innerHTML = `
      <div style="display: flex; gap: 16px; margin-bottom: 16px;">
        <div style="flex: 1;">
          <div class="input-group" style="margin-bottom: 10px;">
            <label style="font-size: 12px;">ขนาดสติกเกอร์ (Label Size)</label>
            <select id="modal-label-size" class="form-select">
              <option value="SMALL_BAG" ${this.labelSize === 'SMALL_BAG' ? 'selected' : ''}>🏷 ซองเล็ก 50x30 mm (Small Pouch)</option>
              <option value="STANDARD_STICKER" ${this.labelSize === 'STANDARD_STICKER' ? 'selected' : ''}>📦 สติกเกอร์ทั่วไป 70x40 mm</option>
              <option value="SHIPPING_BOX" ${this.labelSize === 'SHIPPING_BOX' ? 'selected' : ''}>🚚 กล่องส่งสินค้า 100x150 mm</option>
            </select>
          </div>

          <div class="input-group" style="margin-bottom: 10px;">
            <label style="font-size: 12px;">จำนวนดวงที่ต้องการพิมพ์ (1-100)</label>
            <input type="number" id="modal-label-copies" value="${this.labelCopies}" min="1" max="100" class="form-input" />
          </div>

          <div style="display: flex; flex-direction: column; gap: 6px; margin-top: 10px;">
            <label style="font-size: 12px; display: flex; align-items: center; gap: 6px;">
              <input type="checkbox" id="modal-label-price" ${this.labelIncludePrice ? 'checked' : ''} />
              <span>พิมพ์ราคาขายบนสติกเกอร์</span>
            </label>
            <label style="font-size: 12px; display: flex; align-items: center; gap: 6px;">
              <input type="checkbox" id="modal-label-vat" ${this.labelIncludeVat ? 'checked' : ''} />
              <span>ระบุ (Inc. VAT)</span>
            </label>
            <label style="font-size: 12px; display: flex; align-items: center; gap: 6px;">
              <input type="checkbox" id="modal-label-brand" ${this.labelIncludeBrand ? 'checked' : ''} />
              <span>แสดงยี่ห้อ (Brand)</span>
            </label>
          </div>
        </div>

        <div style="flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
          <div style="font-size: 11px; font-weight: 700; color: #64748b; margin-bottom: 8px;">ตัวอย่างสติกเกอร์ (Live Preview)</div>
          <div id="label-live-preview">${labelHtml}</div>
        </div>
      </div>
    `;

    const sizeSelect = content.querySelector<HTMLSelectElement>('#modal-label-size');
    const copiesInput = content.querySelector<HTMLInputElement>('#modal-label-copies');
    const priceCheck = content.querySelector<HTMLInputElement>('#modal-label-price');
    const vatCheck = content.querySelector<HTMLInputElement>('#modal-label-vat');
    const brandCheck = content.querySelector<HTMLInputElement>('#modal-label-brand');

    const updatePreview = () => {
      this.labelSize = (sizeSelect?.value as LabelSize) || 'SMALL_BAG';
      this.labelCopies = Math.min(100, Math.max(1, parseInt(copiesInput?.value || '1', 10) || 1));
      this.labelIncludePrice = priceCheck?.checked || false;
      this.labelIncludeVat = vatCheck?.checked || false;
      this.labelIncludeBrand = brandCheck?.checked || false;

      const previewBox = content.querySelector('#label-live-preview');
      if (previewBox && this.labelProduct) {
        previewBox.innerHTML = LabelGenerator.renderLabelHTML(this.labelProduct, {
          size: this.labelSize,
          includePrice: this.labelIncludePrice,
          includeVat: this.labelIncludeVat,
          includeBarcode: true,
          includeBrand: this.labelIncludeBrand
        });
      }
    };

    sizeSelect?.addEventListener('change', updatePreview);
    copiesInput?.addEventListener('input', updatePreview);
    priceCheck?.addEventListener('change', updatePreview);
    vatCheck?.addEventListener('change', updatePreview);
    brandCheck?.addEventListener('change', updatePreview);
  }

  private bindGlobalButtons(): void {
    // Use event delegation on container because CounterView renders #label-modal after instantiating LabelModal
    this.container.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest('#btn-close-label-modal') || target.closest('#btn-cancel-label')) {
        this.close();
        return;
      }

      if (target.id === 'label-modal') {
        this.close();
        return;
      }

      if (target.closest('#btn-do-print-label')) {
        if (!this.labelProduct) return;
        const copies = this.labelCopies;
        const singleLabel = LabelGenerator.renderLabelHTML(this.labelProduct, {
          size: this.labelSize,
          includePrice: this.labelIncludePrice,
          includeVat: this.labelIncludeVat,
          includeBarcode: true,
          includeBrand: this.labelIncludeBrand
        });

        const allLabels = Array(copies).fill(singleLabel).join('\n');
        LabelGenerator.printLabels(allLabels, `Label - ${this.labelProduct.sku}`);
        this.close();
      }
    });
  }
}
