// ═══════════════════════════════════════════════════════════════
// SEALTHAI TAX FILING CENTER (Phase 1: ภ.พ.30 & ภ.ง.ด.3/53 + 50 ทวิ)
// ═══════════════════════════════════════════════════════════════

let _tfState = {
  month: '',
  tab: 'pp30',
  creditCarryForward: 0,
  outputVatRows: [],
  inputVatRows: [],
  whtRows: [],
  otherWhtRows: [],
  whtMetaMap: {}
};

function _tfGetCreditKey() {
  return `sealthai_tf_credit_${currentShop?.id || 'default'}_${_tfState.month || 'all'}`;
}

function _tfGetWhtMetaKey() {
  return `sealthai_tf_wht_meta_${currentShop?.id || 'default'}`;
}

function _tfLoadWhtMeta() {
  try {
    return JSON.parse(localStorage.getItem(_tfGetWhtMetaKey()) || '{}');
  } catch {
    return {};
  }
}

function _tfSaveWhtMeta(id, patch) {
  const all = _tfLoadWhtMeta();
  all[id] = { ...(all[id] || {}), ...patch };
  _tfState.whtMetaMap = all;
  try {
    localStorage.setItem(_tfGetWhtMetaKey(), JSON.stringify(all));
  } catch {}
}

function _tfCsvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

