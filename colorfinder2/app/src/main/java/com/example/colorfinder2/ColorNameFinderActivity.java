package com.example.colorfinder2;

import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;
import com.google.android.material.card.MaterialCardView;

public class ColorNameFinderActivity extends AppCompatActivity {

    private View baseColorView;
    private EditText baseColorHexInput;
    private MaterialCardView baseColorCard;
    private MaterialCardView resultCard;
    private TextView colorNameText;

    private int currentColor = Color.parseColor("#3B82F6");
    private ColorNamer colorNamer;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_color_name_finder);

        baseColorView = findViewById(R.id.base_color_view);
        baseColorHexInput = findViewById(R.id.base_color_hex_input);
        baseColorCard = findViewById(R.id.base_color_card);
        resultCard = findViewById(R.id.result_card);
        colorNameText = findViewById(R.id.color_name_text);

        colorNamer = new ColorNamer();

        updateColor(currentColor);

        baseColorCard.setOnClickListener(v -> showColorPicker());

        baseColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                String hexCode = v.getText().toString();
                try {
                    int color = Color.parseColor(hexCode);
                    currentColor = color;
                    updateColor(color);
                } catch (IllegalArgumentException e) {
                    Toast.makeText(ColorNameFinderActivity.this, "Invalid HEX code", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return false;
        });
    }

    private void showColorPicker() {
        ColorPickerDialogBuilder
                .with(this)
                .setTitle("Choose color")
                .initialColor(currentColor)
                .wheelType(ColorPickerView.WHEEL_TYPE.FLOWER)
                .density(12)
                .setPositiveButton("ok", (dialog, selectedColor, allColors) -> {
                    currentColor = selectedColor;
                    updateColor(selectedColor);
                })
                .setNegativeButton("cancel", (dialog, which) -> {})
                .build()
                .show();
    }

    private void updateColor(int color) {
        String hex = String.format("#%06X", (0xFFFFFF & color));
        baseColorView.getBackground().setTint(color);
        baseColorHexInput.setText(hex);

        String colorName = colorNamer.getColorName(color);
        colorNameText.setText(colorName);

        resultCard.setCardBackgroundColor(color);
        // Adjust text color for readability
        if (isColorDark(color)) {
            colorNameText.setTextColor(Color.WHITE);
        } else {
            colorNameText.setTextColor(Color.BLACK);
        }
    }

    private boolean isColorDark(int color) {
        double darkness = 1 - (0.299 * Color.red(color) + 0.587 * Color.green(color) + 0.114 * Color.blue(color)) / 255;
        return darkness >= 0.5;
    }
}
