package com.example.colorfinder2;

import android.content.Context;
import android.graphics.Color;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ColorLookupManager {
    private List<ColorEntry> colorDatabase;
    private Map<String, ColorEntry> colorMap;
    private Context context;

    public static class ColorEntry {
        public String name;
        public String hex;

        public ColorEntry(String name, String hex) {
            this.name = name;
            this.hex = hex;
        }
    }

    public static class ColorResponse {
        public ColorEntry entry;
        public int matchScore;

        public ColorResponse(ColorEntry entry, int matchScore) {
            this.entry = entry;
            this.matchScore = matchScore;
        }
    }

    public ColorLookupManager(Context context) {
        this.context = context;
        this.colorDatabase = new ArrayList<>();
        this.colorMap = new HashMap<>();
        loadColorDatabase();
    }

    /**
     * Load color database from JSON file in assets
     */
    private void loadColorDatabase() {
        try {
            InputStreamReader reader = new InputStreamReader(
                    context.getAssets().open("color_lookup.json"),
                    StandardCharsets.UTF_8
            );

            Gson gson = new Gson();
            Map<String, List<ColorEntry>> colorData = gson.fromJson(
                    reader,
                    new TypeToken<Map<String, List<ColorEntry>>>(){}.getType()
            );

            if (colorData != null && colorData.containsKey("colors")) {
                colorDatabase = colorData.get("colors");

                // Build HashMap for O(1) exact lookups
                for (ColorEntry entry : colorDatabase) {
                    colorMap.put(entry.name.toLowerCase(), entry);
                }
            }

            reader.close();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    /**
     * Search for color by exact name (case-insensitive)
     * @param colorName Name of the color to search
     * @return ColorEntry if found, null otherwise
     */
    public ColorEntry searchExact(String colorName) {
        if (colorName == null || colorName.trim().isEmpty()) {
            return null;
        }
        return colorMap.get(colorName.trim().toLowerCase());
    }

    /**
     * Search for colors by partial name match (case-insensitive)
     * @param query Partial or full color name
     * @param maxResults Maximum number of results to return
     * @return List of matching ColorEntry objects, sorted by match score
     */
    public List<ColorResponse> searchPartial(String query, int maxResults) {
        if (query == null || query.trim().isEmpty()) {
            return new ArrayList<>();
        }

        String lowerQuery = query.trim().toLowerCase();
        List<ColorResponse> results = new ArrayList<>();

        for (ColorEntry entry : colorDatabase) {
            String lowerName = entry.name.toLowerCase();

            // Calculate match score
            int matchScore = calculateMatchScore(lowerQuery, lowerName);

            if (matchScore > 0) {
                results.add(new ColorResponse(entry, matchScore));
            }
        }

        // Sort by match score (descending)
        results.sort((a, b) -> Integer.compare(b.matchScore, a.matchScore));

        // Return top maxResults
        return results.subList(0, Math.min(maxResults, results.size()));
    }

    /**
     * Calculate match score for fuzzy matching
     * Higher score = better match
     * @param query User input
     * @param target Color name
     * @return Match score
     */
    private int calculateMatchScore(String query, String target) {
        // Exact match
        if (query.equals(target)) {
            return 1000;
        }

        // Starts with query
        if (target.startsWith(query)) {
            return 500 + query.length();
        }

        // Contains query
        if (target.contains(query)) {
            return 300 + query.length();
        }

        // Levenshtein distance for fuzzy matching
        int distance = levenshteinDistance(query, target);
        if (distance <= 3 && query.length() > 2) {
            return Math.max(0, 100 - distance * 20);
        }

        return 0;
    }

    /**
     * Calculate Levenshtein distance between two strings
     * @param s1 First string
     * @param s2 Second string
     * @return Edit distance
     */
    private int levenshteinDistance(String s1, String s2) {
        int[][] dp = new int[s1.length() + 1][s2.length() + 1];

        for (int i = 0; i <= s1.length(); i++) {
            dp[i][0] = i;
        }

        for (int j = 0; j <= s2.length(); j++) {
            dp[0][j] = j;
        }

        for (int i = 1; i <= s1.length(); i++) {
            for (int j = 1; j <= s2.length(); j++) {
                if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = 1 + Math.min(
                            Math.min(dp[i - 1][j], dp[i][j - 1]),
                            dp[i - 1][j - 1]
                    );
                }
            }
        }

        return dp[s1.length()][s2.length()];
    }

    /**
     * Get color int from hex string
     * @param hexColor Hex color string (e.g., "#FF0000")
     * @return Color integer
     */
    public int getColorInt(String hexColor) {
        try {
            return Color.parseColor(hexColor);
        } catch (IllegalArgumentException e) {
            return Color.BLACK;
        }
    }

    /**
     * Get total number of colors in database
     * @return Total count
     */
    public int getTotalColors() {
        return colorDatabase.size();
    }

    /**
     * Get all colors (use sparingly - large dataset)
     * @return List of all ColorEntry objects
     */
    public List<ColorEntry> getAllColors() {
        return new ArrayList<>(colorDatabase);
    }
}
