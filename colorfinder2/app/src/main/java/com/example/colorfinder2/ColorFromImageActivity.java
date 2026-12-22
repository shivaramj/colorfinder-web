package com.example.colorfinder2;

import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.drawable.BitmapDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.MotionEvent;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class ColorFromImageActivity extends AppCompatActivity {

    private ImageView imageToPickFrom;
    private View cursorView;
    private View selectedColorPreview;
    private TextView hexCodeText;
    private TextView rgbCodeText;
    private Button copyColorButton;

    private Bitmap imageBitmap;

    @SuppressLint("ClickableViewAccessibility")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_color_from_image);

        imageToPickFrom = findViewById(R.id.image_to_pick_from);
        cursorView = findViewById(R.id.cursor_view);
        selectedColorPreview = findViewById(R.id.selected_color_preview);
        hexCodeText = findViewById(R.id.hex_code_text);
        rgbCodeText = findViewById(R.id.rgb_code_text);
        copyColorButton = findViewById(R.id.copy_color_button);

        imageToPickFrom.setOnTouchListener((v, event) -> {
            if (event.getAction() == MotionEvent.ACTION_DOWN || event.getAction() == MotionEvent.ACTION_MOVE) {
                if (imageBitmap == null) {
                    imageToPickFrom.setDrawingCacheEnabled(true);
                    imageBitmap = Bitmap.createBitmap(imageToPickFrom.getDrawingCache());
                    imageToPickFrom.setDrawingCacheEnabled(false);
                }

                int x = (int) event.getX();
                int y = (int) event.getY();

                if (x >= 0 && x < imageBitmap.getWidth() && y >= 0 && y < imageBitmap.getHeight()) {
                    int pixel = imageBitmap.getPixel(x, y);

                    int red = Color.red(pixel);
                    int green = Color.green(pixel);
                    int blue = Color.blue(pixel);

                    String hex = String.format("#%02X%02X%02X", red, green, blue);

                    selectedColorPreview.setBackgroundColor(pixel);
                    hexCodeText.setText(hex);
                    rgbCodeText.setText("RGB: " + red + ", " + green + ", " + blue);

                    cursorView.setVisibility(View.VISIBLE);
                    cursorView.setX(event.getX() - (cursorView.getWidth() / 2f));
                    cursorView.setY(event.getY() - (cursorView.getHeight() / 2f));
                }
                return true;
            }
            return false;
        });

        copyColorButton.setOnClickListener(v -> {
            String colorToCopy = hexCodeText.getText().toString();
            ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData clip = ClipData.newPlainText("Color", colorToCopy);
            clipboard.setPrimaryClip(clip);
            Toast.makeText(this, "Color copied to clipboard", Toast.LENGTH_SHORT).show();
        });

        Intent intent = getIntent();
        if (intent != null && intent.getData() != null) {
            Uri imageUri = intent.getData();
            try {
                Bitmap bitmap = MediaStore.Images.Media.getBitmap(this.getContentResolver(), imageUri);
                imageToPickFrom.setImageBitmap(bitmap);
            } catch (Exception e) {
                e.printStackTrace();
                Toast.makeText(this, "Failed to load image", Toast.LENGTH_SHORT).show();
            }
        }
    }
}
