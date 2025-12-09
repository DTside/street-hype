export interface Variant {
  id: string;
  product_id: string;
  size_us: number;
  stock_quantity: number;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  image_url: string;
  gallery_urls: string[];
  description: string;
  variants: Variant[];
}