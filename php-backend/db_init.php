<?php
require_once __DIR__ . '/config.php';
init_api_headers();

$pdo = getPDO();

// Create colors table if it doesn't exist
try {
    $driver = $pdo->getAttribute(PDO::ATTR_DRIVER_NAME);
    if ($driver === 'sqlite') {
        $pdo->exec("CREATE TABLE IF NOT EXISTS colors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            hex TEXT NOT NULL,
            time TEXT NOT NULL,
            user_id INTEGER
        );");
        $pdo->exec("CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            name TEXT,
            created_at TEXT NOT NULL
        );");
        $pdo->exec("CREATE TABLE IF NOT EXISTS uploaded_images (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            path TEXT NOT NULL,
            score REAL NOT NULL,
            name TEXT,
            date TEXT NOT NULL,
            user_id INTEGER
        );");
    } else {
        $pdo->exec("CREATE TABLE IF NOT EXISTS colors (
            id INT AUTO_INCREMENT PRIMARY KEY,
            hex VARCHAR(7) NOT NULL,
            time VARCHAR(64) NOT NULL,
            user_id INT NULL
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
        $pdo->exec("CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(255) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            name VARCHAR(255),
            created_at VARCHAR(64) NOT NULL
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
        $pdo->exec("CREATE TABLE IF NOT EXISTS uploaded_images (
            id INT AUTO_INCREMENT PRIMARY KEY,
            filename VARCHAR(255) NOT NULL,
            path VARCHAR(512) NOT NULL,
            score FLOAT NOT NULL,
            name VARCHAR(255),
            date VARCHAR(64) NOT NULL,
            user_id INT
        ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;");
    }
    send_json(['success' => true, 'message' => 'DB initialized']);
} catch (Exception $e) {
    send_json(['success' => false, 'error' => $e->getMessage()], 500);
}
