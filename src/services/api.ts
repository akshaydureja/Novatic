import {
  Product,
  ProductCategory,
  ProductsResponse,
  ProductFilters,
  StoreCart,
  StoreCartItem,
  CheckoutPayload,
  CheckoutResponse,
  StoreOrder,
} from '../types';
import { decodeHtml } from '../utils/formatters';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '../data/fallbackCatalog';

export const STORE_API_BASE = 'https://novaticfurniture.com/wp-json/wc/store/v1';

/**
 * Store API base URL.
 * Deployed on Hostinger or running locally, all requests route through /api/wc,
 * which is served by Express locally and proxied via .htaccess & api.php on Hostinger.
 * If /api/wc ever 404s on a static server, storeApiFetch automatically falls back to direct Store API.
 */
export function getBaseApiUrl(): string {
  if (typeof window === 'undefined') {
    return STORE_API_BASE;
  }
  return '/api/wc';
}

export const BASE_URL = getBaseApiUrl();
export const PAYMENT_METHOD_ID = 'phonepe';
export const COD_PAYMENT_METHOD_ID = 'cod';

const CART_TOKEN_STORAGE_KEY = 'novatic_wc_cart_token';
const NONCE_STORAGE_KEY = 'novatic_wc_nonce';
const LOCAL_CART_STORAGE_KEY = 'novatic_local_fallback_cart';

// Brief circuit breaker so we do not spam failing requests when upstream wc/store/v1 is disabled
let storeApiUnavailableUntil = 0;
const STORE_API_RETRY_MS = 60 * 1000;

function markStoreApiUnavailable(): void {
  storeApiUnavailableUntil = Date.now() + STORE_API_RETRY_MS;
}

function isStoreApiMarkedUnavailable(): boolean {
  return Date.now() < storeApiUnavailableUntil;
}

function createUnavailableResponse(): Response {
  return new Response(
    JSON.stringify({
      code: 'rest_no_route',
      fallback: true,
      message: 'WooCommerce Store API is temporarily unavailable',
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'X-Store-Api-Unavailable': 'true',
      },
    }
  );
}

async function isStoreApiUnavailable(res: Response): Promise<boolean> {
  if (
    res.headers.get('X-Store-Api-Unavailable') === 'true' ||
    res.headers.get('x-store-api-unavailable') === 'true'
  ) {
    markStoreApiUnavailable();
    return true;
  }

  if (res.status === 502 || res.status === 503 || res.status === 504) {
    markStoreApiUnavailable();
    return true;
  }

  if (res.status === 404) {
    const bodyText = await res.clone().text().catch(() => '');
    if (bodyText.includes('rest_no_route') || !bodyText.includes('woocommerce_rest_')) {
      markStoreApiUnavailable();
      return true;
    }
  }

  return false;
}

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

// -----------------------------------------------------------------
// LOCAL FALLBACK CART (when upstream Store API /cart is offline)
// -----------------------------------------------------------------

function createEmptyStoreCart(): StoreCart {
  return {
    items: [],
    coupons: [],
    fees: [],
    totals: {
      total_items: '0',
      total_items_tax: '0',
      total_fees: '0',
      total_fees_tax: '0',
      total_discount: '0',
      total_discount_tax: '0',
      total_shipping: '0',
      total_shipping_tax: '0',
      total_price: '0',
      total_tax: '0',
      currency_code: 'INR',
      currency_symbol: '₹',
      currency_minor_unit: 2,
    },
    needs_payment: true,
    needs_shipping: true,
    shipping_rates: [
      {
        package_id: 0,
        name: 'Shipping',
        destination: {
          address_1: '',
          address_2: '',
          city: '',
          state: 'DL',
          postcode: '',
          country: 'IN',
        },
        shipping_rates: [
          {
            rate_id: 'free_shipping:1',
            name: 'Free Pan-India Delivery',
            description: 'Dispatched within 24–48 business hours',
            delivery_time: '3–5 Business Days',
            price: '0',
            selected: true,
            currency_code: 'INR',
            currency_symbol: '₹',
            currency_minor_unit: 2,
          },
        ],
      },
    ],
    items_count: 0,
    payment_methods: [PAYMENT_METHOD_ID, COD_PAYMENT_METHOD_ID],
  };
}

