package com.example.colorfinder2

import android.graphics.Bitmap
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class ColorPaletteDemoActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            DemoScreen()
        }
    }
}

@Composable
fun DemoScreen() {
    val context = LocalContext.current
    var bitmap by remember { mutableStateOf<Bitmap?>(null) }
    var category by remember { mutableStateOf("-") }
    var dominantHex by remember { mutableStateOf(listOf<String>()) }
    var suggestedHex by remember { mutableStateOf(listOf<String>()) }
    var explanation by remember { mutableStateOf("") }
    var applyPalette by remember { mutableStateOf(false) }

    val scope = rememberCoroutineScope()

    val picker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        uri?.let {
            val resolver = context.contentResolver
            val stream = resolver.openInputStream(uri)
            stream?.use { s ->
                val bmp = android.graphics.BitmapFactory.decodeStream(s)
                bitmap = bmp
                // process in background
                scope.launch(Dispatchers.Default) {
                    val generator = PaletteGeneratorJava(context)
                    val label = generator.classify(bmp)
                    val colors = generator.extractDominantColors(bmp, 3)
                    val hexes = colors.map { ColorUtils.toHex(it) }
                    val rules = RulesEngine()
                    val suggested = rules.suggestPalette(label, colors)
                    val suggestedHexes = suggested.map { ColorUtils.toHex(it) }
                    val expl = rules.explain(label, colors, suggested)
                    category = label
                    dominantHex = hexes
                    suggestedHex = suggestedHexes
                    explanation = expl
                }
            }
        }
    }

    Scaffold(topBar = {
        TopAppBar(title = { Text("Color Palette Demo") })
    }) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .padding(16.dp)
                .fillMaxSize()
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Button(onClick = { picker.launch("image/*") }) {
                    Text("Upload Image")
                }
                Spacer(modifier = Modifier.width(12.dp))
                Text("Category: $category")
            }

            Spacer(Modifier.height(12.dp))

            bitmap?.let { bmp ->
                Image(
                    bitmap = bmp.asImageBitmap(),
                    contentDescription = null,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(200.dp)
                )

                Spacer(Modifier.height(12.dp))

                Text("Dominant Colors:")
                Row(Modifier.padding(top = 8.dp)) {
                    dominantHex.forEach { hex ->
                        Box(modifier = Modifier
                            .size(48.dp)
                            .padding(end = 8.dp)
                            .background(Color(android.graphics.Color.parseColor(hex)), RoundedCornerShape(4.dp)))
                    }
                }

                Spacer(Modifier.height(12.dp))

                Text("Suggested UI Palette:")
                Row(Modifier.padding(top = 8.dp)) {
                    suggestedHex.forEach { hex ->
                        Box(modifier = Modifier
                            .size(48.dp)
                            .padding(end = 8.dp)
                            .background(Color(android.graphics.Color.parseColor(hex)), RoundedCornerShape(4.dp)))
                    }
                }

                Spacer(Modifier.height(12.dp))

                Text("Explanation:")
                Text(explanation)

                Spacer(Modifier.height(12.dp))

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Before / After")
                    Switch(checked = applyPalette, onCheckedChange = { applyPalette = it })
                }

                Spacer(Modifier.height(12.dp))

                // Mock UI preview
                MockPreview(suggestedHex, applyPalette)
            }
        }
    }
}

@Composable
fun MockPreview(palette: List<String>, apply: Boolean) {
    val primary = if (palette.isNotEmpty()) Color(android.graphics.Color.parseColor(palette[0])) else MaterialTheme.colors.primary
    val secondary = if (palette.size > 1) Color(android.graphics.Color.parseColor(palette[1])) else MaterialTheme.colors.secondary
    val background = if (palette.size > 2) Color(android.graphics.Color.parseColor(palette[2])) else MaterialTheme.colors.background

    Column(modifier = Modifier.fillMaxWidth()) {
        Card(
            backgroundColor = if (apply) primary else Color.LightGray,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Header", modifier = Modifier.padding(16.dp), color = Color.White)
        }

        Spacer(Modifier.height(8.dp))

        Button(onClick = {}, colors = ButtonDefaults.buttonColors(backgroundColor = if (apply) secondary else MaterialTheme.colors.primary)) {
            Text("Primary Action", color = Color.White)
        }

        Spacer(Modifier.height(8.dp))

        Card(modifier = Modifier
            .fillMaxWidth()
            .height(120.dp), backgroundColor = if (apply) background else Color.White) {
            Box(contentAlignment = Alignment.Center) {
                Text("Card content", color = if (apply) Color.Black else Color.DarkGray)
            }
        }
    }
}
