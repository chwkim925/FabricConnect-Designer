@echo off
chcp 65001 >nul
title FabricConnect Designer - 바로가기 생성

echo ================================================
echo FabricConnect Designer 바로가기 생성
echo ================================================
echo.

REM PowerShell을 사용해 바로가기 생성
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
$DesktopPath = [System.IO.Path]::Combine([System.Environment]::GetFolderPath('Desktop')); ^
$ShortcutPath = [System.IO.Path]::Combine($DesktopPath, 'FabricConnectDesigner.lnk'); ^
$TargetPath = 'D:\013_Claude\fabric-connect-designer\FabricConnectDesigner.bat'; ^
$WorkingDir = 'D:\013_Claude\fabric-connect-designer'; ^
$Shell = New-Object -ComObject WScript.Shell; ^
$Shortcut = $Shell.CreateShortCut($ShortcutPath); ^
$Shortcut.TargetPath = $TargetPath; ^
$Shortcut.WorkingDirectory = $WorkingDir; ^
$Shortcut.Description = 'FabricConnect Designer'; ^
$Shortcut.Save(); ^
Write-Host '바로가기가 바탕화면에 생성되었습니다!' -ForegroundColor Green

echo.
echo ================================================
echo 바탕화면을 확인하세요!
echo ================================================
pause
