<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

try {
    $pdo = getPDO();
    try {
        $pdo->exec('ALTER TABLE colors ADD COLUMN user_id INT NULL');
    } catch (Exception $ignored) {
        // Column already exists
    }
    $userId = isset($_GET['user_id']) && $_GET['user_id'] !== '' ? intval($_GET['user_id']) : null;
    if ($userId !== null) {
        $stmt = $pdo->prepare('SELECT id, hex, time, user_id FROM colors WHERE user_id = :user_id ORDER BY id DESC');
        $stmt->execute([':user_id' => $userId]);
    } else {
        $stmt = $pdo->query('SELECT id, hex, time, user_id FROM colors ORDER BY id DESC');
    }
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    send_json(['success' => true, 'colors' => $rows]);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
