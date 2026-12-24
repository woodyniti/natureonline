// BOM metadata is stored on the kit product so it travels with the product record.
// Purchased boxes are unpacked into component stock with an audited movement.
// A saleable complete box can also be assembled virtually from on-hand parts;
// that virtual quantity is never posted again as physical inventory.
function encodeProductBom(bom) {
  const bytes = new TextEncoder().encode(JSON.stringify(bom));
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return '[[BOM64:' + btoa(bin) + ']]';
}

function getProductBom(product) {
  const note = String(product?.application_note || '');
  const match = note.match(/\[\[BOM64:([A-Za-z0-9+/=]+)\]\]/);
  if (!match) return null;
  try {
    const bytes = Uint8Array.from(atob(match[1]), char => char.charCodeAt(0));
    const bom = JSON.parse(new TextDecoder().decode(bytes));
    if (bom.version !== 1 || !Array.isArray(bom.components)) return null;
    return bom;
  } catch (error) {
    console.warn('Invalid product BOM', product?.sku, error);
    return null;
  }
}

function getBomVirtualBoxCount(product, products) {
  const bom = getProductBom(product);
  if (!bom?.components?.length) return 0;
  const bySku = new Map((products || []).map(p => [String(p.sku || '').trim(), p]));
  let boxes = Infinity;
  for (const component of bom.components) {
    const perBox = Number(component.qty || 0);
    const part = bySku.get(String(component.sku || '').trim());
    if (!part || !Number.isInteger(perBox) || perBox <= 0) return 0;
    boxes = Math.min(boxes, Math.floor(Math.max(0, Number(part.stock_qty || 0)) / perBox));
  }
  return Number.isFinite(boxes) ? Math.max(0, boxes) : 0;
}

// Mirrors the database unpack allocation: weighted by BOM reference cost,
// falling back to piece counts, with the final line absorbing rounding.
function calculateBomComponentCosts(bom, boxQty, boxUnitCost) {
  const components = bom?.components || [];
  const boxes = Number(boxQty);
  const cost = Number(boxUnitCost);
  if (!Number.isInteger(boxes) || boxes <= 0 || !Number.isFinite(cost) || cost < 0 || !components.length) return [];
  if (components.some(c => !Number.isInteger(Number(c.qty)) || Number(c.qty) <= 0)) return [];
  const byCost = components.every(c => Number(c.allocated_unit_cost) > 0);
  const weights = components.map(c => Number(c.qty) * (byCost ? Number(c.allocated_unit_cost) : 1));
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  if (!(totalWeight > 0)) return [];
  const totalCost = boxes * cost;
  let remaining = totalCost;
  return components.map((component, index) => {
    const qty = boxes * Number(component.qty);
    const unitCost = Math.round((index === components.length - 1 ? remaining / qty
      : totalCost * weights[index] / totalWeight / qty) * 10000) / 10000;
    remaining -= unitCost * qty;
    return {sku:component.sku,name:component.name,qty,unitCost,total:unitCost * qty};
  });
}

