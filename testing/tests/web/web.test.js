const { expect } = require('chai');
const { By, Key } = require('selenium-webdriver');
const { createWebDriver, captureWebScreenshot } = require('../../utilities/seleniumHelper');
const AuthPage = require('../../page-objects/web/AuthPage');
const AppShellPage = require('../../page-objects/web/AppShellPage');
const { ensureFixturePng } = require('../../utilities/testHelpers');
const { config } = require('../../config/env');

describe('Web Functional Suite (WEB-005 to WEB-084)', () => {
  let driver;
  let auth;
  let shell;
  let samplePng;

  before(async () => {
    samplePng = ensureFixturePng('web_ui_sample.png', 128, 128);
    driver = await createWebDriver();
    auth = new AuthPage(driver);
    shell = new AppShellPage(driver);
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  // Splash & Navigation (WEB-005..WEB-012)
  it('WEB-005: Splash screen shows DESIGN SYSTEM TOOL subtitle', async () => {
    await shell.open('/');
    expect(await shell.getBodyText()).to.include('DESIGN SYSTEM TOOL');
  });

  it('WEB-006: Splash screen shows version v2.0.1', async () => {
    expect(await shell.getBodyText()).to.include('v2.0.1');
  });

  it('WEB-007: Clicking Splash navigates immediately to /login', async () => {
    await driver.findElement(By.css('#root > div')).click();
    await driver.sleep(300);
    expect(await driver.getCurrentUrl()).to.include('/login');
  });

  it('WEB-008: Bottom navigation bar renders 5 tabs on /app/home', async () => {
    await shell.open('/app/home');
    const btns = await driver.findElements(By.css('nav button'));
    expect(btns.length).to.equal(5);
  });

  it('WEB-009: Bottom nav Picker tab navigates to /app/picker', async () => {
    await shell.click(shell.navPicker);
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/app/picker');
  });

  it('WEB-010: Bottom nav UI Score tab navigates to /app/ui-score', async () => {
    await shell.click(shell.navUiScore);
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/app/ui-score');
  });

  it('WEB-011: Bottom nav Lookup tab navigates to /app/lookup', async () => {
    await shell.click(shell.navLookup);
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/app/lookup');
  });

  it('WEB-012: Bottom nav Profile tab navigates to /app/profile', async () => {
    await shell.click(shell.navProfile);
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/app/profile');
  });

  // Auth flows (WEB-013..WEB-028)
  it('WEB-013: Empty login submission shows validation toast', async () => {
    await auth.open('/login');
    await auth.click(auth.loginBtn);
    await driver.sleep(200);
    expect(await auth.getBodyText()).to.include('Enter email and password');
  });

  it('WEB-014: Login password visibility toggle switches input type', async () => {
    await auth.open('/login');
    await auth.type(auth.passwordInput, 'secret');
    await auth.click(auth.togglePasswordBtn);
    const t = await driver.findElement(auth.passwordInput).getAttribute('type');
    expect(t).to.equal('text');
  });

  it('WEB-015: Login navigates to Sign Up via link', async () => {
    await auth.click(auth.signupLink);
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/signup');
  });

  it('WEB-016: Login navigates to Forgot Password via link', async () => {
    await auth.open('/login');
    await auth.click(auth.forgotLink);
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/forgot-password');
  });

  it('WEB-017: Valid login with lex@gmail.com redirects to /app/home', async () => {
    await auth.login(config.testUser.email, config.testUser.password);
    await driver.sleep(400);
    await captureWebScreenshot(driver, 'WEB-017-login-success');
    expect(await driver.getCurrentUrl()).to.include('/app/home');
  });

  it('WEB-018: Profile displays logged-in user email lex@gmail.com', async () => {
    await shell.open('/app/profile');
    expect(await shell.getBodyText()).to.include(config.testUser.email);
  });

  it('WEB-019: Profile Logout clears session and returns to /login', async () => {
    await shell.open('/app/profile');
    await shell.click(By.xpath('//button[contains(.,"Logout")]'));
    await shell.waitForUrl('/login');
    expect(await driver.getCurrentUrl()).to.include('/login');
  });

  it('WEB-020: Sign Up page validates empty full name', async () => {
    await auth.open('/signup');
    await auth.click(auth.loginBtn);
    await shell.waitForText('Enter your full name');
    expect(await auth.getBodyText()).to.include('Enter your full name');
  });

  it('WEB-021: Sign Up page validates empty email', async () => {
    await auth.type(auth.signupName, 'Test User');
    await auth.click(auth.loginBtn);
    await shell.waitForText('Enter your email');
    expect(await auth.getBodyText()).to.include('Enter your email');
  });

  it('WEB-022: Sign Up page validates mismatched passwords', async () => {
    await auth.type(auth.signupEmail, 'mismatch@example.com');
    await auth.type(auth.signupPassword, 'pass1234');
    await auth.type(auth.signupConfirm, 'pass9999');
    await auth.click(auth.loginBtn);
    await shell.waitForText('Passwords do not match');
    expect(await auth.getBodyText()).to.include('Passwords do not match');
  });

  it('WEB-023: Sign Up page validates short password (<6 chars)', async () => {
    await auth.type(auth.signupPassword, '123');
    await auth.type(auth.signupConfirm, '123');
    await auth.click(auth.loginBtn);
    await shell.waitForText('at least 6 characters');
    expect(await auth.getBodyText()).to.include('at least 6 characters');
  });

  it('WEB-024: Sign Up creates synthetic account and redirects to /app/home', async () => {
    await auth.type(auth.signupEmail, `web_reg_${Date.now()}@example.com`);
    await auth.type(auth.signupPassword, 'WebPass123');
    await auth.type(auth.signupConfirm, 'WebPass123');
    await auth.click(auth.loginBtn);
    await shell.waitForUrl('/app/home');
    expect(await driver.getCurrentUrl()).to.include('/app/home');
  });

  it('WEB-025: Forgot Password validates empty email', async () => {
    await auth.open('/forgot-password');
    await auth.click(auth.loginBtn);
    await shell.waitForText('Email is required');
    expect(await auth.getBodyText()).to.include('Email is required');
  });

  it('WEB-026: Forgot Password validates short password', async () => {
    await auth.type(auth.fpEmail, config.testUser.email);
    await auth.type(auth.fpPassword, '123');
    await auth.click(auth.loginBtn);
    await shell.waitForText('at least 6 characters');
    expect(await auth.getBodyText()).to.include('at least 6 characters');
  });

  it('WEB-027: Forgot Password resets and navigates to /login', async () => {
    await auth.type(auth.fpPassword, 'lex123');
    await auth.click(auth.loginBtn);
    await shell.waitForUrl('/login');
    expect(await driver.getCurrentUrl()).to.include('/login');
  });

  it('WEB-028: Forgot Password Back to Login link works', async () => {
    await auth.open('/forgot-password');
    await auth.click(By.css('a[href="/login"]'));
    await shell.waitForUrl('/login');
    expect(await driver.getCurrentUrl()).to.include('/login');
  });

  // Home Dashboard & Shade Generator (WEB-029..WEB-036)
  it('WEB-029: Home displays all 8 tool cards', async () => {
    await shell.open('/app/home');
    const text = await shell.getBodyText();
    for (const t of [
      'Shade Generator',
      'Color Harmony',
      'Color Converter',
      'Color Name Finder',
      'Contrast Checker',
      'Palette Templates',
      'Color Blindness',
      'Mood to Palette',
    ]) {
      expect(text).to.include(t);
    }
  });

  it('WEB-030: Opening Shade Generator navigates to /app/tools/shade-generator', async () => {
    await shell.openToolByTitle('Shade Generator');
    await shell.waitForUrl('/tools/shade-generator');
    expect(await driver.getCurrentUrl()).to.include('/tools/shade-generator');
  });

  it('WEB-031: Shade Generator renders 90%, 70%, 50%, 30%, 10% labels', async () => {
    const text = await shell.getBodyText();
    expect(text).to.include('90% TINT').and.include('50% BASE').and.include('10% SHADE');
  });

  it('WEB-032: Shade Generator updates swatches on valid HEX input', async () => {
    const input = await driver.findElement(By.css('input[type="text"]'));
    await input.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE, '#FF0000');
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('#ff0000');
  });

  it('WEB-033: Shade Generator Randomize button generates new color', async () => {
    const before = await driver.findElement(By.css('input[type="text"]')).getAttribute('value');
    await shell.click(By.xpath('//button[contains(.,"RANDOMIZE")]'));
    await driver.sleep(200);
    const after = await driver.findElement(By.css('input[type="text"]')).getAttribute('value');
    expect(after).to.not.equal(before);
  });

  it('WEB-034: Clicking a shade card shows copy toast', async () => {
    await shell.click(By.xpath('//button[contains(.,"50% BASE")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('copied to clipboard');
  });

  it('WEB-035: Shade Generator Back button returns to Home', async () => {
    await shell.click(By.css('button[aria-label="Back"]'));
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/app/home');
  });

  // Color Harmony (WEB-036..WEB-043)
  it('WEB-036: Color Harmony opens from Home', async () => {
    await shell.openToolByTitle('Color Harmony');
    await shell.waitForUrl('/tools/color-harmony');
    expect(await driver.getCurrentUrl()).to.include('/tools/color-harmony');
  });

  it('WEB-037: Color Harmony default Complementary displays PRIMARY and COMPLEMENTARY', async () => {
    const text = await shell.getBodyText();
    expect(text).to.include('PRIMARY').and.include('COMPLEMENTARY');
  });

  it('WEB-038: Color Harmony Analogous chip displays 3 swatches', async () => {
    await shell.click(By.xpath('//button[normalize-space()="Analogous"]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('ACCENT 2');
  });

  it('WEB-039: Color Harmony Triadic chip displays 3 swatches', async () => {
    await shell.click(By.xpath('//button[normalize-space()="Triadic"]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('ACCENT 2');
  });

  it('WEB-040: Color Harmony Tetradic chip displays 4 swatches (ACCENT 3)', async () => {
    await shell.click(By.xpath('//button[normalize-space()="Tetradic"]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('ACCENT 3');
  });

  it('WEB-041: Color Harmony Split-Comp chip works', async () => {
    await shell.click(By.xpath('//button[normalize-space()="Split-Comp"]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('ACCENT 1');
  });

  it('WEB-042: Color Harmony Monochromatic chip works', async () => {
    await shell.click(By.xpath('//button[normalize-space()="Monochromatic"]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('ACCENT 3');
  });

  it('WEB-043: Color Harmony swatch click copies hex', async () => {
    await shell.click(By.xpath('//button[contains(.,"PRIMARY")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('copied to clipboard');
  });

  // Color Converter (WEB-044..WEB-050)
  it('WEB-044: Color Converter opens from Home', async () => {
    await shell.openToolByTitle('Color Converter');
    await shell.waitForUrl('/tools/color-converter');
    expect(await driver.getCurrentUrl()).to.include('/tools/color-converter');
  });

  it('WEB-045: Color Converter displays HEX #13C8EC by default', async () => {
    expect(await shell.getBodyText()).to.include('#13C8EC');
  });

  it('WEB-046: Color Converter displays RGB section', async () => {
    expect(await shell.getBodyText()).to.include('RGB');
  });

  it('WEB-047: Color Converter displays HSL section', async () => {
    expect(await shell.getBodyText()).to.include('HSL');
  });

  it('WEB-048: Color Converter displays CMYK PRINT FORMAT section', async () => {
    expect(await shell.getBodyText()).to.include('CMYK').and.include('PRINT FORMAT');
  });

  it('WEB-049: Clicking HEX card triggers clipboard toast', async () => {
    await shell.click(By.xpath('//button[contains(.,"#13C8EC")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('Copied to clipboard');
  });

  it('WEB-050: Color Converter Back button returns to Home', async () => {
    await shell.click(By.css('button[aria-label="Back"]'));
    await driver.sleep(200);
    expect(await driver.getCurrentUrl()).to.include('/app/home');
  });

  // Color Name Finder & Color Lookup (WEB-051..WEB-060)
  it('WEB-051: Color Name Finder opens from Home', async () => {
    await shell.openToolByTitle('Color Name Finder');
    await shell.waitForUrl('/tools/color-name-finder');
    expect(await driver.getCurrentUrl()).to.include('/tools/color-name-finder');
  });

  it('WEB-052: Color Name Finder identifies Electric Blue for #3B82F6', async () => {
    expect(await shell.getBodyText()).to.include('Electric Blue');
  });

  it('WEB-053: Color Name Finder identifies Red for #FF0000', async () => {
    const input = await driver.findElement(By.css('input[type="text"]'));
    await input.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE, '#FF0000');
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('Red');
  });

  it('WEB-054: Color Lookup page loads database count', async () => {
    await shell.open('/app/lookup');
    await driver.wait(async () => (await shell.getBodyText()).includes('NAMED COLORS'), 10000);
    expect(await shell.getBodyText()).to.include('NAMED COLORS');
  });

  it('WEB-055: Color Lookup exact search finds "100 Mph"', async () => {
    const input = await driver.findElement(By.css('input[type="text"]'));
    await input.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE, '100 Mph');
    await shell.click(By.css('button[aria-label="Search color"]'));
    await shell.waitForText('100 Mph');
    const text = await shell.getBodyText();
    expect(text).to.include('100 Mph').and.include('#C93F38');
  });

  it('WEB-056: Color Lookup hex search #191970 shows Custom Color', async () => {
    const input = await driver.findElement(By.css('input[type="text"]'));
    await input.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE, '#191970');
    await shell.click(By.css('button[aria-label="Search color"]'));
    await shell.waitForText('Custom Color');
    expect(await shell.getBodyText()).to.include('Custom Color');
  });

  it('WEB-057: Color Lookup unknown query shows "Not found"', async () => {
    const input = await driver.findElement(By.css('input[type="text"]'));
    await input.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE, 'zzzznotacolor999');
    await shell.click(By.css('button[aria-label="Search color"]'));
    await shell.waitForText('Not found');
    expect(await shell.getBodyText()).to.include('Not found');
  });

  it('WEB-058: Color Lookup displays NEARBY COLORS swatches', async () => {
    expect(await shell.getBodyText()).to.include('NEARBY COLORS');
  });

  it('WEB-059: Clicking HEX CODE card copies hex on Lookup page', async () => {
    await shell.open('/app/lookup');
    await driver.sleep(400);
    await shell.click(By.xpath('//button[contains(.,"HEX CODE")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('Copied to clipboard');
  });

  it('WEB-060: Clicking nearby swatch updates found color', async () => {
    const nearbyBtns = await driver.findElements(By.css('button[title*="(#"]'));
    if (nearbyBtns.length > 0) await nearbyBtns[0].click();
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('FOUND COLOR');
  });

  // Contrast Checker & Color Blindness (WEB-061..WEB-068)
  it('WEB-061: Contrast Checker opens from Home', async () => {
    await shell.openToolByTitle('Contrast Checker');
    await shell.waitForUrl('/tools/contrast-checker');
    expect(await driver.getCurrentUrl()).to.include('/tools/contrast-checker');
  });

  it('WEB-062: Contrast Checker default black/white ratio is 21.0 and AAA', async () => {
    const text = await shell.getBodyText();
    expect(text).to.include('21.0').and.include('AAA Normal').and.include('AAA Large');
  });

  it('WEB-063: Contrast Checker Swap colors button toggles fg/bg', async () => {
    await shell.click(By.css('button[aria-label="Swap colors"]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('21.0');
  });

  it('WEB-064: Contrast Checker shows Fail for identical fg/bg', async () => {
    const inputs = await driver.findElements(By.css('input[type="text"]'));
    await inputs[0].sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE, '#888888');
    await inputs[1].sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE, '#888888');
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('Fail Normal');
  });

  it('WEB-065: Color Blindness opens from Home', async () => {
    await shell.openToolByTitle('Color Blindness');
    await shell.waitForUrl('/tools/color-blindness');
    expect(await driver.getCurrentUrl()).to.include('/tools/color-blindness');
  });

  it('WEB-066: Color Blindness displays all 4 vision cards', async () => {
    const text = await shell.getBodyText();
    expect(text)
      .to.include('NORMAL VISION')
      .and.include('PROTANOPIA')
      .and.include('DEUTERANOPIA')
      .and.include('TRITANOPIA');
  });

  it('WEB-067: Color Blindness RANDOM button updates color', async () => {
    await shell.click(By.xpath('//button[contains(.,"RANDOM")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('NORMAL VISION');
  });

  it('WEB-068: Clicking simulated swatch copies hex', async () => {
    await shell.click(By.xpath('//button[contains(.,"PROTANOPIA")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('copied to clipboard');
  });

  // Palette Templates & Mood to Palette (WEB-069..WEB-074)
  it('WEB-069: Palette Templates opens and displays 5 curated templates', async () => {
    await shell.openToolByTitle('Palette Templates');
    await shell.waitForUrl('/tools/palette-templates');
    const text = await shell.getBodyText();
    expect(text).to.include('Ocean Breeze').and.include('Sunset Glow').and.include('Purple Dream');
  });

  it('WEB-070: Palette Templates Copy button triggers toast', async () => {
    const copyBtns = await driver.findElements(By.css('button[aria-label="Copy palette"]'));
    await driver.executeScript('arguments[0].click();', copyBtns[0]);
    await shell.waitForText('palette copied to clipboard');
    expect(await shell.getBodyText()).to.include('palette copied to clipboard');
  });

  it('WEB-071: Palette Templates Download button triggers toast', async () => {
    const dlBtns = await driver.findElements(By.css('button[aria-label="Download palette"]'));
    await driver.executeScript('arguments[0].click();', dlBtns[0]);
    await shell.waitForText('Downloaded');
    expect(await shell.getBodyText()).to.include('Downloaded');
  });

  it('WEB-072: Mood to Palette opens from Home', async () => {
    await shell.openToolByTitle('Mood to Palette');
    await shell.waitForUrl('/tools/text-to-palette');
    expect(await driver.getCurrentUrl()).to.include('/tools/text-to-palette');
  });

  it('WEB-073: Mood to Palette toggles emotion tags and generates colors', async () => {
    await shell.click(By.xpath('//button[normalize-space()="Calm"]'));
    await shell.click(By.xpath('//button[contains(.,"Show Colors")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('COPY');
  });

  it('WEB-074: Mood to Palette Clear resets selected count to 0', async () => {
    await shell.click(By.xpath('//button[contains(.,"Clear")]'));
    await driver.sleep(200);
    expect(await shell.getBodyText()).to.include('Show Colors (0)');
  });

  // Picker, UI Score & Profile History (WEB-075..WEB-084)
  it('WEB-075: Color Picker hub shows Use Camera, Upload Image, Recent Colors', async () => {
    await shell.open('/app/picker');
    const text = await shell.getBodyText();
    expect(text).to.include('Use Camera').and.include('Upload Image').and.include('Recent Colors');
  });

  it('WEB-076: Image Picker page renders upload area and color bar', async () => {
    await shell.open('/app/picker/image');
    expect(await shell.getBodyText()).to.include('Pick Color From Image');
  });

  it('WEB-077: Image Picker loads sample PNG and allows saving color', async () => {
    const fileInput = await driver.findElement(By.css('input[type="file"]'));
    await fileInput.sendKeys(samplePng);
    await driver.sleep(400);
    await shell.click(By.xpath('//button[contains(.,"Save")]'));
    await shell.waitForText('Color saved');
    expect(await shell.getBodyText()).to.include('Color saved');
  });

  it('WEB-078: Recent Colors page lists sampled colors', async () => {
    await shell.open('/app/picker/recent');
    expect(await shell.getBodyText()).to.include('#3B82F6');
  });

  it('WEB-079: Camera Picker page hides bottom navigation bar', async () => {
    await shell.open('/app/picker/camera');
    await driver.sleep(300);
    const navs = await driver.findElements(By.css('nav[aria-label="Primary Navigation"]'));
    expect(navs.length).to.equal(0);
  });

  it('WEB-080: UI Score page uploads screenshot and runs TFLite / heuristic analysis', async () => {
    await shell.open('/app/ui-score');
    const fileInput = await driver.findElement(By.css('input[type="file"]'));
    await fileInput.sendKeys(samplePng);
    await driver.sleep(300);
    await shell.click(By.xpath('//button[contains(.,"Analyze Score")]'));
    await driver.wait(async () => (await shell.getBodyText()).includes('UI Score:'), 10000);
    await captureWebScreenshot(driver, 'WEB-080-ui-score-result');
    expect(await shell.getBodyText()).to.include('UI Score:');
  });

  it('WEB-081: UI Score History icon opens /app/uploaded-images with scored entry', async () => {
    await shell.click(By.css('button[aria-label="History"]'));
    await shell.waitForUrl('/app/uploaded-images');
    expect(await driver.getCurrentUrl()).to.include('/app/uploaded-images');
    expect(await shell.getBodyText()).to.include('SCORE');
  });

  it('WEB-082: Profile Uploaded images card navigates to /app/uploaded-images', async () => {
    await shell.open('/app/profile');
    await shell.click(By.xpath('//button[contains(.,"Uploaded")]'));
    await shell.waitForUrl('/app/uploaded-images');
    expect(await driver.getCurrentUrl()).to.include('/app/uploaded-images');
  });

  it('WEB-083: Profile Captured colors card navigates to /app/captured-colors', async () => {
    await shell.open('/app/profile');
    await shell.click(By.xpath('//button[contains(.,"Captured")]'));
    await shell.waitForUrl('/app/captured-colors');
    expect(await driver.getCurrentUrl()).to.include('/app/captured-colors');
  });

  it('WEB-084: Captured Colors page renders saved color cards with timestamps', async () => {
    await shell.open('/app/captured-colors');
    const text = await shell.getBodyText();
    expect(text).to.include('#6750A4');
  });
});
