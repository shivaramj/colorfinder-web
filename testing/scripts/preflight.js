const axios = require('axios');
const { execSync } = require('child_process');
const fs = require('fs');
const { config, assertIsolatedTestEnvironment } = require('../config/env');
const { getConnection } = require('../utilities/dbHelper');

async function preflight() {
  assertIsolatedTestEnvironment();
  const checks = [];

  // 1. MySQL check
  try {
    const conn = await getConnection(false);
    await conn.query('SELECT 1');
    await conn.end();
    checks.push({ service: 'MySQL Test DB', status: 'OK' });
  } catch (e) {
    checks.push({ service: 'MySQL Test DB', status: 'FAIL', detail: e.message });
  }

  // 2. Web App check
  try {
    const res = await axios.get(config.webBaseUrl, { timeout: 3000 });
    checks.push({ service: 'Web App (Vite)', status: res.status === 200 ? 'OK' : 'WARN' });
  } catch {
    checks.push({ service: 'Web App (Vite)', status: 'DOWN', detail: config.webBaseUrl });
  }

  // 3. PHP API check
  try {
    const res = await axios.get(`${config.apiBaseUrl}/api/get_colors.php`, { timeout: 3000 });
    checks.push({ service: 'PHP Test Backend', status: res.status === 200 ? 'OK' : 'WARN' });
  } catch {
    checks.push({ service: 'PHP Test Backend', status: 'DOWN', detail: config.apiBaseUrl });
  }

  // 4. FastAPI ML check
  try {
    const res = await axios.get(`${config.mlApiBaseUrl}/health`, { timeout: 3000 });
    checks.push({ service: 'FastAPI ML TFLite', status: res.data?.model_loaded ? 'OK' : 'WARN' });
  } catch {
    checks.push({ service: 'FastAPI ML TFLite', status: 'DOWN', detail: config.mlApiBaseUrl });
  }

  // 5. Android APK & ADB check
  checks.push({
    service: 'Android Debug APK',
    status: fs.existsSync(config.androidAppPath) ? 'OK' : 'MISSING',
  });
  try {
    const out = execSync(`"${process.env.LOCALAPPDATA}\\Android\\Sdk\\platform-tools\\adb.exe" devices`).toString();
    const connected = out.includes(config.androidDeviceName) || out.includes('\tdevice');
    checks.push({ service: 'ADB Device', status: connected ? 'OK' : 'NONE' });
  } catch {
    checks.push({ service: 'ADB Device', status: 'UNAVAILABLE' });
  }

  // 6. Appium check
  try {
    const res = await axios.get(`${config.appiumServerUrl}/status`, { timeout: 2000 });
    checks.push({ service: 'Appium Server', status: res.status === 200 ? 'OK' : 'DOWN' });
  } catch {
    checks.push({ service: 'Appium Server', status: 'DOWN', detail: config.appiumServerUrl });
  }

  console.table(checks);
}

if (require.main === module) {
  preflight();
}
module.exports = { preflight };
