package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.GridLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.graphics.ColorUtils;
import androidx.fragment.app.Fragment;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;
import com.google.android.material.card.MaterialCardView;
import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;

import java.util.ArrayList;
import java.util.List;

public class ColorHarmonyFragment extends Fragment {

    private View baseColorView;
    private EditText baseColorHexInput;
    private View baseColorContainer;
    private ChipGroup harmonyChipGroup;
    private GridLayout paletteContainer;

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

    public static ColorHarmonyFragment newInstance(int color) {
        ColorHarmonyFragment fragment = new ColorHarmonyFragment();
        Bundle args = new Bundle();
        args.putInt("color", color);
        fragment.setArguments(args);
        return fragment;
    }

    @Override
    public void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getArguments() != null) {
            currentColor = getArguments().getInt("color");
        }
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_color_harmony, container, false);

        baseColorView = view.findViewById(R.id.base_color_view);
        baseColorHexInput = view.findViewById(R.id.base_color_hex_input);
        baseColorContainer = view.findViewById(R.id.base_color_container);
        harmonyChipGroup = view.findViewById(R.id.harmony_chip_group);
        paletteContainer = view.findViewById(R.id.palette_container);

        Chip complementaryChip = view.findViewById(R.id.chip_complementary);
        if (complementaryChip != null) complementaryChip.setChecked(true);
        
        updateBaseColorUI(currentColor);
        generateAndDisplayPalette();

        if (baseColorView != null) {
            baseColorView.setOnClickListener(v -> showColorPicker());
        }

        if (baseColorHexInput != null) {
            baseColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
                if (actionId == EditorInfo.IME_ACTION_DONE) {
                    String hexCode = v.getText().toString();
                    try {
                        int color = Color.parseColor(hexCode);
                        currentColor = color;
                        updateBaseColorUI(color);
                        generateAndDisplayPalette();
                    } catch (IllegalArgumentException e) {
                        Toast.makeText(getContext(), "Invalid HEX code", Toast.LENGTH_SHORT).show();
                    }
                    return true;
                }
                return false;
            });
        }

        if (harmonyChipGroup != null) {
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

        return view;
    }

    private void showColorPicker() {
        ColorPickerDialogBuilder
                .with(getContext())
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
        if (baseColorView == null || baseColorHexInput == null) return;
        String hexColor = String.format("#%06X", (0xFFFFFF & color));
        if (baseColorView.getBackground() != null) {
            baseColorView.getBackground().mutate().setTint(color);
        }
        baseColorHexInput.setText(hexColor);
    }

    private void generateAndDisplayPalette() {
        List<Integer> palette = generateHarmony(currentColor, currentHarmonyType);
        displayPalette(palette);
    }

    private void displayPalette(List<Integer> colors) {
        if (paletteContainer == null) return;
        paletteContainer.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(getContext());
        for (int i = 0; i < colors.size(); i++) {
            int color = colors.get(i);
            View itemView = inflater.inflate(R.layout.list_item_palette, paletteContainer, false);
            
            GridLayout.LayoutParams params = new GridLayout.LayoutParams();
            params.width = 0;
            params.height = (int) (180 * getResources().getDisplayMetrics().density);
            params.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f);
            params.setMargins(16, 16, 16, 16);
            itemView.setLayoutParams(params);

            MaterialCardView cardView = (MaterialCardView) itemView;
            TextView hexTextView = itemView.findViewById(R.id.palette_color_hex);
            TextView labelView = itemView.findViewById(R.id.palette_color_label);

            String hex = String.format("#%06X", (0xFFFFFF & color));

            cardView.setCardBackgroundColor(color);
            if (hexTextView != null) hexTextView.setText(hex);
            
            if (labelView != null) {
                String label = "";
                if (i == 0) label = "PRIMARY";
                else if (i == 1) {
                    if (currentHarmonyType == HarmonyType.COMPLEMENTARY) label = "COMPLEMENTARY";
                    else label = "ACCENT " + i;
                }
                else label = "ACCENT " + i;
                labelView.setText(label);
            }

            int textColor = isColorDark(color) ? Color.WHITE : Color.BLACK;
            if (hexTextView != null) hexTextView.setTextColor(textColor);
            if (labelView != null) {
                labelView.setTextColor(textColor);
                labelView.setAlpha(0.6f);
            }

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
        if (getContext() == null) return;
        ClipboardManager clipboard = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("ColorHex", text);
        clipboard.setPrimaryClip(clip);
        Toast.makeText(getContext(), text + " copied to clipboard", Toast.LENGTH_SHORT).show();
    }
}
