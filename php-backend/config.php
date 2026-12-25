<?php
// ColorFinder2 - PHP backend config and helpers

if (file_exists(__DIR__ . '/config.local.php')) {
    require_once __DIR__ . '/config.local.php';
}

if (!defined('DB_HOST')) define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
if (!defined('DB_NAME')) define('DB_NAME', getenv('DB_NAME') ?: 'colorfinder_test');
if (!defined('DB_USER')) define('DB_USER', getenv('DB_USER') ?: 'root');
if (!defined('DB_PASS')) define('DB_PASS', getenv('DB_PASS') !== false ? getenv('DB_PASS') : '');
if (!defined('DB_CHARSET')) define('DB_CHARSET', 'utf8mb4');

if (!defined('APP_AUTH_SECRET')) define('APP_AUTH_SECRET', getenv('APP_AUTH_SECRET') ?: 'cf_dev_secret_change_in_prod_2026');

function init_api_headers() {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Content-Type: application/json; charset=utf-8');
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function generate_auth_token($userId, $email) {
    $payload = base64_encode(json_encode([
        'uid' => (int) $userId,
        'email' => (string) $email,
        'exp' => time() + (86400 * 30),
    ]));
    $sig = hash_hmac('sha256', $payload, APP_AUTH_SECRET);
    return $payload . '.' . $sig;
}

function verify_auth_token() {
    $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (!$hdr && function_exists('apache_request_headers')) {
        $all = apache_request_headers();
        $hdr = $all['Authorization'] ?? ($all['authorization'] ?? '');
    }
    if (!preg_match('/Bearer\s+([^\s]+)/i', $hdr, $m)) {
        return null;
    }
    $parts = explode('.', $m[1], 2);
    if (count($parts) !== 2) return null;
    [$payload, $sig] = $parts;
    $expected = hash_hmac('sha256', $payload, APP_AUTH_SECRET);
    if (!hash_equals($expected, $sig)) return null;
    $data = json_decode(base64_decode($payload), true);
    if (!is_array($data) || empty($data['uid']) || ($data['exp'] ?? 0) < time()) {
        return null;
    }
    return $data;
}

function send_json($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function getPDO() {
    static $pdo = null;
    if ($pdo) return $pdo;

    // Try MySQL first
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        return $pdo;
    } catch (PDOException $e) {
        // Fallback to SQLite in data/ folder
        $sqliteDir = __DIR__ . '/data';
        if (!is_dir($sqliteDir)) mkdir($sqliteDir, 0755, true);
        $sqliteFile = $sqliteDir . '/colorfinder.sqlite';
        $pdo = new PDO('sqlite:' . $sqliteFile);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        return $pdo;
    }
}
