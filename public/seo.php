<?php
/**
 * Novatic Furniture SEO & Pre-render Router for Hostinger Apache/LiteSpeed
 * - Serves pre-rendered static HTML snapshots from /_prerender/ when available
 * - Dynamically fetches live product/category SEO data from WooCommerce Store API for new items
 * - Injects unique <title>, <meta description>, <link rel="canonical">, OpenGraph, Twitter, JSON-LD,
 *   and readable semantic HTML inside <div id="root">...</div> so Googlebot & social crawlers
 *   read full content without waiting for JavaScript execution
 * - Returns proper HTTP 301 (numeric ID -> canonical slug) and HTTP 404 (unknown pages)
 */

$ORIGIN = 'https://shop.novaticfurniture.com';
$STORE_API_BASE = 'https://novaticfurniture.com/wp-json/wc/store/v1';
$DEFAULT_IMAGE = $ORIGIN . '/assets/aistudio/PNG_image_709db138.png';
$PRERENDER_DIR = __DIR__ . '/_prerender';
$TEMPLATE_PATH = __DIR__ . '/index.html';

$requestUri = isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '/';
$parsedUrl = parse_url($requestUri);
$rawPath = isset($parsedUrl['path']) ? $parsedUrl['path'] : '/';
$path = '/' . trim($rawPath, '/');
if ($path !== '/' && substr($path, -1) === '/') {
    $path = rtrim($path, '/');
}
$queryString = isset($parsedUrl['query']) ? $parsedUrl['query'] : '';
parse_str($queryString, $queryParams);

$SHELL_PATH = $PRERENDER_DIR . '/_shell.html';
$ACTIVE_TEMPLATE = file_exists($SHELL_PATH) ? $SHELL_PATH : $TEMPLATE_PATH;

if (!file_exists($ACTIVE_TEMPLATE)) {
    http_response_code(500);
    echo 'Application template not found.';
    exit;
}

$templateHtml = file_get_contents($ACTIVE_TEMPLATE);

