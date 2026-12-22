const { By, Key, until } = require('selenium-webdriver');
const { config } = require('../../config/env');

class BasePage {
  constructor(driver) {
    this.driver = driver;
  }

  async open(route = '/') {
    await this.driver.get(`${config.webBaseUrl}${route}`);
    await this.driver.wait(until.elementLocated(By.css('#root')), 10000);
  }

  async waitVisible(locator, timeout = 10000) {
    const el = await this.driver.wait(until.elementLocated(locator), timeout);
    await this.driver.wait(until.elementIsVisible(el), timeout);
    return el;
  }

  async click(locator, timeout = 10000) {
    const el = await this.waitVisible(locator, timeout);
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await this.driver.sleep(100);
    try {
      await el.click();
    } catch {
      await this.driver.executeScript('arguments[0].click();', el);
    }
    return el;
  }

  async waitForText(text, timeout = 5000) {
    await this.driver.wait(async () => (await this.getBodyText()).includes(text), timeout);
  }

  async waitForUrl(part, timeout = 5000) {
    await this.driver.wait(async () => (await this.driver.getCurrentUrl()).includes(part), timeout);
  }

  async type(locator, text, clearFirst = true) {
    const el = await this.waitVisible(locator);
    if (clearFirst) {
      await el.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE);
    }
    await el.sendKeys(text);
    return el;
  }

  async getText(locator) {
    const el = await this.waitVisible(locator);
    return el.getText();
  }

  async getBodyText() {
    const body = await this.driver.findElement(By.css('body'));
    return body.getText();
  }
}

module.exports = BasePage;
