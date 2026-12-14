import { Product } from '../../types';
import { escapeHTML } from '../../utils/formatters';
import { SealSearchEngine } from './sealSearchEngine';

export type LabelSize = 'SMALL_BAG' | 'SHIPPING_BOX' | 'STANDARD_STICKER';

export interface LabelOptions {
  size: LabelSize;
  includePrice: boolean;
  includeVat: boolean;
  includeBarcode: boolean;
  includeBrand?: boolean;
  copies?: number;
}

export class LabelGenerator {
  /**
   * Generates a Code 39 Barcode as crisp SVG vector bars
   * Standard industrial symbology recognized by 100% of 1D/2D optical handheld scanners.
   */
  static generateCode39SVG(code: string, width = 240, height = 50): string {
    const cleanCode = code.toUpperCase().replace(/[^A-Z0-9\-\.\ \$\/\+\%]/g, '-');
    const fullCode = `*${cleanCode}*`;

    // Code 39 Patterns (9 bits: 1 = wide bar/space, 0 = narrow bar/space)
    // Structure: 5 bars and 4 spaces (b s b s b s b s b)
    const patterns: Record<string, string> = {
      '0': '000110100', '1': '100100001', '2': '001100001', '3': '101100000',
      '4': '000110001', '5': '100110000', '6': '001110000', '7': '000100101',
      '8': '100100100', '9': '001100100', 'A': '100001001', 'B': '001001001',
      'C': '101001000', 'D': '000011001', 'E': '100011000', 'F': '001011000',
      'G': '000001101', 'H': '100001100', 'I': '001001100', 'J': '000011100',
      'K': '100000011', 'L': '001000011', 'M': '101000010', 'N': '000010011',
      'O': '100010010', 'P': '001010010', 'Q': '000000111', 'R': '100000110',
      'S': '001000110', 'T': '000010110', 'U': '110000001', 'V': '011000001',
      'W': '111000000', 'X': '010010001', 'Y': '110010000', 'Z': '011010000',
      '-': '010000101', '.': '110000100', ' ': '011000100', '*': '010010100',
      '$': '010101000', '/': '010100010', '+': '010001010', '%': '000101010'
    };

    const narrow = 2;
    const wide = 5;
    const gap = narrow;

    let totalWidth = 0;
    for (const char of fullCode) {
      const pat = patterns[char] || patterns['-'];
      for (let i = 0; i < 9; i++) {
        totalWidth += pat[i] === '1' ? wide : narrow;
      }
      totalWidth += gap;
    }

    const scale = width / totalWidth;
    let currentX = 0;
    let rects = '';

    for (const char of fullCode) {
      const pat = patterns[char] || patterns['-'];
      for (let i = 0; i < 9; i++) {
        const isBar = (i % 2 === 0);
        const barWidth = (pat[i] === '1' ? wide : narrow) * scale;
        if (isBar) {
          rects += `<rect x="${currentX.toFixed(2)}" y="0" width="${barWidth.toFixed(2)}" height="${height}" fill="#000" />`;
        }
        currentX += barWidth;
      }
      currentX += gap * scale;
    }

    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height + 16}" class="barcode-svg" style="max-width: 100%; height: auto;">
        ${rects}
        <text x="${(width / 2).toFixed(2)}" y="${height + 13}" font-family="monospace" font-size="11" text-anchor="middle" fill="#1e293b" font-weight="600">${cleanCode}</text>
      </svg>
    `.trim();
  }

  /**
   * Generates a printable Thermal Label HTML for small pouches (50mm x 30mm) or box stickers
   */
  static renderLabelHTML(p: Product, options: LabelOptions): string {
    const barcodeSvg = options.includeBarcode ? this.generateCode39SVG(p.sku, 210, 36) : '';
    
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

    const dimStr = escapeHTML(`${dims} ${p.unit_dim || 'mm'}`);
    const priceFormatted = Number(p.sell_price || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 });
    const vatLabel = options.includeVat ? ' (Inc. VAT)' : '';

    const includeBrand = options.includeBrand === true;
    const brand = escapeHTML(p.brand || 'SEALTHAI');
    const material = escapeHTML(p.material || 'NBR');
    const sealType = escapeHTML(p.seal_type || 'SEAL');
    const name = escapeHTML(p.name);
    const sku = escapeHTML(p.sku);

    return `
      <div class="seal-label-card label-size-${options.size.toLowerCase()}">
        <div class="label-header">
          ${includeBrand ? `<div class="brand-badge">${brand}</div>` : ''}
          <div class="material-badge">${material}</div>
          <div class="type-badge">${sealType}</div>
        </div>

