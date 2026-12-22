# Database Inventory (`colorfinder_test`)

## Tables
1. **`users`**
   - `id` `INT(11)` PK, AUTO_INCREMENT
   - `email` `VARCHAR(255)` NOT NULL, UNIQUE
   - `password_hash` `VARCHAR(255)` NOT NULL
   - `name` `VARCHAR(255)` NULL
   - `created_at` `VARCHAR(64)` NOT NULL
2. **`colors`**
   - `id` `INT(11)` PK, AUTO_INCREMENT
   - `hex` `VARCHAR(7)` NOT NULL
   - `time` `VARCHAR(64)` NOT NULL
3. **`uploaded_images`**
   - `id` `INT(11)` PK, AUTO_INCREMENT
   - `filename` `VARCHAR(255)` NOT NULL
   - `path` `VARCHAR(512)` NOT NULL
   - `score` `FLOAT` NOT NULL
   - `name` `VARCHAR(255)` NULL
   - `date` `VARCHAR(64)` NOT NULL
   - `user_id` `INT(11)` NULL (logical reference to `users.id`)
