package com.example.colorfinder2;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;

public class RecentColorsAdapter extends RecyclerView.Adapter<RecentColorsAdapter.ViewHolder> {

    private final Context context;
    private final ArrayList<Integer> recentColors;
    private final ColorNamer colorNamer;

    public RecentColorsAdapter(Context context, ArrayList<Integer> recentColors) {
        this.context = context;
        this.recentColors = recentColors;
        this.colorNamer = new ColorNamer();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_recent_color, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        int color = recentColors.get(position);
        String colorHex = String.format("#%06X", (0xFFFFFF & color));

        holder.colorSwatch.setBackgroundColor(color);
        holder.colorName.setText(colorNamer.getColorName(color));
        holder.colorHex.setText(colorHex);

        holder.copyButton.setOnClickListener(v -> {
            ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData clip = ClipData.newPlainText("Color", colorHex);
            clipboard.setPrimaryClip(clip);
            Toast.makeText(context, colorHex + " copied to clipboard", Toast.LENGTH_SHORT).show();
        });
    }

    @Override
    public int getItemCount() {
        return recentColors.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        public final View colorSwatch;
        public final TextView colorName;
        public final TextView colorHex;
        public final Button copyButton;

        public ViewHolder(View view) {
            super(view);
            colorSwatch = view.findViewById(R.id.color_swatch);
            colorName = view.findViewById(R.id.color_name);
            colorHex = view.findViewById(R.id.color_hex);
            copyButton = view.findViewById(R.id.copy_button);
        }
    }
}
