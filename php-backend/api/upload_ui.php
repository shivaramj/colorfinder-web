<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

try {
    $pdo = getPDO();

    // Ensure upload directory exists (web-accessible)
    $uploadDir = __DIR__ . '/../uploads/ui_images';
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

    $allowedMimeMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];

    $filename = null;
    // Accept multipart upload
    if (!empty($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $tmp = $_FILES['image']['tmp_name'];
        $raw = file_get_contents($tmp);
        $info = $raw ? @getimagesizefromstring($raw) : false;
        $mime = $info['mime'] ?? '';
        if (!isset($allowedMimeMap[$mime])) {
            send_json(['success' => false, 'error' => 'Unsupported image format'], 400);
        }
        $ext = $allowedMimeMap[$mime];
        $filename = time() . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
        $dest = $uploadDir . '/' . $filename;
        if (!move_uploaded_file($tmp, $dest)) {
            send_json(['success' => false, 'error' => 'Failed to move uploaded file'], 500);
        }
    } else {
        // Accept JSON with base64 image: { "image_base64":"...", "score": 12.3 }
        $body = file_get_contents('php://input');
        $data = json_decode($body, true);
        if (!empty($data['image_base64'])) {
            $b64 = $data['image_base64'];
            if (preg_match('/^data:(image\/[^;]+);base64,/', $b64)) {
                $b64 = substr($b64, strpos($b64, ',') + 1);
            }
            $raw = base64_decode($b64);
            if ($raw === false) send_json(['success' => false, 'error' => 'Invalid base64 image'], 400);
            $info = @getimagesizefromstring($raw);
            $mime = $info['mime'] ?? '';
            if (!isset($allowedMimeMap[$mime])) {
                send_json(['success' => false, 'error' => 'Unsupported image format'], 400);
            }
            $ext = $allowedMimeMap[$mime];
            $filename = time() . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
            $dest = $uploadDir . '/' . $filename;
            if (file_put_contents($dest, $raw) === false) {
                send_json(['success' => false, 'error' => 'Failed to save image'], 500);
            }
        }
    }

    if (!$filename) {
        send_json(['success' => false, 'error' => 'No image provided'], 400);
    }

    // Score and name fields
    $score = isset($_POST['score']) ? floatval($_POST['score']) : null;
    if ($score === null && isset($data['score'])) $score = floatval($data['score']);
    if ($score === null) $score = 0.0;
    $name = $_POST['name'] ?? ($data['name'] ?? ('ui ' . time()));
    $date = strtoupper(date('M d, h:i A'));
    $user_id = isset($_POST['user_id']) ? intval($_POST['user_id']) : (isset($data['user_id']) ? intval($data['user_id']) : null);

    $relativePath = '/uploads/ui_images/' . $filename; // relative URL path

    $ins = $pdo->prepare('INSERT INTO uploaded_images (filename, path, score, name, date, user_id) VALUES (:filename, :path, :score, :name, :date, :user_id)');
    $ins->execute([
        ':filename' => $filename,
        ':path' => $relativePath,
        ':score' => $score,
        ':name' => $name,
        ':date' => $date,
        ':user_id' => $user_id
    ]);
    $id = $pdo->lastInsertId();

    // Construct public URL
    $proto = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $scriptDir = dirname(dirname($_SERVER['SCRIPT_NAME']));
    $baseUrl = rtrim($proto . '://' . $host . $scriptDir, '/');
    $publicUrl = $baseUrl . $relativePath;

    send_json(['success' => true, 'id' => $id, 'filename' => $filename, 'url' => $publicUrl, 'score' => $score, 'name' => $name, 'date' => $date]);

} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
