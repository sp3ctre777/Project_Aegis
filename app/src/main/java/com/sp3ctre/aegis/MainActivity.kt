package com.sp3ctre.aegis
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class MainActivity : ComponentActivity() {
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  setContent { Aegis() }
 }
}
@Composable
fun Aegis() {
 val pages = listOf("Home","Chronos","Focus","Legacy","More")
 var page by remember { mutableStateOf("Home") }
 MaterialTheme(colorScheme = darkColorScheme(primary=Color(0xFF86BDDF), background=Color(0xFF0B121C), surface=Color(0xFF172635))) {
  Scaffold(bottomBar={
   NavigationBar { pages.forEach { item ->
    NavigationBarItem(selected=page==item,onClick={page=item},icon={Text(item.take(1))},label={Text(item,fontSize=10.sp)})
   } }
  }) { padding ->
   Column(Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(20.dp),verticalArrangement=Arrangement.spacedBy(16.dp)) {
    Text("A E G I S",color=MaterialTheme.colorScheme.primary,fontSize=28.sp)
    Text("PERSONAL EDITION / 0.1.0 ALPHA")
    HorizontalDivider()
    Text(if(page=="Home") "COMMAND CENTER" else page.uppercase(),fontSize=22.sp)
    Card { Column(Modifier.fillMaxWidth().padding(16.dp)) {
     Text(if(page=="Home") "Foundation scaffold" else "Module planned")
     Text("Experimental build. No personal records collected. Secure storage and official updates are not implemented.")
    } }
   }
  }
 }
}
