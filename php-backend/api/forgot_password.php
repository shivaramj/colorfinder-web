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

$email = trim($input['email'] ?? '');
$new_password = $input['new_password'] ?? '';

if (!$email || !$new_password) {
    send_json(['success' => false, 'error' => 'Missing email or password'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(['success' => false, 'error' => 'Invalid email format'], 400);
}

if (strlen($new_password) < 6) {
    send_json(['success' => false, 'error' => 'Password must be at least 6 characters long'], 400);
}

try {
    $pdo = getPDO();
    
    // Check if user exists
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$user) {
        send_json(['success' => false, 'error' => 'User not found'], 404);
    }
    
    // Hash and update password
    $password_hash = password_hash($new_password, PASSWORD_DEFAULT);
    $upd = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE email = :email');
    $upd->execute([':hash' => $password_hash, ':email' => $email]);
    
    send_json(['success' => true, 'message' => 'Password reset successfully']);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
?>
