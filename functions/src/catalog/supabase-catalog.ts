export interface CatalogProduct {
  id: string;
  item_group_id: string | null;
  product_type: string | null;
  title: string;
  color: string | null;
  image_link: string | null;
  size: string | null;
  price: number;
  currency: string;
  sale_price: number | null;
  availability: string;
}

const DEFAULT_PRODUCTS_API_URL =
  'https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products';

export async function fetchAuthoritativeCatalog(): Promise<CatalogProduct[]> {
  const url = process.env.PRODUCTS_API_URL || DEFAULT_PRODUCTS_API_URL;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Catalog fetch failed with HTTP ${response.status}`);
  }
  const json = (await response.json()) as { success?: boolean; data?: CatalogProduct[] };
  if (!json.success || !Array.isArray(json.data)) {
    throw new Error('Invalid catalog payload from Supabase');
  }
  return json.data;
}

export function resolveUnitPrice(product: CatalogProduct): number {
  const raw = typeof product.sale_price === 'number' && product.sale_price >= 0 ? product.sale_price : product.price;
  return Math.round(raw * 100) / 100;
}
