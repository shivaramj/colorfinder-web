package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.DialogInterface;
import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.OnColorSelectedListener;
import com.flask.colorpicker.builder.ColorPickerClickListener;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;
import com.google.android.material.card.MaterialCardView;

public class ShadeGeneratorActivity extends AppCompatActivity {

    private View baseColorView;
    private EditText baseColorHexInput;
    private LinearLayout shadesContainer;
    private int currentColor = Color.parseColor("#3B82F6");

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_shade_generator);

        baseColorView = findViewById(R.id.base_color_view);
        baseColorHexInput = findViewById(R.id.base_color_hex_input);
        shadesContainer = findViewById(R.id.shades_container);

        updateColors(currentColor);

        baseColorView.setOnClickListener(v -> ColorPickerDialogBuilder
                .with(ShadeGeneratorActivity.this)
                .setTitle("Choose color")
                .initialColor(currentColor)
                .wheelType(ColorPickerView.WHEEL_TYPE.FLOWER)
                .density(12)
                .setOnColorSelectedListener(selectedColor -> {
                    // Not needed for this implementation
                })
                .setPositiveButton("ok", (dialog, selectedColor, allColors) -> updateColors(selectedColor))
                .setNegativeButton("cancel", (dialog, which) -> {
                })
                .build()
                .show());

        baseColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                String hexCode = v.getText().toString();
                try {
                    int color = Color.parseColor(hexCode);
                    currentColor = color;
                    updateColors(color);
                } catch (IllegalArgumentException e) {
                    Toast.makeText(ShadeGeneratorActivity.this, "Invalid HEX code", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return false;
        });
    }

    private void updateColors(int color) {
        currentColor = color;
        String hexColor = String.format("#%06X", (0xFFFFFF & color));

        baseColorView.getBackground().setTint(color);
        baseColorHexInput.setText(hexColor);

        shadesContainer.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(this);

        for (int i = 1; i <= 5; i++) {
            float[] hsv = new float[3];
            Color.colorToHSV(color, hsv);
            hsv[2] *= (1.0f - (i * 0.15f));
            int shadeColor = Color.HSVToColor(hsv);
            String shadeHex = String.format("#%06X", (0xFFFFFF & shadeColor));
            String shadePercentage = (100 - (i * 15)) + "%";

            MaterialCardView shadeItem = (MaterialCardView) inflater.inflate(R.layout.list_item_shade, shadesContainer, false);

            TextView shadeHexTextView = shadeItem.findViewById(R.id.shade_hex);
            TextView shadePercentageTextView = shadeItem.findViewById(R.id.shade_percentage);

            shadeHexTextView.setText(shadeHex);
            shadePercentageTextView.setText(shadePercentage);
            shadeItem.setCardBackgroundColor(shadeColor);

            int textColor = isColorDark(shadeColor) ? Color.WHITE : Color.BLACK;
            shadeHexTextView.setTextColor(textColor);
            shadePercentageTextView.setTextColor(textColor);

            shadeHexTextView.setOnClickListener(v -> copyToClipboard(shadeHexTextView.getText().toString()));

            shadesContainer.addView(shadeItem);
        }
    }

    private boolean isColorDark(int color) {
        double darkness = 1 - (0.299 * Color.red(color) + 0.587 * Color.green(color) + 0.114 * Color.blue(color)) / 255;
        return darkness >= 0.5;
    }

    private void copyToClipboard(String text) {
        ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("Copied Text", text);
        clipboard.setPrimaryClip(clip);
        Toast.makeText(this, text + " copied to clipboard", Toast.LENGTH_SHORT).show();
    }
}
