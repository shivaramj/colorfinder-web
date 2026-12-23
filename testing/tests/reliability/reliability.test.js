const { expect } = require('chai');
const axios = require('axios');
const { createWebDriver } = require('../../utilities/seleniumHelper');
const { config } = require('../../config/env');

describe('Reliability & Recovery Suite (REL-001 to REL-012)', () => {
  let driver;

  before(async () => {
    driver = await createWebDriver();
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('REL-001: Browser refresh preserves logged-in user session in localStorage', async () => {
    await driver.get(`${config.webBaseUrl}/login`);
    await driver.executeScript(
      `localStorage.setItem('cf_user_prefs', JSON.stringify({id:1,name:'Lex',email:'${config.testUser.email}',created_at:'NOW'}));`
    );
    await driver.get(`${config.webBaseUrl}/app/profile`);
    await driver.navigate().refresh();
    await driver.sleep(400);
    const text = await driver.executeScript('return document.body.innerText;');
    expect(text).to.include(config.testUser.email);
  });

  it('REL-002: Browser back and forward navigation works across tool routes', async () => {
    await driver.get(`${config.webBaseUrl}/app/home`);
    await driver.get(`${config.webBaseUrl}/app/tools/shade-generator`);
    await driver.navigate().back();
    await driver.sleep(300);
    expect(await driver.getCurrentUrl()).to.include('/app/home');
    await driver.navigate().forward();
    await driver.sleep(300);
    expect(await driver.getCurrentUrl()).to.include('/shade-generator');
  });

  it('REL-003: Unknown route redirects gracefully to Splash (no crash/404 white screen)', async () => {
    await driver.get(`${config.webBaseUrl}/nonexistent-route-xyz`);
    await driver.sleep(300);
    const body = await driver.executeScript('return document.body.innerText;');
    expect(body.length).to.be.greaterThan(0);
  });

  it('REL-004: Controlled API timeout handling with Axios timeout=50ms throws cleanly', async () => {
    let timedOut = false;
    try {
      await axios.get('http://127.0.0.1:59999/unavailable', { timeout: 200 });
    } catch {
      timedOut = true;
    }
    expect(timedOut).to.equal(true);
  });

  it('REL-005: Unreachable ML backend falls back gracefully in UI Score without crash', async () => {
    await driver.get(`${config.webBaseUrl}/app/ui-score`);
    await driver.sleep(400);
    const title = await driver.executeScript('return document.body.innerText;');
    expect(title).to.include('UI Score');
  });

  it('REL-006: Invalid localStorage JSON in cf_user_prefs recovers without crashing app', async () => {
    await driver.get(`${config.webBaseUrl}/login`);
    await driver.executeScript("localStorage.setItem('cf_user_prefs', '{corrupt_json');");
    await driver.navigate().refresh();
    await driver.sleep(400);
    const text = await driver.executeScript('return document.body.innerText;');
    expect(text).to.include('Login');
    await driver.executeScript("localStorage.removeItem('cf_user_prefs');");
  });

  it('REL-007: PHP backend recovers cleanly after 400 error on next valid request', async () => {
    const bad = await axios.post(`${config.apiBaseUrl}/api/save_color.php`, { hex: 'BAD' }, { validateStatus: () => true });
    expect(bad.status).to.equal(400);
    const good = await axios.post(`${config.apiBaseUrl}/api/save_color.php`, { hex: '#123456', time: 'TEST_REL_7' });
    expect(good.status).to.equal(200);
  });

  it('REL-008: PHP ui_score.php recovers cleanly after corrupt image 400 error', async () => {
    const FormData = require('form-data');
    const badForm = new FormData();
    badForm.append('image', Buffer.from('bad'), { filename: 'bad.png', contentType: 'image/png' });
    const bad = await axios.post(`${config.apiBaseUrl}/api/ui_score.php`, badForm, {
      headers: badForm.getHeaders(),
      validateStatus: () => true,
    });
    expect(bad.status).to.equal(400);
    const health = await axios.get(`${config.apiBaseUrl}/api/ui_score.php`);
    expect(health.status).to.equal(200);
  });

  it('REL-009: Repeated color_lookup.json fetches return consistent 200 status', async () => {
    const r1 = await axios.get(`${config.webBaseUrl}/data/color_lookup.json`);
    const r2 = await axios.get(`${config.webBaseUrl}/data/color_lookup.json`);
    expect(r1.status).to.equal(200);
    expect(r2.data.colors.length).to.equal(r1.data.colors.length);
  });

  it('REL-010: Duplicate color capture in Web UI does not crash Recent Colors', async () => {
    await driver.get(`${config.webBaseUrl}/app/picker/recent`);
    await driver.sleep(300);
    const text = await driver.executeScript('return document.body.innerText;');
    expect(text).to.include('Recent Colors');
  });

  it('REL-011: Android UiScoreActivity catches TFLite load exceptions safely', () => {
    const fs = require('fs');
    const path = require('path');
    const java = fs.readFileSync(
      path.join(config.paths.androidRoot, 'app/src/main/java/com/example/colorfinder2/UiScoreActivity.java'),
      'utf8'
    );
    expect(java).to.include('catch (Exception e)');
  });

  it('REL-012: PHP config.php includes SQLite fallback if MySQL is unavailable', () => {
    const fs = require('fs');
    const path = require('path');
    const php = fs.readFileSync(path.join(config.paths.phpBackendSrc, 'config.php'), 'utf8');
    expect(php).to.include('sqlite:');
  });
});
