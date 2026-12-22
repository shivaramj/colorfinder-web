package com.example.colorfinder2;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

public class ColorPickerFragment extends Fragment {

    private ActivityResultLauncher<String> mGetContent;

    @Override
    public void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        mGetContent = registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
            if (uri != null && getActivity() != null) {
                Intent intent = new Intent(getActivity(), ColorFromImageActivity.class);
                intent.setData(uri);
                getActivity().startActivity(intent);
            }
        });
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_color_picker, container, false);

        view.findViewById(R.id.use_camera_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new CameraFragment());
            }
        });

        view.findViewById(R.id.upload_image_card).setOnClickListener(v -> {
            mGetContent.launch("image/*");
        });

        view.findViewById(R.id.recent_colors_button).setOnClickListener(v -> {
            Intent intent = new Intent(getActivity(), RecentColorsActivity.class);
            startActivity(intent);
        });

        return view;
    }
}
