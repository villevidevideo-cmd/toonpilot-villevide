#!/usr/bin/env python3
"""
STORY ENGINE — histoires en images fixes -> vidéo verticale (TikTok / YouTube Shorts).

Un épisode = un dossier dans episodes/ avec :
  episode.json        le script découpé en scènes (texte + prompt d'image)
  images/01.png ...   une image par scène (générées avec Higgsfield)

Commandes :
  python3 engine.py prompts  <episode>   affiche les prompts d'image, scène par scène
  python3 engine.py voice    <episode>   génère la voix off (ElevenLabs) + le minutage mot à mot
  python3 engine.py render   <episode>   monte la vidéo finale (zoom lent, sous-titres, musique)
  python3 engine.py fake     <episode>   fabrique des images provisoires (test sans crédits)
  python3 engine.py all      <episode>   voice + render

Séries (une série = series/<slug>/bible.json : ton, style d'image, personnages, arc) :
  python3 engine.py new      <slug> <n>  crée l'épisode <slug>-pNN prérempli depuis la bible
  python3 engine.py check    <episode>   contrôle le script (durée, accroche, chute, hashtags…)
  python3 engine.py package  <episode>   écrit out/post.txt (titre, description, hashtags)
  python3 engine.py status   .           tableau de bord : écrit / voix / monté / posté
  python3 engine.py posted   <episode> <youtube|tiktok> <lien>   note une publication

Publication YouTube directe (API officielle, sans navigateur) :
  python3 engine.py yt-connect <chaine>              autorise une chaîne, une seule fois (ex. main)
  python3 engine.py yt-post <episode> [visibilité] [chaine]   envoie la vidéo ; visibilité = private
                                                     (défaut), unlisted ou public ; chaine = main

Tournée quotidienne (chaînes dont la bible porte "auto": true) :
  python3 engine.py daily [n] [test]     monte les n plus anciennes vidéos en attente (12 par défaut) et
                                         les programme sur YouTube + TikTok aux créneaux du jour
                                         (« slots » de la bible) ; « test » = à blanc, rien ne part.
                                         Le compte rendu s'écrit dans journal/<date>.txt

Musique de fond (banque music/<ambiance>/, composée avec ElevenLabs Music) :
  python3 engine.py music <ambiance> "<description en anglais>" [secondes]

Sons TikTok (bibliothèque commerciale de TikTok, libres de droits sur TikTok) :
  python3 engine.py tt-sounds "<mot>"     cherche des sons (« phonk », « lofi », « suspense »…) ; « . » = tendances

Publication TikTok directe (service Upload-Post, sans navigateur) :
  python3 engine.py tt-post <episode> [visibilité] [profil] [date]
        visibilité = private (défaut, « moi uniquement ») ou public ; profil = celui du .env ;
        date = programmation, ex. 2026-11-20T18:30 (heure de Paris)
  python3 engine.py tt-status <episode>              où en est l'envoi TikTok

Aucune dépendance à installer : Python standard + ffmpeg.
"""
import array, base64, hashlib
import json
import math
import os
import re
import subprocess
import sys
import urllib.request
import urllib.error
from datetime import date, datetime, timedelta
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import ssl as _ssl

if os.name == "nt":  # Windows : lancé sans console, chaque outil (ffmpeg, node, claude…) ouvrirait sa fenêtre noire
    try:
        import ctypes
        if not ctypes.windll.kernel32.GetConsoleWindow():
            _popen_init = subprocess.Popen.__init__
            def _sans_fenetre(self, *a, **k):
                if not k.get("creationflags"):
                    k["creationflags"] = subprocess.CREATE_NO_WINDOW
                _popen_init(self, *a, **k)
            subprocess.Popen.__init__ = _sans_fenetre
    except Exception:
        pass
try:
    if _ssl.create_default_context().cert_store_stats().get("x509_ca", 0) == 0 and os.path.exists("/etc/ssl/cert.pem"):
        _ssl._create_default_https_context = lambda: _ssl.create_default_context(cafile="/etc/ssl/cert.pem")
except Exception:
    pass

# Sous Windows, Python lit et écrit les fichiers en cp1252 : les accents des scripts cassent.
# On relance le moteur en mode UTF-8 (une seule fois).
if os.name == "nt" and not sys.flags.utf8_mode:
    sys.exit(subprocess.call([sys.executable, "-X", "utf8"] + sys.argv))

ROOT = Path(__file__).resolve().parent
# Les créneaux, le journal et les dates sont à l'heure locale de l'acheteur (TOONPILOT_TZ dans .env,
# ex. Europe/Paris ou America/New_York), même sur un serveur à l'étranger. Paris par défaut.
def _env_tz():
    if os.environ.get("TOONPILOT_TZ"):
        return os.environ["TOONPILOT_TZ"].strip()
    try:
        for line in (ROOT / ".env").read_text(encoding="utf-8").splitlines():
            if line.strip().startswith("TOONPILOT_TZ="):
                v = line.split("=", 1)[1].strip().strip('"').strip("'")
                if v:
                    return v
    except OSError:
        pass
    return "Europe/Paris"
LOCAL_TZ = _env_tz()
os.environ["TZ"] = LOCAL_TZ
try:
    import time as _time
    _time.tzset()
except AttributeError:
    pass


def ZoneInfo(name):
    """Fuseau horaire. Windows n'a pas la base des fuseaux : elle vient du paquet tzdata."""
    from zoneinfo import ZoneInfo as _Z, ZoneInfoNotFoundError
    try:
        return _Z(name)
    except ZoneInfoNotFoundError:
        die("fuseaux horaires absents (Windows) : lance  py -m pip install tzdata  puis recommence")


EPISODES = ROOT / "episodes"
FONTS = ROOT / "fonts"
MUSIC = ROOT / "music"
SERIES = ROOT / "series"
REGISTRY = ROOT / "registry.json"

# Règles d'écriture contrôlées par « check » (formats courts TikTok / Shorts)
RULES = {
    "seconds_min": 67, "seconds_real_min": 61, "seconds_max": 178,    # TikTok ne paie qu'au-delà d'une minute ; Short = 3 min max
    "image_every_min": 7, "image_every_max": 11,   # une image toutes les 7 à 11 s (2 plans par image)
    "scene_words_max": 42,                    # une image ne porte pas plus de ~11 s de voix
    "hook_words_max": 20,                     # 1re phrase : l'injustice, tout de suite
    "cliff_words_max": 12,                    # dernière phrase : la chute, courte
    "title_max": 80, "hashtags_max": 5,
}
BANNED_SCRIPT = ["abonne", "like", "lien en bio", "en commentaire", "la partie 2", "la suite est",
                 "follow", "subscribe", "link in bio", "in the comments", "comment below", "part 2"]
BANNED_POST = ["lien en bio", "link in bio", "généré par ia", "générée par ia", "intelligence artificielle",
               "#ia", "#ai", "ai generated", "achète", "achetez", "boutique", "promo"]

# ---------- Réglages par défaut (surchargés par episode.json) ----------
DEFAULTS = {
    "voice_id": "nPczCjzI2devNBz1zQrb",      # Brian — narrateur grave, anglais US
    "voice_model": "eleven_v4",               # TOUJOURS v4 : la seule voix vivante (les anciens modèles récitent)
    "voice_speed": 1.2,                       # sans effet sur v4 (il parle à son débit naturel) ; anciens modèles seulement
    "voice_tempo": 1.0,                       # accélération en plus, quand 1,2 chez ElevenLabs ne suffit pas
    "voice_stability": 0.0,                   # 0 = le plus vivant (réglage validé sur le site : stabilité 0, similarité 75)
    "voice_similarity": 0.75,
    "voice_style": 0.15,
    "voice_takes": 2,                         # prises au maximum si la voix accroche sur un mot
    "voice_glitch_max": 1,                    # mots douteux tolérés dans une prise
    "words_per_second": 3.2,                  # débit de la voix, sert à estimer la durée
    "language": "fr",                         # langue des vidéos : fr ou en (la bible la donne)
    "fps": 30,
    "width": 1080,
    "height": 1920,
    "zoom_supersample": 6,                    # anti-tremblement du zoom
    "shot_max": 5.0,                          # durée max d'un plan avant de recouper l'image
    "render_workers": 4,                      # plans calculés en parallèle
    "video_kbps": 4500,                       # débit vidéo maximum du fichier final
    "zoom": 0.12,                             # amplitude du zoom lent (12 %)
    "tail": 0.6,                              # silence à la fin (secondes)
    "sub_font": "Poppins",
    "sub_size": 108,
    "sub_y": 1240,                            # position verticale des sous-titres
    "sub_max_chars": 17,                      # longueur max d'un groupe de mots
    "sub_upper": True,
    "sub_highlight": "FFE600",                # couleur du mot prononcé (RRGGBB)
    "sub_mode": "groupe",                     # "mot" : un seul mot à la fois, au milieu (Shorts Roblox)
    "sub_colors": {},                         # mode "mot" : {"mot": "rouge" | "vert" | "jaune" | "RRGGBB"}
    "music_db": -10,                          # niveau de la musique (voix intacte)
    "cta": "Abonne-toi pour la partie {next} demain.",
    "cta_last": "Abonne-toi pour la prochaine histoire.",   # aussi utilisé pour une histoire complète
    "cta_follow": "Abonne-toi pour la prochaine vidéo.",     # toujours ajouté à la toute fin
    "part_label_seconds": 2.5,                # durée d'affichage de « PART 1 »
}
IMG_EXT = (".png", ".jpg", ".jpeg", ".webp")


# ---------- Utilitaires ----------
def die(msg):
    print("ERREUR : " + msg, file=sys.stderr)
    sys.exit(1)


def run(cmd, cwd=None):
    p = subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if p.returncode != 0:
        die("commande échouée : %s\n%s" % (" ".join(map(str, cmd[:6])), p.stderr[-1500:]))
    return p.stdout


def load_env():
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def load_bible(slug):
    if not slug:
        return None
    f = SERIES / slug / "bible.json"
    if not f.exists():
        die("bible introuvable : %s" % f)
    return json.loads(f.read_text())


def reg_load():
    return json.loads(REGISTRY.read_text()) if REGISTRY.exists() else {"episodes": {}}


def reg_update(name, ep=None, state=None, **extra):
    """Registre : une ligne par épisode, pour ne jamais reposter ni perdre le fil d'une série."""
    reg = reg_load()
    row = reg["episodes"].setdefault(name, {"state": "written", "posted": {}})
    if ep:
        row.update({"series": ep.get("series_slug") or ep.get("series", ""),
                    "part": ep.get("part"), "title": ep.get("title", "")})
    order = ["written", "voiced", "rendered", "posted"]
    if state and order.index(state) >= order.index(row.get("state", "written")):
        row["state"] = state
    row.update(extra)
    row["updated"] = date.today().isoformat()
    REGISTRY.write_text(json.dumps(reg, indent=1, ensure_ascii=False))
    return row


def faire_miniature(name, video):
    """Une petite image de la vidéo (360 px, ~20 Ko) dans episodes/<ep>/miniature.jpg (12/12/2026) : elle part
    dans le dépôt avec la sauvegarde, et le studio de l'ordinateur la montre même pour une vidéo faite dans le cloud."""
    try:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "1.2", "-i", str(video), "-frames:v", "1",
                        "-vf", "scale=360:-2", "-q:v", "6", str(EPISODES / name / "miniature.jpg")],
                       capture_output=True, timeout=60)
    except Exception:
        pass


def reg_sync():
    """Aligne le registre sur le disque : épisodes absents, voix et vidéos déjà produites."""
    for f in sorted(EPISODES.glob("*/episode.json")):
        d = f.parent
        state = "written"
        if (d / "build" / "voice.mp3").exists():
            state = "voiced"
        if (d / "out" / (d.name + ".mp4")).exists():
            state = "rendered"
        row = reg_load()["episodes"].get(d.name)
        if row is None or row.get("state") != "posted" and row.get("state") != state:
            if row is not None and state == "written":
                continue
            reg_update(d.name, json.loads(f.read_text()), state)
    return reg_load()


def load_episode(name):
    ep_dir = EPISODES / name
    f = ep_dir / "episode.json"
    if not f.exists():
        die("introuvable : %s" % f)
    ep = json.loads(f.read_text())
    cfg = dict(DEFAULTS)
    bible = load_bible(ep.get("series_slug"))
    if bible:
        # La bible fournit le style, la voix et les personnages ; l'épisode peut surcharger.
        cfg.update({k: v for k, v in bible.items() if k in DEFAULTS})
        ep.setdefault("style", bible.get("style", ""))
        ep.setdefault("series", bible.get("title", ""))
        chars = dict(bible.get("characters", {}))
        chars.update(ep.get("characters", {}))   # personnages propres à cette histoire
        for sc in ep.get("scenes", []):
            for key, desc in chars.items():
                sc["image_prompt"] = sc.get("image_prompt", "").replace("{%s}" % key, desc)
    cfg.update({k: v for k, v in ep.items() if k in DEFAULTS})
    ep["kind"] = ep.get("kind") or (bible or {}).get("kind") or "images"
    add_cta(ep, cfg, bible)
    if not ep.get("scenes"):
        die("episode.json ne contient aucune scène")
    (ep_dir / "build").mkdir(exist_ok=True)
    (ep_dir / "images").mkdir(exist_ok=True)
    (ep_dir / "out").mkdir(exist_ok=True)
    return ep_dir, ep, cfg


def add_cta(ep, cfg, bible):
    """Ajoute toujours l'appel à l'abonnement comme dernière phrase, dans la même prise de
    voix. Il n'a pas d'image à lui : la dernière image de l'histoire reste à l'écran."""
    if not ep.get("scenes") or not cfg.get("cta") or any(sc.get("is_cta") for sc in ep["scenes"]):
        return
    if not ep.get("part"):
        text = cfg["cta_last"]                  # une histoire complète par vidéo
    else:
        part = int(ep["part"])
        total = ep.get("parts_total") or (len(bible.get("arc", [])) if bible else 0)
        text = cfg["cta_last"] if (total and part >= total) else cfg["cta"].format(next=part + 1)
    follow = (cfg.get("cta_follow") or "").strip()
    if follow and not any(k in text.lower() for k in ("abonne", "follow", "subscribe")):
        # Règle de l'utilisateur : chaque vidéo finit par l'appel à s'abonner, après la question.
        text = text.rstrip() + " " + follow
    cta = {"text": text, "image_prompt": "", "is_cta": True}
    if ep.get("cta_shot"):
        cta["shot"] = ep["cta_shot"]            # dessin animé : la fin a sa propre scène
    if ep.get("cta_plans"):
        cta["plans"] = ep["cta_plans"]          # Roblox : la fin a ses propres plans
    ep["scenes"].append(cta)


def story_scenes(ep):
    return [sc for sc in ep["scenes"] if not sc.get("is_cta")]


def scene_image(ep_dir, i):
    for ext in IMG_EXT:
        p = ep_dir / "images" / ("%02d%s" % (i + 1, ext))
        if p.exists():
            return p
    return None


def audio_duration(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
               "-of", "default=nw=1:nk=1", str(path)])
    return float(out.strip())


# ---------- 1. Prompts d'image ----------
def cmd_prompts(name):
    ep_dir, ep, cfg = load_episode(name)
    style = ep.get("style", "").strip()
    for i, sc in enumerate(story_scenes(ep)):
        have = "OK " if scene_image(ep_dir, i) else "-- "
        print("%s%02d  %s" % (have, i + 1, sc["text"]))
        print("      PROMPT: %s%s\n" % (sc.get("image_prompt", ""), (" " + style) if style else ""))


# ---------- 2. Voix off + minutage ----------
def merge_punct(words):
    """En français « ? ! : ; » et les guillemets sont séparés par une espace : on les recolle."""
    out, prefix = [], None
    for w in words:
        w = dict(w)
        if not re.search(r"[0-9A-Za-zÀ-ÿ]", w["w"]):
            if out and prefix is None and not re.match(r"^[\u00ab\u201c(\u2014\u2013-]+$", w["w"]):
                out[-1]["w"] += w["w"]              # signe fermant : collé au mot d'avant
                if "end" in w:
                    out[-1]["end"] = w["end"]
            else:                                   # signe ouvrant : collé au mot d'après
                if prefix is None:
                    prefix = w
                else:
                    prefix["w"] += w["w"]
            continue
        if prefix is not None:
            w["w"] = prefix["w"] + w["w"]
            if "start" in prefix:
                w["start"] = prefix["start"]
            prefix = None
        out.append(w)
    if prefix is not None and out:
        out[-1]["w"] += prefix["w"]
    return out


