import { sb } from '../config/supabase';
import { Product } from '../types/product';

export class ProductService {
  /**
   * Fetches active products with pagination and sanitized search.
   */
  static async getProducts(params: {
    shopId?: string;
    search?: string;
    category?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ products: Product[]; count: number }> {
    let query = sb
      .from('products')
      .select('*', { count: 'exact' })
      .eq('active', true);

    if (params.shopId) query = query.eq('shop_id', params.shopId);
    if (params.category) query = query.eq('category', params.category);
    if (params.search) {
      // Sanitize search to prevent PostgREST filter syntax injection
      const sanitized = params.search.replace(/[,()]/g, ' ').trim();
      if (sanitized) {
        query = query.or(`sku.ilike.%${sanitized}%,name.ilike.%${sanitized}%,part_no.ilike.%${sanitized}%`);
      }
    }

    const limit = params.limit || 50;
    const offset = params.offset || 0;
    query = query.order('name', { ascending: true }).range(offset, offset + limit - 1);

    const { data, count, error } = await query;
    if (error) throw error;
    return {
      products: (data || []) as Product[],
      count: count || 0
    };
  }

  /**
   * Looks up a product by exact SKU (case-insensitive) to prevent accidental mutation of wrong items.
   */
  static async getProductByExactSku(sku: string, shopId?: string): Promise<Product | null> {
    const cleanSku = (sku || '').trim();
    if (!cleanSku) return null;

    let query = sb
      .from('products')
      .select('*')
      .eq('active', true)
      .ilike('sku', cleanSku);

    if (shopId) query = query.eq('shop_id', shopId);

    const { data, error } = await query.limit(1).maybeSingle();
    if (error) throw error;
    return data as Product | null;
  }

  private static catalogCache = new Map<string, { data: Product[]; ts: number }>();
  private static readonly CACHE_TTL_MS = 5 * 60 * 1000;

  /**
   * Clears the in-memory product catalog cache (e.g., after stock adjustment or forced rescan).
   */
  static clearCatalogCache(): void {
    this.catalogCache.clear();
  }

  /**
   * Fetches ALL products using parallel batched pagination (bypasses PostgREST's 1,000-row limit)
   * with an in-memory cache so tab switches across Counter, Inventory, and ROP are instant.
   */
  static async getAllProductsChunked(options: {
    shopId?: string;
    chunkSize?: number;
    columns?: string;
    forceRefresh?: boolean;
  } = {}): Promise<Product[]> {
    const chunkSize = options.chunkSize || 1000;
    const cols = options.columns || '*';
    const cacheKey = `${options.shopId || 'all'}::${cols}`;
    const cached = this.catalogCache.get(cacheKey);
    if (!options.forceRefresh && cached && (Date.now() - cached.ts) < this.CACHE_TTL_MS) {
      return cached.data;
    }

    let firstQuery = sb
      .from('products')
      .select(cols, { count: 'exact' })
      .eq('active', true);

    if (options.shopId) firstQuery = firstQuery.eq('shop_id', options.shopId);

    const { data: firstData, count, error: firstErr } = await firstQuery
      .order('id', { ascending: true })
      .range(0, chunkSize - 1);

    if (firstErr) throw firstErr;
    const firstRows = (firstData || []) as unknown as Product[];
    const total = count ?? firstRows.length;

    if (total <= chunkSize || firstRows.length < chunkSize) {
      this.catalogCache.set(cacheKey, { data: firstRows, ts: Date.now() });
      return firstRows;
    }

    const offsets: number[] = [];
    for (let offset = chunkSize; offset < total; offset += chunkSize) {
      offsets.push(offset);
    }

    const allProducts: Product[] = [...firstRows];
    const CONCURRENCY = 6;
    for (let i = 0; i < offsets.length; i += CONCURRENCY) {
      const batch = offsets.slice(i, i + CONCURRENCY);
      const batchResults = await Promise.all(
        batch.map(async (offset) => {
          let q = sb
            .from('products')
            .select(cols)
            .eq('active', true);
          if (options.shopId) q = q.eq('shop_id', options.shopId);
          const { data, error } = await q
            .order('id', { ascending: true })
            .range(offset, offset + chunkSize - 1);
          if (error) throw error;
          return (data || []) as unknown as Product[];
        })
      );
      for (const rows of batchResults) {
        allProducts.push(...rows);
      }
    }

    this.catalogCache.set(cacheKey, { data: allProducts, ts: Date.now() });
    return allProducts;
  }

  /**
   * Gets single product by ID
   */
  static async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await sb
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data as Product | null;
  }
}
