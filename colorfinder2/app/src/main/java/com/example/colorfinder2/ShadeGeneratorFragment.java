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
import com.google.android.material.card.MaterialCardView;

public class ShadeGeneratorFragment extends Fragment {

    private View baseColorView;
    private EditText baseColorHexInput;
    private GridLayout shadesContainer;
    private int currentColor = Color.parseColor("#3B82F6");

    public static ShadeGeneratorFragment newInstance(int color) {
        ShadeGeneratorFragment fragment = new ShadeGeneratorFragment();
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
        View view = inflater.inflate(R.layout.fragment_shade_generator, container, false);

        baseColorView = view.findViewById(R.id.base_color_view);
        baseColorHexInput = view.findViewById(R.id.base_color_hex_input);
        shadesContainer = view.findViewById(R.id.shades_container);

        updateColors(currentColor);

        if (baseColorView != null) {
            baseColorView.setOnClickListener(v -> {
                ColorPickerDialogBuilder
                        .with(getContext())
                        .setTitle("Choose color")
                        .initialColor(currentColor)
                        .wheelType(ColorPickerView.WHEEL_TYPE.FLOWER)
                        .density(12)
                        .setOnColorSelectedListener(selectedColor -> {})
                        .setPositiveButton("ok", (dialog, selectedColor, allColors) -> updateColors(selectedColor))
                        .setNegativeButton("cancel", (dialog, which) -> {})
                        .build()
                        .show();
            });
        }

        if (baseColorHexInput != null) {
            baseColorHexInput.setOnEditorActionListener((v, actionId, event) -> {
                if (actionId == EditorInfo.IME_ACTION_DONE) {
                    String hexCode = v.getText().toString();
                    try {
                        int color = Color.parseColor(hexCode);
                        updateColors(color);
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

    private void updateColors(int color) {
        currentColor = color;
        String hexColor = String.format("#%06X", (0xFFFFFF & color));

        if (baseColorView != null && baseColorView.getBackground() != null) {
            baseColorView.getBackground().mutate().setTint(color);
        }
        if (baseColorHexInput != null) {
            baseColorHexInput.setText(hexColor);
        }

        if (shadesContainer == null) return;
        shadesContainer.removeAllViews();
        LayoutInflater inflater = LayoutInflater.from(getContext());

        int[] factors = {90, 70, 50, 30, 10};
        String[] labels = {"TINT", "TINT", "BASE", "SHADE", "SHADE"};

        for (int i = 0; i < factors.length; i++) {
            int factor = factors[i];
            int finalColor;
            
            if (factor > 50) {
                finalColor = ColorUtils.blendARGB(color, Color.WHITE, (factor - 50) / 50f);
            } else if (factor < 50) {
                finalColor = ColorUtils.blendARGB(color, Color.BLACK, (50 - factor) / 50f);
            } else {
                finalColor = color;
            }

            String shadeHex = String.format("#%06X", (0xFFFFFF & finalColor)).toLowerCase();
            String percentageText = factor + "% " + labels[i];

            View itemView = inflater.inflate(R.layout.list_item_shade, shadesContainer, false);
            
            GridLayout.LayoutParams params = new GridLayout.LayoutParams();
            params.width = 0;
            params.height = (int) (180 * getResources().getDisplayMetrics().density);
            params.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f);
            params.setMargins(16, 16, 16, 16);
            itemView.setLayoutParams(params);

            MaterialCardView shadeCard = (MaterialCardView) itemView;
            TextView hexView = itemView.findViewById(R.id.shade_hex);
            TextView percentView = itemView.findViewById(R.id.shade_percentage);
            View checkIcon = itemView.findViewById(R.id.base_check_icon);

            shadeCard.setCardBackgroundColor(finalColor);
            if (hexView != null) hexView.setText(shadeHex);
            if (percentView != null) percentView.setText(percentageText);
            
            if (factor == 50 && checkIcon != null) {
                checkIcon.setVisibility(View.VISIBLE);
            }

            itemView.setOnClickListener(v -> copyToClipboard(shadeHex));
            shadesContainer.addView(itemView);
        }

        addRandomizeCard(inflater);
    }

    private void addRandomizeCard(LayoutInflater inflater) {
        View randomizeView = inflater.inflate(R.layout.list_item_shade, shadesContainer, false);
        GridLayout.LayoutParams params = new GridLayout.LayoutParams();
        params.width = 0;
        params.height = (int) (180 * getResources().getDisplayMetrics().density);
        params.columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f);
        params.setMargins(16, 16, 16, 16);
        randomizeView.setLayoutParams(params);

        MaterialCardView card = (MaterialCardView) randomizeView;
        card.setCardBackgroundColor(Color.parseColor("#1A1A1A"));
        
        TextView hexView = randomizeView.findViewById(R.id.shade_hex);
        TextView percentView = randomizeView.findViewById(R.id.shade_percentage);
        
        if (hexView != null) hexView.setVisibility(View.GONE);
        if (percentView != null) {
            percentView.setText("RANDOMIZE");
            percentView.setAlpha(0.4f);
        }
        
        randomizeView.setOnClickListener(v -> {
            int randomColor = Color.rgb((int)(Math.random()*256), (int)(Math.random()*256), (int)(Math.random()*256));
            updateColors(randomColor);
        });
        
        shadesContainer.addView(randomizeView);
    }

    private void copyToClipboard(String text) {
        ClipboardManager clipboard = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("ColorHex", text);
        clipboard.setPrimaryClip(clip);
        Toast.makeText(getContext(), text + " copied to clipboard", Toast.LENGTH_SHORT).show();
    }
}