def _norm_words(t):
    import unicodedata
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", t.replace("'", " ").replace("\u2019", " "))


class VoiceFlags(list):
    """Les mots douteux d'une prise, avec leur place : .idx (rang du mot dans le texte) et .times (secondes)."""
    def __init__(self):
        super().__init__()
        self.idx, self.times = [], []


def _son(t):
    """Le son d'un mot, à peu près : deux écritures qui se prononcent pareil ne sont pas une erreur de voix."""
    t = re.sub(r"^h", "", t)
    for a, b in ((r"ph", "f"), (r"[cs]h", "C"), (r"qu", "k"), (r"gu(?=[ei])", "g"), (r"c(?=[eiy])", "s"), (r"c", "k"),
                 (r"g(?=[eiy])", "j"), (r"eaux?|aux?", "o"), (r"oi", "W"), (r"ou", "U"),
                 (r"(ain|ein|in|im)(?=[^aeiouy]|$)", "I"), (r"(an|am|en|em)(?=[^aeiouy]|$)", "A"),
                 (r"(on|om)(?=[^aeiouy]|$)", "O"), (r"ai|ei", "e"), (r"y", "i"), (r"(.)\1+", r"\1")):
        t = re.sub(a, b, t)
    return re.sub(r"(es|er|ez|et|ent|e|s|t|d|x|z|p)$", "", t) if len(t) > 2 else t


def _same_sound(want, got):
    """Vrai si deux suites de mots sonnent presque pareil (moins de 3 sons d'écart)."""
    a, b = "".join(_son(w) for w in want), "".join(_son(w) for w in got)
    if abs(len(a) - len(b)) > 2:
        return False
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y)))
        prev = cur
    return prev[-1] < 3


def voice_glitches(mp3, text, key, lang="fr"):
    """Réécoute la prise avec la transcription d'ElevenLabs et renvoie les mots du texte qui n'y
    sont pas (ou mal) prononcés. None si la transcription n'a pas pu être faite."""
    import difflib
    lang3 = {"fr": "fra", "en": "eng", "es": "spa", "de": "deu", "it": "ita", "pt": "por"}.get(lang[:2].lower(), "fra")
    p = subprocess.run(["curl", "-sS", "--max-time", "300", "-X", "POST", "--config", "-",
                        "https://api.elevenlabs.io/v1/speech-to-text",
                        "-F", "model_id=scribe_v1",
                        "-F", "language_code=" + lang3, "-F", "timestamps_granularity=word",
                        "-F", "file=@" + str(mp3)],
                       input='header = "xi-api-key: %s"\n' % key,
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    try:
        stt = json.loads(p.stdout)
        heard = stt.get("text")
    except ValueError:
        stt, heard = {}, None
    if not heard:
        print("  (contrôle de la voix impossible : transcription indisponible)")
        return None
    want, got = _norm_words(text), _norm_words(heard)
    bad = VoiceFlags()
    sm = difflib.SequenceMatcher(None, want, got, autojunk=False)
    for op, a1, a2, b1, b2 in sm.get_opcodes():
        if op == "equal":
            continue
        miss = want[a1:a2]
        # chiffres écrits en lettres ou l'inverse : pas une erreur de voix
        if miss and all(w.isdigit() for w in got[b1:b2]) and got[b1:b2]:
            continue
        if miss and got[b1:b2] and _same_sound(miss, got[b1:b2]):     # même son, autre orthographe
            continue
        if any(len(w) > 2 for w in miss):
            bad.append(" ".join(miss))
            bad.idx.append(a1)
    # La transcription « devine » souvent le bon mot même quand la voix l'écrase : on regarde aussi
    # comment chaque mot a été entendu. Mot hésitant (la transcription doute) ou mot écrasé (dit
    # beaucoup plus vite que les autres mots de la prise) = mal articulé.
    ws = [w for w in stt.get("words", []) if w.get("type") == "word"]
    def letters(w):                           # lettres prononcées, à peu près (sans e/es/ent muets)
        t = re.sub(r"[^\w]", "", w["text"].lower().split("'")[-1])
        if lang3 == "fra":
            t = re.sub(r"(ent|es|e|s|x|t)$", "", t) if len(t) > 3 else t
            return len(re.sub(r"(eau|au|ou|eu|ai|ei|oi|an|en|on|in|un|ch|ph|qu|gn|ll|ss|rr|tt|mm|nn)", "#", t))
        t = re.sub(r"(e|es|ed)$", "", t) if len(t) > 3 else t
        return len(re.sub(r"(ough|igh|ee|ea|oo|ou|ai|ay|oa|ow|ch|sh|th|ph|wh|ck|ng|qu|ll|ss|tt|mm|nn)", "#", t))
    rates = sorted((w["end"] - w["start"]) / letters(w) for w in ws if letters(w) >= 4)
    med = rates[len(rates) // 2] if rates else 0
    for w in ws:
        n = letters(w)
        if n < 3:
            continue
        doubt = w.get("logprob", 0) < -0.1
        squashed = n >= 4 and med and (w["end"] - w["start"]) / n < 0.5 * med
        if doubt or squashed:
            bad.append("%s (%.0f s, %s)" % (w["text"].strip(".,;:!?"), w["start"],
                                            "mal articulé" if doubt else "écrasé"))
            bad.times.append(w["start"])
    return bad


def _sentences(text):
    """Les phrases du texte : (début, fin) en caractères. Un point dans « 2.5 » ou un site web ne coupe pas."""
    out, start = [], 0
    for m in re.finditer(r"[.!?…]+[\"»)]*\s+", text):
        out.append((start, m.end() - (len(m.group()) - len(m.group().rstrip()))))
        start = m.end()
    if text[start:].strip():
        out.append((start, len(text.rstrip())))
    return out


def _pcm(mp3_bytes):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", "44100", "-f", "s16le", "-"],
                       input=mp3_bytes, stdout=subprocess.PIPE, check=True)
    a = array.array("h")
    a.frombytes(p.stdout[:len(p.stdout) - len(p.stdout) % 2])
    return a


def _rms(a, i=0, j=None, step=1):
    j = len(a) if j is None else j
    n = max(1, (j - i) // step)
    return math.sqrt(sum(a[k] * a[k] for k in range(i, j, step)) / n)


def _quiet_point(a, t0, t1):
    """L'endroit le plus calme entre deux instants, ou None : on ne coupe jamais dans un mot."""
    win, step = 882, 220
    lo, hi = max(0, int(t0 * 44100)), min(len(a) - win, int(t1 * 44100))
    if hi < lo:
        return None
    ref = _rms(a, step=11) or 1
    best, val = None, 1e12
    for i in range(lo, hi + 1, step):
        v = _rms(a, i, i + win, 3)
        if v < val:
            best, val = i + win // 2, v
    return best if val < ref * 0.12 else None


def repair_voice(data, text, bad, say, listen, budget):
    """Refait seulement les phrases fautives et les recolle dans un vrai silence.
    Renvoie (voix, mots encore douteux, caractères payés), ou None s'il vaut mieux refaire une prise."""
    al = data["alignment"]
    if "".join(al["characters"]) != text:
        return None
    ph = _sentences(text)
    if len(ph) < 2:
        return None
    counts = [len(_norm_words(text[a:b])) for a, b in ph]
    def by_word(w):
        n = 0
        for i, c in enumerate(counts):
            n += c
            if w < n:
                return i
        return len(ph) - 1
    def by_time(t):
        for i, (a, b) in enumerate(ph):
            if al["character_end_times_seconds"][b - 1] >= t:
                return i
        return len(ph) - 1
    targets = sorted({by_word(w) for w in bad.idx} | {by_time(t) for t in bad.times}, reverse=True)
    if not targets or len(targets) > max(1, math.ceil(len(ph) * 0.4)):
        return None
    pcm, chars = _pcm(base64.b64decode(data["audio_base64"])), list(al["characters"])
    st, en = list(al["character_start_times_seconds"]), list(al["character_end_times_seconds"])
    paid, fixed = 0, set()
    for i in targets:                        # de la fin vers le début : les positions d'avant restent justes
        a, b = ph[i]
        line = text[a:b].strip()
        a += len(text[a:b]) - len(text[a:b].lstrip())
        if paid + len(line) > budget:
            break
        new = say(line)
        paid += len(line)
        tmp_bad = listen(base64.b64decode(new["audio_base64"]), line)
        if tmp_bad:                          # toujours douteuse : on garde l'ancienne
            continue
        l = a - 1
        while l >= 0 and not chars[l].isalnum():
            l -= 1
        f = a
        while f < b and not chars[f].isalnum():
            f += 1
        r = b - 1
        while r > a and not chars[r].isalnum():
            r -= 1
        n = b
        while n < len(chars) and not chars[n].isalnum():
            n += 1
        cut_a = 0 if l < 0 else _quiet_point(pcm, en[l], st[f] + 0.01)
        cut_b = len(pcm) if n >= len(chars) else _quiet_point(pcm, en[r], st[n] + 0.01)
        if cut_a is None or cut_b is None or cut_b <= cut_a:
            continue
        piece = _pcm(base64.b64decode(new["audio_base64"]))
        ref, cur = _rms(pcm, cut_a, cut_b, 3), _rms(piece, step=3)
        g = min(3.0, ref / cur) if ref and cur else 1.0
        piece = array.array("h", (max(-32768, min(32767, int(x * g))) for x in piece))
        ta, tb = cut_a / 44100, cut_b / 44100
        delta = (len(piece) - (cut_b - cut_a)) / 44100
        end_new = ta + len(piece) / 44100
        nal = new["alignment"]
        chars = chars[:a] + list(nal["characters"]) + chars[b:]
        st = [min(x, ta) for x in st[:a]] + [x + ta for x in nal["character_start_times_seconds"]] + [max(x + delta, end_new) for x in st[b:]]
        en = [min(x, ta) for x in en[:a]] + [x + ta for x in nal["character_end_times_seconds"]] + [max(x + delta, end_new) for x in en[b:]]
        pcm = pcm[:cut_a] + piece + pcm[cut_b:]
        fixed.add(i)
    if not fixed:
        return None if not paid else (data, bad, paid)
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", "pipe:0",
                        "-c:a", "libmp3lame", "-b:a", "128k", "-f", "mp3", "-"],
                       input=pcm.tobytes(), stdout=subprocess.PIPE, check=True)
    left = VoiceFlags()
    for k, w in enumerate(bad.idx):
        if by_word(w) not in fixed:
            left.append(bad[k]); left.idx.append(w)
    for k, t in enumerate(bad.times):
        if by_time(t) not in fixed:
            left.append(bad[len(bad.idx) + k]); left.times.append(t)
    return ({"audio_base64": base64.b64encode(p.stdout).decode(),
             "alignment": {"characters": chars, "character_start_times_seconds": st, "character_end_times_seconds": en}}, left, paid)


def modern_voice(cfg):
    """Vrai pour les modèles v3, v4 et suivants : ils ignorent la vitesse et le style."""
    return re.match(r"eleven_v[3-9]", str(cfg.get("voice_model", ""))) is not None


def cmd_voice(name):
    ep_dir, ep, cfg = load_episode(name)
    load_env()
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        die("ELEVENLABS_API_KEY manquante dans .env")

    # Une seule prise pour tout l'épisode : la voix reste naturelle d'une scène à l'autre.
    text = " ".join(sc["text"].strip() for sc in ep["scenes"])
    # v3 / v4 se règlent comme sur le site : stabilité et similarité seulement.
    settings = {"stability": cfg["voice_stability"], "similarity_boost": cfg["voice_similarity"]}
    if not modern_voice(cfg):
        settings.update({"style": cfg["voice_style"], "speed": cfg["voice_speed"]})
    body = json.dumps({"text": text, "model_id": cfg["voice_model"], "voice_settings": settings}).encode()
    url = ("https://api.elevenlabs.io/v1/text-to-speech/%s/with-timestamps"
           "?output_format=mp3_44100_128" % cfg["voice_id"])
    voice = ep_dir / "build" / "voice.mp3"

    def take(seed, line=None):
        payload = json.loads(body)
        payload["seed"] = seed
        if line:
            payload["text"] = line
        req = urllib.request.Request(url, data=json.dumps(payload).encode(), method="POST", headers={
            "xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            die("ElevenLabs %s : %s" % (e.code, e.read().decode()[:400]))

    # La voix accroche parfois sur un mot. Chaque prise est réécoutée ; s'il y a une vraie erreur, on refait seulement
    # la phrase fautive, pour ne pas repayer toute la vidéo. Une voix déjà payée pour ce texte n'est jamais repayée.
    lang = cfg.get("language", "fr")
    memo = ep_dir / "build" / ("voice-%s.json" % hashlib.sha256(body + str(cfg["voice_id"]).encode()).hexdigest()[:16])
    best, best_bad, paid = None, None, 0
    if memo.exists():
        best = json.loads(memo.read_text(encoding="utf-8"))
        print("  voix déjà payée pour ce texte : réutilisée")
    else:
        allowed = int(cfg.get("voice_glitch_max", 1))
        best = take(1000 + len(text))
        paid = len(text)
        voice.write_bytes(base64.b64decode(best["audio_base64"]))
        best_bad = voice_glitches(voice, text, key, lang)        # None = réécoute indisponible : on garde la prise
        if best_bad is not None and (best_bad.idx or len(best_bad) > allowed):   # un mot vraiment absent se répare toujours
            print("  la voix accroche sur %s" % ", ".join("« %s »" % w for w in best_bad[:6]))
            tmp = ep_dir / "build" / "voice_line.mp3"
            def listen(audio, line):
                tmp.write_bytes(audio)
                r = voice_glitches(tmp, line, key, lang)
                return r if r is not None else []
            n_line = [0]
            def say(line):
                n_line[0] += 1
                return take(2000 + n_line[0] * 7919 + len(line), line)
            fixed = repair_voice(best, text, best_bad, say, listen, len(text))
            if tmp.exists():
                tmp.unlink()
            if fixed:
                best, best_bad, extra = fixed
                paid += extra
                print("  phrase(s) refaite(s) seule(s) : %d caractères au lieu de %d" % (extra, len(text)))
            elif int(cfg.get("voice_takes", 2)) > 1:             # impossible de recoller proprement : une seule autre prise
                other = take(1000 + 7919 + len(text))
                paid += len(text)
                voice.write_bytes(base64.b64decode(other["audio_base64"]))
                other_bad = voice_glitches(voice, text, key, lang)
                if other_bad is not None and len(other_bad) < len(best_bad):
                    best, best_bad = other, other_bad
        memo.write_text(json.dumps(best), encoding="utf-8")
        print("  voix : %d caractères dits, %d payés" % (len(text), paid))
    data = best
    voice.write_bytes(base64.b64decode(data["audio_base64"]))
    if best_bad:
        print("  contrôle de la voix : %d mot(s) douteux gardé(s) dans la meilleure prise : %s"
              % (len(best_bad), ", ".join(best_bad[:6])))

    al = data["alignment"]
    chars = al["characters"]
    starts = al["character_start_times_seconds"]
    ends = al["character_end_times_seconds"]
    tempo = float(cfg.get("voice_tempo") or 1.0)
    if abs(tempo - 1.0) > 0.001:
        # Accélération sans changer la hauteur de la voix ; le minutage des mots suit.
        raw = ep_dir / "build" / "voice_raw.mp3"
        voice.replace(raw)
        run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-filter:a", "atempo=%.3f" % tempo,
             "-c:a", "libmp3lame", "-b:a", "192k", str(voice)])
        starts = [t / tempo for t in starts]
        ends = [t / tempo for t in ends]

    # Caractères -> mots
    words, cur, cs, ce = [], "", None, None
    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append({"w": cur, "start": cs, "end": ce})
                cur, cs, ce = "", None, None
        else:
            if not cur:
                cs = s
            cur += ch
            ce = e
    if cur:
        words.append({"w": cur, "start": cs, "end": ce})
    words = merge_punct(words)

    # Mots -> scènes (par nombre de mots de chaque scène)
    total = audio_duration(voice) + cfg["tail"]
    scenes, idx = [], 0
    for sc in ep["scenes"]:
        n = len(merge_punct([{"w": t} for t in sc["text"].split()]))
        chunk = words[idx: idx + n]
        if not chunk:
            die("minutage : plus de mots pour la scène « %s »" % sc["text"][:40])
        scenes.append({"start": chunk[0]["start"], "words": chunk})
        idx += n
    if idx != len(words):
        print("  (attention : %d mots dans la voix, %d attendus)" % (len(words), idx))
    scenes[0]["start"] = 0.0
    for i, sc in enumerate(scenes):
        sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total

    (ep_dir / "build" / "timing.json").write_text(json.dumps(
        {"duration": total, "scenes": scenes}, indent=1))
    reg_update(name, ep, "voiced", seconds=round(total, 1))
    print("Voix OK : %.1f s, %d mots, %d scènes, %d caractères payés"
          % (total, len(words), len(scenes), paid))


