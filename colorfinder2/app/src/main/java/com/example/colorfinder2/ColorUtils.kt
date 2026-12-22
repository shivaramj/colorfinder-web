package com.example.colorfinder2

import android.graphics.Color

object ColorUtils {
    fun toHex(colorInt: Int): String {
        return String.format("#%06X", 0xFFFFFF and colorInt)
    }
}