function h($str) {
    return htmlspecialchars((string)$str, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

function cleanText($html) {
    $decoded = html_entity_decode((string)$html, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $stripped = strip_tags($decoded);
    return trim(preg_replace('/\s+/', ' ', $stripped));
}

function truncateText($text, $limit = 158) {
    $text = cleanText($text);
    if (mb_strlen($text, 'UTF-8') <= $limit) {
        return $text;
    }
    return rtrim(mb_substr($text, 0, $limit - 1, 'UTF-8')) . '…';
}

function fetchJsonCached($url, $ttlSeconds = 3600) {
    $cacheDir = rtrim(sys_get_temp_dir(), '/\\') . '/novatic_seo_cache';
    if (!is_dir($cacheDir)) {
        @mkdir($cacheDir, 0755, true);
    }
    $cacheFile = $cacheDir . '/' . md5($url) . '.json';

    if (file_exists($cacheFile) && (time() - filemtime($cacheFile)) < $ttlSeconds) {
        $cached = @file_get_contents($cacheFile);
        if ($cached !== false) {
            $decoded = json_decode($cached, true);
            if ($decoded !== null) {
                return $decoded;
            }
        }
    }

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 6);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 4);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Accept: application/json', 'User-Agent: Novatic-SEO-Renderer/1.0']);
    $res = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($res === false || $code < 200 || $code >= 300) {
        return ['_http_status' => $code ?: 0, '_error' => true];
    }

    $data = json_decode($res, true);
    if ($data === null) {
        return ['_http_status' => $code, '_error' => true];
    }

    @file_put_contents($cacheFile, $res);
    return $data;
}

function injectSeoIntoTemplate($html, $opts) {
    global $ORIGIN, $DEFAULT_IMAGE;

    $title = isset($opts['title']) ? $opts['title'] : 'Novatic Furniture – Affordable Storage Racks & Home Organizers Online India';
    $desc = isset($opts['description']) ? $opts['description'] : 'Shop heavy-duty multipurpose racks, kitchen organizers, plant stands with wheels & collapsible wardrobes. Factory prices with free pan-India delivery.';
    $canonical = isset($opts['canonical']) ? $opts['canonical'] : ($ORIGIN . '/');
    $image = !empty($opts['image']) ? $opts['image'] : $DEFAULT_IMAGE;
    $ogType = isset($opts['type']) ? $opts['type'] : 'website';
    $robots = isset($opts['robots']) ? $opts['robots'] : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
    $jsonLd = isset($opts['jsonLd']) ? $opts['jsonLd'] : null;
    $bodyHtml = isset($opts['bodyHtml']) ? $opts['bodyHtml'] : '';

    // Replace <title>
    $html = preg_replace('/<title>.*?<\/title>/is', '<title>' . h($title) . '</title>', $html, 1);

    // Replace meta description, robots, canonical, OG, Twitter tags cleanly
    $replacements = [
        '/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i' => '<meta name="description" content="' . h($desc) . '" />',
        '/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i' => '<meta name="robots" content="' . h($robots) . '" />',
        '/<link\s+rel="canonical"\s+href="[^"]*"[^>]*\/?>/i' => '<link rel="canonical" href="' . h($canonical) . '" id="canonical-url" />',
        '/<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i' => '<meta property="og:type" content="' . h($ogType) . '" />',
        '/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i' => '<meta property="og:title" content="' . h($title) . '" />',
        '/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i' => '<meta property="og:description" content="' . h($desc) . '" />',
        '/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i' => '<meta property="og:url" content="' . h($canonical) . '" />',
        '/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i' => '<meta property="og:image" content="' . h($image) . '" />',
        '/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i' => '<meta name="twitter:title" content="' . h($title) . '" />',
        '/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i' => '<meta name="twitter:description" content="' . h($desc) . '" />',
        '/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i' => '<meta name="twitter:image" content="' . h($image) . '" />',
    ];

    foreach ($replacements as $pattern => $replacement) {
        $html = preg_replace($pattern, $replacement, $html, 1);
    }

    if ($jsonLd !== null) {
        $jsonStr = json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $ldTag = '<script id="page-seo-jsonld" type="application/ld+json">' . $jsonStr . '</script>';
        $html = str_ireplace('</head>', "    " . $ldTag . "\n  </head>", $html);
    }

    $brandedShell = '<div style="min-height:100vh;background:#FAF9F6;color:#242424;font-family:\'Plus Jakarta Sans\',-apple-system,BlinkMacSystemFont,\'Segoe UI\',sans-serif"><div style="background:#2D2A26;height:28px"></div><header style="height:72px;background:#FAF9F6;border-bottom:1px solid #E7E2D8;display:flex;align-items:center"><div style="max-width:1280px;width:100%;margin:0 auto;padding:0 24px;display:flex;align-items:center;justify-content:space-between"><img src="/assets/aistudio/novatic-brand-logo.png" alt="Novatic Furniture" style="height:44px;width:auto;object-fit:contain" /></div></header><div style="max-width:1280px;margin:24px auto;padding:0 24px"><div style="height:210px;border-radius:24px;background:#EFECE6;opacity:0.75"></div></div></div>';

    if ($bodyHtml !== '') {
        // Show clean branded header shell during JS boot while keeping semantic HTML crawlable in <noscript>
        $html = preg_replace('/<div\s+id="root"\s*>.*?<\/div>/is', '<div id="root">' . $brandedShell . '<noscript>' . $bodyHtml . '</noscript></div>', $html, 1);
    }

    return $html;
}

function sendHtml($html, $statusCode = 200, $robotsHeader = null) {
    http_response_code($statusCode);
    header('Content-Type: text/html; charset=UTF-8');
    if ($robotsHeader !== null) {
        header('X-Robots-Tag: ' . $robotsHeader);
    }
    echo $html;
    exit;
}

// 1. Private / Transactional Routes (Always noindex, nofollow)
$privateRoutes = ['/cart', '/checkout', '/order-complete'];
if (in_array($path, $privateRoutes, true)) {
    $titles = [
        '/cart' => 'Your Shopping Cart | Novatic Furniture',
        '/checkout' => 'Secure Checkout | Novatic Furniture',
        '/order-complete' => 'Order Status | Novatic Furniture',
    ];
    $out = injectSeoIntoTemplate($templateHtml, [
        'title' => $titles[$path],
        'canonical' => $ORIGIN . $path,
        'robots' => 'noindex, nofollow',
    ]);
    sendHtml($out, 200, 'noindex, nofollow');
}

// 2. Serve Static Pre-rendered Snapshot if available and no search/filter params mutate the view
$hasFilterParams = isset($queryParams['search']) || isset($queryParams['orderby']) || isset($queryParams['order']) || isset($queryParams['category']);
if ($path === '/' && !$hasFilterParams && file_exists($PRERENDER_DIR . '/index.html')) {
    sendHtml(file_get_contents($PRERENDER_DIR . '/index.html'), 200);
}

if ($path === '/shop') {
    $shopSnapshot = file_exists($PRERENDER_DIR . '/shop.html') ? file_get_contents($PRERENDER_DIR . '/shop.html') : $templateHtml;
    if ($hasFilterParams) {
        $shopSnapshot = preg_replace('/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i', '<meta name="robots" content="noindex, follow" />', $shopSnapshot, 1);
        sendHtml($shopSnapshot, 200, 'noindex, follow');
    }
    if (file_exists($PRERENDER_DIR . '/shop.html')) {
        sendHtml($shopSnapshot, 200);
    }
}

$staticPageSlugs = ['about-us', 'contact', 'shipping-policy', 'refund-return-policy', 'privacy-policy', 'terms-and-conditions', 'faqs', 'policies', 'blog'];
if (preg_match('#^/([a-z0-9-]+)$#', $path, $m) && in_array($m[1], $staticPageSlugs, true)) {
    $snapFile = $PRERENDER_DIR . '/' . $m[1] . '.html';
    if (file_exists($snapFile)) {
        sendHtml(file_get_contents($snapFile), 200);
    }
}

// 3. Category Routes: /category/:slug
if (preg_match('#^/category/([a-zA-Z0-9_-]+)$#', $path, $m)) {
    $slug = $m[1];
    $safeSlug = preg_replace('/[^a-zA-Z0-9_-]/', '', $slug);
    $snapFile = $PRERENDER_DIR . '/category/' . $safeSlug . '.html';
    if (file_exists($snapFile)) {
        sendHtml(file_get_contents($snapFile), 200);
    }

    // Live WooCommerce Lookup
    $cats = fetchJsonCached($STORE_API_BASE . '/products/categories?per_page=100', 3600);
    if (is_array($cats) && !isset($cats['_error'])) {
        $matched = null;
        foreach ($cats as $c) {
            if (isset($c['slug']) && strtolower($c['slug']) === strtolower($slug)) {
                $matched = $c;
                break;
            }
        }
        if ($matched === null) {
            $out = injectSeoIntoTemplate($templateHtml, [
                'title' => 'Category Not Found | Novatic Furniture',
                'description' => 'The requested furniture category could not be found.',
                'canonical' => $ORIGIN . '/shop',
                'robots' => 'noindex, follow',
            ]);
            sendHtml($out, 404, 'noindex, follow');
        }

        $catName = cleanText($matched['name']);
        $catId = intval($matched['id']);
        $prods = fetchJsonCached($STORE_API_BASE . '/products?category=' . $catId . '&per_page=24', 1800);
        $listHtml = '';
        if (is_array($prods) && !isset($prods['_error'])) {
            $items = '';
            foreach ($prods as $p) {
                $pName = cleanText($p['name']);
                $pSlug = isset($p['slug']) ? $p['slug'] : $p['id'];
                $pPrice = isset($p['prices']['price']) ? number_format(floatval($p['prices']['price']) / pow(10, intval($p['prices']['currency_minor_unit'] ?? 2)), 0) : '';
                $items .= '<li><a href="' . h($ORIGIN . '/product/' . $pSlug) . '">' . h($pName) . '</a>' . ($pPrice ? ' — ₹' . h($pPrice) : '') . '</li>';
            }
            $listHtml = '<ul>' . $items . '</ul>';
        }

        $body = '<main style="max-width:1100px;margin:24px auto;padding:16px;font-family:sans-serif">'
            . '<nav><a href="/">Home</a> &rsaquo; <a href="/shop">Shop</a> &rsaquo; <span>' . h($catName) . '</span></nav>'
            . '<h1>' . h($catName) . ' – Storage &amp; Home Organization</h1>'
            . '<p>Explore our collection of ' . h(strtolower($catName)) . ' furniture crafted for modern Indian homes with free pan-India delivery.</p>'
            . $listHtml
            . '</main>';

        $jsonLd = [
            '@context' => 'https://schema.org',
            '@graph' => [
                [
                    '@type' => 'BreadcrumbList',
                    'itemListElement' => [
                        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $ORIGIN . '/'],
                        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Shop', 'item' => $ORIGIN . '/shop'],
                        ['@type' => 'ListItem', 'position' => 3, 'name' => $catName, 'item' => $ORIGIN . '/category/' . $matched['slug']],
                    ],
                ],
                [
                    '@type' => 'CollectionPage',
                    'name' => $catName . ' – Storage Furniture Collection',
                    'url' => $ORIGIN . '/category/' . $matched['slug'],
                ],
            ],
        ];

        $out = injectSeoIntoTemplate($templateHtml, [
            'title' => $catName . ' – Multipurpose Storage & Home Organization | Novatic Furniture',
            'description' => 'Explore our collection of ' . $catName . ' storage and organization furniture. Heavy duty rust-proof designs with free delivery across India.',
            'canonical' => $ORIGIN . '/category/' . $matched['slug'],
            'image' => isset($matched['image']['src']) ? $matched['image']['src'] : $DEFAULT_IMAGE,
            'jsonLd' => $jsonLd,
            'bodyHtml' => $body,
        ]);
        sendHtml($out, 200);
    }

    // Upstream API unreachable -> gracefully serve shell so React still boots
    sendHtml($templateHtml, 200);
}

