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

  /**
   * Fetches ALL products in batches (chunked pagination) to completely bypass PostgREST's 1,000-row limit.
   * Ensures accurate catalog-wide calculations across all 23,171 items.
   */
  static async getAllProductsChunked(options: {
    shopId?: string;
    chunkSize?: number;
    columns?: string;
  } = {}): Promise<Product[]> {
    const chunkSize = options.chunkSize || 1000;
    const cols = options.columns || '*';
    let offset = 0;
    const allProducts: Product[] = [];

    while (true) {
      let query = sb
        .from('products')
        .select(cols)
        .eq('active', true);

      if (options.shopId) query = query.eq('shop_id', options.shopId);

      query = query
        .order('id', { ascending: true })
        .range(offset, offset + chunkSize - 1);

      const { data, error } = await query;
      if (error) throw error;

      if (!data || data.length === 0) break;
      allProducts.push(...(data as unknown as Product[]));

      if (data.length < chunkSize) break;
      offset += chunkSize;
    }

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
