@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

echo.
echo Wireless API Client Starting...
echo.

cd /d D:\013_Claude\api-client

REM Kill any existing node processes on ports 3001 and 5173
echo Cleaning up existing processes...
taskkill /F /IM node.exe >nul 2>&1

REM Start backend server in new window
echo [1/2] Starting backend server (port 3001)...
start "Wireless API - Backend" cmd /k "cd backend && node src/server.js"

REM Wait 3 seconds for backend to initialize
timeout /t 3 /nobreak

REM Start frontend server in new window
echo [2/2] Starting frontend server (port 5173)...
start "Wireless API - Frontend" cmd /k node node_modules\vite\bin\vite.js

echo.
echo ================================
echo Wireless API Client Started!
echo ================================
echo.
echo Two new terminal windows opened:
echo   1. Backend Server (port 3001)
echo   2. Frontend Server (port 5173)
echo.
echo Please open your browser and go to:
echo   http://localhost:5173/login
echo.
echo Press Ctrl+C in each terminal to stop the servers
echo.

pause
