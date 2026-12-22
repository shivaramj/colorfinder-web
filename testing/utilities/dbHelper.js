const mysql = require('mysql2/promise');
const { config, assertIsolatedTestEnvironment } = require('../config/env');

async function getConnection(useDb = true) {
  assertIsolatedTestEnvironment();
  return mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: useDb ? config.db.database : undefined,
    multipleStatements: true,
  });
}

module.exports = { getConnection };