async function unpackExistingBomReceipts(kitId = null) {
  if (!sb || !currentShop?.id) return;
  const {data:kits,error:kitError} = await sb.from('products')
    .select('id,sku,name,stock_qty,application_note').eq('shop_id',currentShop.id)
    .or('sku.like.ST-ORS-W-KIT-%,application_note.ilike.*BOM64*');
  if (kitError) { toast('โหลดชุด BOM ไม่สำเร็จ: '+kitError.message,'error'); return; }
  const targets = (kits||[]).filter(p => getProductBom(p) && (!kitId || p.id===kitId) && Number(p.stock_qty)>0);
  if (!targets.length) { toast('ไม่มีกล่อง BOM ที่ต้องแปลงเป็นรายตัว','info'); return; }
  const ids = targets.map(p => p.id);
  const [{data:moves,error:moveError},{data:audits,error:auditError}] = await Promise.all([
    sb.from('stock_movements').select('id,product_id,qty,note,move_date')
      .eq('shop_id',currentShop.id).eq('move_type','in').in('product_id',ids).like('note','GR|%').order('move_date',{ascending:false}).limit(500),
    sb.from('bom_unpack_audit').select('source_movement_id').eq('shop_id',currentShop.id).limit(1000)
  ]);
  if (moveError || auditError) {
    toast('โหลดรายการแปลง BOM ไม่สำเร็จ: '+(moveError||auditError).message+
      (auditError?' · กรุณารัน supabase_bom_unpack_v4142.sql ก่อน':''),'error');
    return;
  }
  const done = new Set((audits||[]).map(a => a.source_movement_id));
  const remaining = new Map(targets.map(p => [p.id,Number(p.stock_qty)]));
  const candidates = (moves||[]).filter(m => {
    if (done.has(m.id) || !(Number(m.qty)>0) || Number(m.qty)>Number(remaining.get(m.product_id)||0)) return false;
    remaining.set(m.product_id,Number(remaining.get(m.product_id))-Number(m.qty));
    return true;
  });
  if (!candidates.length) { toast('ไม่พบรายการรับเข้ากล่องที่แปลงได้ กรุณาตรวจสต๊อกก่อน','error'); return; }
  const boxCount = candidates.reduce((sum,m)=>sum+Number(m.qty),0);
  if (!confirm('แปลง '+boxCount+' กล่องจาก '+candidates.length+' รายการรับเข้าเป็นโอริงรายตัวตาม BOM?\n'+
    'ระบบจะตัดยอดกล่องกายภาพและเพิ่ม SKU ชิ้นส่วนโดยเก็บประวัติการแปลง ต้นทุนรวมและจำนวนใน PO ไม่เปลี่ยน')) return;
  const affected = new Set();
  let converted = 0;
  try {
    for (const move of candidates) {
      const {data,error} = await sb.rpc('unpack_bom_receipt',{
        p_source_movement_id:move.id,p_expected_qty:Number(move.qty)
      });
      if (error) throw error;
      if (data?.already_unpacked) continue;
      converted++;
      affected.add(move.product_id);
      (data?.components||[]).forEach(c => { if (c.product_id) affected.add(c.product_id); });
    }
  } catch(error) {
    toast('แปลง BOM ได้ '+converted+' รายการแล้ว แต่รายการถัดไปไม่สำเร็จ: '+error.message+
      ' · ตรวจประวัติก่อนกดซ้ำ','error');
  }
  if (affected.size) {
    await recalcStockQty([...affected]);
    if (typeof loadProducts==='function' && currentPage==='products') await loadProducts();
    if (typeof loadStockHistory==='function' && currentPage==='stock') await loadStockHistory();
    toast('แปลง BOM เป็นรายตัวสำเร็จ '+converted+' รายการ ✓','success');
  }
  openSiliconeKitBom(kitId);
}

