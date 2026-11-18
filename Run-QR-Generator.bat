@echo off
title Launching Windows XP QR Code Generator...
if exist "dist\QR-Generator-WinXP.exe" (
    start "" "dist\QR-Generator-WinXP.exe"
) else (
    python app.py
)
