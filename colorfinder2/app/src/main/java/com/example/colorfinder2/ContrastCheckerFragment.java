package com.example.colorfinder2;

import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.GridLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.graphics.ColorUtils;
import androidx.fragment.app.Fragment;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;
import com.google.android.material.card.MaterialCardView;

import java.text.DecimalFormat;

public class ContrastCheckerFragment extends Fragment {

    private View foregroundColorView;
    private EditText foregroundColorHexInput;
    private View backgroundColorView;
    private EditText backgroundColorHexInput;
    private MaterialCardView previewCard;
    private TextView normalTextPreview;
    private TextView largeTextPreview;
    private TextView contrastRatioText;
    private TextView normalTextCompliance;
    private TextView largeTextCompliance;

    private int foregroundColor = Color.BLACK;
    private int backgroundColor = Color.WHITE;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_contrast_checker, container, false);

        foregroundColorView = view.findViewById(R.id.foreground_color_view);
        foregroundColorHexInput = view.findViewById(R.id.foreground_color_hex_input);
        backgroundColorView = view.findViewById(R.id.background_color_view);
        backgroundColorHexInput = view.findViewById(R.id.background_color_hex_input);
        
        previewCard = view.findViewById(R.id.preview_card);
        normalTextPreview = view.findViewById(R.id.normal_text_preview);
        largeTextPreview = view.findViewById(R.id.large_text_preview);
        contrastRatioText = view.findViewById(R.id.contrast_ratio_text);
        normalTextCompliance = view.findViewById(R.id.normal_text_compliance);
        largeTextCompliance = view.findViewById(R.id.large_text_compliance);

        updateContrastCheck();

        View fgCard = view.findViewById(R.id.foreground_color_card);
        if (fgCard != null) fgCard.setOnClickListener(v -> showColorPicker(true));
        
        View bgCard = view.findViewById(R.id.background_color_card);
        if (bgCard != null) bgCard.setOnClickListener(v -> showColorPicker(false));

        if (foregroundColorHexInput != null) {
            foregroundColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
                if (actionId == EditorInfo.IME_ACTION_DONE) {
                    String hexCode = v.getText().toString();
                    try {
                        int color = Color.parseColor(hexCode);
                        foregroundColor = color;
                        updateContrastCheck();
                    } catch (IllegalArgumentException e) {
                        Toast.makeText(getContext(), "Invalid HEX code", Toast.LENGTH_SHORT).show();
                    }
                    return true;
                }
                return false;
            });
        }

        if (backgroundColorHexInput != null) {
            backgroundColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
                if (actionId == EditorInfo.IME_ACTION_DONE) {
                    String hexCode = v.getText().toString();
                    try {
                        int color = Color.parseColor(hexCode);
                        backgroundColor = color;
                        updateContrastCheck();
                    } catch (IllegalArgumentException e) {
                        Toast.makeText(getContext(), "Invalid HEX code", Toast.LENGTH_SHORT).show();
                    }
                    return true;
                }
                return false;
            });
        }

        return view;
    }

    private void showColorPicker(boolean isForeground) {
        int initialColor = isForeground ? foregroundColor : backgroundColor;

        ColorPickerDialogBuilder
                .with(getContext())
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
                .setNegativeButton("cancel", (dialog, which) -> {})
                .build()
                .show();
    }

    private void updateContrastCheck() {
        // Use mutate() to prevent sharing tint state with other fragments
        if (foregroundColorView != null && foregroundColorView.getBackground() != null) {
            foregroundColorView.getBackground().mutate().setTint(foregroundColor);
        }
        if (foregroundColorHexInput != null) {
            foregroundColorHexInput.setText(String.format("#%06X", (0xFFFFFF & foregroundColor)));
        }

        if (backgroundColorView != null && backgroundColorView.getBackground() != null) {
            backgroundColorView.getBackground().mutate().setTint(backgroundColor);
        }
        if (backgroundColorHexInput != null) {
            backgroundColorHexInput.setText(String.format("#%06X", (0xFFFFFF & backgroundColor)));
        }

        if (normalTextPreview != null) normalTextPreview.setTextColor(foregroundColor);
        if (largeTextPreview != null) largeTextPreview.setTextColor(foregroundColor);

        double contrast = ColorUtils.calculateContrast(foregroundColor, backgroundColor);
        if (contrastRatioText != null) {
            contrastRatioText.setText(new DecimalFormat("#.0").format(contrast));
        }

        updateCompliance(normalTextCompliance, contrast, 4.5, 3.0, "Normal");
        updateCompliance(largeTextCompliance, contrast, 3.0, 2.0, "Large");
    }

    private void updateCompliance(TextView view, double contrast, double aaa, double aa, String suffix) {
        if (view == null) return;
        String level = "Fail";
        if (contrast >= aaa) level = "AAA";
        else if (contrast >= aa) level = "AA";
        
        view.setText(level + " " + suffix);
    }
}
