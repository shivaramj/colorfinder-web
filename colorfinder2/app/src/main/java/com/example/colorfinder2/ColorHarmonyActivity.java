package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.ColorUtils;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerClickListener;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;
import com.google.android.material.card.MaterialCardView;
import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;

import java.util.ArrayList;
import java.util.List;

public class ColorHarmonyActivity extends AppCompatActivity {

    private View baseColorView;
    private EditText baseColorHexInput;
    private LinearLayout baseColorContainer;
    private ChipGroup harmonyChipGroup;
    private LinearLayout paletteContainer;

    private int currentColor = Color.parseColor("#3B82F6");
    private HarmonyType currentHarmonyType = HarmonyType.COMPLEMENTARY;

    private enum HarmonyType {
        COMPLEMENTARY,
        ANALOGOUS,
        TRIADIC,
        TETRADIC,
        SPLIT_COMPLEMENTARY,
        MONOCHROMATIC
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_color_harmony);

        baseColorView = findViewById(R.id.base_color_view);
        baseColorHexInput = findViewById(R.id.base_color_hex_input);
        baseColorContainer = findViewById(R.id.base_color_container);
        harmonyChipGroup = findViewById(R.id.harmony_chip_group);
        paletteContainer = findViewById(R.id.palette_container);

        ((Chip)findViewById(R.id.chip_complementary)).setChecked(true);
        updateBaseColorUI(currentColor);
        generateAndDisplayPalette();

        baseColorContainer.setOnClickListener(v -> showColorPicker());

        baseColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                String hexCode = v.getText().toString();
                try {
                    int color = Color.parseColor(hexCode);
                    currentColor = color;
                    updateBaseColorUI(color);
                    generateAndDisplayPalette();
                } catch (IllegalArgumentException e) {
                    Toast.makeText(ColorHarmonyActivity.this, "Invalid HEX code", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return false;
        });

        harmonyChipGroup.setOnCheckedStateChangeListener((group, checkedIds) -> {
            if (checkedIds.isEmpty()) return;
            int checkedId = checkedIds.get(0);
            if (checkedId == R.id.chip_complementary) {
                currentHarmonyType = HarmonyType.COMPLEMENTARY;
            } else if (checkedId == R.id.chip_analogous) {
                currentHarmonyType = HarmonyType.ANALOGOUS;
            } else if (checkedId == R.id.chip_triadic) {
                currentHarmonyType = HarmonyType.TRIADIC;
            } else if (checkedId == R.id.chip_tetradic) {
                currentHarmonyType = HarmonyType.TETRADIC;
            } else if (checkedId == R.id.chip_split_comp) {
                currentHarmonyType = HarmonyType.SPLIT_COMPLEMENTARY;
            } else if (checkedId == R.id.chip_monochromatic) {
                currentHarmonyType = HarmonyType.MONOCHROMATIC;
            }
            generateAndDisplayPalette();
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
                    updateBaseColorUI(selectedColor);
                    generateAndDisplayPalette();
                })
                .setNegativeButton("cancel", (dialog, which) -> {})
                .build()
                .show();
    }

    private void updateBaseColorUI(int color) {
        String hexColor = String.format("#%06x", (0xFFFFFF & color));
        baseColorView.getBackground().setTint(color);
        baseColorHexInput.setText(hexColor);
    }

    private void generateAndDisplayPalette() {
        List<Integer> palette = generateHarmony(currentColor, currentHarmonyType);
        displayPalette(palette);
    }

    private void displayPalette(List<Integer> colors) {
        paletteContainer.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(this);
        for (int color : colors) {
            View itemView = inflater.inflate(R.layout.list_item_palette, paletteContainer, false);
            MaterialCardView cardView = (MaterialCardView) itemView;
            TextView hexTextView = itemView.findViewById(R.id.palette_color_hex);
            ImageView copyIcon = itemView.findViewById(R.id.copy_icon);

            String hex = String.format("#%06x", (0xFFFFFF & color));

            cardView.setCardBackgroundColor(color);
            hexTextView.setText(hex);

            int textColor = isColorDark(color) ? Color.WHITE : Color.BLACK;
            hexTextView.setTextColor(textColor);
            copyIcon.setColorFilter(textColor);

            itemView.setOnClickListener(v -> copyToClipboard(hex));

            paletteContainer.addView(itemView);
        }
    }

    private List<Integer> generateHarmony(int baseColor, HarmonyType type) {
        List<Integer> palette = new ArrayList<>();
        palette.add(baseColor);
        float[] hsv = new float[3];
        Color.colorToHSV(baseColor, hsv);
        float hue = hsv[0];
        float sat = hsv[1];
        float val = hsv[2];

        switch (type) {
            case COMPLEMENTARY:
                palette.add(Color.HSVToColor(new float[]{(hue + 180) % 360, sat, val}));
                break;
            case ANALOGOUS:
                palette.add(Color.HSVToColor(new float[]{(hue + 30) % 360, sat, val}));
                palette.add(Color.HSVToColor(new float[]{(hue - 30 + 360) % 360, sat, val}));
                break;
            case TRIADIC:
                palette.add(Color.HSVToColor(new float[]{(hue + 120) % 360, sat, val}));
                palette.add(Color.HSVToColor(new float[]{(hue + 240) % 360, sat, val}));
                break;
            case TETRADIC:
                palette.add(Color.HSVToColor(new float[]{(hue + 90) % 360, sat, val}));
                palette.add(Color.HSVToColor(new float[]{(hue + 180) % 360, sat, val}));
                palette.add(Color.HSVToColor(new float[]{(hue + 270) % 360, sat, val}));
                break;
            case SPLIT_COMPLEMENTARY:
                palette.add(Color.HSVToColor(new float[]{(hue + 150) % 360, sat, val}));
                palette.add(Color.HSVToColor(new float[]{(hue + 210) % 360, sat, val}));
                break;
            case MONOCHROMATIC:
                palette.add(Color.HSVToColor(new float[]{hue, sat, Math.max(0, val - 0.2f)}));
                palette.add(Color.HSVToColor(new float[]{hue, sat, Math.min(1, val + 0.2f)}));
                palette.add(Color.HSVToColor(new float[]{hue, Math.max(0, sat - 0.2f), val}));
                break;
        }
        return palette;
    }

    private boolean isColorDark(int color) {
        return ColorUtils.calculateLuminance(color) < 0.5;
    }

    private void copyToClipboard(String text) {
        ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("ColorHex", text);
        clipboard.setPrimaryClip(clip);
        Toast.makeText(this, text + " copied to clipboard", Toast.LENGTH_SHORT).show();
    }
}
