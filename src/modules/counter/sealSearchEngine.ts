import { Product } from '../../types';

export interface SealSearchParams {
  inner_diameter?: number | null;
  outer_diameter?: number | null;
  width?: number | null;
  tolerance?: number; // default 0.5 mm
  category?: string;
  seal_type?: string;
  material?: string;
  brand?: string;
  query?: string;
  inStockOnly?: boolean;
  allowSubstitutes?: boolean; // When true, allows alternative materials & profiles for same dimensions
}

export type MatchQuality = 'EXACT' | 'SUBSTITUTE_MATERIAL' | 'SUBSTITUTE_PROFILE' | 'NEAR_DIMENSION';

export interface SealSearchResult {
  product: Product;
  matchQuality: MatchQuality;
  deltaScore: number;
  deltaDescription: string;
  substituteNote?: string;
}

export class SealSearchEngine {
  /**
   * Helper to normalize and check material matching with synonyms (e.g. VITON <-> FKM)
   */
  static matchesMaterial(text: string, targetMaterial: string): boolean {
    if (!targetMaterial || targetMaterial === 'ALL') return true;
    const t = targetMaterial.toUpperCase();
    const p = text.toUpperCase();

    if (t === 'VITON' || t === 'FKM') {
      return p.includes('VITON') || p.includes('FKM');
    }
    return p.includes(t);
  }

  /**
   * Helper to normalize and check seal type matching with synonyms (e.g. O-RING <-> ORING, SB <-> TB)
   */
  static matchesSealType(text: string, targetType: string): boolean {
    if (!targetType || targetType === 'ALL') return true;
    const t = targetType.toUpperCase();
    const p = text.toUpperCase();

    if (t === 'SB' || t === 'TB') {
      return p.includes('SB') || p.includes('TB');
    }
    if (t === 'O-RING' || t === 'ORING') {
      return p.includes('O-RING') || p.includes('ORING');
    }
    if (t === 'X-RING' || t === 'XRING') {
      return p.includes('X-RING') || p.includes('XRING');
    }
    return p.includes(t);
  }

  /**
   * Helper to parse dimensions from SKU or Name string if not explicitly in columns
   * Handles patterns like "58X80X8", "58*80*8", "350X6", "OR-VI-350.00-06.00"
   */
  static parseDimensionsFromText(text: string): { id?: number; od?: number; w?: number } {
    if (!text) return {};
    const clean = text.toUpperCase();

    // Pattern 1: standard IDxODxW e.g. 58X80X8 or 58*80*8 or 58.5X80.5X8
    const threeMatch = clean.match(/(\d+(?:\.\d+)?)\s*[xX*]\s*(\d+(?:\.\d+)?)\s*[xX*]\s*(\d+(?:\.\d+)?)/);
    if (threeMatch) {
      return {
        id: parseFloat(threeMatch[1]),
        od: parseFloat(threeMatch[2]),
        w: parseFloat(threeMatch[3])
      };
    }

    // Pattern 2: O-ring IDxCS e.g. 350X6 or 14X1.8
    const twoMatch = clean.match(/(\d+(?:\.\d+)?)\s*[xX*]\s*(\d+(?:\.\d+)?)/);
    if (twoMatch) {
      const id = parseFloat(twoMatch[1]);
      const w = parseFloat(twoMatch[2]);
      return {
        id,
        w,
        od: Math.round((id + w * 2) * 100) / 100 // OD = ID + 2*CS
      };
    }

    // Pattern 3: SKU format e.g. OR-NB-014.00-01.80
    const skuMatch = clean.match(/-(?:[A-Z]{2,4}-)?(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)/);
    if (skuMatch) {
      const id = parseFloat(skuMatch[1]);
      const w = parseFloat(skuMatch[2]);
      return {
        id,
        w,
        od: Math.round((id + w * 2) * 100) / 100
      };
    }

    return {};
  }

