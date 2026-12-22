package com.example.colorfinder2.nlp;

import java.util.List;

/**
 * Rule-based intent resolver. Deterministic rules only.
 */
public class IntentResolver {

    public enum Intent {RECOMMENDATION, EXPLANATION, REFINEMENT, COMPARISON, UNKNOWN}

    public static Intent resolve(List<String> tokens) {
        if (tokens == null || tokens.isEmpty()) return Intent.RECOMMENDATION;

        for (String t : tokens) {
            switch (t) {
                case "why":
                case "meaning":
                case "explain":
                case "explanation":
                    return Intent.EXPLANATION;
                case "darker":
                case "lighter":
                case "warmer":
                case "cooler":
                case "more":
                case "less":
                    return Intent.REFINEMENT;
                case "compare":
                case "vs":
                case "versus":
                    return Intent.COMPARISON;
            }
        }
        return Intent.RECOMMENDATION;
    }
}
