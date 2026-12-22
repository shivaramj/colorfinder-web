package com.example.colorfinder2;

import android.graphics.Color;

import java.util.ArrayList;
import java.util.List;

public class ColorNamer {

    private List<ColorName> colorList = new ArrayList<>();

    public ColorNamer() {
        // Initialize with a list of common colors
        colorList.add(new ColorName("White", Color.parseColor("#FFFFFF")));
        colorList.add(new ColorName("Black", Color.parseColor("#000000")));
        colorList.add(new ColorName("Red", Color.parseColor("#FF0000")));
        colorList.add(new ColorName("Green", Color.parseColor("#00FF00")));
        colorList.add(new ColorName("Blue", Color.parseColor("#0000FF")));
        colorList.add(new ColorName("Yellow", Color.parseColor("#FFFF00")));
        colorList.add(new ColorName("Cyan", Color.parseColor("#00FFFF")));
        colorList.add(new ColorName("Magenta", Color.parseColor("#FF00FF")));
        colorList.add(new ColorName("Silver", Color.parseColor("#C0C0C0")));
        colorList.add(new ColorName("Gray", Color.parseColor("#808080")));
        colorList.add(new ColorName("Maroon", Color.parseColor("#800000")));
        colorList.add(new ColorName("Olive", Color.parseColor("#808000")));
        colorList.add(new ColorName("Green", Color.parseColor("#008000")));
        colorList.add(new ColorName("Purple", Color.parseColor("#800080")));
        colorList.add(new ColorName("Teal", Color.parseColor("#008080")));
        colorList.add(new ColorName("Navy", Color.parseColor("#000080")));
        colorList.add(new ColorName("Royal Blue", Color.parseColor("#4169E1")));
        // More colors
        colorList.add(new ColorName("IndianRed", Color.parseColor("#CD5C5C")));
        colorList.add(new ColorName("LightCoral", Color.parseColor("#F08080")));
        colorList.add(new ColorName("Salmon", Color.parseColor("#FA8072")));
        colorList.add(new ColorName("DarkSalmon", Color.parseColor("#E9967A")));
        colorList.add(new ColorName("LightSalmon", Color.parseColor("#FFA07A")));
        colorList.add(new ColorName("Crimson", Color.parseColor("#DC143C")));
        colorList.add(new ColorName("FireBrick", Color.parseColor("#B22222")));
        colorList.add(new ColorName("DarkRed", Color.parseColor("#8B0000")));
        colorList.add(new ColorName("Pink", Color.parseColor("#FFC0CB")));
        colorList.add(new ColorName("LightPink", Color.parseColor("#FFB6C1")));
        colorList.add(new ColorName("HotPink", Color.parseColor("#FF69B4")));
        colorList.add(new ColorName("DeepPink", Color.parseColor("#FF1493")));
        colorList.add(new ColorName("MediumVioletRed", Color.parseColor("#C71585")));
        colorList.add(new ColorName("PaleVioletRed", Color.parseColor("#DB7093")));
        colorList.add(new ColorName("LightSalmon", Color.parseColor("#FFA07A")));
        colorList.add(new ColorName("Coral", Color.parseColor("#FF7F50")));
        colorList.add(new ColorName("Tomato", Color.parseColor("#FF6347")));
        colorList.add(new ColorName("OrangeRed", Color.parseColor("#FF4500")));
        colorList.add(new ColorName("DarkOrange", Color.parseColor("#FF8C00")));
        colorList.add(new ColorName("Orange", Color.parseColor("#FFA500")));
        colorList.add(new ColorName("Gold", Color.parseColor("#FFD700")));
        colorList.add(new ColorName("LightYellow", Color.parseColor("#FFFFE0")));
        colorList.add(new ColorName("LemonChiffon", Color.parseColor("#FFFACD")));
        colorList.add(new ColorName("LightGoldenrodYellow", Color.parseColor("#FAFAD2")));
        colorList.add(new ColorName("PapayaWhip", Color.parseColor("#FFEFD5")));
        colorList.add(new ColorName("Moccasin", Color.parseColor("#FFE4B5")));
        colorList.add(new ColorName("PeachPuff", Color.parseColor("#FFDAB9")));
        colorList.add(new ColorName("PaleGoldenrod", Color.parseColor("#EEE8AA")));
        colorList.add(new ColorName("Khaki", Color.parseColor("#F0E68C")));
        colorList.add(new ColorName("DarkKhaki", Color.parseColor("#BDB76B")));
        colorList.add(new ColorName("Lavender", Color.parseColor("#E6E6FA")));
        colorList.add(new ColorName("Thistle", Color.parseColor("#D8BFD8")));
        colorList.add(new ColorName("Plum", Color.parseColor("#DDA0DD")));
        colorList.add(new ColorName("Violet", Color.parseColor("#EE82EE")));
        colorList.add(new ColorName("Orchid", Color.parseColor("#DA70D6")));
        colorList.add(new ColorName("Fuchsia", Color.parseColor("#FF00FF")));
        colorList.add(new ColorName("MediumOrchid", Color.parseColor("#BA55D3")));
        colorList.add(new ColorName("MediumPurple", Color.parseColor("#9370DB")));
        colorList.add(new ColorName("BlueViolet", Color.parseColor("#8A2BE2")));
        colorList.add(new ColorName("DarkViolet", Color.parseColor("#9400D3")));
        colorList.add(new ColorName("DarkOrchid", Color.parseColor("#9932CC")));
        colorList.add(new ColorName("DarkMagenta", Color.parseColor("#8B008B")));
        colorList.add(new ColorName("Indigo", Color.parseColor("#4B0082")));
        colorList.add(new ColorName("SlateBlue", Color.parseColor("#6A5ACD")));
        colorList.add(new ColorName("DarkSlateBlue", Color.parseColor("#483D8B")));
        colorList.add(new ColorName("GreenYellow", Color.parseColor("#ADFF2F")));
        colorList.add(new ColorName("Chartreuse", Color.parseColor("#7FFF00")));
        colorList.add(new ColorName("LawnGreen", Color.parseColor("#7CFC00")));
        colorList.add(new ColorName("Lime", Color.parseColor("#00FF00")));
        colorList.add(new ColorName("LimeGreen", Color.parseColor("#32CD32")));
        colorList.add(new ColorName("PaleGreen", Color.parseColor("#98FB98")));
        colorList.add(new ColorName("LightGreen", Color.parseColor("#90EE90")));
        colorList.add(new ColorName("MediumSpringGreen", Color.parseColor("#00FA9A")));
        colorList.add(new ColorName("SpringGreen", Color.parseColor("#00FF7F")));
        colorList.add(new ColorName("MediumSeaGreen", Color.parseColor("#3CB371")));
        colorList.add(new ColorName("SeaGreen", Color.parseColor("#2E8B57")));
        colorList.add(new ColorName("ForestGreen", Color.parseColor("#228B22")));
        colorList.add(new ColorName("DarkGreen", Color.parseColor("#006400")));
        colorList.add(new ColorName("YellowGreen", Color.parseColor("#9ACD32")));
        colorList.add(new ColorName("OliveDrab", Color.parseColor("#6B8E23")));
        colorList.add(new ColorName("DarkOliveGreen", Color.parseColor("#556B2F")));
        colorList.add(new ColorName("MediumAquamarine", Color.parseColor("#66CDAA")));
        colorList.add(new ColorName("DarkSeaGreen", Color.parseColor("#8FBC8F")));
        colorList.add(new ColorName("LightSeaGreen", Color.parseColor("#20B2AA")));
        colorList.add(new ColorName("DarkCyan", Color.parseColor("#008B8B")));
        colorList.add(new ColorName("Aqua", Color.parseColor("#00FFFF")));
        colorList.add(new ColorName("LightCyan", Color.parseColor("#E0FFFF")));
        colorList.add(new ColorName("PaleTurquoise", Color.parseColor("#AFEEEE")));
        colorList.add(new ColorName("Aquamarine", Color.parseColor("#7FFFD4")));
        colorList.add(new ColorName("Turquoise", Color.parseColor("#40E0D0")));
        colorList.add(new ColorName("MediumTurquoise", Color.parseColor("#48D1CC")));
        colorList.add(new ColorName("DarkTurquoise", Color.parseColor("#00CED1")));
        colorList.add(new ColorName("CadetBlue", Color.parseColor("#5F9EA0")));
        colorList.add(new ColorName("SteelBlue", Color.parseColor("#4682B4")));
        colorList.add(new ColorName("LightSteelBlue", Color.parseColor("#B0C4DE")));
        colorList.add(new ColorName("PowderBlue", Color.parseColor("#B0E0E6")));
        colorList.add(new ColorName("LightBlue", Color.parseColor("#ADD8E6")));
        colorList.add(new ColorName("SkyBlue", Color.parseColor("#87CEEB")));
        colorList.add(new ColorName("LightSkyBlue", Color.parseColor("#87CEFA")));
        colorList.add(new ColorName("DeepSkyBlue", Color.parseColor("#00BFFF")));
        colorList.add(new ColorName("DodgerBlue", Color.parseColor("#1E90FF")));
        colorList.add(new ColorName("CornflowerBlue", Color.parseColor("#6495ED")));
        colorList.add(new ColorName("MediumSlateBlue", Color.parseColor("#7B68EE")));
        colorList.add(new ColorName("RoyalBlue", Color.parseColor("#4169E1")));
        colorList.add(new ColorName("MediumBlue", Color.parseColor("#0000CD")));
        colorList.add(new ColorName("DarkBlue", Color.parseColor("#00008B")));
        colorList.add(new ColorName("MidnightBlue", Color.parseColor("#191970")));
        colorList.add(new ColorName("Cornsilk", Color.parseColor("#FFF8DC")));
        colorList.add(new ColorName("BlanchedAlmond", Color.parseColor("#FFEBCD")));
        colorList.add(new ColorName("Bisque", Color.parseColor("#FFE4C4")));
        colorList.add(new ColorName("NavajoWhite", Color.parseColor("#FFDEAD")));
        colorList.add(new ColorName("Wheat", Color.parseColor("#F5DEB3")));
        colorList.add(new ColorName("BurlyWood", Color.parseColor("#DEB887")));
        colorList.add(new ColorName("Tan", Color.parseColor("#D2B48C")));
        colorList.add(new ColorName("RosyBrown", Color.parseColor("#BC8F8F")));
        colorList.add(new ColorName("SandyBrown", Color.parseColor("#F4A460")));
        colorList.add(new ColorName("Goldenrod", Color.parseColor("#DAA520")));
        colorList.add(new ColorName("DarkGoldenrod", Color.parseColor("#B8860B")));
        colorList.add(new ColorName("Peru", Color.parseColor("#CD853F")));
        colorList.add(new ColorName("Chocolate", Color.parseColor("#D2691E")));
        colorList.add(new ColorName("SaddleBrown", Color.parseColor("#8B4513")));
        colorList.add(new ColorName("Sienna", Color.parseColor("#A0522D")));
        colorList.add(new ColorName("Brown", Color.parseColor("#A52A2A")));
        colorList.add(new ColorName("WhiteSmoke", Color.parseColor("#F5F5F5")));
        colorList.add(new ColorName("Gainsboro", Color.parseColor("#DCDCDC")));
        colorList.add(new ColorName("LightGrey", Color.parseColor("#D3D3D3")));
        colorList.add(new ColorName("DarkGray", Color.parseColor("#A9A9A9")));
        colorList.add(new ColorName("DimGray", Color.parseColor("#696969")));
        colorList.add(new ColorName("LightSlateGray", Color.parseColor("#778899")));
        colorList.add(new ColorName("SlateGray", Color.parseColor("#708090")));
        colorList.add(new ColorName("DarkSlateGray", Color.parseColor("#2F4F4F")));
    }

    public String getColorName(int color) {
        double minDistance = Double.MAX_VALUE;
        String closestName = "Unknown";

        for (ColorName colorName : colorList) {
            double distance = getColorDistance(color, colorName.color);
            if (distance < minDistance) {
                minDistance = distance;
                closestName = colorName.name;
            }
        }

        return closestName;
    }

    private double getColorDistance(int color1, int color2) {
        long r1 = Color.red(color1);
        long g1 = Color.green(color1);
        long b1 = Color.blue(color1);
        long r2 = Color.red(color2);
        long g2 = Color.green(color2);
        long b2 = Color.blue(color2);

        long rmean = (r1 + r2) / 2;
        long r = r1 - r2;
        long g = g1 - g2;
        long b = b1 - b2;

        return Math.sqrt((((512 + rmean) * r * r) >> 8) + 4 * g * g + (((767 - rmean) * b * b) >> 8));
    }
}