# ---------- 3. Sous-titres mot à mot (ASS) ----------
def ass_time(t):
    t = max(0.0, t)
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return "%d:%02d:%05.2f" % (h, m, s)


def clean_word(w, upper):
    w = w.replace("’", "'").strip("\"“”()[]«»—– ")
    w = re.sub(r"[.,;:]+$", "", w)
    w = w.replace("{", "").replace("}", "")
    return w.upper() if upper else w


def build_subs(ep_dir, ep, cfg, timing):
    words = [w for sc in timing["scenes"] for w in sc["words"]]
    # Groupes courts, coupés aussi en fin de phrase
    groups, cur, ln = [], [], 0
    for w in words:
        txt = clean_word(w["w"], cfg["sub_upper"])
        if not txt:
            continue
        add = len(txt) + (1 if cur else 0)
        if cur and ln + add > cfg["sub_max_chars"]:
            groups.append(cur); cur, ln, add = [], 0, len(txt)
        cur.append({"t": txt, "start": w["start"], "end": w["end"]})
        ln += add
        if re.search(r"[.!?…]['\"”]?$", w["w"]):
            groups.append(cur); cur, ln = [], 0
    if cur:
        groups.append(cur)

    hl = cfg["sub_highlight"]
    hl_ass = "&H00%s%s%s&" % (hl[4:6], hl[2:4], hl[0:2])     # ASS = BGR
    W, H = cfg["width"], cfg["height"]
    head = """[Script Info]
ScriptType: v4.00+
PlayResX: %d
PlayResY: %d
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,%s,%d,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1
Style: Part,%s,%d,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,-1,0,0,0,100,100,2,0,1,5,2,8,60,60,210,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
""" % (W, H, cfg["sub_font"], cfg["sub_size"], cfg["sub_font"], int(cfg["sub_size"] * 0.6))

    lines = []
    if ep.get("part") and cfg["part_label_seconds"] > 0:
        lines.append("Dialogue: 1,%s,%s,Part,,0,0,0,,{\\fad(0,300)}PARTIE %s"
                     % (ass_time(0), ass_time(cfg["part_label_seconds"]), ep["part"]))
    pos = "{\\pos(%d,%d)}" % (W // 2, cfg["sub_y"])
    for gi, g in enumerate(groups):
        nxt = groups[gi + 1][0]["start"] if gi + 1 < len(groups) else timing["duration"]
        g_end = min(nxt, g[-1]["end"] + 0.35)
        for wi, w in enumerate(g):
            st = w["start"]
            en = g[wi + 1]["start"] if wi + 1 < len(g) else g_end
            if en <= st:
                continue
            parts = []
            for wj, o in enumerate(g):
                if wj == wi:
                    parts.append("{\\c%s}%s{\\c&HFFFFFF&}" % (hl_ass, o["t"]))
                else:
                    parts.append(o["t"])
            lines.append("Dialogue: 0,%s,%s,Sub,,0,0,0,,%s%s"
                         % (ass_time(st), ass_time(en), pos, " ".join(parts)))
    if cfg.get("sub_mode") == "mot":
        lines = [l for l in lines if ",Part," in l] + sous_titres_mot(words, cfg, timing, W)
    if est_recit(ep):
        lines = []          # récit 2D : le texte est déjà dessiné dans l'image
    out = ep_dir / "build" / "subs.ass"
    out.write_text(head + "\n".join(lines) + "\n", encoding="utf-8")
    return out


NOMS_COULEURS = {"rouge": "FF3B30", "vert": "3DDC6A", "jaune": "FFD84D", "bleu": "4DA3FF", "blanc": "FFFFFF", "orange": "FF9F1C"}

def sous_titres_mot(words, cfg, timing, W):
    """24/11/2026, recette des Shorts Roblox : UN mot à la fois, grand, au milieu de l'écran, avec un petit rebond.
    Couleurs : celles que l'épisode donne (sub_colors), sinon jaune pour un chiffre, vert pour un prix."""
    voulu = {re.sub(r"[^\w$€%]", "", k.lower()): v for k, v in (cfg.get("sub_colors") or {}).items()}
    out, pos = [], "{\\pos(%d,%d)}" % (W // 2, cfg["sub_y"])
    mots = [w for w in words if clean_word(w["w"], cfg["sub_upper"])]
    for i, w in enumerate(mots):
        txt = clean_word(w["w"], cfg["sub_upper"])
        brut = clean_word(w["w"], False)
        debut_phrase = i == 0 or re.search(r"[.!?…:]['\"”»]?$", mots[i - 1]["w"].strip())
        st = w["start"]
        en = mots[i + 1]["start"] if i + 1 < len(mots) else min(timing["duration"], w["end"] + 0.4)
        en = min(en, st + 1.2) if en - st > 1.2 else en
        if en <= st:
            continue
        cle = re.sub(r"[^\w$€%]", "", txt.lower())
        c = voulu.get(cle)
        if not c:
            if "$" in txt or "€" in txt:
                c = "vert"
            elif re.search(r"\d", txt):
                c = "jaune"
            elif brut[:1].isupper() and not debut_phrase and brut not in ("I", "I'm", "I'll", "I've", "I'd", "OK"):
                c = "jaune"
        h = "FFFFFF"
        if c:
            v = NOMS_COULEURS.get(c, c).lstrip("#").upper()
            if re.fullmatch(r"[0-9A-F]{6}", v):
                h = v
        bgr = "&H00%s%s%s&" % (h[4:6], h[2:4], h[0:2])
        anim = "\\fscx78\\fscy78\\t(0,90,\\fscx106\\fscy106)\\t(90,160,\\fscx100\\fscy100)"
        # couche 0 : gros contour noir + ombre ; couche 1 : la lettre épaissie par un contour de sa propre couleur
        # (Poppins Bold rendue aussi grasse que la police ronde des références, sans police en plus)
        out.append("Dialogue: 0,%s,%s,Sub,,0,0,0,,%s{%s\\bord17\\shad5\\c%s}%s" % (ass_time(st), ass_time(en), pos, anim, bgr, txt))
        out.append("Dialogue: 1,%s,%s,Sub,,0,0,0,,%s{%s\\bord3.5\\shad0\\c%s\\3c%s}%s" % (ass_time(st), ass_time(en), pos, anim, bgr, bgr, txt))
    return out


AUDIO_EXTS = (".mp3", ".wav", ".m4a")

def musique_chaine(ep, bible):
    """24/11/2026 : la musique de fond choisie dans le studio (importée par le client, ou celle du style,
    ex. styles/histoires-roblox/musique.mp3). Chemin relatif au dossier du moteur. Elle passe sous la voix
    dans TOUTES les versions (TikTok aussi : pas de son de la bibliothèque TikTok à la place)."""
    m = ep.get("musique") or bible.get("musique")
    if not m or not isinstance(m, str):
        return None
    p = (ROOT / m).resolve()
    if ROOT.resolve() not in p.parents or p.suffix.lower() not in AUDIO_EXTS or not p.is_file():
        print("  musique de fond introuvable (%s) : musique par défaut" % m)
        return None
    return p


def pick_music(ep, bible):
    """Banque de musiques rangée par émotion : music/<émotion>/*.mp3.
    L'émotion vient de l'épisode ("mood") ou, à défaut, de la bible de la série."""
    exts = (".mp3", ".wav", ".m4a")
    perso = musique_chaine(ep, bible)
    if perso:
        return perso                            # la musique choisie dans le studio passe avant celle de l'épisode
    if ep.get("music"):
        m = MUSIC / ep["music"]
        if not m.exists():
            die("musique introuvable : %s" % m)
        return m
    mood = ep.get("mood") or bible.get("mood")
    if mood == "none":
        return None                             # format sans musique : la voix seule
    if mood:
        tracks = sorted(p for p in (MUSIC / mood).glob("*") if p.suffix.lower() in exts)
        if not tracks:
            die("aucune musique dans music/%s/" % mood)
        # Plusieurs morceaux pour une même émotion : on tourne selon le numéro de partie.
        if ep.get("part"):
            return tracks[(int(ep["part"]) - 1) % len(tracks)]
        # Une histoire par vidéo : le morceau dépend du titre, donc il varie d'une vidéo à
        # l'autre mais reste le même si on remonte la vidéo.
        import zlib
        return tracks[zlib.crc32((ep.get("title") or "").encode("utf-8")) % len(tracks)]
    tracks = sorted(p for p in MUSIC.rglob("*") if p.suffix.lower() in exts)
    return tracks[0] if tracks else None


def music_gain(path, seconds):
    """Écart (en dB) à appliquer pour ramener un morceau au niveau de référence de la banque
    (-17 LUFS), mesuré sur la partie réellement utilisée. Les morceaux du commerce sont
    bien plus forts que ça : sans cette mesure, ils couvriraient la voix."""
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-t", "%.1f" % seconds, "-i", str(path),
                        "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    m = re.findall(r"I:\s+(-?[0-9.]+) LUFS", p.stderr)
    return (-17.0 - float(m[-1])) if m else 0.0


# Cadrages d'un plan : (zoom début, zoom fin, position verticale début, fin).
# Position 0 = haut de l'image, 0.5 = centre. Les gros plans visent la moitié haute,
# là où sont les visages.
FRAMINGS = [
    (1.00, 1.12, 0.50, 0.50),   # large, on s'approche
    (1.32, 1.40, 0.20, 0.20),   # gros plan sur le haut de l'image
    (1.12, 1.00, 0.50, 0.50),   # large, on recule
    (1.24, 1.24, 0.10, 0.45),   # plan serré qui glisse vers le bas
]


def zoom_filter(cfg, z, x, y, n):
    """Zoom lent sans tremblement. zoompan place son cadre au pixel entier de l'image
    source : on agrandit donc l'image SS fois avant, pour que l'arrondi tombe à 1/SS de
    pixel dans la vidéo finale (invisible), puis on réduit proprement."""
    W, H, SS = cfg["width"], cfg["height"], cfg["zoom_supersample"]
    return ("scale=%d:%d:force_original_aspect_ratio=increase:flags=lanczos,crop=%d:%d,"
            "zoompan=z='%s':x='%s':y='%s':d=%d:s=%dx%d:fps=%d,"
            "scale=%d:%d:flags=lanczos,format=yuv420p"
            % (W * SS, H * SS, W * SS, H * SS, z, x, y, n, W * 2, H * 2, cfg["fps"], W, H))


# ---------- 4. Montage ----------
def cmd_render(name):
    ep_dir, ep, cfg = load_episode(name)
    tfile = ep_dir / "build" / "timing.json"
    voice = ep_dir / "build" / "voice.mp3"
    if not tfile.exists() or not voice.exists():
        die("lance d'abord : python3 engine.py voice %s" % name)
    timing = json.loads(tfile.read_text())
    if len(timing["scenes"]) != len(ep["scenes"]):
        die("le script a changé depuis la voix : relance « voice »")

    if ep["kind"] == "cartoon":
        render_cartoon(name, ep_dir, ep, cfg, timing)
        return finish_video(name, ep_dir, ep, cfg, timing)

    fps, W, H, Z = cfg["fps"], cfg["width"], cfg["height"], cfg["zoom"]
    missing = [i + 1 for i in range(len(story_scenes(ep))) if not scene_image(ep_dir, i)]
    if missing:
        die("images manquantes pour les scènes : %s (dossier images/)" % missing)

    # L'appel à l'abonnement n'a pas d'image : l'image de la chute continue jusqu'à la fin.
    segs = []
    for sc, src in zip(timing["scenes"], ep["scenes"]):
        if src.get("is_cta") and segs:
            segs[-1]["end"] = sc["end"]
            segs[-1]["words"] += sc["words"]
        else:
            segs.append({"start": sc["start"], "end": sc["end"], "words": list(sc["words"]),
                         "image": len(segs)})

    # Une image qui reste trop longtemps lasse : au-delà de shot_max secondes, on la
    # redécoupe en plusieurs plans (large, gros plan, large…) sans image supplémentaire.
    # Les coupes tombent sur un début de mot, de préférence après une fin de phrase.
    shots = []
    for si, sg in enumerate(segs):
        dur = sg["end"] - sg["start"]
        k = max(1, int(math.ceil(dur / cfg["shot_max"])))
        cuts = [sg["start"]]
        for j in range(1, k):
            target = sg["start"] + dur * j / k
            cands = []
            for wi in range(1, len(sg["words"])):
                t = sg["words"][wi]["start"]
                after_stop = bool(re.search(r"[.!?…,;:]$", sg["words"][wi - 1]["w"]))
                cands.append((abs(t - target) - (0.6 if after_stop else 0), t))
            t = min(cands)[1] if cands else target
            if t - cuts[-1] > 1.2 and sg["end"] - t > 1.2:
                cuts.append(t)
        cuts.append(sg["end"])
        for j in range(len(cuts) - 1):
            shots.append({"start": cuts[j], "end": cuts[j + 1], "image": sg["image"],
                          "frame": (j + si) % len(FRAMINGS) if j == 0 else (si + j * 1) % len(FRAMINGS),
                          "first": j == 0})
    # Deux plans voisins ne doivent jamais avoir le même cadrage.
    for j in range(1, len(shots)):
        if shots[j]["frame"] == shots[j - 1]["frame"]:
            shots[j]["frame"] = (shots[j]["frame"] + 1) % len(FRAMINGS)
    shots[0]["start"] = 0.0

    jobs, clips = [], []
    for i, sh in enumerate(shots):
        f0 = int(round(sh["start"] * fps)); f1 = int(round(sh["end"] * fps))
        n = max(f1 - f0, 2)
        zs, ze, ys, ye = FRAMINGS[sh["frame"]]
        z = "%f+(%f)*on/%d" % (zs, ze - zs, n)
        x = "iw/2-(iw/zoom/2)"
        y = "(ih-ih/zoom)*(%f+(%f)*on/%d)" % (ys, ye - ys, n)
        clip = ep_dir / "build" / ("clip_%03d.mp4" % (i + 1))
        jobs.append(["ffmpeg", "-v", "error", "-y", "-i", str(scene_image(ep_dir, sh["image"])),
                     "-vf", zoom_filter(cfg, z, x, y, n), "-frames:v", str(n), "-r", str(fps),
                     "-c:v", "libx264", "-preset", "medium", "-crf", "16", str(clip)])
        clips.append(clip)
    for old in (ep_dir / "build").glob("clip_*.mp4"):
        if old not in clips:
            old.unlink()
    # Les plans sont indépendants : on les calcule plusieurs à la fois.
    with ThreadPoolExecutor(max_workers=cfg["render_workers"]) as pool:
        list(pool.map(run, jobs))
    print("  %d images, %d plans, plan moyen %.1f s"
          % (len(segs), len(shots), timing["duration"] / len(shots)))

    lst = ep_dir / "build" / "clips.txt"
    lst.write_text("".join("file '%s'\n" % c.name for c in clips))
    silent = ep_dir / "build" / "silent.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "clips.txt",
         "-c", "copy", "silent.mp4"], cwd=ep_dir / "build")

    return finish_video(name, ep_dir, ep, cfg, timing)


# ---------- Roblox : des plans mis en scène, et une vidéo accélérée ----------
VITESSE_ROBLOX = 1.25         # toute vidéo Roblox sort en x1,25, l'image comme le son (x1,5 jusqu'au 25/11/2026)


def look_de(ep):
    return (os.environ.get("STORY_LOOK") or ep.get("look")
            or (load_bible(ep.get("series_slug")) or {}).get("look") or "flat")


def vitesse(ep):
    return VITESSE_ROBLOX if look_de(ep) == "roblox" else 1.0


