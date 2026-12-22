package com.example.colorfinder2.nlp;

import android.content.Context;

import java.util.List;

/**
 * Public entry: accepts raw user input and returns template responses + recommended colors.
 * Uses the deterministic NLP pipeline: normalize -> tokenize -> extract -> intent -> decide -> respond.
 */
public class ColorRecommendationEngine {

    private final EntityExtractor extractor;
    private final DecisionEngine decisionEngine;
    private final ConversationMemory memory;

    public static class Result {
        public final String text;
        public final List<DictionaryStore.ColorEntry> picks;

        public Result(String text, List<DictionaryStore.ColorEntry> picks) {
            this.text = text;
            this.picks = picks;
        }
    }

    public ColorRecommendationEngine(Context ctx) {
        extractor = new EntityExtractor(ctx);
        decisionEngine = new DecisionEngine(extractor.getDictionaryStore());
        memory = new ConversationMemory();
    }

    public ConversationMemory getMemory() { return memory; }

    public Result handle(String userInput) {
        String norm = NlpUtils.normalize(userInput);
        List<String> tokens = NlpUtils.tokenize(norm);

        // allow memory-based followups: detect intent and reuse memory if refinement
        IntentResolver.Intent intent = IntentResolver.resolve(tokens);

        EntityExtractor.Query q = extractor.extract(tokens);

        // If refinement intent, prefer session memory for missing pieces
        if (intent == IntentResolver.Intent.REFINEMENT) {
            if (memory.getLastEmotion() != null && q.emotion == null) q.emotion = memory.getLastEmotion();
            if (memory.getLastContext() != null && q.context == null) q.context = memory.getLastContext();
            if (memory.getLastColorHex() != null && q.colorHex == null) q.colorHex = memory.getLastColorHex();
        }

        // Decision
        List<DictionaryStore.ColorEntry> picks = decisionEngine.recommend(q, 3);

        // Handle refinements by applying deterministic color transforms
        String refinement = detectRefinement(tokens);
        if (refinement != null) {
            // choose base color: explicit hex > top pick > memory
            String baseHex = q.colorHex;
            DictionaryStore.ColorEntry baseEntry = picks.isEmpty() ? null : picks.get(0);
            if (baseHex == null && baseEntry != null) baseHex = baseEntry.hex;
            if (baseHex == null && memory.getLastColorHex() != null) baseHex = memory.getLastColorHex();

            if (baseHex != null) {
                String adjusted = baseHex;
                switch (refinement) {
                    case "darker": adjusted = ColorUtils.adjustLightness(baseHex, -0.10f); break;
                    case "lighter": adjusted = ColorUtils.adjustLightness(baseHex, 0.10f); break;
                    case "warmer": adjusted = ColorUtils.shiftHue(baseHex, 10f); break;
                    case "cooler": adjusted = ColorUtils.shiftHue(baseHex, -10f); break;
                }
                
                final String finalAdjusted = adjusted;
                
                // Create a synthetic ColorEntry to show adjusted color
                DictionaryStore.ColorEntry adjustedEntry = new DictionaryStore.ColorEntry(
                        (baseEntry!=null?"Adjusted "+baseEntry.name:"Adjusted Color"), finalAdjusted,
                        baseEntry!=null?baseEntry.families:null,
                        baseEntry!=null?baseEntry.emotions:null,
                        baseEntry!=null?baseEntry.contexts:null
                );
                // Put adjusted color first in results
                picks.removeIf(e -> e.hex.equalsIgnoreCase(finalAdjusted));
                picks.add(0, adjustedEntry);
            }
        }

        // Update memory with the latest extracted (and possibly adjusted) info
        memory.update(q);

        // Response generation
        String out;
        switch (intent) {
            case EXPLANATION:
                DictionaryStore.ColorEntry first = picks.isEmpty() ? null : picks.get(0);
                out = ResponseGenerator.explanationTemplate(first);
                break;
            case RECOMMENDATION:
            case REFINEMENT:
            default:
                out = ResponseGenerator.recommendTemplate(q.emotion, q.context, picks);
                break;
        }

        return new Result(out, picks);
    }

    private String detectRefinement(List<String> tokens) {
        if (tokens == null) return null;
        for (String t : tokens) {
            switch (t) {
                case "darker": return "darker";
                case "lighter": return "lighter";
                case "warmer": return "warmer";
                case "cooler": return "cooler";
            }
        }
        return null;
    }
}