  /**
   * Evaluates if a single product matches the search criteria and calculates match quality
   */
  static matchProduct(p: Product, params: SealSearchParams): SealSearchResult | null {
    const fullText = [
      p.sku,
      p.name,
      p.part_no || '',
      p.brand || '',
      p.category || '',
      p.seal_type || '',
      p.material || '',
      p.supplier_sku || ''
    ].join(' ').toUpperCase();

    // 1. Text filter (SKU / Name / Part No / Brand)
    if (params.query && params.query.trim()) {
      const q = params.query.trim().toUpperCase();
      if (!fullText.includes(q)) return null;
    }

    // 2. Category filter
    if (params.category && params.category !== 'ALL') {
      const cat = (p.category || '').toLowerCase();
      if (!cat.includes(params.category.toLowerCase())) return null;
    }

    // 3. Brand filter
    if (params.brand && params.brand !== 'ALL') {
      const b = (p.brand || '').toLowerCase();
      if (!b.includes(params.brand.toLowerCase())) return null;
    }

    // 4. In-Stock only filter
    const totalStock = (Number(p.stock_qty) || 0) + (Number(p.factory_stock) || 0);
    if (params.inStockOnly && totalStock <= 0) {
      return null;
    }

    // 5. Dimension Query check
    const hasId = params.inner_diameter !== undefined && params.inner_diameter !== null && Number.isFinite(params.inner_diameter);
    const hasOd = params.outer_diameter !== undefined && params.outer_diameter !== null && Number.isFinite(params.outer_diameter);
    const hasW = params.width !== undefined && params.width !== null && Number.isFinite(params.width);
    const hasDimQuery = hasId || hasOd || hasW;

    // Strict type & material filters if no dimension query (or if allowSubstitutes is false)
    if (!hasDimQuery || !params.allowSubstitutes) {
      if (params.seal_type && params.seal_type !== 'ALL') {
        if (!this.matchesSealType(fullText, params.seal_type)) return null;
      }
      if (params.material && params.material !== 'ALL') {
        if (!this.matchesMaterial(fullText, params.material)) return null;
      }

      if (!hasDimQuery) {
        return {
          product: p,
          matchQuality: 'EXACT',
          deltaScore: 0,
          deltaDescription: 'ขนาดระบุตรงตามข้อมูลสินค้า'
        };
      }
    }

    // Extract product dimensions (columns first, text fallback)
    let prodId = p.inner_diameter !== null && p.inner_diameter !== undefined ? Number(p.inner_diameter) : null;
    let prodOd = p.outer_diameter !== null && p.outer_diameter !== undefined ? Number(p.outer_diameter) : null;
    let prodW = p.width !== null && p.width !== undefined ? Number(p.width) : null;

    if (prodId === null || prodOd === null || prodW === null) {
      const parsed = this.parseDimensionsFromText(`${p.sku} ${p.name}`);
      if (prodId === null && parsed.id !== undefined) prodId = parsed.id;
      if (prodOd === null && parsed.od !== undefined) prodOd = parsed.od;
      if (prodW === null && parsed.w !== undefined) prodW = parsed.w;
    }

    const tol = Math.max(0, Number.isFinite(params.tolerance) ? (params.tolerance ?? 0.5) : 0.5);
    const eps = 1e-6; // IEEE-754 floating point guard
    let deltaScore = 0;
    const deltaParts: string[] = [];
    let isExact = true;

    // Check Inner Diameter
    if (hasId && params.inner_diameter !== null && params.inner_diameter !== undefined) {
      if (prodId === null) return null;
      const diff = Math.abs(prodId - params.inner_diameter);
      if (diff > tol + eps) return null;
      deltaScore += diff;
      if (diff > 0.001) {
        isExact = false;
        deltaParts.push(`ID: ${prodId > params.inner_diameter ? '+' : ''}${(prodId - params.inner_diameter).toFixed(1)}mm`);
      }
    }

    // Check Outer Diameter
    if (hasOd && params.outer_diameter !== null && params.outer_diameter !== undefined) {
      if (prodOd === null) return null;
      const diff = Math.abs(prodOd - params.outer_diameter);
      if (diff > tol + eps) return null;
      deltaScore += diff;
      if (diff > 0.001) {
        isExact = false;
        deltaParts.push(`OD: ${prodOd > params.outer_diameter ? '+' : ''}${(prodOd - params.outer_diameter).toFixed(1)}mm`);
      }
    }

    // Check Width
    if (hasW && params.width !== null && params.width !== undefined) {
      if (prodW === null) return null;
      const diff = Math.abs(prodW - params.width);
      if (diff > tol + eps) return null;
      deltaScore += diff;
      if (diff > 0.001) {
        isExact = false;
        deltaParts.push(`W: ${prodW > params.width ? '+' : ''}${(prodW - params.width).toFixed(1)}mm`);
      }
    }

    // Determine Quality and Substitute Notes
    let matchQuality: MatchQuality = 'EXACT';
    const notes: string[] = [];

    const matMatches = this.matchesMaterial(fullText, params.material || 'ALL');
    const typeMatches = this.matchesSealType(fullText, params.seal_type || 'ALL');

    if (!isExact) {
      matchQuality = 'NEAR_DIMENSION';
      notes.push(`ขนาดใกล้เคียง (${deltaParts.join(', ')})`);
      if (!matMatches && params.material && params.material !== 'ALL') {
        notes.push(`วัสดุ: ${p.material || 'ต่างเกรด'}`);
      }
      if (!typeMatches && params.seal_type && params.seal_type !== 'ALL') {
        notes.push(`ประเภท: ${p.seal_type || 'ต่างโครงสร้าง'}`);
      }
    } else {
      // Dimensions match exactly! Check substitute material or profile
      if (!matMatches && params.material && params.material !== 'ALL') {
        matchQuality = 'SUBSTITUTE_MATERIAL';
        const prodMat = (p.material || p.category || p.name || '').toUpperCase();
        if (prodMat.includes('VITON') || prodMat.includes('FKM')) {
          notes.push('เกรดอัปเกรด Viton/FKM: ทนความร้อนสูง (-20°C ถึง +200°C) และสารเคมี');
        } else if (prodMat.includes('NBR')) {
          notes.push('เกรดมาตรฐาน NBR: ทนน้ำมันทั่วไป (-30°C ถึง +100°C)');
        } else if (prodMat.includes('PU')) {
          notes.push('เกรดไฮดรอลิก PU: ทนแรงดันและแรงเสียดสีสูง');
        } else {
          notes.push(`วัสดุทางเลือก: ${p.material || 'ต่างเกรด'}`);
        }
      }

      if (!typeMatches && params.seal_type && params.seal_type !== 'ALL') {
        if (matchQuality === 'EXACT') matchQuality = 'SUBSTITUTE_PROFILE';
        notes.push(`โปรไฟล์ทางเลือก: ${p.seal_type || 'ต่างโครงสร้าง'}`);
      }
    }

    return {
      product: p,
      matchQuality,
      deltaScore: Math.round(deltaScore * 100) / 100,
      deltaDescription: isExact ? 'ขนาดตรงกันเป๊ะ (100% Match)' : deltaParts.join(', '),
      substituteNote: notes.length > 0 ? notes.join(' • ') : undefined
    };
  }

