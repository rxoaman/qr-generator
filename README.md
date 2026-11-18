# 🖼️ Windows XP QR Code Generator Professional

[![Build Android APK](https://github.com/rxoaman/qr-generator/actions/workflows/build-apk.yml/badge.svg)](https://github.com/rxoaman/qr-generator/actions/workflows/build-apk.yml)
[![Build Windows EXE](https://github.com/rxoaman/qr-generator/actions/workflows/build-exe.yml/badge.svg)](https://github.com/rxoaman/qr-generator/actions/workflows/build-exe.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A customizable QR Code Generator featuring an authentic **Windows XP (Luna Blue)** application theme. Designed with center logo embedding (default: `voyager.png`), custom dot patterns, corner frames, color gradients, and real-time scan verification.

Available as a **Windows Standalone Desktop Executable (`.exe`)**, an **Android App (`.apk`) built automatically via GitHub Actions**, and an offline-ready **Web App**.

---

## 🌟 Key Features

### 🪟 Windows XP Luna Application UI
- **Authentic XP Window Layout**: Classic Luna Blue titlebar with minimize, maximize, and close controls.
- **Classic Menu Bar & Action Toolbar**: `File`, `Edit`, `Presets`, and `Help` menus with quick-access XP buttons.
- **XP Tabbed Notebook**: Clean, focused interface organized into four tabs:
  - **Link & Content**: URL, Wi-Fi Network (SSID, Password, WPA/WEP/Open, Hidden), Contact Card (vCard 3.0), Email, SMS, and Plain Text.
  - **Colors & Dots**: Module fill color, background color, transparent background toggle, linear/radial gradients, custom dot patterns (Square, Rounded, Extra Rounded, Dots, Classy), and corner shapes.
  - **Center Logo**: `voyager.png` embedded by default, with one-click options to browse custom images, reset to default, remove logo, adjust scale (8%–32%), and adjust padding gap.
  - **Settings**: Error correction level (L, M, Q, H - recommended for logos), resolution slider (256px–2048px), and quiet zone margin.
- **Audio Feedback**: Synthesized classic click and notification tones via the Web Audio API (with sound toggle).

### 🔍 Real-Time Scan Verification & Export
- **Integrated `jsQR` Engine**: Tests and verifies QR code readability in real time as parameters change.
- **Multi-Format Export**:
  - 💾 **Save PNG**: High-resolution raster download.
  - 📐 **Save SVG**: Lossless vector format for scalable print.
  - 🖼️ **Save JPEG**: Standard image format.
  - 📋 **Copy to Clipboard**: Instant copy to system clipboard.

---

## 📦 Downloads & Releases

| Platform | Location | Description |
| :--- | :--- | :--- |
| **Windows** | `dist/QR-Generator-WinXP.exe` | Standalone executable (packaged with PyInstaller & Edge WebView2). No Python installation required. |
| **Android** | `QR-Generator-WinXP.apk` | Built automatically by GitHub Actions on push and workflow dispatch. |
| **Web** | `web/index.html` | 100% offline-ready web application. |

---

## 🤖 GitHub Actions APK Build

The workflow in `.github/workflows/build-apk.yml` builds the Android APK automatically:
1. Runs on Ubuntu runners with Java 17 and Android SDK.
2. Accepts Android SDK licenses automatically.
3. Compiles `./gradlew assembleDebug` with Gradle daemon disabled.
4. Uploads `QR-Generator-WinXP.apk` as a downloadable artifact.

### How to download the APK:
1. Open [github.com/rxoaman/qr-generator](https://github.com/rxoaman/qr-generator).
2. Click the **Actions** tab.
3. Select the latest run of **Build Android APK**.
4. Scroll to **Artifacts** at the bottom and download `QR-Generator-WinXP-Android-APK`.

---

## 🚀 Running Locally

### Option 1: Standalone Windows Executable
Double-click `Run-QR-Generator.bat` or run:
```powershell
.\dist\QR-Generator-WinXP.exe
```

### Option 2: Python Desktop Launcher
```bash
pip install -r requirements.txt
python app.py
```

### Option 3: Local Web Server
```bash
python -m http.server 8000 --directory web
```
Open [http://localhost:8000](http://localhost:8000) in your web browser.

---

## 📜 License

Distributed under the MIT License. Developed by [rxoaman](https://github.com/rxoaman).
