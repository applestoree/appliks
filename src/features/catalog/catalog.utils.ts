import type { Product } from './catalog.types';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export interface CatalogFilterState {
  search: string;
  productType: string;
  brand: string;
  sort: SortOption;
}

export function formatMYR(amount: number, currency = 'MYR'): string {
  const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  return new Intl.NumberFormat('en-MY', {
    style: 'currency',
    currency: currency || 'MYR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function getEffectivePrice(product: Product): number {
  if (
    typeof product.sale_price === 'number' &&
    Number.isFinite(product.sale_price) &&
    product.sale_price >= 0
  ) {
    return product.sale_price;
  }
  return Number.isFinite(product.price) && product.price >= 0 ? product.price : 0;
}

export function hasActiveSalePrice(product: Product): boolean {
  return (
    typeof product.sale_price === 'number' &&
    Number.isFinite(product.sale_price) &&
    product.sale_price >= 0 &&
    product.sale_price < product.price
  );
}

export function getProductImages(product: Product): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  if (product.image_link && product.image_link.trim()) {
    seen.add(product.image_link.trim());
    list.push(product.image_link.trim());
  }
  if (Array.isArray(product.additional_image_links)) {
    for (const url of product.additional_image_links) {
      const trimmed = typeof url === 'string' ? url.trim() : '';
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        list.push(trimmed);
      }
    }
  }
  return list;
}

export function getVariantGroupProducts(allProducts: Product[], product: Product): Product[] {
  if (!product.item_group_id) return [product];
  const group = allProducts.filter((item) => item.item_group_id === product.item_group_id);
  return group.length > 0 ? group : [product];
}

export function extractCatalogFacets(products: Product[]): {
  productTypes: string[];
  brands: string[];
} {
  const types = new Set<string>();
  const brands = new Set<string>();
  for (const product of products) {
    if (product.product_type?.trim()) types.add(product.product_type.trim());
    if (product.brand?.trim()) brands.add(product.brand.trim());
  }
  return {
    productTypes: Array.from(types).sort((a, b) => a.localeCompare(b)),
    brands: Array.from(brands).sort((a, b) => a.localeCompare(b)),
  };
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterState,
): Product[] {
  const query = filters.search.trim().toLowerCase();
  const filtered = products.filter((product) => {
    if (filters.productType && product.product_type?.trim() !== filters.productType) {
      return false;
    }
    if (filters.brand && product.brand?.trim() !== filters.brand) {
      return false;
    }
    if (!query) return true;
    const haystack = [
      product.title,
      product.description,
      product.brand,
      product.product_type,
      product.color,
      product.size,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(query);
  });

  if (filters.sort === 'featured') {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    if (filters.sort === 'price-asc') {
      return getEffectivePrice(a) - getEffectivePrice(b);
    }
    if (filters.sort === 'price-desc') {
      return getEffectivePrice(b) - getEffectivePrice(a);
    }
    const timeA = Date.parse(a.created_at || '') || 0;
    const timeB = Date.parse(b.created_at || '') || 0;
    return timeB - timeA;
  });
}
