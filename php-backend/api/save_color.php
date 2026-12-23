<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

$input = null;
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== false) {
    $body = file_get_contents('php://input');
    $input = json_decode($body, true);
} else {
    $input = $_POST;
}

$hex = $input['hex'] ?? null;
$time = $input['time'] ?? null;
$user_id = isset($input['user_id']) && $input['user_id'] !== '' ? intval($input['user_id']) : null;

if (!$hex) {
    send_json(['success' => false, 'error' => 'Missing hex'], 400);
}

$hex = trim($hex);
if (preg_match('/^#?[0-9A-Fa-f]{6}$/', $hex) !== 1) {
    send_json(['success' => false, 'error' => 'Invalid hex format'], 400);
}

if ($hex[0] !== '#') $hex = '#' . $hex;
$hex = strtoupper($hex);
if (!$time) $time = strtoupper(date('M d, h:i A'));

try {
    $pdo = getPDO();
    try {
        $pdo->exec('ALTER TABLE colors ADD COLUMN user_id INT NULL');
    } catch (Exception $ignored) {
        // Column already exists
    }
    $stmt = $pdo->prepare('INSERT INTO colors (hex, time, user_id) VALUES (:hex, :time, :user_id)');
    $stmt->execute([':hex' => $hex, ':time' => $time, ':user_id' => $user_id]);
    send_json(['success' => true, 'hex' => $hex, 'time' => $time, 'user_id' => $user_id]);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