def filtre_vitesse(v, fps):
    """Le filtre ffmpeg qui passe du rendu brut à la vidéo accélérée, 30 images/s.
    60 images/s (pleine qualité) : 3 images fondues en une (flou de mouvement), puis la vidéo est accélérée
    et recalée à 30 images/s. Mode allégé : les images, calculées à 30 / vitesse par seconde, sont relues à 30."""
    if fps != 60:
        return "setpts=N/(30*TB)"
    if abs(v - 1.5) < 1e-6:
        return "tmix=frames=3:weights='1 1 1',select='not(mod(n-2\\,3))',setpts=N/(30*TB)"
    return "tmix=frames=3:weights='1 2 1',setpts=PTS/%.4f,fps=30" % v


LOOKS_RECIT = {"recit"}        # dessin animé 2D en plans (série de survie à choix, Recit2D.tsx)


def est_recit(ep):
    return look_de(ep) in LOOKS_RECIT


def a_des_plans(ep):
    """Roblox, nouveau moteur : chaque scène donne ses « plans » (un lieu, des personnages qui jouent, une caméra)."""
    return any(sc.get("plans") for sc in ep.get("scenes", []))


def roblox_leger():
    """Qualité allégée sur une machine sans carte graphique (le cloud) : même image, sans les finitions coûteuses.
    TOONPILOT_QUALITE=max ou leger force un mode."""
    q = (os.environ.get("TOONPILOT_QUALITE") or "").lower()
    if q in ("max", "leger"):
        return q == "leger"
    return sys.platform != "darwin"


def cue_time(words, key, debut):
    """L'instant où un mot de la scène est prononcé ("mot#2" = sa 2e occurrence). Même règle que le rendu animé."""
    if not key or key == "@start":
        return debut
    k, _, nth = key.partition("#")
    want, seen = cue_norm(k), 0
    for w in words:
        n = cue_norm(w["w"])
        parts = [cue_norm(x) for x in re.split(r"['’-]", w["w"])]
        if n == want or want in parts or (len(want) >= 4 and (n.startswith(want) or any(x.startswith(want) for x in parts))):
            seen += 1
            if seen == (int(nth) if nth.isdigit() else 1):
                return w["start"]
    return None


def mettre_en_plans(ep):
    """Les plans de l'épisode, complétés : un plan qui ne redonne pas son lieu ou ses personnages garde ceux
    du plan d'avant (on change juste de cadrage), et « qui » va chercher le personnage dans « acteurs »."""
    acteurs = ep.get("acteurs") or {}
    prec, out = {}, []
    for si, sc in enumerate(ep["scenes"]):
        liste = []
        for pl in sc.get("plans") or []:
            p = dict(pl)
            for cle in ("lieu", "pancartes", "hud", "amb"):
                if cle not in p and cle in prec:
                    p[cle] = prec[cle]
            if "fond" not in p and "lieu" not in pl and "fond" in prec:
                p["fond"] = prec["fond"]        # récit 2D : le détail du décor suit le décor
            if "persos" not in p:
                p["persos"] = prec.get("persos", [])
                if "foule" not in p and "foule" in prec:
                    p["foule"] = prec["foule"]
            else:
                p["persos"] = [dict(acteurs.get(q.get("qui")) or {}, **{a: b for a, b in q.items() if a != "qui"})
                               for q in p["persos"] if isinstance(q, dict)]
            prec = p
            liste.append(p)
        out.append(liste)
    return out


def monter_plans(ep, timing):
    """Chaque plan calé sur son mot : début et fin en secondes de la voix, coupes arrondies au 20e de seconde
    (une coupe tombe ainsi toujours entre deux images de la vidéo finale)."""
    plans, alertes = [], []
    for si, (sc, liste) in enumerate(zip(timing["scenes"], mettre_en_plans(ep))):
        if not liste:
            if plans:
                plans[-1]["end"] = sc["end"]          # pas de plan (la phrase de fin) : le dernier continue
            continue
        debuts = []
        for k, p in enumerate(liste):
            t = sc["start"] if k == 0 else cue_time(sc["words"], p.get("on"), sc["start"])
            if t is None:
                alertes.append("scène %d : le mot « %s » n'est pas dans le texte" % (si + 1, p.get("on")))
                continue
            if debuts and t <= debuts[-1][0] + 0.2:
                alertes.append("scène %d : le plan sur « %s » arrive en même temps que le précédent, il saute" % (si + 1, p.get("on")))
                continue
            debuts.append((t, p))
        for k, (t, p) in enumerate(debuts):
            fin = debuts[k + 1][0] if k + 1 < len(debuts) else sc["end"]
            q = {a: b for a, b in p.items() if a != "on"}
            q.update(start=t, end=fin, n=len(plans) + 1, mot=p.get("on") or sc["words"][0]["w"])
            plans.append(q)
    if not plans:
        die("aucun plan : chaque scène doit avoir ses « plans » (voir styles/histoires-roblox/RECETTE.md)")
    plans[0]["start"] = 0.0
    plans[-1]["end"] = max(plans[-1]["end"], timing["duration"])
    for p in plans:
        p["start"] = round(p["start"] * 20) / 20.0
    for k in range(len(plans) - 1):
        plans[k]["end"] = plans[k + 1]["start"]
    for p in plans:
        p["duree"] = round(max(p["end"] - p["start"], 0.1), 3)
    return plans, alertes


def cartoon_props(ep, cfg, timing, etiquettes=False):
    """Ce que le rendu animé reçoit : chaque scène avec ses mots minutés et sa mise en scène."""
    look, v = look_de(ep), vitesse(ep)
    base = {"width": cfg["width"], "height": cfg["height"], "duration": timing["duration"], "look": look,
            # Hors du Mac, les polices système manquent : le rendu charge des polices libres.
            "webfonts": sys.platform != "darwin" or bool(os.environ.get("STORY_WEBFONTS"))}
    if a_des_plans(ep) and est_recit(ep):
        plans, alertes = monter_plans(ep, timing)
        for a in alertes:
            print("  à revoir : " + a)
        base.update(recit_props(ep, timing, plans), fps=30, scenes=[], plans2d=plans, etiquettes=etiquettes)
        return base
    if a_des_plans(ep):
        plans, alertes = monter_plans(ep, timing)
        for a in alertes:
            print("  à revoir : " + a)
        leger = roblox_leger()
        # Pleine qualité : 60 images/s, fondues 3 par 3 ensuite (flou de mouvement), puis accélérées.
        # Allégé : 24 images/s, relues à 30 (x1,25 sans flou, bien moins d'images à calculer).
        base.update(fps=int(round(30 / v)) if leger else 60, scenes=[], plans3d=plans, decors=ep.get("decors") or {},
                    modeles=ep.get("modeles") or {}, leger=leger, etiquettes=etiquettes)
        return base
    scenes = []
    for sc, src in zip(timing["scenes"], ep["scenes"]):
        if not src.get("shot"):
            if src.get("is_cta") and scenes:      # pas de scène de fin : la dernière image continue
                scenes[-1]["end"] = sc["end"]
                scenes[-1]["words"] += sc["words"]
                continue
            die("scène sans mise en scène (« shot ») : %s" % src["text"][:50])
        scenes.append({"start": sc["start"], "end": sc["end"], "words": sc["words"], "shot": src["shot"]})
    scenes[0]["start"] = 0.0
    # Rendu : "flat" (dessin plat) ou "cine" (étalonné et éclairé comme un plan de film).
    # Une vidéo accélérée (Roblox) est calculée à 20 images/s puis relue à 30.
    base.update(fps=int(round(30 / v)) if v != 1 else cfg["fps"], scenes=scenes)
    return base


def recit_props(ep, timing, plans):
    """Récit 2D : le texte est dessiné dans l'image (mot à mot, mots en jaune ou en rouge), avec le titre choc
    du début, « PARTIE n » et la carte des 3 choix sur la phrase de fin."""
    en = (ep.get("language") or (load_bible(ep.get("series_slug")) or {}).get("language") or "fr") == "en"
    mots = []
    for sc, src in zip(timing["scenes"], ep["scenes"]):
        ws = [dict(w=w["w"], start=w["start"], end=w["end"]) for w in sc["words"]]
        for coul in ("jaune", "rouge"):
            for expr in (src.get(coul) or []) + (ep.get(coul) or []):
                cible = [cue_norm(x) for x in str(expr).split()]
                for k in range(len(ws) - len(cible) + 1):
                    if [cue_norm(ws[k + j]["w"]) for j in range(len(cible))] == cible:
                        for j in range(len(cible)):
                            ws[k + j]["c"] = coul
        mots += ws
    out = {"mots": mots, "lang": "en" if en else "fr"}
    scs = timing["scenes"]
    if ep.get("accroche"):
        out["titre"] = ep["accroche"]
        out["titreFin"] = scs[0]["end"] if scs else 3
    if ep.get("part"):
        out["part"] = ("PART %s" if en else "PARTIE %s") % ep["part"]
    cta = [sc for sc, src in zip(scs, ep["scenes"]) if src.get("is_cta")]
    if ep.get("choix"):
        ch = dict(ep["choix"])
        ch.setdefault("question", "What do you do?" if en else "Tu fais quoi ?")
        ch.setdefault("cta", "COMMENT" if en else "COMMENTE")
        out["choix"] = ch
        out["choixDebut"] = cta[0]["start"] if cta else max(0.0, timing["duration"] - 3.0)
    return out


def planches(dossier, images, par=12):
    """Assemble les images de contrôle par planches de 12 (4 x 3) : toute la vidéo se relit en quelques images."""
    for old in dossier.glob("planche_*.jpg"):
        old.unlink()
    out = []
    for k in range(0, len(images), par):
        lot = images[k:k + par]
        lst = dossier / "planche.txt"
        lst.write_text("".join("file '%s'\nduration 1\n" % f.name for f in lot))
        cible = dossier / ("planche_%02d.jpg" % (k // par + 1))
        run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "planche.txt",
             "-vf", "scale=432:768,tile=4x3:padding=6:color=white", "-frames:v", "1", "-q:v", "3", cible.name], cwd=dossier)
        lst.unlink()
        out.append(cible)
    return out


def render_cartoon(name, ep_dir, ep, cfg, timing, stills=None):
    """Dessin animé : l'image est calculée par Remotion (dossier cartoon/), sans aucune image générée."""
    props = ep_dir / "build" / "cartoon_props.json"
    if stills:
        out = ep_dir / "build" / "stills"
        data = cartoon_props(ep, cfg, timing, etiquettes=True)
        tous = stills == "plans" and (data.get("plans3d") or data.get("plans2d"))
        if stills == "plans" and not tous:
            die("« stills <ep> plans » ne vaut que pour une vidéo Roblox en plans : donne des temps (3.2,9.5,18)")
        if tous:
            # une image par plan, prise vers 60 % du plan (le jeu des personnages est installé)
            cd = data.get("choixDebut") or 1e9
            temps = ["%.2f" % (p["start"] + 0.6 * (min(p["end"], cd) - p["start"])) for p in (data.get("plans3d") or data["plans2d"])]
            if data.get("choixDebut") is not None:
                temps.append("%.2f" % min(data["duration"] - 0.05, data["choixDebut"] + 1.6))   # la carte des choix
            if out.exists():
                for old in out.glob("t_*.jpg"):
                    old.unlink()
            stills = ",".join(temps)
        props.write_text(json.dumps(data, ensure_ascii=False))
        print(run(["node", str(ROOT / "cartoon" / "render.mjs"), str(props), str(out), "--stills", stills]))
        if tous:
            images = [out / ("t_%s.jpg" % t.zfill(6)) for t in temps]
            feuilles = planches(out, [f for f in images if f.exists()])
            print("%d plans, à relire sur %d planche(s) : %s"
                  % (len(temps), len(feuilles), ", ".join(str(f.relative_to(ROOT)) for f in feuilles)))
        return out
    data = cartoon_props(ep, cfg, timing)
    props.write_text(json.dumps(data, ensure_ascii=False))
    silent = ep_dir / "build" / "silent.mp4"
    v = vitesse(ep)
    brut = ep_dir / "build" / "brut.mp4" if v != 1 else silent
    print(run(["node", str(ROOT / "cartoon" / "render.mjs"), str(props), str(brut)]).strip().splitlines()[-1])
    if v != 1:
        vf = filtre_vitesse(v, data["fps"])
        run(["ffmpeg", "-v", "error", "-y", "-i", brut.name, "-vf", vf, "-r", "30", "-c:v", "libx264",
             "-preset", "fast", "-crf", "15", "-pix_fmt", "yuv420p", "-an", silent.name], cwd=ep_dir / "build")
        brut.unlink()
    return silent


def timing_accelere(timing, v):
    """Les mêmes mots, aux instants de la vidéo accélérée (pour les sous-titres)."""
    if v == 1:
        return timing
    t = json.loads(json.dumps(timing))
    t["duration"] = t["duration"] / v
    for sc in t["scenes"]:
        sc["start"], sc["end"] = sc["start"] / v, sc["end"] / v
        for w in sc["words"]:
            w["start"], w["end"] = w["start"] / v, w["end"] / v
    return t


def finish_video(name, ep_dir, ep, cfg, timing):
    """Sous-titres mot à mot, voix, musique éventuelle : commun aux deux types de vidéo."""
    v = vitesse(ep)                                # Roblox : accélérée, l'image (déjà faite) comme le son
    build_subs(ep_dir, ep, cfg, timing_accelere(timing, v))
    FONTS.mkdir(exist_ok=True)
    out = ep_dir / "out" / (name + ".mp4")
    dur = timing["duration"]
    bible = load_bible(ep.get("series_slug")) or {}
    music = pick_music(ep, bible)
    vf = "ass=subs.ass:fontsdir=%s" % Path(os.path.relpath(FONTS, ep_dir / "build")).as_posix()

    tempo = ",atempo=%.3f" % v if v != 1 else ""    # la voix et la musique accélèrent ensemble, sans changer de hauteur

    def mux(target, track):
        cmd = ["ffmpeg", "-v", "error", "-y", "-i", "silent.mp4", "-i", "voice.mp3"]
        if track:
            # La voix n'est jamais retraitée ; seule la musique est baissée et fondue.
            cmd += ["-stream_loop", "-1", "-i", str(track)]
            level = cfg["music_db"] + music_gain(track, dur)
            fc = ("[0:v]%s[v];[2:a]volume=%.1fdB,afade=t=in:d=0.5,afade=t=out:st=%.2f:d=1.2[m];"
                  "[1:a][m]amix=inputs=2:duration=first:normalize=0%s[a]"
                  % (vf, level, max(dur - 1.2, 0), tempo))
            cmd += ["-filter_complex", fc, "-map", "[v]", "-map", "[a]"]
        else:
            cmd += ["-vf", vf, "-map", "0:v", "-map", "1:a"] + (["-af", tempo[1:]] if tempo else [])
        vmax = cfg["video_kbps"]
        cmd += ["-t", "%.3f" % (dur / v), "-c:v", "libx264", "-preset", "slow", "-crf", "20",
                "-maxrate", "%dk" % vmax, "-bufsize", "%dk" % (vmax * 2),
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
                "-movflags", "+faststart", str(target)]
        run(cmd, cwd=ep_dir / "build")

    mux(out, music)
    # YouTube bloque dans le monde entier un Short de plus d'une minute qui contient une
    # musique du commerce. La version YouTube est donc montée à part, sans cette musique
    # ("youtube_music": "none") ou avec un morceau libre ("youtube_music": "<dossier/fichier>").
    yt = ep_dir / "out" / (name + "-yt.mp4")
    yt_music = ep.get("youtube_music", bible.get("youtube_music"))
    perso = musique_chaine(ep, bible)
    if music and (yt_music or perso):
        track = None
        if perso:
            track = perso         # la musique choisie par le client vaut aussi pour YouTube
        elif yt_music != "none":
            target = MUSIC / yt_music
            if target.is_dir():
                # Un dossier de morceaux libres : on alterne selon le titre. Vide = sans musique.
                import zlib
                tracks = sorted(p for p in target.glob("*") if p.suffix.lower() in (".mp3", ".wav", ".m4a"))
                if tracks:
                    track = tracks[zlib.crc32((ep.get("title") or "").encode("utf-8")) % len(tracks)]
            elif target.exists():
                track = target
            else:
                die("musique YouTube introuvable : %s" % target)
        mux(yt, track)
    elif yt.exists():
        yt.unlink()
    tt = ep_dir / "out" / (name + "-tt.mp4")
    if ep.get("tiktok_music", bible.get("tiktok_music")) == "tiktok" and not perso:
        mux(tt, None)            # voix seule : TikTok ajoute le son de sa bibliothèque à l'envoi
    elif tt.exists():
        tt.unlink()
    reg_update(name, ep, "rendered", video=str(out.relative_to(ROOT)))
    faire_miniature(name, out)
    if ep.get("post"):
        cmd_package(name, quiet=True)
    print("Vidéo OK : %s (%.1f s, %s%s)" % (out, dur / v, ("musique : " + music.name) if music else "sans musique",
                                           " ; version YouTube à part" if yt.exists() else ""))
    if yt.exists():
        print("  YouTube : %s" % ((("musique choisie : " if perso else "musique libre : ") + track.name) if track else "sans musique"))


