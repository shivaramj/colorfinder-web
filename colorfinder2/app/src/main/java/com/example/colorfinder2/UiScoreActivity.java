package com.example.colorfinder2;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.AssetFileDescriptor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.widget.*;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import org.json.JSONArray;
import org.json.JSONObject;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import org.tensorflow.lite.Interpreter;

import java.io.*;
import java.nio.*;
import java.nio.channels.FileChannel;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class UiScoreActivity extends AppCompatActivity {

    private static final int PICK_IMAGE = 100;
    private Interpreter tflite;
    private Bitmap selectedBitmap;
    private ImageView imgPreview;
    private TextView txtScore;
    private View placeholderContainer;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_ui_score);
        EdgeToEdgeHelper.apply(this);

        imgPreview = findViewById(R.id.imgPreview);
        txtScore = findViewById(R.id.txtScore);
        placeholderContainer = findViewById(R.id.placeholder_container);

        loadModel();

        findViewById(R.id.btnPick).setOnClickListener(v -> pickImage());
        findViewById(R.id.btnScore).setOnClickListener(v -> {
            if (selectedBitmap != null) runInference();
            else Toast.makeText(this, "Please select an image first", Toast.LENGTH_SHORT).show();
        });

        findViewById(R.id.btn_menu).setOnClickListener(v -> finish());
    }

    private void loadModel() {
        try {
            tflite = new Interpreter(loadModelFile("ui_score_model.tflite"));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private MappedByteBuffer loadModelFile(String modelName) throws IOException {
        AssetFileDescriptor fileDescriptor = getAssets().openFd(modelName);
        FileInputStream inputStream = new FileInputStream(fileDescriptor.getFileDescriptor());
        FileChannel fileChannel = inputStream.getChannel();
        return fileChannel.map(
                FileChannel.MapMode.READ_ONLY,
                fileDescriptor.getStartOffset(),
                fileDescriptor.getDeclaredLength()
        );
    }

    private void pickImage() {
        Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
        startActivityForResult(intent, PICK_IMAGE);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == PICK_IMAGE && resultCode == Activity.RESULT_OK && data != null) {
            try {
                Uri imageUri = data.getData();
                InputStream is = getContentResolver().openInputStream(imageUri);
                selectedBitmap = BitmapFactory.decodeStream(is);
                imgPreview.setImageBitmap(selectedBitmap);
                
                placeholderContainer.setVisibility(View.GONE);
                imgPreview.setImageTintList(null);
                imgPreview.setPadding(0, 0, 0, 0); 
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }

    private void runInference() {
        Bitmap resized = Bitmap.createScaledBitmap(selectedBitmap, 224, 224, true);

        ByteBuffer input = ByteBuffer.allocateDirect(4 * 224 * 224 * 3);
        input.order(ByteOrder.nativeOrder());

        for (int y = 0; y < 224; y++) {
            for (int x = 0; x < 224; x++) {
                int pixel = resized.getPixel(x, y);
                input.putFloat(((pixel >> 16) & 0xFF) / 255.0f);
                input.putFloat(((pixel >> 8) & 0xFF) / 255.0f);
                input.putFloat((pixel & 0xFF) / 255.0f);
            }
        }

        float[][] output = new float[1][1];
        tflite.run(input, output);

        float score = output[0][0];
        score = Math.max(0, Math.min(100, score)); // clamp

        String scoreText = String.format("%.2f", score);
        txtScore.setText("UI Score: " + scoreText);

        String savedPath = saveImageToInternalStorage(selectedBitmap);
        if (savedPath != null) {
            saveImageToHistory(savedPath, score);
            // Upload saved image to server
            uploadImageToServer(savedPath, score, "ui " + System.currentTimeMillis());
        }
    }

    private int getLoggedInUserId() {
        SharedPreferences prefs = getSharedPreferences("USER_PREFS", Context.MODE_PRIVATE);
        return prefs.getInt("id", 0);
    }

    private void uploadImageToServer(String filePath, float score, String name) {
        try {
            retrofit2.Call<com.example.colorfinder2.network.models.UploadResponse> call;
            File file = new File(filePath);
            okhttp3.RequestBody fileBody = okhttp3.RequestBody.create(file, okhttp3.MediaType.parse("image/jpeg"));
            okhttp3.MultipartBody.Part part = okhttp3.MultipartBody.Part.createFormData("image", file.getName(), fileBody);
            okhttp3.RequestBody scoreBody = okhttp3.RequestBody.create(String.valueOf(score), okhttp3.MediaType.parse("text/plain"));
            okhttp3.RequestBody nameBody = okhttp3.RequestBody.create(name, okhttp3.MediaType.parse("text/plain"));
            okhttp3.RequestBody uidBody = okhttp3.RequestBody.create(String.valueOf(getLoggedInUserId()), okhttp3.MediaType.parse("text/plain"));

            ApiService api = ApiClient.getRetrofit().create(ApiService.class);
            call = api.uploadUi(part, scoreBody, nameBody, uidBody);
            call.enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.UploadResponse>() {
                @Override
                public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.UploadResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.UploadResponse> response) {
                    com.example.colorfinder2.network.models.UploadResponse ur = response.body();
                    final String msg = (ur != null && ur.success) ? "Uploaded" : "Upload error";
                    runOnUiThread(() -> Toast.makeText(UiScoreActivity.this, msg, Toast.LENGTH_SHORT).show());
                }

                @Override
                public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.UploadResponse> call, Throwable t) {
                    runOnUiThread(() -> Toast.makeText(UiScoreActivity.this, "Upload failed", Toast.LENGTH_SHORT).show());
                }
            });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private String saveImageToInternalStorage(Bitmap bitmap) {
        Context context = getApplicationContext();
        String filename = "ui_score_" + System.currentTimeMillis() + ".jpg";
        File file = new File(context.getFilesDir(), filename);
        
        try (FileOutputStream fos = new FileOutputStream(file)) {
            bitmap.compress(Bitmap.CompressFormat.JPEG, 90, fos);
            return file.getAbsolutePath();
        } catch (IOException e) {
            e.printStackTrace();
            return null;
        }
    }

    private void saveImageToHistory(String path, float score) {
        SharedPreferences prefs = getSharedPreferences("UI_HISTORY", Context.MODE_PRIVATE);
        String historyJson = prefs.getString("images", "[]");
        
        try {
            JSONArray array = new JSONArray(historyJson);
            JSONObject obj = new JSONObject();
            obj.put("uri", path); // Saving internal path now
            obj.put("score", score);
            
            String date = new SimpleDateFormat("MMM dd, hh:mm a", Locale.getDefault()).format(new Date());
            obj.put("date", date.toUpperCase());
            obj.put("name", "ui " + (array.length() + 1));

            array.put(obj);
            prefs.edit().putString("images", array.toString()).apply();
            
            Toast.makeText(this, "Analysis saved to history", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