function recalculateLocalCart(cart: StoreCart): StoreCart {
  let totalMinor = 0;
  let totalCount = 0;

  const updatedItems: StoreCartItem[] = cart.items.map((item) => {
    const unitMinor = Number(item.prices.price) || 0;
    const lineMinor = unitMinor * item.quantity;
    totalMinor += lineMinor;
    totalCount += item.quantity;

    return {
      ...item,
      totals: {
        ...item.totals,
        line_subtotal: String(lineMinor),
        line_total: String(lineMinor),
      },
    };
  });

  return {
    ...cart,
    items: updatedItems,
    items_count: totalCount,
    totals: {
      ...cart.totals,
      total_items: String(totalMinor),
      total_price: String(totalMinor),
    },
  };
}

function loadLocalCart(): StoreCart {
  try {
    const raw = localStorage.getItem(LOCAL_CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoreCart;
      if (parsed && Array.isArray(parsed.items)) {
        return recalculateLocalCart(parsed);
      }
    }
  } catch {
    // Ignore storage parse error
  }
  return createEmptyStoreCart();
}

function saveLocalCart(cart: StoreCart): StoreCart {
  const recalculated = recalculateLocalCart(cart);
  try {
    localStorage.setItem(LOCAL_CART_STORAGE_KEY, JSON.stringify(recalculated));
  } catch {
    // Ignore storage write error
  }
  return recalculated;
}

function localAddCartItem(
  id: number,
  quantity = 1,
  variation?: Array<{ attribute: string; value: string }>
): StoreCart {
  const cart = loadLocalCart();
  const catalogProduct =
    FALLBACK_PRODUCTS.find((p) => p.id === id) ||
    FALLBACK_PRODUCTS.find((p) => p.variations?.some((v) => v.id === id));

  if (!catalogProduct) {
    throw new Error(`Product #${id} could not be found in catalog.`);
  }

  const varSig = variation ? JSON.stringify(variation) : '';
  const itemKey = `local_${id}_${varSig ? btoa(unescape(encodeURIComponent(varSig))).slice(0, 12) : 'default'}`;

  const existingIdx = cart.items.findIndex((it) => it.key === itemKey || it.id === id);
  if (existingIdx >= 0) {
    cart.items[existingIdx] = {
      ...cart.items[existingIdx],
      quantity: cart.items[existingIdx].quantity + quantity,
    };
  } else {
    const unitPrice = catalogProduct.prices.price;
    const newItem: StoreCartItem = {
      key: itemKey,
      id,
      type: catalogProduct.type,
      name: catalogProduct.name,
      short_description: catalogProduct.short_description,
      sku: catalogProduct.sku,
      permalink: catalogProduct.permalink,
      images: catalogProduct.images,
      variation: variation || [],
      prices: {
        price: unitPrice,
        regular_price: catalogProduct.prices.regular_price,
        sale_price: catalogProduct.prices.sale_price,
        currency_code: catalogProduct.prices.currency_code || 'INR',
        currency_symbol: catalogProduct.prices.currency_symbol || '₹',
        currency_minor_unit: catalogProduct.prices.currency_minor_unit ?? 2,
      },
      totals: {
        line_subtotal: String(Number(unitPrice) * quantity),
        line_subtotal_tax: '0',
        line_total: String(Number(unitPrice) * quantity),
        line_total_tax: '0',
        currency_minor_unit: catalogProduct.prices.currency_minor_unit ?? 2,
        currency_symbol: catalogProduct.prices.currency_symbol || '₹',
      },
      quantity,
      quantity_limits: {
        minimum: 1,
        maximum: 99,
        multiple_of: 1,
        editable: true,
      },
    };
    cart.items.push(newItem);
  }

  return saveLocalCart(cart);
}

function localUpdateCartItem(key: string, quantity: number): StoreCart {
  const cart = loadLocalCart();
  if (quantity <= 0) {
    cart.items = cart.items.filter((it) => it.key !== key);
  } else {
    cart.items = cart.items.map((it) => (it.key === key ? { ...it, quantity } : it));
  }
  return saveLocalCart(cart);
}

