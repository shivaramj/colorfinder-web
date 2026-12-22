# Color Finder — Centralized Full-Stack Testing Framework

## Architecture
- **Web Automation**: Selenium WebDriver + Edge/Chrome + Axe-core (`tests/web/`, `tests/accessibility/`)
- **Android Automation**: Appium + UiAutomator2 + WebdriverIO (`tests/android/`)
- **Backend API & ML**: Mocha + Chai + Axios (`tests/api/`, `tests/ai/`, `tests/validation/`, `tests/authentication/`)
- **Database**: `mysql2` against isolated `colorfinder_test` (`tests/database/`, `tests/integration/`)
- **Performance**: Bounded `autocannon` benchmarks (`tests/performance/`)
- **Security**: Static + dynamic defensive checks (`tests/security/`)
- **Reports**: ExcelJS (`reports/excel/MASTER_SOFTWARE_TEST_REPORT.xlsx`), HTML (`reports/html/index.html`), JSON (`reports/json/master-results.json`), JUnit XML (`reports/junit/`).

## Prerequisites
- Node.js v20+ & npm
- XAMPP (Apache / PHP 8.1+ / MySQL MariaDB)
- Python 3.12+ (`backend/.venv`) for FastAPI TFLite server
- Java 17+ & Android SDK (`platform-tools`, `adb`)
- Microsoft Edge or Google Chrome

## Quick Start
```powershell
cd testing
npm install
npm run setup      # Creates isolated PHP backend pointing to colorfinder_test
npm run seed       # Seeds colorfinder_test with synthetic accounts & colors
npm run preflight  # Verifies MySQL, Vite, PHP, FastAPI, ADB, Appium
npm run test:all   # Executes all 12 suites & generates Excel + HTML + JUnit reports
```

## Individual Suites
- `npm run test:smoke`
- `npm run test:web`
- `npm run test:android`
- `npm run test:api`
- `npm run test:database`
- `npm run test:integration`
- `npm run test:validation`
- `npm run test:auth`
- `npm run test:security`
- `npm run test:performance`
- `npm run test:accessibility`
- `npm run test:reliability`
- `npm run test:ai`
- `npm run test:failed`
- `npm run report`
- `npm run verify:coverage`
- `npm run cleanup`
