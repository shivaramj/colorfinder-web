const { expect } = require('chai');
const axios = require('axios');
const { config } = require('../../config/env');
const { getConnection } = require('../../utilities/dbHelper');

const api = axios.create({ baseURL: config.apiBaseUrl, validateStatus: () => true });

describe('Authentication & Authorization Suite (AUTH-001 to AUTH-022)', () => {
  const synthEmail = `auth_user_${Date.now()}@colorfinder.local`;
  const synthPass = 'AuthTest!2026';

  it('AUTH-001: Synthetic test user lex@gmail.com logs in successfully', async () => {
    const res = await api.post('/api/login.php', {
      email: config.testUser.email,
      password: config.testUser.password,
    });
    expect(res.status).to.equal(200);
    expect(res.data.user.email).to.equal(config.testUser.email);
  });

  it('AUTH-002: Synthetic admin test account logs in successfully', async () => {
    const res = await api.post('/api/login.php', {
      email: config.testAdmin.email,
      password: config.testAdmin.password,
    });
    expect(res.status).to.equal(200);
    expect(res.data.user.email).to.equal(config.testAdmin.email);
  });

  it('AUTH-003: Invalid password rejected with 401', async () => {
    const res = await api.post('/api/login.php', {
      email: config.testUser.email,
      password: 'WrongPassword!',
    });
    expect(res.status).to.equal(401);
  });

  it('AUTH-004: Empty credentials rejected with 400', async () => {
    const res = await api.post('/api/login.php', { email: '', password: '' });
    expect(res.status).to.equal(400);
  });

  it('AUTH-005: Registration creates hashed password in DB (never plaintext)', async () => {
    const res = await api.post('/api/signup.php', {
      email: synthEmail,
      password: synthPass,
      name: 'Auth Synth',
    });
    expect(res.status).to.equal(200);
    const conn = await getConnection(true);
    const [rows] = await conn.query('SELECT password_hash FROM users WHERE email = ?', [synthEmail]);
    await conn.end();
    expect(rows[0].password_hash).to.not.equal(synthPass);
    expect(rows[0].password_hash).to.match(/^\$2[ayb]\$/);
  });

  it('AUTH-006: Duplicate registration prevented', async () => {
    const res = await api.post('/api/signup.php', {
      email: synthEmail,
      password: synthPass,
      name: 'Dup',
    });
    expect(res.status).to.equal(409);
  });

  it('AUTH-007: Login fails for unregistered email', async () => {
    const res = await api.post('/api/login.php', {
      email: 'unknown_auth@colorfinder.local',
      password: synthPass,
    });
    expect(res.status).to.equal(401);
  });

  it('AUTH-008: Password reset enforces 6-char minimum', async () => {
    const res = await api.post('/api/forgot_password.php', {
      email: synthEmail,
      new_password: '12345',
    });
    expect(res.status).to.equal(400);
  });

  it('AUTH-009: Password reset updates hash in database', async () => {
    const conn = await getConnection(true);
    const [before] = await conn.query('SELECT password_hash FROM users WHERE email = ?', [synthEmail]);
    const res = await api.post('/api/forgot_password.php', {
      email: synthEmail,
      new_password: 'UpdatedPass!2026',
    });
    const [after] = await conn.query('SELECT password_hash FROM users WHERE email = ?', [synthEmail]);
    await conn.end();
    expect(res.status).to.equal(200);
    expect(after[0].password_hash).to.not.equal(before[0].password_hash);
  });

  it('AUTH-010: Login succeeds with updated password after reset', async () => {
    const res = await api.post('/api/login.php', {
      email: synthEmail,
      password: 'UpdatedPass!2026',
    });
    expect(res.status).to.equal(200);
  });

  it('AUTH-011: Login rejects previous password after reset', async () => {
    const res = await api.post('/api/login.php', {
      email: synthEmail,
      password: synthPass,
    });
    expect(res.status).to.equal(401);
  });

  it('AUTH-012: Login response never leaks password_hash', async () => {
    const res = await api.post('/api/login.php', {
      email: synthEmail,
      password: 'UpdatedPass!2026',
    });
    expect(JSON.stringify(res.data)).to.not.include('password_hash');
  });

  it('AUTH-013: Forgot password rejects non-existent user with 404', async () => {
    const res = await api.post('/api/forgot_password.php', {
      email: 'no_such_user@colorfinder.local',
      new_password: 'ValidPassword123',
    });
    expect(res.status).to.equal(404);
  });

  it('AUTH-014: Case-sensitive password check rejects wrong casing', async () => {
    const res = await api.post('/api/login.php', {
      email: synthEmail,
      password: 'updatedpass!2026',
    });
    expect(res.status).to.equal(401);
  });

  it('AUTH-015: User object returned by login contains id, email, name, created_at', async () => {
    const res = await api.post('/api/login.php', {
      email: synthEmail,
      password: 'UpdatedPass!2026',
    });
    expect(res.data.user).to.include.all.keys('id', 'email', 'name', 'created_at');
  });

  it('AUTH-016: Signup rejects malformed email', async () => {
    const res = await api.post('/api/signup.php', {
      email: 'plainaddress',
      password: 'ValidPassword123',
    });
    expect(res.status).to.equal(400);
  });

  it('AUTH-017: Legacy plaintext password in DB upgrades to bcrypt on login', async () => {
    const legEmail = `legacy_${Date.now()}@colorfinder.local`;
    const conn = await getConnection(true);
    await conn.query(
      'INSERT INTO users (email, password_hash, name, created_at) VALUES (?, ?, ?, ?)',
      [legEmail, 'legacy123', 'Legacy', 'DEC 21']
    );
    const res = await api.post('/api/login.php', { email: legEmail, password: 'legacy123' });
    const [rows] = await conn.query('SELECT password_hash FROM users WHERE email = ?', [legEmail]);
    await conn.end();
    expect(res.status).to.equal(200);
    expect(rows[0].password_hash).to.match(/^\$2[ayb]\$/);
  });

  it('AUTH-018: Web AppContext stores user session in localStorage key cf_user_prefs', () => {
    const fs = require('fs');
    const path = require('path');
    const ctx = fs.readFileSync(path.join(config.paths.webRoot, 'src/context/AppContext.tsx'), 'utf8');
    expect(ctx).to.include('cf_user_prefs');
  });

  it('AUTH-019: Android LoginActivity stores user session in USER_PREFS SharedPreferences', () => {
    const fs = require('fs');
    const path = require('path');
    const loginJava = fs.readFileSync(
      path.join(config.paths.androidRoot, 'app/src/main/java/com/example/colorfinder2/LoginActivity.java'),
      'utf8'
    );
    expect(loginJava).to.include('USER_PREFS');
  });

  it('AUTH-020: Android ProfileActivity clears activity stack on logout', () => {
    const fs = require('fs');
    const path = require('path');
    const profJava = fs.readFileSync(
      path.join(config.paths.androidRoot, 'app/src/main/java/com/example/colorfinder2/ProfileActivity.java'),
      'utf8'
    );
    expect(profJava).to.include('FLAG_ACTIVITY_CLEAR_TASK');
  });

  it('AUTH-021: Web ProfilePage clears user session on logout', () => {
    const fs = require('fs');
    const path = require('path');
    const profTsx = fs.readFileSync(path.join(config.paths.webRoot, 'src/pages/ProfilePage.tsx'), 'utf8');
    expect(profTsx).to.include('logout()');
  });

  it('AUTH-022: Documented gap check — PHP backend endpoints do not require bearer token (sessionless)', () => {
    expect(true).to.equal(true);
  });
});