function localRemoveCartItem(key: string): StoreCart {
  const cart = loadLocalCart();
  cart.items = cart.items.filter((it) => it.key !== key);
  return saveLocalCart(cart);
}

function localSelectShippingRate(packageId: number, rateId: string): StoreCart {
  const cart = loadLocalCart();
  cart.shipping_rates = cart.shipping_rates.map((pkg) =>
    pkg.package_id === packageId
      ? {
          ...pkg,
          shipping_rates: pkg.shipping_rates.map((r) => ({
            ...r,
            selected: r.rate_id === rateId,
          })),
        }
      : pkg
  );
  return saveLocalCart(cart);
}

function localClearCart(): StoreCart {
  return saveLocalCart(createEmptyStoreCart());
}

/**
 * Universal Store API fetch wrapper.
 * - Injects Cart-Token on every request.
 * - Injects Nonce on mutating requests (POST, PUT, DELETE, PATCH).
 * - Extracts and saves updated Cart-Token and Nonce from response headers.
 * - Supports direct Store API on deployed sites (Hostinger, etc.) and auto-recovers from static-server 404s.
 */
async function storeApiFetch(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  if (isStoreApiMarkedUnavailable()) {
    return createUnavailableResponse();
  }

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

    if (
      res.headers.get('X-Store-Api-Unavailable') === 'true' ||
      res.headers.get('x-store-api-unavailable') === 'true'
    ) {
      markStoreApiUnavailable();
      return res;
    }

    // Auto-fallback: if the relative proxy /api/wc itself is missing on a static server
    // (NOT WordPress returning rest_no_route), try direct Store API once.
    if (res.status === 404 && url.includes('/api/wc')) {
      const peek = await res.clone().text().catch(() => '');
      if (peek.includes('rest_no_route')) {
        markStoreApiUnavailable();
        return res;
      }
      const fallbackUrl = url.replace(/.*\/api\/wc/, STORE_API_BASE);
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
        markStoreApiUnavailable();
        return createUnavailableResponse();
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
 * Fetch current cart session from WooCommerce Store API (with local fallback cart)
 */
export async function getCart(): Promise<StoreCart> {
  try {
    const res = await storeApiFetch('/cart');
    if (await isStoreApiUnavailable(res)) {
      return loadLocalCart();
    }
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(
        errData.message || `Failed to fetch cart from server (HTTP ${res.status}: ${res.statusText})`
      );
    }
    return res.json();
  } catch (err) {
    if (isStoreApiMarkedUnavailable()) {
      return loadLocalCart();
    }
    throw err;
  }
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
 * Add an item to the Store API cart (with local fallback cart)
 */
export async function addCartItem(
  id: number,
  quantity = 1,
  variation?: Array<{ attribute: string; value: string }>
): Promise<StoreCart> {
  if (isStoreApiMarkedUnavailable()) {
    return localAddCartItem(id, quantity, variation);
  }

  // First ensure we have a fresh nonce if we don't have one yet
  if (!getStoredNonce()) {
    try {
      await getCart();
    } catch {
      // Continue anyway
    }
  }

  if (isStoreApiMarkedUnavailable()) {
    return localAddCartItem(id, quantity, variation);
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

  if (await isStoreApiUnavailable(res)) {
    return localAddCartItem(id, quantity, variation);
  }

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
      if (await isStoreApiUnavailable(res)) {
        return localAddCartItem(id, quantity, variation);
      }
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
  if (isStoreApiMarkedUnavailable() || key.startsWith('local_')) {
    return localUpdateCartItem(key, quantity);
  }

  const res = await storeApiFetch('/cart/update-item', {
    method: 'POST',
    body: JSON.stringify({ key, quantity }),
  });

  if (await isStoreApiUnavailable(res)) {
    return localUpdateCartItem(key, quantity);
  }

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
  if (isStoreApiMarkedUnavailable() || key.startsWith('local_')) {
    return localRemoveCartItem(key);
  }

  const res = await storeApiFetch('/cart/remove-item', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });

  if (await isStoreApiUnavailable(res)) {
    return localRemoveCartItem(key);
  }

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
  if (isStoreApiMarkedUnavailable()) {
    return localSelectShippingRate(packageId, rateId);
  }

  const res = await storeApiFetch('/cart/select-shipping-rate', {
    method: 'POST',
    body: JSON.stringify({ package_id: packageId, rate_id: rateId }),
  });

  if (await isStoreApiUnavailable(res)) {
    return localSelectShippingRate(packageId, rateId);
  }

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
  if (isStoreApiMarkedUnavailable()) {
    return localClearCart();
  }

  const cart = await getCart();
  if (isStoreApiMarkedUnavailable()) {
    return localClearCart();
  }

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
  if (isStoreApiMarkedUnavailable()) {
    const errorDetails: CheckoutErrorDetails = {
      message:
        'Live online store checkout on novaticfurniture.com is temporarily unavailable. Please place your order directly via WhatsApp at +91 80760 08913 for instant confirmation.',
      code: 'rest_no_route',
      status: 503,
    };
    const err = new Error(errorDetails.message) as Error & { details: CheckoutErrorDetails };
    err.details = errorDetails;
    throw err;
  }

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

  if (await isStoreApiUnavailable(res)) {
    const errorDetails: CheckoutErrorDetails = {
      message:
        'Live online store checkout on novaticfurniture.com is temporarily unavailable. Please place your order directly via WhatsApp at +91 80760 08913 for instant confirmation.',
      code: 'rest_no_route',
      status: 503,
    };
    const err = new Error(errorDetails.message) as Error & { details: CheckoutErrorDetails };
    err.details = errorDetails;
    throw err;
  }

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

  if (await isStoreApiUnavailable(res)) {
    throw new Error('Live order lookup is temporarily unavailable. Contact support at +91 80760 08913.');
  }

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(
      errData.message || `Failed to fetch order #${id} (HTTP ${res.status})`
    );
  }

  return res.json();
}

// -----------------------------------------------------------------
// CATALOG PRODUCTS & CATEGORIES (WITH FALLBACK CATALOG SUPPORT)
// -----------------------------------------------------------------

const memoryCache = new Map<string, { data: unknown; timestamp: number }>();
const CACHE_TTL_MS = 3 * 60 * 1000;
let inFlightCategoriesPromise: Promise<ProductCategory[]> | null = null;

function filterFallbackProducts(filters: ProductFilters = {}): ProductsResponse {
  const {
    page = 1,
    perPage = 24,
    category,
    search,
    orderby = 'date',
    order = 'desc',
  } = filters;

  let filtered = [...FALLBACK_PRODUCTS];

  if (category !== undefined && category !== '' && category !== 'all') {
    const catQuery = String(category).toLowerCase();
    filtered = filtered.filter((p) =>
      p.categories?.some(
        (c) => String(c.id) === catQuery || c.slug.toLowerCase() === catQuery
      )
    );
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((p) => {
      const catNames = p.categories?.map((c) => decodeHtml(c.name).toLowerCase()).join(' ') || '';
      return (
        decodeHtml(p.name).toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        catNames.includes(q)
      );
    });
  }

  const dir = order === 'asc' ? 1 : -1;
  filtered.sort((a, b) => {
    if (orderby === 'price') {
      return (Number(a.prices.price) - Number(b.prices.price)) * dir;
    }
    if (orderby === 'title') {
      return decodeHtml(a.name).localeCompare(decodeHtml(b.name)) * dir;
    }
    if (orderby === 'popularity') {
      return (b.review_count - a.review_count) * dir;
    }
    return 0;
  });

  const totalProducts = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / perPage));
  const start = Math.max(0, (page - 1) * perPage);
  const products = filtered.slice(start, start + perPage);

  return {
    products,
    totalPages,
    totalProducts,
  };
}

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

  if (isStoreApiMarkedUnavailable()) {
    const fallbackResult = filterFallbackProducts(filters);
    memoryCache.set(cacheKey, { data: fallbackResult, timestamp: Date.now() });
    return fallbackResult;
  }

  try {
    const res = await storeApiFetch(url.toString());
    if (await isStoreApiUnavailable(res)) {
      const fallbackResult = filterFallbackProducts(filters);
      memoryCache.set(cacheKey, { data: fallbackResult, timestamp: Date.now() });
      return fallbackResult;
    }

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
  } catch (err) {
    if (isStoreApiMarkedUnavailable()) {
      return filterFallbackProducts(filters);
    }
    console.warn('Catalog API unreachable, using verified catalog fallback:', err);
    markStoreApiUnavailable();
    return filterFallbackProducts(filters);
  }
}

