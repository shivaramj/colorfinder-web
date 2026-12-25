<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(['success' => false, 'error' => 'Method not allowed'], 405);
}

$input = null;
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== false) {
    $body = file_get_contents('php://input');
    $input = json_decode($body, true);
} else {
    $input = $_POST;
}

$userId = isset($input['user_id']) && $input['user_id'] !== '' ? intval($input['user_id']) : null;
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';
$auth = verify_auth_token();

if ($userId) {
    if (!$auth || (int) $auth['uid'] !== $userId) {
        send_json(['success' => false, 'error' => 'Unauthorized: valid Bearer token required'], 401);
    }
} elseif (!$email || !$password) {
    send_json(['success' => false, 'error' => 'Provide valid auth token or email and password'], 400);
}

try {
    $pdo = getPDO();

    if ($userId) {
        $stmt = $pdo->prepare('SELECT id, email, password_hash FROM users WHERE id = :id');
        $stmt->execute([':id' => $userId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
    } else {
        $stmt = $pdo->prepare('SELECT id, email, password_hash FROM users WHERE email = :email');
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($user) {
            $stored = $user['password_hash'];
            if (!password_verify($password, $stored) && $password !== $stored) {
                send_json(['success' => false, 'error' => 'Invalid credentials'], 401);
            }
        }
    }

    if (!$user) {
        send_json(['success' => false, 'error' => 'Account not found'], 404);
    }

    $uid = (int) $user['id'];

    // Delete uploaded image files belonging to this user
    $imgStmt = $pdo->prepare('SELECT filename FROM uploaded_images WHERE user_id = :uid');
    $imgStmt->execute([':uid' => $uid]);
    $files = $imgStmt->fetchAll(PDO::FETCH_COLUMN);
    $uploadDir = __DIR__ . '/../uploads/ui_images/';
    foreach ($files as $fn) {
        $full = $uploadDir . basename($fn);
        if (is_file($full)) {
            @unlink($full);
        }
    }

    $pdo->beginTransaction();
    try {
        $pdo->prepare('DELETE FROM uploaded_images WHERE user_id = :uid')->execute([':uid' => $uid]);
    } catch (Exception $ignored) {
    }
    try {
        $pdo->prepare('DELETE FROM colors WHERE user_id = :uid')->execute([':uid' => $uid]);
    } catch (Exception $ignored) {
    }
    $pdo->prepare('DELETE FROM users WHERE id = :uid')->execute([':uid' => $uid]);
    $pdo->commit();

    send_json(['success' => true, 'deleted_user_id' => $uid]);
} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
