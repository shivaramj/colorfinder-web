const fs = require('fs');
const path = require('path');
const { Builder } = require('selenium-webdriver');
const edge = require('selenium-webdriver/edge');
const chrome = require('selenium-webdriver/chrome');
const { config } = require('../config/env');

async function createWebDriver() {
  const browser = config.browser.toLowerCase();
  if (browser === 'chrome') {
    const options = new chrome.Options();
    if (config.headless) options.addArguments('--headless=new');
    options.addArguments('--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--window-size=1366,900');
    const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
    await driver.manage().window().setRect({ width: 1366, height: 900 });
    return driver;
  }
  const options = new edge.Options();
  if (config.headless) options.addArguments('--headless=new');
  options.addArguments('--no-sandbox', '--disable-dev-shm-usage', '--window-size=1366,900');
  const driver = await new Builder().forBrowser('MicrosoftEdge').setEdgeOptions(options).build();
  await driver.manage().window().setRect({ width: 1366, height: 900 });
  return driver;
}

async function captureWebScreenshot(driver, name) {
  try {
    fs.mkdirSync(config.paths.screenshotsWeb, { recursive: true });
    const img = await driver.takeScreenshot();
    const safe = name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const outPath = path.join(config.paths.screenshotsWeb, `${safe}.png`);
    fs.writeFileSync(outPath, img, 'base64');
    return outPath;
  } catch {
    return null;
  }
}

module.exports = { createWebDriver, captureWebScreenshot };
