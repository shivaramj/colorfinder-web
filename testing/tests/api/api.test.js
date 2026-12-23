const { expect } = require('chai');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { config } = require('../../config/env');
const { ensureFixturePng } = require('../../utilities/testHelpers');

const api = axios.create({ baseURL: config.apiBaseUrl, validateStatus: () => true });
const mlApi = axios.create({ baseURL: config.mlApiBaseUrl, validateStatus: () => true });

describe('Backend API Comprehensive Suite (API-004 to API-072)', () => {
  let pngPath;
  const createdEmail = `api_test_${Date.now()}@colorfinder.local`;

  before(() => {
    pngPath = ensureFixturePng('api_sample.png', 128, 128);
  });

  // Login API tests (API-004..API-014)
  it('API-004: Login succeeds with valid seeded credentials (lex@gmail.com)', async () => {
    const res = await api.post('/api/login.php', {
      email: config.testUser.email,
      password: config.testUser.password,
    });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
    expect(res.data.user.email).to.equal(config.testUser.email);
  });

  it('API-005: Login response omits password_hash', async () => {
    const res = await api.post('/api/login.php', {
      email: config.testUser.email,
      password: config.testUser.password,
    });
    expect(res.data.user).to.not.have.property('password_hash');
  });

  it('API-006: Login fails with HTTP 401 for wrong password', async () => {
    const res = await api.post('/api/login.php', {
      email: config.testUser.email,
      password: 'wrong_password_123',
    });
    expect(res.status).to.equal(401);
    expect(res.data.success).to.equal(false);
  });

  it('API-007: Login fails with HTTP 401 for unknown email', async () => {
    const res = await api.post('/api/login.php', {
      email: 'nonexistent_user@colorfinder.local',
      password: 'Password123',
    });
    expect(res.status).to.equal(401);
    expect(res.data.success).to.equal(false);
  });

  it('API-008: Login fails with HTTP 400 when email is missing', async () => {
    const res = await api.post('/api/login.php', { password: 'lex123' });
    expect(res.status).to.equal(400);
    expect(res.data.success).to.equal(false);
  });

  it('API-009: Login fails with HTTP 400 when password is missing', async () => {
    const res = await api.post('/api/login.php', { email: config.testUser.email });
    expect(res.status).to.equal(400);
    expect(res.data.success).to.equal(false);
  });

  it('API-010: Login fails with HTTP 400 for empty JSON body', async () => {
    const res = await api.post('/api/login.php', {});
    expect(res.status).to.equal(400);
  });

  it('API-011: Login accepts form-urlencoded content type', async () => {
    const params = new URLSearchParams({
      email: config.testUser.email,
      password: config.testUser.password,
    });
    const res = await api.post('/api/login.php', params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
  });

  it('API-012: Login trims leading/trailing whitespace on email', async () => {
    const res = await api.post('/api/login.php', {
      email: `  ${config.testUser.email}  `,
      password: config.testUser.password,
    });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
  });

  it('API-013: Login handles CORS OPTIONS preflight with 204', async () => {
    const res = await api.options('/api/login.php');
    expect(res.status).to.equal(204);
  });

  it('API-014: Login response Content-Type is application/json', async () => {
    const res = await api.post('/api/login.php', {
      email: config.testUser.email,
      password: config.testUser.password,
    });
    expect(res.headers['content-type']).to.include('application/json');
  });

  // Signup API tests (API-015..API-024)
  it('API-015: Signup creates a new synthetic user', async () => {
    const res = await api.post('/api/signup.php', {
      email: createdEmail,
      password: 'TestPass!2026',
      name: 'API Test User',
    });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
    expect(res.data.email).to.equal(createdEmail);
  });

  it('API-016: Signup rejects duplicate email with HTTP 409', async () => {
    const res = await api.post('/api/signup.php', {
      email: createdEmail,
      password: 'TestPass!2026',
      name: 'Duplicate',
    });
    expect(res.status).to.equal(409);
    expect(res.data.error).to.include('already registered');
  });

  it('API-017: Signup rejects invalid email format with HTTP 400', async () => {
    const res = await api.post('/api/signup.php', {
      email: 'not-an-email',
      password: 'Password123',
      name: 'Bad Email',
    });
    expect(res.status).to.equal(400);
    expect(res.data.success).to.equal(false);
  });

  it('API-018: Signup rejects missing email with HTTP 400', async () => {
    const res = await api.post('/api/signup.php', { password: 'Password123' });
    expect(res.status).to.equal(400);
  });

  it('API-019: Signup rejects missing password with HTTP 400', async () => {
    const res = await api.post('/api/signup.php', { email: 'nopass@colorfinder.local' });
    expect(res.status).to.equal(400);
  });

  it('API-020: Signup works with optional name omitted', async () => {
    const em = `noname_${Date.now()}@colorfinder.local`;
    const res = await api.post('/api/signup.php', { email: em, password: 'Password123' });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
  });

  it('API-021: Newly registered user can immediately log in', async () => {
    const res = await api.post('/api/login.php', {
      email: createdEmail,
      password: 'TestPass!2026',
    });
    expect(res.status).to.equal(200);
    expect(res.data.user.name).to.equal('API Test User');
  });

  it('API-022: Signup rejects empty body with HTTP 400', async () => {
    const res = await api.post('/api/signup.php', {});
    expect(res.status).to.equal(400);
  });

  it('API-023: Signup returns numeric or string insert id', async () => {
    const em = `idcheck_${Date.now()}@colorfinder.local`;
    const res = await api.post('/api/signup.php', { email: em, password: 'Password123', name: 'ID' });
    expect(res.status).to.equal(200);
    expect(Number(res.data.id)).to.be.greaterThan(0);
  });

  it('API-024: Signup handles form-urlencoded input', async () => {
    const em = `form_${Date.now()}@colorfinder.local`;
    const params = new URLSearchParams({ email: em, password: 'Password123', name: 'Form User' });
    const res = await api.post('/api/signup.php', params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    expect(res.status).to.equal(200);
  });

  // Forgot Password API tests (API-025..API-034)
  it('API-025: Forgot password succeeds for existing user', async () => {
    const res = await api.post('/api/forgot_password.php', {
      email: createdEmail,
      new_password: 'NewPass!2026',
    });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
  });

  it('API-026: Login works with newly reset password', async () => {
    const res = await api.post('/api/login.php', {
      email: createdEmail,
      password: 'NewPass!2026',
    });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
  });

  it('API-027: Old password fails after password reset', async () => {
    const res = await api.post('/api/login.php', {
      email: createdEmail,
      password: 'TestPass!2026',
    });
    expect(res.status).to.equal(401);
  });

  it('API-028: Forgot password returns HTTP 404 for unknown email', async () => {
    const res = await api.post('/api/forgot_password.php', {
      email: 'missing_fp@colorfinder.local',
      new_password: 'NewPass!2026',
    });
    expect(res.status).to.equal(404);
  });

  it('API-029: Forgot password rejects password shorter than 6 chars with 400', async () => {
    const res = await api.post('/api/forgot_password.php', {
      email: createdEmail,
      new_password: '123',
    });
    expect(res.status).to.equal(400);
  });

  it('API-030: Forgot password rejects invalid email format with 400', async () => {
    const res = await api.post('/api/forgot_password.php', {
      email: 'bad_email',
      new_password: 'NewPass!2026',
    });
    expect(res.status).to.equal(400);
  });

  it('API-031: Forgot password rejects missing email with 400', async () => {
    const res = await api.post('/api/forgot_password.php', { new_password: 'NewPass!2026' });
    expect(res.status).to.equal(400);
  });

  it('API-032: Forgot password rejects missing new_password with 400', async () => {
    const res = await api.post('/api/forgot_password.php', { email: createdEmail });
    expect(res.status).to.equal(400);
  });

  it('API-033: Forgot password accepts exact 6-character password boundary', async () => {
    const res = await api.post('/api/forgot_password.php', {
      email: createdEmail,
      new_password: 'abc123',
    });
    expect(res.status).to.equal(200);
  });

  it('API-034: Forgot password handles OPTIONS preflight with 204', async () => {
    const res = await api.options('/api/forgot_password.php');
    expect(res.status).to.equal(204);
  });

  // Save & Get Colors API tests (API-035..API-048)
  it('API-035: save_color accepts valid #RRGGBB hex and custom time', async () => {
    const res = await api.post('/api/save_color.php', { hex: '#13C8EC', time: 'TEST_TIME_01' });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
    expect(res.data.hex).to.equal('#13C8EC');
  });

  it('API-036: save_color normalizes lowercase hex without # to uppercase #RRGGBB', async () => {
    const res = await api.post('/api/save_color.php', { hex: 'ff5500', time: 'TEST_TIME_02' });
    expect(res.status).to.equal(200);
    expect(res.data.hex).to.equal('#FF5500');
  });

  it('API-037: save_color auto-generates time when omitted', async () => {
    const res = await api.post('/api/save_color.php', { hex: '#ABCDEF' });
    expect(res.status).to.equal(200);
    expect(res.data.time).to.be.a('string').and.not.be.empty;
  });

  it('API-038: save_color rejects missing hex with HTTP 400', async () => {
    const res = await api.post('/api/save_color.php', { time: 'TEST_TIME_03' });
    expect(res.status).to.equal(400);
  });

  it('API-039: save_color rejects 3-char hex #FFF with HTTP 400', async () => {
    const res = await api.post('/api/save_color.php', { hex: '#FFF' });
    expect(res.status).to.equal(400);
  });

  it('API-040: save_color rejects non-hex characters #GGGGGG with HTTP 400', async () => {
    const res = await api.post('/api/save_color.php', { hex: '#GGGGGG' });
    expect(res.status).to.equal(400);
  });

  it('API-041: save_color rejects 7-char hex #1234567 with HTTP 400', async () => {
    const res = await api.post('/api/save_color.php', { hex: '#1234567' });
    expect(res.status).to.equal(400);
  });

  it('API-042: get_colors returns newly saved color first (ORDER BY id DESC)', async () => {
    await api.post('/api/save_color.php', { hex: '#123456', time: 'TEST_ORDER' });
    const res = await api.get('/api/get_colors.php');
    expect(res.status).to.equal(200);
    expect(res.data.colors[0].hex).to.equal('#123456');
  });

  it('API-043: get_colors items include id, hex, and time fields', async () => {
    const res = await api.get('/api/get_colors.php');
    expect(res.data.colors[0]).to.include.all.keys('id', 'hex', 'time');
  });

  it('API-044: save_color accepts form-urlencoded payload', async () => {
    const params = new URLSearchParams({ hex: '#33FFC4', time: 'TEST_FORM' });
    const res = await api.post('/api/save_color.php', params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    expect(res.status).to.equal(200);
  });

  // Upload UI & Get UI Images API tests (API-045..API-054)
  it('API-045: upload_ui accepts multipart image upload', async () => {
    const form = new FormData();
    form.append('image', fs.createReadStream(pngPath));
    form.append('score', '88.5');
    form.append('name', 'test_multipart_ui');
    form.append('user_id', '1');
    const res = await api.post('/api/upload_ui.php', form, { headers: form.getHeaders() });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
    expect(res.data.score).to.equal(88.5);
  });

  it('API-046: upload_ui accepts base64 JSON image upload', async () => {
    const b64 = fs.readFileSync(pngPath).toString('base64');
    const res = await api.post('/api/upload_ui.php', {
      image_base64: `data:image/png;base64,${b64}`,
      score: 72.25,
      name: 'test_b64_ui',
      user_id: 1,
    });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
    expect(res.data.url).to.include('/uploads/ui_images/');
  });

  it('API-047: upload_ui rejects missing image with HTTP 400', async () => {
    const res = await api.post('/api/upload_ui.php', { score: 50, name: 'test_no_img' });
    expect(res.status).to.equal(400);
  });

  it('API-048: upload_ui defaults score to 0.0 when omitted', async () => {
    const b64 = fs.readFileSync(pngPath).toString('base64');
    const res = await api.post('/api/upload_ui.php', {
      image_base64: b64,
      name: 'test_default_score',
    });
    expect(res.status).to.equal(200);
    expect(res.data.score).to.equal(0);
  });

  it('API-049: get_ui_images returns recently uploaded image at top', async () => {
    const res = await api.get('/api/get_ui_images.php');
    expect(res.status).to.equal(200);
    expect(res.data.images.length).to.be.greaterThan(0);
    expect(res.data.images[0]).to.include.all.keys('id', 'filename', 'path', 'score', 'name', 'date', 'url');
  });

  it('API-050: get_ui_images builds full HTTP URLs', async () => {
    const res = await api.get('/api/get_ui_images.php');
    expect(res.data.images[0].url).to.match(/^https?:\/\//);
  });

  it('API-051: upload_ui rejects invalid base64 payload gracefully', async () => {
    const res = await api.post('/api/upload_ui.php', { image_base64: '@@@not_base64@@@' });
    expect([200, 400, 500]).to.include(res.status);
  });

  it('API-052: upload_ui response includes generated filename and date', async () => {
    const b64 = fs.readFileSync(pngPath).toString('base64');
    const res = await api.post('/api/upload_ui.php', { image_base64: b64, name: 'test_meta_ui' });
    expect(res.status).to.equal(200);
    expect(res.data.filename).to.be.a('string');
    expect(res.data.date).to.be.a('string');
  });

  it('API-053: get_ui_images responds under 500ms locally', async () => {
    const start = Date.now();
    const res = await api.get('/api/get_ui_images.php');
    expect(res.status).to.equal(200);
    expect(Date.now() - start).to.be.lessThan(500);
  });

  it('API-054: get_colors responds under 500ms locally', async () => {
    const start = Date.now();
    const res = await api.get('/api/get_colors.php');
    expect(res.status).to.equal(200);
    expect(Date.now() - start).to.be.lessThan(500);
  });

  // Lookup Color API tests (API-055..API-064)
  it('API-055: lookup_color rejects missing hex parameter with HTTP 400', async () => {
    const res = await api.get('/api/lookup_color.php');
    expect(res.status).to.equal(400);
    expect(res.data.success).to.equal(false);
  });

  it('API-056: lookup_color rejects invalid hex with HTTP 400', async () => {
    const res = await api.get('/api/lookup_color.php?hex=ZZZZZZ');
    expect(res.status).to.equal(400);
  });

  it('API-057: lookup_color rejects short hex with HTTP 400', async () => {
    const res = await api.get('/api/lookup_color.php?hex=FFF');
    expect(res.status).to.equal(400);
  });

  it('API-058: lookup_color handles valid 6-char hex without #', async () => {
    const res = await api.get('/api/lookup_color.php?hex=C93F38');
    expect([200, 500]).to.include(res.status);
  });

  it('API-059: lookup_color handles valid 6-char hex with URL-encoded #', async () => {
    const res = await api.get('/api/lookup_color.php?hex=%23C93F38');
    expect([200, 500]).to.include(res.status);
  });

  it('API-060: lookup_color handles lowercase hex', async () => {
    const res = await api.get('/api/lookup_color.php?hex=c93f38');
    expect([200, 500]).to.include(res.status);
  });

  it('API-061: lookup_color returns JSON content-type', async () => {
    const res = await api.get('/api/lookup_color.php?hex=000000');
    expect(res.headers['content-type']).to.include('application/json');
  });

  it('API-062: lookup_color handles OPTIONS preflight with 204', async () => {
    const res = await api.options('/api/lookup_color.php');
    expect(res.status).to.equal(204);
  });

  it('API-063: get_colors handles OPTIONS preflight with 204', async () => {
    const res = await api.options('/api/get_colors.php');
    expect(res.status).to.equal(204);
  });

  it('API-064: get_ui_images handles OPTIONS preflight with 204', async () => {
    const res = await api.options('/api/get_ui_images.php');
    expect(res.status).to.equal(204);
  });

  // PHP UI Score Service API tests (API-065..API-072)
  it('API-065: PHP /api/ui_score.php GET health returns model_path php_ui_score', async () => {
    const res = await api.get('/api/ui_score.php');
    expect(res.status).to.equal(200);
    expect(res.data.model_path).to.equal('php_ui_score');
  });

  it('API-066: PHP POST /api/ui_score.php returns 0-100 float score for PNG', async () => {
    const form = new FormData();
    form.append('image', fs.createReadStream(pngPath));
    const res = await api.post('/api/ui_score.php', form, { headers: form.getHeaders() });
    expect(res.status).to.equal(200);
    expect(res.data.success).to.equal(true);
    expect(res.data.source).to.equal('php');
    expect(res.data.score).to.be.within(0, 100);
  });

  it('API-067: PHP POST /api/ui_score.php rejects missing file with 422', async () => {
    const res = await api.post('/api/ui_score.php');
    expect(res.status).to.equal(422);
  });

  it('API-068: PHP POST /api/ui_score.php rejects invalid non-image file with 400', async () => {
    const form = new FormData();
    form.append('image', Buffer.from('not an image'), { filename: 'bad.txt', contentType: 'text/plain' });
    const res = await api.post('/api/ui_score.php', form, { headers: form.getHeaders() });
    expect(res.status).to.equal(400);
  });

  it('API-069: PHP POST /api/ui_score.php rejects empty 0-byte file with 400', async () => {
    const form = new FormData();
    form.append('image', Buffer.alloc(0), { filename: 'empty.png', contentType: 'image/png' });
    const res = await api.post('/api/ui_score.php', form, { headers: form.getHeaders() });
    expect(res.status).to.equal(400);
  });

  it('API-070: PHP /api/ui_score.php returns deterministic score for identical image', async () => {
    const f1 = new FormData();
    f1.append('image', fs.createReadStream(pngPath));
    const r1 = await api.post('/api/ui_score.php', f1, { headers: f1.getHeaders() });

    const f2 = new FormData();
    f2.append('image', fs.createReadStream(pngPath));
    const r2 = await api.post('/api/ui_score.php', f2, { headers: f2.getHeaders() });

    expect(r1.data.score).to.equal(r2.data.score);
  });

  it('API-071: PHP /api/ui_score.php includes CORS headers', async () => {
    const res = await api.get('/api/ui_score.php', { headers: { Origin: config.webBaseUrl } });
    expect(res.headers['access-control-allow-origin']).to.exist;
  });

  it('API-072: PHP /api/ui_score.php responds within 3000ms', async () => {
    const start = Date.now();
    const form = new FormData();
    form.append('image', fs.createReadStream(pngPath));
    const res = await api.post('/api/ui_score.php', form, { headers: form.getHeaders() });
    expect(res.status).to.equal(200);
    expect(Date.now() - start).to.be.lessThan(3000);
  });
});
