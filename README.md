# 🖼️ Windows XP QR Code Generator Professional

[![Build Android APK](https://github.com/rxoaman/qr-generator/actions/workflows/build-apk.yml/badge.svg)](https://github.com/rxoaman/qr-generator/actions/workflows/build-apk.yml)
[![Build Windows EXE](https://github.com/rxoaman/qr-generator/actions/workflows/build-exe.yml/badge.svg)](https://github.com/rxoaman/qr-generator/actions/workflows/build-exe.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An ultra-nostalgic, feature-rich QR Code Generator designed with the iconic **Windows XP (Luna Blue)** user interface. Built with full client-side capabilities, center logo embedding, customizable dot and corner styles, color gradients, and real-time scan verification.

Available as a **Windows Desktop Executable (`.exe`)**, an **Android App (`.apk`) built via GitHub Actions**, and a standalone **Offline Web App**.

---

## 🌟 Key Features

### 🎨 Authentic Windows XP Luna UI/UX
- **Iconic Blue Gradient Titlebar**: With authentic XP minimize, maximize, and red close buttons.
- **Classic Menu Bar & Toolbar**: File, Edit, View, Presets, and Help dropdowns with authentic XP pixel-art icons.
- **Windows XP Control Tabs**: General Content, Colors & Dots, Center Logo, and Settings.
- **Bliss Desktop Mode**: Toggle the rolling green hills wallpaper, desktop icons (*My Computer*, *Recycle Bin*, *Internet Explorer*), and the Windows XP Taskbar with the green *start* button and live tray clock.
- **Retro Audio Feedback**: Synthesized Windows XP sounds (Click, Ding, Tada) powered by the Web Audio API (no external audio files needed; mute toggle available).

### 🏷️ Full QR Code Customization
- **Content Types**:
  - 🔗 **Website / URL**: Fast prefix buttons (`https://`, quick links).
  - 📶 **Wi-Fi Network**: SSID, Password, Encryption (WPA/WPA2/WPA3, WEP, Open), and Hidden network toggle.
  - 👤 **Contact Card (vCard 3.0)**: Name, Phone, Email, Company, Job Title.
  - ✉️ **Email**: Recipient, Subject, and prefilled Message Body.
  - 💬 **SMS**: Phone number and message content.
  - 📝 **Plain Text**: Multiline text encoding.
- **Center Logo Options**:
  - 📁 Custom image upload (PNG, JPG, SVG, WEBP).
  - 🚀 One-click sample retro logos: Windows XP Flag, Internet Explorer 6, MSN Messenger Butterfly, Wi-Fi, GitHub, and Voyager spacecraft.
  - 📏 **Logo Scale Slider**: 8% to 32% size with live preview.
  - 🔲 **Logo Margin / Padding Slider**: 0px to 30px reserved blank gap around logo.
  - ✂️ **Deliberate Module Cutout**: Clears QR modules behind the logo rather than blindly superimposing.
- **Color & Style Engine**:
  - **Foreground / Fill Color**: Color picker, HEX input, and quick palette swatches (Classic Black, Luna Blue, XP Crimson, Start Green, Royal Purple, Midnight Navy).
  - **Background Color**: Color picker, HEX input, and **Transparent Background** toggle (PNG & SVG).
  - **Color Gradients**: Linear and Radial gradients with customizable secondary color.
  - **Module Dot Shapes**: Square, Rounded, Extra-Rounded, Dots / Circles, Classy Squares.
  - **Corner Eye Shapes**: Square, Rounded, Circular Dot.
- **Error Correction & Engine Controls**:
  - Error Correction: **L** (7%), **M** (15%), **Q** (25%), **H** (30% - Recommended for center logos).
  - High-Resolution Export: 256px up to 2048px (Ultra-HD).
  - Quiet Zone margin slider (0 to 8 modules).
- **Instant Scan Verification**:
  - Integrated `jsQR` engine analyzes the rendered QR code in real-time, verifying readability and displaying the decoded payload instantly.
- **Export & Clipboard**:
  - 💾 **Save PNG**: High-resolution raster download.
  - 📐 **Save SVG**: Lossless vector format for print.
  - 🖼️ **Save JPEG**: Standard image format.
  - 📋 **Copy to Clipboard**: One-click copy directly to system clipboard.

---

## 📦 Downloads & Releases

| Platform | Format | Description |
| :--- | :--- | :--- |
| **Windows** | `dist/QR-Generator-WinXP.exe` | Standalone executable (packaged with PyInstaller & Edge WebView2). No Python installation required. |
| **Android** | `QR-Generator-WinXP.apk` | Generated automatically by GitHub Actions on push or manual trigger. |
| **Web** | `web/index.html` | 100% offline-ready web application. |

---

## 🤖 GitHub Actions APK & EXE Build

The repository includes preconfigured GitHub Actions workflows in `.github/workflows/`:

1. **`build-apk.yml`**:
   - Compiles the native Android project in `android/` with Android SDK and Gradle 8.5.
   - Outputs `QR-Generator-WinXP.apk` and uploads it as a downloadable GitHub Action artifact.
   - **How to download the APK**:
     1. Go to the **Actions** tab in [github.com/rxoaman/qr-generator](https://github.com/rxoaman/qr-generator).
     2. Click on the latest workflow run for **Build Android APK**.
     3. Scroll to the **Artifacts** section at the bottom and download `QR-Generator-WinXP-Android-APK`.

2. **`build-exe.yml`**:
   - Builds the Windows standalone `.exe` using PyInstaller on Windows runners.
   - Uploads `QR-Generator-WinXP-Windows-EXE` as an artifact.

3. **`release.yml`**:
   - Automatically builds both `.apk` and `.exe` on tag push (`v*`) and attaches them to GitHub Releases.

---

## 🚀 Running Locally

### Option 1: Standalone Windows Executable
Double-click `Run-QR-Generator.bat` or run:
```powershell
.\dist\QR-Generator-WinXP.exe
```

### Option 2: Python Desktop Launcher
```bash
# Install dependencies
pip install -r requirements.txt

# Run desktop window
python app.py
```

### Option 3: Local Web Server
```bash
# Using Python
python -m http.server 8000 --directory web

# Or using Node.js
npm run serve
```
Open [http://localhost:8000](http://localhost:8000) in your web browser.

### Option 4: Python CLI (`qr_maker.py`)
You can also generate QR codes directly from the terminal using the included CLI script:
```bash
python qr_maker.py --url "https://github.com/rxoaman/qr-generator.git" --fill "#0055ea" --bg "#ffffff" --logo web/assets/icons/winxp_logo.svg --output my_qr.png
```

---

## 📁 Repository Structure

```
├── .github/
│   └── workflows/
│       ├── build-apk.yml        # Android APK build workflow
│       ├── build-exe.yml        # Windows EXE build workflow
│       └── release.yml          # Dual release (EXE + APK)
├── android/                     # Android Gradle project
│   ├── app/
│   │   ├── src/main/java/com/rxoaman/qrgenerator/MainActivity.java
│   │   ├── src/main/assets/     # Bundled offline web app
│   │   └── build.gradle
│   ├── gradlew / gradlew.bat
│   └── settings.gradle
├── dist/
│   └── QR-Generator-WinXP.exe   # Standalone Windows executable
├── web/                         # Windows XP Web Application (Offline-ready)
│   ├── index.html
│   ├── css/winxp.css            # Authentic Windows XP Luna styling
│   ├── js/
│   │   ├── app.js               # Application logic, audio engine & scan verification
│   │   ├── qr-code-styling.js   # Bundled offline QR engine
│   │   └── jsQR.js              # Bundled offline barcode reader
│   └── assets/                  # Bliss wallpaper and retro SVG icons
├── app.py                       # Desktop app wrapper (pywebview)
├── qr_maker.py                  # Python CLI script
├── app.ico                      # Windows XP application icon
├── package.json
├── requirements.txt
└── README.md
```

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

Developed by [rxoaman](https://github.com/rxoaman).
