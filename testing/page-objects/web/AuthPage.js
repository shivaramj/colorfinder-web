const { By } = require('selenium-webdriver');
const BasePage = require('./BasePage');

class AuthPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.emailInput = By.css('#login-email');
    this.passwordInput = By.css('#login-password');
    this.loginBtn = By.css('button[type="submit"]');
    this.togglePasswordBtn = By.css('button[aria-label="Toggle password visibility"]');
    this.signupLink = By.css('a[href="/signup"]');
    this.forgotLink = By.css('a[href="/forgot-password"]');

    this.signupName = By.css('#signup-name');
    this.signupEmail = By.css('#signup-email');
    this.signupPassword = By.css('#signup-password');
    this.signupConfirm = By.css('#signup-confirm');

    this.fpEmail = By.css('#fp-email');
    this.fpPassword = By.css('#fp-password');
  }

  async login(email, password) {
    await this.open('/login');
    await this.type(this.emailInput, email);
    await this.type(this.passwordInput, password);
    await this.click(this.loginBtn);
  }
}

module.exports = AuthPage;
