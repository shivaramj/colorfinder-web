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
$password = $input['password'] ?? '';
$name = trim($input['name'] ?? '');

if (!$email || !$password) {
    send_json(['success' => false, 'error' => 'Missing email or password'], 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(['success' => false, 'error' => 'Invalid email'], 400);
}

try {
    $pdo = getPDO();
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = :email');
    $stmt->execute([':email' => $email]);
    if ($stmt->fetch()) {
        send_json(['success' => false, 'error' => 'Email already registered'], 409);
    }

    $password_hash = password_hash($password, PASSWORD_DEFAULT);
    $created_at = strtoupper(date('M d, h:i A'));

    $ins = $pdo->prepare('INSERT INTO users (email, password_hash, name, created_at) VALUES (:email, :hash, :name, :created)');
    $ins->execute([':email' => $email, ':hash' => $password_hash, ':name' => $name, ':created' => $created_at]);
    $id = (int) $pdo->lastInsertId();
    $token = generate_auth_token($id, $email);
    send_json([
        'success' => true,
        'id' => $id,
        'email' => $email,
        'name' => $name,
        'token' => $token,
        'user' => [
            'id' => $id,
            'email' => $email,
            'name' => $name,
            'created_at' => $created_at,
        ],
    ]);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
