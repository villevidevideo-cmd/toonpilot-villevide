#!/bin/bash
# Installe le moteur sur un Mac. À lancer une seule fois :  bash installer.sh
set -e
cd "$(dirname "$0")"
echo "== 1/4  Outils =="
manque=0
command -v python3 >/dev/null || { echo "  MANQUE python3  ->  xcode-select --install"; manque=1; }
command -v node    >/dev/null || { echo "  MANQUE node     ->  brew install node"; manque=1; }
command -v ffmpeg  >/dev/null || { echo "  MANQUE ffmpeg   ->  brew install ffmpeg"; manque=1; }
[ $manque = 1 ] && { echo "Installe ce qui manque puis relance."; exit 1; }
ffmpeg -version | grep -q "enable-libass" || { echo "  ffmpeg sans sous-titres (libass) : brew reinstall ffmpeg"; exit 1; }
[ "$(node -p "process.versions.node.split('.')[0]")" -ge 22 ] || { echo "  node trop ancien (22 ou plus) : brew upgrade node"; exit 1; }
echo "  OK"
echo "== 2/4  Moteur de dessin (2 à 5 minutes) =="
(cd cartoon && npm ci --no-audit --no-fund 2>&1 | tail -1)
echo "== 3/4  Fichier des clés =="
[ -f .env ] || { cp .env.example .env; chmod 600 .env; echo "  .env créé : il reste à y coller tes clés"; }
mkdir -p accounts && chmod 700 accounts
echo "== 4/4  Essai de dessin =="
node cartoon/logo.mjs essai-installation.png >/dev/null && echo "  OK : ouvre essai-installation.png, tu dois voir le personnage"
echo "== Navigateur de dessin (une seule fois, 90 Mo) =="
(cd cartoon && node -e "require('@remotion/renderer').ensureBrowser().then(()=>console.log('  OK')).catch(e=>console.log('  À refaire plus tard : '+e.message))")
echo "== Fenêtre du studio =="
if python3 -m venv studio/.venv >/dev/null 2>&1 \
   && studio/.venv/bin/python -m pip install -q --disable-pip-version-check -U pip >/dev/null 2>&1 \
   && studio/.venv/bin/python -m pip install -q --disable-pip-version-check -U --prefer-binary pywebview >/dev/null 2>&1; then
  echo "  OK : le studio s'ouvrira dans sa propre fenêtre"
else
  echo "  Pas grave : le studio s'ouvrira dans le navigateur"
fi
echo "Installation terminée."
