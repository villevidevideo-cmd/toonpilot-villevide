#!/usr/bin/env python3
"""
L'équipe d'analyse de Toonpilot : toutes les 72 heures, 5 agents lisent les chiffres de chaque chaîne
et écrivent le CAP que la tournée suivante applique. Mode d'emploi complet : equipe/EQUIPE.md

  python3 equipe.py service          dit, chaîne par chaîne, si un grand point est dû et quels agents appeler
  python3 equipe.py stats <série>    relève les chiffres (rangés dans equipe/<série>/stats/<date>.json)
  python3 equipe.py fait <série>     note que le grand point est terminé (le prochain dans 72 h)
  python3 equipe.py vues             relève les vues de toutes les chaînes, une fois par jour (gratuit)

Aucun scraping, aucun service en plus : TikTok et Instagram viennent d'Upload-Post, YouTube de son API officielle.
"""
import json, os, re, statistics, sys, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EQUIPE = ROOT / "equipe"
REGISTRE = ROOT / "registry.json"
DELAI_H = 70        # un grand point toutes les 72 h (70 pour ne pas rater la tournée du 3e soir)
MURE_H = 48         # une vidéo se juge après 48 h
MSG_DEJA = "vues déjà relevées aujourd'hui"
MSG_ERR = "relevé impossible :"
MIN_MURES = 6       # en dessous, pas assez de matière : on n'appelle aucun agent (et on ne consomme rien)
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass


def charger_env():
    f = ROOT / ".env"
    if f.exists():
        for l in f.read_text(encoding="utf-8").splitlines():
            if "=" in l and not l.lstrip().startswith("#"):
                k, v = l.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def maintenant():
    return datetime.now(timezone.utc)


def date_de(v):
    for x in (v.get("scheduled"), v.get("date")):
        if not x:
            continue
        try:
            t = datetime.fromisoformat(str(x).replace("Z", "+00:00"))
            return t if t.tzinfo else t.replace(tzinfo=timezone.utc)
        except ValueError:
            pass
    return None


def episodes():
    if not REGISTRE.exists():
        return {}
    return json.loads(REGISTRE.read_text(encoding="utf-8")).get("episodes", {})


def series():
    return sorted({r.get("series") for r in episodes().values() if r.get("series") and r.get("posted")})


def historique():
    """Upload-Post : relie chaque envoi (même programmé) à son identifiant final."""
    import tiktok
    par_id, page = {}, 1
    limite = maintenant() - timedelta(days=30)
    while page <= 6:
        code, d = tiktok._curl([tiktok.API + "/uploadposts/history?limit=100&page=%d" % page])
        h = d.get("history") or [] if code == 200 else []
        vieux = False
        for x in h:
            try:
                t = datetime.fromisoformat(x["upload_timestamp"].replace("Z", "+00:00"))
                vieux = vieux or (t.replace(tzinfo=t.tzinfo or timezone.utc) < limite)
            except (KeyError, ValueError):
                pass
            if x.get("success") and x.get("request_id"):
                for i in (x.get("request_id"), x.get("job_id")):
                    if i:
                        par_id[i] = x["request_id"]
        if len(h) < 100 or vieux:
            break
        page += 1
    return par_id


def _analytics_sur(rid):
    try:
        return analytics(rid)
    except Exception:
        return {}


def analytics(rid):
    import tiktok
    code, d = tiktok._curl([tiktok.API + "/uploadposts/post-analytics/" + urllib.parse.quote(rid)])
    if code != 200:
        return {}
    out = {}
    for plat, pv in (d.get("platforms") or {}).items():
        m = pv.get("post_metrics") or {}
        fyp = next((s.get("percentage") for s in m.get("impression_sources") or [] if s.get("impression_source") == "For You"), None)
        out[plat] = {"vues": m.get("views") or 0, "commentaires": m.get("comments") or 0, "partages": m.get("shares") or 0,
                     "enregistrements": m.get("saves") or 0, "likes": m.get("likes") or 0,
                     "temps_moyen_s": m.get("avg_watch_seconds"), "vue_en_entier": m.get("full_video_watched_rate"),
                     "abonnes_gagnes": m.get("new_followers"), "part_pour_toi": fyp}
    return out


