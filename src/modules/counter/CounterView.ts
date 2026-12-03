import { Product } from '../../types';
import { ProductService } from '../../services/productService';
import { SealSearchEngine, SealSearchParams, SealSearchResult } from './sealSearchEngine';
import { CounterService, CounterCartItem } from '../../services/counterService';
import { LabelModal } from './LabelModal';
import { QuotationModal } from './QuotationModal';
import { escapeHTML, formatErrorMessage } from '../../utils/formatters';
import { getProductPurchasePriceTHB, calcProfitMetrics } from '../../utils/pricing';

export class CounterView {
  private container: HTMLElement;
  private allProducts: Product[] = [];
  private searchResults: SealSearchResult[] = [];
  private cart: CounterCartItem[] = [];
  private currentShopId: string;
  private quotationModal: QuotationModal;
  private labelModal: LabelModal;

  constructor(container: HTMLElement, shopId = '90c6e123-c6ed-4499-88d9-28edb3768d72') {
    this.container = container;
    this.currentShopId = shopId;
    this.quotationModal = new QuotationModal(this.container, this.currentShopId);
    this.labelModal = new LabelModal(this.container);
  }

  async init(): Promise<void> {
    this.render();
    await this.loadInitialCatalog();
  }

  private async loadInitialCatalog(): Promise<void> {
    const statusEl = this.container.querySelector('#counter-loading-status');
    if (statusEl) statusEl.textContent = 'กำลังโหลดฐานข้อมูลสินค้าซีล 23,000+ รายการ...';

    try {
      this.allProducts = await ProductService.getAllProductsChunked({
        shopId: this.currentShopId,
        chunkSize: 1000,
        columns: 'id, shop_id, sku, name, category, seal_type, material, inner_diameter, outer_diameter, width, unit_dim, sell_price, purchase_price, current_cost, stock_qty, factory_stock, brand, part_no, supplier_sku, active, application_note, internal_note'
      });

      if (statusEl) {
        statusEl.textContent = `พร้อมค้นหา: โหลดข้อมูลครบ ${this.allProducts.length.toLocaleString()} รายการ`;
        setTimeout(() => {
          if (statusEl) statusEl.textContent = '';
        }, 3000);
      }

      // Initial quick search
      this.executeSearch();
    } catch (err: unknown) {
      console.error('[CounterView] Load error:', err);
      if (statusEl) {
        const msg = formatErrorMessage(err);
        statusEl.innerHTML = `<span style="color:#ef4444;">โหลดข้อมูลสินค้าล้มเหลว: ${escapeHTML(msg)}</span>`;
      }
    }
  }

  private executeSearch(): void {
    const idInput = this.container.querySelector<HTMLInputElement>('#search-id');
    const odInput = this.container.querySelector<HTMLInputElement>('#search-od');
    const wInput = this.container.querySelector<HTMLInputElement>('#search-w');
    const tolInput = this.container.querySelector<HTMLInputElement>('#search-tol');
    const catSelect = this.container.querySelector<HTMLSelectElement>('#search-cat');
    const matSelect = this.container.querySelector<HTMLSelectElement>('#search-mat');
    const typeSelect = this.container.querySelector<HTMLSelectElement>('#search-type');
    const queryInput = this.container.querySelector<HTMLInputElement>('#search-query');
    const inStockCheck = this.container.querySelector<HTMLInputElement>('#search-instock');
    const subCheck = this.container.querySelector<HTMLInputElement>('#search-substitutes');

    const params: SealSearchParams = {
      inner_diameter: idInput?.value ? parseFloat(idInput.value) : null,
      outer_diameter: odInput?.value ? parseFloat(odInput.value) : null,
      width: wInput?.value ? parseFloat(wInput.value) : null,
      tolerance: tolInput?.value ? parseFloat(tolInput.value) : 0.5,
      category: catSelect?.value || 'ALL',
      material: matSelect?.value || 'ALL',
      seal_type: typeSelect?.value || 'ALL',
      query: queryInput?.value || '',
      inStockOnly: inStockCheck?.checked || false,
      allowSubstitutes: subCheck ? subCheck.checked : true
    };

    this.renderResultsPlaceholder('กำลังค้นหา...');

    setTimeout(() => {
      this.searchResults = SealSearchEngine.search(this.allProducts, params, 60);
      this.renderResults();
    }, 50);
  }