// 4. Product Routes: /product/:slugOrId
if (preg_match('#^/product/([^/]+)$#', $path, $m)) {
    $identifier = $m[1];
    $safeSlug = preg_replace('/[^a-zA-Z0-9_-]/', '', $identifier);
    $snapFile = $PRERENDER_DIR . '/product/' . $safeSlug . '.html';
    if (file_exists($snapFile)) {
        sendHtml(file_get_contents($snapFile), 200);
    }

    $isNumeric = ctype_digit($identifier);
    $product = null;
    $apiFailed = false;

    if ($isNumeric) {
        $res = fetchJsonCached($STORE_API_BASE . '/products/' . $identifier, 1800);
        if (isset($res['_error'])) {
            if (($res['_http_status'] ?? 0) === 404) {
                $product = null;
            } else {
                $apiFailed = true;
            }
        } elseif (isset($res['id'])) {
            $product = $res;
            if (!empty($product['slug'])) {
                header('Location: ' . $ORIGIN . '/product/' . $product['slug'], true, 301);
                exit;
            }
        }
    } else {
        $res = fetchJsonCached($STORE_API_BASE . '/products?slug=' . urlencode($identifier) . '&per_page=1', 1800);
        if (isset($res['_error'])) {
            $apiFailed = true;
        } elseif (is_array($res) && count($res) > 0 && isset($res[0]['id'])) {
            $product = $res[0];
        }
    }

    if ($apiFailed) {
        // Upstream Store API unreachable -> let React handle client-side without breaking page
        sendHtml($templateHtml, 200);
    }

    if ($product === null) {
        $out = injectSeoIntoTemplate($templateHtml, [
            'title' => 'Product Not Found | Novatic Furniture',
            'description' => 'This product could not be found in the Novatic Furniture catalog.',
            'canonical' => $ORIGIN . '/shop',
            'robots' => 'noindex, follow',
        ]);
        sendHtml($out, 404, 'noindex, follow');
    }

    $pName = cleanText($product['name']);
    $pSlug = !empty($product['slug']) ? $product['slug'] : $product['id'];
    $pUrl = $ORIGIN . '/product/' . $pSlug;
    $pShortDesc = cleanText($product['short_description'] ?? '');
    $pFullDesc = cleanText($product['description'] ?? '');
    $metaDesc = truncateText($pShortDesc ?: $pFullDesc ?: "Buy {$pName} online from Novatic Furniture with free pan-India delivery.", 156);
    $pImg = $product['images'][0]['src'] ?? $DEFAULT_IMAGE;
    $minorUnit = intval($product['prices']['currency_minor_unit'] ?? 2);
    $priceNum = number_format(floatval($product['prices']['price'] ?? 0) / pow(10, $minorUnit), 2, '.', '');
    $inStock = !empty($product['is_in_stock']);
    $cat = $product['categories'][0] ?? null;

    $breadcrumbs = [
        ['@type' => 'ListItem', 'position' => 1, 'name' => 'Home', 'item' => $ORIGIN . '/'],
        ['@type' => 'ListItem', 'position' => 2, 'name' => 'Shop', 'item' => $ORIGIN . '/shop'],
    ];
    if ($cat) {
        $breadcrumbs[] = ['@type' => 'ListItem', 'position' => 3, 'name' => cleanText($cat['name']), 'item' => $ORIGIN . '/category/' . $cat['slug']];
        $breadcrumbs[] = ['@type' => 'ListItem', 'position' => 4, 'name' => $pName, 'item' => $pUrl];
    } else {
        $breadcrumbs[] = ['@type' => 'ListItem', 'position' => 3, 'name' => $pName, 'item' => $pUrl];
    }

    $productSchema = [
        '@type' => 'Product',
        'name' => $pName,
        'image' => array_map(function ($im) { return $im['src']; }, $product['images'] ?? []),
        'description' => $pShortDesc ?: $pName,
        'sku' => !empty($product['sku']) ? $product['sku'] : ('NOV-' . $product['id']),
        'brand' => ['@type' => 'Brand', 'name' => 'Novatic Furniture'],
        'offers' => [
            '@type' => 'Offer',
            'price' => $priceNum,
            'priceCurrency' => 'INR',
            'availability' => $inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            'itemCondition' => 'https://schema.org/NewCondition',
            'url' => $pUrl,
            'seller' => ['@type' => 'Organization', 'name' => 'Novatic Furniture'],
        ],
    ];
    if (floatval($product['average_rating'] ?? 0) > 0 && intval($product['review_count'] ?? 0) > 0) {
        $productSchema['aggregateRating'] = [
            '@type' => 'AggregateRating',
            'ratingValue' => (string)$product['average_rating'],
            'reviewCount' => (string)$product['review_count'],
        ];
    }

    $body = '<main style="max-width:1100px;margin:24px auto;padding:16px;font-family:sans-serif">'
        . '<nav><a href="/">Home</a> &rsaquo; <a href="/shop">Shop</a>'
        . ($cat ? ' &rsaquo; <a href="/category/' . h($cat['slug']) . '">' . h(cleanText($cat['name'])) . '</a>' : '')
        . '</nav>'
        . '<h1>' . h($pName) . '</h1>'
        . '<img src="' . h($pImg) . '" alt="' . h($pName) . '" style="max-width:420px;height:auto" />'
        . '<p><strong>Price: ₹' . h($priceNum) . '</strong> &bull; ' . ($inStock ? 'In Stock' : 'Out of Stock') . ' &bull; Free Pan-India Delivery</p>'
        . '<div>' . ($pShortDesc ? '<p>' . h($pShortDesc) . '</p>' : '') . ($pFullDesc ? '<p>' . h($pFullDesc) . '</p>' : '') . '</div>'
        . '</main>';

    $out = injectSeoIntoTemplate($templateHtml, [
        'title' => $pName . ' – Buy Online | Novatic Furniture India',
        'description' => $metaDesc,
        'canonical' => $pUrl,
        'image' => $pImg,
        'type' => 'product',
        'jsonLd' => ['@context' => 'https://schema.org', '@graph' => [['@type' => 'BreadcrumbList', 'itemListElement' => $breadcrumbs], $productSchema]],
        'bodyHtml' => $body,
    ]);
    sendHtml($out, 200);
}

// 5. Fallback: Known static routes vs Unknown 404 routes
if ($path === '/' || $path === '/shop' || in_array(ltrim($path, '/'), $staticPageSlugs, true)) {
    sendHtml($templateHtml, 200);
}

// Any unrecognized route returns real 404 + noindex so Google never sees Soft 404s
$notFoundHtml = injectSeoIntoTemplate($templateHtml, [
    'title' => 'Page Not Found | Novatic Furniture',
    'description' => 'The requested page could not be found on Novatic Furniture.',
    'canonical' => $ORIGIN . '/',
    'robots' => 'noindex, follow',
]);
sendHtml($notFoundHtml, 404, 'noindex, follow');
