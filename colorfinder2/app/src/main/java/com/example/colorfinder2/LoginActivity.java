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

public class LoginActivity extends AppCompatActivity {

    private boolean isPasswordVisible = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);
        EdgeToEdgeHelper.apply(this);

        EditText editEmail = findViewById(R.id.edit_email);
        EditText editPassword = findViewById(R.id.edit_password);
        Button btnLogin = findViewById(R.id.btn_login);
        TextView textSignUp = findViewById(R.id.text_signup);
        TextView textForgotPassword = findViewById(R.id.text_forgot_password);
        ImageView btnShowPassword = findViewById(R.id.btn_show_password);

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

        btnLogin.setOnClickListener(v -> {
            String email = editEmail.getText().toString().trim();
            String password = editPassword.getText().toString();
            if (email.isEmpty() || password.isEmpty()) {
                Toast.makeText(LoginActivity.this, "Enter email and password", Toast.LENGTH_SHORT).show();
                return;
            }

            try {
                btnLogin.setEnabled(false);
                btnLogin.setText("Logging in...");
                ApiService api = ApiClient.getRetrofit().create(ApiService.class);
                Map<String, String> map = new java.util.HashMap<>();
                map.put("email", email);
                map.put("password", password);
                api.login(map).enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.LoginResponse>() {
                    @Override
                    public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.LoginResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.LoginResponse> response) {
                        runOnUiThread(() -> {
                            btnLogin.setEnabled(true);
                            btnLogin.setText("Login");
                        });
                        if (response.isSuccessful()) {
                            com.example.colorfinder2.network.models.LoginResponse lr = response.body();
                            if (lr != null && lr.success && lr.user != null) {
                                SharedPreferences prefs = getSharedPreferences("USER_PREFS", MODE_PRIVATE);
                                prefs.edit()
                                        .putInt("id", lr.user.id)
                                        .putString("email", lr.user.email)
                                        .putString("name", lr.user.name)
                                        .putString("created_at", lr.user.created_at)
                                        .putString("token", lr.token != null ? lr.token : "")
                                        .apply();
                                runOnUiThread(() -> {
                                    Intent intent = new Intent(LoginActivity.this, MainActivity.class);
                                    startActivity(intent);
                                    finish();
                                });
                                return;
                            }
                            final String err = (lr == null) ? "Login failed" : (lr.error != null ? lr.error : "Invalid credentials");
                            runOnUiThread(() -> Toast.makeText(LoginActivity.this, err, Toast.LENGTH_SHORT).show());
                        } else {
                            String errMsg = "Login failed (" + response.code() + ")";
                            try {
                                if (response.errorBody() != null) {
                                    String s = response.errorBody().string();
                                    try {
                                        org.json.JSONObject jo = new org.json.JSONObject(s);
                                        errMsg = jo.optString("error", s);
                                    } catch (Exception je) {
                                        errMsg = s;
                                    }
                                }
                            } catch (java.io.IOException ioe) {
                                // ignore
                            }
                            final String finalErr = errMsg;
                            runOnUiThread(() -> Toast.makeText(LoginActivity.this, finalErr, Toast.LENGTH_SHORT).show());
                        }
                    }

                    @Override
                    public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.LoginResponse> call, Throwable t) {
                        final String msg = t.getMessage() != null ? t.getMessage() : "Network error";
                        runOnUiThread(() -> {
                            btnLogin.setEnabled(true);
                            btnLogin.setText("Login");
                            Toast.makeText(LoginActivity.this, msg, Toast.LENGTH_SHORT).show();
                        });
                    }
                });

            } catch (Exception ex) {
                btnLogin.setEnabled(true);
                btnLogin.setText("Login");
                Toast.makeText(LoginActivity.this, "Error: " + ex.getClass().getSimpleName() + " - " + ex.getMessage(), Toast.LENGTH_LONG).show();
            }
        });

        textSignUp.setOnClickListener(v -> {
            Intent intent = new Intent(LoginActivity.this, SignUpActivity.class);
            startActivity(intent);
        });

        textForgotPassword.setOnClickListener(v -> {
            Intent intent = new Intent(LoginActivity.this, ForgotPasswordActivity.class);
            startActivity(intent);
        });

        TextView tvPrivacy = findViewById(R.id.tv_privacy_policy);
        if (tvPrivacy != null) {
            tvPrivacy.setOnClickListener(v -> startActivity(
                    new Intent(Intent.ACTION_VIEW, Uri.parse("https://colorfinder-web.vercel.app/privacy-policy"))
            ));
        }
    }
}
