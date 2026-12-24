package com.example.colorfinder2;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.fragment.app.Fragment;

import org.json.JSONArray;
import org.json.JSONObject;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class MainActivity extends AppCompatActivity implements CameraFragment.ColorCaptureListener, CameraFragment.PatternCaptureListener, BottomNavigationController {

    private View tabHome, tabPicker, tabChatbot, tabLookup, tabProfile;
    private View indicatorHome, indicatorPicker, indicatorChatbot, indicatorLookup, indicatorProfile;
    private ImageView iconHome, iconPicker, iconChatbot, iconLookup, iconProfile;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_main);

        View fragmentContainer = findViewById(R.id.fragment_container);

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(android.R.id.content), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, 0);
            fragmentContainer.setPadding(0, 0, 0, systemBars.bottom);
            return insets;
        });

        initCustomNav();

        if (savedInstanceState == null) {
            selectTab(0);
        }
    }

    private void initCustomNav() {
        tabHome = findViewById(R.id.tab_home);
        tabPicker = findViewById(R.id.tab_picker);
        tabChatbot = findViewById(R.id.tab_chatbot);
        tabLookup = findViewById(R.id.tab_lookup);
        tabProfile = findViewById(R.id.tab_profile);

        indicatorHome = findViewById(R.id.indicator_home);
        indicatorPicker = findViewById(R.id.indicator_picker);
        indicatorChatbot = findViewById(R.id.indicator_chatbot);
        indicatorLookup = findViewById(R.id.indicator_lookup);
        indicatorProfile = findViewById(R.id.indicator_profile);

        iconHome = findViewById(R.id.icon_home);
        iconPicker = findViewById(R.id.icon_picker);
        iconChatbot = findViewById(R.id.icon_chat);
        iconLookup = findViewById(R.id.icon_lookup);
        iconProfile = findViewById(R.id.icon_profile);

        tabHome.setOnClickListener(v -> selectTab(0));
        tabPicker.setOnClickListener(v -> selectTab(1));
        tabChatbot.setOnClickListener(v -> selectTab(2));
        tabLookup.setOnClickListener(v -> selectTab(3));
        tabProfile.setOnClickListener(v -> selectTab(4));
    }

    private void selectTab(int position) {
        indicatorHome.setVisibility(View.GONE);
        indicatorPicker.setVisibility(View.GONE);
        indicatorChatbot.setVisibility(View.GONE);
        indicatorLookup.setVisibility(View.GONE);
        indicatorProfile.setVisibility(View.GONE);

        iconHome.setColorFilter(Color.WHITE);
        iconPicker.setColorFilter(Color.WHITE);
        iconChatbot.setColorFilter(Color.WHITE);
        iconLookup.setColorFilter(Color.WHITE);
        iconProfile.setColorFilter(Color.WHITE);

        Fragment selectedFragment = null;

        if (position == 0) {
            indicatorHome.setVisibility(View.VISIBLE);
            iconHome.setColorFilter(Color.BLACK);
            selectedFragment = new HomeFragment();
        } else if (position == 1) {
            indicatorPicker.setVisibility(View.VISIBLE);
            iconPicker.setColorFilter(Color.BLACK);
            selectedFragment = new ColorPickerFragment();
        } else if (position == 2) {
            startActivity(new Intent(this, UiScoreActivity.class));
        } else if (position == 3) {
            startActivity(new Intent(this, ColorLookupActivity.class));
        } else if (position == 4) {
            startActivity(new Intent(this, ProfileActivity.class));
        }

        if (selectedFragment != null) {
            getSupportFragmentManager().beginTransaction()
                    .replace(R.id.fragment_container, selectedFragment)
                    .commit();
        }
    }

    public void navigateTo(Fragment fragment) {
        getSupportFragmentManager().beginTransaction()
                .replace(R.id.fragment_container, fragment)
                .addToBackStack(null)
                .commit();
    }

    @Override
    public void onColorCaptured(int color) {
        String hex = String.format("#%06X", (0xFFFFFF & color));
        String date = new SimpleDateFormat("MMM dd, hh:mm a", Locale.getDefault()).format(new Date());
        String time = date.toUpperCase();
        saveCapturedColor(hex, time);
        sendCapturedColorToServer(hex, time);
        Toast.makeText(this, "Color saved: " + hex, Toast.LENGTH_SHORT).show();
    }

    private int getCurrentUserId() {
        SharedPreferences userPrefs = getSharedPreferences("USER_PREFS", Context.MODE_PRIVATE);
        return userPrefs.getInt("id", 0);
    }

    private void saveCapturedColor(String hex, String time) {
        int userId = getCurrentUserId();
        SharedPreferences prefs = getSharedPreferences("COLOR_HISTORY_" + userId, Context.MODE_PRIVATE);
        String historyJson = prefs.getString("colors", "[]");
        try {
            JSONArray array = new JSONArray(historyJson);
            JSONObject obj = new JSONObject();
            obj.put("hex", hex);
            obj.put("time", time);

            // Put at the beginning of the list
            JSONArray newArray = new JSONArray();
            newArray.put(obj);
            for (int i = 0; i < array.length(); i++) {
                newArray.put(array.get(i));
            }

            prefs.edit().putString("colors", newArray.toString()).apply();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void sendCapturedColorToServer(String hex, String time) {
        try {
            int userId = getCurrentUserId();
            ApiService api = ApiClient.getRetrofit().create(ApiService.class);
            java.util.Map<String, String> map = new java.util.HashMap<>();
            map.put("hex", hex);
            map.put("time", time);
            if (userId > 0) {
                map.put("user_id", String.valueOf(userId));
            }
            api.saveColor(map).enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.SaveColorResponse>() {
                @Override
                public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.SaveColorResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.SaveColorResponse> response) {
                    // no-op
                }

                @Override
                public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.SaveColorResponse> call, Throwable t) {
                    // no-op
                }
            });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onPatternCaptured(Bitmap pattern) {
        Toast.makeText(this, "Pattern captured!", Toast.LENGTH_SHORT).show();
    }

    @Override
    public void setBottomNavigationVisibility(int visibility) {
        View nav = findViewById(R.id.custom_nav_bar);
        if (nav != null) nav.setVisibility(visibility);
    }
}
