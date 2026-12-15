# Installe le moteur sur Windows 10 ou 11 (PC Intel/AMD ou à puce ARM). À lancer une seule fois.
# Le plus simple : double-clic sur installer-windows.bat (qui lance ce fichier).
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

# Fichiers venus d'un zip téléchargé : Windows les marque « venus d'Internet » et peut les bloquer.
Get-ChildItem -Recurse -File -ErrorAction SilentlyContinue | Unblock-File -ErrorAction SilentlyContinue

function Refresh-Path {
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" +
              [System.Environment]::GetEnvironmentVariable("Path", "User")
}
function Has($cmd) { return [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function Install-WithWinget($id, $nom, $extra = @()) {
  Write-Host "  installation de $nom..."
  winget install --id $id -e --silent --accept-source-agreements --accept-package-agreements @extra | Out-Null
  Refresh-Path
}
# Le vrai Python (pas le faux « python » du Microsoft Store, présent sur tous les Windows neufs)
function Python-OK {
  if (-not (Has "py")) { return $false }
  & py -3 -c "import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)" 2>$null | Out-Null
  return ($LASTEXITCODE -eq 0)
}
$arm = ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") -or ($env:PROCESSOR_ARCHITEW6432 -eq "ARM64")

Write-Host "== 1/6  Outils =="
if (-not (Has "winget")) {
  Write-Host "  MANQUE winget : installe « App Installer » depuis le Microsoft Store, puis relance."
  exit 1
}
if (-not (Python-OK)) { Install-WithWinget "Python.Python.3.12" "Python 3.12" }
if (-not (Python-OK)) {
  Write-Host "  Python est installé mais pas encore visible : ferme cette fenêtre, rouvre-la et relance l'installation."
  exit 1
}
# Node : sur PC à puce ARM, la version Intel (x64), seule compatible avec le moteur de dessin
$nodeArgs = @(); if ($arm) { $nodeArgs = @("--architecture", "x64") }
if (-not (Has "node")) { Install-WithWinget "OpenJS.NodeJS.LTS" "Node" $nodeArgs }
if (-not (Has "ffmpeg")) { Install-WithWinget "Gyan.FFmpeg" "ffmpeg" }
# Git : sert au pilote automatique (GitHub). S'il ne s'installe pas ici, le studio réessaiera au moment voulu.
if (-not (Has "git")) { try { Install-WithWinget "Git.Git" "Git" } catch { Write-Host "  Git sera installé plus tard par le studio." } }
Refresh-Path
foreach ($c in @("node", "ffmpeg")) {
  if (-not (Has $c)) { Write-Host "  $c est installé mais pas encore visible : ferme cette fenêtre, rouvre-la et relance."; exit 1 }
}
if (-not ((ffmpeg -version) -match "enable-libass")) { Write-Host "  ffmpeg sans sous-titres (libass) : winget install Gyan.FFmpeg"; exit 1 }
$nodeMaj = [int]((node -p "process.versions.node.split('.')[0]"))
if ($nodeMaj -lt 22) {
  winget upgrade --id OpenJS.NodeJS.LTS -e --silent --accept-source-agreements --accept-package-agreements @nodeArgs | Out-Null
  Refresh-Path
  $nodeMaj = [int]((node -p "process.versions.node.split('.')[0]"))
  if ($nodeMaj -lt 22) { Write-Host "  Node est trop ancien (22 ou plus) : ferme cette fenêtre, rouvre-la et relance."; exit 1 }
}
if ($arm -and ((node -p "process.arch") -ne "x64")) {
  Write-Host "  PC à puce ARM : il faut la version x64 de Node. Désinstalle Node, puis relance l'installation."
  exit 1
}
Write-Host "  OK"

Write-Host "== 2/6  Fuseaux horaires (Windows n'en a pas pour Python) =="
& py -3 -m pip install --quiet --disable-pip-version-check tzdata
Write-Host "  OK"

Write-Host "== 3/6  Moteur de dessin (2 à 5 minutes) =="
Write-Host "  Si Windows demande d'autoriser « Node.js » sur le réseau, tu peux cliquer Annuler : ça marche quand même."
Push-Location cartoon
npm ci --no-audit --no-fund
Pop-Location

Write-Host "== 4/6  Fichier des clés =="
if (-not (Test-Path ".env")) { Copy-Item ".env.example" ".env"; Write-Host "  .env créé : le studio y rangera tes clés" }
New-Item -ItemType Directory -Force -Path "accounts" | Out-Null

Write-Host "== 5/6  Essai de dessin =="
node cartoon/logo.mjs essai-installation.png | Out-Null
if (Test-Path "essai-installation.png") { Write-Host "  OK : ouvre essai-installation.png, tu dois voir le personnage" }
else { Write-Host "  L'essai a échoué : montre ce message à Claude" }
Write-Host "== Navigateur de dessin (une seule fois, 90 Mo) =="
Push-Location cartoon
node -e "require('@remotion/renderer').ensureBrowser().then(()=>console.log('  OK')).catch(e=>console.log('  A refaire plus tard : '+e.message))"
Pop-Location

Write-Host "== 6/6  Fenêtre du studio =="
$pyFen = "-3.12"
& py -3.12 -c "import sys" 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { $pyFen = "-3" }
try {
  & py $pyFen -m venv studio\.venv
  & studio\.venv\Scripts\python.exe -m pip install -q --disable-pip-version-check -U pip
  & studio\.venv\Scripts\python.exe -m pip install -q --disable-pip-version-check -U --prefer-binary pywebview
  if ($LASTEXITCODE -eq 0) { Write-Host "  OK : le studio s'ouvrira dans sa propre fenêtre" } else { throw "pip" }
} catch { Write-Host "  Pas grave : le studio s'ouvrira dans une fenêtre Edge" }
Write-Host "Installation terminée. Sur Windows, les commandes du moteur se lancent avec :  py engine.py ..."