# ---------- Images provisoires (test du moteur, 0 crédit) ----------
def cmd_fake(name):
    ep_dir, ep, cfg = load_episode(name)
    cols = ["0x1b2a41", "0x3d1f2b", "0x1f3d2e", "0x3a2f14", "0x2a1f3d", "0x143a3a"]
    for i in range(len(story_scenes(ep))):
        if scene_image(ep_dir, i):
            continue
        p = ep_dir / "images" / ("%02d.png" % (i + 1))
        run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
             "gradients=s=1080x1920:c0=%s:c1=0x0a0a0a:x0=0:y0=0:x1=1080:y1=1920:d=1" % cols[i % len(cols)],
             "-vf", "drawgrid=w=180:h=180:t=2:c=white@0.08,"
                    "drawtext=text='SCENE %d':fontcolor=white@0.5:fontsize=120:x=(w-tw)/2:y=420" % (i + 1),
             "-frames:v", "1", str(p)])
    print("Images provisoires créées dans %s" % (ep_dir / "images"))


# ---------- Séries : nouvel épisode, contrôle, paquet de publication, registre ----------
def cmd_new(slug, part):
    bible = load_bible(slug)
    if not str(part).isdigit():
        # Histoire complète : python3 engine.py new <chaine> <nom-de-l-histoire>
        name = str(part)
        ep_dir = EPISODES / name
        if (ep_dir / "episode.json").exists():
            die("%s existe déjà" % name)
        ep_dir.mkdir(parents=True)
        ep = {"series_slug": slug, "title": "",
              "characters": {"HERO": ""},
              "scenes": [{"text": "", "image_prompt": ""}],
              "post": {"title": "", "description": "", "hashtags": []}}
        if (bible or {}).get("look") == "roblox":
            # Roblox : la vidéo s'écrit plan par plan (styles/histoires-roblox/RECETTE.md)
            ep = {"series_slug": slug, "title": "", "acteurs": {}, "decors": {}, "modeles": {},
                  "scenes": [{"text": "", "plans": [{"lieu": "jardin", "cam": {"pos": [0, 1.6, 5], "to": [0, 1.4, 0], "fov": 56}, "persos": []}]}],
                  "cta_plans": [], "post": {"title": "", "description": "", "hashtags": []}}
        (ep_dir / "episode.json").write_text(json.dumps(ep, indent=2, ensure_ascii=False))
        reg_update(name, ep, "written")
        print("Créé : %s" % (ep_dir / "episode.json"))
        return
    part = int(part)
    name = "%s-p%02d" % (slug, part)
    ep_dir = EPISODES / name
    if (ep_dir / "episode.json").exists():
        die("%s existe déjà" % name)
    ep_dir.mkdir(parents=True)
    beat = ""
    for b in bible.get("arc", []):
        if b.get("part") == part:
            beat = b
    ep = {
        "series_slug": slug,
        "part": part,
        "parts_total": len(bible.get("arc", [])) or None,
        "title": "",
        "beat": beat,
        "scenes": [{"text": "", "image_prompt": ""}],
        "post": {"title": "", "description": "", "hashtags": []},
    }
    (ep_dir / "episode.json").write_text(json.dumps(ep, indent=2, ensure_ascii=False))
    reg_update(name, ep, "written")
    print("Créé : %s" % (ep_dir / "episode.json"))


def cue_norm(w):
    import unicodedata
    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))


def cue_exists(text, key):
    """Même règle que le rendu animé : mot exact, ou début de mot à partir de 4 lettres."""
    want = cue_norm(key.split("#")[0])
    for w in text.split():
        n = cue_norm(w)
        if n == want or (len(want) >= 4 and n.startswith(want)):
            return True
        if want in [cue_norm(x) for x in re.split(r"['\u2019-]", w)]:
            return True
    return False


def vocabulaire_roblox():
    """Ce que le moteur Roblox connaît (looks, poses, expressions, accessoires, objets, lieux, lumières),
    lu directement dans son code : le contrôle ne peut pas être en retard sur le moteur."""
    try:
        src = (ROOT / "cartoon" / "src" / "Roblox3D.tsx").read_text(encoding="utf-8")
    except OSError:
        return None

    def bloc(nom):
        m = re.search(r"const %s\b[^\n]*=\s*\{\n(.*?)\n\};" % nom, src, re.S)
        return set(re.findall(r"^  (\w+):", m.group(1), re.M)) if m else set()

    def union(nom):
        m = re.search(r"export type %s = ([^;]+);" % nom, src)
        return set(re.findall(r"'(\w+)'", m.group(1))) if m else set()

    v = {"looks": bloc("LOOKS_R"), "acc": bloc("ACC"), "objets": bloc("BIB"), "lieux": bloc("LIEUX"),
         "lums": bloc("LUMS"), "poses": union("Pose"), "exprs": union("Expr")}
    return v if all(v.values()) else None


BATIMENTS_ROBLOX = {"boutique", "cafe", "restaurant", "boulangerie", "epicerie", "banque", "mairie", "bibliotheque", "hopital",
                     "police", "ecoleBat", "cinema", "hotel", "usine", "immeuble", "gratteCiel", "maison", "chateau", "comptoir"}
FORMES_ROBLOX = {"boite", "cylindre", "sphere", "cone", "tore", "capsule", "pyramide", "demisphere", "disque", "etoile",
                 "coeur", "sol", "pancarte", "lumiere", "groupe", "semis", "rangee", "cercle"}
TENUS_ROBLOX = {"bougie", "cadeau", "bocal", "sacs"}


def cue_index(text, key):
    """Le rang du mot dans le texte (même règle que cue_exists), ou None."""
    k, _, nth = key.partition("#")
    want, seen = cue_norm(k), 0
    for i, w in enumerate(text.split()):
        n = cue_norm(w)
        parts = [cue_norm(x) for x in re.split(r"['’-]", w)]
        if n == want or want in parts or (len(want) >= 4 and (n.startswith(want) or any(x.startswith(want) for x in parts))):
            seen += 1
            if seen == (int(nth) if nth.isdigit() else 1):
                return i
    return None


# Vocabulaire du récit 2D (cartoon/src/Recit2D.tsx) : à garder en phase avec le moteur.
LIEUX_RECIT = {"rue", "rue-nuit", "couloir", "chambre", "magasin", "vitrine", "maison", "foret", "toit"}
INSERTS_RECIT = {"calendrier", "porte", "note", "cles", "radio", "telephone", "chaussures", "poignee", "feuille", "lampe"}
CAMS_RECIT = {"large", "moyen", "serre", "pousse", "recule", "tremble"}
LOOKS_PERSO_RECIT = {"heros", "zombie", "zombie2", "zombie3", "zombie4", "soldat", "medecin", "policier", "fille", "garcon",
                     "enfant", "vieux", "femme", "homme"}
POSES_RECIT = {"debout", "marche", "assis", "court", "bras", "bouche", "telephone"}
VUES_RECIT = {"face", "dos", "gauche", "droite"}
EXPRS_RECIT = {"neutre", "peur", "triste", "colere", "surpris", "zombie"}

# La voix et l'image disent la même chose (plainte client du 05/12/2026) : un objet ou un geste que la voix nomme
# doit se voir dans la même scène, par un gros plan (insert) ou une pose.
OBJETS_DITS_RECIT = [
    (r"t[ée]l[ée]phone|portable|smartphone|\bvibre|sonnerie|\bsonne\b|appel manqu|\bphone\b|cellphone|\bringing\b|\bbuzz", ("insert:telephone", "pose:telephone"), "telephone"),
    (r"\bfeuille|\bpapier|\blettre\b|\baffiche|\bsheet of paper|\bpaper\b|\bletter\b|\bposter\b|\bflyer", ("insert:feuille", "insert:note"), "feuille"),
    (r"chaussure|basket|\bshoes?\b|sneakers?|\bboots\b", ("insert:chaussures",), "chaussures"),
    (r"poign[ée]e|ne s'ouvre pas|s'ouvre plus|ferm[ée]e? à clé|verrouill|door handle|won't open|doesn't open|\blocked\b", ("insert:poignee", "insert:porte"), "poignee"),
    (r"\bcl[ée]s\b|\bkeys\b", ("insert:cles",), "cles"),
    (r"\bradio\b|talkie", ("insert:radio",), "radio"),
    (r"calendrier|calendar", ("insert:calendrier",), "calendrier"),
    (r"\blampe\b|torche|flashlight|\btorch\b", ("insert:lampe",), "lampe"),
    (r"main sur (la|ta|sa) bouche|hand over (your|his|her) mouth|cover(s)? (your|his|her) mouth", ("pose:bouche",), "pose bouche"),
]
PRENOM_FICTIF_RECIT = r"\bton pr[ée]nom\b|\bton nom\b|\byour name\b|\[pr[ée]nom\]|\[name\]"


def controler_coherence_recit(ep, plans_par_scene, warns):
    """Ce que dit la voix se voit ; le héros change d'expression ; aucun prénom fictif affiché."""
    for si, (sc, liste) in enumerate(zip(ep["scenes"], plans_par_scene)):
        if sc.get("is_cta") or not liste:
            continue
        texte = (sc.get("text") or "").lower()
        vus = set()
        for p in liste:
            if p.get("insert"):
                vus.add("insert:" + str(p["insert"]).split(":")[0])
            for q in p.get("persos") or []:
                if q.get("pose"):
                    vus.add("pose:" + q["pose"])
        for motif, preuves, conseil in OBJETS_DITS_RECIT:
            m = re.search(motif, texte)
            if m and not vus.intersection(preuves):
                warns.append(MSG_OBJET % (si + 1, m.group(0), conseil))
        if re.search(PRENOM_FICTIF_RECIT, texte):
            warns.append(MSG_PRENOM % (si + 1))
    acc = ep.get("accroche") or {}
    if re.search(PRENOM_FICTIF_RECIT, " ".join(str(v) for v in acc.values()).lower()):
        warns.append(MSG_PRENOM_ACC)
    # le héros : même expression partout = « il fait toujours la même tête »
    acteurs = ep.get("acteurs") or {}
    heros = {n for n, a in acteurs.items() if isinstance(a, dict) and a.get("look") == "heros"} | {"toi", "you"}
    exprs, visibles = set(), 0
    for liste in plans_par_scene:
        for p in liste or []:
            if p.get("insert"):
                continue
            for q in p.get("persos") or []:
                if (q.get("qui") in heros or q.get("look") == "heros") and q.get("vue", "face") != "dos":
                    visibles += 1
                    exprs.add(q.get("expr") or "neutre")
    if visibles >= 4 and len(exprs) < 3:
        warns.append(MSG_EXPR % (visibles, ", ".join(sorted(exprs))))

MSG_OBJET = "scène %d : la voix dit « %s » mais aucun plan de la scène ne le montre (ajoute un plan : %s)"
MSG_PRENOM = "scène %d : « ton prénom » ne se voit pas : fais crier un vrai prénom (« Lucas ! ») pour que le spectateur l'entende et le lise"
MSG_PRENOM_ACC = "accroche : pas de « ton prénom » dans le gros titre, écris un vrai prénom"
MSG_EXPR = "le héros a presque toujours la même tête (%d plans visibles, expressions : %s) : change « expr » selon l'émotion de chaque phrase (peur, surpris, triste, colere), au moins 3 expressions par partie"

def controler_plans_recit(ep, errs, warns, speed):
    """Récit 2D en plans : chaque plan est calé sur un mot, a un lieu (ou un gros plan d'objet), une caméra connue."""
    acteurs = ep.get("acteurs") or {}
    for nom, a in acteurs.items():
        lk = a.get("look") if isinstance(a, dict) else None
        if isinstance(lk, str) and lk not in LOOKS_PERSO_RECIT:
            errs.append("acteur « %s » : look « %s » inconnu (%s, ou un look détaillé)" % (nom, lk, ", ".join(sorted(LOOKS_PERSO_RECIT))))
    total, mots_total = 0, 0
    plans_par_scene = list(mettre_en_plans(ep))
    for si, (sc, liste) in enumerate(zip(ep["scenes"], plans_par_scene)):
        if not liste:
            if not sc.get("is_cta"):
                errs.append("scène %d : aucun plan (« plans ») : chaque phrase a son image" % (si + 1))
            continue
        texte, rangs = sc.get("text", ""), [0]
        for k, p in enumerate(sc.get("plans") or []):
            ou = "scène %d, plan %d" % (si + 1, k + 1)
            if k > 0:
                on = p.get("on")
                r = cue_index(texte, on) if on and on != "@start" else None
                if r is None:
                    errs.append("%s : « on » doit être un mot du texte (reçu : %s)" % (ou, on))
                    r = rangs[-1] + 1
                elif r <= rangs[-1]:
                    errs.append("%s : le mot « %s » vient avant le plan précédent (2e occurrence : « %s#2 »)" % (ou, on, on))
                rangs.append(r)
        for k, p in enumerate(liste):
            ou = "scène %d, plan %d" % (si + 1, k + 1)
            if p.get("insert"):
                if str(p["insert"]).split(":")[0] not in INSERTS_RECIT:
                    errs.append("%s : gros plan « %s » inconnu (%s)" % (ou, p["insert"], ", ".join(sorted(INSERTS_RECIT))))
            elif p.get("lieu") not in LIEUX_RECIT:
                errs.append("%s : lieu « %s » inconnu (%s)" % (ou, p.get("lieu"), ", ".join(sorted(LIEUX_RECIT))))
            cam = p.get("cam")
            if isinstance(cam, str) and cam.split(":")[0] not in CAMS_RECIT:
                errs.append("%s : caméra « %s » inconnue (%s, « serre:1 » pour cadrer le 2e personnage)" % (ou, cam, ", ".join(sorted(CAMS_RECIT))))
            for q in p.get("persos") or []:
                if q.get("chien"):
                    continue
                for cle, ok in (("pose", POSES_RECIT), ("vue", VUES_RECIT), ("expr", EXPRS_RECIT)):
                    if q.get(cle) and q[cle] not in ok:
                        errs.append("%s : %s « %s » inconnue (%s)" % (ou, cle, q[cle], ", ".join(sorted(ok))))
                lk = q.get("look")
                if isinstance(lk, str) and lk not in LOOKS_PERSO_RECIT:
                    errs.append("%s : look « %s » inconnu" % (ou, lk))
                for cle in ("u", "d"):
                    if isinstance(q.get(cle), (int, float)) and not 0 <= q[cle] <= 1:
                        errs.append("%s : « %s » doit être entre 0 et 1" % (ou, cle))
            if not p.get("persos") and not p.get("insert") and not p.get("vide"):
                warns.append("%s : personne à l'écran (ajoute un personnage, ou \"vide\": true si c'est voulu)" % ou)
        n = len(re.findall(r"\w+", sc.get("text", "")))
        mots_total += n
        if n / max(1, len(liste)) > 9:
            warns.append("scène %d : %d mots pour %d plan(s) : un plan par phrase courte (vise 4 à 8 mots par plan)" % (si + 1, n, len(liste)))
        total += len(liste)
    ch = ep.get("choix") or {}
    opts = ch.get("options") or []
    if len(opts) != 3:
        errs.append("« choix » : il faut exactement 3 options (titre + sous-titre court) pour la carte de fin")
    for o in opts:
        if len(o.get("titre", "")) > 20:
            warns.append("choix « %s » : titre trop long (20 signes max, il doit tenir sur la pastille)" % o.get("titre"))
        if len(o.get("sous", "")) > 30:
            warns.append("choix « %s » : sous-titre trop long (30 signes max)" % o.get("titre"))
    if not ep.get("accroche"):
        warns.append("pas d'« accroche » (le gros titre des 3 premières secondes) : voir RECETTE.md")
    if total:
        moyen = mots_total / speed / total
        if moyen > 3.2:
            warns.append("rythme : un plan dure %.1f s en moyenne (visé : 1,8 à 2,8 s) : ajoute des plans" % moyen)
    controler_coherence_recit(ep, plans_par_scene, warns)
    return total


