package com.example.colorfinder2.nlp;

import android.content.Context;
import android.util.Log;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Extracts emotion, context, and explicit color mentions from tokens using DictionaryStore.
 */
public class EntityExtractor {

    private final DictionaryStore dict;

    public EntityExtractor(Context ctx) {
        this.dict = new DictionaryStore(ctx);
    }

    public Query extract(List<String> tokens) {
        Query q = new Query();

        // map token -> presence for fast lookup
        Map<String, Boolean> present = new HashMap<>();
        for (String t : tokens) present.put(t.toLowerCase(Locale.ROOT), true);

        // Emotion detection: find first matching emotion key by synonyms
        for (Map.Entry<String, List<String>> e : dict.emotions.entrySet()) {
            for (String s : e.getValue()) {
                if (present.containsKey(s)) {
                    q.emotion = e.getKey();
                    break;
                }
            }
            if (q.emotion != null) break;
        }

        // Context detection
        for (Map.Entry<String, List<String>> e : dict.contexts.entrySet()) {
            for (String s : e.getValue()) {
                if (present.containsKey(s)) {
                    q.context = e.getKey();
                    break;
                }
            }
            if (q.context != null) break;
        }

        // Color explicit mention (family or name)
        for (Map.Entry<String, List<String>> cf : dict.colorFamilies.entrySet()) {
            for (String s : cf.getValue()) {
                if (present.containsKey(s)) {
                    q.colorMention = cf.getKey();
                    break;
                }
            }
            if (q.colorMention != null) break;
        }

        // Check for hex codes or exact color names in dataset
        for (DictionaryStore.ColorEntry ce : dict.colorDataset) {
            String nameToken = ce.name.toLowerCase(Locale.ROOT);
            for (String t : tokens) {
                if (t.equals(ce.hex.replace("#", "")) || nameToken.contains(t)) {
                    q.colorMention = ce.name;
                    q.colorHex = ce.hex;
                    break;
                }
            }
            if (q.colorHex != null) break;
        }

        q.rawTokens = new ArrayList<>(tokens);
        // Debug logging of extracted entities
        Log.d("EntityExtractor", "Tokens=" + q.rawTokens + " | emotion=" + q.emotion + " | context=" + q.context + " | colorMention=" + q.colorMention + " | colorHex=" + q.colorHex);
        return q;
    }

    public DictionaryStore getDictionaryStore() { return dict; }

    public static class Query {
        public List<String> rawTokens;
        public String emotion;   // e.g., "calm"
        public String context;   // e.g., "bedroom"
        public String colorMention; // either family key or specific name
        public String colorHex;  // if explicitly found
    }
}
