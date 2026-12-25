import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Toast } from './components/Toast';
import { Layout } from './components/Layout';
import { SplashPage } from './pages/SplashPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { ShadeGeneratorPage } from './pages/tools/ShadeGeneratorPage';
import { ColorHarmonyPage } from './pages/tools/ColorHarmonyPage';
import { ColorConverterPage } from './pages/tools/ColorConverterPage';
import { ColorNameFinderPage } from './pages/tools/ColorNameFinderPage';
import { ContrastCheckerPage } from './pages/tools/ContrastCheckerPage';
import { PaletteTemplatesPage } from './pages/tools/PaletteTemplatesPage';
import { ColorBlindnessPage } from './pages/tools/ColorBlindnessPage';
import { TextToPalettePage } from './pages/tools/TextToPalettePage';
import { PickerPage } from './pages/PickerPage';
import { CameraPickerPage } from './pages/CameraPickerPage';
import { ImagePickerPage } from './pages/ImagePickerPage';
import { RecentColorsPage } from './pages/RecentColorsPage';
import { UiScorePage } from './pages/UiScorePage';
import { ColorLookupPage } from './pages/ColorLookupPage';
import { ProfilePage } from './pages/ProfilePage';
import { UploadedImagesPage } from './pages/UploadedImagesPage';
import { CapturedColorsPage } from './pages/CapturedColorsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { DeleteAccountPage } from './pages/DeleteAccountPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SplashPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/delete-account" element={<DeleteAccountPage />} />

          <Route path="/app" element={<Layout />}>
            <Route index element={<Navigate to="/app/home" replace />} />
            <Route path="home" element={<HomePage />} />
            <Route path="tools/shade-generator" element={<ShadeGeneratorPage />} />
            <Route path="tools/color-harmony" element={<ColorHarmonyPage />} />
            <Route path="tools/color-converter" element={<ColorConverterPage />} />
            <Route path="tools/color-name-finder" element={<ColorNameFinderPage />} />
            <Route path="tools/contrast-checker" element={<ContrastCheckerPage />} />
            <Route path="tools/palette-templates" element={<PaletteTemplatesPage />} />
            <Route path="tools/color-blindness" element={<ColorBlindnessPage />} />
            <Route path="tools/text-to-palette" element={<TextToPalettePage />} />

            <Route path="picker" element={<PickerPage />} />
            <Route path="picker/camera" element={<CameraPickerPage />} />
            <Route path="picker/image" element={<ImagePickerPage />} />
            <Route path="picker/recent" element={<RecentColorsPage />} />

            <Route path="ui-score" element={<UiScorePage />} />
            <Route path="lookup" element={<ColorLookupPage />} />

            <Route path="profile" element={<ProfilePage />} />
            <Route path="uploaded-images" element={<UploadedImagesPage />} />
            <Route path="captured-colors" element={<CapturedColorsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
