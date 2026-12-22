# API, Database & Performance Testing Guide
- **API (`npm run test:api`)**: Tests all 8 PHP endpoints (`login.php`, `signup.php`, `forgot_password.php`, `save_color.php`, `get_colors.php`, `upload_ui.php`, `get_ui_images.php`, `lookup_color.php`) + FastAPI (`/health`, `/api/ui-score`).
- **Database (`npm run test:database`)**: Uses `mysql2/promise` on `colorfinder_test` to validate schema, constraints, transactions, and CRUD.
- **Performance (`npm run test:performance`)**: Runs 16 bounded `autocannon` scenarios (1–10 connections, 2s duration) against local test servers only.
