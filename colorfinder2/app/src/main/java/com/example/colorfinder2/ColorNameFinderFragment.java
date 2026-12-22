package com.example.colorfinder2;

import android.graphics.Color;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;
import com.google.android.material.card.MaterialCardView;

public class ColorNameFinderFragment extends Fragment {

    private View baseColorView;
    private EditText baseColorHexInput;
    private MaterialCardView baseColorCard;
    private MaterialCardView resultCard;
    private TextView colorNameText;

    private int currentColor = Color.parseColor("#3B82F6");
    private ColorNamer colorNamer;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_color_name_finder, container, false);

        baseColorView = view.findViewById(R.id.base_color_view);
        baseColorHexInput = view.findViewById(R.id.base_color_hex_input);
        baseColorCard = view.findViewById(R.id.base_color_card);
        resultCard = view.findViewById(R.id.result_card);
        colorNameText = view.findViewById(R.id.color_name_text);

        colorNamer = new ColorNamer();

        updateColor(currentColor);

        baseColorView.setOnClickListener(v -> showColorPicker());

        baseColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_DONE) {
                String hexCode = v.getText().toString();
                try {
                    int color = Color.parseColor(hexCode);
                    currentColor = color;
                    updateColor(color);
                } catch (IllegalArgumentException e) {
                    Toast.makeText(getContext(), "Invalid HEX code", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
            return false;
        });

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
