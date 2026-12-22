package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;
import androidx.core.graphics.ColorUtils;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;

public class ColorConverterActivity extends AppCompatActivity {

    private View baseColorView;
    private TextView baseColorHex;
    private LinearLayout baseColorContainer;
    private LinearLayout colorFormatsContainer;

    private int currentColor = Color.parseColor("#13C8EC");

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_color_converter);

        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);
        getSupportActionBar().setDisplayHomeAsUpEnabled(true);

        baseColorView = findViewById(R.id.base_color_view);
        baseColorHex = findViewById(R.id.base_color_hex);
        baseColorContainer = findViewById(R.id.base_color_container);
        colorFormatsContainer = findViewById(R.id.color_formats_container);

        updateColor(currentColor);

        baseColorContainer.setOnClickListener(v -> showColorPicker());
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
        baseColorHex.setText(hex);

        colorFormatsContainer.removeAllViews();

        addFormat("HEX", hex);
        addFormat("RGB", toRgbString(color));
        addFormat("HSL", toHslString(color));
        addFormat("CMYK", toCmykString(color));
    }

    private void addFormat(String name, String value) {
        LayoutInflater inflater = LayoutInflater.from(this);
        View itemView = inflater.inflate(R.layout.list_item_color_format, colorFormatsContainer, false);

        TextView formatName = itemView.findViewById(R.id.format_name);
        TextView formatValue = itemView.findViewById(R.id.format_value);
        ImageView copyIcon = itemView.findViewById(R.id.copy_icon);

        formatName.setText(name);
        formatValue.setText(value);

        itemView.setOnClickListener(v -> copyToClipboard(value));
        colorFormatsContainer.addView(itemView);
    }

    private String toRgbString(int color) {
        return "RGB(" + Color.red(color) + ", " + Color.green(color) + ", " + Color.blue(color) + ")";
    }

    private String toHslString(int color) {
        float[] hsl = new float[3];
        ColorUtils.colorToHSL(color, hsl);
        return "HSL(" + (int) hsl[0] + "°, " + (int) (hsl[1] * 100) + "%, " + (int) (hsl[2] * 100) + "%)";
    }

    private String toCmykString(int color) {
        float r = Color.red(color) / 255f;
        float g = Color.green(color) / 255f;
        float b = Color.blue(color) / 255f;

        float k = 1.0f - Math.max(r, Math.max(g, b));
        float c = (1.0f - r - k) / (1.0f - k);
        float m = (1.0f - g - k) / (1.0f - k);
        float y = (1.0f - b - k) / (1.0f - k);

        return "CMYK(" + (int) (c * 100) + "%, " + (int) (m * 100) + "%, " + (int) (y * 100) + "%, " + (int) (k * 100) + "%)";
    }

    private void copyToClipboard(String text) {
        ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("ColorFormat", text);
        clipboard.setPrimaryClip(clip);
        Toast.makeText(this, text + " copied to clipboard", Toast.LENGTH_SHORT).show();
    }

    @Override
    public boolean onSupportNavigateUp() {
        onBackPressed();
        return true;
    }
}
