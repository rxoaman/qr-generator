"""
Windows XP QR Code Generator - Standalone Desktop Application
Packaged with PyInstaller into a single native .exe for Windows.
"""

import os
import sys
import base64
from pathlib import Path
import webview


def get_base_dir():
    """Get the base directory, taking PyInstaller one-file extraction into account."""
    if getattr(sys, "frozen", False):
        return sys._MEIPASS
    return os.path.dirname(os.path.abspath(__file__))


class Api:
    def __init__(self):
        self._window = None

    def set_window(self, window):
        self._window = window

    def save_qr_file(self, filename, data_uri):
        """Native Windows Save As dialog for QR codes."""
        try:
            if "," in data_uri:
                raw_b64 = data_uri.split(",", 1)[1]
            else:
                raw_b64 = data_uri

            file_bytes = base64.b64decode(raw_b64)

            ext = os.path.splitext(filename)[1].lower()
            if ext == ".png":
                file_types = ("PNG Image (*.png)", "All Files (*.*)")
            elif ext == ".svg":
                file_types = ("SVG Vector (*.svg)", "All Files (*.*)")
            elif ext in (".jpg", ".jpeg"):
                file_types = ("JPEG Image (*.jpg;*.jpeg)", "All Files (*.*)")
            else:
                file_types = ("All Files (*.*)",)

            downloads_dir = str(Path.home() / "Downloads")
            if not os.path.exists(downloads_dir):
                downloads_dir = str(Path.home())

            if self._window:
                result = self._window.create_file_dialog(
                    webview.SAVE_DIALOG,
                    directory=downloads_dir,
                    save_filename=filename,
                    file_types=file_types,
                )
                if result:
                    save_path = result[0] if isinstance(result, (list, tuple)) else result
                    if save_path:
                        with open(save_path, "wb") as f:
                            f.write(file_bytes)
                        return {"success": True, "path": save_path}

            return {"success": False, "cancelled": True}
        except Exception as e:
            return {"success": False, "error": str(e)}


def main():
    base_dir = get_base_dir()
    index_path = os.path.join(base_dir, "web", "index.html")

    if not os.path.exists(index_path):
        index_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "web", "index.html"))

    url = f"file:///{os.path.abspath(index_path).replace(os.sep, '/')}"
    api = Api()

    window = webview.create_window(
        title="QR Code Generator - Professional Edition",
        url=url,
        js_api=api,
        width=980,
        height=680,
        min_size=(760, 520),
        text_select=True,
        zoomable=True,
        easy_drag=False,
    )
    api.set_window(window)
    webview.start(debug=False)


if __name__ == "__main__":
    main()
