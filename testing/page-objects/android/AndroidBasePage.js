class AndroidBasePage {
  constructor(driver, pkg = 'com.example.colorfinder2') {
    this.driver = driver;
    this.pkg = pkg;
  }

  byId(id) {
    return this.driver.$(`id=${this.pkg}:id/${id}`);
  }

  async waitForId(id, timeout = 10000) {
    const el = await this.byId(id);
    await el.waitForDisplayed({ timeout });
    return el;
  }

  async tapId(id, timeout = 10000) {
    const el = await this.waitForId(id, timeout);
    await el.click();
    return el;
  }

  async typeId(id, text, timeout = 10000) {
    const el = await this.waitForId(id, timeout);
    await el.setValue(text);
    return el;
  }

  async textOfId(id, timeout = 10000) {
    const el = await this.waitForId(id, timeout);
    return el.getText();
  }
}

module.exports = AndroidBasePage;
