import {
  Product,
  ProductCategory,
  ProductsResponse,
  ProductFilters,
  StoreCart,
  CheckoutPayload,
  CheckoutResponse,
  StoreOrder,
} from '../types';
import { decodeHtml } from '../utils/formatters';

export const BASE_URL = '/api/wc';
export const PAYMENT_METHOD_ID = 'phonepe';

const CART_TOKEN_STORAGE_KEY = 'novatic_wc_cart_token';
const NONCE_STORAGE_KEY = 'novatic_wc_nonce';

/**
 * Token management for WooCommerce Store API session
 */
export function getStoredCartToken(): string | null {
  try {
    return localStorage.getItem(CART_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredCartToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(CART_TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(CART_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getStoredNonce(): string | null {
  try {
    return localStorage.getItem(NONCE_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredNonce(nonce: string | null): void {
  try {
    if (nonce) {
      localStorage.setItem(NONCE_STORAGE_KEY, nonce);
    } else {
      localStorage.removeItem(NONCE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function resetStoredCartTokens(): void {
  setStoredCartToken(null);
  setStoredNonce(null);
}

/**
 * Universal Store API fetch wrapper.
 * - Injects Cart-Token on every request.
 * - Injects Nonce on mutating requests (POST, PUT, DELETE, PATCH).
 * - Extracts and saves updated Cart-Token and Nonce from response headers.
 * - Routes via backend proxy /api/wc to bypass CORS header hiding.
 */
async function storeApiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  let url = endpoint;
  if (url.startsWith('https://novaticfurniture.com/wp-json/wc/store/v1')) {
    url = url.replace('https://novaticfurniture.com/wp-json/wc/store/v1', '/api/wc');
  } else if (!url.startsWith('http') && !url.startsWith('/api/wc')) {
    url = `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  const method = (options.method || 'GET').toUpperCase();

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Attach Cart-Token if available
  const cartToken = getStoredCartToken();
  if (cartToken) {
    headers['Cart-Token'] = cartToken;
  }

  // Attach Nonce for mutating requests (POST, PUT, DELETE, PATCH)
  if (method !== 'GET' && method !== 'HEAD') {
    const nonce = getStoredNonce();
    if (nonce) {
      headers['Nonce'] = nonce;
    }
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      method,
      headers,
    });
  } catch (netErr: unknown) {
    const msg = netErr instanceof Error ? netErr.message : String(netErr);
    console.error('Store API network/proxy error:', netErr);
    throw new Error(
      `Network connection failure when reaching ${endpoint}: ${msg}. Please verify internet access.`
    );
  }

  // Capture updated Cart-Token and Nonce from response headers
  const newCartToken =
    res.headers.get('Cart-Token') ||
    res.headers.get('cart-token');
  if (newCartToken) {
    setStoredCartToken(newCartToken);
  }

  const newNonce =
    res.headers.get('Nonce') ||
    res.headers.get('nonce');
  if (newNonce) {
    setStoredNonce(newNonce);
  }

  return res;
}

// -----------------------------------------------------------------
// STORE API CART METHODS
// -----------------------------------------------------------------

/**
 * Fetch current cart session from WooCommerce Store API
 */
export async function getCart(): Promise<StoreCart> {
  const res = await storeApiFetch('/cart');
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData.message || `Failed to fetch cart from server (HTTP ${res.status}: ${res.statusText})`
    );
  }
  return res.json();
}

function buildApiUrl(path: string): URL {
  const base =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:3000';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return new URL(`${BASE_URL}${cleanPath}`, base);
}

/**
 * Add an item to the server-side Store API cart
 */
export async function addCartItem(
  id: number,
  quantity = 1,
  variation?: Array<{ attribute: string; value: string }>
): Promise<StoreCart> {
  // First ensure we have a fresh nonce if we don't have one yet
  if (!getStoredNonce()) {
    try {
      await getCart();
    } catch {
      // Continue anyway
    }
  }

  const body: Record<string, unknown> = {
    id,
    quantity,
  };

  if (variation && variation.length > 0) {
    body.variation = variation;
  }

  let res = await storeApiFetch('/cart/add-item', {
    method: 'POST',
    body: JSON.stringify(body),
  });

  // If WooCommerce reports missing or invalid nonce, automatically refresh cart session once and retry
  if (!res.ok) {
    const cloned = res.clone();
    const errData = await cloned.json().catch(() => ({}));
    const msg = String(errData.message || errData.code || '');
    if (
      errData.code === 'woocommerce_rest_missing_nonce' ||
      msg.toLowerCase().includes('nonce')
    ) {
      setStoredNonce(null);
      await getCart().catch(() => {});
      res = await storeApiFetch('/cart/add-item', {
        method: 'POST',
        body: JSON.stringify(body),
      });
    }
  }

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    const rawMsg = errData.message || `Failed to add product #${id} to cart (HTTP ${res.status})`;
    throw new Error(decodeHtml(rawMsg));
  }

  return res.json();
}

/**
 * Update quantity of a cart item
 */
export async function updateCartItem(
  key: string,
  quantity: number
): Promise<StoreCart> {
  const res = await storeApiFetch('/cart/update-item', {
    method: 'POST',
    body: JSON.stringify({ key, quantity }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData.message || `Failed to update cart item (HTTP ${res.status})`
    );
  }

  return res.json();
}

/**
 * Remove an item from the cart by item key
 */
export async function removeCartItem(key: string): Promise<StoreCart> {
  const res = await storeApiFetch('/cart/remove-item', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData.message || `Failed to remove cart item (HTTP ${res.status})`
    );
  }

  return res.json();
}

/**
 * Select a shipping rate for a package
 */
export async function selectShippingRate(
  packageId: number,
  rateId: string
): Promise<StoreCart> {
  const res = await storeApiFetch('/cart/select-shipping-rate', {
    method: 'POST',
    body: JSON.stringify({ package_id: packageId, rate_id: rateId }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData.message || `Failed to select shipping rate (HTTP ${res.status})`
    );
  }

  return res.json();
}

/**
 * Clear all items from store cart
 */
export async function clearStoreCart(): Promise<StoreCart> {
  const cart = await getCart();
  if (cart.items && cart.items.length > 0) {
    for (const it of cart.items) {
      try {
        await removeCartItem(it.key);
      } catch {
        // continue removing others
      }
    }
  }
  return getCart();
}

// -----------------------------------------------------------------
// STORE API CHECKOUT & ORDER METHODS
// -----------------------------------------------------------------

export interface CheckoutErrorDetails {
  message: string;
  code?: string;
  status?: number;
  params?: Record<string, string>;
}

/**
 * Place native order via POST /checkout
 */
export async function placeOrder(
  payload: CheckoutPayload
): Promise<CheckoutResponse> {
  // Ensure we have current nonce
  if (!getStoredNonce()) {
    try {
      await getCart();
    } catch {
      // Continue
    }
  }

  let res = await storeApiFetch('/checkout', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  // If nonce expired, refresh and retry once
  if (!res.ok) {
    const cloned = res.clone();
    const errData = await cloned.json().catch(() => ({}));
    const msg = String(errData.message || errData.code || '');
    if (
      errData.code === 'woocommerce_rest_missing_nonce' ||
      msg.toLowerCase().includes('nonce')
    ) {
      setStoredNonce(null);
      await getCart().catch(() => {});
      res = await storeApiFetch('/checkout', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const errorDetails: CheckoutErrorDetails = {
      message: decodeHtml(data.message) || `Order could not be placed (HTTP ${res.status})`,
      code: data.code,
      status: res.status,
      params: data.data?.params,
    };
    const err = new Error(errorDetails.message) as Error & { details: CheckoutErrorDetails };
    err.details = errorDetails;
    throw err;
  }

  return data as CheckoutResponse;
}

/**
 * Retrieve order details via GET /order/{id}?key={order_key}&billing_email={email}
 */
export async function getOrder(
  id: number | string,
  orderKey: string,
  billingEmail: string
): Promise<StoreOrder> {
  const url = buildApiUrl(`/order/${id}`);
  if (orderKey) {
    url.searchParams.set('key', orderKey);
  }
  if (billingEmail) {
    url.searchParams.set('billing_email', billingEmail);
  }

  const res = await storeApiFetch(url.toString(), {
    method: 'GET',
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData.message || `Failed to fetch order #${id} (HTTP ${res.status})`
    );
  }

  return res.json();
}

// -----------------------------------------------------------------
// CATALOG PRODUCTS & CATEGORIES
// -----------------------------------------------------------------

const memoryCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL_MS = 3 * 60 * 1000;

export async function getProducts(
  filters: ProductFilters = {}
): Promise<ProductsResponse> {
  const {
    page = 1,
    perPage = 24,
    category,
    search,
    orderby = 'date',
    order = 'desc',
    color,
  } = filters;

  const url = buildApiUrl('/products');
  url.searchParams.set('per_page', String(perPage));
  url.searchParams.set('page', String(page));

  if (category !== undefined && category !== '' && category !== 'all') {
    url.searchParams.set('category', String(category));
  }

  if (search && search.trim()) {
    url.searchParams.set('search', search.trim());
  }

  url.searchParams.set('orderby', orderby);
  url.searchParams.set('order', order);

  if (color && color.trim()) {
    url.searchParams.set('attributes[0][attribute]', 'pa_color');
    url.searchParams.set('attributes[0][slug]', color.toLowerCase().trim());
  }

  const cacheKey = `products_${url.search}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as ProductsResponse;
  }

  const res = await storeApiFetch(url.toString());
  if (!res.ok) {
    throw new Error(`Catalog API returned HTTP ${res.status}: ${res.statusText}`);
  }

  const totalPagesHeader =
    res.headers.get('X-WP-TotalPages') || res.headers.get('x-wp-totalpages');
  const totalCountHeader =
    res.headers.get('X-WP-Total') || res.headers.get('x-wp-total');

  const totalPages = totalPagesHeader ? parseInt(totalPagesHeader, 10) : 1;
  const totalProducts = totalCountHeader ? parseInt(totalCountHeader, 10) : 0;

  const products: Product[] = await res.json();
  const result: ProductsResponse = {
    products,
    totalPages: isNaN(totalPages) ? 1 : totalPages,
    totalProducts: isNaN(totalProducts) ? products.length : totalProducts,
  };

  memoryCache.set(cacheKey, { data: result, timestamp: Date.now() });
  return result;
}

export async function getProduct(id: number | string): Promise<Product> {
  const cacheKey = `product_${id}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as Product;
  }

  const res = await storeApiFetch(`/products/${id}`);
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(`Product #${id} was not found.`);
    }
    throw new Error(`Store API returned HTTP ${res.status}: ${res.statusText}`);
  }

  const product: Product = await res.json();
  memoryCache.set(cacheKey, { data: product, timestamp: Date.now() });
  return product;
}

export async function getCategories(): Promise<ProductCategory[]> {
  const cacheKey = 'categories_all';
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as ProductCategory[];
  }

  const res = await storeApiFetch('/products/categories?per_page=100');
  if (!res.ok) {
    throw new Error(`Store API returned HTTP ${res.status}: ${res.statusText}`);
  }

  const categories: ProductCategory[] = await res.json();
  const sorted = categories.filter((c) => (c.count ?? 0) > 0);

  memoryCache.set(cacheKey, { data: sorted, timestamp: Date.now() });
  return sorted;
}
