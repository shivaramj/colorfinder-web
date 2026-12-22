package com.example.colorfinder2;

import android.graphics.Color;

public class ColorBlindnessSimulator {

    public enum Type {
        PROTANOPIA,
        DEUTERANOPIA,
        TRITANOPIA
    }

    public static int simulate(int color, Type type) {
        float r = Color.red(color) / 255.0f;
        float g = Color.green(color) / 255.0f;
        float b = Color.blue(color) / 255.0f;

        float[] result = new float[3];

        switch (type) {
            case PROTANOPIA:
                result[0] = 0.567f * r + 0.433f * g + 0.0f * b;
                result[1] = 0.558f * r + 0.442f * g + 0.0f * b;
                result[2] = 0.0f * r + 0.242f * g + 0.758f * b;
                break;
            case DEUTERANOPIA:
                result[0] = 0.625f * r + 0.375f * g + 0.0f * b;
                result[1] = 0.7f * r + 0.3f * g + 0.0f * b;
                result[2] = 0.0f * r + 0.3f * g + 0.7f * b;
                break;
            case TRITANOPIA:
                result[0] = 0.95f * r + 0.05f * g + 0.0f * b;
                result[1] = 0.0f * r + 0.433f * g + 0.567f * b;
                result[2] = 0.0f * r + 0.475f * g + 0.525f * b;
                break;
        }

        return Color.rgb((int) (result[0] * 255), (int) (result[1] * 255), (int) (result[2] * 255));
    }
}
