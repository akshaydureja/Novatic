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

export const STORE_API_BASE = 'https://novaticfurniture.com/wp-json/wc/store/v1';

/**
 * Store API base URL.
 * Deployed on Hostinger or running locally, all requests route through /api/wc,
 * which is served by Express locally and proxied via .htaccess & api.php on Hostinger.
 * If /api/wc ever 404s, storeApiFetch automatically falls back to direct Store API.
 */
export function getBaseApiUrl(): string {
  if (typeof window === 'undefined') {
    return STORE_API_BASE;
  }
  return '/api/wc';
}

export const BASE_URL = getBaseApiUrl();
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
 * - Supports direct Store API on deployed sites (Hostinger, etc.) and auto-recovers from proxy 404s.
 */
async function storeApiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const base = getBaseApiUrl();
  let url = endpoint;

  if (!url.startsWith('http')) {
    if (base.startsWith('http')) {
      const clean = url.startsWith('/') ? url : `/${url}`;
      url = `${base}${clean}`;
    } else {
      url = `${base}${url.startsWith('/') ? '' : '/'}${url}`;
    }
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

    // Auto-fallback: if the relative proxy /api/wc fails with 404 (e.g. running on static server),
    // automatically fallback to direct WooCommerce Store API
    if (res.status === 404 && url.includes('/api/wc')) {
      const fallbackUrl = url.replace(/.*\/api\/wc/, STORE_API_BASE);
      console.warn(`Proxy /api/wc returned 404, falling back to direct Store API: ${fallbackUrl}`);
      res = await fetch(fallbackUrl, {
        ...options,
        method,
        headers,
      });
    }
  } catch (netErr: unknown) {
    // If local proxy failed completely, try direct Store API
    if (url.includes('/api/wc')) {
      const fallbackUrl = url.replace(/.*\/api\/wc/, STORE_API_BASE);
      try {
        res = await fetch(fallbackUrl, {
          ...options,
          method,
          headers,
        });
      } catch {
        const msg = netErr instanceof Error ? netErr.message : String(netErr);
        throw new Error(`Network failure reaching ${endpoint}: ${msg}`);
      }
    } else {
      const msg = netErr instanceof Error ? netErr.message : String(netErr);
      throw new Error(`Network failure reaching ${endpoint}: ${msg}`);
    }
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
  const baseEndpoint = getBaseApiUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  if (baseEndpoint.startsWith('http')) {
    return new URL(`${baseEndpoint}${cleanPath}`);
  }

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:3000';
  return new URL(`${baseEndpoint}${cleanPath}`, origin);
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

export async function getProduct(slugOrId: number | string): Promise<Product> {
  const isNumeric = typeof slugOrId === 'number' || /^\d+$/.test(String(slugOrId).trim());
  const cacheKey = `product_${slugOrId}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as Product;
  }

  if (isNumeric) {
    const res = await storeApiFetch(`/products/${slugOrId}`);
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error(`Product #${slugOrId} was not found.`);
      }
      throw new Error(`Store API returned HTTP ${res.status}: ${res.statusText}`);
    }

    const product: Product = await res.json();
    memoryCache.set(cacheKey, { data: product, timestamp: Date.now() });
    if (product.slug) {
      memoryCache.set(`product_${product.slug}`, { data: product, timestamp: Date.now() });
    }
    return product;
  }

  // Otherwise, it's an SEO slug! Fetch via /products?slug=...
  const url = buildApiUrl('/products');
  url.searchParams.set('slug', String(slugOrId).trim());
  url.searchParams.set('per_page', '1');

  const res = await storeApiFetch(url.toString());
  if (!res.ok) {
    throw new Error(`Store API returned HTTP ${res.status}: ${res.statusText}`);
  }

  const products: Product[] = await res.json();
  if (!products || products.length === 0) {
    throw new Error(`Product "${slugOrId}" was not found.`);
  }

  const product = products[0];
  memoryCache.set(cacheKey, { data: product, timestamp: Date.now() });
  memoryCache.set(`product_${product.id}`, { data: product, timestamp: Date.now() });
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
