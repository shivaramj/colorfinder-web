const { getConnection } = require('../utilities/dbHelper');
const { config } = require('../config/env');

async function cleanup() {
  const conn = await getConnection(true);
  await conn.query(`DELETE FROM users WHERE email NOT IN (?, ?)`, [
    config.testUser.email,
    config.testAdmin.email,
  ]);
  await conn.query(`DELETE FROM colors WHERE time LIKE 'TEST_%' OR hex = '#ABCDEF'`);
  await conn.query(`DELETE FROM uploaded_images WHERE name LIKE 'test_%'`);
  await conn.end();
  console.log(`Cleaned temporary test records from ${config.db.database}`);
}

if (require.main === module) {
  cleanup().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { cleanup };
