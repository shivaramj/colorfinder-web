package com.example.colorfinder2.nlp;

/**
 * Session-level memory storing last known emotion, context, and color.
 */
public class ConversationMemory {
    private String lastEmotion;
    private String lastContext;
    private String lastColorName;
    private String lastColorHex;

    public void update(EntityExtractor.Query q) {
        if (q == null) return;
        if (q.emotion != null) lastEmotion = q.emotion;
        if (q.context != null) lastContext = q.context;
        if (q.colorMention != null) lastColorName = q.colorMention;
        if (q.colorHex != null) lastColorHex = q.colorHex;
    }

    public String getLastEmotion() { return lastEmotion; }
    public String getLastContext() { return lastContext; }
    public String getLastColorName() { return lastColorName; }
    public String getLastColorHex() { return lastColorHex; }

    public void clear() {
        lastEmotion = lastContext = lastColorName = lastColorHex = null;
    }
}
