package com.example.colorfinder2;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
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
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout;
import org.json.JSONArray;
import org.json.JSONObject;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import com.example.colorfinder2.network.models.SaveColorResponse;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class CapturedColorsActivity extends AppCompatActivity {

    private SwipeRefreshLayout swipeRefresh;
    private CapturedColorsAdapter adapter;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_captured_colors);
        EdgeToEdgeHelper.apply(this);

        swipeRefresh = findViewById(R.id.swipe_refresh);
        RecyclerView recyclerView = findViewById(R.id.recycler_captured_colors);
        recyclerView.setLayoutManager(new GridLayoutManager(this, 2));

        List<CapturedColor> colorList = new ArrayList<>();
        adapter = new CapturedColorsAdapter(colorList, (item, position) -> confirmDeleteColor(item, position));
        recyclerView.setAdapter(adapter);

        if (swipeRefresh != null) {
            swipeRefresh.setOnRefreshListener(() -> fetchCapturedColorsFromServer(adapter));
        }
        fetchCapturedColorsFromServer(adapter);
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

    private List<CapturedColor> loadColorHistory() {
        List<CapturedColor> list = new ArrayList<>();
        int userId = getCurrentUserId();
        SharedPreferences prefs = getSharedPreferences("COLOR_HISTORY_" + userId, Context.MODE_PRIVATE);
        String historyJson = prefs.getString("colors", "[]");
        try {
            JSONArray array = new JSONArray(historyJson);
            for (int i = 0; i < array.length(); i++) {
                JSONObject obj = array.getJSONObject(i);
                list.add(new CapturedColor(
                        obj.optInt("id", 0),
                        obj.getString("hex"),
                        obj.getString("time")
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return list;
    }

    private void fetchCapturedColorsFromServer(CapturedColorsAdapter adapter) {
        int userId = getCurrentUserId();
        if (userId <= 0) {
            if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
            runOnUiThread(() -> adapter.updateList(new ArrayList<>()));
            return;
        }
        ApiService api = ApiClient.getRetrofit().create(ApiService.class);
        api.getColors(userId).enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.ColorsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.ColorsResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.ColorsResponse> response) {
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                com.example.colorfinder2.network.models.ColorsResponse cr = response.body();
                if (cr != null && cr.success && cr.colors != null) {
                    List<CapturedColor> list = new ArrayList<>();
                    for (com.example.colorfinder2.network.models.ColorsResponse.ColorItem ci : cr.colors) {
                        list.add(new CapturedColor(ci.id, ci.hex, ci.time));
                    }
                    runOnUiThread(() -> adapter.updateList(list));
                } else {
                    runOnUiThread(() -> adapter.updateList(loadColorHistory()));
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.ColorsResponse> call, Throwable t) {
                if (swipeRefresh != null) swipeRefresh.setRefreshing(false);
                runOnUiThread(() -> adapter.updateList(loadColorHistory()));
            }
        });
    }

    private void confirmDeleteColor(CapturedColor item, int position) {
        new AlertDialog.Builder(this)
                .setTitle("Delete Color")
                .setMessage("Remove " + item.hex.toUpperCase() + " from your saved colors?")
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Delete", (d, w) -> deleteColorItem(item, position))
                .show();
    }

    private void deleteColorItem(CapturedColor item, int position) {
        adapter.removeAt(position);
        if (item.id <= 0) {
            Toast.makeText(this, "Color removed", Toast.LENGTH_SHORT).show();
            return;
        }
        ApiService api = ApiClient.getRetrofit().create(ApiService.class);
        Map<String, String> body = new HashMap<>();
        body.put("id", String.valueOf(item.id));
        body.put("user_id", String.valueOf(getCurrentUserId()));
        api.deleteColor(getAuthHeader(), body).enqueue(new retrofit2.Callback<SaveColorResponse>() {
            @Override
            public void onResponse(retrofit2.Call<SaveColorResponse> call, retrofit2.Response<SaveColorResponse> response) {
                runOnUiThread(() -> Toast.makeText(CapturedColorsActivity.this, "Color deleted", Toast.LENGTH_SHORT).show());
            }

            @Override
            public void onFailure(retrofit2.Call<SaveColorResponse> call, Throwable t) {
                runOnUiThread(() -> Toast.makeText(CapturedColorsActivity.this, "Failed to delete on server", Toast.LENGTH_SHORT).show());
            }
        });
    }

    interface OnDeleteClickListener {
        void onDelete(CapturedColor item, int position);
    }

    private static class CapturedColor {
        int id;
        String hex;
        String time;

        CapturedColor(int id, String hex, String time) {
            this.id = id;
            this.hex = hex;
            this.time = time;
        }
    }

    private static class CapturedColorsAdapter extends RecyclerView.Adapter<CapturedColorsAdapter.ViewHolder> {
        private final List<CapturedColor> colors;
        private final OnDeleteClickListener deleteListener;

        CapturedColorsAdapter(List<CapturedColor> colors, OnDeleteClickListener deleteListener) {
            this.colors = colors;
            this.deleteListener = deleteListener;
        }

        void updateList(List<CapturedColor> newList) {
            colors.clear();
            colors.addAll(newList);
            notifyDataSetChanged();
        }

        void removeAt(int position) {
            if (position >= 0 && position < colors.size()) {
                colors.remove(position);
                notifyItemRemoved(position);
                notifyItemRangeChanged(position, colors.size());
            }
        }

        @NonNull
        @Override
        public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_captured_color, parent, false);
            return new ViewHolder(view);
        }

        @Override
        public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
            CapturedColor item = colors.get(position);
            holder.hexText.setText(item.hex.toUpperCase());
            holder.timeText.setText(item.time);

            try {
                int baseColor = Color.parseColor(item.hex);
                GradientDrawable gd = new GradientDrawable(
                        GradientDrawable.Orientation.TL_BR,
                        new int[] {baseColor, Color.BLACK}
                );
                gd.setCornerRadius(dpToPx(holder.itemView.getContext(), 40));
                holder.card.setBackground(gd);
            } catch (Exception e) {
                holder.card.setBackgroundColor(Color.DKGRAY);
            }

            if (holder.btnDelete != null) {
                holder.btnDelete.setOnClickListener(v -> {
                    int pos = holder.getAdapterPosition();
                    if (pos != RecyclerView.NO_POSITION && deleteListener != null) {
                        deleteListener.onDelete(colors.get(pos), pos);
                    }
                });
            }
        }

        @Override
        public int getItemCount() {
            return colors.size();
        }

        private float dpToPx(android.content.Context context, int dp) {
            return dp * context.getResources().getDisplayMetrics().density;
        }

        static class ViewHolder extends RecyclerView.ViewHolder {
            TextView hexText, timeText;
            CardView card;
            ImageView btnDelete;

            ViewHolder(View view) {
                super(view);
                hexText = view.findViewById(R.id.text_hex);
                timeText = view.findViewById(R.id.text_time);
                card = view.findViewById(R.id.card_color);
                btnDelete = view.findViewById(R.id.btn_delete_color);
            }
        }
    }
}
