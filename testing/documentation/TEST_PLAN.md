# Master Test Plan — Color Finder

## 1. Objectives
Validate the complete Color Finder full-stack application across Web (React/Vite), Android (`com.example.colorfinder2`), PHP REST API, Python FastAPI TFLite ML Service, and MySQL (`colorfinder_test`) with a minimum of **400 unique, project-specific test cases**.

## 2. Test Distribution (Minimum 400+)
| Category | Prefix | Target Minimum | Planned |
|---|---|---:|---:|
| Web Functional (Selenium) | `WEB-` | 80 | 84 |
| Android Functional (Appium/UiAutomator2) | `AND-` | 80 | 80 |
| Backend API (Axios/Mocha) | `API-` | 70 | 72 |
| Database (MySQL2) | `DB-` | 25 | 26 |
| Cross-Platform Integration | `INT-` | 30 | 30 |
| Input Validation & Boundary | `VAL-` | 30 | 32 |
| Authentication & Authorization | `AUTH-` | 20 | 22 |
| Defensive Security Checks | `SEC-` | 25 | 26 |
| Performance & Load (Autocannon) | `PERF-` | 15 | 16 |
| Responsive & Accessibility (Axe-core) | `ACC-` | 15 | 16 |
| Reliability & Recovery | `REL-` | 10 | 12 |
| AI / ML TFLite Inference | `AI-` | Additional | 12 |
| **Total** | | **400+** | **428** |

## 3. Isolated Test Environment
- **Database**: `colorfinder_test` (never touches `colorfinder`).
- **PHP Test Server**: `http://127.0.0.1:8088` (cloned isolated PHP runtime pointing to `colorfinder_test`).
- **ML FastAPI Server**: `http://127.0.0.1:8000`.
- **Web App**: `http://127.0.0.1:5173`.
- **Android Device**: ADB `00116648X000117` (`A015`, Android 16) via Appium `http://127.0.0.1:4723`.
