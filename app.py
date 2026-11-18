"""
Windows XP QR Code Generator - Desktop Application Entry Point
Packaged with pywebview and PyInstaller into a standalone Windows .exe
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
        # Try local workspace path
        index_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "web", "index.html"))

    url = f"file:///{os.path.abspath(index_path).replace(os.sep, '/')}"

    window = webview.create_window(
        title="QR Code Generator - Windows XP Professional",
        url=url,
        width=1040,
        height=760,
        min_size=(800, 560),
        text_select=True,
        zoomable=True,
        easy_drag=False
    )
    webview.start(debug=False)


if __name__ == "__main__":
    main()
