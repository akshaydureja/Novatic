<?php
/**
 * Novatic Furniture Store API Proxy for Hostinger
 * - Bypasses CORS header restrictions preventing browser JS from reading Store API Nonce
 * - Proactively fetches and injects fresh Nonce on mutating requests (POST, PUT, DELETE)
 * - Automatically retries if upstream reports missing or invalid nonce
 * - Forwards Cart-Token, Nonce, X-WP-Total, X-WP-TotalPages to client JS
 */

// Allow CORS from any origin
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH");
header("Access-Control-Allow-Headers: Content-Type, Nonce, Cart-Token, Authorization, X-Requested-With");
header("Access-Control-Expose-Headers: Cart-Token, Nonce, X-WP-Total, X-WP-TotalPages");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$STORE_API_BASE = 'https://novaticfurniture.com/wp-json/wc/store/v1';

// Determine requested endpoint path
$endpoint = '';
if (isset($_GET['endpoint'])) {
    $endpoint = $_GET['endpoint'];
} elseif (isset($_SERVER['PATH_INFO'])) {
    $endpoint = $_SERVER['PATH_INFO'];
} else {
    $requestUri = $_SERVER['REQUEST_URI'];
    $requestPath = parse_url($requestUri, PHP_URL_PATH);
    $endpoint = preg_replace('#^/api/wc/#', '', $requestPath);
}
$endpoint = ltrim($endpoint, '/');

// Rebuild query parameters excluding internal 'endpoint' param
$queryParams = $_GET;
unset($queryParams['endpoint']);
$queryString = http_build_query($queryParams);
$targetUrl = $STORE_API_BASE . '/' . $endpoint . ($queryString !== '' ? '?' . $queryString : '');

$method = $_SERVER['REQUEST_METHOD'];
$rawBody = file_get_contents('php://input');

// Get incoming headers
$clientNonce = '';
if (isset($_SERVER['HTTP_NONCE'])) {
    $clientNonce = $_SERVER['HTTP_NONCE'];
} elseif (isset($_SERVER['REDIRECT_HTTP_NONCE'])) {
    $clientNonce = $_SERVER['REDIRECT_HTTP_NONCE'];
}

$clientCartToken = '';
if (isset($_SERVER['HTTP_CART_TOKEN'])) {
    $clientCartToken = $_SERVER['HTTP_CART_TOKEN'];
} elseif (isset($_SERVER['REDIRECT_HTTP_CART_TOKEN'])) {
    $clientCartToken = $_SERVER['REDIRECT_HTTP_CART_TOKEN'];
}

$contentType = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : (isset($_SERVER['HTTP_CONTENT_TYPE']) ? $_SERVER['HTTP_CONTENT_TYPE'] : 'application/json');

/**
 * Fetch a fresh Store API cart session to extract current Nonce and Cart-Token
 */
function fetchFreshCartSession($cartToken = '') {
    global $STORE_API_BASE;
    $ch = curl_init($STORE_API_BASE . '/cart');
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 12);
    $headers = ['Accept: application/json'];
    if (!empty($cartToken)) {
        $headers[] = 'Cart-Token: ' . $cartToken;
    }
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

    $res = curl_exec($ch);
    $headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    curl_close($ch);

    $headerStr = substr($res, 0, $headerSize);
    $nonce = '';
    $token = '';
    if (preg_match('/nonce:\s*([^\r\n]+)/i', $headerStr, $m)) {
        $nonce = trim($m[1]);
    }
    if (preg_match('/cart-token:\s*([^\r\n]+)/i', $headerStr, $m)) {
        $token = trim($m[1]);
    }
    return ['nonce' => $nonce, 'cartToken' => $token];
}

$isMutating = ($method !== 'GET' && $method !== 'HEAD');

// Proactively obtain Nonce if client does not have one yet on mutating requests
if ($isMutating && empty($clientNonce)) {
    $session = fetchFreshCartSession($clientCartToken);
    if (!empty($session['nonce'])) {
        $clientNonce = $session['nonce'];
    }
    if (empty($clientCartToken) && !empty($session['cartToken'])) {
        $clientCartToken = $session['cartToken'];
    }
}

function doCurl($url, $method, $nonce, $cartToken, $contentType, $body) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HEADER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_TIMEOUT, 20);

    $headers = ['Accept: application/json'];
    if (!empty($contentType)) $headers[] = 'Content-Type: ' . $contentType;
    if (!empty($nonce)) $headers[] = 'Nonce: ' . $nonce;
    if (!empty($cartToken)) $headers[] = 'Cart-Token: ' . $cartToken;

    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

    if ($method !== 'GET' && $method !== 'HEAD' && !empty($body)) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
    }

    $response = curl_exec($ch);
    $headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $headerStr = substr($response, 0, $headerSize);
    $bodyStr = substr($response, $headerSize);

    return ['code' => $httpCode, 'headers' => $headerStr, 'body' => $bodyStr];
}

$result = doCurl($targetUrl, $method, $clientNonce, $clientCartToken, $contentType, $rawBody);

// If upstream rejects with missing/invalid nonce, fetch a fresh session and retry once
if ($isMutating && ($result['code'] === 400 || $result['code'] === 401 || $result['code'] === 403)) {
    if (stripos($result['body'], 'nonce') !== false) {
        $session = fetchFreshCartSession($clientCartToken);
        if (!empty($session['nonce'])) {
            $clientNonce = $session['nonce'];
            if (empty($clientCartToken) && !empty($session['cartToken'])) {
                $clientCartToken = $session['cartToken'];
            }
            $result = doCurl($targetUrl, $method, $clientNonce, $clientCartToken, $contentType, $rawBody);
        }
    }
}

// Pass along crucial session headers
if (preg_match('/nonce:\s*([^\r\n]+)/i', $result['headers'], $m)) {
    header('Nonce: ' . trim($m[1]));
} elseif (!empty($clientNonce)) {
    header('Nonce: ' . $clientNonce);
}

if (preg_match('/cart-token:\s*([^\r\n]+)/i', $result['headers'], $m)) {
    header('Cart-Token: ' . trim($m[1]));
} elseif (!empty($clientCartToken)) {
    header('Cart-Token: ' . $clientCartToken);
}

if (preg_match('/x-wp-total:\s*([^\r\n]+)/i', $result['headers'], $m)) {
    header('X-WP-Total: ' . trim($m[1]));
}
if (preg_match('/x-wp-totalpages:\s*([^\r\n]+)/i', $result['headers'], $m)) {
    header('X-WP-TotalPages: ' . trim($m[1]));
}

http_response_code($result['code'] ?: 200);
header('Content-Type: application/json; charset=UTF-8');
echo $result['body'];
