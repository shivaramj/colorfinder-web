package com.example.colorfinder2;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Color;

import org.tensorflow.lite.Interpreter;

import java.io.FileInputStream;
import java.io.IOException;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.util.ArrayList;
import java.util.List;

public class PaletteGeneratorJava {
    private final Context context;
    private Interpreter interpreter = null;

    public PaletteGeneratorJava(Context context) {
        this.context = context;
        try {
            MappedByteBuffer buf = loadModelFile("mobilenet_v2_1.0_224.tflite");
            if (buf != null) interpreter = new Interpreter(buf);
        } catch (Exception e) {
            interpreter = null;
        }
    }

    private MappedByteBuffer loadModelFile(String filename) throws IOException {
        try {
            android.content.res.AssetFileDescriptor afd = context.getAssets().openFd(filename);
            FileInputStream inputStream = new FileInputStream(afd.getFileDescriptor());
            FileChannel channel = inputStream.getChannel();
            long start = afd.getStartOffset();
            long length = afd.getLength();
            return channel.map(FileChannel.MapMode.READ_ONLY, start, length);
        } catch (IOException e) {
            return null;
        }
    }

    public String classify(Bitmap bitmap) {
        if (interpreter != null) {
            try {
                int inputSize = 224;
                Bitmap scaled = Bitmap.createScaledBitmap(bitmap, inputSize, inputSize, true);
                float[][][][] input = new float[1][inputSize][inputSize][3];
                for (int y = 0; y < inputSize; y++) {
                    for (int x = 0; x < inputSize; x++) {
                        int px = scaled.getPixel(x, y);
                        input[0][y][x][0] = ((Color.red(px) / 255.0f) - 0.5f) * 2f;
                        input[0][y][x][1] = ((Color.green(px) / 255.0f) - 0.5f) * 2f;
                        input[0][y][x][2] = ((Color.blue(px) / 255.0f) - 0.5f) * 2f;
                    }
                }
                float[][] output = new float[1][1001];
                interpreter.run(input, output);
                int topIdx = -1;
                float best = Float.NEGATIVE_INFINITY;
                for (int i = 0; i < output[0].length; i++) {
                    if (output[0][i] > best) { best = output[0][i]; topIdx = i; }
                }
                String label = loadLabel(topIdx);
                return mapToCoarse(label);
            } catch (Exception e) {
                // fall back
            }
        }
        int avg = averageColor(bitmap);
        return heuristicLabel(avg);
    }

    private String loadLabel(int index) {
        try {
            List<String> labels = new ArrayList<>();
            java.io.BufferedReader br = new java.io.BufferedReader(new java.io.InputStreamReader(context.getAssets().open("labels.txt")));
            String line;
            while ((line = br.readLine()) != null) labels.add(line);
            br.close();
            if (index >= 0 && index < labels.size()) return labels.get(index);
            return "unknown";
        } catch (Exception e) {
            return "unknown";
        }
    }

    private String mapToCoarse(String rawLabel) {
        String l = rawLabel == null ? "" : rawLabel.toLowerCase();
        if (containsAny(l, "tree", "forest", "plant", "flower", "leaf")) return "nature";
        if (containsAny(l, "food", "pizza", "dish", "apple", "cake")) return "food";
        if (containsAny(l, "computer", "phone", "screen", "keyboard", "microchip")) return "technology";
        if (containsAny(l, "building", "street", "urban", "bridge", "city")) return "urban";
        if (containsAny(l, "person", "man", "woman", "child")) return "people";
        return "abstract";
    }

    private boolean containsAny(String l, String... parts) {
        for (String p: parts) if (l.contains(p)) return true;
        return false;
    }

    private int averageColor(Bitmap bitmap) {
        long rSum=0,gSum=0,bSum=0;
        int step = Math.max(1, Math.min(bitmap.getWidth(), bitmap.getHeight())/50);
        long count=0;
        for (int y=0; y<bitmap.getHeight(); y+=step) {
            for (int x=0; x<bitmap.getWidth(); x+=step) {
                int p = bitmap.getPixel(x,y);
                rSum += Color.red(p);
                gSum += Color.green(p);
                bSum += Color.blue(p);
                count++;
            }
        }
        if (count==0) return Color.BLACK;
        return Color.rgb((int)(rSum/count),(int)(gSum/count),(int)(bSum/count));
    }

    private String heuristicLabel(int colorInt) {
        int r = Color.red(colorInt), g = Color.green(colorInt), b = Color.blue(colorInt);
        if (g>r && g>b) return "nature";
        if (r>g && r>b) return "food";
        if (b>r && b>g) return "technology";
        if (r>=100 && r<=200 && g>=100 && g<=200 && b>=100 && b<=200) return "urban";
        return "abstract";
    }

    public List<Integer> extractDominantColors(Bitmap bitmap, int k) {
        List<int[]> pixels = new ArrayList<>();
        int step = Math.max(1, Math.min(bitmap.getWidth(), bitmap.getHeight())/150);
        for (int y=0; y<bitmap.getHeight(); y+=step) {
            for (int x=0; x<bitmap.getWidth(); x+=step) {
                int p = bitmap.getPixel(x,y);
                pixels.add(new int[]{Color.red(p), Color.green(p), Color.blue(p)});
            }
        }
        List<Integer> out = new ArrayList<>();
        if (pixels.isEmpty()) { out.add(Color.BLACK); return out; }

        double[][] centers = new double[k][3];
        for (int i=0;i<k;i++) {
            int[] pix = pixels.get(i % pixels.size());
            centers[i][0] = pix[0]; centers[i][1] = pix[1]; centers[i][2] = pix[2];
        }

        for (int iter=0; iter<8; iter++) {
            List<List<int[]>> clusters = new ArrayList<>();
            for (int i=0;i<k;i++) clusters.add(new ArrayList<>());
            for (int[] p : pixels) {
                int best=0; double bestDist=Double.MAX_VALUE;
                for (int i=0;i<k;i++) {
                    double d = distance(p, centers[i]);
                    if (d < bestDist) { bestDist = d; best = i; }
                }
                clusters.get(best).add(p);
            }
            for (int i=0;i<k;i++) {
                List<int[]> cluster = clusters.get(i);
                if (!cluster.isEmpty()) {
                    double r=0,g=0,b=0;
                    for (int[] p: cluster) { r+=p[0]; g+=p[1]; b+=p[2]; }
                    centers[i][0]=r/cluster.size(); centers[i][1]=g/cluster.size(); centers[i][2]=b/cluster.size();
                }
            }
        }

        for (int i=0;i<k;i++) {
            out.add(Color.rgb((int)centers[i][0], (int)centers[i][1], (int)centers[i][2]));
        }
        return out;
    }

    private double distance(int[] p, double[] c) {
        double dr = p[0]-c[0]; double dg = p[1]-c[1]; double db = p[2]-c[2];
        return Math.sqrt(dr*dr+dg*dg+db*db);
    }
}
