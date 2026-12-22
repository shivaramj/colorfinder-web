# API Inventory

## PHP Backend (`http://127.0.0.1:8088/api/...`)
| Endpoint | Method | Auth | Required Params | Optional Params | Status Codes | Feature |
|---|---|---|---|---|---|---|
| `/api/login.php` | POST | No | `email`, `password` | - | 200, 400, 401, 500 | User Login |
| `/api/signup.php` | POST | No | `email`, `password` | `name` | 200, 400, 409, 500 | User Registration |
| `/api/forgot_password.php` | POST | No | `email`, `new_password` | - | 200, 400, 404, 500 | Password Reset |
| `/api/save_color.php` | POST | No | `hex` (`#RRGGBB`) | `time` | 200, 400, 500 | Save Captured Color |
| `/api/get_colors.php` | GET | No | - | - | 200, 500 | List Captured Colors |
| `/api/upload_ui.php` | POST | No | `image` (file) or `image_base64` | `score`, `name`, `user_id` | 200, 400, 500 | Upload UI Screenshot |
| `/api/get_ui_images.php` | GET | No | - | - | 200, 500 | List Uploaded UI Images |
| `/api/lookup_color.php` | GET | No | `hex` (6 hex chars) | - | 200, 400, 500 | Server Color Lookup |

## Python FastAPI ML Backend (`http://127.0.0.1:8000/...`)
| Endpoint | Method | Auth | Required Params | Optional Params | Status Codes | Feature |
|---|---|---|---|---|---|---|
| `/health` | GET | No | - | - | 200 | ML Service Health |
| `/api/ui-score` | POST | No | `image` (multipart file) | - | 200, 400, 422, 503 | TFLite UI Score Inference |
