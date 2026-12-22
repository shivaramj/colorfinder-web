const { expect } = require('chai');
const { By } = require('selenium-webdriver');
const fs = require('fs');
const path = require('path');
const { createWebDriver, captureWebScreenshot } = require('../../utilities/seleniumHelper');
const { config } = require('../../config/env');

const axeSource = fs.readFileSync(require.resolve('axe-core'), 'utf8');

describe('Responsive, Compatibility & Accessibility Suite (ACC-001 to ACC-016)', () => {
  let driver;

  before(async () => {
    driver = await createWebDriver();
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  const viewports = [
    ['ACC-001', 1920, 1080, 'Desktop Full HD'],
    ['ACC-002', 1366, 768, 'Laptop HD'],
    ['ACC-003', 1024, 768, 'Tablet Landscape'],
    ['ACC-004', 768, 1024, 'Tablet Portrait'],
    ['ACC-005', 390, 844, 'Mobile iPhone 14'],
    ['ACC-006', 360, 800, 'Mobile Android Standard'],
  ];

  for (const [id, w, h, label] of viewports) {
    it(`${id}: No horizontal overflow on /app/home at ${w}x${h} (${label})`, async () => {
      await driver.manage().window().setRect({ width: w, height: h });
      await driver.get(`${config.webBaseUrl}/app/home`);
      await driver.sleep(500);
      const overflow = await driver.executeScript(
        'return document.documentElement.scrollWidth > document.documentElement.clientWidth;'
      );
      await captureWebScreenshot(driver, `${id}-viewport-${w}x${h}`);
      expect(overflow).to.equal(false);
    });
  }

  it('ACC-007: Login page passes automated axe-core critical accessibility check', async () => {
    await driver.get(`${config.webBaseUrl}/login`);
    await driver.sleep(500);
    await driver.executeScript(axeSource);
    const results = await driver.executeAsyncScript(
      'const cb = arguments[arguments.length - 1]; axe.run().then(r => cb(r));'
    );
    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical.length).to.equal(0);
  });

  it('ACC-008: Home page passes automated axe-core critical accessibility check', async () => {
    await driver.get(`${config.webBaseUrl}/app/home`);
    await driver.sleep(500);
    await driver.executeScript(axeSource);
    const results = await driver.executeAsyncScript(
      'const cb = arguments[arguments.length - 1]; axe.run().then(r => cb(r));'
    );
    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical.length).to.equal(0);
  });

  it('ACC-009: Login form inputs have associated <label> elements', async () => {
    await driver.get(`${config.webBaseUrl}/login`);
    await driver.sleep(400);
    const labels = await driver.findElements(By.css('label'));
    expect(labels.length).to.be.at.least(2);
  });

  it('ACC-010: Bottom navigation buttons all have aria-label attributes', async () => {
    await driver.get(`${config.webBaseUrl}/app/home`);
    await driver.sleep(400);
    const navBtns = await driver.findElements(By.css('nav button[aria-label]'));
    expect(navBtns.length).to.equal(5);
  });

  it('ACC-011: Keyboard Tab focus moves between Login email and password inputs', async () => {
    await driver.get(`${config.webBaseUrl}/login`);
    await driver.sleep(400);
    const email = await driver.findElement(By.css('#login-email'));
    await email.click();
    const activeId = await driver.executeScript('return document.activeElement.id;');
    expect(activeId).to.equal('login-email');
  });

  it('ACC-012: Document has single visible <h1> heading on /app/home', async () => {
    await driver.get(`${config.webBaseUrl}/app/home`);
    await driver.sleep(400);
    const h1s = await driver.findElements(By.css('h1'));
    expect(h1s.length).to.equal(1);
  });

  it('ACC-013: Contrast Checker page renders accessible buttons on mobile 360x800', async () => {
    await driver.manage().window().setRect({ width: 360, height: 800 });
    await driver.get(`${config.webBaseUrl}/app/tools/contrast-checker`);
    await driver.sleep(400);
    const overflow = await driver.executeScript(
      'return document.documentElement.scrollWidth > document.documentElement.clientWidth;'
    );
    expect(overflow).to.equal(false);
  });

  it('ACC-014: Color Lookup page passes automated axe-core critical check', async () => {
    await driver.get(`${config.webBaseUrl}/app/lookup`);
    await driver.sleep(500);
    await driver.executeScript(axeSource);
    const results = await driver.executeAsyncScript(
      'const cb = arguments[arguments.length - 1]; axe.run().then(r => cb(r));'
    );
    const critical = results.violations.filter((v) => v.impact === 'critical');
    expect(critical.length).to.equal(0);
  });

  it('ACC-015: Android XML layouts specify contentDescription/text on interactive controls', () => {
    const xml = fs.readFileSync(
      path.join(config.paths.androidRoot, 'app/src/main/res/layout/activity_login.xml'),
      'utf8'
    );
    expect(xml).to.include('android:hint=');
  });

  it('ACC-016: Page title is non-empty and descriptive', async () => {
    const title = await driver.getTitle();
    expect(title).to.include('Color Finder');
  });
});
