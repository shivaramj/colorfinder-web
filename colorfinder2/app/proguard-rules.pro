# Keep Retrofit, OkHttp, Gson, and Network Models for R8 Release Builds
-keepattributes Signature, InnerClasses, EnclosingMethod
-keepattributes RuntimeVisibleAnnotations, RuntimeVisibleParameterAnnotations

-keep class com.example.colorfinder2.network.models.** { *; }
-keep interface com.example.colorfinder2.network.ApiService { *; }

-keepclassmembers,allowshrinking,allowobfuscation interface * {
    @retrofit2.http.* <methods>;
}
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn retrofit2.**
-dontwarn org.tensorflow.lite.**