def youtube_stats(par_compte):
    import youtube
    out = {}
    for label, ids in par_compte.items():
        try:
            jeton, _ = youtube.access_token(label)
        except Exception as e:
            print("  YouTube (%s) non lu : %s" % (label, str(e)[:120]))
            continue
        for i in range(0, len(ids), 50):
            url = "https://www.googleapis.com/youtube/v3/videos?part=statistics&id=" + ",".join(ids[i:i + 50])
            try:
                d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"Authorization": "Bearer " + jeton}), timeout=60))
            except Exception as e:
                print("  YouTube (%s) non lu : %s" % (label, str(e)[:120]))
                continue
            for x in d.get("items", []):
                s = x.get("statistics", {})
                out[x["id"]] = {"vues": int(s.get("viewCount", 0)), "likes": int(s.get("likeCount", 0)), "commentaires": int(s.get("commentCount", 0))}
    return out


def releve(serie, par_id=None):
    charger_env()
    par_id = par_id if par_id is not None else historique()
    lignes, yt = [], {}
    eps = {n: r for n, r in episodes().items() if r.get("series") == serie and r.get("posted")}
    for r in eps.values():
        for k, v in r["posted"].items():
            m = re.search(r"(?:shorts/|v=)([\w-]{11})", v.get("url") or "")
            if k.startswith("youtube") and m:
                yt.setdefault("main" if k == "youtube" else k[len("youtube-"):], []).append(m.group(1))
    yts = youtube_stats(yt) if yt else {}
    # 26/11 : les chiffres Upload-Post de toutes les vidéos sont lus en même temps (avant : l'un après l'autre),
    # et une vidéo YouTube envoyée par Upload-Post (sans compte Google relié) a enfin ses vues.
    rids = {par_id.get(v.get("request_id")) or par_id.get(v.get("job_id"))
            for r in eps.values() for k, v in r["posted"].items() if isinstance(v, dict)} - {None}
    stats_rid = {}
    if rids:
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(max_workers=8) as ex:
            for rid, res in zip(list(rids), ex.map(lambda i: _analytics_sur(i), list(rids))):
                stats_rid[rid] = res
    for nom, r in eps.items():
        plats, quand, vus = {}, None, set()
        for k, v in r["posted"].items():
            t = date_de(v)
            quand = min(quand, t) if quand and t else (quand or t)
            if k.startswith("youtube"):
                m = re.search(r"(?:shorts/|v=)([\w-]{11})", v.get("url") or "")
                if m and m.group(1) in yts:
                    plats[k] = yts[m.group(1)]
                    continue
            rid = par_id.get(v.get("request_id")) or par_id.get(v.get("job_id"))
            if rid and rid not in vus:
                vus.add(rid)
                for p, x in stats_rid.get(rid, {}).items():
                    plats.setdefault(p, x)
        if not quand or quand > maintenant():
            continue        # pas encore publiée
        somme = lambda c: sum(x.get(c) or 0 for x in plats.values())
        temps = [x["temps_moyen_s"] for x in plats.values() if x.get("temps_moyen_s")]
        lignes.append({"nom": nom, "titre": r.get("title", ""), "publiee": quand.isoformat(),
                       "age_h": round((maintenant() - quand).total_seconds() / 3600), "vues": somme("vues"),
                       "commentaires": somme("commentaires"), "partages": somme("partages"),
                       "enregistrements": somme("enregistrements"),
                       "temps_moyen_s": round(max(temps), 1) if temps else None, "plateformes": plats})
    lignes.sort(key=lambda x: x["vues"], reverse=True)
    return lignes


def signaux(lignes):
    """Quels agents ont une vraie raison d'intervenir : un agent sans signal ne tourne pas."""
    mures = [x for x in lignes if x["age_h"] >= MURE_H]
    if len(mures) < MIN_MURES:
        return mures, None, {}
    med = statistics.median(x["vues"] for x in mures) or 1
    raisons = {"RADAR": "le relevé des chiffres", "CHEF": "le verdict et le CAP"}
    temps = [x["temps_moyen_s"] for x in mures if x.get("temps_moyen_s")]
    if temps and statistics.median(temps) < 20:
        raisons["HOOK"] = "les gens restent %.0f s en moyenne : le début ou le milieu décroche" % statistics.median(temps)
    top = [x for x in mures if x["vues"] >= 2 * med]
    if top:
        raisons["SUJET"] = "%d vidéo(s) à 2× la médiane ou plus : un filon à décliner" % len(top)
    faibles = [x for x in mures if x["vues"] < max(100, med * 0.3)]
    if len(faibles) >= len(mures) * 0.3:
        raisons["ALGO"] = "%d vidéos sur %d ne sont presque pas poussées" % (len(faibles), len(mures))
    return mures, med, raisons


