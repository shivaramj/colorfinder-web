package com.example.colorfinder2;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import com.example.colorfinder2.network.models.SaveColorResponse;
import com.squareup.picasso.Picasso;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class UploadedImagesActivity extends AppCompatActivity {

    private SwipeRefreshLayout swipeRefresh;
    private UploadedImagesAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_uploaded_images);
        EdgeToEdgeHelper.apply(this);

        swipeRefresh = findViewById(R.id.swipe_refresh);
        RecyclerView recyclerView = findViewById(R.id.recycler_uploaded_images);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));

        List<UploadedImage> imageList = new ArrayList<>();
        adapter = new UploadedImagesAdapter(imageList, (item, position) -> confirmDeleteImage(item, position));
        recyclerView.setAdapter(adapter);

        if (swipeRefresh != null) {
            swipeRefresh.setOnRefreshListener(() -> fetchServerImages(adapter));
        }
        fetchServerImages(adapter);
    }

    private int getCurrentUserId() {
        SharedPreferences userPrefs = getSharedPreferences("USER_PREFS", Context.MODE_PRIVATE);
        return userPrefs.getInt("id", 0);
    }

    private String getAuthHeader() {
        SharedPreferences userPrefs = getSharedPreferences("USER_PREFS", Context.MODE_PRIVATE);
        String token = userPrefs.getString("token", "");
        return token != null && !token.isEmpty() ? ("Bearer " + token) : "";
    }

    private void fetchServerImages(UploadedImagesAdapter adapter) {
        int userId = getCurrentUserId();
        if (userId <= 0) {
            if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
            runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "Please log in to view your images", Toast.LENGTH_SHORT).show());
            return;
        }
        ApiService api = ApiClient.getRetrofit().create(ApiService.class);
        api.getUiImages(userId).enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.ImagesResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.ImagesResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.ImagesResponse> response) {
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                com.example.colorfinder2.network.models.ImagesResponse ir = response.body();
                if (ir != null && ir.success && ir.images != null) {
                    List<UploadedImage> list = new ArrayList<>();
                    for (com.example.colorfinder2.network.models.ImagesResponse.ImageItem o : ir.images) {
                        list.add(new UploadedImage(o.id, o.name, String.format("%.2f", o.score), o.date, o.url));
                    }
                    runOnUiThread(() -> adapter.updateList(list));
                } else {
                    runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "No images", Toast.LENGTH_SHORT).show());
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.ImagesResponse> call, Throwable t) {
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "Failed to fetch images", Toast.LENGTH_SHORT).show());
            }
        });
    }

    private void confirmDeleteImage(UploadedImage item, int position) {
        new AlertDialog.Builder(this)
                .setTitle("Delete UI Screenshot")
                .setMessage("Remove \"" + item.name + "\" from your uploaded images?")
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Delete", (d, w) -> deleteImageItem(item, position))
                .show();
    }

    private void deleteImageItem(UploadedImage item, int position) {
        adapter.removeAt(position);
        if (item.id <= 0) {
            Toast.makeText(this, "Image removed", Toast.LENGTH_SHORT).show();
            return;
        }
        ApiService api = ApiClient.getRetrofit().create(ApiService.class);
        Map<String, String> body = new HashMap<>();
        body.put("id", String.valueOf(item.id));
        body.put("user_id", String.valueOf(getCurrentUserId()));
        api.deleteUiImage(getAuthHeader(), body).enqueue(new retrofit2.Callback<SaveColorResponse>() {
            @Override
            public void onResponse(retrofit2.Call<SaveColorResponse> call, retrofit2.Response<SaveColorResponse> response) {
                runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "Image deleted", Toast.LENGTH_SHORT).show());
            }

            @Override
            public void onFailure(retrofit2.Call<SaveColorResponse> call, Throwable t) {
                runOnUiThread(() -> Toast.makeText(UploadedImagesActivity.this, "Failed to delete on server", Toast.LENGTH_SHORT).show());
            }
        });
    }

    interface OnDeleteClickListener {
        void onDelete(UploadedImage item, int position);
    }

    private static class UploadedImage {
        int id;
        String name;
        String score;
        String date;
        String url;

        UploadedImage(int id, String name, String score, String date, String uri) {
            this.id = id;
            this.name = name;
            this.score = score;
            this.date = date;
            this.url = uri;
        }
    }

    private static class UploadedImagesAdapter extends RecyclerView.Adapter<UploadedImagesAdapter.ViewHolder> {
        private final List<UploadedImage> images;
        private final OnDeleteClickListener deleteListener;

        UploadedImagesAdapter(List<UploadedImage> images, OnDeleteClickListener deleteListener) {
            this.images = images;
            this.deleteListener = deleteListener;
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

            if (holder.btnDelete != null) {
                holder.btnDelete.setOnClickListener(v -> {
                    int pos = holder.getAdapterPosition();
                    if (pos != RecyclerView.NO_POSITION && deleteListener != null) {
                        deleteListener.onDelete(images.get(pos), pos);
                    }
                });
            }
        }

        @Override
        public int getItemCount() {
            return images.size();
        }

        void removeAt(int position) {
            if (position >= 0 && position < images.size()) {
                images.remove(position);
                notifyItemRemoved(position);
                notifyItemRangeChanged(position, images.size());
            }
        }

        void updateList(List<UploadedImage> newList) {
            images.clear();
            images.addAll(newList);
            notifyDataSetChanged();
        }

        static class ViewHolder extends RecyclerView.ViewHolder {
            TextView nameText, scoreText, dateText;
            ImageView imageView, btnDelete;

            ViewHolder(View view) {
                super(view);
                nameText = view.findViewById(R.id.text_ui_name);
                scoreText = view.findViewById(R.id.text_score_badge);
                dateText = view.findViewById(R.id.text_date);
                imageView = view.findViewById(R.id.uploaded_img);
                btnDelete = view.findViewById(R.id.btn_delete);
            }
        }
    }
}
