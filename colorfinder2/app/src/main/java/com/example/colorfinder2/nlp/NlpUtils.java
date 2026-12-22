package com.example.colorfinder2.nlp;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Text preprocessing utilities: normalize, tokenize, stopword removal.
 * Deterministic, lightweight, and suitable for offline mobile use.
 */
public class NlpUtils {

    private static final Set<String> STOPWORDS = new HashSet<>(Arrays.asList(
            "a","an","the","is","are","was","were","in","on","at",
            "for","to","of","and","or","please","me","i","my","it",
            "can","you","give","show","some","something","make","be","that","this"
    ));

    public static String normalize(String input) {
        if (input == null) return "";
        String lower = input.toLowerCase(Locale.ROOT);
        // Remove diacritics
        String normalized = Normalizer.normalize(lower, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        // Remove punctuation and special characters, keep spaces and alphanumerics
        normalized = normalized.replaceAll("[^a-z0-9\\s]", " ");
        // Collapse multiple spaces
        normalized = normalized.replaceAll("\\s+", " ").trim();
        return normalized;
    }

    public static List<String> tokenize(String normalized) {
        List<String> tokens = new ArrayList<>();
        if (normalized == null || normalized.isEmpty()) return tokens;
        String[] parts = normalized.split("\\s+");
        for (String p : parts) {
            if (p.isEmpty()) continue;
            if (!STOPWORDS.contains(p)) {
                tokens.add(p);
            }
        }
        return tokens;
    }
}