def agents_perso(serie):
    """Les agents ajoutés par le client pour cette chaîne (12/12/2026) : equipe/<série>/agents/<NOM>.md
    (1re ligne « # NOM », 2e ligne son rôle, ensuite sa mission). 3 au plus, appelés à chaque grand point."""
    d = EQUIPE / serie / "agents"
    out = []
    for f in sorted(d.glob("*.md"))[:3] if d.exists() else []:
        try:
            lignes = f.read_text(encoding="utf-8").splitlines()
        except Exception:
            continue
        role = next((l.strip() for l in lignes[1:] if l.strip()), "")
        out.append((f.stem.upper(), role[:160], f))
    return out


def dernier_point(serie):
    f = EQUIPE / serie / "dernier-point.txt"
    if not f.exists():
        return None
    try:
        return datetime.fromisoformat(f.read_text(encoding="utf-8").strip())
    except ValueError:
        return None


def cmd_stats(serie):
    lignes = releve(serie)
    d = EQUIPE / serie / "stats"
    d.mkdir(parents=True, exist_ok=True)
    mures, med, raisons = signaux(lignes)
    f = d / (maintenant().strftime("%Y-%m-%d") + ".json")
    f.write_text(json.dumps({"releve": maintenant().isoformat(), "serie": serie, "mediane_vues": med, "agents": raisons, "videos": lignes},
                            ensure_ascii=False, indent=1), encoding="utf-8")
    print("%s : %d vidéos publiées, %d de plus de 48 h, médiane %s vues → %s" % (serie, len(lignes), len(mures), med if med is not None else "?", f.relative_to(ROOT)))
    for x in lignes[:5]:
        print("  %6d vues · %3d com. · %3d partages · %3d enreg. · %s" % (x["vues"], x["commentaires"], x["partages"], x["enregistrements"], (x["titre"] or x["nom"])[:50]))
    return raisons


def cmd_service():
    liste = series()
    if not liste:
        print("Aucune vidéo publiée pour l'instant : pas de grand point.")
        return
    par_id = None
    for s in liste:
        t = dernier_point(s)
        if t and maintenant() - t < timedelta(hours=DELAI_H):
            reste = DELAI_H - (maintenant() - t).total_seconds() / 3600
            print("%s : pas de grand point (prochain dans %.0f h). Applique equipe/%s/CAP.md." % (s, reste, s))
            continue
        charger_env()
        par_id = historique() if par_id is None else par_id
        mures, med, raisons = signaux(releve(s, par_id))
        if not raisons:
            print("%s : trop tôt, %d vidéo(s) de plus de 48 h sur les %d nécessaires. Aucun agent appelé." % (s, len(mures), MIN_MURES))
            continue
        print("%s : GRAND POINT À FAIRE (suis equipe/EQUIPE.md). Agents à appeler :" % s)
        for a, r in raisons.items():
            print("  - %s : %s" % (a, r))
        for nom, role, f in agents_perso(s):
            print("  - %s (agent perso, mission : %s) : %s" % (nom, f.relative_to(ROOT).as_posix(), role))


def cmd_fait(serie):
    d = EQUIPE / serie
    d.mkdir(parents=True, exist_ok=True)
    (d / "dernier-point.txt").write_text(maintenant().isoformat(), encoding="utf-8")
    print("%s : grand point noté, le prochain dans 72 h." % serie)


def cmd_vues(force=False):
    """Les vues de toutes les chaînes, une fois par jour (12/12/2026) : l'accueil du studio n'attend plus
    le grand point des 72 h pour montrer les chiffres des vidéos récentes. Gratuit (Upload-Post et YouTube)."""
    jour = maintenant().strftime("%Y-%m-%d")
    for s in series():
        if not force and (EQUIPE / s / "stats" / (jour + ".json")).exists():
            print("%s : %s" % (s, MSG_DEJA))
            continue
        try:
            cmd_stats(s)
        except Exception as e:
            print("%s : %s %s" % (s, MSG_ERR, str(e)[:120]))


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["service"]:
        cmd_service()
    elif len(a) == 2 and a[0] == "stats":
        cmd_stats(a[1])
    elif a[:1] == ["vues"] or a[:1] == ["views"]:
        cmd_vues("--force" in a)
    elif len(a) == 2 and a[0] == "fait":
        cmd_fait(a[1])
    else:
        print(__doc__)
