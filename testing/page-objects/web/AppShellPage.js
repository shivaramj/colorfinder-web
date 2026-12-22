const { By } = require('selenium-webdriver');
const BasePage = require('./BasePage');

class AppShellPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.navHome = By.css('button[aria-label="Home"]');
    this.navPicker = By.css('button[aria-label="Picker"]');
    this.navUiScore = By.css('button[aria-label="UI Score"]');
    this.navLookup = By.css('button[aria-label="Lookup"]');
    this.navProfile = By.css('button[aria-label="Profile"]');
  }

  async openToolByTitle(title) {
    await this.open('/app/home');
    const btn = By.xpath(`//button[.//h2[normalize-space()="${title}"]]`);
    const el = await this.waitVisible(btn);
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await this.driver.sleep(150);
    await el.click();
  }
}

module.exports = AppShellPage;
