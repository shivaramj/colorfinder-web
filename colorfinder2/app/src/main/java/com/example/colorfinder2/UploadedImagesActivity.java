package com.example.colorfinder2;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import org.json.JSONArray;
import org.json.JSONObject;
import android.widget.Toast;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import com.squareup.picasso.Picasso;
import java.io.File;
import java.util.ArrayList;
import java.util.List;

public class UploadedImagesActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_uploaded_images);

        RecyclerView recyclerView = findViewById(R.id.recycler_uploaded_images);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        List<UploadedImage> imageList = new ArrayList<>();
        UploadedImagesAdapter adapter = new UploadedImagesAdapter(imageList);
        recyclerView.setAdapter(adapter);
        fetchServerImages(adapter);

    }
    private void fetchServerImages(UploadedImagesAdapter adapter) {
        SharedPreferences userPrefs = getSharedPreferences("USER_PREFS", Context.MODE_PRIVATE);
        int userId = userPrefs.getInt("id", 0);
        if (userId <= 0) {
            runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "Please log in to view your images", Toast.LENGTH_SHORT).show());
            return;
        }
        ApiService api = ApiClient.getRetrofit().create(ApiService.class);
        api.getUiImages(userId).enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.ImagesResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.ImagesResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.ImagesResponse> response) {
                com.example.colorfinder2.network.models.ImagesResponse ir = response.body();
                if (ir != null && ir.success && ir.images != null) {
                    List<UploadedImage> list = new ArrayList<>();
                    for (com.example.colorfinder2.network.models.ImagesResponse.ImageItem o : ir.images) {
                        list.add(new UploadedImage(o.name, String.format("%.2f", o.score), o.date, o.url));
                    }
                    runOnUiThread(() -> adapter.updateList(list));
                } else {
                    runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "No images", Toast.LENGTH_SHORT).show());
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.ImagesResponse> call, Throwable t) {
                runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "Failed to fetch images", Toast.LENGTH_SHORT).show());
            }
        });
    }

    private static class UploadedImage {
        String name;
        String score;
        String date;
        String url;

        UploadedImage(String name, String score, String date, String uri) {
            this.name = name;
            this.score = score;
            this.date = date;
            this.url = uri;
        }
    }

    private static class UploadedImagesAdapter extends RecyclerView.Adapter<UploadedImagesAdapter.ViewHolder> {
        private final List<UploadedImage> images;

        UploadedImagesAdapter(List<UploadedImage> images) {
            this.images = images;
        }

        @NonNull
        @Override
        public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_uploaded_image, parent, false);
            return new ViewHolder(view);
        }

        @Override
        public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
            UploadedImage item = images.get(position);
            holder.nameText.setText(item.name);
            holder.scoreText.setText(item.score + " SCORE");
            holder.dateText.setText(item.date);
            if (item.url != null && !item.url.isEmpty()) {
                Picasso.get().load(item.url).placeholder(R.drawable.ui_score_main_card_bg).into(holder.imageView);
            } else {
                holder.imageView.setImageResource(R.drawable.ui_score_main_card_bg);
            }
        }

        @Override
        public int getItemCount() {
            return images.size();
        }

        static class ViewHolder extends RecyclerView.ViewHolder {
            TextView nameText, scoreText, dateText;
            ImageView imageView;
            ViewHolder(View view) {
                super(view);
                nameText = view.findViewById(R.id.text_ui_name);
                scoreText = view.findViewById(R.id.text_score_badge);
                dateText = view.findViewById(R.id.text_date);
                imageView = view.findViewById(R.id.uploaded_img);
            }
        }

        // Adapter helper to replace list
        void updateList(List<UploadedImage> newList) {
            images.clear();
            images.addAll(newList);
            notifyDataSetChanged();
        }
    }
}