  /**
   * Search an array of products, ranks and sorts the results
   */
  static search(products: Product[], params: SealSearchParams, limit = 60): SealSearchResult[] {
    const results: SealSearchResult[] = [];

    for (const p of products) {
      const match = this.matchProduct(p, params);
      if (match) {
        results.push(match);
      }
    }

    results.sort((a, b) => {
      const qualityRank: Record<MatchQuality, number> = {
        EXACT: 1,
        SUBSTITUTE_MATERIAL: 2,
        SUBSTITUTE_PROFILE: 3,
        NEAR_DIMENSION: 4
      };

      const rankA = qualityRank[a.matchQuality];
      const rankB = qualityRank[b.matchQuality];

      if (rankA !== rankB) {
        return rankA - rankB;
      }

      if (a.matchQuality === 'NEAR_DIMENSION') {
        if (Math.abs(a.deltaScore - b.deltaScore) > 0.001) {
          return a.deltaScore - b.deltaScore;
        }
      }

      // Stock availability ranking: shop stock > factory stock > out of stock
      const stockA = Number(a.product.stock_qty) || 0;
      const stockB = Number(b.product.stock_qty) || 0;
      if (stockA > 0 && stockB <= 0) return -1;
      if (stockB > 0 && stockA <= 0) return 1;

      const factA = Number(a.product.factory_stock) || 0;
      const factB = Number(b.product.factory_stock) || 0;
      if (factA > 0 && factB <= 0) return -1;
      if (factB > 0 && factA <= 0) return 1;

      return (stockB + factB) - (stockA + factA);
    });

    return results.slice(0, limit);
  }
}
