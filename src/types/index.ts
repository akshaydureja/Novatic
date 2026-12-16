export interface ProductImage {
  id: number;
  src: string;
  thumbnail: string;
  alt: string;
  name: string;
}

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  link?: string;
  count?: number;
  description?: string;
  image?: ProductImage | null;
}

export interface ProductAttributeTerm {
  id: number;
  name: string;
  slug: string;
}

export interface ProductAttribute {
  id: number;
  name: string;
  taxonomy?: string | null;
  has_variations?: boolean;
  terms: ProductAttributeTerm[];
}

export interface VariationAttribute {
  name: string;
  value: string;
}

export interface ProductVariation {
  id: number;
  attributes: VariationAttribute[];
}

export interface ProductPrices {
  price: string;
  regular_price: string;
  sale_price: string;
  price_range?: {
    min_amount: string;
    max_amount: string;
  };
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_decimal_separator?: string;
  currency_thousand_separator?: string;
  currency_prefix?: string;
  currency_suffix?: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  parent: number;
  type: string;
  variation?: string;
  permalink: string;
  sku: string;
  short_description: string;
  description: string;
  on_sale: boolean;
  prices: ProductPrices;
  price_html?: string;
  average_rating: string;
  review_count: number;
  images: ProductImage[];
  categories: ProductCategory[];
  tags: Array<{ id: number; name: string; slug: string }>;
  attributes: ProductAttribute[];
  variations: ProductVariation[];
  has_options: boolean;
  is_purchasable: boolean;
  is_in_stock: boolean;
}

export interface ProductsResponse {
  products: Product[];
  totalPages: number;
  totalProducts: number;
}

export interface ProductFilters {
  page?: number;
  perPage?: number;
  category?: number | string;
  search?: string;
  orderby?: 'date' | 'price' | 'popularity' | 'title';
  order?: 'asc' | 'desc';
}

// ----------------------------------------------------
// STORE API CART & CHECKOUT TYPES
// ----------------------------------------------------

export interface StoreCartItemVariation {
  attribute: string;
  value: string;
}

export interface StoreCartItemPrices {
  price: string;
  regular_price: string;
  sale_price: string;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_prefix?: string;
  currency_suffix?: string;
}

export interface StoreCartItemTotals {
  line_subtotal: string;
  line_subtotal_tax: string;
  line_total: string;
  line_total_tax: string;
  currency_minor_unit: number;
  currency_symbol: string;
}

export interface StoreCartItem {
  key: string;
  id: number; // Product or variation ID
  type: string;
  name: string;
  short_description?: string;
  description?: string;
  sku?: string;
  permalink: string;
  images: ProductImage[];
  variation: StoreCartItemVariation[];
  prices: StoreCartItemPrices;
  totals: StoreCartItemTotals;
  quantity: number;
  quantity_limits?: {
    minimum: number;
    maximum: number;
    multiple_of: number;
    editable: boolean;
  };
}

export interface StoreCartTotals {
  total_items: string;
  total_items_tax: string;
  total_fees: string;
  total_fees_tax: string;
  total_discount: string;
  total_discount_tax: string;
  total_shipping: string | null;
  total_shipping_tax: string | null;
  total_price: string;
  total_tax: string;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_prefix?: string;
  currency_suffix?: string;
}

export interface StoreShippingRate {
  rate_id: string;
  name: string;
  description?: string;
  delivery_time?: string;
  price: string;
  taxes?: string;
  instance_id?: number;
  method_id?: string;
  selected: boolean;
  currency_code?: string;
  currency_symbol: string;
  currency_minor_unit: number;
}

export interface StoreShippingPackage {
  package_id: number;
  name: string;
  destination: {
    address_1: string;
    address_2: string;
    city: string;
    state: string;
    postcode: string;
    country: string;
  };
  shipping_rates: StoreShippingRate[];
}

