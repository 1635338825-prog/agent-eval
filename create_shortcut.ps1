$WshShell = New-Object -ComObject WScript.Shell
$desktopPath = [Environment]::GetFolderPath('Desktop')
$shortcutPath = Join-Path $desktopPath "agent-eval.lnk"
$Shortcut = $WshShell.CreateShortcut($shortcutPath)
$Shortcut.TargetPath = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$Shortcut.Arguments = "http://localhost:5175"
$Shortcut.Description = "Agent Eval Tool"
$Shortcut.Save()
Write-Host "Shortcut created at: $shortcutPath"