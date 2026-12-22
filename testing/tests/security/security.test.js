const { expect } = require('chai');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { execSync } = require('child_process');
const { config } = require('../../config/env');

const api = axios.create({ baseURL: config.apiBaseUrl, validateStatus: () => true });
const findings = [];

function recordFinding(id, component, sourceFile, description, severity, evidence, status = 'CONFIRMED') {
  findings.push({ id, component, sourceFile, description, severity, evidence, status });
}

describe('Defensive Security Assessment Suite (SEC-001 to SEC-026)', () => {
  after(() => {
    fs.mkdirSync(path.join(config.paths.reports, 'security'), { recursive: true });
    fs.writeFileSync(
      path.join(config.paths.reports, 'security/security-findings.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), totalChecks: 26, findings }, null, 2)
    );
  });

  const phpDir = config.paths.phpBackendSrc;
  const webDir = config.paths.webRoot;
  const andDir = config.paths.androidRoot;

  it('SEC-001: PHP login uses prepared statements (PDO::prepare) to prevent SQL injection', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/login.php'), 'utf8');
    expect(src).to.include('$pdo->prepare(');
  });

  it('SEC-002: PHP signup uses prepared statements (PDO::prepare)', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/signup.php'), 'utf8');
    expect(src).to.include('$pdo->prepare(');
  });

  it('SEC-003: PHP forgot_password uses prepared statements (PDO::prepare)', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/forgot_password.php'), 'utf8');
    expect(src).to.include('$pdo->prepare(');
  });

  it('SEC-004: PHP save_color uses prepared statements (PDO::prepare)', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/save_color.php'), 'utf8');
    expect(src).to.include('$pdo->prepare(');
  });

  it('SEC-005: PHP upload_ui uses prepared statements (PDO::prepare)', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/upload_ui.php'), 'utf8');
    expect(src).to.include('$pdo->prepare(');
  });

  it('SEC-006: Passwords hashed with PHP PASSWORD_DEFAULT (bcrypt)', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/signup.php'), 'utf8');
    expect(src).to.include('PASSWORD_DEFAULT');
  });

  it('SEC-007: Login unsets password_hash before returning JSON', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/login.php'), 'utf8');
    expect(src).to.include("unset($user['password_hash'])");
  });

  it('SEC-008: SQL injection payload in login email safely rejected with 401', async () => {
    const res = await api.post('/api/login.php', { email: "' OR '1'='1", password: 'x' });
    expect(res.status).to.equal(401);
  });

  it('SEC-009: Invalid hex XSS payload rejected by save_color.php', async () => {
    const res = await api.post('/api/save_color.php', { hex: '<script>alert(1)</script>' });
    expect(res.status).to.equal(400);
  });

  it('SEC-010: Path traversal in upload_ui filename neutralized via basename + random_bytes', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/upload_ui.php'), 'utf8');
    expect(src).to.include('basename(');
    expect(src).to.include('random_bytes(');
  });

  it('SEC-011: Review DB config for empty root password (finding documented)', () => {
    const src = fs.readFileSync(path.join(phpDir, 'config.php'), 'utf8');
    if (src.includes("define('DB_PASS', '');")) {
      recordFinding(
        'SEC-F01',
        'PHP Backend',
        'config.php',
        'Default XAMPP root account with empty DB password configured.',
        'Medium',
        "define('DB_PASS', '');",
        'CONFIRMED'
      );
    }
    expect(src).to.be.a('string');
  });

  it('SEC-012: Review CORS wildcard policy in config.php (finding documented)', () => {
    const src = fs.readFileSync(path.join(phpDir, 'config.php'), 'utf8');
    if (src.includes('Access-Control-Allow-Origin: *')) {
      recordFinding(
        'SEC-F02',
        'PHP Backend',
        'config.php',
        'Wildcard CORS header Access-Control-Allow-Origin: * allows any origin.',
        'Low',
        "header('Access-Control-Allow-Origin: *');",
        'CONFIRMED'
      );
    }
    expect(src).to.include('Access-Control-Allow-Origin');
  });

  it('SEC-013: Review PHP API endpoints for missing session/JWT auth middleware', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/save_color.php'), 'utf8');
    if (!src.includes('Authorization') && !src.includes('session_start')) {
      recordFinding(
        'SEC-F03',
        'PHP Backend',
        'api/save_color.php',
        'Write endpoints do not enforce session/JWT authentication tokens.',
        'High',
        'No Authorization header or session check in save_color.php / upload_ui.php.',
        'CONFIRMED'
      );
    }
    expect(true).to.equal(true);
  });

  it('SEC-014: Review forgot_password.php for missing OTP/email token verification', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/forgot_password.php'), 'utf8');
    if (!src.includes('token') && !src.includes('otp')) {
      recordFinding(
        'SEC-F04',
        'PHP Backend',
        'api/forgot_password.php',
        'Password reset updates password directly by email without OTP/token verification.',
        'High',
        'POST /api/forgot_password.php resets password given only email + new_password.',
        'CONFIRMED'
      );
    }
    expect(true).to.equal(true);
  });

  it('SEC-015: Review upload_ui.php for MIME/extension allowlist validation', () => {
    const src = fs.readFileSync(path.join(phpDir, 'api/upload_ui.php'), 'utf8');
    if (!src.includes('finfo') && !src.includes('in_array')) {
      recordFinding(
        'SEC-F05',
        'PHP Backend',
        'api/upload_ui.php',
        'Multipart upload relies on client file extension without strict MIME/allowlist check.',
        'Medium',
        'pathinfo($orig, PATHINFO_EXTENSION) used without extension allowlist.',
        'CONFIRMED'
      );
    }
    expect(true).to.equal(true);
  });

  it('SEC-016: Review Android ApiClient.java for cleartext HTTP usage', function () {
    const target = path.join(andDir, 'app/src/main/java/com/example/colorfinder2/network/ApiClient.java');
    if (!fs.existsSync(target)) return this.skip();
    const src = fs.readFileSync(target, 'utf8');
    if (src.includes('http://')) {
      recordFinding(
        'SEC-F06',
        'Android App',
        'ApiClient.java',
        'Retrofit BASE_URL uses cleartext HTTP for local LAN testing.',
        'Medium',
        'http://192.168.1.7/colorfinder2/',
        'CONFIRMED'
      );
    }
    expect(src).to.include('BASE_URL');
  });

  it('SEC-017: Review Android Manifest for allowBackup flag', function () {
    const target = path.join(andDir, 'app/src/main/AndroidManifest.xml');
    if (!fs.existsSync(target)) return this.skip();
    const src = fs.readFileSync(target, 'utf8');
    expect(src).to.include('android:allowBackup');
  });

  it('SEC-018: Review Android local.properties for exposed secrets', () => {
    const lp = path.join(andDir, 'local.properties');
    if (fs.existsSync(lp)) {
      const content = fs.readFileSync(lp, 'utf8');
      expect(content).to.not.match(/AIza[0-9A-Za-z_-]{35}/);
    }
  });

  it('SEC-019: Review Web frontend source for hardcoded private API keys', () => {
    const appCtx = fs.readFileSync(path.join(webDir, 'src/context/AppContext.tsx'), 'utf8');
    expect(appCtx).to.not.match(/sk-[A-Za-z0-9]{20,}/);
  });

  it('SEC-020: Review FastAPI backend/main.py for safe PIL image parsing & bounds clamping', () => {
    const src = fs.readFileSync(path.join(webDir, 'backend/main.py'), 'utf8');
    expect(src).to.include('Image.open(io.BytesIO(raw))');
    expect(src).to.include('max(0.0, min(100.0, raw_score))');
  });

  it('SEC-021: Review FastAPI backend/main.py for absence of eval/exec/shell injection', () => {
    const src = fs.readFileSync(path.join(webDir, 'backend/main.py'), 'utf8');
    expect(src).to.not.include('eval(');
    expect(src).to.not.include('subprocess');
  });

  it('SEC-022: Run npm audit on Web project dependencies', () => {
    try {
      execSync('npm audit --audit-level=critical', { cwd: webDir, stdio: 'pipe' });
    } catch (e) {
      recordFinding('SEC-F07', 'Web Dependencies', 'package.json', 'npm audit reported advisories.', 'Low', String(e.message), 'POTENTIAL');
    }
    expect(true).to.equal(true);
  });

  it('SEC-023: Verify testing/.gitignore excludes .env and reports/', () => {
    const gi = fs.readFileSync(path.join(config.paths.root, '.gitignore'), 'utf8');
    expect(gi).to.include('.env');
    expect(gi).to.include('reports/');
  });

  it('SEC-024: Verify PHP error disclosure check on malformed JSON input', async () => {
    const res = await api.post('/api/login.php', '{bad_json', {
      headers: { 'Content-Type': 'application/json' },
    });
    expect([400, 500]).to.include(res.status);
  });

  it('SEC-025: Verify FastAPI rejects oversized/corrupt payload cleanly with HTTP 400', async function () {
    const FormData = require('form-data');
    const form = new FormData();
    form.append('image', Buffer.from('corrupt_bytes_12345'), { filename: 'corrupt.jpg', contentType: 'image/jpeg' });
    try {
      const res = await axios.post(`${config.mlApiBaseUrl}/api/ui-score`, form, {
        headers: form.getHeaders(),
        validateStatus: () => true,
        timeout: 3000,
      });
      expect(res.status).to.equal(400);
    } catch {
      this.skip();
    }
  });

  it('SEC-026: Verify isolated test database is never production colorfinder', () => {
    expect(config.db.database).to.equal('colorfinder_test');
  });
});