        <div class="label-dimensions">
          <span class="dim-label">SIZE:</span>
          <span class="dim-val">${dimStr}</span>
        </div>

        <div class="label-name" title="${name}">${name}</div>
        <div class="label-sku">SKU: <strong>${sku}</strong></div>

        ${options.includeBarcode ? `<div class="label-barcode">${barcodeSvg}</div>` : ''}

        <div class="label-footer">
          ${options.includePrice ? `<div class="label-price">฿${priceFormatted}${vatLabel}</div>` : '<div></div>'}
          <div class="label-origin">SEALTHAI ERP</div>
        </div>
      </div>
    `.trim();
  }

  /**
   * Opens browser print dialog with styled label sheets
   */
  static printLabels(labelsHtml: string, title = 'SEALTHAI Labels'): void {
    const printWindow = window.open('', '_blank', 'width=800,height=700');
    if (!printWindow) {
      alert('กรุณาอนุญาตป็อปอัป (Pop-up) เพื่อพิมพ์สติกเกอร์บาร์โค้ด');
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
            margin: 0;
            size: auto;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            margin: 0;
            padding: 10px;
            background: #fff;
            color: #000;
          }
          .labels-container {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            justify-content: flex-start;
          }
          .seal-label-card {
            border: 1px dashed #94a3b8;
            border-radius: 6px;
            padding: 8px 10px;
            box-sizing: border-box;
            background: #fff;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            page-break-inside: avoid;
          }
          /* 50x30 mm thermal pouch */
          .label-size-small_bag {
            width: 190px;
            height: 114px;
            overflow: hidden;
          }
          /* Standard sticker */
          .label-size-standard_sticker {
            width: 250px;
            height: 150px;
          }
          /* 100x150 mm industrial carton */
          .label-size-shipping_box {
            width: 378px;
            height: 567px;
            padding: 20px;
          }
          .label-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 10px;
            font-weight: 700;
            margin-bottom: 2px;
          }
          .brand-badge {
            background: #0f172a;
            color: #fff;
            padding: 1px 4px;
            border-radius: 3px;
          }
          .material-badge {
            background: #e2e8f0;
            color: #0f172a;
            padding: 1px 4px;
            border-radius: 3px;
          }
          .type-badge {
            color: #0284c7;
          }
          .label-dimensions {
            font-size: 13px;
            font-weight: 800;
            color: #0f172a;
            margin: 2px 0;
          }
          .dim-label {
            font-size: 9px;
            color: #64748b;
          }
          .label-name {
            font-size: 10px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            color: #334155;
          }
          .label-sku {
            font-size: 10px;
            color: #1e293b;
            font-family: monospace;
          }
          .label-barcode {
            margin: 3px 0;
            text-align: center;
          }
          .label-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 1px solid #cbd5e1;
            padding-top: 3px;
            margin-top: 2px;
          }
          .label-price {
            font-size: 12px;
            font-weight: 800;
            color: #047857;
          }
          .label-origin {
            font-size: 8px;
            color: #94a3b8;
          }
          @media print {
            body { padding: 0; }
            .seal-label-card {
              border: none;
            }
          }
        </style>
      </head>
      <body>
        <div class="labels-container">
          ${labelsHtml}
        </div>
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  }
}
