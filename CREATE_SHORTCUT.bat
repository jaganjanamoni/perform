@echo off
REM Create Desktop Shortcut
powershell -Command "
$DesktopPath = [Environment]::GetFolderPath('Desktop')
$ScriptPath = Get-Location
$ShortcutPath = Join-Path $DesktopPath 'Clinic Management.lnk'

$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = Join-Path $ScriptPath 'START.bat'
$Shortcut.WorkingDirectory = $ScriptPath
$Shortcut.Description = 'Annapurana Clinic Management System'
$Shortcut.WindowStyle = 1
$Shortcut.Save()

Write-Host 'Desktop shortcut created!' -ForegroundColor Green
"
pause
