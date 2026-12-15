#!/usr/bin/env python3
"""Prépare le texte à coller dans l'environnement cloud de Claude (variables d'environnement).
Marche sur Mac ET sur Windows :   python3 cloud/preparer-cles.py   (Windows : py cloud\\preparer-cles.py)
Lit .env et accounts/ sur cet ordinateur, écrit cloud/cles-a-coller.txt (jamais envoyé sur GitHub),
et n'affiche aucune clé à l'écran."""
import json, os, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
os.chdir(root)
env = {}
if Path(".env").exists():
    for line in Path(".env").read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
tz = env.get("TOONPILOT_TZ") or "Europe/Paris"
lines = ["TZ=" + tz, "TOONPILOT_TZ=" + tz]
for k in ("ELEVENLABS_API_KEY", "UPLOADPOST_API_KEY", "UPLOADPOST_PROFILE"):
    lines.append("%s=%s" % (k, env.get(k, "")))
acc = Path("accounts")
c = {}
if (acc / "google_client.json").exists():
    c = json.loads((acc / "google_client.json").read_text(encoding="utf-8"))
    c = c.get("installed") or c.get("web") or c
if c:
    lines += ["YT_CLIENT_ID=%s" % c.get("client_id", ""), "YT_CLIENT_SECRET=%s" % c.get("client_secret", "")]
for f in sorted(acc.glob("youtube-*.json")) if acc.exists() else []:
    label = f.stem[len("youtube-"):].upper().replace("-", "_")
    lines.append("YT_REFRESH_TOKEN_%s=%s" % (label, json.loads(f.read_text(encoding="utf-8")).get("refresh_token", "")))
out = Path("cloud/cles-a-coller.txt")
out.write_text("\n".join(lines) + "\n", encoding="utf-8")
try: os.chmod(out, 0o600)
except Exception: pass
vides = [l.split("=")[0] for l in lines if l.endswith("=")]
print("Écrit : %s (%d lignes)." % (out, len(lines)))
print("Valeurs vides : " + (", ".join(vides) if vides else "aucune"))
print("YouTube : " + ("branché" if c else "pas branché (seul TikTok partira depuis le cloud)"))
