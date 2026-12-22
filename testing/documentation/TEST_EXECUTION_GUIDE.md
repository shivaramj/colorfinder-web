# Test Execution Guide

1. Start MySQL in XAMPP (`127.0.0.1:3306`).
2. Run `npm run setup` and `npm run seed` inside `testing/`.
3. Start the isolated PHP test server:
   `C:\xampp\php\php.exe -S 127.0.0.1:8088 -t testing\.tmp_php_backend`
4. Start the FastAPI ML server:
   `cd backend && .\.venv\Scripts\uvicorn.exe main:app --host 127.0.0.1 --port 8000`
5. Start the Vite React app:
   `npm run dev -- --port 5173 --host 127.0.0.1`
6. (Optional for Android) Connect device via ADB and start Appium:
   `cd testing && npx appium --port 4723`
7. Run `npm run preflight` then `npm run test:all`.
8. Open `testing/reports/excel/MASTER_SOFTWARE_TEST_REPORT.xlsx` and `testing/reports/html/index.html`.