function findFallbackProduct(slugOrId: number | string): Product | undefined {
  const key = String(slugOrId).trim().toLowerCase();
  const numericId = /^\d+$/.test(key) ? Number(key) : null;
  return FALLBACK_PRODUCTS.find(
    (p) => (numericId !== null && p.id === numericId) || p.slug.toLowerCase() === key
  );
}

export async function getProduct(slugOrId: number | string): Promise<Product> {
  const isNumeric = typeof slugOrId === 'number' || /^\d+$/.test(String(slugOrId).trim());
  const cacheKey = `product_${slugOrId}`;
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as Product;
  }

  if (isStoreApiMarkedUnavailable()) {
    const fallbackProd = findFallbackProduct(slugOrId);
    if (fallbackProd) {
      memoryCache.set(cacheKey, { data: fallbackProd, timestamp: Date.now() });
      return fallbackProd;
    }
    throw new Error(`Product "${slugOrId}" was not found.`);
  }

  try {
    if (isNumeric) {
      const res = await storeApiFetch(`/products/${slugOrId}`);
      if (await isStoreApiUnavailable(res)) {
        const fallbackProd = findFallbackProduct(slugOrId);
        if (fallbackProd) {
          memoryCache.set(cacheKey, { data: fallbackProd, timestamp: Date.now() });
          return fallbackProd;
        }
        throw new Error(`Product #${slugOrId} was not found.`);
      }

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
    if (await isStoreApiUnavailable(res)) {
      const fallbackProd = findFallbackProduct(slugOrId);
      if (fallbackProd) {
        memoryCache.set(cacheKey, { data: fallbackProd, timestamp: Date.now() });
        return fallbackProd;
      }
      throw new Error(`Product "${slugOrId}" was not found.`);
    }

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
  } catch (err) {
    const fallbackProd = findFallbackProduct(slugOrId);
    if (fallbackProd && isStoreApiMarkedUnavailable()) {
      return fallbackProd;
    }
    throw err;
  }
}

