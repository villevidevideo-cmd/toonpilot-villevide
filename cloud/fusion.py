#!/usr/bin/env python3
"""Répare un conflit Git sur les fichiers que l'ordinateur et le cloud modifient tous les deux (12/12/2026).

    python3 cloud/fusion.py <fichier>     (appelé par cloud/sauver.sh pendant un rebase en conflit)

- registry.json : on garde toutes les vidéos des deux côtés ; pour une même vidéo, l'état le plus avancé gagne
  et les publications (« posted ») des deux côtés sont réunies (un lien rempli l'emporte sur un lien vide).
- journal/*.txt, sujets.md et autres textes : on garde toutes les lignes des deux côtés, sans doublon.
Rend 0 si le fichier est réparé (et ajouté à Git), 1 sinon : sauver.sh annule alors proprement.
"""
import json, subprocess, sys

ORDRE = ["written", "voiced", "rendered", "posted"]


def version(etape, chemin):
    r = subprocess.run(["git", "show", ":%d:%s" % (etape, chemin)], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None


def rang(e):
    try:
        return ORDRE.index((e or {}).get("state", "written"))
    except ValueError:
        return 0


def fusion_publications(a, b):
    out = dict(a or {})
    for k, v in (b or {}).items():
        if k not in out or (not (out[k] or {}).get("url") and (v or {}).get("url")):
            out[k] = v
    return out


def fusion_registre(a, b):
    ra, rb = json.loads(a or "{}"), json.loads(b or "{}")
    out = dict(ra)
    out["episodes"] = dict(ra.get("episodes") or {})
    for nom, eb in (rb.get("episodes") or {}).items():
        ea = out["episodes"].get(nom)
        if ea is None:
            out["episodes"][nom] = eb
            continue
        garde = dict(eb if rang(eb) > rang(ea) else ea)
        garde["posted"] = fusion_publications(ea.get("posted"), eb.get("posted"))
        if garde["posted"] and rang(garde) < ORDRE.index("posted"):
            garde["state"] = "posted"
        out["episodes"][nom] = garde
    return json.dumps(out, ensure_ascii=False, indent=2) + "\n"


def fusion_lignes(a, b):
    vues, out = set(), []
    for ligne in (a or "").splitlines() + (b or "").splitlines():
        if ligne.strip() and ligne in vues:
            continue
        vues.add(ligne)
        out.append(ligne)
    return "\n".join(out) + "\n"


def main(chemin):
    a, b = version(2, chemin), version(3, chemin)
    if a is None and b is None:
        return 1
    try:
        texte = fusion_registre(a, b) if chemin.endswith("registry.json") else (
            fusion_lignes(a, b) if chemin.endswith((".txt", ".md", ".log")) else None)
    except Exception as e:
        print("fusion impossible pour %s : %s" % (chemin, e))
        return 1
    if texte is None:
        return 1
    with open(chemin, "w", encoding="utf-8") as f:
        f.write(texte)
    return subprocess.run(["git", "add", "--", chemin]).returncode


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
