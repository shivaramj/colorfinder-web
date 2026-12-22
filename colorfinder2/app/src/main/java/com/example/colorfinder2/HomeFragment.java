package com.example.colorfinder2;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;

public class HomeFragment extends Fragment {

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_home_v2, container, false);

        view.findViewById(R.id.palette_generator_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new ShadeGeneratorFragment());
            }
        });

        view.findViewById(R.id.color_harmony_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new ColorHarmonyFragment());
            }
        });

        view.findViewById(R.id.color_converter_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new ColorConverterFragment());
            }
        });

        view.findViewById(R.id.color_name_finder_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new ColorNameFinderFragment());
            }
        });

        view.findViewById(R.id.contrast_checker_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new ContrastCheckerFragment());
            }
        });

        view.findViewById(R.id.palette_templates_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new PaletteTemplatesFragment());
            }
        });

        view.findViewById(R.id.color_blindness_card).setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).navigateTo(new ColorBlindnessFragment());
            }
        });

        return view;
    }
}