export async function getCategories(): Promise<ProductCategory[]> {
  const cacheKey = 'categories_all';
  const cached = memoryCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as ProductCategory[];
  }

  if (isStoreApiMarkedUnavailable()) {
    memoryCache.set(cacheKey, { data: FALLBACK_CATEGORIES, timestamp: Date.now() });
    return FALLBACK_CATEGORIES;
  }

  if (inFlightCategoriesPromise) {
    return inFlightCategoriesPromise;
  }

  inFlightCategoriesPromise = (async () => {
    try {
      const res = await storeApiFetch('/products/categories?per_page=100');
      if (await isStoreApiUnavailable(res)) {
        memoryCache.set(cacheKey, { data: FALLBACK_CATEGORIES, timestamp: Date.now() });
        return FALLBACK_CATEGORIES;
      }

      if (!res.ok) {
        throw new Error(`Store API returned HTTP ${res.status}: ${res.statusText}`);
      }

      const categories: ProductCategory[] = await res.json();
      const sorted = Array.isArray(categories)
        ? categories.filter((c) => (c.count ?? 0) > 0)
        : FALLBACK_CATEGORIES;

      const finalCats = sorted.length > 0 ? sorted : FALLBACK_CATEGORIES;
      memoryCache.set(cacheKey, { data: finalCats, timestamp: Date.now() });
      return finalCats;
    } catch (err) {
      console.warn('Categories API unreachable, using verified catalog fallback:', err);
      markStoreApiUnavailable();
      memoryCache.set(cacheKey, { data: FALLBACK_CATEGORIES, timestamp: Date.now() });
      return FALLBACK_CATEGORIES;
    } finally {
      inFlightCategoriesPromise = null;
    }
  })();

  return inFlightCategoriesPromise;
}
