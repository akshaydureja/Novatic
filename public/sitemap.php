<?php
/**
 * Dynamic XML Sitemap Generator for Novatic Furniture (shop.novaticfurniture.com)
 * - Pulls live published products and active categories from WooCommerce Store API
 * - Caches XML output for 6 hours in system temp directory
 * - Excludes test products, numeric ID slugs, and private checkout/cart paths
 * - Gracefully falls back to static sitemap.xml if upstream Store API is temporarily unavailable
 */

header('Content-Type: application/xml; charset=UTF-8');
header('X-Robots-Tag: noindex');

$ORIGIN = 'https://shop.novaticfurniture.com';
$STORE_API_BASE = 'https://novaticfurniture.com/wp-json/wc/store/v1';
$CACHE_FILE = rtrim(sys_get_temp_dir(), '/\\') . '/novatic_dynamic_sitemap.xml';
$CACHE_TTL = 6 * 3600;
$STATIC_FALLBACK = __DIR__ . '/sitemap.xml';

if (file_exists($CACHE_FILE) && (time() - filemtime($CACHE_FILE)) < $CACHE_TTL) {
    $cachedXml = @file_get_contents($CACHE_FILE);
    if ($cachedXml && strpos($cachedXml, '<urlset') !== false) {
        echo $cachedXml;
        exit;
    }
}

function curlGetJson($url) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 6);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Accept: application/json']);
    $body = curl_exec($ch);
    $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($body === false || $code < 200 || $code >= 300) {
        return null;
    }
    $decoded = json_decode($body, true);
    return is_array($decoded) ? $decoded : null;
}

$categories = curlGetJson($STORE_API_BASE . '/products/categories?per_page=100');
$allProducts = [];

if ($categories !== null) {
    for ($page = 1; $page <= 10; $page++) {
        $batch = curlGetJson($STORE_API_BASE . '/products?per_page=100&page=' . $page);
        if (!is_array($batch) || count($batch) === 0) {
            break;
        }
        $allProducts = array_merge($allProducts, $batch);
        if (count($batch) < 100) {
            break;
        }
    }
}

if (count($allProducts) === 0) {
    if (file_exists($STATIC_FALLBACK)) {
        readfile($STATIC_FALLBACK);
        exit;
    }
}

$today = date('Y-m-d');
$xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
$xml .= "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";

$addUrl = function ($loc, $changefreq, $priority) use (&$xml, $today) {
    $safeLoc = htmlspecialchars($loc, ENT_XML1, 'UTF-8');
    $xml .= "  <url>\n";
    $xml .= "    <loc>{$safeLoc}</loc>\n";
    $xml .= "    <lastmod>{$today}</lastmod>\n";
    $xml .= "    <changefreq>{$changefreq}</changefreq>\n";
    $xml .= "    <priority>{$priority}</priority>\n";
    $xml .= "  </url>\n";
};

$addUrl($ORIGIN . '/', 'daily', '1.0');
$addUrl($ORIGIN . '/shop', 'daily', '0.9');

if (is_array($categories)) {
    foreach ($categories as $cat) {
        if (!empty($cat['slug']) && intval($cat['count'] ?? 0) > 0) {
            $addUrl($ORIGIN . '/category/' . $cat['slug'], 'weekly', '0.85');
        }
    }
}

$seenSlugs = [];
foreach ($allProducts as $prod) {
    $slug = isset($prod['slug']) ? trim((string)$prod['slug']) : '';
    if ($slug === '' || ctype_digit($slug) || stripos($slug, '-test') !== false) {
        continue;
    }
    if (isset($seenSlugs[$slug])) {
        continue;
    }
    $seenSlugs[$slug] = true;
    $addUrl($ORIGIN . '/product/' . $slug, 'weekly', '0.80');
}

$staticRoutes = [
    '/about-us' => '0.70',
    '/contact' => '0.70',
    '/shipping-policy' => '0.65',
    '/refund-return-policy' => '0.65',
    '/privacy-policy' => '0.60',
    '/terms-and-conditions' => '0.60',
    '/faqs' => '0.60',
];
foreach ($staticRoutes as $route => $prio) {
    $addUrl($ORIGIN . $route, 'monthly', $prio);
}

$xml .= "</urlset>\n";

if (count($allProducts) > 0) {
    @file_put_contents($CACHE_FILE, $xml);
}

echo $xml;
