package com.example.colorfinder2;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Bitmap.Config;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PorterDuff;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.drawable.GradientDrawable;
import android.media.Image;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.DisplayMetrics;
import android.util.Log;
import android.util.Size;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.OptIn;
import androidx.camera.core.Camera;
import androidx.camera.core.CameraControl;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.ExperimentalGetImage;
import androidx.camera.core.ImageAnalysis;
import androidx.camera.core.ImageProxy;
import androidx.camera.core.ImageCapture;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.Fragment;

import com.google.android.material.tabs.TabLayout;
import com.google.common.util.concurrent.ListenableFuture;

import java.nio.ByteBuffer;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class CameraFragment extends Fragment {
    private static final String TAG = "CameraFragment";
    private static final int REQUEST_CODE_PERMISSIONS = 10;
    private static final String[] REQUIRED_PERMISSIONS = { Manifest.permission.CAMERA };

    // UI
    private PreviewView previewView;
    private View reticle;
    private LinearLayout colorPreviewPanel;
    private View colorPreview;
    private TextView hexCodeText;
    private LinearLayout recentColorsPanel;
    private TabLayout colorPatternToggle;
    private ImageView captureButton;
    private ImageButton galleryButton;
    private ImageButton flashButton;
    private LinearLayout patternControls;
    private TabLayout patternStyleTabs;
    private SeekBar zoomSlider;
    private ImageView patternPreview;

    // CameraX
    private ListenableFuture<ProcessCameraProvider> cameraProviderFuture;
    private Camera camera;
    private CameraControl cameraControl;
    private ImageCapture imageCapture;
    private ImageAnalysis imageAnalysis;

    // state
    private final List<Integer> recentColors = new ArrayList<>();
    private int capturedColor = Color.WHITE;
    private Bitmap capturedPattern;
    private volatile float currentZoom = 1.0f; // 0.5..5.0
    private int currentPatternIndex = 0; // index of chosen pattern style

    // callbacks (keep untouched)
    private ColorCaptureListener colorCaptureListener;
    private PatternCaptureListener patternCaptureListener;

    public interface ColorCaptureListener { void onColorCaptured(int color); }
    public interface PatternCaptureListener { void onPatternCaptured(Bitmap pattern); }

    // threading and drawing
    private ExecutorService analyzerExecutor;
    private final Paint sharedPaint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
    private final Matrix shaderMatrix = new Matrix();

    // processing params
    private final Size targetProcessingSize = new Size(480, 640); // downsample target for analysis
    private final long minFrameIntervalMs = 16; // approx 60fps budget
    private long lastProcessTimestamp = 0L;

    // pattern enumerations (these correspond to icons in UI)
    private static final int PATTERN_MIRROR = 0;
    private static final int PATTERN_KALEIDO = 1;
    private static final int PATTERN_HONEYCOMB = 2;
    private static final int PATTERN_DIAMOND = 3;
    private static final int PATTERN_GRID = 4;

    @Override
    public void onAttach(@NonNull Context context) {
        super.onAttach(context);
        if (context instanceof ColorCaptureListener) colorCaptureListener = (ColorCaptureListener) context;
        if (context instanceof PatternCaptureListener) patternCaptureListener = (PatternCaptureListener) context;
    }

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        View root = inflater.inflate(R.layout.fragment_camera_v2, container, false);

        previewView = root.findViewById(R.id.preview_view);
        reticle = root.findViewById(R.id.reticle);
        colorPreviewPanel = root.findViewById(R.id.color_preview_panel);
        colorPreview = root.findViewById(R.id.color_preview);
        hexCodeText = root.findViewById(R.id.hex_code_text);
        recentColorsPanel = root.findViewById(R.id.recent_colors_panel);
        colorPatternToggle = root.findViewById(R.id.color_pattern_toggle);
        captureButton = root.findViewById(R.id.capture_button);
        flashButton = root.findViewById(R.id.flash_button);
        patternControls = root.findViewById(R.id.pattern_controls);
        patternStyleTabs = root.findViewById(R.id.pattern_style_tabs);
        zoomSlider = root.findViewById(R.id.zoom_slider);
        patternPreview = root.findViewById(R.id.pattern_preview);

        analyzerExecutor = Executors.newSingleThreadExecutor();

        setupUI(root);

        // hide bottom nav if MainActivity supports it
        if (getActivity() instanceof MainActivity) {
            try { ((MainActivity) getActivity()).setBottomNavigationVisibility(View.GONE); } catch (Exception ignored) {}
        }

        if (allPermissionsGranted()) startCamera();
        else requestPermissions(REQUIRED_PERMISSIONS, REQUEST_CODE_PERMISSIONS);

        return root;
    }

    @Override
    public void onDestroyView() {
        super.onDestroyView();
        if (analyzerExecutor != null) analyzerExecutor.shutdownNow();
        if (capturedPattern != null && !capturedPattern.isRecycled()) {
            capturedPattern.recycle();
            capturedPattern = null;
        }
        if (getActivity() instanceof MainActivity) {
            try { ((MainActivity) getActivity()).setBottomNavigationVisibility(View.VISIBLE); } catch (Exception ignored) {}
        }
    }

    private void setupUI(View root) {
        // capture button
        if (captureButton != null) {
            captureButton.setOnClickListener(v -> {
                if (colorPatternToggle != null && colorPatternToggle.getSelectedTabPosition() == 0) captureColor();
                else capturePattern();
            });
        }

        // patternControls style: rounded + translucent background to match Adobe look
        if (patternControls != null) {
            GradientDrawable bg = new GradientDrawable();
            bg.setCornerRadius(dpToPx(28));
            bg.setColor(Color.argb(220, 28, 28, 28)); // dark translucent bar
            patternControls.setBackground(bg);
            patternControls.setPadding((int)dpToPx(10), (int)dpToPx(8), (int)dpToPx(10), (int)dpToPx(8));
            patternControls.setElevation(dpToPx(6));
        }

        // initialize top tabs: two tabs (Color / Pattern) must already be in layout; only add pattern styles
        if (patternStyleTabs != null && patternStyleTabs.getTabCount() == 0) {
            // icons/text: Mirror, Kaleido (wedge), Honeycomb (hex), Diamond, Grid
            patternStyleTabs.addTab(patternStyleTabs.newTab().setText("Mirror"));
            patternStyleTabs.addTab(patternStyleTabs.newTab().setText("Kaleido"));
            patternStyleTabs.addTab(patternStyleTabs.newTab().setText("Hex"));
            patternStyleTabs.addTab(patternStyleTabs.newTab().setText("Diamond"));
            patternStyleTabs.addTab(patternStyleTabs.newTab().setText("Grid"));

            patternStyleTabs.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
                @Override public void onTabSelected(TabLayout.Tab tab) {
                    currentPatternIndex = tab != null ? tab.getPosition() : 0;
                }
                @Override public void onTabUnselected(TabLayout.Tab tab) {}
                @Override public void onTabReselected(TabLayout.Tab tab) {}
            });

            // default select Mirror (position 0)
            patternStyleTabs.post(() -> {
                if (patternStyleTabs.getTabAt(0) != null) patternStyleTabs.getTabAt(0).select();
            });
        }

        // zoom slider
        if (zoomSlider != null) {
            zoomSlider.setMax(100);
            zoomSlider.setProgress(20);
            zoomSlider.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
                @Override public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                    currentZoom = 0.6f + (progress / 100f) * 3.5f; // limited range for stable tiles
                }
                @Override public void onStartTrackingTouch(SeekBar seekBar) {}
                @Override public void onStopTrackingTouch(SeekBar seekBar) {}
            });
        }

        // color/pattern toggle -> show/hide patternControls and preview
        if (colorPatternToggle != null) {
            colorPatternToggle.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
                @Override public void onTabSelected(TabLayout.Tab tab) {
                    boolean patternMode = tab != null && tab.getPosition() == 1;
                    if (patternControls != null) patternControls.setVisibility(patternMode ? View.VISIBLE : View.GONE);
                    if (patternPreview != null) patternPreview.setVisibility(patternMode ? View.VISIBLE : View.GONE);
                    if (recentColorsPanel != null) recentColorsPanel.setVisibility(patternMode ? View.GONE : View.VISIBLE);
                    if (reticle != null) reticle.setVisibility(patternMode ? View.GONE : View.VISIBLE);
                    if (colorPreviewPanel != null) colorPreviewPanel.setVisibility(patternMode ? View.GONE : View.VISIBLE);
                }
                @Override public void onTabUnselected(TabLayout.Tab tab) {}
                @Override public void onTabReselected(TabLayout.Tab tab) {}
            });
        }
    }

    private float dpToPx(float dp) {
        DisplayMetrics dm = getResources().getDisplayMetrics();
        return dp * (dm.densityDpi / 160f);
    }

    private boolean allPermissionsGranted() {
        for (String p : REQUIRED_PERMISSIONS)
            if (ContextCompat.checkSelfPermission(requireContext(), p) != PackageManager.PERMISSION_GRANTED)
                return false;
        return true;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_CODE_PERMISSIONS) {
            if (allPermissionsGranted()) {
                startCamera();
            } else {
                Toast.makeText(requireContext(), "Camera permission is required for live color detection", Toast.LENGTH_LONG).show();
            }
        }
    }

    private void startCamera() {
        cameraProviderFuture = ProcessCameraProvider.getInstance(requireContext());
        cameraProviderFuture.addListener(() -> {
            try {
                ProcessCameraProvider provider = cameraProviderFuture.get();
                bindCameraUseCases(provider);
            } catch (ExecutionException | InterruptedException e) {
                Log.e(TAG, "camera provider error", e);
            }
        }, ContextCompat.getMainExecutor(requireContext()));
    }

    private void bindCameraUseCases(@NonNull ProcessCameraProvider provider) {
        try {
            Preview preview = new Preview.Builder().build();
            CameraSelector selector = new CameraSelector.Builder().requireLensFacing(CameraSelector.LENS_FACING_BACK).build();
            imageCapture = new ImageCapture.Builder().build();

            imageAnalysis = new ImageAnalysis.Builder()
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .setTargetResolution(targetProcessingSize)
                    .build();

            imageAnalysis.setAnalyzer(analyzerExecutor, this::analyzeImageProxy);

            preview.setSurfaceProvider(previewView.getSurfaceProvider());
            provider.unbindAll();
            camera = provider.bindToLifecycle(this, selector, preview, imageCapture, imageAnalysis);
            if (camera != null) cameraControl = camera.getCameraControl();
        } catch (Exception ex) {
            Log.e(TAG, "bindCameraUseCases failed", ex);
        }
    }

    @OptIn(markerClass = ExperimentalGetImage.class)
    private void analyzeImageProxy(ImageProxy imageProxy) {
        long now = SystemClock.elapsedRealtime();
        if (now - lastProcessTimestamp < minFrameIntervalMs) {
            imageProxy.close();
            return;
        }
        lastProcessTimestamp = now;

        Image image = imageProxy.getImage();
        if (image == null) { imageProxy.close(); return; }

        // convert YUV -> downsampled bitmap
        final Bitmap small = yuvToBitmapDownsampled(imageProxy, targetProcessingSize.getWidth(), targetProcessingSize.getHeight());
        imageProxy.close();
        if (small == null) return;

        boolean colorMode = colorPatternToggle != null && colorPatternToggle.getSelectedTabPosition() == 0;
        if (colorMode) {
            // quick center sample for live color preview
            try {
                int px = Math.max(0, small.getWidth() / 2);
                int py = Math.max(0, small.getHeight() / 2);
                capturedColor = small.getPixel(px, py);
            } catch (Exception e) {
                capturedColor = Color.WHITE;
            }
            if (patternPreview != null) patternPreview.post(this::updateLiveColorPreview);
            small.recycle();
            return;
        }

        // pattern mode: produce a pattern sized to preview view
        final int outW = Math.max(1, patternPreview != null ? patternPreview.getWidth() : 1);
        final int outH = Math.max(1, patternPreview != null ? patternPreview.getHeight() : 1);

        final Bitmap src = small;
        analyzerExecutor.submit(() -> {
            try {
                Bitmap pattern = generatePatternForMode(src, outW, outH, currentZoom, currentPatternIndex);
                // free source
                if (src != null && !src.isRecycled()) src.recycle();

                if (pattern == null) return;
                patternPreview.post(() -> {
                    try {
                        if (capturedPattern != null && !capturedPattern.isRecycled()) capturedPattern.recycle();
                    } catch (Exception ignored) {}
                    capturedPattern = pattern;
                    patternPreview.setImageBitmap(pattern);
                });
            } catch (Exception ex) {
                Log.e(TAG, "pattern generation error", ex);
                if (src != null && !src.isRecycled()) src.recycle();
            }
        });
    }

    // ---------- Pattern generator (single entry point) ----------
    private Bitmap generatePatternForMode(Bitmap source, int viewW, int viewH, float zoom, int modeIndex) {
        if (source == null || viewW <= 0 || viewH <= 0) return null;

        // choose sampling tile size relative to the smaller source dimension and zoom
        int srcMin = Math.min(source.getWidth(), source.getHeight());
        // base density: tweak to balance detail vs performance
        int tileBase = Math.max(64, srcMin / 4);
        int tileSize = Math.max(48, Math.min(srcMin, (int) (tileBase * (1.0f / Math.max(0.0001f, zoom)) )));

        // center-crop sample tile
        int sx = Math.max(0, (source.getWidth() - tileSize) / 2);
        int sy = Math.max(0, (source.getHeight() - tileSize) / 2);
        Bitmap tile;
        try { tile = Bitmap.createBitmap(source, sx, sy, tileSize, tileSize); }
        catch (Exception e) { tile = Bitmap.createScaledBitmap(source, tileSize, tileSize, true); }

        Bitmap out = Bitmap.createBitmap(viewW, viewH, Config.ARGB_8888);
        Canvas canvas = new Canvas(out);
        canvas.drawColor(Color.TRANSPARENT, PorterDuff.Mode.CLEAR);

        switch (modeIndex) {
            case PATTERN_MIRROR:
                applyMirrorGrid(canvas, tile, viewW, viewH, zoom);
                break;

            case PATTERN_KALEIDO:
                applyKaleidoscope(canvas, tile, viewW, viewH, zoom, 6); // 6-fold kaleido (like Adobe)
                break;

            case PATTERN_HONEYCOMB:
                applyHoneycomb(canvas, tile, viewW, viewH, zoom);
                break;

            case PATTERN_DIAMOND:
                applyDiamondTessellation(canvas, tile, viewW, viewH, zoom);
                break;

            case PATTERN_GRID:
                applySimpleGrid(canvas, tile, viewW, viewH, zoom);
                break;

            default:
                applySimpleGrid(canvas, tile, viewW, viewH, zoom);
                break;
        }

        // cleanup
        if (tile != null && !tile.isRecycled()) {
            try { tile.recycle(); } catch (Exception ignored) {}
        }
        return out;
    }

    // ---------- Tiles & mode implementations ----------

    // Mirror: simple mirrored shader fill (MIRROR tile mode) but with quad reflections for stronger effect
    private void applyMirrorGrid(Canvas canvas, Bitmap tile, int W, int H, float zoom) {
        if (tile == null) return;
        BitmapShader shader = new BitmapShader(tile, Shader.TileMode.MIRROR, Shader.TileMode.MIRROR);
        float scale = Math.max(0.2f, 1.0f / Math.max(0.0001f, zoom));
        shaderMatrix.reset();
        shaderMatrix.postScale(scale, scale, W/2f, H/2f);
        shader.setLocalMatrix(shaderMatrix);
        sharedPaint.setShader(shader);

        // Do a quad tiled mirror: divide into 4 quadrants and flip to get strong mirrored center
        float w2 = W / 2f, h2 = H / 2f;
        // top-left
        canvas.save();
        canvas.clipRect(0, 0, w2, h2);
        canvas.drawRect(0, 0, w2, h2, sharedPaint);
        canvas.restore();

        // top-right mirrored horizontally
        canvas.save();
        canvas.translate(W, 0);
        canvas.scale(-1f, 1f, 0f, 0f); // flip horizontally
        canvas.clipRect(0, 0, w2, h2);
        canvas.drawRect(0, 0, w2, h2, sharedPaint);
        canvas.restore();

        // bottom-left mirrored vertically
        canvas.save();
        canvas.translate(0, H);
        canvas.scale(1f, -1f, 0f, 0f);
        canvas.clipRect(0, 0, w2, h2);
        canvas.drawRect(0, 0, w2, h2, sharedPaint);
        canvas.restore();

        // bottom-right mirrored both
        canvas.save();
        canvas.translate(W, H);
        canvas.scale(-1f, -1f, 0f, 0f);
        canvas.clipRect(0, 0, w2, h2);
        canvas.drawRect(0, 0, w2, h2, sharedPaint);
        canvas.restore();

        sharedPaint.setShader(null);
    }

    // Kaleidoscope: draw wedge and rotate it repeatedly; use clipping to wedge shape
    private void applyKaleidoscope(Canvas canvas, Bitmap tile, int W, int H, float zoom, int foldCount) {
        if (tile == null) return;
        // build shader (repeat) and scale appropriately
        BitmapShader shader = new BitmapShader(tile, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT);
        float scale = Math.max(0.2f, 1.0f / Math.max(0.0001f, zoom));
        shaderMatrix.reset();
        shaderMatrix.postScale(scale, scale, W/2f, H/2f);
        shader.setLocalMatrix(shaderMatrix);
        sharedPaint.setShader(shader);

        // Use polar wedge (triangle) centered at canvas center
        float cx = W / 2f, cy = H / 2f;
        float radius = Math.max(W, H) * 0.8f;
        double wedge = 2.0 * Math.PI / foldCount;
        Path wedgePath = new Path();
        wedgePath.moveTo(cx, cy);
        wedgePath.lineTo(cx + (float)(radius * Math.cos(-wedge/2.0)), cy + (float)(radius * Math.sin(-wedge/2.0)));
        wedgePath.lineTo(cx + (float)(radius * Math.cos(wedge/2.0)), cy + (float)(radius * Math.sin(wedge/2.0)));
        wedgePath.close();

        // draw each rotated wedge; alternate reflections for classic kaleido
        for (int i = 0; i < foldCount; i++) {
            canvas.save();
            canvas.rotate((float)(i * 360.0 / foldCount), cx, cy);
            if ((i % 2) == 1) {
                // reflect odd wedges to produce mirror fold
                canvas.scale(-1f, 1f, cx, cy);
            }
            canvas.clipPath(wedgePath);
            canvas.drawRect(0, 0, W, H, sharedPaint);
            canvas.restore();
        }
        sharedPaint.setShader(null);
    }

    // Honeycomb: hexagonal tiling (pointy-top), each hex cell filled by shader
    private void applyHoneycomb(Canvas canvas, Bitmap tile, int W, int H, float zoom) {
        if (tile == null) return;
        BitmapShader shader = new BitmapShader(tile, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT);
        float scale = Math.max(0.25f, 1.0f / Math.max(0.0001f, zoom));
        shaderMatrix.reset();
        shaderMatrix.postScale(scale, scale);
        shader.setLocalMatrix(shaderMatrix);
        sharedPaint.setShader(shader);

        // hex cell parameters (pointy-top hexagon)
        float s = Math.max(24f, Math.min(W, H) / 10f); // side length
        s = s * (1.0f / Math.max(0.0001f, zoom)); // zoom influences spacing
        float hexW = (float)(Math.sqrt(3) * s);
        float hexH = 2f * s;
        float vert = 0.75f * hexH;
        int cols = (int)Math.ceil(W / hexW) + 3;
        int rows = (int)Math.ceil(H / vert) + 3;

        // precompute hexagon path centered at 0,0
        Path hex = new Path();
        for (int i = 0; i < 6; i++) {
            double angle = Math.PI / 3.0 * i + Math.PI / 6.0; // pointy top adjust
            float px = (float)(Math.cos(angle) * s);
            float py = (float)(Math.sin(angle) * s);
            if (i == 0) hex.moveTo(px, py); else hex.lineTo(px, py);
        }
        hex.close();

        // tile hexes
        float startX = -hexW * 1.5f;
        float startY = -hexH;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                float x = startX + c * hexW + (r % 2 == 0 ? 0 : hexW / 2f);
                float y = startY + r * vert;
                canvas.save();
                canvas.translate(x + W/2f - (cols*hexW)/2f, y + H/8f);
                canvas.clipPath(hex);
                canvas.drawRect(-s*2f, -s*2f, s*4f, s*4f, sharedPaint); // ensure shader covers hex
                canvas.restore();
            }
        }

        sharedPaint.setShader(null);
    }

    // Diamond tessellation: rotated squares / rhombus tiling achieved using a diamond clip
    private void applyDiamondTessellation(Canvas canvas, Bitmap tile, int W, int H, float zoom) {
        if (tile == null) return;
        // use MIRROR in both directions for richer repeating
        BitmapShader shader = new BitmapShader(tile, Shader.TileMode.MIRROR, Shader.TileMode.MIRROR);
        float scale = Math.max(0.2f, 1.0f / Math.max(0.0001f, zoom));
        shaderMatrix.reset();
        shaderMatrix.postScale(scale, scale, W/2f, H/2f);
        shader.setLocalMatrix(shaderMatrix);
        sharedPaint.setShader(shader);

        float cell = Math.max(48f, Math.min(W, H) / 8f) * (1f / Math.max(0.0001f, zoom));
        int cols = (int) Math.ceil(W / cell) + 2;
        int rows = (int) Math.ceil(H / cell) + 2;

        // diamond path centered at half cell
        Path diamond = new Path();
        diamond.moveTo(cell/2f, 0);
        diamond.lineTo(cell, cell/2f);
        diamond.lineTo(cell/2f, cell);
        diamond.lineTo(0, cell/2f);
        diamond.close();

        for (int r = -1; r < rows; r++) {
            for (int c = -1; c < cols; c++) {
                float x = c * cell;
                float y = r * cell;
                canvas.save();
                canvas.translate(x + (W - cols*cell)/2f, y + (H - rows*cell)/2f);
                canvas.clipPath(diamond);
                canvas.drawRect(0, 0, cell, cell, sharedPaint);
                canvas.restore();
            }
        }
        sharedPaint.setShader(null);
    }

    // Simple grid: tiled repeat of the sample tile with optional mirror
    private void applySimpleGrid(Canvas canvas, Bitmap tile, int W, int H, float zoom) {
        if (tile == null) return;
        BitmapShader shader = new BitmapShader(tile, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT);
        float scale = Math.max(0.25f, 1.0f / Math.max(0.0001f, zoom));
        shaderMatrix.reset();
        shaderMatrix.postScale(scale, scale);
        shader.setLocalMatrix(shaderMatrix);
        sharedPaint.setShader(shader);

        canvas.drawRect(0, 0, W, H, sharedPaint);

        sharedPaint.setShader(null);
    }

    // ---------- Efficient YUV (ImageProxy) -> Bitmap downsample ----------
    @OptIn(markerClass = ExperimentalGetImage.class)
    private Bitmap yuvToBitmapDownsampled(ImageProxy imageProxy, int dstW, int dstH) {
        try {
            Image image = imageProxy.getImage();
            if (image == null) return null;

            Image.Plane[] planes = image.getPlanes();
            if (planes == null || planes.length < 3) return null;

            ByteBuffer yBuf = planes[0].getBuffer();
            ByteBuffer uBuf = planes[1].getBuffer();
            ByteBuffer vBuf = planes[2].getBuffer();

            int srcW = imageProxy.getWidth();
            int srcH = imageProxy.getHeight();

            byte[] yBytes = new byte[yBuf.remaining()]; yBuf.get(yBytes);
            byte[] uBytes = new byte[uBuf.remaining()]; uBuf.get(uBytes);
            byte[] vBytes = new byte[vBuf.remaining()]; vBuf.get(vBytes);

            int rowStrideU = planes[1].getRowStride();
            int pixelStrideU = planes[1].getPixelStride();

            Bitmap out = Bitmap.createBitmap(dstW, dstH, Config.ARGB_8888);
            int[] outPixels = new int[dstW * dstH];

            for (int y = 0; y < dstH; y++) {
                int srcY = Math.min(srcH - 1, (int) ((y / (float) dstH) * srcH));
                for (int x = 0; x < dstW; x++) {
                    int srcX = Math.min(srcW - 1, (int) ((x / (float) dstW) * srcW));
                    int yIndex = srcY * srcW + srcX;
                    int Y = (yIndex < yBytes.length) ? (yBytes[yIndex] & 0xFF) : 0;

                    int chromaX = srcX / 2;
                    int chromaY = srcY / 2;
                    int uvIndex = chromaY * rowStrideU + chromaX * pixelStrideU;

                    int U = 128, V = 128;
                    if (uvIndex >= 0 && uvIndex < uBytes.length && uvIndex < vBytes.length) {
                        U = uBytes[uvIndex] & 0xFF;
                        V = vBytes[uvIndex] & 0xFF;
                    }

                    int c = Y - 16;
                    int d = U - 128;
                    int e = V - 128;

                    int r = (298 * c + 409 * e + 128) >> 8;
                    int g = (298 * c - 100 * d - 208 * e + 128) >> 8;
                    int b = (298 * c + 516 * d + 128) >> 8;

                    r = clamp(r, 0, 255);
                    g = clamp(g, 0, 255);
                    b = clamp(b, 0, 255);

                    outPixels[y * dstW + x] = 0xFF000000 | (r << 16) | (g << 8) | b;
                }
            }
            out.setPixels(outPixels, 0, dstW, 0, 0, dstW, dstH);
            return out;
        } catch (Exception ex) {
            Log.e(TAG, "yuvToBitmapDownsampled failed", ex);
            return null;
        }
    }

    private static int clamp(int v, int a, int b) { if (v < a) return a; if (v > b) return b; return v; }

    // ---------- UI helpers ----------
    private void updateLiveColorPreview() {
        if (colorPreviewPanel == null || colorPreview == null || hexCodeText == null) return;
        colorPreviewPanel.setVisibility(View.VISIBLE);
        colorPreview.setBackgroundColor(capturedColor);
        hexCodeText.setText(String.format("#%06X", (0xFFFFFF & capturedColor)));
    }

    private void captureColor() {
        if (colorCaptureListener != null) colorCaptureListener.onColorCaptured(capturedColor);
        recentColors.add(0, capturedColor);
        if (recentColors.size() > 8) recentColors.remove(recentColors.size() - 1);
        updateRecentColorsUI();
    }

    private void updateRecentColorsUI() {
        if (recentColorsPanel == null) return;
        recentColorsPanel.removeAllViews();
        DisplayMetrics dm = getResources().getDisplayMetrics();
        for (int color : recentColors) {
            View colorView = new View(requireContext());
            int size = (int) dpToPx(32);
            int margin = (int) dpToPx(4);
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(size, size);
            params.setMargins(margin, 0, margin, 0);
            colorView.setLayoutParams(params);

            GradientDrawable drawable = new GradientDrawable();
            drawable.setShape(GradientDrawable.OVAL);
            drawable.setColor(color);
            drawable.setStroke((int) dpToPx(2), Color.WHITE);
            colorView.setBackground(drawable);

            colorView.setOnClickListener(v -> {
                ColorDetailsFragment fragment = ColorDetailsFragment.newInstance(color);
                requireActivity().getSupportFragmentManager().beginTransaction()
                        .replace(R.id.fragment_container, fragment)
                        .addToBackStack(null)
                        .commit();
            });

            recentColorsPanel.addView(colorView);
        }
    }

    private void capturePattern() {
        if (patternCaptureListener != null && capturedPattern != null) patternCaptureListener.onPatternCaptured(capturedPattern);
        else if (patternCaptureListener != null) Toast.makeText(requireContext(), "Pattern not ready yet", Toast.LENGTH_SHORT).show();
    }
}
