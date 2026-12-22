package com.example.colorfinder2;

import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.ColorUtils;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;
import com.google.android.material.card.MaterialCardView;

import java.text.DecimalFormat;

public class ContrastCheckerActivity extends AppCompatActivity {

    private View foregroundColorView;
    private EditText foregroundColorHexInput;
    private LinearLayout foregroundColorContainer;
    private View backgroundColorView;
    private EditText backgroundColorHexInput;
    private LinearLayout backgroundColorContainer;
    private MaterialCardView previewCard;
    private TextView normalTextPreview;
    private TextView largeTextPreview;
    private TextView contrastRatioText;
    private TextView normalTextCompliance;
    private TextView largeTextCompliance;

    private int foregroundColor = Color.BLACK;
    private int backgroundColor = Color.WHITE;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_contrast_checker);

        foregroundColorView = findViewById(R.id.foreground_color_view);
        foregroundColorHexInput = findViewById(R.id.foreground_color_hex_input);
        foregroundColorContainer = findViewById(R.id.foreground_color_container);
        backgroundColorView = findViewById(R.id.background_color_view);
        backgroundColorHexInput = findViewById(R.id.background_color_hex_input);
        backgroundColorContainer = findViewById(R.id.background_color_container);
        previewCard = findViewById(R.id.preview_card);
        normalTextPreview = findViewById(R.id.normal_text_preview);
        largeTextPreview = findViewById(R.id.large_text_preview);
        contrastRatioText = findViewById(R.id.contrast_ratio_text);
        normalTextCompliance = findViewById(R.id.normal_text_compliance);
        largeTextCompliance = findViewById(R.id.large_text_compliance);

        updateContrastCheck();

        foregroundColorContainer.setOnClickListener(v -> showColorPicker(true));
        backgroundColorContainer.setOnClickListener(v -> showColorPicker(false));

        foregroundColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                String hexCode = v.getText().toString();
                try {
                    int color = Color.parseColor(hexCode);
                    foregroundColor = color;
                    updateContrastCheck();
                } catch (IllegalArgumentException e) {
                    Toast.makeText(ContrastCheckerActivity.this, "Invalid HEX code", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return false;
        });

        backgroundColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                String hexCode = v.getText().toString();
                try {
                    int color = Color.parseColor(hexCode);
                    backgroundColor = color;
                    updateContrastCheck();
                } catch (IllegalArgumentException e) {
                    Toast.makeText(ContrastCheckerActivity.this, "Invalid HEX code", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return false;
        });
    }

    private void showColorPicker(boolean isForeground) {
        int initialColor = isForeground ? foregroundColor : backgroundColor;

        ColorPickerDialogBuilder
                .with(this)
                .setTitle("Choose color")
                .initialColor(initialColor)
                .wheelType(ColorPickerView.WHEEL_TYPE.FLOWER)
                .density(12)
                .setPositiveButton("ok", (dialog, selectedColor, allColors) -> {
                    if (isForeground) {
                        foregroundColor = selectedColor;
                    } else {
                        backgroundColor = selectedColor;
                    }
                    updateContrastCheck();
                })
                .setNegativeButton("cancel", (dialog, which) -> {
                })
                .build()
                .show();
    }

    private void updateContrastCheck() {
        foregroundColorView.getBackground().setTint(foregroundColor);
        foregroundColorHexInput.setText(String.format("#%06X", (0xFFFFFF & foregroundColor)));

        backgroundColorView.getBackground().setTint(backgroundColor);
        backgroundColorHexInput.setText(String.format("#%06X", (0xFFFFFF & backgroundColor)));

        previewCard.setCardBackgroundColor(backgroundColor);
        normalTextPreview.setTextColor(foregroundColor);
        largeTextPreview.setTextColor(foregroundColor);

        double contrast = ColorUtils.calculateContrast(foregroundColor, backgroundColor);
        contrastRatioText.setText(new DecimalFormat("#.0").format(contrast) + ":1");

        updateCompliance(normalTextCompliance, contrast, 4.5, 3.0);
        updateCompliance(largeTextCompliance, contrast, 3.0, 2.0);
    }

    private void updateCompliance(TextView complianceTextView, double contrast, double aaThreshold, double aThreshold) {
        if (contrast >= aaThreshold) {
            complianceTextView.setText("AAA");
            complianceTextView.setTextColor(Color.parseColor("#16A34A"));
        } else if (contrast >= aThreshold) {
            complianceTextView.setText("AA");
            complianceTextView.setTextColor(Color.parseColor("#16A34A"));
        } else {
            complianceTextView.setText("Fail");
            complianceTextView.setTextColor(Color.parseColor("#DC2626"));
        }
    }
}
