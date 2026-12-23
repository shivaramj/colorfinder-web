<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

try {
    $pdo = getPDO();
    $userId = isset($_GET['user_id']) && $_GET['user_id'] !== '' ? intval($_GET['user_id']) : null;
    if ($userId !== null) {
        $stmt = $pdo->prepare('SELECT id, filename, path, score, name, date, user_id FROM uploaded_images WHERE user_id = :user_id ORDER BY id DESC');
        $stmt->execute([':user_id' => $userId]);
    } else {
        $stmt = $pdo->query('SELECT id, filename, path, score, name, date, user_id FROM uploaded_images ORDER BY id DESC');
    }
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // If rows include relative paths, build full URLs
    $proto = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $scriptDir = dirname(dirname($_SERVER['SCRIPT_NAME']));
    $baseUrl = rtrim($proto . '://' . $host . $scriptDir, '/');

    foreach ($rows as &$r) {
        $r['url'] = (strpos($r['path'], 'http') === 0) ? $r['path'] : ($baseUrl . $r['path']);
    }

    send_json(['success' => true, 'images' => $rows]);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
