package com.example.colorfinder2;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import android.content.SharedPreferences;
import androidx.appcompat.app.AppCompatActivity;

public class ProfileActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);

        // Load saved user info
        SharedPreferences prefs = getSharedPreferences("USER_PREFS", MODE_PRIVATE);
        String name = prefs.getString("name", "");
        String email = prefs.getString("email", "");
        TextView tvName = findViewById(R.id.profile_name);
        TextView tvEmail = findViewById(R.id.profile_email);
        if (tvName != null && name != null && !name.isEmpty()) tvName.setText(name);
        if (tvEmail != null && email != null && !email.isEmpty()) tvEmail.setText(email);

        Button btnLogout = findViewById(R.id.btn_logout);
        btnLogout.setOnClickListener(v -> {
            getSharedPreferences("USER_PREFS", MODE_PRIVATE).edit().clear().apply();
            Intent intent = new Intent(ProfileActivity.this, LoginActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            finish();
        });


        
        View cardUploadedImages = findViewById(R.id.card_uploaded_images);
        if (cardUploadedImages != null) {
            cardUploadedImages.setOnClickListener(v -> {
                startActivity(new Intent(ProfileActivity.this, UploadedImagesActivity.class));
            });
        }

        View cardCapturedColors = findViewById(R.id.card_captured_colors);
        if (cardCapturedColors != null) {
            cardCapturedColors.setOnClickListener(v -> {
                startActivity(new Intent(ProfileActivity.this, CapturedColorsActivity.class));
            });
        }
    }
}