  render(): void {
    this.container.innerHTML = `
      <div class="counter-sales-wrapper">
        <!-- Top Banner & Quick Metrics -->
        <div class="counter-header-panel">
          <div>
            <h2 style="margin: 0 0 4px 0; font-size: 20px; color: #0f172a; display: flex; align-items: center; gap: 8px;">
              <span>🔍 Smart Seal Search & Counter Sales (หน้าร้าน)</span>
              <span class="badge-pill badge-primary">23,000+ SKUs</span>
            </h2>
            <div style="font-size: 13px; color: #64748b;">
              ค้นหาซีลและโอริงตามมิติขนาด (ID x OD x W) พร้อมระบบเทียบเบอร์ข้ามวัสดุ และเปิดบิลขายหน้าร้านตัดสต็อกทันที
            </div>
          </div>
          <div id="counter-loading-status" style="font-size: 12px; font-weight: 600; color: #0284c7;"></div>
        </div>

        <!-- Main Layout: Search (Left 65%) vs Cart (Right 35%) -->
        <div class="counter-split-layout">
          <!-- Left Column: Search & Results -->
          <div class="counter-search-col">
            <!-- Filter Bar Box -->
            <div class="card-box" style="margin-bottom: 16px;">
              <div style="font-size: 14px; font-weight: 700; color: #1e293b; margin-bottom: 12px; display: flex; justify-content: space-between;">
                <span>🎯 ค้นหาตามมิติขนาดและคุณสมบัติ (Caliper & Dimensions)</span>
                <button id="btn-reset-filters" class="btn-link" style="font-size: 12px;">ล้างค่าการค้นหา</button>
              </div>

              <!-- Dimensions Input Grid -->
              <div class="dim-inputs-grid">
                <div class="input-group">
                  <label>รูใน / เพลา (ID) mm</label>
                  <input type="number" id="search-id" step="0.1" placeholder="เช่น 25" class="form-input dim-field" />
                </div>
                <div class="input-group">
                  <label>ขอบนอก / รูเสื้อ (OD) mm</label>
                  <input type="number" id="search-od" step="0.1" placeholder="เช่น 45" class="form-input dim-field" />
                </div>
                <div class="input-group">
                  <label>หนา / สูง (W/CS) mm</label>
                  <input type="number" id="search-w" step="0.1" placeholder="เช่น 10 หรือ 3" class="form-input dim-field" />
                </div>
                <div class="input-group">
                  <label>ความคลาดเคลื่อน (± mm): <span id="tol-val" style="font-weight: 700; color: #0284c7;">0.5</span></label>
                  <input type="range" id="search-tol" min="0" max="2.0" step="0.1" value="0.5" class="range-slider" />
                </div>
              </div>

              <!-- Secondary Filter Row -->
              <div class="filters-row" style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end;">
                <div style="flex: 1; min-width: 140px;">
                  <label style="font-size: 12px; color: #475569; display: block; margin-bottom: 4px;">ประเภทซีล</label>
                  <select id="search-type" class="form-select">
                    <option value="ALL">ทุกประเภท (TC, SC, BABSL, O-Ring...)</option>
                    <option value="TC">TC (Double Lip + Spring)</option>
                    <option value="SC">SC (Single Lip + Spring)</option>
                    <option value="BABSL">BABSL (High Pressure)</option>
                    <option value="SB">SB / TB (Metal Case)</option>
                    <option value="O-RING">O-Ring (โอริงกลม)</option>
                    <option value="X-RING">X-Ring (ควอดริง)</option>
                  </select>
                </div>

                <div style="flex: 1; min-width: 140px;">
                  <label style="font-size: 12px; color: #475569; display: block; margin-bottom: 4px;">วัสดุซีล (Material)</label>
                  <select id="search-mat" class="form-select">
                    <option value="ALL">ทุกวัสดุ (All Materials)</option>
                    <option value="NBR">NBR (ทนน้ำมันทั่วไป -30°C to +100°C)</option>
                    <option value="VITON">Viton / FKM (ทนร้อนสูง -20°C to +200°C)</option>
                    <option value="SILICONE">Silicone (ฟู้ดเกรด -60°C to +200°C)</option>
                    <option value="PU">PU (ไฮดรอลิกทนแรงดันสูง)</option>
                    <option value="PTFE">PTFE (ทนสารเคมีเข้มข้น)</option>
                  </select>
                </div>

                <div style="flex: 1.5; min-width: 180px;">
                  <label style="font-size: 12px; color: #475569; display: block; margin-bottom: 4px;">ค้นหาคำ / เบอร์อะไหล่ / แบรนด์</label>
                  <input type="text" id="search-query" placeholder="เช่น SOG, GAPI, TC 58X80, 014.00" class="form-input" />
                </div>
              </div>

              <!-- Toggles Row -->
              <div style="margin-top: 12px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; border-top: 1px solid #f1f5f9; padding-top: 10px;">
                <div style="display: flex; flex-wrap: wrap; gap: 12px;">
                  <label style="font-size: 12px; color: #334155; display: flex; align-items: center; gap: 6px; cursor: pointer;">
                    <input type="checkbox" id="search-instock" />
                    <span>เฉพาะที่มีสต็อกพร้อมขาย</span>
                  </label>
                  <label style="font-size: 12px; color: #334155; display: flex; align-items: center; gap: 6px; cursor: pointer;">
                    <input type="checkbox" id="search-substitutes" checked />
                    <span>แนะนำเบอร์เทียบเคียง / อัปเกรดวัสดุ (Smart Substitutes)</span>
                  </label>
                </div>

                <button id="btn-submit-search" class="btn btn-primary" style="padding: 8px 18px; font-size: 13px;">
                  🔍 ค้นหาสินค้า
                </button>
              </div>
            </div>

            <!-- Results List Box -->
            <div class="card-box">
              <div id="results-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 12px;">
                <span style="font-size: 14px; font-weight: 700; color: #1e293b;">
                  ผลการค้นหา (<span id="results-count">0</span> รายการ)
                </span>
                <span style="font-size: 12px; color: #64748b;">จัดเรียงตาม: ความตรงของขนาด & สต็อกพร้อมหยิบหน้าร้าน</span>
              </div>

              <div id="results-container" class="results-list-container">
                <div style="text-align: center; color: #94a3b8; padding: 40px 0;">กำลังโหลดข้อมูล...</div>
              </div>
            </div>
          </div>

          <!-- Right Column: Counter Cart (35%) -->
          <div class="counter-cart-col">
            <div class="card-box sticky-cart">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
                <div style="font-size: 16px; font-weight: 700; color: #0f172a; display: flex; align-items: center; gap: 6px;">
                  <span>🛒 ตะกร้าขายหน้าร้าน (Quick POS)</span>
                  <span id="cart-items-badge" class="badge-pill badge-primary">0 ชิ้น</span>
                </div>
                <button id="btn-clear-cart" class="btn-link" style="color: #ef4444; font-size: 12px;">ล้างตะกร้า</button>
              </div>

              <!-- Cart Items List -->
              <div id="cart-items-list" class="cart-items-scroll">
                <div style="text-align: center; color: #94a3b8; padding: 30px 0; font-size: 13px;">
                  ยังไม่มีสินค้าในตะกร้า<br/><span style="font-size: 11px;">กดปุ่ม "+ ใส่ตะกร้า" จากผลการค้นหา</span>
                </div>
              </div>

              <!-- Customer & Payment Fields -->
              <div class="cart-customer-section" style="margin-top: 14px; border-top: 1px solid #e2e8f0; padding-top: 12px;">
                <div class="input-group" style="margin-bottom: 8px;">
                  <label style="font-size: 11px;">ชื่อลูกค้า / บริษัท</label>
                  <input type="text" id="cart-customer-name" value="ลูกค้าหน้าร้าน (Walk-in)" class="form-input" style="padding: 6px 10px; font-size: 12px;" />
                </div>
                <div class="input-group" style="margin-bottom: 8px;">
                  <label style="font-size: 11px;">เบอร์โทรศัพท์ (ถ้ามี)</label>
                  <input type="text" id="cart-customer-phone" placeholder="08x-xxx-xxxx" class="form-input" style="padding: 6px 10px; font-size: 12px;" />
                </div>
                <div class="input-group" style="margin-bottom: 12px;">
                  <label style="font-size: 11px;">วิธีชำระเงิน</label>
                  <select id="cart-payment-method" class="form-select" style="padding: 6px 10px; font-size: 12px;">
                    <option value="CASH">💵 เงินสด (Cash)</option>
                    <option value="TRANSFER">📱 โอนเงินผ่านธนาคาร / QR Code</option>
                    <option value="CREDIT_CARD">💳 บัตรเครดิต</option>
                  </select>
                </div>
              </div>

              <!-- Cart Summary Totals -->
              <div class="cart-summary-box">
                <div class="cart-summary-row">
                  <span>ยอดรวมสินค้า:</span>
                  <span id="cart-subtotal">฿0.00</span>
                </div>
                <div class="cart-summary-row">
                  <span>ส่วนลดรวม:</span>
                  <span id="cart-discount" style="color: #dc2626;">-฿0.00</span>
                </div>
                <div class="cart-summary-row" style="border-top: 1px solid #cbd5e1; padding-top: 6px; font-size: 16px; font-weight: 800; color: #047857;">
                  <span>ยอดสุทธิ (Total):</span>
                  <span id="cart-grandtotal">฿0.00</span>
                </div>
              </div>

              <!-- Cart Action Buttons -->
              <div style="display: flex; gap: 8px; margin-top: 14px;">
                <button id="btn-open-quote-modal" class="btn btn-outline" style="flex: 1; padding: 10px 4px; font-size: 12px; font-weight: 700; color: #0284c7; border-color: #38bdf8; background: #f0f9ff;" disabled>
                  📄 เสนอราคา (B2B)
                </button>
                <button id="btn-checkout" class="btn btn-primary" style="flex: 1.3; padding: 10px 6px; font-size: 13px; font-weight: 700;" disabled>
                  💳 ชำระเงิน & บิล (SO)
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Label Printing Modal (Hidden by default) -->
        <div id="label-modal" class="modal-backdrop" style="display: none;">
          <div class="modal-dialog" style="max-width: 520px;">
            <div class="modal-header">
              <h3 style="margin: 0; font-size: 16px; color: #0f172a;">🏷 พิมพ์สติกเกอร์บาร์โค้ดติดซองสินค้า</h3>
              <button id="btn-close-label-modal" class="btn-close">&times;</button>
            </div>
            <div class="modal-body" id="label-modal-content">
              <!-- Rendered dynamically -->
            </div>
            <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: 8px;">
              <button id="btn-cancel-label" class="btn btn-secondary">ยกเลิก</button>
              <button id="btn-do-print-label" class="btn btn-primary">🖨 พิมพ์สติกเกอร์ (Print)</button>
            </div>
          </div>
        </div>

        <!-- Checkout Success Modal -->
        <div id="checkout-success-modal" class="modal-backdrop" style="display: none;">
          <div class="modal-dialog" style="max-width: 440px; text-align: center;">
            <div class="modal-body" id="checkout-success-content" style="padding: 24px 16px;">
              <!-- Rendered dynamically -->
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  private renderResultsPlaceholder(msg: string): void {
    const container = this.container.querySelector('#results-container');
    if (container) {
      container.innerHTML = `<div style="text-align: center; color: #94a3b8; padding: 40px 0;">${escapeHTML(msg)}</div>`;
    }
  }

  private renderResults(): void {
    const container = this.container.querySelector('#results-container');
    const countEl = this.container.querySelector('#results-count');
    if (!container) return;

    if (countEl) countEl.textContent = this.searchResults.length.toLocaleString();

    if (this.searchResults.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 16px; color: #64748b;">
          <div style="font-size: 32px; margin-bottom: 8px;">🔍</div>
          <div style="font-weight: 600; font-size: 15px; color: #1e293b;">ไม่พบซีลที่ตรงตามเงื่อนไข</div>
          <div style="font-size: 13px; margin-top: 4px;">ลองขยายระยะความคลาดเคลื่อน (Tolerance Slider) หรือล้างตัวกรองวัสดุ</div>
        </div>
      `;
      return;
    }

