@echo off
setlocal enabledelayedexpansion
title Setup Desktop Shortcut

echo.
echo Creating desktop shortcut...
echo.

REM PowerShell 스크립트 실행 (관리자 권한 없이)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0Create-Shortcut.ps1"

echo.
echo Done! Check your desktop for the shortcut.
echo.
pause
