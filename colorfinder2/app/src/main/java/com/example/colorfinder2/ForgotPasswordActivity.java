package com.example.colorfinder2;

import android.os.Bundle;
import android.text.InputType;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import com.example.colorfinder2.network.models.LoginResponse;

import java.util.HashMap;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ForgotPasswordActivity extends AppCompatActivity {

    private boolean isPasswordVisible = false;
    private EditText editEmail;
    private EditText editNewPassword;
    private Button btnResetPassword;
    private ApiService apiService;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_forgot_password);
        EdgeToEdgeHelper.apply(this);

        // Initialize API service
        apiService = ApiClient.getRetrofit().create(ApiService.class);

        // Initialize UI components
        ImageView btnBack = findViewById(R.id.btn_back);
        TextView btnBackToLogin = findViewById(R.id.text_back_login);
        editEmail = findViewById(R.id.edit_email);
        editNewPassword = findViewById(R.id.edit_new_password);
        ImageView btnShowPassword = findViewById(R.id.btn_show_password);
        btnResetPassword = findViewById(R.id.btn_reset_password);

        // Back button listeners
        btnBack.setOnClickListener(v -> finish());
        btnBackToLogin.setOnClickListener(v -> finish());

        // Show/hide password
        btnShowPassword.setOnClickListener(v -> {
            isPasswordVisible = !isPasswordVisible;
            if (isPasswordVisible) {
                editNewPassword.setInputType(InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                btnShowPassword.setImageResource(R.drawable.ic_visibility_off);
            } else {
                editNewPassword.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
                btnShowPassword.setImageResource(R.drawable.ic_visibility_white);
            }
            editNewPassword.setSelection(editNewPassword.getText().length());
        });

        // Reset password button
        btnResetPassword.setOnClickListener(v -> resetPassword());
    }

    private void resetPassword() {
        String email = editEmail.getText().toString().trim();
        String newPassword = editNewPassword.getText().toString().trim();

        // Validate inputs
        if (email.isEmpty()) {
            Toast.makeText(this, "Email is required", Toast.LENGTH_SHORT).show();
            return;
        }

        if (newPassword.isEmpty()) {
            Toast.makeText(this, "Password is required", Toast.LENGTH_SHORT).show();
            return;
        }

        if (newPassword.length() < 6) {
            Toast.makeText(this, "Password must be at least 6 characters", Toast.LENGTH_SHORT).show();
            return;
        }

        // Show loading state
        btnResetPassword.setEnabled(false);
        btnResetPassword.setText("Resetting...");

        // Prepare request body
        Map<String, String> body = new HashMap<>();
        body.put("email", email);
        body.put("new_password", newPassword);

        // Make API call
        apiService.forgotPassword(body).enqueue(new Callback<LoginResponse>() {
            @Override
            public void onResponse(Call<LoginResponse> call, Response<LoginResponse> response) {
                btnResetPassword.setEnabled(true);
                btnResetPassword.setText("Reset Password");

                if (response.isSuccessful() && response.body() != null) {
                    LoginResponse result = response.body();
                    if (result.success) {
                        Toast.makeText(ForgotPasswordActivity.this, "Password reset successfully!", Toast.LENGTH_SHORT).show();
                        finish();
                    } else {
                        String errorMsg = result.error != null ? result.error : "Failed to reset password";
                        Toast.makeText(ForgotPasswordActivity.this, errorMsg, Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(ForgotPasswordActivity.this, "Server error. Please try again.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<LoginResponse> call, Throwable t) {
                btnResetPassword.setEnabled(true);
                btnResetPassword.setText("Reset Password");
                Toast.makeText(ForgotPasswordActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }
}