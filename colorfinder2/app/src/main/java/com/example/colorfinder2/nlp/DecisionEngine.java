package com.example.colorfinder2.nlp;

import android.util.Log;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Simple weighted scorer that ranks colors from DictionaryStore based on matches.
 * Priority: emotion (weight 3) > context (weight 2) > explicit color mention (weight 5).
 */
public class DecisionEngine {

    private final DictionaryStore dict;

    public DecisionEngine(DictionaryStore dict) {
        this.dict = dict;
    }

    public List<DictionaryStore.ColorEntry> recommend(EntityExtractor.Query q, int topN) {
        if (q == null) return Collections.emptyList();
        List<Scored> scores = new ArrayList<>();
        for (DictionaryStore.ColorEntry ce : dict.colorDataset) {
            int score = 0;
            if (q.emotion != null && ce.emotions != null && ce.emotions.contains(q.emotion)) score += 30; // emotion weight
            if (q.context != null && ce.contexts != null && ce.contexts.contains(q.context)) score += 20; // context weight
            // explicit family match
            if (q.colorMention != null) {
                if (q.colorHex != null && q.colorHex.equalsIgnoreCase(ce.hex)) score += 50; // exact hex
                else if (ce.families != null && ce.families.contains(q.colorMention)) score += 40; // family match
                else if (ce.name != null && ce.name.equalsIgnoreCase(q.colorMention)) score += 50; // exact name
            }
            // small fuzzy boost for shared family-emotion overlaps
            if (q.emotion != null && ce.emotions != null && ce.emotions.contains(q.emotion)) score += 5;

            scores.add(new Scored(ce, score));
            Log.d("DecisionEngine", "Score for '" + ce.name + "'(" + ce.hex + ") = " + score);
        }

        // sort descending
        Collections.sort(scores, Comparator.comparingInt((Scored s) -> s.score).reversed());

        List<DictionaryStore.ColorEntry> out = new ArrayList<>();
        for (int i = 0; i < Math.min(topN, scores.size()); i++) {
            out.add(scores.get(i).entry);
        }
        // Log top picks
        StringBuilder sb = new StringBuilder();
        sb.append("Top picks: ");
        for (DictionaryStore.ColorEntry e : out) sb.append(e.name).append("(").append(e.hex).append(") ");
        Log.d("DecisionEngine", sb.toString());
        return out;
    }

    private static class Scored {
        final DictionaryStore.ColorEntry entry;
        final int score;
        Scored(DictionaryStore.ColorEntry e, int s) { entry = e; score = s; }
    }
}
