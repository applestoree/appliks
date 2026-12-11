import type { Product, ProductsResponse } from './catalog.types';

const PRODUCTS_API_URL =
  import.meta.env.VITE_PRODUCTS_API_URL ??
  'https://axednjikcambzbkxyqpp.supabase.co/functions/v1/app-get-products';

export async function getProducts(signal?: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_API_URL, { signal });
  if (!response.ok) {
    throw new Error(`Gagal mengambil produk (HTTP ${response.status}).`);
  }

  const result = (await response.json()) as ProductsResponse;
  if (!result.success || !Array.isArray(result.data)) {
    throw new Error('Respons katalog produk tidak valid.');
  }
  return result.data;
}
