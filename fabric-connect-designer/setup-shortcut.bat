@echo off
chcp 65001 >nul
title FabricConnect Designer - Shortcut Setup

echo ================================================
echo Creating desktop shortcut...
echo ================================================
echo.

python create_shortcut.py

echo.
pause
