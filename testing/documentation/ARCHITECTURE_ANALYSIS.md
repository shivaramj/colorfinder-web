# Color Finder — Architecture Analysis

## System Architecture
```text
+-----------------------+       +-------------------------+
|   Android App (APK)   |       |   Vite React Web App    |
| com.example.colorfinder2      | http://127.0.0.1:5173   |
| - Retrofit2 + OkHttp  |       | - React Router + Fetch  |
| - TFLite Interpreter  |       | - /api proxy -> FastAPI |
+-----------+-----------+       +------------+------------+
            |                                |
            | HTTP REST (JSON / Multipart)   |
            v                                v
+-----------------------+       +-------------------------+
|  PHP 8 Backend (XAMPP)|       | FastAPI ML Server (:8000)|
| /api/*.php            |       | POST /api/ui-score      |
| - PDO MySQL           |       | - ai-edge-litert        |
+-----------+-----------+       | - ui_score_model.tflite |
            |                   +-------------------------+
            v
+-----------------------+
|  MariaDB / MySQL      |
|  colorfinder_test     |
|  - users              |
|  - colors             |
|  - uploaded_images    |
+-----------------------+
```

## Data Flow
1. **Authentication**: Client submits `email` & `password` -> `login.php` queries `users` -> verifies bcrypt hash -> returns sanitized user object (`id`, `email`, `name`, `created_at`).
2. **Color Capture**: Camera/Image Picker extracts `#RRGGBB` -> `save_color.php` validates hex & inserts into `colors` -> `get_colors.php` retrieves history ordered by `id DESC`.
3. **UI Score**: Screenshot resized to `224x224` RGB `[0,1]` -> `ui_score_model.tflite` outputs `0-100` score -> `upload_ui.php` stores image file & metadata in `uploaded_images` -> `get_ui_images.php` lists uploaded items.
