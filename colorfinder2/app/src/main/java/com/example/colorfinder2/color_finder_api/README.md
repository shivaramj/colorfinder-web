# Color Finder API - Setup Guide

## Files Overview

### 1. **config.php**
Central configuration file for database connection and CORS headers.

**Database Credentials:**
- Host: `localhost`
- User: `root`
- Password: `` (empty)
- Database: `colorfinder_db`

**Update these values if your database setup is different.**

---

## Database Setup

### Step 1: Create Database
```sql
CREATE DATABASE IF NOT EXISTS colorfinder_db;
```

### Step 2: Run SQL Script
Execute the SQL commands in `create_table.sql`:
- Creates `recent_colors` table
- Adds sample data (10 colors)
- Creates an index on `hex_code` for faster queries

**In phpMyAdmin:**
1. Select `colorfinder_db`
2. Go to SQL tab
3. Copy and paste contents of `create_table.sql`
4. Click Execute

**In MySQL Command Line:**
```bash
mysql -u root -p colorfinder_db < create_table.sql
```

---

## API Endpoints

### 1. GET Recent Colors
**Endpoint:** `GET /get_recent_colors.php`

**URL:** `http://localhost/color_finder_api/get_recent_colors.php`

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "hexCode": "#FF0000",
    "colorName": "Red",
    "createdAt": "2025-12-11 10:30:00"
  },
  ...
]
```

---

### 2. Create/Update Recent Color
**Endpoint:** `POST /create_recent_color.php`

**URL:** `http://localhost/color_finder_api/create_recent_color.php`

**Request Body:**
```json
{
  "hexCode": "#FF5733",
  "colorName": "Coral Red"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Color saved successfully",
  "data": {
    "hexCode": "#FF5733",
    "colorName": "Coral Red"
  }
}
```

**Notes:**
- `hexCode` is required and must match format `#RRGGBB`
- `colorName` is optional
- If hex code already exists, it updates the color name and timestamp

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid hex code format. Use #RRGGBB"
}
```

### 405 Method Not Allowed
```json
{
  "error": "Method not allowed"
}
```

### 500 Server Error
```json
{
  "error": "Failed to fetch colors: [database error message]"
}
```

---

## Testing

### Using cURL (Linux/Mac/Windows PowerShell)

**Fetch all colors:**
```bash
curl -X GET http://localhost/color_finder_api/get_recent_colors.php
```

**Create new color:**
```bash
curl -X POST http://localhost/color_finder_api/create_recent_color.php \
  -H "Content-Type: application/json" \
  -d '{"hexCode":"#FF5733","colorName":"Coral Red"}'
```

### Using Windows PowerShell

**Fetch all colors:**
```powershell
Invoke-WebRequest -Uri 'http://localhost/color_finder_api/get_recent_colors.php' -Method GET
```

**Create new color:**
```powershell
$body = @{hexCode='#FF5733'; colorName='Coral Red'} | ConvertTo-Json
Invoke-WebRequest -Uri 'http://localhost/color_finder_api/create_recent_color.php' -Method POST -ContentType 'application/json' -Body $body
```

### Using Postman

1. **GET Request**
   - Method: GET
   - URL: `http://localhost/color_finder_api/get_recent_colors.php`
   - Click Send

2. **POST Request**
   - Method: POST
   - URL: `http://localhost/color_finder_api/create_recent_color.php`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
       "hexCode": "#FF5733",
       "colorName": "Coral Red"
     }
     ```
   - Click Send

---

## Android Integration

The `RecentColorsActivity.java` expects the API to return an array of objects with `hexCode` property:

```java
// This is what the API returns
Call<List<RecentColorModel>> call = api.getRecentColors();
```

The JSON response format matches the expected model:
```json
[
  {"hexCode": "#FF0000", "colorName": "Red", ...},
  {"hexCode": "#00FF00", "colorName": "Green", ...}
]
```

---

## Database Schema

```sql
CREATE TABLE recent_colors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hex_code VARCHAR(7) NOT NULL UNIQUE,
    color_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

**Columns:**
- `id`: Primary key, auto-incrementing
- `hex_code`: Unique color hex code (#RRGGBB)
- `color_name`: Optional friendly name for the color
- `created_at`: Record creation timestamp
- `updated_at`: Last update timestamp

---

## Troubleshooting

### Database Connection Error
- Check `config.php` credentials match your MySQL setup
- Ensure database `colorfinder_db` exists
- Verify MySQL service is running

### Table Not Found
- Run `create_table.sql` using phpMyAdmin or command line
- Check that you're using the correct database name

### CORS Issues
- `config.php` includes CORS headers for cross-origin requests
- If still getting CORS errors, update the `Access-Control-Allow-Origin` header value

### 405 Method Not Allowed
- Ensure you're using correct HTTP method (GET or POST)
- Check the endpoint URL is correct

---

## Files Reference

| File | Purpose |
|------|---------|
| `config.php` | Database configuration & connection |
| `create_table.sql` | SQL script to create table and sample data |
| `get_recent_colors.php` | Endpoint to fetch all colors |
| `create_recent_color.php` | Endpoint to create/update colors |
| `api_test.json` | Test cases and curl examples |
| `README.md` | This file |

---

## Security Notes

⚠️ **For Development Only**

For production, consider:
1. Using environment variables for credentials
2. Adding authentication/authorization
3. Input sanitization beyond hex code validation
4. Rate limiting
5. HTTPS instead of HTTP
6. Disable error display (`display_errors = 0`)

---
