#!/bin/bash
# Prépare le texte à coller dans l'environnement cloud de Claude (variables d'environnement).
# Lit .env et accounts/ sur ce Mac, écrit cloud/cles-a-coller.txt (jamais envoyé sur GitHub),
# et n'affiche aucune clé à l'écran.
set -e
cd "$(dirname "$0")/.."
out=cloud/cles-a-coller.txt
python3 - "$out" <<'PY'
import json, sys
from pathlib import Path
env = {}
for line in Path(".env").read_text().splitlines():
    if "=" in line and not line.strip().startswith("#"):
        k, v = line.split("=", 1); env[k.strip()] = v.strip().strip('"').strip("'")
tz = env.get("TOONPILOT_TZ") or "Europe/Paris"
lines = ["TZ=" + tz, "TOONPILOT_TZ=" + tz]
for k in ("ELEVENLABS_API_KEY", "UPLOADPOST_API_KEY", "UPLOADPOST_PROFILE"):
    lines.append("%s=%s" % (k, env.get(k, "")))
acc = Path("accounts")
c = json.loads((acc / "google_client.json").read_text()) if (acc / "google_client.json").exists() else {}
c = c.get("installed") or c.get("web") or c
lines += ["YT_CLIENT_ID=%s" % c.get("client_id", ""), "YT_CLIENT_SECRET=%s" % c.get("client_secret", "")]
for f in sorted(acc.glob("youtube-*.json")):
    label = f.stem[len("youtube-"):].upper().replace("-", "_")
    lines.append("YT_REFRESH_TOKEN_%s=%s" % (label, json.loads(f.read_text()).get("refresh_token", "")))
Path(sys.argv[1]).write_text("\n".join(lines) + "\n")
vides = [l.split("=")[0] for l in lines if l.endswith("=")]
print("Écrit : %s (%d lignes)." % (sys.argv[1], len(lines)))
print("Valeurs vides : " + (", ".join(vides) if vides else "aucune"))
PY
chmod 600 "$out"
