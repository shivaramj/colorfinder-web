package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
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
import androidx.fragment.app.Fragment;

import java.util.ArrayList;
import java.util.List;

public class PaletteTemplatesFragment extends Fragment {

    private LinearLayout templatesContainer;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_palette_templates, container, false);

        templatesContainer = view.findViewById(R.id.templates_container);

        List<PaletteTemplate> templates = createPaletteTemplates();
        displayTemplates(templates);

        return view;
    }

    private List<PaletteTemplate> createPaletteTemplates() {
        List<PaletteTemplate> templates = new ArrayList<>();
        templates.add(new PaletteTemplate("Ocean Breeze", "Cool", new int[]{
                Color.parseColor("#03254c"),
                Color.parseColor("#1167b1"),
                Color.parseColor("#187bcd"),
                Color.parseColor("#2a9df4"),
                Color.parseColor("#d0eFFF")
        }));
        templates.add(new PaletteTemplate("Sunset Glow", "Warm", new int[]{
                Color.parseColor("#3d0000"),
                Color.parseColor("#6e0000"),
                Color.parseColor("#a00000"),
                Color.parseColor("#d10000"),
                Color.parseColor("#ff4500")
        }));
        templates.add(new PaletteTemplate("Forest Haven", "Nature", new int[]{
                Color.parseColor("#013220"),
                Color.parseColor("#014421"),
                Color.parseColor("#015521"),
                Color.parseColor("#016621"),
                Color.parseColor("#357a38")
        }));
        templates.add(new PaletteTemplate("Modern Mono", "Neutral", new int[]{
                Color.parseColor("#212121"),
                Color.parseColor("#424242"),
                Color.parseColor("#616161"),
                Color.parseColor("#9e9e9e"),
                Color.parseColor("#bdbdbd")
        }));
        templates.add(new PaletteTemplate("Purple Dream", "Vibrant", new int[]{
                Color.parseColor("#3d1e6d"),
                Color.parseColor("#5e35b1"),
                Color.parseColor("#7e57c2"),
                Color.parseColor("#9575cd"),
                Color.parseColor("#b39ddb")
        }));
        return templates;
    }

    private void displayTemplates(List<PaletteTemplate> templates) {
        LayoutInflater inflater = LayoutInflater.from(getContext());
        for (PaletteTemplate template : templates) {
            View itemView = inflater.inflate(R.layout.list_item_palette_template, templatesContainer, false);

            TextView paletteName = itemView.findViewById(R.id.palette_name);
            TextView paletteCategory = itemView.findViewById(R.id.palette_category);
            ImageView copyIcon = itemView.findViewById(R.id.copy_icon);
            ImageView downloadIcon = itemView.findViewById(R.id.download_icon);
            LinearLayout paletteColorsContainer = itemView.findViewById(R.id.palette_colors_container);

            paletteName.setText(template.name);
            paletteCategory.setText(template.category);

            copyIcon.setOnClickListener(v -> copyPaletteToClipboard(template));
            downloadIcon.setOnClickListener(v -> Toast.makeText(getContext(), "Download clicked for " + template.name, Toast.LENGTH_SHORT).show());

            for (int color : template.colors) {
                View colorView = new View(getContext());
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, 1);
                colorView.setLayoutParams(params);
                colorView.setBackgroundColor(color);
                paletteColorsContainer.addView(colorView);
            }

            templatesContainer.addView(itemView);
        }
    }

    private void copyPaletteToClipboard(PaletteTemplate template) {
        StringBuilder hexCodes = new StringBuilder();
        for (int color : template.colors) {
            hexCodes.append(String.format("#%06X", (0xFFFFFF & color))).append("\n");
        }

        ClipboardManager clipboard = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        ClipData clip = ClipData.newPlainText("Palette", hexCodes.toString());
        clipboard.setPrimaryClip(clip);
        Toast.makeText(getContext(), template.name + " palette copied to clipboard", Toast.LENGTH_SHORT).show();
    }
}
