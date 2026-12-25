package com.example.colorfinder2;

import android.app.Activity;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

/**
 * Applies system bar (status + navigation bar) insets padding to the Activity root
 * so Android 15 (targetSdk 35) edge-to-edge mode never overlaps headers or bottom bars.
 */
public final class EdgeToEdgeHelper {
    private EdgeToEdgeHelper() {}

    public static void apply(Activity activity) {
        View root = activity.findViewById(android.R.id.content);
        if (root == null) return;
        final int padL = root.getPaddingLeft();
        final int padT = root.getPaddingTop();
        final int padR = root.getPaddingRight();
        final int padB = root.getPaddingBottom();

        ViewCompat.setOnApplyWindowInsetsListener(root, (v, windowInsets) -> {
            Insets bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(padL + bars.left, padT + bars.top, padR + bars.right, padB + bars.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
    }
}
