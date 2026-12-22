<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

try {
    $pdo = getPDO();
    $driver = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
    if ($driver === 'sqlite') {
        $stmt = $pdo->query('SELECT id, hex, time FROM colors ORDER BY id DESC');
    } else {
        $stmt = $pdo->query('SELECT id, hex, time FROM colors ORDER BY id DESC');
    }
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    send_json(['success' => true, 'colors' => $rows]);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
