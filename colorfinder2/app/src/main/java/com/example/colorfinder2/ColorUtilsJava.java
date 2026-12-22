package com.example.colorfinder2;

public class ColorUtilsJava {
    public static String toHex(int colorInt) {
        return String.format("#%06X", 0xFFFFFF & colorInt);
    }
}
