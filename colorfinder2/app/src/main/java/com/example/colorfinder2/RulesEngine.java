package com.example.colorfinder2;

import android.graphics.Color;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public class RulesEngine {

    // Map coarse category and dominant colors to suggested UI palette (primary, secondary, background)
    public List<Integer> suggestPalette(String category, List<Integer> dominantColors) {
        List<Integer> base;
        if ("nature".equals(category)) {
            base = Arrays.asList(Color.parseColor("#2E7D32"), Color.parseColor("#A5D6A7"), Color.parseColor("#E8F5E9"));
        } else if ("food".equals(category)) {
            base = Arrays.asList(Color.parseColor("#D84315"), Color.parseColor("#FFAB91"), Color.parseColor("#FFF3E0"));
        } else if ("technology".equals(category)) {
            base = Arrays.asList(Color.parseColor("#1565C0"), Color.parseColor("#90CAF9"), Color.parseColor("#ECEFF1"));
        } else if ("urban".equals(category)) {
            base = Arrays.asList(Color.parseColor("#455A64"), Color.parseColor("#B0BEC5"), Color.parseColor("#F5F5F5"));
        } else if ("people".equals(category)) {
            base = Arrays.asList(Color.parseColor("#6A1B9A"), Color.parseColor("#CE93D8"), Color.parseColor("#F3E5F5"));
        } else {
            base = Arrays.asList(Color.parseColor("#607D8B"), Color.parseColor("#B0BEC5"), Color.parseColor("#FFFFFF"));
        }

        int primary = (dominantColors != null && dominantColors.size() > 0) ? dominantColors.get(0) : base.get(0);
        float pFactor = isDark(primary) ? 1.2f : 0.9f;
        int adjustedPrimary = adjustBrightness(primary, pFactor);

        int secondary = (dominantColors != null && dominantColors.size() > 1) ? dominantColors.get(1) : base.get(1);
        float sFactor = isDark(secondary) ? 1.1f : 0.95f;
        int adjustedSecondary = adjustBrightness(secondary, sFactor);

        int background = (base.size() > 2) ? base.get(2) : Color.WHITE;

        List<Integer> out = new ArrayList<>();
        out.add(adjustedPrimary);
        out.add(adjustedSecondary);
        out.add(background);
        return out;
    }

    public String explain(String category, List<Integer> dominant, List<Integer> suggested) {
        List<String> domHex = new ArrayList<>();
        if (dominant != null) {
            for (Integer c : dominant) domHex.add(ColorUtilsJava.toHex(c));
        }
        List<String> sugHex = new ArrayList<>();
        if (suggested != null) {
            for (Integer c : suggested) sugHex.add(ColorUtilsJava.toHex(c));
        }
        String dom = String.join(", ", domHex);
        String sug = String.join(", ", sugHex);
        return "Detected category '" + category + "'. Dominant colors: " + dom + ". Suggested UI palette: " + sug + ". Rules: base palette for '" + category + "' adjusted by dominant color brightness for contrast and cohesion.";
    }

    private boolean isDark(int colorInt) {
        int r = Color.red(colorInt);
        int g = Color.green(colorInt);
        int b = Color.blue(colorInt);
        double luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0;
        return luminance < 0.5;
    }

    private int adjustBrightness(int colorInt, float factor) {
        int a = Color.alpha(colorInt);
        int r = Math.min(255, Math.max(0, (int) (Color.red(colorInt) * factor)));
        int g = Math.min(255, Math.max(0, (int) (Color.green(colorInt) * factor)));
        int b = Math.min(255, Math.max(0, (int) (Color.blue(colorInt) * factor)));
        return Color.argb(a, r, g, b);
    }
}
