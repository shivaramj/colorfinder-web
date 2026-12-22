package com.example.colorfinder2;

import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import com.flask.colorpicker.ColorPickerView;
import com.flask.colorpicker.builder.ColorPickerDialogBuilder;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

public class ColorBlindnessActivity extends AppCompatActivity {

    private LinearLayout testColorsContainer;
    private LinearLayout normalVisionContainer;
    private LinearLayout protanopiaContainer;
    private LinearLayout deuteranopiaContainer;
    private LinearLayout tritanopiaContainer;
    private TextView randomizeButton;

    private List<Integer> testColors = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_color_blindness);

        testColorsContainer = findViewById(R.id.test_colors_container);
        normalVisionContainer = findViewById(R.id.normal_vision_container);
        protanopiaContainer = findViewById(R.id.protanopia_container);
        deuteranopiaContainer = findViewById(R.id.deuteranopia_container);
        tritanopiaContainer = findViewById(R.id.tritanopia_container);
        randomizeButton = findViewById(R.id.randomize_button);

        randomizeButton.setOnClickListener(v -> {
            generateRandomColors();
            updateColorDisplays();
        });

        generateInitialColors();
        updateColorDisplays();
    }

    private void generateInitialColors() {
        testColors.add(Color.parseColor("#1AF7B2"));
        testColors.add(Color.parseColor("#1F00C7"));
        testColors.add(Color.parseColor("#FF69B4"));
        testColors.add(Color.parseColor("#74C4B5"));
        testColors.add(Color.parseColor("#0033FF"));
    }

    private void generateRandomColors() {
        testColors.clear();
        Random random = new Random();
        for (int i = 0; i < 5; i++) {
            testColors.add(Color.rgb(random.nextInt(256), random.nextInt(256), random.nextInt(256)));
        }
    }

    private void updateColorDisplays() {
        displayColors(testColorsContainer, testColors, false, null);
        displayColors(normalVisionContainer, testColors, false, null);
        displayColors(protanopiaContainer, testColors, true, ColorBlindnessSimulator.Type.PROTANOPIA);
        displayColors(deuteranopiaContainer, testColors, true, ColorBlindnessSimulator.Type.DEUTERANOPIA);
        displayColors(tritanopiaContainer, testColors, true, ColorBlindnessSimulator.Type.TRITANOPIA);
    }

    private void displayColors(LinearLayout container, List<Integer> colors, boolean simulate, ColorBlindnessSimulator.Type type) {
        container.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(this);

        for (int i = 0; i < colors.size(); i++) {
            int color = colors.get(i);
            View colorView = inflater.inflate(R.layout.color_swatch, container, false);
            View swatch = colorView.findViewById(R.id.swatch);

            int displayColor = simulate && type != null ? ColorBlindnessSimulator.simulate(color, type) : color;
            swatch.setBackgroundColor(displayColor);

            final int index = i;
            colorView.setOnClickListener(v -> showColorPicker(index));

            container.addView(colorView);
        }
    }

    private void showColorPicker(int colorIndex) {
        ColorPickerDialogBuilder
                .with(this)
                .setTitle("Choose color")
                .initialColor(testColors.get(colorIndex))
                .wheelType(ColorPickerView.WHEEL_TYPE.FLOWER)
                .density(12)
                .setPositiveButton("ok", (dialog, selectedColor, allColors) -> {
                    testColors.set(colorIndex, selectedColor);
                    updateColorDisplays();
                })
                .setNegativeButton("cancel", (dialog, which) -> {})
                .build()
                .show();
    }
}
