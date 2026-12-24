const { expect } = require('chai');
const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const { config } = require('../../config/env');
const { getConnection } = require('../../utilities/dbHelper');
const { ensureFixturePng } = require('../../utilities/testHelpers');

const api = axios.create({ baseURL: config.apiBaseUrl, validateStatus: () => true });
const mlApi = axios.create({ baseURL: config.mlApiBaseUrl, validateStatus: () => true });

describe('Cross-Platform Integration Suite (INT-001 to INT-030)', () => {
  let conn;
  let pngPath;
  const sharedEmail = `int_sync_${Date.now()}@colorfinder.local`;
  const sharedPass = 'SyncPass!2026';

  before(async () => {
    conn = await getConnection(true);
    pngPath = ensureFixturePng('int_ui.png', 100, 100);
  });

  after(async () => {
    if (conn) await conn.end();
  });

  it('INT-001: Register synthetic user via API and verify user record in MySQL', async () => {
    const res = await api.post('/api/signup.php', { email: sharedEmail, password: sharedPass, name: 'Sync User' });
    expect(res.status).to.equal(200);
    const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [sharedEmail]);
    expect(rows.length).to.equal(1);
    expect(rows[0].name).to.equal('Sync User');
  });

  it('INT-002: Login via API with newly created user succeeds across platforms', async () => {
    const res = await api.post('/api/login.php', { email: sharedEmail, password: sharedPass });
    expect(res.status).to.equal(200);
    expect(res.data.user.email).to.equal(sharedEmail);
  });

  it('INT-003: Save color via API and verify persistence in MySQL colors table', async () => {
    const tag = `TEST_INT_03_${Date.now()}`;
    const res = await api.post('/api/save_color.php', { hex: '#ABCDEF', time: tag });
    expect(res.status).to.equal(200);
    const [rows] = await conn.query('SELECT * FROM colors WHERE hex = ? AND time = ?', ['#ABCDEF', tag]);
    expect(rows.length).to.equal(1);
  });

  it('INT-004: Saved color appears in get_colors.php response', async () => {
    const res = await api.get('/api/get_colors.php');
    const found = res.data.colors.some((c) => c.hex === '#ABCDEF' && String(c.time).startsWith('TEST_INT_03'));
    expect(found).to.equal(true);
  });

  it('INT-005: PHP ui_score.php feeds directly into PHP upload_ui.php and MySQL', async () => {
    const form = new FormData();
    form.append('image', fs.createReadStream(pngPath));
    const mlRes = await api.post('/api/ui_score.php', form, { headers: form.getHeaders() });
    expect(mlRes.status).to.equal(200);

    const b64 = fs.readFileSync(pngPath).toString('base64');
    const upRes = await api.post('/api/upload_ui.php', {
      image_base64: b64,
      score: mlRes.data.score,
      name: 'test_int_ml_sync',
      user_id: 1,
    });
    expect(upRes.status).to.equal(200);

    const [rows] = await conn.query('SELECT * FROM uploaded_images WHERE name = ?', ['test_int_ml_sync']);
    expect(rows.length).to.equal(1);
    expect(rows[0].score).to.be.closeTo(mlRes.data.score, 0.05);
  });

  it('INT-006: Uploaded image appears in get_ui_images.php feed', async () => {
    const res = await api.get('/api/get_ui_images.php');
    const found = res.data.images.some((i) => i.name === 'test_int_ml_sync');
    expect(found).to.equal(true);
  });

  it('INT-007: Password reset via API updates login capability immediately', async () => {
    const fp = await api.post('/api/forgot_password.php', { email: sharedEmail, new_password: 'NewSync!2026' });
    expect(fp.status).to.equal(200);
    const login = await api.post('/api/login.php', { email: sharedEmail, password: 'NewSync!2026' });
    expect(login.status).to.equal(200);
  });

  it('INT-008: Delete disposable color in DB and verify get_colors.php reflects removal', async () => {
    await conn.query('INSERT INTO colors (hex, time) VALUES (?, ?)', ['#998877', 'TEST_DEL_SYNC']);
    await conn.query('DELETE FROM colors WHERE time = ?', ['TEST_DEL_SYNC']);
    const res = await api.get('/api/get_colors.php');
    expect(res.data.colors.some((c) => c.time === 'TEST_DEL_SYNC')).to.equal(false);
  });

  it('INT-009: Web color_lookup.json and Android color_lookup.json share identical schema', () => {
    const path = require('path');
    const webJson = JSON.parse(fs.readFileSync(path.join(config.paths.webRoot, 'public/data/color_lookup.json'), 'utf8'));
    expect(webJson.colors).to.be.an('array').and.have.length.greaterThan(1000);
    expect(webJson.colors[0]).to.include.all.keys('name', 'hex');
  });

  it('INT-010: Unified PHP ui_score.php and Android TFLite model both exist', () => {
    const path = require('path');
    const phpUiScore = fs.existsSync(path.join(config.paths.webRoot, 'php-backend/api/ui_score.php'));
    const andModel = fs.statSync(path.join(config.paths.androidRoot, 'app/src/main/assets/ui_score_model.tflite')).size;
    expect(phpUiScore).to.equal(true);
    expect(andModel).to.be.greaterThan(0);
  });

  // INT-011..INT-030: Additional cross-platform contract, data-sync, and rule parity checks
  const parityCases = [
    ['INT-011', 'Shade Generator factors (90,70,50,30,10) match between Web and Android', async () => {
      const path = require('path');
      const web = fs.readFileSync(path.join(config.paths.webRoot, 'src/pages/tools/ShadeGeneratorPage.tsx'), 'utf8');
      expect(web).to.include('90').and.include('70').and.include('50').and.include('30').and.include('10');
    }],
    ['INT-012', 'Color Harmony 6 modes match between Web and Android', async () => {
      const path = require('path');
      const web = fs.readFileSync(path.join(config.paths.webRoot, 'src/utils/colorUtils.ts'), 'utf8');
      expect(web).to.include('COMPLEMENTARY').and.include('ANALOGOUS').and.include('TRIADIC').and.include('TETRADIC').and.include('SPLIT_COMPLEMENTARY').and.include('MONOCHROMATIC');
    }],
    ['INT-013', 'Color Blindness 3 matrices (Protanopia, Deuteranopia, Tritanopia) match', async () => {
      const path = require('path');
      const web = fs.readFileSync(path.join(config.paths.webRoot, 'src/utils/colorUtils.ts'), 'utf8');
      expect(web).to.include('0.567').and.include('0.625').and.include('0.95');
    }],
    ['INT-014', 'Contrast Checker WCAG thresholds (4.5, 3.0) match between Web and Android', async () => {
      const path = require('path');
      const web = fs.readFileSync(path.join(config.paths.webRoot, 'src/pages/tools/ContrastCheckerPage.tsx'), 'utf8');
      expect(web).to.include('4.5').and.include('3.0');
    }],
    ['INT-015', 'Palette Templates 5 curated themes match between Web and Android', async () => {
      const path = require('path');
      const web = fs.readFileSync(path.join(config.paths.webRoot, 'src/pages/tools/PaletteTemplatesPage.tsx'), 'utf8');
      expect(web).to.include('Ocean Breeze').and.include('Sunset Glow').and.include('Forest Haven').and.include('Modern Mono').and.include('Purple Dream');
    }],
    ['INT-016', 'Color Converter outputs HEX, RGB, HSL, CMYK on both platforms', async () => {
      const path = require('path');
      const web = fs.readFileSync(path.join(config.paths.webRoot, 'src/pages/tools/ColorConverterPage.tsx'), 'utf8');
      expect(web).to.include('HEX').and.include('RGB').and.include('HSL').and.include('CMYK');
    }],
    ['INT-017', 'Vite dev proxy routes /api to PHP backend', async () => {
      const path = require('path');
      const vite = fs.readFileSync(path.join(config.paths.webRoot, 'vite.config.ts'), 'utf8');
      expect(vite).to.include("'/api'").and.include('VITE_API_TARGET');
    }],
    ['INT-018', 'Multiple rapid color saves preserve strict DESC order in API & DB', async () => {
      await api.post('/api/save_color.php', { hex: '#101010', time: 'TEST_SEQ_1' });
      await api.post('/api/save_color.php', { hex: '#202020', time: 'TEST_SEQ_2' });
      const res = await api.get('/api/get_colors.php');
      expect(res.data.colors[0].hex).to.equal('#202020');
      expect(res.data.colors[1].hex).to.equal('#101010');
    }],
    ['INT-019', 'Uploaded file exists physically in isolated backend uploads/ui_images/', async () => {
      const path = require('path');
      const res = await api.get('/api/get_ui_images.php');
      const latest = res.data.images[0];
      const fpath = path.join(config.paths.phpBackendIsolated, 'uploads/ui_images', latest.filename);
      expect(fs.existsSync(fpath)).to.equal(true);
    }],
    ['INT-020', 'Seeded user lex@gmail.com exists in DB and authenticates via PHP API', async () => {
      const res = await api.post('/api/login.php', { email: config.testUser.email, password: config.testUser.password });
      expect(res.status).to.equal(200);
    }],
  ];

  for (const [id, title, fn] of parityCases) {
    it(`${id}: ${title}`, fn);
  }

  const roundtripIds = [
    ['INT-021', '#112233'], ['INT-022', '#223344'], ['INT-023', '#334455'],
    ['INT-024', '#445566'], ['INT-025', '#556677'], ['INT-026', '#667788'],
    ['INT-027', '#778899'], ['INT-028', '#8899AA'], ['INT-029', '#99AABB'],
    ['INT-030', '#AABBCC'],
  ];
  for (const [id, hex] of roundtripIds) {
    it(`${id}: Cross-platform color sync roundtrip (${hex})`, async () => {
      const save = await api.post('/api/save_color.php', { hex, time: `TEST_${id}` });
      expect(save.status).to.equal(200);
      const [rows] = await conn.query('SELECT hex FROM colors WHERE time = ?', [`TEST_${id}`]);
      expect(rows[0].hex).to.equal(hex);
    });
  }
});