def controler_plans(ep, errs, warns, speed):
    """Roblox en plans : chaque plan est calé sur un mot, a un lieu, une caméra et des personnages connus."""
    voc = vocabulaire_roblox() or {}
    decors, modeles, acteurs = ep.get("decors") or {}, ep.get("modeles") or {}, ep.get("acteurs") or {}
    inconnus = set()

    def objet(o, ou):
        if isinstance(o, str):
            o = {"t": o}
        if not isinstance(o, dict):
            return
        t = o.get("t")
        if voc and t and t not in FORMES_ROBLOX and t not in voc["objets"] and t not in voc["acc"] and t not in modeles and t not in TENUS_ROBLOX:
            inconnus.add("%s : objet « %s » inconnu (il sera ignoré) : fabrique-le dans « modeles »" % (ou, t))
        for e in o.get("enfants") or []:
            objet(e, ou)
        if o.get("de"):
            objet(o["de"], ou)

    def num3(v):
        return isinstance(v, list) and len(v) == 3 and all(isinstance(x, (int, float)) for x in v)

    # 25/11/2026 : un lieu doit être garni, et un bâtiment est un vrai bâtiment (objets prêts de RobloxVille.tsx),
    # jamais une grande boîte nue.
    def richesse(objets):
        n = 0
        for o in objets:
            if not isinstance(o, dict):
                continue
            t = o.get("t")
            if t == "rue":
                n += 60
            elif t == "horizon":
                n += 20
            elif t in BATIMENTS_ROBLOX:
                n += 8
            elif t in ("semis", "rangee", "cercle"):
                n += int(o.get("n") or 5)
            elif t == "groupe":
                n += max(1, richesse(o.get("enfants") or []))
            elif t != "lumiere":
                n += 1
        return n

    def boite_nue(o, ou):
        if not isinstance(o, dict):
            return
        sz = o.get("s")
        if o.get("t") == "boite" and num3(sz) and sz[1] >= 2.5 and max(sz[0], sz[2]) >= 3 and min(sz) >= 0.5 and not o.get("motif") and not o.get("verre"):
            warns.append("%s : grande boîte nue (%g x %g x %g) : un bâtiment se fait avec un objet prêt (cafe, boutique, "
                         "maison, immeuble, usine, banque… voir DECORS.md), pas avec une boîte" % (ou, sz[0], sz[1], sz[2]))
        for e in o.get("enfants") or []:
            boite_nue(e, ou)
        if o.get("de"):
            boite_nue(o["de"], ou)

    for nom, d in decors.items():
        if voc and isinstance(d, dict) and d.get("lumiere") and d["lumiere"] not in voc["lums"]:
            warns.append("décor « %s » : lumière « %s » inconnue (%s)" % (nom, d["lumiere"], ", ".join(sorted(voc["lums"]))))
        for o in (d.get("objets") or []) if isinstance(d, dict) else []:
            objet(o, "décor « %s »" % nom)
        if isinstance(d, dict):
            r = richesse(d.get("objets") or [])
            if r < 10:
                warns.append("décor « %s » : %d objets seulement, le fond risque d'être vide (vise 14 à 30 ; une ville = l'objet « rue »)" % (nom, r))
            if not d.get("piece"):
                for o in d.get("objets") or []:
                    boite_nue(o, "décor « %s »" % nom)
    for nom, m in modeles.items():
        objet(m, "modèle « %s »" % nom)
        boite_nue(m, "modèle « %s »" % nom)

    brut = [sc.get("plans") or [] for sc in ep["scenes"]]
    total_plans, mots_total = 0, 0
    for si, (sc, liste) in enumerate(zip(ep["scenes"], mettre_en_plans(ep))):
        if not liste:
            if not sc.get("is_cta"):
                errs.append("scène %d : aucun plan (« plans ») : chaque phrase a son image" % (si + 1))
            continue
        texte, rangs = sc.get("text", ""), [0]
        for k, p in enumerate(liste):
            ou = "scène %d, plan %d" % (si + 1, k + 1)
            if k > 0:
                on = p.get("on")
                r = cue_index(texte, on) if on and on != "@start" else None
                if r is None:
                    errs.append("%s : « on » doit être un mot du texte (reçu : %s)" % (ou, on))
                    r = rangs[-1] + 1
                elif r <= rangs[-1]:
                    errs.append("%s : le mot « %s » vient avant le plan précédent (pour une 2e occurrence : « %s#2 »)" % (ou, on, on))
                rangs.append(r)
            lieu = p.get("lieu")
            if not lieu:
                errs.append("%s : pas de lieu" % ou)
            elif isinstance(lieu, str) and lieu not in decors and voc and lieu not in voc["lieux"]:
                errs.append("%s : lieu « %s » inconnu : écris sa fiche dans « decors » (DECORS.md) ou prends %s"
                            % (ou, lieu, ", ".join(sorted(voc["lieux"]))))
            cam = p.get("cam") or {}
            if not (num3(cam.get("pos")) and num3(cam.get("to"))):
                errs.append("%s : caméra manquante (« cam » : { \"pos\": [x, y, z], \"to\": [x, y, z] })" % ou)
            # les deux ratés les plus courants : la caméra collée au personnage, et le personnage vu de dos
            if num3(cam.get("pos")):
                seuls = [q for q in p.get("persos") or [] if all(isinstance(q.get(c), (int, float)) for c in ("x", "z"))]
                for q in seuls:
                    tete = (q["x"], 1.95 * (q.get("taille") or 1) + (q.get("y") or 0), q["z"])
                    baisse = {q.get("pose")} | {j.get("pose") for j in q.get("jeu") or [] if isinstance(j, dict)}
                    if baisse & {"penaud", "dort"} and num3(cam.get("pos")) and math.dist(cam["pos"], tete) < 2.6 * (q.get("taille") or 1) and cam["pos"][1] > tete[1] - 0.25 * (q.get("taille") or 1):
                        warns.append("%s : le personnage baisse la tête (%s) : en gros plan à cette hauteur on ne voit que ses cheveux, "
                                     "descends la caméra (y vers %.2f)" % (ou, "/".join(sorted(baisse & {"penaud", "dort"})), tete[1] - 0.45))
                    for cle in ("pos", "pos2"):
                        if num3(cam.get(cle)) and math.dist(cam[cle], tete) < 1.15:
                            warns.append("%s : caméra à %.1f de la tête d'un personnage, l'image sera illisible (un gros plan se fait à 1,4 ou plus)"
                                         % (ou, math.dist(cam[cle], tete)))
                            break
                if len(seuls) == 1 and not seuls[0].get("va") and not brut[si][k].get("dos"):
                    q, r = seuls[0], math.radians(seuls[0].get("rot") or 0)
                    dx, dz = cam["pos"][0] - q["x"], cam["pos"][2] - q["z"]
                    n = math.hypot(dx, dz) or 1
                    if (math.sin(r) * dx + math.cos(r) * dz) / n < -0.3:
                        warns.append("%s : le personnage est vu de dos (tourne-le vers la caméra, ou écris \"dos\": true si c'est voulu)" % ou)
            if not p.get("persos") and not p.get("foule") and not brut[si][k].get("vide"):
                warns.append("%s : aucun personnage à l'écran (écris \"vide\": true si c'est voulu)" % ou)
            for q, src in zip(p.get("persos") or [], brut[si][k].get("persos") or p.get("persos") or []):
                if isinstance(src, dict) and src.get("qui") and src["qui"] not in acteurs:
                    errs.append("%s : « qui »: « %s » n'est pas dans « acteurs »" % (ou, src["qui"]))
                if not all(isinstance(q.get(c), (int, float)) for c in ("x", "z")):
                    errs.append("%s : chaque personnage a besoin de sa place (« x » et « z »)" % ou)
                if voc:
                    if q.get("look") and q["look"] not in voc["looks"]:
                        warns.append("%s : look « %s » inconnu (%s)" % (ou, q["look"], ", ".join(sorted(voc["looks"]))))
                    for cle, connus in (("pose", "poses"), ("expr", "exprs")):
                        for val in [q.get(cle)] + [j.get(cle) for j in q.get("jeu") or [] if isinstance(j, dict)]:
                            if val and val not in voc[connus]:
                                warns.append("%s : %s « %s » inconnue (%s)" % (ou, cle, val, ", ".join(sorted(voc[connus]))))
                    for acc in q.get("accessoires") or []:
                        objet(acc, ou)
                    if q.get("objet"):
                        objet(q["objet"], ou)
        # le rythme : un plan ne reste pas plus de ~3 s de voix (2 s dans la vidéo accélérée)
        n = len(texte.split())
        bornes = rangs + [n]
        for k in range(len(rangs)):
            m = bornes[k + 1] - bornes[k]
            if m / speed > 3.4:
                warns.append("scène %d, plan %d : %d mots sur la même image (~%.1f s) : recoupe-le en 2 plans"
                             % (si + 1, k + 1, m, m / speed / VITESSE_ROBLOX))
        total_plans += len(liste)
        mots_total += n
    warns.extend(sorted(inconnus))
    if total_plans:
        moyen = mots_total / speed / total_plans / VITESSE_ROBLOX
        if moyen > 1.5:
            warns.append("rythme : un plan dure %.1f s en moyenne dans la vidéo (visé : 1 à 1,3 s) : ajoute des plans" % moyen)
    return total_plans


