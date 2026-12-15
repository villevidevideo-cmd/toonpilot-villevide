#!/bin/bash
# Crée l'appli « Toon Pilot Studio » sur le Bureau du Mac : son nom et son icône dans le Dock,
# une vraie fenêtre (pas un onglet de navigateur), et le studio s'ouvre même Claude fermé.
#   bash studio/appli/creer-appli-mac.sh
set -e
RACINE="$(cd "$(dirname "$0")/../.." && pwd)"
APP="$HOME/Desktop/Toon Pilot Studio.app"
NOM="Toon Pilot Studio"

# On remplace seulement une ancienne version de cette appli.
if [ -d "$APP" ] && [ -f "$APP/Contents/Info.plist" ] && grep -q "com.toonpilot.studio" "$APP/Contents/Info.plist"; then
  rm -rf "$APP"
fi
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp "$RACINE/studio/appli/icone.icns" "$APP/Contents/Resources/icone.icns"

# Les dossiers où l'installation a trouvé node, ffmpeg, python3 et claude (Homebrew, nvm, installation à la main…)
TPATH=""
for c in node ffmpeg ffprobe python3 claude; do
  d=$(dirname "$(command -v "$c" 2>/dev/null)" 2>/dev/null)
  case ":$TPATH:" in *":$d:"*) ;; *) [ -n "$d" ] && [ "$d" != "." ] && TPATH="${TPATH:+$TPATH:}$d" ;; esac
done
# 1. La vraie appli : compilée ici (outils Apple déjà installés avec python3). Sinon, un lanceur simple.
if xcrun swiftc -O -o "$APP/Contents/MacOS/$NOM" "$RACINE/studio/appli/Studio.swift" >/dev/null 2>&1; then
  EXE="$NOM"; DISCRET="false"
else
  EXE="studio"; DISCRET="true"
  RQ=$(printf '%q' "$RACINE")
  cat > "$APP/Contents/MacOS/studio" <<LANCEUR
#!/bin/bash
export PATH="$TPATH:/opt/homebrew/bin:/usr/local/bin:\$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
cd $RQ || exit 1
mkdir -p studio/data
if ! curl -fsS -m 2 -H "X-Studio: 1" http://127.0.0.1:4321/api/etat >/dev/null 2>&1; then
  nohup python3 studio.py --sans-navigateur >> studio/data/studio.log 2>&1 &
fi
if [ -x studio/.venv/bin/python ]; then exec studio/.venv/bin/python studio.py fenetre >> studio/data/studio.log 2>&1; fi
for i in \$(seq 1 40); do curl -fsS -m 1 -H "X-Studio: 1" http://127.0.0.1:4321/api/etat >/dev/null 2>&1 && break; sleep 0.25; done
open "http://127.0.0.1:4321"
LANCEUR
  chmod +x "$APP/Contents/MacOS/studio"
fi

RACINE_XML=$(printf '%s' "$RACINE" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g')
TPATH_XML=$(printf '%s' "$TPATH" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g')
cat > "$APP/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>$NOM</string>
  <key>CFBundleDisplayName</key><string>$NOM</string>
  <key>CFBundleIdentifier</key><string>com.toonpilot.studio</string>
  <key>CFBundleVersion</key><string>1.0</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleExecutable</key><string>$EXE</string>
  <key>CFBundleIconFile</key><string>icone</string>
  <key>LSMinimumSystemVersion</key><string>11.0</string>
  <key>LSUIElement</key><$DISCRET/>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
  <key>ToonPilotRacine</key><string>$RACINE_XML</string>
  <key>ToonPilotPath</key><string>$TPATH_XML</string>
</dict></plist>
PLIST

codesign --force --deep --sign - "$APP" >/dev/null 2>&1 || true
touch "$APP"
echo "Appli créée : $APP"