export interface StoreCartAddress {
  first_name: string;
  last_name: string;
  company?: string;
  address_1: string;
  address_2?: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface StoreCart {
  items: StoreCartItem[];
  coupons: unknown[];
  fees: unknown[];
  totals: StoreCartTotals;
  shipping_address?: StoreCartAddress;
  billing_address?: StoreCartAddress;
  needs_payment: boolean;
  needs_shipping: boolean;
  shipping_rates: StoreShippingPackage[];
  items_count: number;
  items_weight?: number;
  payment_methods?: string[];
  errors?: Array<{ code: string; message: string }>;
}

export interface CheckoutAddress {
  first_name: string;
  last_name: string;
  company?: string;
  address_1: string;
  address_2?: string;
  city: string;
  state: string;
  postcode: string;
  country: string; // 'IN'
  phone: string;
  email?: string; // required for billing
}

export interface CheckoutPayload {
  billing_address: CheckoutAddress & { email: string };
  shipping_address: CheckoutAddress;
  customer_note?: string;
  payment_method: string; // 'phonepe' | 'cod'
  payment_data: unknown[]; // empty array []
}

export interface PaymentResult {
  payment_status: 'success' | 'failure' | 'pending' | string;
  payment_details?: Array<{ key: string; value: string }>;
  redirect_url?: string;
}

export interface CheckoutResponse {
  order_id: number;
  order_key: string;
  status?: string;
  customer_id?: number;
  payment_result: PaymentResult;
  billing_address?: CheckoutAddress;
  shipping_address?: CheckoutAddress;
}

export interface StoreOrderItem {
  id: number;
  name: string;
  quantity: number;
  prices: {
    price: string;
    regular_price?: string;
    sale_price?: string;
    currency_code?: string;
    currency_symbol: string;
    currency_minor_unit: number;
  };
  totals: {
    line_total: string;
    currency_symbol: string;
    currency_minor_unit: number;
  };
  variation?: Array<{ attribute: string; value: string }>;
  images?: ProductImage[];
}

export interface StoreOrder {
  id: number;
  order_key?: string;
  status: 'pending' | 'processing' | 'on-hold' | 'completed' | 'cancelled' | 'refunded' | 'failed' | string;
  currency: string;
  currency_symbol: string;
  currency_minor_unit: number;
  prices: {
    total_items: string;
    total_shipping: string;
    total_discount: string;
    total_tax: string;
    total_price: string;
    currency_symbol: string;
    currency_minor_unit: number;
  };
  billing_address: CheckoutAddress;
  shipping_address: CheckoutAddress;
  items: StoreOrderItem[];
  payment_method?: string;
  payment_method_title?: string;
  customer_note?: string;
  date_created?: string;
}

// Complete Indian States & Union Territories for WooCommerce 'IN'
export const INDIAN_STATES: Array<{ code: string; name: string }> = [
  { code: 'AP', name: 'Andhra Pradesh' },
  { code: 'AR', name: 'Arunachal Pradesh' },
  { code: 'AS', name: 'Assam' },
  { code: 'BR', name: 'Bihar' },
  { code: 'CT', name: 'Chhattisgarh' },
  { code: 'DL', name: 'Delhi' },
  { code: 'GA', name: 'Goa' },
  { code: 'GJ', name: 'Gujarat' },
  { code: 'HR', name: 'Haryana' },
  { code: 'HP', name: 'Himachal Pradesh' },
  { code: 'JK', name: 'Jammu and Kashmir' },
  { code: 'JH', name: 'Jharkhand' },
  { code: 'KA', name: 'Karnataka' },
  { code: 'KL', name: 'Kerala' },
  { code: 'LA', name: 'Ladakh' },
  { code: 'MP', name: 'Madhya Pradesh' },
  { code: 'MH', name: 'Maharashtra' },
  { code: 'MN', name: 'Manipur' },
  { code: 'ML', name: 'Meghalaya' },
  { code: 'MZ', name: 'Mizoram' },
  { code: 'NL', name: 'Nagaland' },
  { code: 'OR', name: 'Odisha' },
  { code: 'PB', name: 'Punjab' },
  { code: 'RJ', name: 'Rajasthan' },
  { code: 'SK', name: 'Sikkim' },
  { code: 'TN', name: 'Tamil Nadu' },
  { code: 'TS', name: 'Telangana' },
  { code: 'TR', name: 'Tripura' },
  { code: 'UK', name: 'Uttarakhand' },
  { code: 'UP', name: 'Uttar Pradesh' },
  { code: 'WB', name: 'West Bengal' },
  { code: 'AN', name: 'Andaman and Nicobar Islands' },
  { code: 'CH', name: 'Chandigarh' },
  { code: 'DN', name: 'Dadra and Nagar Haveli and Daman and Diu' },
  { code: 'LD', name: 'Lakshadweep' },
  { code: 'PY', name: 'Puducherry' },
];