def cmd_check(name):
    ep_dir, ep, cfg = load_episode(name)
    R, errs, warns = RULES, [], []
    scenes = story_scenes(ep)
    cta_words = sum(len(sc["text"].split()) for sc in ep["scenes"] if sc.get("is_cta"))
    counts = [len(sc.get("text", "").split()) for sc in scenes]
    total = sum(counts)
    speed = cfg["words_per_second"] * (1.0 if modern_voice(cfg) else cfg["voice_speed"])   # mots par seconde de la voix
    plans_mode = a_des_plans(ep)
    v = vitesse(ep)                              # Roblox : la vidéo sort accélérée
    est = (total + cta_words) / speed / v
    video = ep_dir / "out" / (name + ".mp4")
    real = audio_duration(video) if video.exists() else None
    dmin = (load_bible(ep.get("series_slug")) or {}).get("duree_min")
    if dmin:                                       # un style peut viser plus court (ex. séries à choix)
        R = dict(R, seconds_min=float(dmin) + 4, seconds_real_min=float(dmin))
    if real:
        # La vidéo existe : c'est sa vraie durée qui compte, pas l'estimation.
        if real < R["seconds_real_min"]:
            errs.append("%.1f s : la vidéo doit dépasser une minute (TikTok ne paie qu'au-delà)" % real)
        if real > R["seconds_max"]:
            errs.append("%.1f s : trop long pour un Short (3 minutes maximum)" % real)
    else:
        if est < R["seconds_min"]:
            errs.append("~%.0f s : trop court, il faut de la marge au-dessus d'une minute (~%d mots de plus)"
                        % (est, int((R["seconds_min"] - est) * speed * v) + 1))
        if est > R["seconds_max"]:
            errs.append("~%.0f s : trop long pour un Short (3 minutes maximum)" % est)
    lo, hi = int(math.ceil(est / R["image_every_max"])), int(est // R["image_every_min"])
    if ep["kind"] == "cartoon":
        lo, hi = int(math.ceil(est * v / 8)), 60     # dessin animé : une scène dure 8 s au plus
    if plans_mode:
        lo, hi = 1, 200                              # Roblox en plans : ce sont les plans qui comptent
    if not (lo <= len(scenes) <= max(hi, lo)):
        warns.append("%d images pour ~%.0f s (visé : %d à %d)" % (len(scenes), est, lo, max(hi, lo)))
    for i, (sc, n) in enumerate(zip(scenes, counts)):
        if n == 0:
            errs.append("scène %d : texte vide" % (i + 1))
        if n > R["scene_words_max"]:
            warns.append("scène %d : %d mots, l'image restera ~%.0f s" % (i + 1, n, n / speed))
        ip = sc.get("image_prompt", "")
        if plans_mode:
            pass                                 # contrôlé plus bas, plan par plan
        elif ep["kind"] == "cartoon":
            if not sc.get("shot", {}).get("bg"):
                errs.append("scène %d : mise en scène manquante (« shot »)" % (i + 1))
            for it in sc.get("shot", {}).get("cast", []) + sc.get("shot", {}).get("items", []) + sc.get("shot", {}).get("titles", []):
                for key in [it.get("on"), it.get("off")] + [f.get("on") for f in it.get("faces", []) + it.get("tags", [])]:
                    if key and key != "@start" and not cue_exists(sc["text"], key):
                        errs.append("scène %d : le mot « %s » n'est pas dans le texte" % (i + 1, key))
        elif not ip.strip():
            errs.append("scène %d : prompt d'image vide" % (i + 1))
        if re.search(r"\{[A-Z_]+\}", ip):
            errs.append("scène %d : personnage inconnu de la bible dans le prompt (%s)"
                        % (i + 1, re.search(r"\{[A-Z_]+\}", ip).group(0)))
    nb_plans = (controler_plans_recit if est_recit(ep) else controler_plans)(ep, errs, warns, speed) if plans_mode else 0
    if look_de(ep) == "roblox" and not plans_mode:
        warns.append("ancien format Roblox (« shot ») : écris des « plans » (styles/histoires-roblox/RECETTE.md)")
    first = re.split(r"(?<=[.!?])\s", scenes[0].get("text", "").strip())[0]
    if len(first.split()) > R["hook_words_max"]:
        warns.append("accroche : %d mots (max %d)" % (len(first.split()), R["hook_words_max"]))
    last = re.split(r"(?<=[.!?])\s", scenes[-1].get("text", "").strip())[-1]
    if len(last.split()) > R["cliff_words_max"]:
        warns.append("chute : %d mots (max %d)" % (len(last.split()), R["cliff_words_max"]))
    script = " ".join(sc.get("text", "") for sc in scenes).lower()
    for b in BANNED_SCRIPT:
        if b in script:
            errs.append("script : « %s » interdit (aucun appel à l'action dans la voix)" % b)
    mood = ep.get("mood") or (load_bible(ep.get("series_slug")) or {}).get("mood")
    if ep.get("music"):
        if not (MUSIC / ep["music"]).exists():
            errs.append("musique introuvable : music/%s" % ep["music"])
    elif mood and mood != "none" and not list((MUSIC / mood).glob("*.mp3")):
        errs.append("ambiance « %s » : aucun morceau dans music/%s/" % (mood, mood))
    post = ep.get("post") or {}
    if not post.get("title"):
        warns.append("paquet de publication : titre manquant")
    else:
        if len(post["title"]) > R["title_max"]:
            warns.append("titre : %d caractères (max %d)" % (len(post["title"]), R["title_max"]))
        tags = post.get("hashtags", [])
        if len(tags) > R["hashtags_max"]:
            errs.append("%d hashtags (max %d)" % (len(tags), R["hashtags_max"]))
        if len(tiktok_caption(post)) > 150:
            errs.append("légende TikTok : %d caractères avec les hashtags (max 150)" % len(tiktok_caption(post)))
        blob = (post["title"] + " " + post.get("description", "") + " " + " ".join(tags)).lower()
        for b in BANNED_POST:
            if b in blob:
                errs.append("publication : « %s » interdit" % b)
    cost = "dessin animé, aucun crédit d'image" if ep["kind"] == "cartoon" else "~%.1f crédits d'images" % (1.5 * len(scenes))
    print("%s — %d mots, %d scènes%s, ~%.0f s estimées%s, %s"
          % (name, total, len(scenes), (", %d plans" % nb_plans) if nb_plans else "", est,
             " (vidéo en x%s)" % ("%g" % v).replace(".", ",") if v != 1 else "", cost))
    for e in errs:
        print("  BLOQUANT : " + e)
    for w in warns:
        print("  à revoir : " + w)
    if not errs and not warns:
        print("  tout est bon")
    return not errs


def tiktok_caption(post):
    """Légende TikTok : 150 caractères maximum, hashtags compris (limite de l'API)."""
    tags = ["#" + t.lstrip("#").replace(" ", "") for t in post.get("hashtags", [])][:RULES["hashtags_max"]]
    return ((post.get("tiktok") or post.get("title", "")) + " " + " ".join(tags)).strip()


def cmd_package(name, quiet=False):
    ep_dir, ep, cfg = load_episode(name)
    post = ep.get("post") or {}
    if not post.get("title"):
        die("episode.json n'a pas de bloc « post » (title, description, hashtags)")
    tags = ["#" + t.lstrip("#").replace(" ", "") for t in post.get("hashtags", [])][:RULES["hashtags_max"]]
    desc = post.get("description", "").strip()
    txt = ("=== YOUTUBE SHORTS ===\nTitre :\n%s\n\nDescription :\n%s\n\n%s\n\n"
           "=== TIKTOK ===\nLégende :\n%s %s\n"
           % (post["title"], desc, " ".join(tags), tiktok_caption(post), ""))
    out = ep_dir / "out" / "post.txt"
    out.write_text(txt, encoding="utf-8")
    if not quiet:
        print(txt)
        print("Écrit : %s" % out)


def cmd_status():
    reg = reg_sync()
    label = {"written": "écrit", "voiced": "voix", "rendered": "monté", "posted": "posté"}
    print("%-26s %-7s %-6s %-22s %s" % ("ÉPISODE", "ÉTAT", "DURÉE", "POSTÉ SUR", "TITRE"))
    for name, r in sorted(reg["episodes"].items()):
        posted = ", ".join("%s %s" % (p, v.get("date", "")) for p, v in r.get("posted", {}).items()) or "-"
        print("%-26s %-7s %-6s %-22s %s" % (name, label.get(r.get("state"), "?"),
              ("%ss" % r["seconds"]) if r.get("seconds") else "-", posted, (r.get("title") or "")[:50]))


def cmd_posted(name, platform, url):
    if platform not in ("youtube", "tiktok"):
        die("plateforme : youtube ou tiktok")
    reg = reg_sync()
    if name not in reg["episodes"]:
        die("épisode inconnu : %s" % name)
    if reg["episodes"][name].get("state") not in ("rendered", "posted"):
        die("%s n'est pas encore monté" % name)
    posted = reg["episodes"][name].get("posted", {})
    if platform in posted:
        die("%s est déjà posté sur %s (%s)" % (name, platform, posted[platform].get("url")))
    posted[platform] = {"url": url, "date": date.today().isoformat()}
    reg_update(name, None, "posted", posted=posted)
    print("Noté : %s posté sur %s" % (name, platform))


# ---------- Publication YouTube directe ----------
YT_LIMIT_HIT = False      # passe à True dès que YouTube refuse pour limite d'envois
def cmd_yt_connect(label):
    import youtube
    try:
        title, cid = youtube.connect(label)
    except youtube.YTError as e:
        die(str(e))
    print("Chaîne autorisée : %s (%s) sous le nom « %s »" % (title, cid, label))


def profil_serie(bible):
    """Le profil Upload-Post d'une chaîne : celui de sa bible, sinon celui du .env (la première chaîne)."""
    load_env()
    return (bible or {}).get("tiktok_profile") or os.environ.get("UPLOADPOST_PROFILE")


def yt_par_uploadpost(label, bible=None):
    """YouTube passe par Upload-Post (aucun projet Google) sauf si la chaîne a été reliée à l'ancienne (yt-connect)."""
    load_env()
    if label != "main" or (bible or {}).get("youtube_account"):
        return False
    if (bible or {}).get("tiktok_profile"):
        return bool(os.environ.get("UPLOADPOST_API_KEY"))     # une chaîne avec son propre profil : toujours Upload-Post
    if os.environ.get("YT_REFRESH_TOKEN_MAIN") or (ROOT / "accounts" / "youtube-main.json").exists():
        return False
    return bool(os.environ.get("UPLOADPOST_API_KEY") and profil_serie(bible))


def cmd_yt_post(name, privacy="private", label=None, when=None):
    import youtube
    ep_dir, ep, cfg = load_episode(name)
    bible = load_bible(ep.get("series_slug")) or {}
    label = label or ep.get("youtube_account") or bible.get("youtube_account") or "main"
    key = "youtube" if label == "main" else "youtube-" + label
    video = ep_dir / "out" / (name + ".mp4")
    if not video.exists():
        die("vidéo introuvable : lance d'abord  python3 engine.py all %s" % name)
    if (ep_dir / "out" / (name + "-yt.mp4")).exists():
        video = ep_dir / "out" / (name + "-yt.mp4")     # version sans musique du commerce
    if not cmd_check(name):
        die("le contrôle bloque cet épisode, rien n'a été envoyé")
    post = ep.get("post") or {}
    if not post.get("title"):
        die("episode.json n'a pas de bloc « post »")
    reg = reg_sync()
    done = reg["episodes"].get(name, {}).get("posted", {})
    if key in done:
        die("%s est déjà sur cette chaîne (%s) : rien n'a été envoyé" % (name, done[key].get("url")))
    tags = [t.lstrip("#").replace(" ", "") for t in post.get("hashtags", [])][:RULES["hashtags_max"]]
    desc = (post.get("description", "").strip() + "\n\n" + " ".join("#" + t for t in tags)).strip()
    if yt_par_uploadpost(label, bible):
        import tiktok
        try:
            r = tiktok.upload_youtube(profil_serie(bible), str(video), post["title"], desc, tags,
                                      privacy, when=when.replace(".000Z", "").rstrip("Z") if when else None,
                                      idempotency="yt-" + name)
        except tiktok.TTError as e:
            if "aucune chaîne YouTube" in str(e) or "no Youtube account" in str(e):
                done[key] = {"skipped": "pas de chaîne YouTube reliée au profil", "date": date.today().isoformat()}
                reg_update(name, None, "posted", posted=done)
                print("YouTube : aucune chaîne reliée à ce profil, vidéo envoyée sans YouTube.")
                return
            die("YouTube (Upload-Post) : %s" % e)
        done[key] = {"url": r.get("url"), "date": date.today().isoformat(), "privacy": privacy,
                     "scheduled": when, "via": "upload-post", "job_id": r.get("job_id")}
        reg_update(name, None, "posted", posted=done)
        print("%s sur YouTube (Upload-Post)%s" % ("Programmé" if when else "Envoyé",
                                                 " : " + r["url"] if r.get("url") else " (vidéo %s, visible dans YouTube Studio)" % ("privée" if privacy == "private" else privacy)))
        return
    try:
        vid, channel, got = youtube.upload(label, str(video), post["title"], desc, tags, privacy,
                                           publish_at=when)
    except youtube.YTError as e:
        global YT_LIMIT_HIT
        if str(e).startswith("LIMITE YOUTUBE"):
            YT_LIMIT_HIT = True
        die(str(e))
    url = "https://www.youtube.com/shorts/" + vid
    done[key] = {"url": url, "date": date.today().isoformat(), "privacy": privacy if when else (got or privacy),
                 "scheduled": when}
    reg_update(name, None, "posted", posted=done)
    if when:
        print("Programmé sur %s pour le %s : %s" % (channel, when, url))
    else:
        print("Envoyé sur %s : %s (visibilité : %s)" % (channel, url, got or privacy))


# ---------- Publication TikTok directe ----------
def cmd_tt_post(name, privacy="private", profile=None, when=None):
    import tiktok
    load_env()
    ep_dir, ep, cfg = load_episode(name)
    bible = load_bible(ep.get("series_slug")) or {}
    profile = profile or ep.get("tiktok_profile") or bible.get("tiktok_profile") \
        or os.environ.get("UPLOADPOST_PROFILE")
    if not profile:
        die("aucun profil Upload-Post : ajoute UPLOADPOST_PROFILE dans .env")
    key = "tiktok" if profile == profil_serie(bible) else "tiktok-" + profile
    video = ep_dir / "out" / (name + ".mp4")
    if not video.exists():
        die("vidéo introuvable : lance d'abord  python3 engine.py all %s" % name)
    # TikTok signale aussi les musiques du commerce envoyées par un outil : quand la bible
    # porte "tiktok_music": "libre", TikTok reçoit la même version que YouTube (musique libre).
    free = ep_dir / "out" / (name + "-yt.mp4")
    mode = ep.get("tiktok_music", bible.get("tiktok_music"))
    if musique_chaine(ep, bible):
        mode = "libre"            # musique choisie dans le studio : TikTok reçoit la vidéo avec CETTE musique
    music_id = None
    if mode == "libre" and free.exists():
        video = free
    elif mode == "tiktok":
        voice_only = ep_dir / "out" / (name + "-tt.mp4")
        sound = pick_tiktok_sound(ep, bible, profile)
        if voice_only.exists() and sound:
            video, music_id = voice_only, sound["id"]
            print("  son TikTok : %s — %s" % (sound.get("title"), sound.get("artist")))
        elif free.exists():
            video = free          # pas de son trouvé : musique libre en secours
    if not cmd_check(name):
        die("le contrôle bloque cet épisode, rien n'a été envoyé")
    post = ep.get("post") or {}
    if not post.get("title"):
        die("episode.json n'a pas de bloc « post »")
    reg = reg_sync()
    done = reg["episodes"].get(name, {}).get("posted", {})
    if key in done:
        die("%s est déjà parti sur ce compte TikTok : rien n'a été envoyé" % name)
    ai_label = bool(ep.get("tiktok_ai_label", bible.get("tiktok_ai_label", False)))
    try:
        res = tiktok.upload(profile, video, tiktok_caption(post), privacy, when, timezone=LOCAL_TZ,
                            ai_label=ai_label,
                            idempotency="%s-%s-%d" % (name, profile, video.stat().st_size),
                            music_id=music_id, music_volume=int(bible.get("tiktok_music_volume", 18)))
    except tiktok.TTError as e:
        die(str(e))
    done[key] = {"url": res.get("url") or "", "date": date.today().isoformat(), "privacy": privacy,
                 "sound": music_id,
                 "request_id": res.get("request_id"), "job_id": res.get("job_id"),
                 "scheduled": res.get("scheduled") or when}
    reg_update(name, None, "posted", posted=done)
    if res.get("warnings"):
        print("  remarque d'Upload-Post : %s" % res["warnings"])
    if when:
        print("Programmé sur TikTok (%s) pour le %s" % (profile, res.get("scheduled") or when))
    else:
        print("Envoyé sur TikTok (%s), visibilité %s : %s"
              % (profile, privacy, res.get("url") or "lien disponible dans quelques minutes (tt-status)"))
    # Instagram (22/11/2026) : la même vidéo part aussi en Reel, via le même profil Upload-Post,
    # si un compte Instagram y est relié. "instagram": false dans la bible pour ne pas le faire.
    ig_ok = bible.get("instagram", True) and privacy == "public"
    if ig_ok and not tiktok.instagram_relie(profile):
        print("  Instagram : aucun compte relié à ce profil Upload-Post, pas de Reel programmé")
        ig_ok = False
    if ig_ok:
        ig_key = "instagram" if key == "tiktok" else "instagram-" + profile
        if ig_key not in done:
            ig_video = free if free.exists() else ep_dir / "out" / (name + ".mp4")
            try:
                ig = tiktok.upload_instagram(profile, ig_video, tiktok_caption(post), when, timezone=LOCAL_TZ,
                                             idempotency="%s-%s-ig-%d" % (name, profile, ig_video.stat().st_size))
                done[ig_key] = {"url": ig.get("url") or "", "date": date.today().isoformat(),
                                "request_id": ig.get("request_id"), "job_id": ig.get("job_id"),
                                "scheduled": ig.get("scheduled") or when}
                reg_update(name, None, "posted", posted=done)
                print("  aussi sur Instagram (Reel)%s" % (" pour le %s" % (ig.get("scheduled") or when) if when else ""))
            except tiktok.TTError as e:
                print("  Instagram : %s (relie ton compte Instagram dans Upload-Post pour publier aussi en Reel)" % e)


def cmd_liens(quiet=False):
    """Remplit les liens des vidéos publiées (12/12/2026) : Upload-Post renvoie le lien final dans son historique
    (même request_id / job_id que le registre). Sans ça, le studio ne pouvait pas ouvrir une vidéo publiée."""
    import tiktok
    load_env()
    reg = reg_load()
    manque = [(n, k, v) for n, r in reg["episodes"].items() for k, v in (r.get("posted") or {}).items()
              if isinstance(v, dict) and not v.get("skipped") and not str(v.get("url") or "").startswith("http")
              and (v.get("request_id") or v.get("job_id"))]
    if not manque:
        if not quiet:
            print("Liens : aucun lien à remplir.")
        return 0
    par = {}
    try:
        for page in range(1, 7):
            code, d = tiktok._curl([tiktok.API + "/uploadposts/history?limit=100&page=%d" % page])
            h = (d.get("history") or []) if code == 200 else []
            for x in h:
                if str(x.get("success")).lower() == "true" and str(x.get("post_url") or "").startswith("http"):
                    for i in (x.get("request_id"), x.get("job_id")):
                        if i:
                            par[(i, x.get("platform"))] = x["post_url"]
            if len(h) < 100:
                break
    except Exception as e:
        if not quiet:
            print("Liens : historique Upload-Post illisible (%s), on réessaiera." % str(e)[:120])
        return 0
    n = 0
    for nom, k, v in manque:
        plat = "youtube" if k.startswith("youtube") else "instagram" if k.startswith("instagram") else "tiktok"
        url = par.get((v.get("request_id"), plat)) or par.get((v.get("job_id"), plat))
        if url:
            reg["episodes"][nom]["posted"][k]["url"] = url
            n += 1
    if n:
        REGISTRY.write_text(json.dumps(reg, indent=1, ensure_ascii=False))
    if not quiet:
        print("Liens : %d lien(s) de publication remplis." % n)
    return n


def _compter_vote(texte, mots):
    """Le choix d'un commentaire : « 2 », « le 2 », « deux », « choix 3 !! ». Rien si le commentaire cite plusieurs choix."""
    t = texte.lower()
    vus = set(int(x) for x in re.findall(r"(?<![0-9])([123])(?![0-9])", t))
    if len(re.findall(r"[a-zà-ÿ0-9]+", t)) <= 3:     # « deux », « le trois » : un mot ne compte que dans un commentaire court
        vus |= {v for m, v in mots.items() if re.search(r"(?<![a-zà-ÿ])%s(?![a-zà-ÿ])" % m, t)}
    return vus.pop() if len(vus) == 1 else None


def cmd_votes(serie, quiet=False):
    """Séries à choix (Cartoon 2D) : compte les votes 1 / 2 / 3 dans les commentaires de la dernière partie publiée
    (TikTok, Instagram, YouTube, par Upload-Post), une voix par personne et par réseau (12/12/2026). Pas assez de votes :
    tirage au sort (ou le choix le plus fort pour l'histoire si la bible dit "choix_sans_vote": "histoire").
    Le résultat va dans series/<série>/VOTE.md, que l'écriture de la partie suivante lit. Rend la ligne écrite."""
    import random
    import urllib.parse
    import tiktok
    bible = load_bible(serie)
    if bible.get("look") != "recit":
        if not quiet:
            print("Votes : %s n'est pas une série à choix." % serie)
        return ""
    reg = reg_load()
    parties = []
    for n, r in reg["episodes"].items():
        if r.get("series") != serie or r.get("state") != "posted":
            continue
        try:
            ep = json.loads((EPISODES / n / "episode.json").read_text(encoding="utf-8"))
        except Exception:
            continue
        if ep.get("part") and (ep.get("choix") or {}).get("options"):
            parties.append((int(ep["part"]), r.get("updated") or "", n, ep, r))
    if not parties:
        if not quiet:
            print("Votes : aucune partie publiée à suivre pour %s." % serie)
        return ""
    part, _, nom, ep, r = max(parties, key=lambda x: (x[1], x[0]))
    fichier = SERIES / serie / "VOTE.md"
    deja = fichier.read_text(encoding="utf-8") if fichier.exists() else ""
    options = ep["choix"]["options"][:3]
    mots = json.loads('{"un":1,"une":1,"deux":2,"trois":3}')
    voix, total = {}, 0
    load_env()
    profil = profil_serie(bible)
    for cle, v in (r.get("posted") or {}).items():
        url = (v or {}).get("url") if isinstance(v, dict) else None
        if not str(url or "").startswith("http") or v.get("skipped"):
            continue
        plat = "youtube" if cle.startswith("youtube") else "instagram" if cle.startswith("instagram") else "tiktok"
        prof = cle.split("-", 1)[1] if "-" in cle else profil
        apres = None
        for _ in range(6):                          # 300 commentaires au plus par réseau
            q = {"platform": plat, "user": prof, "post_url": url, "limit": 50}
            if apres:
                q["after"] = apres
            try:
                code, d = tiktok._curl([tiktok.API + "/uploadposts/comments?" + urllib.parse.urlencode(q)])
            except Exception:
                break
            if code != 200:
                break
            for c in d.get("comments") or []:
                total += 1
                qui = (plat, str((c.get("user") or {}).get("id") or (c.get("user") or {}).get("username") or c.get("id")))
                ch = _compter_vote(str(c.get("text") or ""), mots)
                if ch and qui not in voix:
                    voix[qui] = ch
            pg = d.get("pagination") or {}
            apres = pg.get("next_cursor") if pg.get("has_next") else None
            if not apres:
                break
    compte = {i: list(voix.values()).count(i) for i in (1, 2, 3)}
    nb = sum(compte.values())
    tete = "<!-- partie %d · %s -->" % (part, nom)
    if nb >= 3 and max(compte.values()) > sorted(compte.values())[-2]:
        g = max(compte, key=compte.get)
        ligne = "Partie %d : le public a choisi le choix %d « %s » (%d vote(s) sur %d)." % (part, g, options[g - 1].get("titre", ""), compte[g], nb)
    elif tete in deja:                              # déjà tiré au sort pour cette partie : on garde le même choix
        ligne = deja.split("\n", 2)[1].strip() if deja.count("\n") >= 1 else deja.strip()
        if not quiet:
            print(ligne)
        return ligne
    elif bible.get("choix_sans_vote") == "histoire":
        ligne = "Partie %d : pas assez de votes (%d) : prends le choix le plus fort pour l'histoire." % (part, nb)
    else:
        g = random.randint(1, len(options))
        ligne = "Partie %d : pas assez de votes (%d), tirage au sort : choix %d « %s »." % (part, nb, g, options[g - 1].get("titre", ""))
    fichier.write_text(tete + "\n" + ligne + "\n", encoding="utf-8")
    if not quiet:
        print(ligne)
    return ligne


def pick_tiktok_sound(ep, bible, profile):
    """Son TikTok de la vidéo : celui écrit dans episode.json (« tiktok_sound »), sinon un son de la
    recherche « tiktok_sound_query » (ou de la bible), sinon un des sons les plus utilisés de la semaine.
    Le choix tourne selon le titre pour ne pas mettre le même son partout."""
    import tiktok, zlib
    if (ep.get("tiktok_sound") or {}).get("id"):
        return ep["tiktok_sound"]
    fav = bible.get("tiktok_sounds") or []
    if fav:
        # Les sons choisis par l'utilisateur, à tour de rôle : on prend celui qui a le moins servi.
        used = {}
        for r in reg_load()["episodes"].values():
            sid = (r.get("posted", {}).get("tiktok") or {}).get("sound")
            if sid:
                used[sid] = used.get(sid, 0) + 1
        return sorted(fav, key=lambda t: (used.get(t["id"], 0), zlib.crc32((ep.get("title") or "").encode("utf-8")) % 97 + fav.index(t) * 0))[0]
    query = ep.get("tiktok_sound_query") or bible.get("tiktok_sound_query")
    try:
        tracks = tiktok.sounds(profile, query) if query else tiktok.sounds(profile)
    except tiktok.TTError as e:
        print("  sons TikTok indisponibles : %s" % e)
        return None
    # pas de bruitages ni de jingles : un vrai morceau d'au moins 45 secondes
    tracks = [t for t in tracks if (t.get("duration") or 0) >= 45][:20]
    if not tracks:
        return None
    return tracks[zlib.crc32((ep.get("title") or "").encode("utf-8")) % len(tracks)]


def cmd_tt_sounds(query=None):
    import tiktok
    load_env()
    for t in tiktok.sounds(os.environ.get("UPLOADPOST_PROFILE"), query or None):
        print("%-20s %4ss  %s — %s  %s" % (t.get("id"), t.get("duration"), t.get("title"), t.get("artist"),
                                          ",".join(t.get("genres") or [])))


def cmd_tt_status(name):
    import tiktok
    load_env()
    reg = reg_load()
    rows = {k: v for k, v in reg["episodes"].get(name, {}).get("posted", {}).items() if k.startswith("tiktok")}
    if not rows:
        die("%s n'a pas été envoyé sur TikTok" % name)
    for k, v in rows.items():
        try:
            print(k, json.dumps(tiktok.status(v["request_id"]), ensure_ascii=False)[:600])
        except tiktok.TTError as e:
            print(k, "→", e)


# ---------- Tournée quotidienne : tout ce qui est prêt part, réparti sur la journée ----------
def journal(line):
    d = ROOT / "journal"
    d.mkdir(exist_ok=True)
    with open(d / (date.today().isoformat() + ".txt"), "a", encoding="utf-8") as fh:
        fh.write(datetime.now().strftime("%H:%M") + "  " + line + "\n")
    print(line)


def daily_queue():
    """Épisodes des chaînes automatiques, prêts et pas encore partis partout. Les plus anciens d'abord."""
    reg = reg_sync()
    rows = []
    for f in EPISODES.glob("*/episode.json"):
        raw = json.loads(f.read_text())
        bible = load_bible(raw.get("series_slug")) or {}
        if not bible.get("auto") or raw.get("hold"):
            continue
        posted = reg["episodes"].get(f.parent.name, {}).get("posted", {})
        if "youtube" in posted and "tiktok" in posted:
            continue
        bible["_serie"] = raw.get("series_slug")
        rows.append((f.stat().st_mtime, f.parent.name, bible))
    return [(n, b) for _, n, b in sorted(rows)]


def planned_times(row):
    """Heures (UTC) auxquelles une vidéo du registre est programmée, YouTube et TikTok.
    YouTube est noté en UTC (« …Z »), TikTok à l'heure de Paris (avec ou sans « +01:00 »)."""
    utc, paris = ZoneInfo("UTC"), ZoneInfo(LOCAL_TZ)
    out = []
    for key, v in row.get("posted", {}).items():
        when = (v or {}).get("scheduled")
        if not when:
            continue
        try:
            t = datetime.strptime(when[:16], "%Y-%m-%dT%H:%M")
        except ValueError:
            continue
        zone = utc if (key.startswith("youtube") or when.endswith("Z")) else paris
        out.append(t.replace(tzinfo=zone).astimezone(utc))
    return out


def yt_slots_du_jour(bible, day):
    """Les créneaux qui partent aussi sur YouTube ce jour-là. Le week-end, sans « youtube_slots_weekend »,
    les 3 premières heures du week-end vont sur YouTube (comme le studio règle la semaine)."""
    if day.weekday() >= 5 and bible.get("slots_weekend"):
        return bible.get("youtube_slots_weekend") or bible["slots_weekend"][:3]
    return bible.get("youtube_slots")


def slots_du_jour(bible, day):
    """Les heures de publication de ce jour-là (12/12/2026) : « slots_weekend » le samedi et le dimanche
    s'il existe dans la bible, sinon « slots » (le public n'est pas connecté aux mêmes heures)."""
    defaut = ["09:00", "12:00", "15:00", "18:00", "21:00"]
    if day.weekday() >= 5 and bible.get("slots_weekend"):
        return bible["slots_weekend"]
    return bible.get("slots") or defaut


def free_slots(bible, now, hours=24):
    """Créneaux libres des prochaines `hours` heures, dans l'ordre. Un créneau est pris dès
    qu'une vidéo du registre y est programmée : la tournée peut tourner à n'importe quelle
    heure, plusieurs fois, sans jamais mettre deux vidéos sur le même créneau."""
    utc = ZoneInfo("UTC")
    taken = set()
    serie = bible.get("_serie")
    for r in reg_load()["episodes"].values():
        if serie and r.get("series") not in (None, serie):
            continue        # une autre chaîne : ses créneaux ne prennent pas les nôtres
        for t in planned_times(r):
            taken.add(t)
    out = []
    for d in range(0, 3):
        day = now + timedelta(days=d)
        for sl in slots_du_jour(bible, day):
            hh, mm = [int(x) for x in sl.split(":")]
            t = day.replace(hour=hh, minute=mm, second=0, microsecond=0)
            if t <= now + timedelta(minutes=20) or t > now + timedelta(hours=hours):
                continue
            if t.astimezone(utc).replace(second=0, microsecond=0) in taken:
                continue
            out.append(t)
    return sorted(out)


def cmd_daily(arg="12", mode=""):
    dry = (mode == "test")
    n = int(arg)
    tz = ZoneInfo(LOCAL_TZ)
    now = datetime.now(tz)
    if not dry:
        try:
            cmd_liens(quiet=True)
        except Exception:
            pass
        try:
            import equipe       # les vues du jour, une fois par jour (gratuit) : le studio les montre tout de suite
            equipe.cmd_vues()
        except Exception:
            pass
    queue = daily_queue()
    if not queue:
        journal("Tournée : rien en attente.")
        return
    sent = 0
    planned_par = {}
    for name, bible in queue:
        planned = planned_par.setdefault(bible.get("_serie"), [])
        if sent >= n:
            break
        # Déjà programmée sur une plateforme : l'autre prend la même heure si elle est encore à venir.
        row = reg_load()["episodes"].get(name, {})
        mine = [t.astimezone(tz) for t in planned_times(row) if t > now + timedelta(minutes=20)]
        if mine:
            when = min(mine)
        else:
            free = [t for t in free_slots(bible, now) if t not in planned]
            if not free:
                journal("%s : tous les créneaux de sa chaîne sont pris pour 24 h, elle partira plus tard." % name)
                continue
            when = free[0]
        label = when.strftime("%d/%m %H:%M")
        yt_slots = yt_slots_du_jour(bible, when)
        if ("tiktok" in row.get("posted", {}) and "youtube" not in row.get("posted", {})
                and yt_slots and when.strftime("%H:%M") not in yt_slots):
            # Déjà sur TikTok et pas un créneau YouTube : rien à fabriquer ni à envoyer.
            if not dry:
                done = dict(row.get("posted", {}))
                done["youtube"] = {"skipped": "créneau TikTok seulement", "date": date.today().isoformat()}
                reg_update(name, None, "posted", posted=done)
            journal("%s : TikTok seulement (pas un créneau YouTube)." % name)
            planned.append(when); sent += 1
            continue
        try:
            ep_dir, ep, cfg = load_episode(name)
            if not (ep_dir / "out" / (name + ".mp4")).exists():
                if not cmd_check(name):
                    journal("%s : bloqué par le contrôle, pas monté." % name)
                    continue
                if dry:
                    journal("[essai] %s : serait monté puis programmé le %s." % (name, label))
                    planned.append(when); sent += 1
                    continue
                cmd_voice(name); cmd_render(name)
            if not cmd_check(name):
                journal("%s : bloqué par le contrôle, pas envoyé." % name)
                continue
            if dry:
                journal("[essai] %s : partirait le %s sur YouTube et TikTok." % (name, label))
                planned.append(when); sent += 1
                continue
        except SystemExit:
            journal("%s : erreur à la fabrication, voir plus haut." % name)
            continue
        posted = reg_load()["episodes"].get(name, {}).get("posted", {})
        yt_slots = yt_slots_du_jour(bible, when)
        if "youtube" not in posted and yt_slots and when.strftime("%H:%M") not in yt_slots:
            # YouTube a son propre rythme (moins de vidéos que TikTok) : celle-ci reste TikTok seulement.
            done = posted
            done["youtube"] = {"skipped": "créneau TikTok seulement", "date": date.today().isoformat()}
            reg_update(name, None, "posted", posted=done)
            journal("%s : TikTok seulement (pas un créneau YouTube)." % name)
        elif "youtube" not in posted and YT_LIMIT_HIT:
            journal("%s : YouTube attendra la prochaine tournée (limite d'envois atteinte)." % name)
        elif "youtube" not in posted:
            try:
                cmd_yt_post(name, "public", None, when.astimezone(ZoneInfo("UTC")).strftime("%Y-%m-%dT%H:%M:%S.000Z"))
                journal("%s : YouTube, %s." % (name, label))
            except SystemExit:
                journal("%s : YouTube a échoué%s." % (name, " (limite d'envois YouTube atteinte)" if YT_LIMIT_HIT else ""))
        if "tiktok" not in posted:
            try:
                cmd_tt_post(name, "public", None, when.strftime("%Y-%m-%dT%H:%M:%S"))
                journal("%s : TikTok, %s." % (name, label))
            except SystemExit:
                journal("%s : TikTok a échoué." % name)
        apres = reg_load()["episodes"].get(name, {}).get("posted", {})
        if not any(k not in row.get("posted", {}) and not (v or {}).get("skipped") for k, v in apres.items()):
            continue        # rien n'est parti : le créneau reste libre pour une autre vidéo
        planned.append(when)
        sent += 1
    left = len(daily_queue())
    journal("Tournée finie : %d vidéo(s) traitée(s), %d encore en attente." % (sent, left))


# ---------- Banque de musiques : composer un morceau avec ElevenLabs Music ----------
def cmd_music(mood, prompt, seconds="100"):
    """python3 engine.py music <ambiance> "<description en anglais>" [secondes]
    Compose un morceau instrumental, le ramène au niveau de la banque (-17 LUFS) et le range
    dans music/<ambiance>/. Une seule demande à la fois (sinon ElevenLabs répond 429)."""
    load_env()
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        die("ELEVENLABS_API_KEY manquante dans .env")
    folder = MUSIC / mood
    folder.mkdir(parents=True, exist_ok=True)
    n = len(list(folder.glob("*.mp3"))) + 1
    raw = folder / ("_brut-%d.mp3" % n)
    out = folder / ("%s-%d.mp3" % (mood, n))
    body = json.dumps({
        "prompt": prompt + " Instrumental only, no vocals, no voice, no sudden drops or breaks, steady "
                           "consistent energy from start to end so it sits under a narrator.",
        "music_length_ms": int(float(seconds) * 1000)}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
                                 data=body, method="POST",
                                 headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            raw.write_bytes(r.read())
    except urllib.error.HTTPError as e:
        die("ElevenLabs Music %s : %s" % (e.code, e.read().decode("utf-8", "replace")[:400]))
    run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
         "loudnorm=I=-17:TP=-1.5:LRA=11,afade=t=in:d=1,areverse,afade=t=in:d=2,areverse",
         "-ar", "44100", "-b:a", "192k", str(out)])
    raw.unlink()
    print("Morceau prêt : %s" % out)


