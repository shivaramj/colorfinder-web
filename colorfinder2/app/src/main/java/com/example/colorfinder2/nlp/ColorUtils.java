package com.example.colorfinder2.nlp;

/**
 * Small color utilities: hex <-> RGB/HSL and adjustments for lightness and hue.
 * Deterministic math suitable for offline mobile processing.
 */
public class ColorUtils {

    public static int[] hexToRgb(String hex) {
        if (hex == null) return new int[]{0,0,0};
        String h = hex.replace("#", "");
        if (h.length() == 3) {
            h = "" + h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
        }
        int r = Integer.parseInt(h.substring(0,2), 16);
        int g = Integer.parseInt(h.substring(2,4), 16);
        int b = Integer.parseInt(h.substring(4,6), 16);
        return new int[]{r,g,b};
    }

    public static String rgbToHex(int r, int g, int b) {
        return String.format("#%02X%02X%02X", clamp(r), clamp(g), clamp(b));
    }

    private static int clamp(int v) { return Math.max(0, Math.min(255, v)); }

    // Convert RGB [0..255] to HSL [h:0..360, s:0..1, l:0..1]
    public static float[] rgbToHsl(int r, int g, int b) {
        float rf = r/255f, gf = g/255f, bf = b/255f;
        float max = Math.max(rf, Math.max(gf, bf));
        float min = Math.min(rf, Math.min(gf, bf));
        float h=0, s, l=(max+min)/2f;
        if (max==min) { h=0; s=0; }
        else {
            float d = max-min;
            s = l>0.5f ? d/(2f-max-min) : d/(max+min);
            if (max==rf) h = (gf-bf)/d + (gf<bf ? 6f:0f);
            else if (max==gf) h = (bf-rf)/d + 2f;
            else h = (rf-gf)/d + 4f;
            h *= 60f;
        }
        return new float[]{h, s, l};
    }

    // Convert HSL to RGB
    public static int[] hslToRgb(float h, float s, float l) {
        float r, g, b;
        if (s==0) { r=g=b=l; }
        else {
            float q = l < 0.5f ? l * (1 + s) : l + s - l * s;
            float p = 2 * l - q;
            float hk = h / 360f;
            float[] t = new float[]{hk + 1f/3f, hk, hk - 1f/3f};
            float[] rgb = new float[3];
            for (int i=0;i<3;i++) {
                float tc = t[i];
                if (tc < 0) tc += 1f;
                if (tc > 1) tc -= 1f;
                if (tc < 1f/6f) rgb[i] = p + (q - p) * 6f * tc;
                else if (tc < 1f/2f) rgb[i] = q;
                else if (tc < 2f/3f) rgb[i] = p + (q - p) * (2f/3f - tc) * 6f;
                else rgb[i] = p;
            }
            r = rgb[0]; g = rgb[1]; b = rgb[2];
        }
        return new int[]{ Math.round(r*255), Math.round(g*255), Math.round(b*255) };
    }

    public static String adjustLightness(String hex, float delta) {
        int[] rgb = hexToRgb(hex);
        float[] hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
        hsl[2] = clamp01(hsl[2] + delta);
        int[] nrgb = hslToRgb(hsl[0], hsl[1], hsl[2]);
        return rgbToHex(nrgb[0], nrgb[1], nrgb[2]);
    }

    public static String shiftHue(String hex, float degrees) {
        int[] rgb = hexToRgb(hex);
        float[] hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
        hsl[0] = (hsl[0] + degrees) % 360f;
        if (hsl[0] < 0) hsl[0] += 360f;
        int[] nrgb = hslToRgb(hsl[0], hsl[1], hsl[2]);
        return rgbToHex(nrgb[0], nrgb[1], nrgb[2]);
    }

    private static float clamp01(float v) { return Math.max(0f, Math.min(1f, v)); }

}
