# Crée le raccourci « Toon Pilot Studio » sur le Bureau Windows : un double-clic ouvre le studio, même Claude fermé.
#   powershell -NoProfile -ExecutionPolicy Bypass -File studio\appli\creer-appli-windows.ps1
$ErrorActionPreference = "Stop"
$racine = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$bureau = [Environment]::GetFolderPath("Desktop")
$lnk = Join-Path $bureau "Toon Pilot Studio.lnk"
# Python sans fenêtre noire : celui de la fenêtre du studio, sinon celui du système (pyw)
$cible = Join-Path $racine "studio\.venv\Scripts\pythonw.exe"
if (-not (Test-Path $cible)) {
  $pyw = Get-Command "pyw.exe" -ErrorAction SilentlyContinue
  if ($pyw) { $cible = $pyw.Source } else { $cible = (Join-Path $env:WINDIR "pyw.exe") }
}
$sh = New-Object -ComObject WScript.Shell
$r = $sh.CreateShortcut($lnk)
$r.TargetPath = $cible
$r.Arguments = '"' + (Join-Path $racine "studio.py") + '" appli'
$r.WorkingDirectory = $racine
$r.IconLocation = (Join-Path $racine "studio\appli\icone.ico") + ",0"
$r.Description = "Toon Pilot Studio"
$r.Save()
Write-Host "Appli créée : $lnk"
