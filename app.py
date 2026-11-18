"""
Windows XP QR Code Generator - Standalone Desktop Application
Packaged with PyInstaller into a single native .exe for Windows.
"""

import os
import sys
import webview


def get_base_dir():
    """Get the base directory, taking PyInstaller one-file extraction into account."""
    if getattr(sys, "frozen", False):
        return sys._MEIPASS
    return os.path.dirname(os.path.abspath(__file__))


def main():
    base_dir = get_base_dir()
    index_path = os.path.join(base_dir, "web", "index.html")

    if not os.path.exists(index_path):
        index_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "web", "index.html"))

    url = f"file:///{os.path.abspath(index_path).replace(os.sep, '/')}"

    window = webview.create_window(
        title="QR Code Generator - Professional Edition",
        url=url,
        width=980,
        height=680,
        min_size=(760, 520),
        text_select=True,
        zoomable=True,
        easy_drag=False
    )
    webview.start(debug=False)


if __name__ == "__main__":
    main()
