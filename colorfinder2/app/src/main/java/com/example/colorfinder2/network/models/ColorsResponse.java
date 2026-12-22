package com.example.colorfinder2.network.models;

import java.util.List;

public class ColorsResponse {
    public boolean success;
    public List<ColorItem> colors;

    public static class ColorItem {
        public int id;
        public String hex;
        public String time;
    }
}
