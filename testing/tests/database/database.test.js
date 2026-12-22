const { expect } = require('chai');
const { getConnection } = require('../../utilities/dbHelper');
const { config } = require('../../config/env');

describe('Database Integrity Suite (DB-001 to DB-026)', () => {
  let conn;

  before(async () => {
    conn = await getConnection(true);
  });

  after(async () => {
    if (conn) await conn.end();
  });

  it('DB-001: Connects successfully to isolated colorfinder_test database', async () => {
    const [rows] = await conn.query('SELECT DATABASE() AS db');
    expect(rows[0].db).to.equal(config.db.database);
  });

  it('DB-002: Required table "users" exists', async () => {
    const [rows] = await conn.query("SHOW TABLES LIKE 'users'");
    expect(rows.length).to.equal(1);
  });

  it('DB-003: Required table "colors" exists', async () => {
    const [rows] = await conn.query("SHOW TABLES LIKE 'colors'");
    expect(rows.length).to.equal(1);
  });

  it('DB-004: Required table "uploaded_images" exists', async () => {
    const [rows] = await conn.query("SHOW TABLES LIKE 'uploaded_images'");
    expect(rows.length).to.equal(1);
  });

  it('DB-005: users table has primary key on id', async () => {
    const [rows] = await conn.query('DESCRIBE users');
    const idCol = rows.find((r) => r.Field === 'id');
    expect(idCol.Key).to.equal('PRI');
  });

  it('DB-006: users table enforces UNIQUE constraint on email', async () => {
    const [rows] = await conn.query('DESCRIBE users');
    const emailCol = rows.find((r) => r.Field === 'email');
    expect(emailCol.Key).to.equal('UNI');
  });

  it('DB-007: users table enforces NOT NULL on password_hash', async () => {
    const [rows] = await conn.query('DESCRIBE users');
    const col = rows.find((r) => r.Field === 'password_hash');
    expect(col.Null).to.equal('NO');
  });

  it('DB-008: users table allows NULL on name', async () => {
    const [rows] = await conn.query('DESCRIBE users');
    const col = rows.find((r) => r.Field === 'name');
    expect(col.Null).to.equal('YES');
  });

  it('DB-009: colors table enforces varchar(7) on hex', async () => {
    const [rows] = await conn.query('DESCRIBE colors');
    const col = rows.find((r) => r.Field === 'hex');
    expect(col.Type.toLowerCase()).to.equal('varchar(7)');
  });

  it('DB-010: uploaded_images table has float score column', async () => {
    const [rows] = await conn.query('DESCRIBE uploaded_images');
    const col = rows.find((r) => r.Field === 'score');
    expect(col.Type.toLowerCase()).to.include('float');
  });

  it('DB-011: Seeded test user lex@gmail.com exists in users table', async () => {
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [config.testUser.email]);
    expect(rows.length).to.equal(1);
    expect(rows[0].password_hash).to.match(/^\$2[ayb]\$/);
  });

  it('DB-012: Duplicate email insertion throws ER_DUP_ENTRY', async () => {
    let failed = false;
    try {
      await conn.query(
        'INSERT INTO users (email, password_hash, name, created_at) VALUES (?, ?, ?, ?)',
        [config.testUser.email, 'hash', 'dup', 'NOW']
      );
    } catch (e) {
      failed = e.code === 'ER_DUP_ENTRY';
    }
    expect(failed).to.equal(true);
  });

  it('DB-013: Insert and retrieve synthetic color record', async () => {
    const [ins] = await conn.query('INSERT INTO colors (hex, time) VALUES (?, ?)', ['#ABCDEF', 'TEST_DB_13']);
    const [rows] = await conn.query('SELECT * FROM colors WHERE id = ?', [ins.insertId]);
    expect(rows[0].hex).to.equal('#ABCDEF');
  });

  it('DB-014: Update synthetic color record', async () => {
    const [ins] = await conn.query('INSERT INTO colors (hex, time) VALUES (?, ?)', ['#112233', 'TEST_DB_14']);
    await conn.query('UPDATE colors SET hex = ? WHERE id = ?', ['#445566', ins.insertId]);
    const [rows] = await conn.query('SELECT hex FROM colors WHERE id = ?', [ins.insertId]);
    expect(rows[0].hex).to.equal('#445566');
  });

  it('DB-015: Delete synthetic color record', async () => {
    const [ins] = await conn.query('INSERT INTO colors (hex, time) VALUES (?, ?)', ['#778899', 'TEST_DB_15']);
    await conn.query('DELETE FROM colors WHERE id = ?', [ins.insertId]);
    const [rows] = await conn.query('SELECT * FROM colors WHERE id = ?', [ins.insertId]);
    expect(rows.length).to.equal(0);
  });

  it('DB-016: Transaction commit persists color record', async () => {
    await conn.beginTransaction();
    const [ins] = await conn.query('INSERT INTO colors (hex, time) VALUES (?, ?)', ['#AABBCC', 'TEST_DB_COMMIT']);
    await conn.commit();
    const [rows] = await conn.query('SELECT * FROM colors WHERE id = ?', [ins.insertId]);
    expect(rows.length).to.equal(1);
  });

  it('DB-017: Transaction rollback reverts uncommitted color record', async () => {
    await conn.beginTransaction();
    const [ins] = await conn.query('INSERT INTO colors (hex, time) VALUES (?, ?)', ['#DDEEFF', 'TEST_DB_ROLLBACK']);
    await conn.rollback();
    const [rows] = await conn.query('SELECT * FROM colors WHERE id = ?', [ins.insertId]);
    expect(rows.length).to.equal(0);
  });

  it('DB-018: Insert and retrieve uploaded_images record with user_id', async () => {
    const [ins] = await conn.query(
      'INSERT INTO uploaded_images (filename, path, score, name, date, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      ['test_db.png', '/uploads/ui_images/test_db.png', 91.2, 'test_db_ui', 'DEC 21', 1]
    );
    const [rows] = await conn.query('SELECT * FROM uploaded_images WHERE id = ?', [ins.insertId]);
    expect(rows[0].score).to.be.closeTo(91.2, 0.01);
  });

  it('DB-019: Update uploaded_images score', async () => {
    const [ins] = await conn.query(
      'INSERT INTO uploaded_images (filename, path, score, name, date, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      ['test_db2.png', '/uploads/ui_images/test_db2.png', 50.0, 'test_db_ui2', 'DEC 21', 1]
    );
    await conn.query('UPDATE uploaded_images SET score = ? WHERE id = ?', [77.5, ins.insertId]);
    const [rows] = await conn.query('SELECT score FROM uploaded_images WHERE id = ?', [ins.insertId]);
    expect(rows[0].score).to.equal(77.5);
  });

  it('DB-020: Delete uploaded_images record', async () => {
    const [ins] = await conn.query(
      'INSERT INTO uploaded_images (filename, path, score, name, date, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      ['test_db3.png', '/uploads/ui_images/test_db3.png', 40.0, 'test_db_ui3', 'DEC 21', 1]
    );
    await conn.query('DELETE FROM uploaded_images WHERE id = ?', [ins.insertId]);
    const [rows] = await conn.query('SELECT * FROM uploaded_images WHERE id = ?', [ins.insertId]);
    expect(rows.length).to.equal(0);
  });

  it('DB-021: Charset of colors table is utf8mb4', async () => {
    const [rows] = await conn.query("SHOW TABLE STATUS LIKE 'colors'");
    expect(rows[0].Collation).to.include('utf8mb4');
  });

  it('DB-022: Charset of users table is utf8mb4', async () => {
    const [rows] = await conn.query("SHOW TABLE STATUS LIKE 'users'");
    expect(rows[0].Collation).to.include('utf8mb4');
  });

  it('DB-023: Seeded colors count is at least 3', async () => {
    const [rows] = await conn.query('SELECT COUNT(*) AS cnt FROM colors');
    expect(rows[0].cnt).to.be.at.least(3);
  });

  it('DB-024: Ordering colors by id DESC returns newest first', async () => {
    const [rows] = await conn.query('SELECT id FROM colors ORDER BY id DESC LIMIT 2');
    if (rows.length === 2) expect(rows[0].id).to.be.greaterThan(rows[1].id);
  });

  it('DB-025: Logical join between uploaded_images.user_id and users.id resolves cleanly', async () => {
    const [rows] = await conn.query(
      'SELECT u.email, ui.score FROM uploaded_images ui JOIN users u ON ui.user_id = u.id LIMIT 5'
    );
    expect(rows).to.be.an('array');
  });

  it('DB-026: NOT NULL violation on colors.hex is rejected', async () => {
    let failed = false;
    try {
      await conn.query('INSERT INTO colors (hex, time) VALUES (NULL, ?)', ['TEST_NULL']);
    } catch {
      failed = true;
    }
    expect(failed).to.equal(true);
  });
});
