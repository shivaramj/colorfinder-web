# Selenium Web Testing Guide
- Uses `selenium-webdriver` 4.x with Page Object Model (`page-objects/web/BasePage.js`, `AuthPage.js`, `AppShellPage.js`).
- Controlled via `.env` variables `BROWSER=edge|chrome` and `HEADLESS=true|false`.
- Captures screenshots to `reports/screenshots/web/`.
- Run: `npm run test:web` or `npm run test:accessibility`.
