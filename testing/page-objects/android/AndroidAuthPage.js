const AndroidBasePage = require('./AndroidBasePage');

class AndroidAuthPage extends AndroidBasePage {
  async login(email, password) {
    await this.typeId('edit_email', email, 15000);
    await this.typeId('edit_password', password, 10000);
    await this.tapId('btn_login', 10000);
  }

  async goToSignUp() {
    await this.tapId('text_signup', 10000);
  }

  async goToForgotPassword() {
    await this.tapId('text_forgot_password', 10000);
  }
}

module.exports = AndroidAuthPage;
