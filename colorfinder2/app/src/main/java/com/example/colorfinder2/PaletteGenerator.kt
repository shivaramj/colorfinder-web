package com.example.colorfinder2

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import org.tensorflow.lite.Interpreter
import java.io.FileInputStream
import java.io.IOException
import java.lang.Float.max
import java.lang.Float.min
import java.nio.MappedByteBuffer
import java.nio.channels.FileChannel
import kotlin.math.pow
import kotlin.math.sqrt

class PaletteGenerator(private val context: Context) {
    private var interpreter: Interpreter? = null

    init {
        try {
            interpreter = loadModelFile("mobilenet_v2_1.0_224.tflite")?.let { Interpreter(it) }
        } catch (e: Exception) {
            interpreter = null
        }
    }

    private fun loadModelFile(filename: String): MappedByteBuffer? {
        return try {
            val assetFileDescriptor = context.assets.openFd(filename)
            val inputStream = FileInputStream(assetFileDescriptor.fileDescriptor)
            val channel = inputStream.channel
            val start = assetFileDescriptor.startOffset
            val length = assetFileDescriptor.length
            channel.map(FileChannel.MapMode.READ_ONLY, start, length)
        } catch (e: IOException) {
            null
        }
    }

    // Attempt to classify using TFLite; if model is missing, fall back to heuristic mapping
    fun classify(bitmap: Bitmap): String {
        interpreter?.let { interp ->
            try {
                val inputSize = 224
                val scaled = Bitmap.createScaledBitmap(bitmap, inputSize, inputSize, true)
                val input = Array(1) { Array(inputSize) { Array(inputSize) { FloatArray(3) } } }
                for (y in 0 until inputSize) {
                    for (x in 0 until inputSize) {
                        val px = scaled.getPixel(x, y)
                        input[0][y][x][0] = ((Color.red(px) / 255.0f) - 0.5f) * 2f
                        input[0][y][x][1] = ((Color.green(px) / 255.0f) - 0.5f) * 2f
                        input[0][y][x][2] = ((Color.blue(px) / 255.0f) - 0.5f) * 2f
                    }
                }
                val output = Array(1) { FloatArray(1001) }
                interp.run(input, output)
                val topIdx = output[0].indices.maxByOrNull { output[0][it] } ?: -1
                val label = loadLabel(topIdx)
                return mapToCoarse(label)
            } catch (_: Exception) {
                // fall through to heuristic
            }
        }

        // Heuristic fallback: compute average RGB and choose coarse label
        val avg = averageColor(bitmap)
        return heuristicLabel(avg)
    }

    private fun loadLabel(index: Int): String {
        // Attempt to load labels.txt from assets; if missing, return unknown
        return try {
            val labels = context.assets.open("labels.txt").bufferedReader().readLines()
            if (index in labels.indices) labels[index] else "unknown"
        } catch (e: Exception) {
            "unknown"
        }
    }

    private fun mapToCoarse(rawLabel: String): String {
        val l = rawLabel.lowercase()
        return when {
            listOf("tree", "forest", "plant", "flower", "leaf").any { l.contains(it) } -> "nature"
            listOf("food", "pizza", "dish", "apple", "cake").any { l.contains(it) } -> "food"
            listOf("computer", "phone", "screen", "keyboard", "microchip").any { l.contains(it) } -> "technology"
            listOf("building", "street", "urban", "bridge", "city").any { l.contains(it) } -> "urban"
            listOf("person", "man", "woman", "child").any { l.contains(it) } -> "people"
            else -> "abstract"
        }
    }

    private fun averageColor(bitmap: Bitmap): Int {
        var rSum = 0L
        var gSum = 0L
        var bSum = 0L
        val step = max(1, min(bitmap.width, bitmap.height) / 50)
        var count = 0L
        for (y in 0 until bitmap.height step step) {
            for (x in 0 until bitmap.width step step) {
                val px = bitmap.getPixel(x, y)
                rSum += Color.red(px)
                gSum += Color.green(px)
                bSum += Color.blue(px)
                count++
            }
        }
        return Color.rgb((rSum / count).toInt(), (gSum / count).toInt(), (bSum / count).toInt())
    }

    private fun heuristicLabel(avgColor: Int): String {
        val r = Color.red(avgColor)
        val g = Color.green(avgColor)
        val b = Color.blue(avgColor)
        return when {
            g > r && g > b -> "nature"
            r > g && r > b -> "food"
            b > r && b > g -> "technology"
            (r in 100..200 && g in 100..200 && b in 100..200) -> "urban"
            else -> "abstract"
        }
    }

    // K-means clustering on RGB tuples (k small)
    fun extractDominantColors(bitmap: Bitmap, k: Int = 3): List<Int> {
        val pixels = mutableListOf<IntArray>()
        val step = max(1, min(bitmap.width, bitmap.height) / 150)
        for (y in 0 until bitmap.height step step) {
            for (x in 0 until bitmap.width step step) {
                val p = bitmap.getPixel(x, y)
                pixels.add(intArrayOf(Color.red(p), Color.green(p), Color.blue(p)))
            }
        }
        if (pixels.isEmpty()) return listOf(Color.BLACK)

        // init centers randomly from pixels
        val centers = MutableList(k) { pixels[it % pixels.size].map { v -> v.toDouble() }.toDoubleArray() }

        repeat(8) {
            val clusters = List(k) { mutableListOf<IntArray>() }
            for (p in pixels) {
                var best = 0
                var bestDist = Double.MAX_VALUE
                for (i in centers.indices) {
                    val c = centers[i]
                    val d = distance(p, c)
                    if (d < bestDist) {
                        bestDist = d
                        best = i
                    }
                }
                clusters[best].add(p)
            }
            for (i in centers.indices) {
                val cluster = clusters[i]
                if (cluster.isNotEmpty()) {
                    val r = cluster.map { it[0] }.average()
                    val g = cluster.map { it[1] }.average()
                    val b = cluster.map { it[2] }.average()
                    centers[i] = doubleArrayOf(r, g, b)
                }
            }
        }

        // return centers as ints
        return centers.map { c -> Color.rgb(c[0].toInt(), c[1].toInt(), c[2].toInt()) }
    }

    private fun distance(p: IntArray, c: DoubleArray): Double {
        return sqrt((p[0] - c[0]).pow(2) + (p[1] - c[1]).pow(2) + (p[2] - c[2]).pow(2))
    }
}
