const AndroidBasePage = require('./AndroidBasePage');

class AndroidMainPage extends AndroidBasePage {
  async selectTab(tabId) {
    await this.tapId(tabId, 10000);
  }

  async openHomeTool(cardId) {
    await this.tapId(cardId, 10000);
  }
}

module.exports = AndroidMainPage;