function _tfDownloadCSV(filename, headers, rows) {
  const csv = '\uFEFF' + [headers.map(_tfCsvCell).join(','), ...rows.map(r => r.map(_tfCsvCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

async function taxFiling() {
  const defaultMonth = (typeof today === 'function' ? today() : new Date().toISOString().slice(0, 10)).slice(0, 7);
  if (!_tfState.month) _tfState.month = defaultMonth;

  const topActions = document.getElementById('topbar-actions');
  if (topActions) {
    topActions.innerHTML = `
      <button class="btn btn-secondary btn-sm" onclick="exportTaxFilingPackageCSV()">📥 Export ชุดส่งบัญชี (CSV)</button>
      <button class="btn btn-primary btn-sm" onclick="printPP30Report()">🖨️ พิมพ์สรุป ภ.พ.30</button>
    `;
  }

  setContent(`
    <div id="tax-filing-root">
      <div class="filter-bar" style="flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px">
        <label style="font-size:12.5px;font-weight:700;color:var(--text2)">📅 เดือนภาษียื่นแบบ:</label>
        <input type="month" id="tf-month" value="${escapeHTML(_tfState.month)}" onchange="onTaxFilingMonthChange(this.value)" style="background:#fff;border:1px solid var(--border2);border-radius:6px;padding:5px 10px;font-size:13px">
        <button class="btn btn-secondary btn-sm" onclick="loadTaxFilingData()">🔄 คำนวณใหม่</button>
        <span style="font-size:11.5px;color:var(--text3);margin-left:auto">💡 ข้อมูลดึงจาก AR Invoice, AP Invoice, PO, ค่าใช้จ่าย และรายการหัก ณ ที่จ่ายในเดือนที่เลือก</span>
      </div>

      <div id="tf-stats" class="stat-grid mb-4" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"></div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
        <button type="button" class="btn btn-sm tf-tab-btn" data-tab="pp30" onclick="switchTaxFilingTab('pp30')">📊 สรุป ภ.พ.30</button>
        <button type="button" class="btn btn-sm tf-tab-btn" data-tab="output_vat" onclick="switchTaxFilingTab('output_vat')">📈 รายงานภาษีขาย</button>
        <button type="button" class="btn btn-sm tf-tab-btn" data-tab="input_vat" onclick="switchTaxFilingTab('input_vat')">📉 รายงานภาษีซื้อ</button>
        <button type="button" class="btn btn-sm tf-tab-btn" data-tab="wht" onclick="switchTaxFilingTab('wht')">🧾 ภ.ง.ด.3 / 53 &amp; 50 ทวิ</button>
      </div>

      <div id="tf-tab-content"><div class="loading"><div class="spinner"></div></div></div>
    </div>
  `);

  await loadTaxFilingData();
}
window.taxFiling = taxFiling;

function onTaxFilingMonthChange(val) {
  _tfState.month = val || (typeof today === 'function' ? today().slice(0, 7) : '');
  loadTaxFilingData();
}
window.onTaxFilingMonthChange = onTaxFilingMonthChange;

function switchTaxFilingTab(tab) {
  _tfState.tab = tab;
  renderTaxFilingView();
}
window.switchTaxFilingTab = switchTaxFilingTab;

async function loadTaxFilingData() {
  if (!sb || !currentShop?.id) return;
  const ym = _tfState.month || today().slice(0, 7);
  const [y, m] = ym.split('-').map(Number);
  const dateFrom = `${ym}-01`;
  const lastDay = new Date(y, m, 0).getDate();
  const dateTo = `${ym}-${String(lastDay).padStart(2, '0')}`;

  _tfState.creditCarryForward = Number(localStorage.getItem(_tfGetCreditKey()) || 0);
  _tfState.whtMetaMap = _tfLoadWhtMeta();

  const [arRes, ordRes, apRes, poRes, expRes, incRes, supRes, custRes] = await Promise.all([
    sb.from('ar_invoices').select('*').eq('shop_id', currentShop.id).neq('status', 'cancelled').gte('ar_date', dateFrom).lte('ar_date', dateTo).order('ar_date'),
    sb.from('orders').select('id,order_no,order_date,customer_id,customer_name,company_name,total_amount,vat_amount,vat_type,doc_status,shipping_status,note').eq('shop_id', currentShop.id).gte('order_date', dateFrom).lte('order_date', dateTo).order('order_date'),
    sb.from('ap_invoices').select('*').eq('shop_id', currentShop.id).neq('status', 'cancelled').gte('ap_date', dateFrom).lte('ap_date', dateTo).order('ap_date'),
    sb.from('purchase_orders').select('id,po_no,po_date,supplier_id,supplier_name,total_amount,vat_amount,vat_type,status,note').eq('shop_id', currentShop.id).neq('status', 'cancelled').neq('status', 'draft').gte('po_date', dateFrom).lte('po_date', dateTo).order('po_date'),
    sb.from('expenses').select('*').eq('shop_id', currentShop.id).gte('expense_date', dateFrom).lte('expense_date', dateTo).order('expense_date'),
    sb.from('other_income').select('*').eq('shop_id', currentShop.id).gte('income_date', dateFrom).lte('income_date', dateTo).order('income_date'),
    typeof ensureSuppliersLoaded === 'function' ? ensureSuppliersLoaded().then(() => allSuppliers) : Promise.resolve(allSuppliers || []),
    typeof ensureCustomersLoaded === 'function' ? ensureCustomersLoaded().then(() => _orderCustomerList) : Promise.resolve(_orderCustomerList || [])
  ]);

  const custById = {};
  const custByName = {};
  (custRes || _orderCustomerList || []).forEach(c => {
    if (c.id) custById[c.id] = c;
    const n = String(c.company_name || c.customer_name || '').trim().toLowerCase();
    if (n) custByName[n] = c;
  });

  const supById = {};
  const supByName = {};
  (supRes || allSuppliers || []).forEach(s => {
    if (s.id) supById[s.id] = s;
    const n = String(s.name || '').trim().toLowerCase();
    if (n) supByName[n] = s;
  });

  // 1. Output VAT (ภาษีขาย): AR Invoices first, plus Orders with VAT not already billed to AR
  const arList = arRes?.data || [];
  const billedOrderIds = new Set(arList.map(a => a.order_id).filter(Boolean));
  const outputVatRows = [];

  arList.forEach(ar => {
    const total = Number(ar.total_amount || 0);
    const vat = ar.vat_amount !== undefined && ar.vat_amount !== null && Number(ar.vat_amount) > 0
      ? Number(ar.vat_amount)
      : +(total - total / 1.07).toFixed(2);
    const base = +(total - vat).toFixed(2);
    const cObj = (ar.customer_id ? custById[ar.customer_id] : null) || custByName[String(ar.customer_name || '').trim().toLowerCase()];
    outputVatRows.push({
      id: ar.id,
      docType: 'AR',
      date: ar.ar_date || '-',
      docNo: ar.ar_no || '-',
      partyName: ar.customer_name || '-',
      taxId: ar.customer_tax_id || cObj?.tax_id || '',
      base,
      vat,
      total
    });
  });

  (ordRes?.data || []).forEach(o => {
    if (typeof isOrderCancelled === 'function' && isOrderCancelled(o)) return;
    if (billedOrderIds.has(o.id)) return;
    const vAmt = Number(o.vat_amount || 0);
    if (!(vAmt > 0) && !['included', 'excluded'].includes(o.vat_type)) return;
    const total = Number(o.total_amount || 0);
    const vat = vAmt > 0 ? vAmt : +(total - total / 1.07).toFixed(2);
    const base = +(total - vat).toFixed(2);
    const pName = o.company_name || o.customer_name || '-';
    const cObj = (o.customer_id ? custById[o.customer_id] : null) || custByName[String(pName).trim().toLowerCase()];
    outputVatRows.push({
      id: o.id,
      docType: 'SO',
      date: o.order_date || '-',
      docNo: o.order_no || '-',
      partyName: pName,
      taxId: cObj?.tax_id || '',
      base,
      vat,
      total
    });
  });

  // 2. Input VAT (ภาษีซื้อ): AP Invoices with VAT, POs with VAT not yet in AP, and Expenses with vat_amount > 0
  const apList = apRes?.data || [];
  const apPoIds = new Set(apList.map(a => a.po_id).filter(Boolean));
  const inputVatRows = [];

  apList.forEach(ap => {
    const total = Number(ap.total_amount || 0);
    const vat = ap.vat_amount !== undefined && ap.vat_amount !== null && Number(ap.vat_amount) > 0
      ? Number(ap.vat_amount)
      : +(total - total / 1.07).toFixed(2);
    if (!(vat > 0)) return;
    const base = +(total - vat).toFixed(2);
    const sObj = (ap.supplier_id ? supById[ap.supplier_id] : null) || supByName[String(ap.supplier_name || '').trim().toLowerCase()];
    inputVatRows.push({
      id: ap.id,
      docType: 'AP',
      date: ap.ap_date || '-',
      docNo: ap.ap_no || '-',
      taxInvNo: ap.supplier_invoice_no || ap.note || '',
      partyName: ap.supplier_name || '-',
      taxId: sObj?.tax_id || '',
      base,
      vat,
      total
    });
  });

  (poRes?.data || []).forEach(po => {
    if (apPoIds.has(po.id)) return;
    const vat = Number(po.vat_amount || 0);
    if (!(vat > 0)) return;
    const total = Number(po.total_amount || 0);
    const base = +(total - vat).toFixed(2);
    const sObj = (po.supplier_id ? supById[po.supplier_id] : null) || supByName[String(po.supplier_name || '').trim().toLowerCase()];
    inputVatRows.push({
      id: po.id,
      docType: 'PO',
      date: po.po_date || '-',
      docNo: po.po_no || '-',
      taxInvNo: typeof getPOSupplierRef === 'function' ? (getPOSupplierRef(po) || '') : '',
      partyName: po.supplier_name || '-',
      taxId: sObj?.tax_id || '',
      base,
      vat,
      total
    });
  });

  (expRes?.data || []).forEach(e => {
    const vat = Number(e.vat_amount || 0);
    if (!(vat > 0)) return;
    const base = Number(e.base_amount ?? e.amount ?? 0);
    const total = +(base + vat).toFixed(2);
    inputVatRows.push({
      id: e.id,
      docType: 'EXP',
      date: e.expense_date || '-',
      docNo: e.reference_no || e.doc_no || ('EXP-' + String(e.id).slice(0, 6)),
      taxInvNo: e.reference_no || '',
      partyName: e.payee_name || e.vendor_name || e.description || e.category || '-',
      taxId: e.payee_tax_id || '',
      base,
      vat,
      total
    });
  });

  // 3. Withholding Tax (ภ.ง.ด.3 / ภ.ง.ด.53)
  const whtRows = (expRes?.data || [])
    .filter(e => Number(e.withholding_tax || 0) > 0)
    .map(e => {
      const meta = _tfState.whtMetaMap[e.id] || {};
      const base = Number(e.base_amount ?? e.amount ?? 0);
      const wht = Number(e.withholding_tax || 0);
      const payee = meta.payeeName || e.payee_name || e.vendor_name || e.description || '-';
      const defaultForm = /บริษัท|จำกัด|ห้างหุ้นส่วน|บจก\.|หจก\./i.test(payee) ? 'pnd53' : 'pnd3';
      return {
        id: e.id,
        date: e.expense_date || '-',
        docNo: e.reference_no || ('WHT-' + String(e.id).slice(0, 6)),
        payeeName: payee,
        taxId: meta.taxId || e.payee_tax_id || '',
        formType: meta.formType || defaultForm,
        incomeType: meta.incomeType || e.category || 'ค่าบริการ / จ้างทำของ',
        ratePct: meta.ratePct || (base > 0 ? +((wht / base) * 100).toFixed(2) : 3),
        base,
        wht
      };
    });

  const otherWhtRows = (incRes?.data || []).filter(r => Number(r.withholding_tax || 0) > 0);

  _tfState.outputVatRows = outputVatRows;
  _tfState.inputVatRows = inputVatRows;
  _tfState.whtRows = whtRows;
  _tfState.otherWhtRows = otherWhtRows;

  renderTaxFilingView();
}
window.loadTaxFilingData = loadTaxFilingData;

function updateTaxFilingCredit(val) {
  _tfState.creditCarryForward = Math.max(0, Number(val || 0));
  try {
    localStorage.setItem(_tfGetCreditKey(), String(_tfState.creditCarryForward));
  } catch {}
  renderTaxFilingStats();
  if (_tfState.tab === 'pp30') {
    const netEl = document.getElementById('tf-pp30-net');
    const outVat = _tfState.outputVatRows.reduce((s, r) => s + r.vat, 0);
    const inVat = _tfState.inputVatRows.reduce((s, r) => s + r.vat, 0);
    const net = outVat - inVat - _tfState.creditCarryForward;
    if (netEl) {
      netEl.textContent = (net >= 0 ? 'ต้องชำระ ' : 'เครดิตยกไป/ขอคืน ') + fmtB(Math.abs(net));
      netEl.style.color = net >= 0 ? '#dc2626' : '#15803d';
    }
  }
}
window.updateTaxFilingCredit = updateTaxFilingCredit;

function renderTaxFilingStats() {
  const statsEl = document.getElementById('tf-stats');
  if (!statsEl) return;
  const outBase = _tfState.outputVatRows.reduce((s, r) => s + r.base, 0);
  const outVat = _tfState.outputVatRows.reduce((s, r) => s + r.vat, 0);
  const inBase = _tfState.inputVatRows.reduce((s, r) => s + r.base, 0);
  const inVat = _tfState.inputVatRows.reduce((s, r) => s + r.vat, 0);
  const netPP30 = outVat - inVat - _tfState.creditCarryForward;
  const pnd3Total = _tfState.whtRows.filter(r => r.formType === 'pnd3').reduce((s, r) => s + r.wht, 0);
  const pnd53Total = _tfState.whtRows.filter(r => r.formType === 'pnd53').reduce((s, r) => s + r.wht, 0);

  statsEl.innerHTML = `
    <div class="stat-card" style="border-left:4px solid #0284c7;cursor:pointer" onclick="switchTaxFilingTab('output_vat')">
      <div class="stat-label">📈 ภาษีขาย (Output VAT 7%)</div>
      <div class="stat-value text-blue">${fmtB(outVat)}</div>
      <div class="stat-sub">ฐานภาษี ${fmtB(outBase)} · ${_tfState.outputVatRows.length} รายการ</div>
    </div>
    <div class="stat-card" style="border-left:4px solid #16a34a;cursor:pointer" onclick="switchTaxFilingTab('input_vat')">
      <div class="stat-label">📉 ภาษีซื้อ (Input VAT 7%)</div>
      <div class="stat-value text-green">${fmtB(inVat)}</div>
      <div class="stat-sub">ฐานภาษี ${fmtB(inBase)} · ${_tfState.inputVatRows.length} รายการ</div>
    </div>
    <div class="stat-card" style="border-left:4px solid ${netPP30>=0?'#ef4444':'#10b981'};cursor:pointer" onclick="switchTaxFilingTab('pp30')">
      <div class="stat-label">🏛️ ภ.พ.30 สุทธิ (หลังหักเครดิตยกมา)</div>
      <div class="stat-value ${netPP30>=0?'text-red':'text-green'}">${fmtB(Math.abs(netPP30))}</div>
      <div class="stat-sub">${netPP30 >= 0 ? 'ยอดภาษีที่ต้องชำระเพิ่ม' : 'เครดิตภาษีซื้อยกไปเดือนถัดไป'}</div>
    </div>
    <div class="stat-card" style="border-left:4px solid #7c3aed;cursor:pointer" onclick="switchTaxFilingTab('wht')">
      <div class="stat-label">🧾 หัก ณ ที่จ่ายต้องนำส่ง (ภ.ง.ด.3 / 53)</div>
      <div class="stat-value" style="color:#7c3aed">${fmtB(pnd3Total + pnd53Total)}</div>
      <div class="stat-sub">ภ.ง.ด.3: ${fmtB(pnd3Total)} · ภ.ง.ด.53: ${fmtB(pnd53Total)}</div>
    </div>
  `;
}

function renderTaxFilingView() {
  document.querySelectorAll('.tf-tab-btn').forEach(btn => {
    const active = btn.dataset.tab === _tfState.tab;
    btn.style.background = active ? '#0284c7' : '#f1f5f9';
    btn.style.color = active ? '#fff' : '#334155';
    btn.style.borderColor = active ? '#0284c7' : '#cbd5e1';
    btn.style.fontWeight = '700';
  });

  renderTaxFilingStats();
  const wrap = document.getElementById('tf-tab-content');
  if (!wrap) return;

  const outBase = _tfState.outputVatRows.reduce((s, r) => s + r.base, 0);
  const outVat = _tfState.outputVatRows.reduce((s, r) => s + r.vat, 0);
  const inBase = _tfState.inputVatRows.reduce((s, r) => s + r.base, 0);
  const inVat = _tfState.inputVatRows.reduce((s, r) => s + r.vat, 0);
  const netPP30 = outVat - inVat - _tfState.creditCarryForward;

  if (_tfState.tab === 'pp30') {
    wrap.innerHTML = `
      <div class="card" style="padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div>
            <div class="card-title" style="margin:0">📊 แบบสรุปภาษีมูลค่าเพิ่ม (ภ.พ.30) · ประจำเดือน ${escapeHTML(_tfState.month)}</div>
            <div style="font-size:12px;color:var(--text3)">ใช้ตรวจสอบตัวเลขก่อนกรอกยื่น e-Filing กรมสรรพากร (ยื่นภายในวันที่ 15 ของเดือนถัดไป หรือวันที่ 23 สำหรับออนไลน์)</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn btn-secondary btn-sm" onclick="exportTaxFilingPackageCSV()">📥 Export CSV ชุดส่งบัญชี</button>
            <button class="btn btn-primary btn-sm" onclick="printPP30Report()">🖨️ พิมพ์สรุป ภ.พ.30</button>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th style="width:60px;text-align:center">ข้อ</th>
                <th>รายการตามแบบ ภ.พ.30</th>
                <th class="text-right" style="width:180px">ฐานภาษี / มูลค่า (฿)</th>
                <th class="text-right" style="width:180px">ภาษี 7% (฿)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align:center">1</td>
                <td><b>ยอดขายที่ต้องเสียภาษีมูลค่าเพิ่ม (7%)</b></td>
                <td class="text-right font-mono">${fmtB(outBase)}</td>
                <td class="text-right font-mono text-blue" style="font-weight:700">${fmtB(outVat)}</td>
              </tr>
              <tr>
                <td style="text-align:center">2</td>
                <td><b>ยอดซื้อที่มีสิทธิขอคืน / นำมาหักภาษีขาย</b></td>
                <td class="text-right font-mono">${fmtB(inBase)}</td>
                <td class="text-right font-mono text-green" style="font-weight:700">-${fmtB(inVat)}</td>
              </tr>
              <tr>
                <td style="text-align:center">3</td>
                <td><b>ภาษีที่ชำระเกินยกมาจากเดือนก่อน (เครดิตภาษีซื้อยกมา)</b></td>
                <td class="text-right font-mono text-muted">-</td>
                <td class="text-right">
                  <input type="number" min="0" step="0.01" value="${_tfState.creditCarryForward || ''}" placeholder="0.00" oninput="updateTaxFilingCredit(this.value)" style="width:140px;text-align:right;font-family:var(--mono);padding:4px 8px;border:1px solid var(--border2);border-radius:6px">
                </td>
              </tr>
              <tr style="background:#f8fafc;font-weight:800;font-size:14px">
                <td style="text-align:center">4</td>
                <td><b>ยอดภาษีมูลค่าเพิ่มสุทธิประจำเดือน</b></td>
                <td class="text-right"></td>
                <td class="text-right font-mono" id="tf-pp30-net" style="color:${netPP30 >= 0 ? '#dc2626' : '#15803d'}">
                  ${netPP30 >= 0 ? 'ต้องชำระ ' : 'เครดิตยกไป/ขอคืน '}${fmtB(Math.abs(netPP30))}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
    return;
  }

  if (_tfState.tab === 'output_vat') {
    wrap.innerHTML = `
      <div class="card" style="padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div class="card-title" style="margin:0">📈 รายงานภาษีขาย (Output VAT) · ${escapeHTML(_tfState.month)}</div>
          <button class="btn btn-secondary btn-sm" onclick="exportOutputVatCSV()">📥 Export CSV ภาษีขาย</button>
        </div>
        ${_tfState.outputVatRows.length ? `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>วันที่</th><th>เลขที่เอกสาร</th><th>ชื่อผู้ซื้อ / ลูกค้า</th><th>Tax ID 13 หลัก</th>
                  <th class="text-right">มูลค่าก่อน VAT</th><th class="text-right">VAT 7%</th><th class="text-right">รวมทั้งสิ้น</th>
                </tr>
              </thead>
              <tbody>
                ${_tfState.outputVatRows.map((r, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${escapeHTML(r.date)}</td>
                    <td class="font-mono"><span class="badge badge-blue" style="font-size:10px">${r.docType}</span> ${escapeHTML(r.docNo)}</td>
                    <td>${escapeHTML(r.partyName)}</td>
                    <td class="font-mono">${r.taxId ? escapeHTML(r.taxId) : '<span style="color:#d97706;font-size:11px">-</span>'}</td>
                    <td class="text-right font-mono">${fmtB(r.base)}</td>
                    <td class="text-right font-mono text-blue" style="font-weight:700">${fmtB(r.vat)}</td>
                    <td class="text-right font-mono">${fmtB(r.total)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="empty"><div class="empty-icon">📈</div><div class="empty-text">ไม่มีรายการภาษีขายในเดือนนี้</div></div>'}
      </div>
    `;
    return;
  }

  if (_tfState.tab === 'input_vat') {
    wrap.innerHTML = `
      <div class="card" style="padding:16px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          <div class="card-title" style="margin:0">📉 รายงานภาษีซื้อ (Input VAT) · ${escapeHTML(_tfState.month)}</div>
          <button class="btn btn-secondary btn-sm" onclick="exportInputVatCSV()">📥 Export CSV ภาษีซื้อ</button>
        </div>
        ${_tfState.inputVatRows.length ? `
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>วันที่</th><th>เลขที่เอกสาร / ใบกำกับภาษี</th><th>ผู้ขาย (Supplier)</th><th>Tax ID 13 หลัก</th>
                  <th class="text-right">มูลค่าก่อน VAT</th><th class="text-right">VAT 7%</th><th class="text-right">รวมทั้งสิ้น</th>
                </tr>
              </thead>
              <tbody>
                ${_tfState.inputVatRows.map((r, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${escapeHTML(r.date)}</td>
                    <td class="font-mono"><span class="badge badge-gray" style="font-size:10px">${r.docType}</span> ${escapeHTML(r.docNo)}${r.taxInvNo ? `<div style="font-size:10.5px;color:var(--text3)">ใบกำกับ: ${escapeHTML(r.taxInvNo)}</div>` : ''}</td>
                    <td>${escapeHTML(r.partyName)}</td>
                    <td class="font-mono">${r.taxId ? escapeHTML(r.taxId) : '<span style="color:#dc2626;font-size:11px">⚠️ ยังไม่มี Tax ID</span>'}</td>
                    <td class="text-right font-mono">${fmtB(r.base)}</td>
                    <td class="text-right font-mono text-green" style="font-weight:700">${fmtB(r.vat)}</td>
                    <td class="text-right font-mono">${fmtB(r.total)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="empty"><div class="empty-icon">📉</div><div class="empty-text">ไม่มีรายการภาษีซื้อในเดือนนี้</div></div>'}
      </div>
    `;
    return;
  }

  // WHT Tab (ภ.ง.ด.3 / ภ.ง.ด.53 & 50 ทวิ)
  wrap.innerHTML = `
    <div class="card" style="padding:16px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
        <div>
          <div class="card-title" style="margin:0">🧾 ภาษีหัก ณ ที่จ่าย (ภ.ง.ด.3 / ภ.ง.ด.53 &amp; 50 ทวิ) · ${escapeHTML(_tfState.month)}</div>
          <div style="font-size:12px;color:var(--text3)">ยื่นภายในวันที่ 7 ของเดือนถัดไป (หรือวันที่ 15 สำหรับ e-Filing) · แก้ไขประเภทแบบและ Tax ID ผู้ถูกหักได้ทันที</div>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="exportWhtCSV()">📥 Export CSV ภ.ง.ด.3 / 53</button>
      </div>
      ${_tfState.whtRows.length ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>วันที่จ่าย</th><th>แบบยื่น</th><th>ผู้ถูกหักภาษี</th><th>Tax ID 13 หลัก</th><th>ประเภทเงินได้</th>
                <th class="text-right">ฐานเงินได้</th><th class="text-right">ภาษีหักไว้</th><th style="text-align:center">50 ทวิ</th>
              </tr>
            </thead>
            <tbody>
              ${_tfState.whtRows.map((r, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${escapeHTML(r.date)}</td>
                  <td>
                    <select onchange="updateWhtRowMeta('${r.id}','formType',this.value)" style="font-size:11.5px;padding:3px 6px;border-radius:5px;border:1px solid var(--border2);font-weight:700;color:${r.formType==='pnd3'?'#0369a1':'#6d28d9'}">
                      <option value="pnd3" ${r.formType==='pnd3'?'selected':''}>ภ.ง.ด.3 (บุคคล)</option>
                      <option value="pnd53" ${r.formType==='pnd53'?'selected':''}>ภ.ง.ด.53 (นิติบุคคล)</option>
                    </select>
                  </td>
                  <td>${escapeHTML(r.payeeName)}</td>
                  <td>
                    <input type="text" value="${escapeHTML(r.taxId)}" placeholder="เลข 13 หลัก" onchange="updateWhtRowMeta('${r.id}','taxId',this.value)" style="width:125px;font-family:var(--mono);font-size:11.5px;padding:3px 6px;border:1px solid var(--border2);border-radius:5px">
                  </td>
                  <td style="font-size:12px">${escapeHTML(r.incomeType)} (${r.ratePct}%)</td>
                  <td class="text-right font-mono">${fmtB(r.base)}</td>
                  <td class="text-right font-mono" style="color:#7c3aed;font-weight:700">${fmtB(r.wht)}</td>
                  <td style="text-align:center">
                    <button type="button" class="btn btn-secondary btn-sm" onclick="print50Tawi('${r.id}')">🖨️ 50 ทวิ</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : '<div class="empty"><div class="empty-icon">🧾</div><div class="empty-text">ไม่มีรายการหัก ณ ที่จ่ายในเดือนนี้ (บันทึกได้ที่เมนู ค่าใช้จ่าย → ช่อง ภาษีหัก ณ ที่จ่าย)</div></div>'}
    </div>
  `;
}

function updateWhtRowMeta(id, field, val) {
  _tfSaveWhtMeta(id, { [field]: String(val || '').trim() });
  const row = _tfState.whtRows.find(r => r.id === id);
  if (row) row[field] = String(val || '').trim();
  if (field === 'formType') renderTaxFilingStats();
}
window.updateWhtRowMeta = updateWhtRowMeta;

function exportOutputVatCSV() {
  _tfDownloadCSV(
    `Output_VAT_${_tfState.month}.csv`,
    ['ลำดับ', 'วันที่', 'ประเภท', 'เลขที่เอกสาร', 'ชื่อผู้ซื้อ', 'Tax ID', 'มูลค่าก่อน VAT', 'VAT 7%', 'รวมทั้งสิ้น'],
    _tfState.outputVatRows.map((r, i) => [i + 1, r.date, r.docType, r.docNo, r.partyName, r.taxId, r.base.toFixed(2), r.vat.toFixed(2), r.total.toFixed(2)])
  );
}
window.exportOutputVatCSV = exportOutputVatCSV;

function exportInputVatCSV() {
  _tfDownloadCSV(
    `Input_VAT_${_tfState.month}.csv`,
    ['ลำดับ', 'วันที่', 'ประเภท', 'เลขที่เอกสาร', 'เลขที่ใบกำกับภาษี', 'ผู้ขาย', 'Tax ID', 'มูลค่าก่อน VAT', 'VAT 7%', 'รวมทั้งสิ้น'],
    _tfState.inputVatRows.map((r, i) => [i + 1, r.date, r.docType, r.docNo, r.taxInvNo, r.partyName, r.taxId, r.base.toFixed(2), r.vat.toFixed(2), r.total.toFixed(2)])
  );
}
window.exportInputVatCSV = exportInputVatCSV;

function exportWhtCSV() {
  _tfDownloadCSV(
    `WHT_PND3_PND53_${_tfState.month}.csv`,
    ['ลำดับ', 'วันที่จ่าย', 'แบบยื่น', 'ผู้ถูกหัก', 'Tax ID', 'ประเภทเงินได้', 'อัตรา%', 'ฐานเงินได้', 'ภาษีหัก ณ ที่จ่าย'],
    _tfState.whtRows.map((r, i) => [i + 1, r.date, r.formType === 'pnd3' ? 'ภ.ง.ด.3' : 'ภ.ง.ด.53', r.payeeName, r.taxId, r.incomeType, r.ratePct, r.base.toFixed(2), r.wht.toFixed(2)])
  );
}
window.exportWhtCSV = exportWhtCSV;

function exportTaxFilingPackageCSV() {
  const outBase = _tfState.outputVatRows.reduce((s, r) => s + r.base, 0);
  const outVat = _tfState.outputVatRows.reduce((s, r) => s + r.vat, 0);
  const inBase = _tfState.inputVatRows.reduce((s, r) => s + r.base, 0);
  const inVat = _tfState.inputVatRows.reduce((s, r) => s + r.vat, 0);
  const net = outVat - inVat - _tfState.creditCarryForward;
  const rows = [
    ['สรุป ภ.พ.30', _tfState.month, 'ภาษีขาย (Output VAT)', '', '', '', outBase.toFixed(2), outVat.toFixed(2)],
    ['สรุป ภ.พ.30', _tfState.month, 'ภาษีซื้อ (Input VAT)', '', '', '', inBase.toFixed(2), inVat.toFixed(2)],
    ['สรุป ภ.พ.30', _tfState.month, 'เครดิตภาษีซื้อยกมา', '', '', '', '', _tfState.creditCarryForward.toFixed(2)],
    ['สรุป ภ.พ.30', _tfState.month, net >= 0 ? 'ยอดต้องชำระเพิ่ม' : 'เครดิตยกไป', '', '', '', '', Math.abs(net).toFixed(2)],
    ..._tfState.outputVatRows.map(r => ['ภาษีขาย', r.date, r.docNo, r.partyName, r.taxId, '', r.base.toFixed(2), r.vat.toFixed(2)]),
    ..._tfState.inputVatRows.map(r => ['ภาษีซื้อ', r.date, r.docNo, r.partyName, r.taxId, r.taxInvNo, r.base.toFixed(2), r.vat.toFixed(2)]),
    ..._tfState.whtRows.map(r => [r.formType === 'pnd3' ? 'ภ.ง.ด.3' : 'ภ.ง.ด.53', r.date, r.docNo, r.payeeName, r.taxId, r.incomeType, r.base.toFixed(2), r.wht.toFixed(2)])
  ];
  _tfDownloadCSV(`Tax_Package_${_tfState.month}.csv`, ['หมวด', 'วันที่', 'เลขที่เอกสาร', 'คู่ค้า', 'Tax ID', 'รายละเอียด', 'ฐานภาษี', 'ยอดภาษี'], rows);
  toast('Export ชุดข้อมูลยื่นภาษีเรียบร้อย ✓', 'success');
}
window.exportTaxFilingPackageCSV = exportTaxFilingPackageCSV;

function printPP30Report() {
  const outBase = _tfState.outputVatRows.reduce((s, r) => s + r.base, 0);
  const outVat = _tfState.outputVatRows.reduce((s, r) => s + r.vat, 0);
  const inBase = _tfState.inputVatRows.reduce((s, r) => s + r.base, 0);
  const inVat = _tfState.inputVatRows.reduce((s, r) => s + r.vat, 0);
  const net = outVat - inVat - _tfState.creditCarryForward;
  const shopName = escapeHTML((currentShop?.name || 'SEALTHAI').toUpperCase());
  const w = window.open('', '_blank', 'width=900,height=1000,scrollbars=yes');
  if (!w) { toast('กรุณาอนุญาต Pop-up', 'error'); return; }
  w.document.write(`<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8"><title>สรุป ภ.พ.30 · ${escapeHTML(_tfState.month)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>body{font-family:Sarabun,sans-serif;padding:16mm;font-size:13px;color:#111}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{border:1px solid #cbd5e1;padding:7px 9px}th{background:#1e3a5f;color:#fff}.r{text-align:right;font-family:monospace}</style></head><body>
  <h2 style="margin:0">${shopName} — สรุปรายงานภาษีมูลค่าเพิ่ม (ภ.พ.30)</h2>
  <div style="color:#475569;margin-top:4px">ประจำเดือนภาษี: <b>${escapeHTML(_tfState.month)}</b></div>
  <table><thead><tr><th>รายการ</th><th class="r">ฐานภาษี (฿)</th><th class="r">ภาษี 7% (฿)</th></tr></thead><tbody>
    <tr><td>1. ภาษีขาย (Output VAT) · ${_tfState.outputVatRows.length} รายการ</td><td class="r">${fmtB(outBase)}</td><td class="r">${fmtB(outVat)}</td></tr>
    <tr><td>2. ภาษีซื้อ (Input VAT) · ${_tfState.inputVatRows.length} รายการ</td><td class="r">${fmtB(inBase)}</td><td class="r">-${fmtB(inVat)}</td></tr>
    <tr><td>3. เครดิตภาษีซื้อยกมาจากเดือนก่อน</td><td class="r">-</td><td class="r">-${fmtB(_tfState.creditCarryForward)}</td></tr>
    <tr style="background:#f8fafc;font-weight:700;font-size:14px"><td>4. ${net >= 0 ? 'ยอดภาษีต้องชำระเพิ่ม' : 'เครดิตภาษีซื้อยกไปเดือนถัดไป'}</td><td class="r"></td><td class="r">${fmtB(Math.abs(net))}</td></tr>
  </tbody></table>
  <script>window.onload=function(){window.print();};<\/script></body></html>`);
  w.document.close();
}
window.printPP30Report = printPP30Report;

function print50Tawi(rowId) {
  const r = _tfState.whtRows.find(x => x.id === rowId);
  if (!r) return;
  const shop = currentShop || {};
  const shopName = escapeHTML(shop.name || 'SEALTHAI');
  const w = window.open('', '_blank', 'width=900,height=1000,scrollbars=yes');
  if (!w) { toast('กรุณาอนุญาต Pop-up', 'error'); return; }
  w.document.write(`<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8"><title>หนังสือรับรอง 50 ทวิ · ${escapeHTML(r.payeeName)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700&display=swap" rel="stylesheet">
  <style>body{font-family:Sarabun,sans-serif;padding:14mm;font-size:13px;color:#111}.box{border:1.5px solid #1e3a5f;border-radius:6px;padding:12px;margin-bottom:10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:7px 9px}th{background:#f1f5f9}.r{text-align:right;font-family:monospace}</style></head><body>
  <div style="text-align:center;margin-bottom:12px"><h2 style="margin:0">หนังสือรับรองการหักภาษี ณ ที่จ่าย (50 ทวิ)</h2><div style="font-size:12px;color:#475569">ตามมาตรา 50 ทวิ แห่งประมวลรัษฎากร · แบบยื่น ${r.formType === 'pnd3' ? 'ภ.ง.ด.3 (บุคคลธรรมดา)' : 'ภ.ง.ด.53 (นิติบุคคล)'}</div></div>
  <div class="box"><b>ผู้มีหน้าที่หักภาษี ณ ที่จ่าย:</b> ${shopName}<br><span style="font-size:12px;color:#475569">${typeof getShopAddress === 'function' ? escapeHTML(getShopAddress(shop)).replace(/\n/g, ' ') : ''}</span></div>
  <div class="box"><b>ผู้ถูกหักภาษี ณ ที่จ่าย:</b> ${escapeHTML(r.payeeName)}<br><b>เลขประจำตัวผู้เสียภาษี (13 หลัก):</b> ${escapeHTML(r.taxId || '-')}</div>
  <table><thead><tr><th>ประเภทเงินได้พึงประเมินที่จ่าย</th><th>วัน เดือน ปี ที่จ่าย</th><th class="r">จำนวนเงินที่จ่าย</th><th class="r">ภาษีที่หักนำส่ง</th></tr></thead>
  <tbody><tr><td>${escapeHTML(r.incomeType)} (${r.ratePct}%)</td><td>${escapeHTML(r.date)}</td><td class="r">${fmtB(r.base)}</td><td class="r"><b>${fmtB(r.wht)}</b></td></tr></tbody></table>
  <div style="margin-top:36px;text-align:right"><div style="display:inline-block;width:220px;text-align:center"><div style="border-top:1px solid #334155;padding-top:6px">ลงชื่อผู้จ่ายเงิน / ผู้มีอำนาจลงนาม<br>วันที่ ${escapeHTML(r.date)}</div></div></div>
  <script>window.onload=function(){window.print();};<\/script></body></html>`);
  w.document.close();
}
window.print50Tawi = print50Tawi;
