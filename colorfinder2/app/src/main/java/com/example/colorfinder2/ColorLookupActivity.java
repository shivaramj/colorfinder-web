package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import java.util.List;

public class ColorLookupActivity extends AppCompatActivity {

    private ColorLookupManager lookupManager;
    private View cardFoundColor;
    private View colorCirclePreview;
    private TextView nameText;
    private TextView hexText;
    private View nearbyCircle1, nearbyCircle2, nearbyCircle3;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.fragment_color_lookup);

        lookupManager = new ColorLookupManager(this);

        cardFoundColor = findViewById(R.id.card_found_color);
        colorCirclePreview = findViewById(R.id.color_circle_preview);
        nameText = findViewById(R.id.text_color_name);
        hexText = findViewById(R.id.text_hex_code);
        
        nearbyCircle1 = findViewById(R.id.nearby_circle_1);
        nearbyCircle2 = findViewById(R.id.nearby_circle_2);
        nearbyCircle3 = findViewById(R.id.nearby_circle_3);
        
        View hexCard = findViewById(R.id.card_hex_code);
        EditText input = findViewById(R.id.edit_search);
        View searchButton = findViewById(R.id.btn_search);

        searchButton.setOnClickListener(v -> {
            String query = input.getText().toString().trim();
            if (query.isEmpty()) return;
            performSearch(query);
        });

        hexCard.setOnClickListener(v -> {
            String hex = hexText.getText().toString();
            if (!hex.equals("N/A")) {
                ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                ClipData clip = ClipData.newPlainText("Hex Code", hex);
                clipboard.setPrimaryClip(clip);
                Toast.makeText(this, "Copied to clipboard", Toast.LENGTH_SHORT).show();
            }
        });


    }

    private void performSearch(String query) {
        // Try exact lookup or hex parse
        ColorLookupManager.ColorEntry resultEntry = null;
        
        if (query.startsWith("#")) {
            try {
                int color = Color.parseColor(query);
                resultEntry = new ColorLookupManager.ColorEntry("Custom Color", query);
            } catch (Exception ignored) {}
        } else {
            resultEntry = lookupManager.searchExact(query);
        }

        if (resultEntry == null) {
            List<ColorLookupManager.ColorResponse> partials = lookupManager.searchPartial(query, 3);
            if (!partials.isEmpty()) {
                resultEntry = partials.get(0).entry;
                updateUI(resultEntry);
                updateNearby(partials);
            } else {
                nameText.setText("Not found");
                hexText.setText("N/A");
                colorCirclePreview.setBackgroundTintList(ColorStateList.valueOf(Color.GRAY));
                // Reset main card to default dark
                cardFoundColor.setBackgroundResource(R.drawable.lookup_main_card_bg);
            }
        } else {
            updateUI(resultEntry);
            // For exact/hex, we still want to show nearby colors
            List<ColorLookupManager.ColorResponse> partials = lookupManager.searchPartial(resultEntry.name, 3);
            updateNearby(partials);
        }
    }

    private void updateUI(ColorLookupManager.ColorEntry entry) {
        int color = lookupManager.getColorInt(entry.hex);
        nameText.setText(entry.name);
        hexText.setText(entry.hex.toUpperCase());
        colorCirclePreview.setBackgroundTintList(ColorStateList.valueOf(color));
        
        // Update main card background with gradient
        GradientDrawable gd = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[] {color, Color.parseColor("#121214")}
        );
        gd.setCornerRadius(dpToPx(32));
        cardFoundColor.setBackground(gd);
    }

    private void updateNearby(List<ColorLookupManager.ColorResponse> results) {
        if (results.size() >= 1) {
            nearbyCircle1.setBackgroundTintList(ColorStateList.valueOf(lookupManager.getColorInt(results.get(0).entry.hex)));
        }
        if (results.size() >= 2) {
            nearbyCircle2.setBackgroundTintList(ColorStateList.valueOf(lookupManager.getColorInt(results.get(1).entry.hex)));
        }
        if (results.size() >= 3) {
            nearbyCircle3.setBackgroundTintList(ColorStateList.valueOf(lookupManager.getColorInt(results.get(2).entry.hex)));
        }
    }

    private float dpToPx(int dp) {
        return dp * getResources().getDisplayMetrics().density;
    }
}
