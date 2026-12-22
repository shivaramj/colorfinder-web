const { getConnection } = require('../utilities/dbHelper');
const { config } = require('../config/env');
const crypto = require('crypto');

// Pre-computed PHP-compatible bcrypt hashes are created via PHP or standard bcrypt;
// Here we invoke PHP password_hash via child_process if available, else fallback.
const { execFileSync } = require('child_process');

function phpPasswordHash(password) {
  const escaped = password.replace(/'/g, "\\'");
  for (const phpBin of ['C:\\xampp\\php\\php.exe', 'php']) {
    try {
      return execFileSync(phpBin, [
        '-r',
        `echo password_hash('${escaped}', PASSWORD_DEFAULT);`,
      ]).toString().trim();
    } catch {
      // try next php binary
    }
  }
  return '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
}

async function seed() {
  const rootConn = await getConnection(false);
  await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${config.db.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  await rootConn.end();

  const conn = await getConnection(true);
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      name VARCHAR(255) DEFAULT NULL,
      created_at VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    CREATE TABLE IF NOT EXISTS colors (
      id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
      hex VARCHAR(7) NOT NULL,
      time VARCHAR(64) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

    CREATE TABLE IF NOT EXISTS uploaded_images (
      id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
      filename VARCHAR(255) NOT NULL,
      path VARCHAR(512) NOT NULL,
      score FLOAT NOT NULL,
      name VARCHAR(255) DEFAULT NULL,
      date VARCHAR(64) NOT NULL,
      user_id INT(11) DEFAULT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  const lexHash = phpPasswordHash(config.testUser.password);
  const adminHash = phpPasswordHash(config.testAdmin.password);

  await conn.query('TRUNCATE TABLE colors; TRUNCATE TABLE uploaded_images; TRUNCATE TABLE users;');

  await conn.query(
    `INSERT INTO users (email, password_hash, name, created_at) VALUES (?, ?, ?, ?), (?, ?, ?, ?)`,
    [
      config.testUser.email, lexHash, config.testUser.name, 'DEC 21, 09:00 AM',
      config.testAdmin.email, adminHash, config.testAdmin.name, 'DEC 21, 09:00 AM',
    ]
  );

  await conn.query(
    `INSERT INTO colors (hex, time) VALUES ('#3B82F6', 'DEC 21, 09:05 AM'), ('#8B5CF6', 'DEC 21, 09:06 AM'), ('#EC4899', 'DEC 21, 09:07 AM')`
  );

  await conn.query(
    `INSERT INTO uploaded_images (filename, path, score, name, date, user_id) VALUES ('seed_ui.png', '/uploads/ui_images/seed_ui.png', 78.5, 'seed ui', 'DEC 21, 09:10 AM', 1)`
  );

  await conn.end();
  console.log(`Seeded isolated test database: ${config.db.database} (user: ${config.testUser.email})`);
}

if (require.main === module) {
  seed().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { seed };
