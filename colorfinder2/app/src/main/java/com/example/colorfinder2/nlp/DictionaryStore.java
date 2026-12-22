package com.example.colorfinder2.nlp;

import android.content.Context;
import android.content.res.AssetManager;
import android.util.Log;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Holds domain dictionaries. Tries to load `assets/color_dictionaries.json` if present,
 * otherwise falls back to a small embedded set. Designed for easy extension.
 */
public class DictionaryStore {

    public final Map<String, List<String>> emotions = new HashMap<>();
    public final Map<String, List<String>> contexts = new HashMap<>();
    public final Map<String, List<String>> colorFamilies = new HashMap<>();
    public final List<ColorEntry> colorDataset = new ArrayList<>();

    public DictionaryStore(Context ctx) {
        boolean loaded = loadFromAssets(ctx);
        if (!loaded) {
            loadFallback();
        }
    }

    private boolean loadFromAssets(Context ctx) {
        try {
            AssetManager am = ctx.getAssets();
            InputStream is = am.open("color_dictionaries.json");
            BufferedReader br = new BufferedReader(new InputStreamReader(is));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
            br.close();
            parseJson(sb.toString());
            return true;
        } catch (IOException e) {
            Log.i("DictionaryStore", "No asset JSON found, using fallback data.");
            return false;
        }
    }

    private void parseJson(String json) {
        try {
            JSONObject root = new JSONObject(json);
            JSONObject emos = root.optJSONObject("emotions");
            if (emos != null) {
                for (String key : jsonKeys(emos)) {
                    JSONArray arr = emos.optJSONArray(key);
                    emotions.put(key, jsonArrayToList(arr));
                }
            }
            JSONObject ctx = root.optJSONObject("contexts");
            if (ctx != null) {
                for (String key : jsonKeys(ctx)) {
                    JSONArray arr = ctx.optJSONArray(key);
                    contexts.put(key, jsonArrayToList(arr));
                }
            }
            JSONObject families = root.optJSONObject("color_families");
            if (families != null) {
                for (String key : jsonKeys(families)) {
                    JSONArray arr = families.optJSONArray(key);
                    colorFamilies.put(key, jsonArrayToList(arr));
                }
            }
            JSONArray colors = root.optJSONArray("colors");
            if (colors != null) {
                for (int i = 0; i < colors.length(); i++) {
                    JSONObject c = colors.getJSONObject(i);
                    ColorEntry ce = new ColorEntry(
                            c.optString("name"),
                            c.optString("hex"),
                            jsonArrayToList(c.optJSONArray("families")),
                            jsonArrayToList(c.optJSONArray("emotions")),
                            jsonArrayToList(c.optJSONArray("contexts"))
                    );
                    colorDataset.add(ce);
                }
            }
        } catch (JSONException e) {
            Log.e("DictionaryStore", "Failed to parse JSON", e);
            loadFallback();
        }
    }

    private List<String> jsonArrayToList(JSONArray arr) {
        List<String> out = new ArrayList<>();
        if (arr == null) return out;
        for (int i = 0; i < arr.length(); i++) {
            out.add(arr.optString(i).toLowerCase(Locale.ROOT));
        }
        return out;
    }

    private Iterable<String> jsonKeys(JSONObject obj) {
        List<String> keys = new ArrayList<>();
        java.util.Iterator<String> it = obj.keys();
        while (it.hasNext()) keys.add(it.next());
        return keys;
    }

    private void loadFallback() {
        emotions.put("calm", Arrays.asList("calm", "relaxed", "serene"));
        emotions.put("energetic", Arrays.asList("energetic", "vibrant", "lively"));
        emotions.put("luxury", Arrays.asList("luxury", "elegant", "opulent"));
        emotions.put("bold", Arrays.asList("bold", "strong", "dramatic"));

        contexts.put("bedroom", Arrays.asList("bedroom", "sleep", "rest"));
        contexts.put("wall", Arrays.asList("wall", "paint", "room"));
        contexts.put("ui", Arrays.asList("ui", "interface", "app"));
        contexts.put("fashion", Arrays.asList("fashion", "clothes", "outfit"));
        contexts.put("branding", Arrays.asList("branding", "logo", "brand"));

        colorFamilies.put("blue", Arrays.asList("blue", "navy", "azure"));
        colorFamilies.put("green", Arrays.asList("green", "teal", "emerald"));
        colorFamilies.put("neutral", Arrays.asList("neutral", "beige", "gray", "grey"));
        colorFamilies.put("warm", Arrays.asList("warm", "orange", "red", "yellow"));

        // Small color dataset: name, hex, families, emotions, contexts
        colorDataset.add(new ColorEntry("Serene Blue", "#5B9BD5", Arrays.asList("blue"), Arrays.asList("calm"), Arrays.asList("bedroom","wall")));
        colorDataset.add(new ColorEntry("Deep Navy", "#0B3D91", Arrays.asList("blue"), Arrays.asList("luxury","bold"), Arrays.asList("branding","ui")));
        colorDataset.add(new ColorEntry("Warm Coral", "#FF6F61", Arrays.asList("warm"), Arrays.asList("energetic"), Arrays.asList("fashion","wall")));
        colorDataset.add(new ColorEntry("Calm Sage", "#9DC183", Arrays.asList("green"), Arrays.asList("calm"), Arrays.asList("bedroom","fashion")));
        colorDataset.add(new ColorEntry("Neutral Sand", "#D4C19C", Arrays.asList("neutral"), Arrays.asList("luxury","calm"), Arrays.asList("wall","branding")));
    }

    public static class ColorEntry {
        public final String name;
        public final String hex;
        public final List<String> families;
        public final List<String> emotions;
        public final List<String> contexts;

        public ColorEntry(String name, String hex, List<String> families, List<String> emotions, List<String> contexts) {
            this.name = name;
            this.hex = hex;
            this.families = families == null ? new ArrayList<>() : families;
            this.emotions = emotions == null ? new ArrayList<>() : emotions;
            this.contexts = contexts == null ? new ArrayList<>() : contexts;
        }
    }
}
