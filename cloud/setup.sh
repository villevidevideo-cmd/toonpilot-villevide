#!/bin/bash
# Prépare une machine Linux vierge (session cloud) pour faire tourner le moteur.
# À lancer au début de chaque session :  bash cloud/setup.sh
set -e
cd "$(dirname "$0")/.."
export TZ=${TOONPILOT_TZ:-Europe/Paris} DEBIAN_FRONTEND=noninteractive
SUDO=""; [ "$(id -u)" != "0" ] && SUDO="sudo"

echo "== 1/4 outils système =="
if ! command -v ffmpeg >/dev/null || ! ffmpeg -version | grep -q "enable-libass"; then
  $SUDO apt-get update -qq
  $SUDO apt-get install -y -qq ffmpeg >/dev/null
fi
# bibliothèques dont le navigateur invisible de Remotion a besoin
for p in libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libgbm1 libxrandr2 libxkbcommon0 libxfixes3 \
         libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libasound2 libasound2t64 fonts-liberation; do
  dpkg -s "$p" >/dev/null 2>&1 || $SUDO apt-get install -y -qq "$p" >/dev/null 2>&1 || true
done
ffmpeg -version | head -1
node --version
python3 --version

echo "== 2/4 moteur de dessin =="
(cd cartoon && npm ci --no-audit --no-fund 2>&1 | tail -1)

echo "== 3/4 clés (présence seulement, jamais affichées) =="
manque=0
# UPLOADPOST_PROFILE : celui de la 1re chaîne ; facultatif si chaque chaîne a son profil dans sa bible (tiktok_profile)
[ -z "$UPLOADPOST_PROFILE" ] && grep -lq '"tiktok_profile": *"[^"]' series/*/bible.json 2>/dev/null && export UPLOADPOST_PROFILE="(par chaîne)"
for v in ELEVENLABS_API_KEY UPLOADPOST_API_KEY UPLOADPOST_PROFILE; do
  if [ -n "${!v}" ]; then echo "  $v : ok"; else echo "  $v : MANQUE"; manque=1; fi
done
# YouTube est facultatif : sans ses clés, seul TikTok part (le dire dans le compte rendu).
yt=0
for v in YT_CLIENT_ID YT_CLIENT_SECRET YT_REFRESH_TOKEN_MAIN; do [ -n "${!v}" ] && yt=$((yt+1)); done
if [ $yt = 3 ]; then echo "  YouTube : ok (projet Google)"; else echo "  YouTube : par Upload-Post (chaîne reliée au même profil que TikTok)"; fi

echo "== 4/4 essai de dessin =="
node cartoon/logo.mjs /tmp/essai-logo.png '{"webfonts":true}' && echo "  dessin : ok (/tmp/essai-logo.png)"
git config user.name  >/dev/null 2>&1 || git config user.name  "Tournée cloud"
git config user.email >/dev/null 2>&1 || git config user.email "tournee@users.noreply.github.com"
[ $manque = 0 ] && echo "PRÊT" || { echo "DES CLÉS MANQUENT : rien ne pourra être publié"; exit 2; }
