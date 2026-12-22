package com.example.colorfinder2.nlp;

import java.util.List;

/**
 * Template-based response generator. No generative AI used.
 */
public class ResponseGenerator {

    public static String recommendTemplate(String emotion, String context, List<DictionaryStore.ColorEntry> picks) {
        if (picks == null || picks.isEmpty()) {
            if (emotion != null && context != null) {
                return "I couldn't find a direct match. Do you prefer muted or vivid options for " + emotion + " in the " + context + "?";
            } else if (emotion != null) {
                return "I couldn't find a match. Would you like suggestions that feel more " + emotion + " or more neutral?";
            } else {
                return "Can you tell me an emotion or context (e.g., 'calm' or 'bedroom') so I can recommend colors?";
            }
        }

        StringBuilder sb = new StringBuilder();
        sb.append("Here are some color suggestions");
        if (emotion != null) sb.append(" for a ").append(emotion).append(" feel");
        if (context != null) sb.append(" in the ").append(context);
        sb.append(":\n");
        for (DictionaryStore.ColorEntry c : picks) {
            sb.append("• ").append(c.name).append(" — ").append(c.hex).append("\n");
        }
        sb.append("Would you like this lighter, darker, or another family?");
        return sb.toString();
    }

    public static String explanationTemplate(DictionaryStore.ColorEntry color) {
        if (color == null) return "I don't have an explanation for that color.";
        StringBuilder sb = new StringBuilder();
        sb.append(color.name).append(" (").append(color.hex).append(")");
        if (!color.emotions.isEmpty()) sb.append(" evokes ").append(String.join(", ", color.emotions)).append(".");
        if (!color.contexts.isEmpty()) sb.append(" Common uses: ").append(String.join(", ", color.contexts)).append(".");
        return sb.toString();
    }
}