async function openSiliconeKitBom(kitId = null) {
  if (!sb || !currentShop?.id) {
    toast('กรุณาเข้าสู่ระบบก่อนดู BOM', 'error');
    return;
  }
  const { data, error } = await sb.from('products')
    .select('id,sku,name,category,sell_price,purchase_price,current_cost,stock_qty,application_note,active')
    .eq('shop_id', currentShop.id)
    .or('sku.like.ST-ORS-W-KIT-%,application_note.ilike.*BOM64*')
    .order('sku');
  if (error) {
    toast('โหลด BOM ไม่สำเร็จ: ' + error.message, 'error');
    return;
  }
  const kits = (data || []).map(product => ({ product, bom: getProductBom(product) }))
    .filter(entry => entry.bom);
  const compSkus = [...new Set(kits.flatMap(k => (k.bom.components || []).map(c => String(c.sku || '').trim())).filter(Boolean))];
  let partProducts = [];
  if (compSkus.length) {
    const { data: partsData, error: partsError } = await sb.from('products')
      .select('sku,stock_qty').eq('shop_id', currentShop.id).in('sku', compSkus);
    if (partsError) { toast('โหลดสต๊อกชิ้นส่วน BOM ไม่สำเร็จ: ' + partsError.message, 'error'); return; }
    partProducts = partsData || [];
  }
  if (!kitId) {
    const cards = kits.map(({ product, bom }) => {
      const pieces = bom.components.reduce((sum, item) => sum + Number(item.qty || 0), 0);
      return `<button type="button" onclick="openSiliconeKitBom('${product.id}')" style="display:block;width:100%;text-align:left;background:#fff;border:1px solid var(--border);border-radius:10px;padding:12px;cursor:pointer;color:var(--text)">
        <strong style="display:block;font-size:13px">${escapeHTML(product.name)}</strong>
        <span style="display:block;color:var(--text3);font-size:11px;margin-top:3px">${escapeHTML(product.sku)} · ${bom.components.length} ขนาด · ${pieces} ตัว/กล่อง</span>
        <span style="display:block;font-size:12px;margin-top:6px">ขาย ${fmtB(product.sell_price)} · กล่องจริง ${Number(product.stock_qty || 0)} · จัดชุดได้จากชิ้นส่วน ${getBomVirtualBoxCount(product,partProducts)} กล่อง</span>
      </button>`;
    }).join('');
    showDynamicModal('BOM ชุดโอริงกล่อง (Silicone / EPDM)',
      `<p style="font-size:12px;color:var(--text3);margin:0 0 12px">กล่องที่รับเข้าจะแปลงเป็นสต๊อกรายตัว กล่องพร้อมขายจากชิ้นส่วนเป็นยอดเสมือนที่ใช้ชิ้นส่วนร่วมกัน ไม่บวกเป็นสต๊อกกายภาพซ้ำ</p>
       <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px;max-height:62vh;overflow:auto">${cards || '<p>ยังไม่มีชุด BOM</p>'}</div>`,
      `<button class="btn btn-secondary" onclick="closeModal('modal-dynamic')">ปิด</button><button class="btn btn-secondary" onclick="unpackExistingBomReceipts()">📦 แปลงกล่องคงเหลือเป็นรายตัว</button><button class="btn btn-primary" onclick="openSiliconeKitBomEditor(null)">➕ สร้าง Item BOM โอริงกล่องใหม่</button>`);
    return;
  }
  const selected = kits.find(entry => entry.product.id === kitId);
  if (!selected) {
    toast('ไม่พบ BOM ของสินค้าชุดนี้', 'error');
    return;
  }
  const { product, bom } = selected;
  const totalPcs = bom.components.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const _copyBtn = (val, label) => typeof miniCopyBtn === 'function' ? miniCopyBtn(val, label) : '';
  const rows = bom.components.map((item, index) => `<tr>
    <td style="padding:7px 8px;border-bottom:1px solid var(--border);font-size:11px">${index + 1}</td>
    <td style="padding:7px 8px;border-bottom:1px solid var(--border)"><strong>${escapeHTML(item.name || item.sku)}</strong>${_copyBtn(item.name || item.sku, 'Item Description')}<br><small style="color:var(--text3);font-family:var(--mono)">${escapeHTML(item.sku)}</small>${_copyBtn(item.sku, 'Item Code')}</td>
    <td style="padding:7px 8px;border-bottom:1px solid var(--border);text-align:right;font-family:var(--mono)">${Number(item.qty || 0)}</td>
    <td style="padding:7px 8px;border-bottom:1px solid var(--border);text-align:right;font-family:var(--mono)">${fmtB(item.reference_unit_price || 0)}</td>
  </tr>`).join('');
  const note = bom.confirmed_duplicate
    ? '<p style="font-size:11px;color:#92400e;background:#fffbeb;padding:8px;border-radius:7px">15×2.4 mm จำนวน 40 ตัวต่อกล่อง ตามจำนวนที่ยืนยันสำหรับการนำเข้า</p>'
    : '';
  showDynamicModal('ส่วนประกอบชุด O-Ring Silicone',
    `<div style="font-size:13px;margin-bottom:10px"><strong>${escapeHTML(product.name)}</strong>${_copyBtn(product.name, 'Item Description')}<br><span style="color:var(--text3);font-family:var(--mono)">${escapeHTML(product.sku)}</span>${_copyBtn(product.sku, 'Item Code')}</div>
     <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:12px">
       <span class="badge badge-gray">${bom.components.length} ขนาด</span><span class="badge badge-gray">${totalPcs} ตัว/กล่อง</span>
       <span class="badge badge-gray">กล่องจริง ${Number(product.stock_qty || 0)}</span>
       <span class="badge badge-green">จัดชุดได้จากชิ้นส่วน ${getBomVirtualBoxCount(product,partProducts)} กล่อง</span>
       <span class="badge badge-gray">ขาย ${fmtB(product.sell_price)}</span>
       <span class="badge badge-gray">ต้นทุนอ้างอิง ${fmtB(bom.reference_kit_cost)}</span>
     </div>${note}
     <div class="table-wrap" style="max-height:52vh;overflow:auto"><table style="width:100%;min-width:460px;border-collapse:collapse">
       <thead><tr><th>#</th><th>โอริงในกล่อง</th><th style="text-align:right">จำนวน</th><th style="text-align:right">ราคาแยก/ตัว</th></tr></thead>
       <tbody>${rows}</tbody><tfoot><tr><th colspan="2" style="text-align:left">รวม</th><th style="text-align:right">${totalPcs}</th><th></th></tr></tfoot>
     </table></div>
     <p style="font-size:11px;color:var(--text3);margin:10px 0 0">ราคาแยกชิ้นมาจากไฟล์ Pricing v2; กล่องพร้อมขายจากชิ้นส่วนเป็นยอดเสมือนและแชร์ชิ้นส่วนกับ BOM ชุดอื่น</p>`,
    `<button class="btn btn-secondary" onclick="openSiliconeKitBom()">กลับไปรายการชุด</button><button class="btn btn-secondary" onclick="openSiliconeKitBomEditor('${product.id}')">✏️ แก้ไข BOM / เพิ่ม-ลดสินค้า</button><button class="btn btn-secondary" onclick="unpackExistingBomReceipts('${product.id}')">📦 แปลงกล่องนี้เป็นรายตัว</button><button class="btn btn-primary" onclick="closeModal('modal-dynamic')">ปิด</button>`);
}

