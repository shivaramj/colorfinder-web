package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.graphics.ColorUtils;
import androidx.fragment.app.Fragment;

import com.google.android.material.card.MaterialCardView;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class ColorDetailsFragment extends Fragment {

    private static final String ARG_COLOR = "color";

    private int color;
    private ColorNamer colorNamer;

    public static ColorDetailsFragment newInstance(int color) {
        ColorDetailsFragment fragment = new ColorDetailsFragment();
        Bundle args = new Bundle();
        args.putInt(ARG_COLOR, color);
        fragment.setArguments(args);
        return fragment;
    }

    @Override
    public void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (getArguments() != null) {
            color = getArguments().getInt(ARG_COLOR);
        }
        colorNamer = new ColorNamer();
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_color_details, container, false);

        View backButton = view.findViewById(R.id.back_button);
        if (backButton != null) {
            backButton.setOnClickListener(v -> getParentFragmentManager().popBackStack());
        }

        TextView colorNameTitle = view.findViewById(R.id.color_name_title);
        if (colorNameTitle != null) {
            colorNameTitle.setText(colorNamer.getColorName(color));
        }

        View colorView = view.findViewById(R.id.color_preview_background);
        if (colorView != null && colorView.getBackground() != null) {
            colorView.getBackground().mutate().setTint(color);
        }

        View copyButton = view.findViewById(R.id.copy_button);
        if (copyButton != null) {
            copyButton.setOnClickListener(v -> copyToClipboard(String.format("#%06X", (0xFFFFFF & color))));
        }

        View saveButton = view.findViewById(R.id.save_button);
        if (saveButton != null) {
            saveButton.setOnClickListener(v -> saveColor(color));
        }

        // Navigation to other fragments
        View paletteButton = view.findViewById(R.id.tints_shades_card);
        if (paletteButton != null) {
            paletteButton.setOnClickListener(v -> navigateTo(ShadeGeneratorFragment.newInstance(color)));
        }

        View blindnessButton = view.findViewById(R.id.color_blindness_card);
        if (blindnessButton != null) {
            blindnessButton.setOnClickListener(v -> navigateTo(ColorBlindnessFragment.newInstance(color)));
        }

        View harmonyButton = view.findViewById(R.id.harmonies_card);
        if (harmonyButton != null) {
            harmonyButton.setOnClickListener(v -> navigateTo(ColorHarmonyFragment.newInstance(color)));
        }

        // Functional containers maintained for logic compatibility
        LinearLayout codesContainer = view.findViewById(R.id.codes_container);
        if (codesContainer != null) {
            addFormat(codesContainer, "HEX", String.format("#%06X", (0xFFFFFF & color)));
            addFormat(codesContainer, "RGB", toRgbString(color));
            addFormat(codesContainer, "HSL", toHslString(color));
            addFormat(codesContainer, "CMYK", toCmykString(color));
        }

        return view;
    }

    private void navigateTo(Fragment fragment) {
        getParentFragmentManager().beginTransaction()
                .replace(R.id.fragment_container, fragment)
                .addToBackStack(null)
                .commit();
    }

    private void saveColor(int colorToSave) {
        SharedPreferences sharedPreferences = requireActivity().getSharedPreferences("RecentColors", Context.MODE_PRIVATE);
        Set<String> recentColors = sharedPreferences.getStringSet("colors", new HashSet<>());
        recentColors.add(String.valueOf(colorToSave));
        sharedPreferences.edit().putStringSet("colors", recentColors).apply();
        Toast.makeText(getContext(), "Color saved!", Toast.LENGTH_SHORT).show();
    }

    private void addFormat(LinearLayout container, String name, String value) {
        LayoutInflater inflater = LayoutInflater.from(getContext());
        View itemView = inflater.inflate(R.layout.list_item_color_format, container, false);

        TextView formatName = itemView.findViewById(R.id.format_name);
        TextView formatValue = itemView.findViewById(R.id.format_value);

        if (formatName != null) formatName.setText(name);
        if (formatValue != null) formatValue.setText(value);

        itemView.setOnClickListener(v -> copyToClipboard(value));
        container.addView(itemView);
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
        if (k == 1.0f) return "CMYK(0%, 0%, 0%, 100%)";
        float c = (1.0f - r - k) / (1.0f - k);
        float m = (1.0f - g - k) / (1.0f - k);
        float y = (1.0f - b - k) / (1.0f - k);

        return "CMYK(" + (int) (c * 100) + "%, " + (int) (m * 100) + "%, " + (int) (y * 100) + "%, " + (int) (k * 100) + "%)";
    }

    private void copyToClipboard(String text) {
        if (getContext() == null) return;
        ClipboardManager clipboard = (ClipboardManager) requireContext().getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("Color", text);
        clipboard.setPrimaryClip(clip);
        Toast.makeText(getContext(), text + " copied to clipboard", Toast.LENGTH_SHORT).show();
    }
}
