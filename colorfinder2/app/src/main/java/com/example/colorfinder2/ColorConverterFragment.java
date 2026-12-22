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
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.graphics.ColorUtils;
import androidx.fragment.app.Fragment;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;

public class ColorConverterFragment extends Fragment {

    private View baseColorView;
    private EditText baseColorHexInput;
    private View baseColorContainer;
    private GridLayout colorFormatsContainer;

    private int currentColor = Color.parseColor("#13C8EC");

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_color_converter, container, false);

        baseColorView = view.findViewById(R.id.base_color_view);
        baseColorHexInput = view.findViewById(R.id.base_color_hex_input);
        baseColorContainer = view.findViewById(R.id.base_color_container);
        colorFormatsContainer = view.findViewById(R.id.color_formats_container);

        updateColor(currentColor);

        // Even though baseColorView is hidden, keeping logic for potential future use or manual trigger
        if (baseColorView != null) {
            baseColorView.setOnClickListener(v -> showColorPicker());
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
                    updateColor(selectedColor);
                })
                .setNegativeButton("cancel", (dialog, which) -> {})
                .build()
                .show();
    }

    private void updateColor(int color) {
        if (colorFormatsContainer == null) return;
        colorFormatsContainer.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(getContext());

        String hex = String.format("#%06X", (0xFFFFFF & color));

        // 1. Selected Color Card
        addSelectedColorCard(inflater, color);

        // 2. HEX Card
        addFormatCard(inflater, "HEX", hex, "COPY", 1, false);

        // 3. RGB Card
        addFormatCard(inflater, "RGB", toRgbRows(color), "COPY", 1, false);

        // 4. HSL Card
        addFormatCard(inflater, "HSL", toHslRows(color), "COPY", 1, false);

        // 5. CMYK Card (Full Width)
        addFormatCard(inflater, "CMYK", toCmykString(color), "PRINT FORMAT", 2, true);
    }

    private void addSelectedColorCard(LayoutInflater inflater, int color) {
        View card = inflater.inflate(R.layout.list_item_color_format, colorFormatsContainer, false);
        
        GridLayout.LayoutParams params = new GridLayout.LayoutParams();
        params.width = 0;
        params.height = (int) (180 * getResources().getDisplayMetrics().density);
        params.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f);
        params.setMargins(16, 16, 16, 16);
        card.setLayoutParams(params);

        ((TextView)card.findViewById(R.id.format_name)).setText("SELECTED\nCOLOR");
        View circle = card.findViewById(R.id.selected_color_circle);
        circle.setVisibility(View.VISIBLE);
        circle.getBackground().setTint(color);
        card.findViewById(R.id.format_value).setVisibility(View.GONE);
        card.findViewById(R.id.footer_action_text).setVisibility(View.GONE);

        card.setOnClickListener(v -> showColorPicker());
        colorFormatsContainer.addView(card);
    }

    private void addFormatCard(LayoutInflater inflater, String name, String value, String footer, int colSpan, boolean isFullWidth) {
        View card = inflater.inflate(R.layout.list_item_color_format, colorFormatsContainer, false);
        
        GridLayout.LayoutParams params = new GridLayout.LayoutParams();
        params.width = 0;
        params.height = isFullWidth ? (int) (160 * getResources().getDisplayMetrics().density) : (int) (180 * getResources().getDisplayMetrics().density);
        params.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, colSpan, 1f);
        params.setMargins(16, 16, 16, 16);
        card.setLayoutParams(params);

        ((TextView)card.findViewById(R.id.format_name)).setText(name);
        TextView valueView = card.findViewById(R.id.format_value);
        valueView.setText(value);
        ((TextView)card.findViewById(R.id.footer_action_text)).setText(footer);

        card.setOnClickListener(v -> copyToClipboard(value.replace("\n", ", ")));
        colorFormatsContainer.addView(card);
    }

    private String toRgbRows(int color) {
        return Color.red(color) + "\n" + Color.green(color) + "\n" + Color.blue(color);
    }

    private String toHslRows(int color) {
        float[] hsl = new float[3];
        ColorUtils.colorToHSL(color, hsl);
        return (int) hsl[0] + "°\n" + (int) (hsl[1] * 100) + "%\n" + (int) (hsl[2] * 100) + "%";
    }

    private String toCmykString(int color) {
        float r = Color.red(color) / 255f;
        float g = Color.green(color) / 255f;
        float b = Color.blue(color) / 255f;
        float k = 1.0f - Math.max(r, Math.max(g, b));
        if (k == 1.0f) return "0, 0, 0, 100";
        float c = (1.0f - r - k) / (1.0f - k);
        float m = (1.0f - g - k) / (1.0f - k);
        float y = (1.0f - b - k) / (1.0f - k);
        return (int)(c*100) + ", " + (int)(m*100) + ", " + (int)(y*100) + ", " + (int)(k*100);
    }

    private void copyToClipboard(String text) {
        ClipboardManager clipboard = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("ColorFormat", text);
        clipboard.setPrimaryClip(clip);
        Toast.makeText(getContext(), "Copied to clipboard", Toast.LENGTH_SHORT).show();
    }
}
