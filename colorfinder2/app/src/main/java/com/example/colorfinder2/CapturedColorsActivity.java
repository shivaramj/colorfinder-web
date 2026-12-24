package com.example.colorfinder2;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import org.json.JSONArray;
import org.json.JSONObject;
import com.example.colorfinder2.network.ApiClient;
import com.example.colorfinder2.network.ApiService;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

public class CapturedColorsActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_captured_colors);

        RecyclerView recyclerView = findViewById(R.id.recycler_captured_colors);
        recyclerView.setLayoutManager(new GridLayoutManager(this, 2));

        List<CapturedColor> colorList = new ArrayList<>();
        CapturedColorsAdapter adapter = new CapturedColorsAdapter(colorList);
        recyclerView.setAdapter(adapter);
        fetchCapturedColorsFromServer(adapter);

    }

    private int getCurrentUserId() {
        SharedPreferences userPrefs = getSharedPreferences("USER_PREFS", Context.MODE_PRIVATE);
        return userPrefs.getInt("id", 0);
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
                        obj.getString("hex"),
                        obj.getString("time")
                ));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        
        // If empty, add some placeholders to show it works
        if (list.isEmpty()) {
            list.add(new CapturedColor("#6750A4", "10:45 AM"));
            list.add(new CapturedColor("#1F6534", "YESTERDAY"));
        }
        
        return list;
    }

    private void fetchCapturedColorsFromServer(CapturedColorsAdapter adapter) {
        int userId = getCurrentUserId();
        if (userId <= 0) {
            runOnUiThread(() -> adapter.updateList(new ArrayList<>()));
            return;
        }
        ApiService api = ApiClient.getRetrofit().create(ApiService.class);
        api.getColors(userId).enqueue(new retrofit2.Callback<com.example.colorfinder2.network.models.ColorsResponse>() {
            @Override
            public void onResponse(retrofit2.Call<com.example.colorfinder2.network.models.ColorsResponse> call, retrofit2.Response<com.example.colorfinder2.network.models.ColorsResponse> response) {
                com.example.colorfinder2.network.models.ColorsResponse cr = response.body();
                if (cr != null && cr.success && cr.colors != null) {
                    List<CapturedColor> list = new ArrayList<>();
                    for (com.example.colorfinder2.network.models.ColorsResponse.ColorItem ci : cr.colors) {
                        list.add(new CapturedColor(ci.hex, ci.time));
                    }
                    runOnUiThread(() -> adapter.updateList(list));
                } else {
                    runOnUiThread(() -> adapter.updateList(loadColorHistory()));
                }
            }

            @Override
            public void onFailure(retrofit2.Call<com.example.colorfinder2.network.models.ColorsResponse> call, Throwable t) {
                runOnUiThread(() -> adapter.updateList(loadColorHistory()));
            }
        });
    }

    private static class CapturedColor {
        String hex;
        String time;

        CapturedColor(String hex, String time) {
            this.hex = hex;
            this.time = time;
        }
    }

    private static class CapturedColorsAdapter extends RecyclerView.Adapter<CapturedColorsAdapter.ViewHolder> {
        private final List<CapturedColor> colors;

        CapturedColorsAdapter(List<CapturedColor> colors) {
            this.colors = colors;
        }

        void updateList(List<CapturedColor> newList) {
            colors.clear();
            colors.addAll(newList);
            notifyDataSetChanged();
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
            ViewHolder(View view) {
                super(view);
                hexText = view.findViewById(R.id.text_hex);
                timeText = view.findViewById(R.id.text_time);
                card = view.findViewById(R.id.card_color);
            }
        }
    }
}
