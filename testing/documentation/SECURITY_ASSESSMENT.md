# Security Assessment Report (`SECURITY_ASSESSMENT.md`)

## Scope
26 automated & static defensive security checks (`SEC-001`..`SEC-026`) across PHP Backend (`C:\xampp\htdocs\colorfinder2`), Web Frontend (`src/`, `backend/main.py`), and Android (`com.example.colorfinder2`).

## Confirmed Findings (6)
| Finding ID | Component | Source File | Severity | Description | Evidence | Remediation |
|---|---|---|---|---|---|---|
| `SEC-F01` | PHP Backend | `config.php` | Medium | Default XAMPP `root` with empty DB password | `define('DB_PASS', '');` | Use dedicated least-privilege DB user with strong password |
| `SEC-F02` | PHP Backend | `config.php` | Low | Wildcard CORS header | `Access-Control-Allow-Origin: *` | Restrict CORS origin to trusted web domain in production |
| `SEC-F03` | PHP Backend | `api/save_color.php`, `api/upload_ui.php` | High | Write endpoints lack session/JWT auth middleware | No `Authorization` or session check | Require signed JWT or PHP session token for writes |
| `SEC-F04` | PHP Backend | `api/forgot_password.php` | High | Password reset updates password by email without OTP/token | Resets given only `email` + `new_password` | Implement time-limited email/OTP verification token |
| `SEC-F05` | PHP Backend | `api/upload_ui.php` | Medium | Multipart upload lacks strict MIME/extension allowlist | `pathinfo($orig, PATHINFO_EXTENSION)` | Enforce `finfo_file()` MIME + `['jpg','jpeg','png','webp']` allowlist |
| `SEC-F06` | Android App | `ApiClient.java` | Medium | Cleartext HTTP `BASE_URL` for local LAN | `http://192.168.1.7/colorfinder2/` | Enforce HTTPS in release builds |

## Positive Controls Verified
- Prepared statements (`PDO::prepare`) used across all PHP database queries (`SEC-001`..`SEC-005`).
- Passwords hashed with `PASSWORD_DEFAULT` (`bcrypt`) and `password_hash` stripped from login responses (`SEC-006`, `SEC-007`).
- SQL injection & XSS hex payloads safely rejected (`SEC-008`, `SEC-009`).
- Path traversal mitigated via `basename()` + `random_bytes()` (`SEC-010`).
