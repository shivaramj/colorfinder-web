package com.example.colorfinder2;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.text.InputType;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;

import org.json.JSONObject;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import java.util.Map;

public class SignUpActivity extends AppCompatActivity {

    private boolean isPasswordVisible = false;
    private boolean isConfirmPasswordVisible = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_sign_up);
        EdgeToEdgeHelper.apply(this);

        EditText editFullName = findViewById(R.id.edit_full_name);
        EditText editEmail = findViewById(R.id.edit_email);
        EditText editPassword = findViewById(R.id.edit_password);
        EditText editConfirmPassword = findViewById(R.id.edit_confirm_password);
        Button btnCreateAccount = findViewById(R.id.btn_create_account);
        ImageView btnBack = findViewById(R.id.btn_back);
        TextView textLogin = findViewById(R.id.text_login);
        
        ImageView btnShowPassword = findViewById(R.id.btn_show_password);
        ImageView btnShowConfirmPassword = findViewById(R.id.btn_show_confirm_password);

        btnShowPassword.setOnClickListener(v -> {
            isPasswordVisible = !isPasswordVisible;
            if (isPasswordVisible) {
                editPassword.setInputType(InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                btnShowPassword.setImageResource(R.drawable.ic_visibility_off);
            } else {
                editPassword.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
                btnShowPassword.setImageResource(R.drawable.ic_visibility_white);
            }
            editPassword.setSelection(editPassword.getText().length());
        });

        btnShowConfirmPassword.setOnClickListener(v -> {
            isConfirmPasswordVisible = !isConfirmPasswordVisible;
            if (isConfirmPasswordVisible) {
                editConfirmPassword.setInputType(InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD);
                btnShowConfirmPassword.setImageResource(R.drawable.ic_visibility_off);
            } else {
                editConfirmPassword.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
                btnShowConfirmPassword.setImageResource(R.drawable.ic_visibility_white);
            }
            editConfirmPassword.setSelection(editConfirmPassword.getText().length());
        });

        btnBack.setOnClickListener(v -> finish());

        btnCreateAccount.setOnClickListener(v -> {
            String fullName = editFullName.getText().toString().trim();
            String email = editEmail.getText().toString().trim();
            String password = editPassword.getText().toString();
            String confirmPassword = editConfirmPassword.getText().toString();

            // Validation
            if (fullName.isEmpty()) {
                Toast.makeText(SignUpActivity.this, "Enter your full name", Toast.LENGTH_SHORT).show();
                return;
            }
            if (email.isEmpty()) {
                Toast.makeText(SignUpActivity.this, "Enter your email", Toast.LENGTH_SHORT).show();
                return;
            }
            if (password.isEmpty()) {
                Toast.makeText(SignUpActivity.this, "Enter a password", Toast.LENGTH_SHORT).show();
                return;
            }
            if (!password.equals(confirmPassword)) {
                Toast.makeText(SignUpActivity.this, "Passwords do not match", Toast.LENGTH_SHORT).show();
                return;
            }
            if (password.length() < 6) {
                Toast.makeText(SignUpActivity.this, "Password must be at least 6 characters", Toast.LENGTH_SHORT).show();
                return;
            }

            // Call signup API
            try {
                btnCreateAccount.setEnabled(false);
                btnCreateAccount.setText("Creating account...");
                Map<String, String> map = new java.util.HashMap<>();
                map.put("email", email);
                map.put("password", password);
                map.put("name", fullName);

                ApiService api = ApiClient.getRetrofit().create(ApiService.class);
                api.signup(map).enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.LoginResponse>() {
                    @Override
                    public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.LoginResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.LoginResponse> response) {
                        runOnUiThread(() -> {
                            btnCreateAccount.setEnabled(true);
                            btnCreateAccount.setText("Create Account");
                        });
                        if (response.isSuccessful()) {
                            com.example.colorfinder2.network.models.LoginResponse lr = response.body();
                            if (lr != null && lr.success && lr.user != null) {
                                // Save user info and navigate to MainActivity
                                SharedPreferences prefs = getSharedPreferences("USER_PREFS", MODE_PRIVATE);
                                prefs.edit()
                                        .putInt("id", lr.user.id)
                                        .putString("email", lr.user.email)
                                        .putString("name", lr.user.name)
                                        .putString("created_at", lr.user.created_at)
                                        .putString("token", lr.token != null ? lr.token : "")
                                        .apply();
                                runOnUiThread(() -> {
                                    Toast.makeText(SignUpActivity.this, "Account created successfully!", Toast.LENGTH_SHORT).show();
                                    Intent intent = new Intent(SignUpActivity.this, MainActivity.class);
                                    startActivity(intent);
                                    finishAffinity();
                                });
                                return;
                            }
                            final String err = (lr == null) ? "Signup failed" : (lr.error != null ? lr.error : "Account creation failed");
                            runOnUiThread(() -> Toast.makeText(SignUpActivity.this, err, Toast.LENGTH_SHORT).show());
                        } else {
                            String errMsg = "Signup failed (" + response.code() + ")";
                            try {
                                if (response.errorBody() != null) {
                                    String s = response.errorBody().string();
                                    try {
                                        JSONObject jo = new JSONObject(s);
                                        errMsg = jo.optString("error", s);
                                    } catch (Exception je) {
                                        errMsg = s;
                                    }
                                }
                            } catch (java.io.IOException ioe) {
                                // ignore
                            }
                            final String finalErr = errMsg;
                            runOnUiThread(() -> Toast.makeText(SignUpActivity.this, finalErr, Toast.LENGTH_SHORT).show());
                        }
                    }

                    @Override
                    public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.LoginResponse> call, Throwable t) {
                        final String msg = t.getMessage() != null ? t.getMessage() : "Network error";
                        runOnUiThread(() -> {
                            btnCreateAccount.setEnabled(true);
                            btnCreateAccount.setText("Create Account");
                            Toast.makeText(SignUpActivity.this, msg, Toast.LENGTH_SHORT).show();
                        });
                    }
                });

            } catch (Exception ex) {
                btnCreateAccount.setEnabled(true);
                btnCreateAccount.setText("Create Account");
                Toast.makeText(SignUpActivity.this, "Error: " + ex.getClass().getSimpleName() + " - " + ex.getMessage(), Toast.LENGTH_LONG).show();
            }
        });

        TextView tvPrivacy = findViewById(R.id.tv_privacy_policy);
        if (tvPrivacy != null) {
            tvPrivacy.setOnClickListener(v -> startActivity(
                    new Intent(Intent.ACTION_VIEW, Uri.parse("https://colorfinder-web.vercel.app/privacy-policy"))
            ));
        }

        textLogin.setOnClickListener(v -> finish());
    }
}