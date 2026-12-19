process.env.DISABLE_HMR = 'true';

import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const WOOCOMMERCE_STORE_BASE = 'https://novaticfurniture.com/wp-json/wc/store/v1';

// Parse JSON request bodies for POST/PUT requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Server-side proxy for WooCommerce Store API:
 * 1. Resolves browser CORS restriction that hides Cart-Token and Nonce response headers.
 * 2. Explicitly exposes Cart-Token, Nonce, X-WP-Total, and X-WP-TotalPages to client JS.
 * 3. Proactively obtains and maintains a valid Nonce for mutating Store API requests (POST, PUT, DELETE, PATCH).
 * 4. Automatically retries if upstream reports missing or invalid nonce.
 * 5. Transparently forwards query parameters and request bodies.
 */

let storeApiUnavailableUntil = 0;
const STORE_API_RETRY_MS = 60 * 1000;

function sendStoreApiUnavailable(res: Response, message = 'WooCommerce Store API is temporarily unavailable') {
  res.setHeader(
    'Access-Control-Expose-Headers',
    'Cart-Token, Nonce, X-WP-Total, X-WP-TotalPages, X-Store-Api-Unavailable'
  );
  res.setHeader('X-Store-Api-Unavailable', 'true');
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json({
    code: 'rest_no_route',
    fallback: true,
    message,
  });
}

async function fetchFreshCartSession(cartToken?: string): Promise<{ nonce: string | null; cartToken: string | null; unavailable?: boolean }> {
  if (Date.now() < storeApiUnavailableUntil) {
    return { nonce: null, cartToken: null, unavailable: true };
  }

  try {
    const h: Record<string, string> = { 'Accept': 'application/json' };
    if (cartToken) {
      h['Cart-Token'] = cartToken;
    }
    const r = await fetch(`${WOOCOMMERCE_STORE_BASE}/cart`, { headers: h });
    if (r.status === 404) {
      const body = await r.text().catch(() => '');
      if (body.includes('rest_no_route')) {
        storeApiUnavailableUntil = Date.now() + STORE_API_RETRY_MS;
        return { nonce: null, cartToken: null, unavailable: true };
      }
    }
    const n = r.headers.get('nonce') || r.headers.get('Nonce');
    const ct = r.headers.get('cart-token') || r.headers.get('Cart-Token');
    return { nonce: n, cartToken: ct };
  } catch (err) {
    console.warn('Could not reach Store API /cart for session:', err instanceof Error ? err.message : err);
    storeApiUnavailableUntil = Date.now() + STORE_API_RETRY_MS;
    return { nonce: null, cartToken: null, unavailable: true };
  }
}

