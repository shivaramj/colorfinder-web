package com.example.colorfinder2;

import android.animation.ArgbEvaluator;
import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.PorterDuff;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.widget.ImageView;
import android.widget.ProgressBar;
import androidx.appcompat.app.AppCompatActivity;

public class SplashActivity extends AppCompatActivity {

    private static final int SPLASH_DELAY = 4000;
    private View glowView;
    private ImageView logoView;
    private ProgressBar progressBar;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_splash);

        glowView = findViewById(R.id.splash_glow_view);
        logoView = findViewById(R.id.splash_logo);
        progressBar = findViewById(R.id.splash_progress);

        startAnimations();

        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            SharedPreferences prefs = getSharedPreferences("USER_PREFS", MODE_PRIVATE);
            int savedUserId = prefs.getInt("id", 0);
            Intent intent = new Intent(
                    SplashActivity.this,
                    savedUserId > 0 ? MainActivity.class : LoginActivity.class
            );
            startActivity(intent);
            finish();
        }, SPLASH_DELAY);
    }

    private void startAnimations() {
        // Pulsing Glow Animation
        ObjectAnimator pulse = ObjectAnimator.ofFloat(glowView, "alpha", 0.3f, 0.8f);
        pulse.setDuration(1500);
        pulse.setRepeatCount(ValueAnimator.INFINITE);
        pulse.setRepeatMode(ValueAnimator.REVERSE);
        pulse.setInterpolator(new AccelerateDecelerateInterpolator());
        pulse.start();

        ObjectAnimator scaleX = ObjectAnimator.ofFloat(glowView, "scaleX", 0.8f, 1.2f);
        ObjectAnimator scaleY = ObjectAnimator.ofFloat(glowView, "scaleY", 0.8f, 1.2f);
        scaleX.setDuration(1500);
        scaleY.setDuration(1500);
        scaleX.setRepeatCount(ValueAnimator.INFINITE);
        scaleY.setRepeatCount(ValueAnimator.INFINITE);
        scaleX.setRepeatMode(ValueAnimator.REVERSE);
        scaleY.setRepeatMode(ValueAnimator.REVERSE);
        scaleX.start();
        scaleY.start();

        // Color Cycle Animation
        int colorStart = Color.parseColor("#3B82F6"); // Blue
        int colorMid = Color.parseColor("#8B5CF6");   // Purple
        int colorEnd = Color.parseColor("#EC4899");   // Pink

        ValueAnimator colorAnim = ValueAnimator.ofObject(new ArgbEvaluator(), colorStart, colorMid, colorEnd, colorStart);
        colorAnim.setDuration(3000);
        colorAnim.setRepeatCount(ValueAnimator.INFINITE);
        colorAnim.addUpdateListener(animator -> {
            int animatedColor = (int) animator.getAnimatedValue();
            
            // Removed logoView.setColorFilter to prevent hiding logo details
            
            // Update Progress Bar Tint
            progressBar.setIndeterminateTintList(ColorStateList.valueOf(animatedColor));
            
            // Update Glow Color
            GradientDrawable glowDrawable = (GradientDrawable) glowView.getBackground();
            glowDrawable.setColors(new int[]{
                    adjustAlpha(animatedColor, 0.3f),
                    Color.TRANSPARENT
            });
        });
        colorAnim.start();
    }

    private int adjustAlpha(int color, float factor) {
        int alpha = Math.round(Color.alpha(color) * factor);
        int red = Color.red(color);
        int green = Color.green(color);
        int blue = Color.blue(color);
        return Color.argb(alpha, red, green, blue);
    }
}
