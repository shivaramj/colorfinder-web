package com.example.colorfinder2;

import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;

import java.util.Random;

public class ColorBlindnessFragment extends Fragment {

    private View testColorView;
    private TextView testColorName;
    private TextView testColorHex;
    private View randomizeButton;

    private View normalVisionView;
    private View protanopiaView;
    private View deuteranopiaView;
    private View tritanopiaView;

    private int currentColor = Color.parseColor("#33FFC4");

    public static ColorBlindnessFragment newInstance(int color) {
        ColorBlindnessFragment fragment = new ColorBlindnessFragment();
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
        View view = inflater.inflate(R.layout.fragment_color_blindness, container, false);

        testColorView = view.findViewById(R.id.test_color_view);
        testColorName = view.findViewById(R.id.test_color_name);
        testColorHex = view.findViewById(R.id.test_color_hex);
        randomizeButton = view.findViewById(R.id.randomize_button_card);

        normalVisionView = view.findViewById(R.id.normal_vision_view);
        protanopiaView = view.findViewById(R.id.protanopia_view);
        deuteranopiaView = view.findViewById(R.id.deuteranopia_view);
        tritanopiaView = view.findViewById(R.id.tritanopia_view);

        updateSimulator(currentColor);

        if (randomizeButton != null) {
            randomizeButton.setOnClickListener(v -> {
                Random random = new Random();
                int color = Color.rgb(random.nextInt(256), random.nextInt(256), random.nextInt(256));
                updateSimulator(color);
            });
        }

        // Enable editing by clicking on the main test color card
        View testCard = view.findViewById(R.id.test_color_card);
        if (testCard != null) {
            testCard.setOnClickListener(v -> showColorPicker());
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
                    updateSimulator(selectedColor);
                })
                .setNegativeButton("cancel", (dialog, which) -> {})
                .build()
                .show();
    }

    private void updateSimulator(int color) {
        currentColor = color;
        String hex = String.format("#%06X", (0xFFFFFF & color));

        if (testColorView != null) {
            testColorView.setBackgroundColor(color);
        }
        if (testColorHex != null) {
            testColorHex.setText(hex);
        }
        
        if (testColorName != null) {
            testColorName.setText(new ColorNamer().getColorName(color));
        }

        if (normalVisionView != null) normalVisionView.setBackgroundColor(color);
        
        if (protanopiaView != null) {
            protanopiaView.setBackgroundColor(ColorBlindnessSimulator.simulate(color, ColorBlindnessSimulator.Type.PROTANOPIA));
        }
        
        if (deuteranopiaView != null) {
            deuteranopiaView.setBackgroundColor(ColorBlindnessSimulator.simulate(color, ColorBlindnessSimulator.Type.DEUTERANOPIA));
        }
        
        if (tritanopiaView != null) {
            tritanopiaView.setBackgroundColor(ColorBlindnessSimulator.simulate(color, ColorBlindnessSimulator.Type.TRITANOPIA));
        }
    }
}
