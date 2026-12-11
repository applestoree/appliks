export interface Product {
  id: string;
  item_group_id: string | null;
  product_type: string | null;
  title: string;
  color: string | null;
  image_link: string | null;
  size: string | null;
  price: number;
  description: string | null;
  brand: string | null;
  currency: string;
  sale_price: number | null;
  sale_price_effective_date: string | null;
  availability: string;
  condition: string | null;
  link: string | null;
  additional_image_links: string[] | null;
  mpn: string | null;
  gtin: string | null;
  google_product_category: string | null;
  created_at: string;
  updated_at: string;
  last_synced_at: string | null;
  custom_label_0: string | null;
  custom_number_0: number | null;
  custom_data: unknown;
}

export interface ProductsResponse {
  success: boolean;
  data: Product[];
}