    const html = this.searchResults.map((res, idx) => {
      const p = res.product;
      const shopStock = Number(p.stock_qty) || 0;
      const factoryStock = Number(p.factory_stock) || 0;
      const price = Number(p.sell_price) || 0;
      const cost = getProductPurchasePriceTHB(p);
      const { marginPercent } = calcProfitMetrics(price, cost);

      // Quality badge
      let qualityBadge = '';
      if (res.matchQuality === 'EXACT') {
        qualityBadge = '<span class="badge-pill badge-success">✓ ไซส์ตรงเป๊ะ 100%</span>';
      } else if (res.matchQuality === 'SUBSTITUTE_MATERIAL') {
        qualityBadge = '<span class="badge-pill badge-purple">✨ วัสดุทางเลือก</span>';
      } else if (res.matchQuality === 'SUBSTITUTE_PROFILE') {
        qualityBadge = '<span class="badge-pill badge-info">🔄 โปรไฟล์ทางเลือก</span>';
      } else {
        qualityBadge = `<span class="badge-pill badge-warning">⚡ ใกล้เคียง (${escapeHTML(res.deltaDescription)})</span>`;
      }

      // Stock badge
      let stockBadge = '';
      if (shopStock > 0) {
        stockBadge = `<span class="badge-pill badge-success" style="font-weight: 700;">หน้าร้าน: ${shopStock} ชิ้น</span>`;
      } else if (factoryStock > 0) {
        stockBadge = `<span class="badge-pill badge-warning">หน้าร้านหมด (โรงงาน: ${factoryStock} ชิ้น)</span>`;
      } else {
        stockBadge = '<span class="badge-pill badge-danger">หมดทุกคลัง (Out of Stock)</span>';
      }

      // Resolve dimensions with text fallback
      let idVal = p.inner_diameter;
      let odVal = p.outer_diameter;
      let wVal = p.width;

      if (idVal === null || idVal === undefined || odVal === null || odVal === undefined) {
        const parsed = SealSearchEngine.parseDimensionsFromText(`${p.sku} ${p.name}`);
        if (idVal === null || idVal === undefined) idVal = parsed.id;
        if (odVal === null || odVal === undefined) odVal = parsed.od;
        if (wVal === null || wVal === undefined) wVal = parsed.w;
      }

      const dims = [
        idVal !== null && idVal !== undefined ? `${idVal}` : '?',
        odVal !== null && odVal !== undefined ? `${odVal}` : '?',
        wVal !== null && wVal !== undefined ? `${wVal}` : '?'
      ].join(' x ');

      return `
        <div class="seal-result-card ${res.matchQuality.toLowerCase()}" data-idx="${idx}">
          <div class="result-top-line">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="seal-dimension-pill">${dims} ${escapeHTML(p.unit_dim || 'mm')}</span>
              ${qualityBadge}
              <span class="badge-pill badge-neutral">${escapeHTML(p.brand || 'SEALTHAI')}</span>
              <span class="badge-pill badge-neutral">${escapeHTML(p.material || 'NBR')}</span>
            </div>
            <div>${stockBadge}</div>
          </div>

          <div class="result-body-grid">
            <div style="flex: 1;">
              <div class="result-product-name" title="${escapeHTML(p.name)}">${escapeHTML(p.name)}</div>
              <div class="result-product-sku">SKU: <strong>${escapeHTML(p.sku)}</strong></div>
              ${res.substituteNote ? `<div class="substitute-note">💡 ${escapeHTML(res.substituteNote)}</div>` : ''}
            </div>

            <div class="result-price-box">
              <div class="result-price">฿${price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</div>
              <div class="result-margin">กำไร ~${marginPercent}% (Min ฿${cost.toFixed(1)})</div>
            </div>

            <div class="result-actions-box">
              <button class="btn btn-sm btn-outline btn-print-label" data-idx="${idx}" title="พิมพ์สติกเกอร์บาร์โค้ด">
                🏷 สติกเกอร์
              </button>
              <button class="btn btn-sm btn-primary btn-add-cart" data-idx="${idx}">
                + ใส่ตะกร้า
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;
  }

  private renderCart(): void {
    const container = this.container.querySelector('#cart-items-list');
    const badgeEl = this.container.querySelector('#cart-items-badge');
    const subtotalEl = this.container.querySelector('#cart-subtotal');
    const discountEl = this.container.querySelector('#cart-discount');
    const grandtotalEl = this.container.querySelector('#cart-grandtotal');
    const checkoutBtn = this.container.querySelector<HTMLButtonElement>('#btn-checkout');
    const quoteBtn = this.container.querySelector<HTMLButtonElement>('#btn-open-quote-modal');

    if (!container) return;

    const totalQty = this.cart.reduce((sum, item) => sum + item.qty, 0);
    if (badgeEl) badgeEl.textContent = `${totalQty} ชิ้น`;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; color: #94a3b8; padding: 30px 0; font-size: 13px;">
          ยังไม่มีสินค้าในตะกร้า<br/><span style="font-size: 11px;">กดปุ่ม "+ ใส่ตะกร้า" จากผลการค้นหา</span>
        </div>
      `;
      if (subtotalEl) subtotalEl.textContent = '฿0.00';
      if (discountEl) discountEl.textContent = '-฿0.00';
      if (grandtotalEl) grandtotalEl.textContent = '฿0.00';
      if (checkoutBtn) checkoutBtn.disabled = true;
      if (quoteBtn) quoteBtn.disabled = true;
      return;
    }

    let subtotal = 0;
    let totalDiscount = 0;

    const html = this.cart.map((item, idx) => {
      const lineSubtotal = item.qty * item.unit_price;
      const lineDiscount = item.qty * (item.discount_per_unit || 0);
      subtotal += lineSubtotal;
      totalDiscount += lineDiscount;

      const shopStock = Number(item.product.stock_qty) || 0;
      const stockWarn = item.qty > shopStock 
        ? `<div style="font-size: 10px; color: #ef4444; font-weight: 700;">⚠️ เกินสต็อกหน้าร้าน (มี ${shopStock} ชิ้น)</div>` 
        : '';

      return `
        <div class="cart-item-row" data-cart-idx="${idx}">
          <div style="flex: 1; min-width: 0;">
            <div class="cart-item-name" title="${escapeHTML(item.product.name)}">${escapeHTML(item.product.name)}</div>
            <div style="font-size: 11px; color: #64748b; font-family: monospace;">${escapeHTML(item.product.sku)}</div>
            ${stockWarn}
          </div>

          <div class="cart-qty-ctrl">
            <button class="btn-qty-minus" data-cart-idx="${idx}">-</button>
            <input type="number" class="input-cart-qty" data-cart-idx="${idx}" value="${item.qty}" min="1" />
            <button class="btn-qty-plus" data-cart-idx="${idx}">+</button>
          </div>

          <div style="text-align: right; min-width: 70px;">
            <div style="font-size: 13px; font-weight: 700; color: #0f172a;">
              ฿${(lineSubtotal - lineDiscount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </div>
            <button class="btn-remove-item" data-cart-idx="${idx}" title="ลบ">&times;</button>
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = html;

    const grandtotal = Math.max(0, subtotal - totalDiscount);
    if (subtotalEl) subtotalEl.textContent = `฿${subtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;
    if (discountEl) discountEl.textContent = `-฿${totalDiscount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;
    if (grandtotalEl) grandtotalEl.textContent = `฿${grandtotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;
    if (checkoutBtn) checkoutBtn.disabled = this.cart.length === 0;
    if (quoteBtn) quoteBtn.disabled = this.cart.length === 0;
  }

  private async handleCheckout(): Promise<void> {
    if (this.cart.length === 0) return;

    const customerNameInput = this.container.querySelector<HTMLInputElement>('#cart-customer-name');
    const customerPhoneInput = this.container.querySelector<HTMLInputElement>('#cart-customer-phone');
    const paymentMethodSelect = this.container.querySelector<HTMLSelectElement>('#cart-payment-method');
    const checkoutBtn = this.container.querySelector<HTMLButtonElement>('#btn-checkout');

    if (checkoutBtn) {
      checkoutBtn.disabled = true;
      checkoutBtn.textContent = '⏳ กำลังบันทึกการขายและตัดสต็อก...';
    }

    try {
      // Deep clone payload items so in-flight cart modifications don't mutate committed items
      const payload = {
        shop_id: this.currentShopId,
        customer_name: customerNameInput?.value || 'ลูกค้าหน้าร้าน',
        customer_phone: customerPhoneInput?.value || '',
        payment_method: (paymentMethodSelect?.value as 'CASH' | 'TRANSFER' | 'CREDIT_CARD') || 'CASH',
        items: this.cart.map(it => ({ ...it, product: { ...it.product } }))
      };

      const result = await CounterService.executeCheckout(payload);

      // Open Success Modal
      const modal = this.container.querySelector('#checkout-success-modal') as HTMLElement;
      const content = this.container.querySelector('#checkout-success-content');
      if (modal && content) {
        content.innerHTML = `
          <div style="font-size: 48px; color: #10b981; margin-bottom: 8px;">✓</div>
          <h3 style="margin: 0 0 8px 0; font-size: 18px; color: #0f172a;">การขายหน้าร้านสำเร็จ!</h3>
          <div style="font-size: 14px; color: #475569; margin-bottom: 16px;">
            สร้างบิลเลขที่ <strong>${escapeHTML(result.order_no)}</strong><br/>
            ยอดชำระ: <strong style="color: #047857; font-size: 16px;">฿${result.total_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</strong>
          </div>
          <div style="font-size: 12px; color: #64748b; background: #f1f5f9; padding: 8px; border-radius: 6px; margin-bottom: 16px;">
            ตัดยอดสต็อกหน้าร้าน (SHOP) และบันทึกลงสมุดบัญชีสต็อกคู่ (Double-Entry Ledger) เรียบร้อยแล้ว
          </div>
          <div style="display: flex; justify-content: center; gap: 8px;">
            <button id="btn-print-slip" class="btn btn-primary" style="padding: 8px 16px;">
              🖨 พิมพ์สลิปใบเสร็จ (80mm)
            </button>
            <button id="btn-finish-checkout" class="btn btn-secondary" style="padding: 8px 16px;">
              ปิดหน้าต่าง
            </button>
          </div>
        `;

        modal.style.display = 'flex';

        content.querySelector('#btn-print-slip')?.addEventListener('click', () => {
          CounterService.printThermalSlip(result, payload);
        });

        content.querySelector('#btn-finish-checkout')?.addEventListener('click', () => {
          modal.style.display = 'none';
        });
      }

      // Fast in-memory local stock update for purchased items (avoids 23k-row re-fetch)
      for (const item of payload.items) {
        const prod = this.allProducts.find(p => p.id === item.product.id);
        if (prod) {
          prod.stock_qty = Math.max(0, (Number(prod.stock_qty) || 0) - item.qty);
        }
      }

      // Clear Cart
      this.cart = [];
      this.renderCart();

      // Refresh search results view
      this.executeSearch();
    } catch (err: unknown) {
      console.error('[CounterView] Checkout failed:', err);
      const msg = formatErrorMessage(err);
      alert(`การชำระเงินขัดข้อง: ${msg}`);
    } finally {
      if (checkoutBtn) {
        checkoutBtn.disabled = this.cart.length === 0;
        checkoutBtn.textContent = '💳 ชำระเงิน & ออกใบเสร็จ (SO)';
      }
    }
  }

  private bindEvents(): void {
    // Dimension & Tolerance Inputs
    const tolSlider = this.container.querySelector<HTMLInputElement>('#search-tol');
    const tolVal = this.container.querySelector('#tol-val');
    tolSlider?.addEventListener('input', () => {
      if (tolVal) tolVal.textContent = parseFloat(tolSlider.value).toFixed(1);
    });

    // Enter key triggers search on dimension and query fields
    this.container.querySelectorAll('.dim-field, #search-query').forEach(el => {
      el.addEventListener('keydown', (e: Event) => {
        if ((e as KeyboardEvent).key === 'Enter') {
          this.executeSearch();
        }
      });
    });

    // Search button
    this.container.querySelector('#btn-submit-search')?.addEventListener('click', () => {
      this.executeSearch();
    });

    // Reset Filters button
    this.container.querySelector('#btn-reset-filters')?.addEventListener('click', () => {
      ['#search-id', '#search-od', '#search-w', '#search-query'].forEach(s => {
        const inp = this.container.querySelector<HTMLInputElement>(s);
        if (inp) inp.value = '';
      });
      ['#search-cat', '#search-type', '#search-mat'].forEach(s => {
        const sel = this.container.querySelector<HTMLSelectElement>(s);
        if (sel) sel.value = 'ALL';
      });
      const inStock = this.container.querySelector<HTMLInputElement>('#search-instock');
      if (inStock) inStock.checked = false;
      const sub = this.container.querySelector<HTMLInputElement>('#search-substitutes');
      if (sub) sub.checked = true;
      const tolInput = this.container.querySelector<HTMLInputElement>('#search-tol');
      const tolVal = this.container.querySelector('#tol-val');
      if (tolInput) tolInput.value = '0.5';
      if (tolVal) tolVal.textContent = '0.5';
      this.executeSearch();
    });

    // Add to Cart and Label Print delegation in search results
    const resultsContainer = this.container.querySelector('#results-container');
    resultsContainer?.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;

      const addBtn = target.closest('.btn-add-cart') as HTMLElement;
      if (addBtn) {
        const idx = parseInt(addBtn.dataset.idx || '-1', 10);
        if (idx >= 0 && this.searchResults[idx]) {
          const p = this.searchResults[idx].product;
          const existing = this.cart.find(it => it.product.id === p.id);
          if (existing) {
            existing.qty += 1;
            existing.total_price = existing.qty * (existing.unit_price - existing.discount_per_unit);
          } else {
            this.cart.push({
              product: p,
              qty: 1,
              unit_price: Number(p.sell_price) || 0,
              discount_per_unit: 0,
              total_price: Number(p.sell_price) || 0
            });
          }
          this.renderCart();
        }
        return;
      }

      const printBtn = target.closest('.btn-print-label') as HTMLElement;
      if (printBtn) {
        const idx = parseInt(printBtn.dataset.idx || '-1', 10);
        if (idx >= 0 && this.searchResults[idx]) {
          this.labelModal.open(this.searchResults[idx].product);
        }
      }
    });

    // Cart Quantity Controls delegation
    const cartContainer = this.container.querySelector('#cart-items-list');
    cartContainer?.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;

      const plusBtn = target.closest('.btn-qty-plus') as HTMLElement;
      if (plusBtn) {
        const idx = parseInt(plusBtn.dataset.cartIdx || '-1', 10);
        if (idx >= 0 && this.cart[idx]) {
          this.cart[idx].qty += 1;
          this.cart[idx].total_price = this.cart[idx].qty * (this.cart[idx].unit_price - this.cart[idx].discount_per_unit);
          this.renderCart();
        }
        return;
      }

      const minusBtn = target.closest('.btn-qty-minus') as HTMLElement;
      if (minusBtn) {
        const idx = parseInt(minusBtn.dataset.cartIdx || '-1', 10);
        if (idx >= 0 && this.cart[idx]) {
          if (this.cart[idx].qty > 1) {
            this.cart[idx].qty -= 1;
            this.cart[idx].total_price = this.cart[idx].qty * (this.cart[idx].unit_price - this.cart[idx].discount_per_unit);
          } else {
            this.cart.splice(idx, 1);
          }
          this.renderCart();
        }
        return;
      }

      const removeBtn = target.closest('.btn-remove-item') as HTMLElement;
      if (removeBtn) {
        const idx = parseInt(removeBtn.dataset.cartIdx || '-1', 10);
        if (idx >= 0 && this.cart[idx]) {
          this.cart.splice(idx, 1);
          this.renderCart();
        }
      }
    });

    cartContainer?.addEventListener('change', (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.classList.contains('input-cart-qty')) {
        const idx = parseInt(target.dataset.cartIdx || '-1', 10);
        if (idx >= 0 && this.cart[idx]) {
          const val = parseInt(target.value, 10);
          this.cart[idx].qty = isNaN(val) || val < 1 ? 1 : val;
          this.cart[idx].total_price = this.cart[idx].qty * (this.cart[idx].unit_price - this.cart[idx].discount_per_unit);
          this.renderCart();
        }
      }
    });

    // Clear cart button
    this.container.querySelector('#btn-clear-cart')?.addEventListener('click', () => {
      if (this.cart.length > 0 && confirm('ต้องการล้างสินค้าในตะกร้าทั้งหมดใช่หรือไม่?')) {
        this.cart = [];
        this.renderCart();
      }
    });

    // Quotation modal button
    this.container.querySelector('#btn-open-quote-modal')?.addEventListener('click', () => {
      this.quotationModal.open(this.cart);
    });

    // Checkout button
    this.container.querySelector('#btn-checkout')?.addEventListener('click', () => {
      this.handleCheckout();
    });
  }
}
