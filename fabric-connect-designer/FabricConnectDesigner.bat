@echo off
chcp 65001 >nul
title FabricConnect Designer

echo ================================================
echo Extreme FabricConnect Designer
echo ================================================
echo.

REM 기존 프로세스 정리 - 포트 3001, 5174, 5175 사용 중인 프로세스 종료
echo Cleaning up existing processes...
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":3001 "') do (
    taskkill /PID %%a /F >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":5174 "') do (
    taskkill /PID %%a /F >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano 2^>nul ^| findstr ":5175 "') do (
    taskkill /PID %%a /F >nul 2>&1
)

timeout /t 2 >nul

echo.
echo Starting services...
echo.

echo [1/2] Starting API Server on port 3001...
start "FabricConnect API Server" cmd /k "cd /d %~dp0 && node api-server.js"

timeout /t 3 >nul

echo [2/2] Starting Development Server on port 5174...
echo.
echo ================================================
echo Opening http://localhost:5174 in browser...
echo ================================================
echo.

timeout /t 2 >nul
start http://localhost:5174

start "FabricConnect Vite Server" cmd /k "cd /d %~dp0 && npm run dev"

pause
