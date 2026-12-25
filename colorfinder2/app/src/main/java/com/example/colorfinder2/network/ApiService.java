package com.example.colorfinder2.network;

import com.example.colorfinder2.network.models.ColorsResponse;
import com.example.colorfinder2.network.models.ImagesResponse;
import com.example.colorfinder2.network.models.LoginResponse;
import com.example.colorfinder2.network.models.SaveColorResponse;
import com.example.colorfinder2.network.models.UploadResponse;

import java.util.Map;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.Multipart;
import retrofit2.http.POST;
import retrofit2.http.Part;
import retrofit2.http.Query;

public interface ApiService {
    @POST("api/login.php")
    Call<LoginResponse> login(@Body Map<String, String> body);

    @POST("api/signup.php")
    Call<LoginResponse> signup(@Body Map<String, String> body);

    @POST("api/save_color.php")
    Call<SaveColorResponse> saveColor(@Body Map<String, String> body);

    @GET("api/get_colors.php")
    Call<ColorsResponse> getColors(@Query("user_id") int userId);

    @GET("api/get_ui_images.php")
    Call<ImagesResponse> getUiImages(@Query("user_id") int userId);

    @Multipart
    @POST("api/upload_ui.php")
    Call<UploadResponse> uploadUi(@Part MultipartBody.Part image, @Part("score") RequestBody score, @Part("name") RequestBody name, @Part("user_id") RequestBody userId);

    @POST("api/forgot_password.php")
    Call<LoginResponse> forgotPassword(@Body Map<String, String> body);

    @POST("api/delete_account.php")
    Call<SaveColorResponse> deleteAccount(@Header("Authorization") String authHeader, @Body Map<String, String> body);

    @POST("api/delete_color.php")
    Call<SaveColorResponse> deleteColor(@Header("Authorization") String authHeader, @Body Map<String, String> body);

    @POST("api/delete_ui_image.php")
    Call<SaveColorResponse> deleteUiImage(@Header("Authorization") String authHeader, @Body Map<String, String> body);
}
