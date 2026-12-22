package com.example.colorfinder2;

import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import org.json.JSONArray;
import org.json.JSONObject;
import org.tensorflow.lite.Interpreter;

import java.io.BufferedReader;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public class TextToPaletteActivity extends AppCompatActivity {

    private static final String TAG = "TextToPalette";
    private static final int FEATURE_SIZE = 15;
    private static final int NUM_EMOTIONS = 35;

    private Interpreter interpreter;
    private List<String> emotionLabels;
    private Map<String, List<String>> emotionToColors = new HashMap<>();
    private Set<String> selectedEmotions = new HashSet<>();

    private android.widget.GridLayout emotionGrid;
    private android.widget.Button clearButton;
    private android.widget.Button showColorsButton;
    private android.widget.TextView selectedEmotionsText;
    private android.widget.LinearLayout colorsContainer;
    
    private static final java.util.Set<String> WARM_KEYWORDS = new java.util.HashSet<>(Arrays.asList(
        "happy", "joy", "energetic", "vibrant", "warm", "excited", "passionate", "bold", 
        "powerful", "fun", "youthful", "playful", "dramatic", "elegant", "vivid"
    ));
    
    private static final java.util.Set<String> COOL_KEYWORDS = new java.util.HashSet<>(Arrays.asList(
        "calm", "peaceful", "cool", "serene", "tranquil", "trust", "classic", "professional",
        "reliable", "strong", "sophisticated", "subtle", "muted", "cool"
    ));
    
    private static final java.util.Set<String> NATURAL_KEYWORDS = new java.util.HashSet<>(Arrays.asList(
        "organic", "natural", "earthy", "grounded", "fresh", "clean", "airy", "friendly",
        "dreamy", "creative", "elegant", "organic", "rustic", "warm"
    ));

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_text_to_palette);

        emotionGrid = findViewById(R.id.emotion_grid);
        clearButton = findViewById(R.id.clear_button);
        showColorsButton = findViewById(R.id.show_colors_button);
        selectedEmotionsText = findViewById(R.id.selected_emotions);
        colorsContainer = findViewById(R.id.colors_container);

        loadModel();
        loadMetadata();
        createEmotionButtons();

        clearButton.setOnClickListener(v -> clearSelection());
        showColorsButton.setOnClickListener(v -> showSelectedColors());
    }

    private void createEmotionButtons() {
        for (String emotion : emotionLabels) {
            android.widget.Button btn = new android.widget.Button(this);
            btn.setText(emotion);
            btn.setTextSize(10);
            
            android.widget.GridLayout.LayoutParams params = new android.widget.GridLayout.LayoutParams();
            params.width = 0;
            params.height = android.widget.GridLayout.LayoutParams.WRAP_CONTENT;
            params.columnSpec = android.widget.GridLayout.spec(android.widget.GridLayout.UNDEFINED, 1f);
            params.setMargins(4, 4, 4, 4);
            
            btn.setLayoutParams(params);
            btn.setOnClickListener(v -> toggleEmotion(emotion, btn));
            
            emotionGrid.addView(btn);
        }
    }

    private void toggleEmotion(String emotion, android.widget.Button btn) {
        if (selectedEmotions.contains(emotion)) {
            selectedEmotions.remove(emotion);
            btn.setBackgroundColor(android.graphics.Color.LTGRAY);
        } else {
            selectedEmotions.add(emotion);
            btn.setBackgroundColor(android.graphics.Color.GREEN);
        }
        updateSelectedText();
    }

    private void clearSelection() {
        selectedEmotions.clear();
        selectedEmotionsText.setText("Selected: (none)");
        colorsContainer.removeAllViews();
        
        // Reset all button colors
        for (int i = 0; i < emotionGrid.getChildCount(); i++) {
            android.widget.Button btn = (android.widget.Button) emotionGrid.getChildAt(i);
            btn.setBackgroundColor(android.graphics.Color.LTGRAY);
        }
    }

    private void updateSelectedText() {
        if (selectedEmotions.isEmpty()) {
            selectedEmotionsText.setText("Selected: (none)");
        } else {
            selectedEmotionsText.setText("Selected: " + String.join(", ", selectedEmotions));
        }
    }

    private void showSelectedColors() {
        colorsContainer.removeAllViews();
        
        if (selectedEmotions.isEmpty()) {
            android.widget.TextView tv = new android.widget.TextView(this);
            tv.setText("No emotions selected");
            colorsContainer.addView(tv);
            return;
        }

        // Combine emotions label
        android.widget.TextView emotionLabel = new android.widget.TextView(this);
        emotionLabel.setText(String.join(" + ", selectedEmotions));
        emotionLabel.setTextSize(16);
        emotionLabel.setTypeface(android.graphics.Typeface.defaultFromStyle(android.graphics.Typeface.BOLD));
        emotionLabel.setPadding(0, 16, 0, 8);
        colorsContainer.addView(emotionLabel);

        // Collect all colors from selected emotions
        java.util.List<String> combinedColors = new java.util.ArrayList<>();
        for (String emotion : selectedEmotions) {
            List<String> emotionColors = emotionToColors.getOrDefault(emotion, new java.util.ArrayList<>());
            combinedColors.addAll(emotionColors);
        }

        // Take only first 5 colors
        java.util.List<String> previewColors = combinedColors.subList(0, Math.min(5, combinedColors.size()));

        // Color row
        android.widget.LinearLayout colorRow = new android.widget.LinearLayout(this);
        colorRow.setOrientation(android.widget.LinearLayout.HORIZONTAL);
        colorRow.setLayoutParams(new android.widget.LinearLayout.LayoutParams(
            android.widget.LinearLayout.LayoutParams.MATCH_PARENT,
            150
        ));

        for (int i = 0; i < previewColors.size(); i++) {
            android.view.View colorView = new android.view.View(this);
            android.widget.LinearLayout.LayoutParams lp = new android.widget.LinearLayout.LayoutParams(
                0, 150, 1f
            );
            lp.setMargins(4, 4, 4, 4);
            colorView.setLayoutParams(lp);

            try {
                int colorInt = android.graphics.Color.parseColor(previewColors.get(i));
                colorView.setBackground(new android.graphics.drawable.ColorDrawable(colorInt));
            } catch (Exception e) {
                colorView.setBackground(new android.graphics.drawable.ColorDrawable(android.graphics.Color.GRAY));
            }

            colorRow.addView(colorView);
        }

        colorsContainer.addView(colorRow);

        // Color hex labels
        android.widget.LinearLayout hexRow = new android.widget.LinearLayout(this);
        hexRow.setOrientation(android.widget.LinearLayout.HORIZONTAL);
        hexRow.setLayoutParams(new android.widget.LinearLayout.LayoutParams(
            android.widget.LinearLayout.LayoutParams.MATCH_PARENT,
            android.widget.LinearLayout.LayoutParams.WRAP_CONTENT
        ));

        for (int i = 0; i < previewColors.size(); i++) {
            android.widget.TextView hexLabel = new android.widget.TextView(this);
            hexLabel.setText(previewColors.get(i));
            hexLabel.setTextSize(10);
            hexLabel.setGravity(android.view.Gravity.CENTER);
            android.widget.LinearLayout.LayoutParams lp = new android.widget.LinearLayout.LayoutParams(
                0, android.widget.LinearLayout.LayoutParams.WRAP_CONTENT, 1f
            );
            lp.setMargins(4, 0, 4, 0);
            hexLabel.setLayoutParams(lp);
            hexRow.addView(hexLabel);
        }

        colorsContainer.addView(hexRow);
    }

    /* ================= MODEL ================= */

    private void loadModel() {
        try {
            interpreter = new Interpreter(loadModelFile("emotion_model.tflite"));
            Log.d(TAG, "Emotion TFLite model loaded");
        } catch (Exception e) {
            Log.e(TAG, "Model load failed", e);
        }
    }

    private void loadMetadata() {
        try {
            // Load emotion labels
            InputStream is = getAssets().open("emotion_metadata.json");
            BufferedReader br = new BufferedReader(new InputStreamReader(is));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = br.readLine()) != null) sb.append(line);
            br.close();

            JSONObject metadata = new JSONObject(sb.toString());
            JSONArray labels = metadata.getJSONArray("emotion_labels");
            emotionLabels = new java.util.ArrayList<>();
            for (int i = 0; i < labels.length(); i++) {
                emotionLabels.add(labels.getString(i));
            }

            // Load emotion to colors mapping
            is = getAssets().open("emotion_to_colors.json");
            br = new BufferedReader(new InputStreamReader(is));
            sb = new StringBuilder();
            while ((line = br.readLine()) != null) sb.append(line);
            br.close();

            JSONObject colorMap = new JSONObject(sb.toString());
            for (String emotion : emotionLabels) {
                JSONArray colors = colorMap.getJSONArray(emotion);
                List<String> colorList = new java.util.ArrayList<>();
                for (int i = 0; i < colors.length(); i++) {
                    colorList.add(colors.getString(i));
                }
                emotionToColors.put(emotion, colorList);
            }

            Log.d(TAG, "Metadata loaded: " + emotionLabels.size() + " emotions");
            Log.d(TAG, "Color map loaded: " + emotionToColors.size() + " emotions with colors");
        } catch (Exception e) {
            Log.e(TAG, "Metadata load failed", e);
        }
    }

    private MappedByteBuffer loadModelFile(String name) throws Exception {
        AssetFileDescriptor fd = getAssets().openFd(name);
        FileInputStream fis = new FileInputStream(fd.getFileDescriptor());
        FileChannel channel = fis.getChannel();
        return channel.map(
                FileChannel.MapMode.READ_ONLY,
                fd.getStartOffset(),
                fd.getDeclaredLength()
        );
    }

}