let _bomEditorState = { kitId: null, product: null, components: [], refCost: 0 };

async function openSiliconeKitBomEditor(kitId = null) {
  if (!sb || !currentShop?.id) {
    toast('กรุณาเข้าสู่ระบบก่อนสร้าง/แก้ไข BOM', 'error');
    return;
  }
  if ((!allProducts || allProducts.length < 100) && typeof fetchAllProductsChunked === 'function') {
    await fetchAllProductsChunked();
  }
  let product = null;
  let components = [];
  let refCost = 0;
  if (kitId) {
    const { data, error } = await sb.from('products')
      .select('id,sku,name,category,sell_price,purchase_price,current_cost,application_note')
      .eq('id', kitId).single();
    if (error || !data) { toast('ไม่พบข้อมูลกล่อง BOM', 'error'); return; }
    product = data;
    const bom = getProductBom(data);
    components = Array.isArray(bom?.components) ? bom.components.map(c => ({ ...c })) : [];
    refCost = Number(bom?.reference_kit_cost || data.purchase_price || data.current_cost || 0);
  }
  _bomEditorState = { kitId, product, components, refCost };
  const defaultSku = product?.sku || `ST-ORS-W-KIT-CUSTOM-${String(Date.now()).slice(-4)}`;
  const defaultName = product?.name || 'O-Ring Silicone Kit Custom Box';
  const defaultCat = product?.category || 'O-Ring Kit';
  const defaultSell = product?.sell_price ?? 0;

  showDynamicModal(kitId ? `✏️ แก้ไข Item BOM: ${escapeHTML(product.sku)}` : '➕ สร้าง Item BOM โอริงกล่องใหม่', `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin-bottom:12px">
      <div class="form-group" style="margin:0">
        <label style="font-size:12px">SKU กล่อง BOM <span style="color:var(--red)">*</span></label>
        <input type="text" id="bom-ed-sku" value="${escapeHTML(defaultSku)}" placeholder="เช่น ST-ORS-W-KIT-BOX1" style="font-family:var(--mono);font-weight:700">
      </div>
      <div class="form-group" style="margin:0;grid-column:span 2">
        <label style="font-size:12px">ชื่อสินค้ากล่อง BOM <span style="color:var(--red)">*</span></label>
        <input type="text" id="bom-ed-name" value="${escapeHTML(defaultName)}" placeholder="เช่น O-Ring Silicone White Kit 250 pcs">
      </div>
      <div class="form-group" style="margin:0">
        <label style="font-size:12px">หมวดหมู่</label>
        <input type="text" id="bom-ed-cat" value="${escapeHTML(defaultCat)}" placeholder="O-Ring Kit">
      </div>
      <div class="form-group" style="margin:0">
        <label style="font-size:12px">ราคาขาย/กล่อง (฿)</label>
        <input type="number" id="bom-ed-sell" value="${Number(defaultSell)}" min="0" step="any">
      </div>
      <div class="form-group" style="margin:0">
        <label style="font-size:12px">ต้นทุนอ้างอิง/กล่อง (฿)</label>
        <input type="number" id="bom-ed-cost" value="${Number(refCost)}" min="0" step="any">
      </div>
    </div>

    <div style="background:#f8fafc;border:1px solid var(--border);border-radius:8px;padding:10px;margin-bottom:12px">
      <div style="font-size:12px;font-weight:700;margin-bottom:6px;color:#0f172a">🔍 ค้นหาสินค้าเพื่อกดเพิ่มเข้ากล่อง BOM</div>
      <input type="text" id="bom-ed-search" oninput="renderBomProductSearchResults(this.value)" placeholder="พิมพ์ชื่อ, SKU, ขนาด เช่น ST-ORS-W หรือ 5x1.5 หรือ O-Ring Silicone..." style="width:100%;padding:7px 10px;border:1px solid var(--border2);border-radius:6px;font-size:13px;box-sizing:border-box">
      <div id="bom-ed-search-results" style="max-height:170px;overflow-y:auto;margin-top:6px;background:#fff;border:1px solid var(--border);border-radius:6px"></div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
      <strong style="font-size:12.5px">📦 รายการสินค้าในกล่อง (<span id="bom-ed-summary">0 ขนาด · 0 ตัว/กล่อง</span>)</strong>
    </div>
    <div class="table-wrap" style="max-height:34vh;overflow:auto">
      <table style="width:100%;min-width:520px;border-collapse:collapse">
        <thead><tr>
          <th style="width:32px">#</th>
          <th style="text-align:left">สินค้าในกล่อง (SKU / ชื่อ)</th>
          <th style="width:85px;text-align:right">จำนวน/กล่อง</th>
          <th style="width:95px;text-align:right">ราคาแยก/ตัว</th>
          <th style="width:55px;text-align:center">ลบ</th>
        </tr></thead>
        <tbody id="bom-ed-components-body"></tbody>
      </table>
    </div>
  `, `
    <button class="btn btn-secondary" onclick="${kitId ? `openSiliconeKitBom('${kitId}')` : 'openSiliconeKitBom()'}">ย้อนกลับ</button>
    <button class="btn btn-primary" onclick="saveSiliconeKitBom()">💾 บันทึก Item BOM</button>
  `);

  renderBomEditorComponents();
  renderBomProductSearchResults('ST-ORS-W');
}

