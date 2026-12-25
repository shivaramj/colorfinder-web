<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(['success' => false, 'error' => 'Method not allowed'], 405);
}

$input = null;
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== false) {
    $input = json_decode(file_get_contents('php://input'), true);
} else {
    $input = $_POST;
}

$id = isset($input['id']) ? intval($input['id']) : 0;
$auth = verify_auth_token();
$userId = $auth ? (int) $auth['uid'] : (isset($input['user_id']) ? intval($input['user_id']) : 0);

if ($id <= 0) {
    send_json(['success' => false, 'error' => 'Missing color id'], 400);
}

try {
    $pdo = getPDO();
    if ($userId > 0) {
        $stmt = $pdo->prepare('DELETE FROM colors WHERE id = :id AND user_id = :uid');
        $stmt->execute([':id' => $id, ':uid' => $userId]);
    } else {
        $stmt = $pdo->prepare('DELETE FROM colors WHERE id = :id');
        $stmt->execute([':id' => $id]);
    }
    send_json(['success' => true, 'deleted_id' => $id]);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
