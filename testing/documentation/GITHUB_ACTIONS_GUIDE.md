# GitHub Actions CI/CD Guide
Workflows are located in `.github/workflows/`:
- `smoke-tests.yml`, `web-selenium-tests.yml`, `backend-api-tests.yml`, `database-integration-tests.yml`, `security-assessment.yml` (push/PR/manual)
- `android-appium-tests.yml`, `performance-tests.yml`, `full-regression-tests.yml`, `consolidated-report.yml` (manual/scheduled)

All workflows use `if: always()` on artifact upload steps so reports and screenshots are preserved even when tests fail.
