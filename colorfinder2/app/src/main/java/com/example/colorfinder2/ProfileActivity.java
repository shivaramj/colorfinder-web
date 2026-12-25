package com.example.colorfinder2;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import com.example.colorfinder2.network.models.SaveColorResponse;
import java.util.HashMap;
import java.util.Map;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);
        EdgeToEdgeHelper.apply(this);

        SharedPreferences prefs = getSharedPreferences("USER_PREFS", MODE_PRIVATE);
        int userId = prefs.getInt("id", 0);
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

        TextView tvPrivacy = findViewById(R.id.tv_privacy_policy);
        if (tvPrivacy != null) {
            tvPrivacy.setOnClickListener(v -> {
                Intent browserIntent = new Intent(
                        Intent.ACTION_VIEW,
                        Uri.parse("https://colorfinder-web.vercel.app/privacy-policy")
                );
                startActivity(browserIntent);
            });
        }

        Button btnDeleteAccount = findViewById(R.id.btn_delete_account);
        if (btnDeleteAccount != null) {
            btnDeleteAccount.setOnClickListener(v -> {
                new AlertDialog.Builder(ProfileActivity.this)
                        .setTitle("Delete Account")
                        .setMessage("This will permanently delete your account, saved colors, and uploaded UI images. Continue?")
                        .setNegativeButton("Cancel", null)
                        .setPositiveButton("Delete", (dialog, which) -> performDeleteAccount(userId))
                        .show();
            });
        }

        View cardUploadedImages = findViewById(R.id.card_uploaded_images);
        if (cardUploadedImages != null) {
            cardUploadedImages.setOnClickListener(v ->
                    startActivity(new Intent(ProfileActivity.this, UploadedImagesActivity.class)));
        }

        View cardCapturedColors = findViewById(R.id.card_captured_colors);
        if (cardCapturedColors != null) {
            cardCapturedColors.setOnClickListener(v ->
                    startActivity(new Intent(ProfileActivity.this, CapturedColorsActivity.class)));
        }
    }

    private void performDeleteAccount(int userId) {
        if (userId <= 0) {
            Toast.makeText(this, "No active user session", Toast.LENGTH_SHORT).show();
            return;
        }
        String token = getSharedPreferences("USER_PREFS", MODE_PRIVATE).getString("token", "");
        String authHeader = token != null && !token.isEmpty() ? ("Bearer " + token) : "";
        ApiService api = ApiClient.getRetrofit().create(ApiService.class);
        Map<String, String> body = new HashMap<>();
        body.put("user_id", String.valueOf(userId));
        api.deleteAccount(authHeader, body).enqueue(new Callback<SaveColorResponse>() {
            @Override
            public void onResponse(Call<SaveColorResponse> call, Response<SaveColorResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().success) {
                    getSharedPreferences("USER_PREFS", MODE_PRIVATE).edit().clear().apply();
                    getSharedPreferences("COLOR_HISTORY_" + userId, MODE_PRIVATE).edit().clear().apply();
                    runOnUiThread(() -> {
                        Toast.makeText(ProfileActivity.this, "Account deleted", Toast.LENGTH_SHORT).show();
                        Intent intent = new Intent(ProfileActivity.this, LoginActivity.class);
                        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                        startActivity(intent);
                        finish();
                    });
                } else {
                    runOnUiThread(() ->
                            Toast.makeText(ProfileActivity.this, "Failed to delete account", Toast.LENGTH_SHORT).show());
                }
            }

            @Override
            public void onFailure(Call<SaveColorResponse> call, Throwable t) {
                runOnUiThread(() ->
                        Toast.makeText(ProfileActivity.this, "Network error while deleting account", Toast.LENGTH_SHORT).show());
            }
        });
    }
}