function renderBomProductSearchResults(query) {
  const box = document.getElementById('bom-ed-search-results');
  if (!box) return;
  const q = String(query || '').trim().toLowerCase();
  const prods = (allProducts || []).filter(p => p && p.active !== false && !getProductBom(p));
  const matches = (q
    ? prods.filter(p => `${p.sku || ''} ${p.name || ''} ${p.part_no || ''} ${p.supplier_sku || ''}`.toLowerCase().includes(q))
    : prods.filter(p => String(p.sku || '').toUpperCase().startsWith('ST-ORS-W-'))
  ).slice(0, 25);

  if (!matches.length) {
    box.innerHTML = '<div style="padding:10px;text-align:center;font-size:12px;color:var(--text3)">ไม่พบสินค้าที่ตรงกับคำค้นหา</div>';
    return;
  }
  box.innerHTML = matches.map(p => {
    const added = _bomEditorState.components.some(c => c.sku === p.sku);
    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;border-bottom:1px solid #f1f5f9;font-size:12px">
      <div style="min-width:0;flex:1">
        <div style="font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHTML(p.name || p.sku)}</div>
        <div style="font-size:11px;color:#64748b"><span class="font-mono">${escapeHTML(p.sku)}</span> · สต๊อก ${fmt(p.stock_qty || 0)} · ขาย ${fmtB(p.sell_price || 0)}</div>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" onclick="addBomEditorComponent('${p.id}')" style="white-space:nowrap;${added ? 'background:#dcfce7;color:#15803d;border-color:#86efac' : ''}">${added ? '+ เพิ่มอีก' : '+ เพิ่มเข้ากล่อง'}</button>
    </div>`;
  }).join('');
}

function addBomEditorComponent(productId) {
  const p = (allProducts || []).find(x => String(x.id) === String(productId));
  if (!p) return;
  const existing = _bomEditorState.components.find(c => c.sku === p.sku);
  if (existing) {
    existing.qty = Number(existing.qty || 0) + 1;
  } else {
    _bomEditorState.components.push({
      sku: p.sku,
      name: p.name,
      qty: 10,
      reference_unit_price: Number(p.sell_price || 0),
      allocated_unit_cost: Number(p.purchase_price || p.current_cost || 0)
    });
  }
  renderBomEditorComponents();
  renderBomProductSearchResults(document.getElementById('bom-ed-search')?.value || '');
}

function removeBomEditorComponent(idx) {
  _bomEditorState.components.splice(idx, 1);
  renderBomEditorComponents();
  renderBomProductSearchResults(document.getElementById('bom-ed-search')?.value || '');
}

function updateBomEditorComponentField(idx, field, val) {
  const item = _bomEditorState.components[idx];
  if (!item) return;
  item[field] = Number(val || 0);
  updateBomEditorSummary();
}

function updateBomEditorSummary() {
  const list = _bomEditorState.components || [];
  const totalPcs = list.reduce((s, c) => s + Math.max(0, Number(c.qty || 0)), 0);
  const el = document.getElementById('bom-ed-summary');
  if (el) el.textContent = `${list.length} ขนาด · ${totalPcs} ตัว/กล่อง`;
}

function renderBomEditorComponents() {
  const tbody = document.getElementById('bom-ed-components-body');
  if (!tbody) return;
  const list = _bomEditorState.components || [];
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:16px;color:var(--text3);font-size:12px">ยังไม่มีสินค้าในกล่อง — ค้นหาและกด "+ เพิ่มเข้ากล่อง" ด้านบน</td></tr>';
    updateBomEditorSummary();
    return;
  }
  tbody.innerHTML = list.map((c, idx) => `<tr>
    <td style="padding:6px 8px;border-bottom:1px solid var(--border);font-size:11px">${idx + 1}</td>
    <td style="padding:6px 8px;border-bottom:1px solid var(--border);font-size:12px">
      <strong>${escapeHTML(c.name || c.sku)}</strong>
      <div style="font-size:11px;color:var(--text3)" class="font-mono">${escapeHTML(c.sku)}</div>
    </td>
    <td style="padding:6px 8px;border-bottom:1px solid var(--border);text-align:right">
      <input type="number" min="1" step="1" value="${Number(c.qty || 1)}" oninput="updateBomEditorComponentField(${idx},'qty',this.value)" style="width:72px;text-align:right;padding:4px 6px;border:1px solid var(--border2);border-radius:5px;font-family:var(--mono)">
    </td>
    <td style="padding:6px 8px;border-bottom:1px solid var(--border);text-align:right">
      <input type="number" min="0" step="any" value="${Number(c.reference_unit_price || 0)}" oninput="updateBomEditorComponentField(${idx},'reference_unit_price',this.value)" style="width:80px;text-align:right;padding:4px 6px;border:1px solid var(--border2);border-radius:5px;font-family:var(--mono)">
    </td>
    <td style="padding:6px 8px;border-bottom:1px solid var(--border);text-align:center">
      <button type="button" class="btn btn-danger btn-sm" style="padding:2px 7px;font-size:11px" onclick="removeBomEditorComponent(${idx})">✕</button>
    </td>
  </tr>`).join('');
  updateBomEditorSummary();
}

async function saveSiliconeKitBom() {
  if (!sb || !currentShop?.id) return;
  const sku = (document.getElementById('bom-ed-sku')?.value || '').trim();
  const name = (document.getElementById('bom-ed-name')?.value || '').trim();
  const category = (document.getElementById('bom-ed-cat')?.value || '').trim() || 'O-Ring Kit';
  const sellPrice = Math.max(0, Number(document.getElementById('bom-ed-sell')?.value || 0));
  const refCost = Math.max(0, Number(document.getElementById('bom-ed-cost')?.value || 0));
  if (!sku || !name) { toast('กรุณากรอก SKU และชื่อสินค้ากล่อง BOM', 'error'); return; }
  const components = (_bomEditorState.components || []).map(c => ({
    reference_unit_price: Number(c.reference_unit_price || 0),
    allocated_unit_cost: Number(c.allocated_unit_cost || 0),
    name: c.name || c.sku,
    sku: String(c.sku || '').trim(),
    qty: Math.round(Number(c.qty || 0))
  })).filter(c => c.sku && Number.isInteger(c.qty) && c.qty > 0);
  if (!components.length) { toast('กรุณาเพิ่มสินค้าในกล่องอย่างน้อย 1 รายการ (จำนวนต้องเป็นจำนวนเต็ม > 0)', 'error'); return; }

  const totalPcs = components.reduce((s, c) => s + c.qty, 0);
  const bom = {
    stock_mode: 'purchased_box',
    source: 'SEALTHAI BOM Builder',
    reference_kit_cost: refCost,
    components,
    version: 1,
    confirmed_duplicate: false
  };
  const bomTag = encodeProductBom(bom);
  const oldAppNote = String(_bomEditorState.product?.application_note || '').replace(/\[\[BOM64:[A-Za-z0-9+/=]+\]\]/g, '').trim();
  const summaryLine = oldAppNote || `ชุดโอริงกล่อง ${totalPcs} ตัว/กล่อง ${components.length} ขนาด`;
  const appNote = `${summaryLine}\n${bomTag}`;

  let savedId = _bomEditorState.kitId;
  if (savedId) {
    const { error } = await sb.from('products').update({
      sku, name, category, sell_price: sellPrice, purchase_price: refCost, current_cost: refCost, application_note: appNote
    }).eq('id', savedId);
    if (error) { toast('บันทึก BOM ไม่สำเร็จ: ' + error.message, 'error'); return; }
  } else {
    const { data: dup } = await sb.from('products').select('id').eq('shop_id', currentShop.id).eq('sku', sku).maybeSingle();
    if (dup) { toast(`SKU "${sku}" มีอยู่ในคลังแล้ว กรุณาใช้รหัสอื่น`, 'error'); return; }
    const { data: ins, error } = await sb.from('products').insert({
      shop_id: currentShop.id,
      sku,
      name,
      category,
      sell_price: sellPrice,
      purchase_price: refCost,
      current_cost: refCost,
      stock_qty: 0,
      active: true,
      application_note: appNote
    }).select('id').single();
    if (error || !ins) { toast('สร้าง Item BOM ไม่สำเร็จ: ' + (error?.message || 'เกิดข้อผิดพลาด'), 'error'); return; }
    savedId = ins.id;
  }

  if (typeof fetchAllProductsChunked === 'function') await fetchAllProductsChunked();
  if (typeof loadProducts === 'function' && currentPage === 'products') await loadProducts();
  toast('บันทึก Item BOM โอริงกล่องเรียบร้อย ✓', 'success');
  openSiliconeKitBom(savedId);
}
