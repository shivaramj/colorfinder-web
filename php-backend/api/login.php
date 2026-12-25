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

if (!$email || !$password) {
    send_json(['success' => false, 'error' => 'Missing email or password'], 400);
}

try {
    $pdo = getPDO();
    $stmt = $pdo->prepare('SELECT id, email, password_hash, name, created_at FROM users WHERE email = :email');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$user) {
        send_json(['success' => false, 'error' => 'Invalid credentials'], 401);
    }

    // Verify password: support both hashed and legacy-plaintext passwords
    $stored = $user['password_hash'];
    $loginOk = false;

    if (password_verify($password, $stored)) {
        $loginOk = true;
    } elseif ($password === $stored) {
        // Legacy: password was stored in plaintext — upgrade to a hash
        try {
            $newHash = password_hash($password, PASSWORD_DEFAULT);
            $upd = $pdo->prepare('UPDATE users SET password_hash = :h WHERE id = :id');
            $upd->execute([':h' => $newHash, ':id' => $user['id']]);
            $loginOk = true;
        } catch (Exception $e) {
            // If update fails, still allow login if plaintext matched
            $loginOk = true;
        }
    }

    if (!$loginOk) {
        send_json(['success' => false, 'error' => 'Invalid credentials'], 401);
    }

    // Successful login — return basic user info & signed token (do NOT return password hash)
    unset($user['password_hash']);
    $token = generate_auth_token($user['id'], $user['email']);
    send_json(['success' => true, 'user' => $user, 'token' => $token]);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