app.all('/api/wc/*', async (req: Request, res: Response) => {
  if (Date.now() < storeApiUnavailableUntil) {
    return sendStoreApiUnavailable(res);
  }

  const subPath = req.url.replace(/^\/api\/wc/, '');
  const targetUrl = `${WOOCOMMERCE_STORE_BASE}${subPath}`;

  const forwardHeaders: Record<string, string> = {
    'Accept': 'application/json',
  };

  if (req.headers['content-type']) {
    forwardHeaders['Content-Type'] = req.headers['content-type'] as string;
  }
  if (req.headers['cart-token']) {
    forwardHeaders['Cart-Token'] = req.headers['cart-token'] as string;
  }
  if (req.headers['nonce']) {
    forwardHeaders['Nonce'] = req.headers['nonce'] as string;
  }

  const isMutating = req.method !== 'GET' && req.method !== 'HEAD';

  // If a mutating Store API request (e.g. POST /cart/add-item, POST /checkout) is missing a Nonce,
  // fetch one proactively using the client's Cart-Token if available.
  if (isMutating && !forwardHeaders['Nonce']) {
    const session = await fetchFreshCartSession(forwardHeaders['Cart-Token']);
    if (session.unavailable) {
      return sendStoreApiUnavailable(res);
    }
    if (session.nonce) {
      forwardHeaders['Nonce'] = session.nonce;
    }
    if (!forwardHeaders['Cart-Token'] && session.cartToken) {
      forwardHeaders['Cart-Token'] = session.cartToken;
    }
  }

  try {
    const makeFetchOptions = (): RequestInit => {
      const opts: RequestInit = {
        method: req.method,
        headers: forwardHeaders,
      };

      if (
        isMutating &&
        req.body &&
        Object.keys(req.body).length > 0
      ) {
        opts.body = JSON.stringify(req.body);
      }
      return opts;
    };

    let upstreamRes = await fetch(targetUrl, makeFetchOptions());

    // If upstream rejects with missing or expired nonce, refresh session from /cart and retry once
    if (isMutating && !upstreamRes.ok) {
      const peekBody = await upstreamRes.clone().text();
      if (
        peekBody.includes('woocommerce_rest_missing_nonce') ||
        peekBody.includes('woocommerce_rest_invalid_nonce') ||
        peekBody.toLowerCase().includes('nonce')
      ) {
        console.warn('Upstream rejected nonce on mutating request. Refreshing session and retrying...');
        const session = await fetchFreshCartSession(forwardHeaders['Cart-Token']);
        if (session.unavailable) {
          return sendStoreApiUnavailable(res);
        }
        if (session.nonce) {
          forwardHeaders['Nonce'] = session.nonce;
        }
        if (session.cartToken) {
          forwardHeaders['Cart-Token'] = session.cartToken;
        }
        upstreamRes = await fetch(targetUrl, makeFetchOptions());
      }
    }

    const bodyText = await upstreamRes.text();

    // If upstream WordPress reports wc/store/v1 route missing (rest_no_route),
    // cache briefly and signal client to use verified catalog/cart fallback cleanly without 404 console errors.
    if (upstreamRes.status === 404 && bodyText.includes('rest_no_route')) {
      storeApiUnavailableUntil = Date.now() + STORE_API_RETRY_MS;
      return sendStoreApiUnavailable(res);
    }

    // Forward crucial session headers and expose them to browser JS
    const cartToken =
      upstreamRes.headers.get('cart-token') ||
      upstreamRes.headers.get('Cart-Token') ||
      forwardHeaders['Cart-Token'];
    const nonce =
      upstreamRes.headers.get('nonce') ||
      upstreamRes.headers.get('Nonce') ||
      forwardHeaders['Nonce'];
    const totalPages =
      upstreamRes.headers.get('x-wp-totalpages') || upstreamRes.headers.get('X-WP-TotalPages');
    const totalCount =
      upstreamRes.headers.get('x-wp-total') || upstreamRes.headers.get('X-WP-Total');

    if (cartToken) res.setHeader('Cart-Token', cartToken);
    if (nonce) res.setHeader('Nonce', nonce);
    if (totalPages) res.setHeader('X-WP-TotalPages', totalPages);
    if (totalCount) res.setHeader('X-WP-Total', totalCount);

    res.setHeader(
      'Access-Control-Expose-Headers',
      'Cart-Token, Nonce, X-WP-Total, X-WP-TotalPages, X-Store-Api-Unavailable'
    );

    res.status(upstreamRes.status);
    const contentType = upstreamRes.headers.get('content-type') || 'application/json';
    res.setHeader('Content-Type', contentType);

    res.send(bodyText);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn('WooCommerce Store API proxy fallback:', msg);
    storeApiUnavailableUntil = Date.now() + STORE_API_RETRY_MS;
    return sendStoreApiUnavailable(res, `Failed to reach upstream Store API: ${msg}`);
  }
});

async function startServer() {
  const distPath = path.resolve(__dirname, 'dist');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (process.env.NODE_ENV !== 'development' && fs.existsSync(path.join(distPath, 'index.html')));
  const httpServer = http.createServer(app);

  if (isProduction) {
    const prerenderDir = path.join(distPath, '_prerender');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const cleanPath = (req.path || '/').replace(/\/+$/, '') || '/';
      const candidate =
        cleanPath === '/'
          ? path.join(prerenderDir, 'index.html')
          : path.join(prerenderDir, `${cleanPath.slice(1)}.html`);
      if (candidate.startsWith(prerenderDir) && fs.existsSync(candidate)) {
        return res.sendFile(candidate);
      }
      return res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Novatic Furniture store server listening on port ${PORT}`);
  });
}

startServer();
