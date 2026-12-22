package com.example.colorfinder2

import android.graphics.Color

class RulesEngine {
    // Map coarse category and dominant colors to suggested UI palette (primary, secondary, background)
    fun suggestPalette(category: String, dominantColors: List<Int>): List<Int> {
        val base = when (category) {
            "nature" -> listOf(Color.parseColor("#2E7D32"), Color.parseColor("#A5D6A7"), Color.parseColor("#E8F5E9"))
            "food" -> listOf(Color.parseColor("#D84315"), Color.parseColor("#FFAB91"), Color.parseColor("#FFF3E0"))
            "technology" -> listOf(Color.parseColor("#1565C0"), Color.parseColor("#90CAF9"), Color.parseColor("#ECEFF1"))
            "urban" -> listOf(Color.parseColor("#455A64"), Color.parseColor("#B0BEC5"), Color.parseColor("#F5F5F5"))
            "people" -> listOf(Color.parseColor("#6A1B9A"), Color.parseColor("#CE93D8"), Color.parseColor("#F3E5F5"))
            else -> listOf(Color.parseColor("#607D8B"), Color.parseColor("#B0BEC5"), Color.parseColor("#FFFFFF"))
        }

        // Adjust based on dominant color brightness to ensure contrast
        val primary = dominantColors.getOrNull(0) ?: base[0]
        val adjustedPrimary = adjustBrightness(primary, if (isDark(primary)) 1.2f else 0.9f)
        val secondary = dominantColors.getOrNull(1) ?: base[1]
        val adjustedSecondary = adjustBrightness(secondary, if (isDark(secondary)) 1.1f else 0.95f)
        val background = base.getOrNull(2) ?: Color.WHITE

        return listOf(adjustedPrimary, adjustedSecondary, background)
    }

    fun explain(category: String, dominant: List<Int>, suggested: List<Int>): String {
        val domHex = dominant.map { ColorUtils.toHex(it) }
        val sugHex = suggested.map { ColorUtils.toHex(it) }
        return "Detected category '$category'. Dominant colors: ${domHex.joinToString(", ")}. Suggested UI palette: ${sugHex.joinToString(", ")}. Rules: base palette for '$category' adjusted by dominant color brightness for contrast and cohesion."
    }

    private fun isDark(colorInt: Int): Boolean {
        val r = Color.red(colorInt)
        val g = Color.green(colorInt)
        val b = Color.blue(colorInt)
        val luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
        return luminance < 0.5
    }

    private fun adjustBrightness(colorInt: Int, factor: Float): Int {
        val a = Color.alpha(colorInt)
        var r = (Color.red(colorInt) * factor).toInt().coerceIn(0, 255)
        var g = (Color.green(colorInt) * factor).toInt().coerceIn(0, 255)
        var b = (Color.blue(colorInt) * factor).toInt().coerceIn(0, 255)
        return Color.argb(a, r, g, b)
    }
}
