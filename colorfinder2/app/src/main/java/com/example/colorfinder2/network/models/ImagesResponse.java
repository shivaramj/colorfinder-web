package com.example.colorfinder2.network.models;

import java.util.List;

public class ImagesResponse {
    public boolean success;
    public List<ImageItem> images;

    public static class ImageItem {
        public int id;
        public String filename;
        public String path;
        public double score;
        public String name;
        public String date;
        public int user_id;
        public String url;
    }
}
