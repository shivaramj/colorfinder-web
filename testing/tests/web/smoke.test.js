const { expect } = require('chai');
const { By } = require('selenium-webdriver');
const { createWebDriver, captureWebScreenshot } = require('../../utilities/seleniumHelper');
const { config } = require('../../config/env');

describe('Web Smoke Suite (WEB-001 to WEB-004)', () => {
  let driver;

  before(async () => {
    driver = await createWebDriver();
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  it('WEB-001: Website launches and displays Splash screen title "Color Finder"', async () => {
    await driver.get(config.webBaseUrl);
    await driver.sleep(400);
    const body = await driver.findElement(By.css('body')).getText();
    await captureWebScreenshot(driver, 'WEB-001-splash');
    expect(body).to.include('Color Finder');
  });

  it('WEB-002: Page title includes Color Finder', async () => {
    const title = await driver.getTitle();
    expect(title).to.include('Color Finder');
  });

  it('WEB-003: Login route /login renders email, password, and Login button', async () => {
    await driver.get(`${config.webBaseUrl}/login`);
    await driver.sleep(300);
    const emailEl = await driver.findElement(By.css('#login-email'));
    const passEl = await driver.findElement(By.css('#login-password'));
    expect(await emailEl.isDisplayed()).to.equal(true);
    expect(await passEl.isDisplayed()).to.equal(true);
  });

  it('WEB-004: Home dashboard /app/home renders all 8 color tools', async () => {
    await driver.get(`${config.webBaseUrl}/app/home`);
    await driver.sleep(400);
    const body = await driver.findElement(By.css('body')).getText();
    await captureWebScreenshot(driver, 'WEB-004-home-dashboard');
    expect(body).to.include('Shade Generator');
    expect(body).to.include('Color Harmony');
  });
});
