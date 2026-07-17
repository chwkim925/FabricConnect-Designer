$DesktopPath = [System.Environment]::GetFolderPath("Desktop")
$ShortcutPath = Join-Path $DesktopPath "FabricConnectDesigner.lnk"
$TargetPath = "D:\013_Claude\fabric-connect-designer\FabricConnectDesigner.bat"
$WorkingDir = "D:\013_Claude\fabric-connect-designer"

$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = $TargetPath
$Shortcut.WorkingDirectory = $WorkingDir
$Shortcut.Description = "FabricConnect Designer"
$Shortcut.Save()

Write-Host "Shortcut created successfully on desktop!" -ForegroundColor Green
Write-Host "Desktop path: $ShortcutPath" -ForegroundColor Green
