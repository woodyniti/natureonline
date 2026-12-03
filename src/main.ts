import { APP_CONFIG } from './config/constants';
import { ProductService } from './services/productService';
import { InventoryView } from './modules/inventory/InventoryView';
import { ROPView } from './modules/purchasing/ROPView';
import { CounterView } from './modules/counter/CounterView';
import { fmt, fmtB, escapeHTML } from './utils/formatters';
import { getProductPurchasePriceTHB, calcProfitMetrics } from './utils/pricing';

export async function bootstrapApp(containerId = 'app') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const defaultShopId = '90c6e123-c6ed-4499-88d9-28edb3768d72';

  container.innerHTML = `
    <div class="app-shell">
      <!-- Header -->
      <header class="app-header">
        <div class="app-brand">
          <div class="app-brand-logo">ST</div>
          <div style="min-width:0;">
            <h1 class="app-brand-title">SEALTHAI ERP &amp; Enterprise Dashboard</h1>
            <p class="app-brand-sub">Vite + TypeScript Core • Double-Entry Inventory Ledger • ROP Engine</p>
          </div>
        </div>
        <div class="app-header-actions">
          <a href="index.html" class="app-switch-btn" title="สลับไปใช้งานระบบเดิม v4.17">
            <span>🔙 สลับไปหน้าจอเดิม v4.17</span>
          </a>
          <span style="background:#ecfdf5; color:#047857; padding:4px 10px; border-radius:9999px; font-weight:600; font-size:12px; white-space:nowrap;">
            ● Supabase Live
          </span>
          <span style="background:#eff6ff; color:#1d4ed8; padding:4px 10px; border-radius:9999px; font-weight:600; font-size:12px; white-space:nowrap;">
            v${APP_CONFIG.VERSION}
          </span>
        </div>
      </header>

      <!-- Navigation Tabs -->
      <nav class="app-nav">
        <button id="tab-btn-counter" class="tab-btn active-tab">
          🎯 ค้นหาซีล &amp; ขายหน้าร้าน (Counter POS)
        </button>
        <button id="tab-btn-inv" class="tab-btn">
          📦 คลังสินค้า &amp; สต็อกคู่ (Inventory &amp; Ledger)
        </button>
        <button id="tab-btn-rop" class="tab-btn">
          🛒 วางแผนสั่งซื้ออัตโนมัติ (Auto PO &amp; ROP)
        </button>
        <button id="tab-btn-cat" class="tab-btn">
          🔍 แคตตาล็อก &amp; ต้นทุนจริง (Min Cost)
        </button>
      </nav>

      <!-- Main Content Views -->
      <div id="tab-content-counter" class="tab-content" style="display:block;"></div>
      <div id="tab-content-inv" class="tab-content" style="display:none;"></div>
      <div id="tab-content-rop" class="tab-content" style="display:none;"></div>
      <div id="tab-content-cat" class="tab-content" style="display:none;">
        <section style="background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:20px;">
          <h2 style="font-size:18px; margin:0 0 16px 0; color:#1e293b;">ตัวอย่างแคตตาล็อกสินค้า &amp; ต้นทุนจริง (Live Verification)</h2>
          <div id="catalog-preview" style="color:#64748b;">กำลังโหลดข้อมูลจากฐานข้อมูล...</div>
        </section>
      </div>
    </div>
  `;

  // Instantiate Subviews
  const counterContainer = document.getElementById('tab-content-counter');
  const invContainer = document.getElementById('tab-content-inv');
  const ropContainer = document.getElementById('tab-content-rop');

  let invLoaded = false;
  let ropLoaded = false;
  let invView: InventoryView | null = null;
  let ropView: ROPView | null = null;

  if (counterContainer) {
    const counterView = new CounterView(counterContainer, defaultShopId);
    counterView.init().catch(err => console.error('[Main] Counter init error:', err));
  }

  // Bind Tab Switching
  const btnCounter = document.getElementById('tab-btn-counter');
  const btnInv = document.getElementById('tab-btn-inv');
  const btnRop = document.getElementById('tab-btn-rop');
  const btnCat = document.getElementById('tab-btn-cat');
  const contentCounter = document.getElementById('tab-content-counter');
  const contentInv = document.getElementById('tab-content-inv');
  const contentRop = document.getElementById('tab-content-rop');
  const contentCat = document.getElementById('tab-content-cat');

  const setTab = (activeBtn: HTMLElement | null, activeContent: HTMLElement | null) => {
    [btnCounter, btnInv, btnRop, btnCat].forEach(b => {
      if (b) b.classList.remove('active-tab');
    });
    [contentCounter, contentInv, contentRop, contentCat].forEach(c => {
      if (c) c.style.display = 'none';
    });

    if (activeBtn) activeBtn.classList.add('active-tab');
    if (activeContent) {
      activeContent.style.display = 'block';
    }
  };

  btnCounter?.addEventListener('click', () => setTab(btnCounter, contentCounter));
  
  btnInv?.addEventListener('click', () => {
    setTab(btnInv, contentInv);
    if (!invLoaded && invContainer) {
      invLoaded = true;
      invView = new InventoryView(invContainer, defaultShopId);
      invView.render();
    }
  });

  btnRop?.addEventListener('click', () => {
    setTab(btnRop, contentRop);
    if (!ropLoaded && ropContainer) {
      ropLoaded = true;
      ropView = new ROPView(ropContainer, defaultShopId);
      ropView.render();
    }
  });
  btnCat?.addEventListener('click', () => {
    setTab(btnCat, contentCat);
    loadCatalogPreview();
  });

  async function loadCatalogPreview() {
    try {
      const { products, count } = await ProductService.getProducts({ shopId: defaultShopId, limit: 10 });
      const previewEl = document.getElementById('catalog-preview');
      if (previewEl) {
        if (products.length === 0) {
          previewEl.innerHTML = '<p>ไม่พบรายการสินค้า</p>';
        } else {
          previewEl.innerHTML = `
            <p style="margin:0 0 12px 0; font-size:13px; color:#64748b;">พบสินค้าทั้งหมด ${fmt(count)} รายการ (แสดงตัวอย่าง 10 รายการแรก):</p>
            <table style="width:100%; border-collapse:collapse; font-size:13px;">
              <thead>
                <tr style="background:#f8fafc; border-bottom:2px solid #e2e8f0; text-align:left;">
                  <th style="padding:10px;">SKU</th>
                  <th style="padding:10px;">ชื่อสินค้า</th>
                  <th style="padding:10px; text-align:right;">หน้าร้าน</th>
                  <th style="padding:10px; text-align:right;">โรงงาน</th>
                  <th style="padding:10px; text-align:right;">ราคาขาย</th>
                  <th style="padding:10px; text-align:right;">ต้นทุน (ราคา Min)</th>
                  <th style="padding:10px; text-align:right;">กำไร</th>
                </tr>
              </thead>
              <tbody>
                ${products.map(p => {
                  const cost = getProductPurchasePriceTHB(p);
                  const { profit, marginPercent } = calcProfitMetrics(p.sell_price, cost);
                  return `
                    <tr style="border-bottom:1px solid #f1f5f9;">
                      <td style="padding:10px; font-weight:600; font-family:monospace;">${escapeHTML(p.sku)}</td>
                      <td style="padding:10px;">${escapeHTML(p.name)}</td>
                      <td style="padding:10px; text-align:right; font-weight:600;">${fmt(p.stock_qty)}</td>
                      <td style="padding:10px; text-align:right; color:#d97706;">${fmt(p.factory_stock)}</td>
                      <td style="padding:10px; text-align:right; color:#059669; font-weight:600;">${fmtB(p.sell_price)}</td>
                      <td style="padding:10px; text-align:right; color:#7c3aed;">${fmtB(cost)}</td>
                      <td style="padding:10px; text-align:right; color:${profit >= 0 ? '#059669' : '#dc2626'};">
                        ${fmtB(profit)} <span style="font-size:11px; color:#64748b;">(${marginPercent}%)</span>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          `;
        }
      }
    } catch (err: unknown) {
      const previewEl = document.getElementById('catalog-preview');
      if (previewEl) {
        previewEl.innerHTML = `<p style="color:#dc2626;">เกิดข้อผิดพลาดในการโหลด: ${escapeHTML(err instanceof Error ? err.message : String(err))}</p>`;
      }
    }
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    bootstrapApp();
  });
}