def main():
    if len(sys.argv) == 2 and sys.argv[1] == "daily":
        sys.argv.append("12")
    if len(sys.argv) == 2 and sys.argv[1] in ("liens", "links"):
        sys.argv.append(".")
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(0)
    cmd, name = sys.argv[1], sys.argv[2]
    if cmd == "new":
        cmd_new(name, sys.argv[3])
    elif cmd == "yt-connect":
        cmd_yt_connect(name)
    elif cmd == "tt-post":
        cmd_tt_post(name, *sys.argv[3:6])
    elif cmd == "tt-sounds":
        cmd_tt_sounds(None if name == "." else name)
    elif cmd == "tt-status":
        cmd_tt_status(name)
    elif cmd == "yt-post":
        cmd_yt_post(name, *sys.argv[3:5])
    elif cmd == "music":
        cmd_music(name, *sys.argv[3:5])
    elif cmd == "daily":
        cmd_daily(name, *sys.argv[3:4])
    elif cmd == "check":
        sys.exit(0 if cmd_check(name) else 1)
    elif cmd == "package":
        cmd_package(name)
    elif cmd == "status":
        cmd_status()
    elif cmd in ("liens", "links"):
        cmd_liens()
    elif cmd == "votes":
        cmd_votes(sys.argv[2])
    elif cmd == "posted":
        cmd_posted(name, sys.argv[3], sys.argv[4])
    elif cmd == "prompts":
        cmd_prompts(name)
    elif cmd == "voice":
        cmd_voice(name)
    elif cmd == "render":
        cmd_render(name)
    elif cmd == "stills":
        ep_dir, ep, cfg = load_episode(name)
        timing = json.loads((ep_dir / "build" / "timing.json").read_text())
        render_cartoon(name, ep_dir, ep, cfg, timing, stills=sys.argv[3] if len(sys.argv) > 3 else "plans")
    elif cmd == "fake":
        cmd_fake(name)
    elif cmd == "all":
        cmd_voice(name); cmd_render(name)
    else:
        die("commande inconnue : %s" % cmd)


if __name__ == "__main__":
    main()
