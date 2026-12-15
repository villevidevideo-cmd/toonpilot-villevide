"""
Envoi sur TikTok par le service Upload-Post (API officielle de TikTok, sans navigateur).

Réglages dans le fichier .env du dossier (ne jamais partager) :
  UPLOADPOST_API_KEY=...        clé créée dans le tableau de bord Upload-Post
  UPLOADPOST_PROFILE=...        nom du profil Upload-Post auquel le compte TikTok est relié

Plusieurs comptes TikTok = plusieurs profils Upload-Post : on passe le nom du profil à l'envoi.
"""
import json
import os
import subprocess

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

API = "https://api.upload-post.com/api"
PRIVACY = {"private": "SELF_ONLY", "public": "PUBLIC_TO_EVERYONE",
           "friends": "MUTUAL_FOLLOW_FRIENDS", "followers": "FOLLOWER_OF_CREATOR"}


class TTError(Exception):
    pass


def _key():
    key = os.environ.get("UPLOADPOST_API_KEY")
    if not key:
        raise TTError("UPLOADPOST_API_KEY manquante dans .env")
    return key


def _curl(args):
    # La clé passe par l'entrée standard (--config -), jamais sur la ligne de commande visible des autres programmes.
    p = subprocess.run(["curl", "-sS", "--max-time", "600", "-w", "\n%{http_code}", "--config", "-"] + args,
                       input='header = "Authorization: Apikey %s"\n' % _key(),
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
    if p.returncode != 0:
        raise TTError("connexion à Upload-Post impossible : %s" % p.stderr.strip()[:300])
    body, _, code = p.stdout.rpartition("\n")
    try:
        data = json.loads(body) if body.strip() else {}
    except ValueError:
        data = {"raw": body[:400]}
    return int(code), data


def upload(profile, video, caption, privacy="private", when=None, timezone="Europe/Paris",
           ai_label=False, idempotency=None, music_id=None, music_volume=18, voice_volume=100):
    """Envoie une vidéo sur le compte TikTok du profil. `when` = date ISO pour programmer."""
    if privacy not in PRIVACY:
        raise TTError("visibilité : private, public, friends ou followers")
    args = ["-X", "POST", API + "/upload",
            "-F", "video=@" + str(video),
            "--form-string", "user=" + profile,
            "--form-string", "platform[]=tiktok",
            "--form-string", "title=" + caption,
            "--form-string", "privacy_level=" + PRIVACY[privacy],
            "--form-string", "post_mode=DIRECT_POST",
            # Si TikTok plafonne le compte ce jour-là, on veut une erreur claire,
            # pas une vidéo envoyée discrètement dans la boîte de réception.
            "--form-string", "disable_inbox_fallback=true",
            "--form-string", "is_aigc=" + ("true" if ai_label else "false")]
    if music_id:
        # Son de la bibliothèque commerciale de TikTok (libre de droits sur TikTok), posé par TikTok
        # lui-même sous la voix : la vidéo envoyée ne contient alors que la voix.
        args += ["--form-string", "tiktok_music_id=%s" % music_id,
                 "--form-string", "tiktok_music_volume=%d" % music_volume,
                 "--form-string", "tiktok_original_sound_volume=%d" % voice_volume]
    if when:
        args += ["--form-string", "scheduled_date=" + when, "--form-string", "timezone=" + timezone]
    if idempotency:
        args += ["-H", "Idempotency-Key: " + idempotency, "--form-string", "request_id=" + idempotency]
    code, data = _curl(args)
    if code == 403:
        raise TTError("refusé par Upload-Post (403) : TikTok n'est pas inclus dans le forfait actuel. %s"
                      % json.dumps(data, ensure_ascii=False)[:300])
    if code == 404:
        raise TTError("profil « %s » inconnu chez Upload-Post" % profile)
    if code not in (200, 202) or not data.get("success", False):
        raise TTError("Upload-Post a répondu %s : %s" % (code, json.dumps(data, ensure_ascii=False)[:500]))
    res = (data.get("results") or {}).get("tiktok") or {}
    if res and not res.get("success", True) and not res.get("skipped"):
        raise TTError("TikTok a refusé la vidéo : %s" % json.dumps(res, ensure_ascii=False)[:400])
    if res.get("skipped"):
        raise TTError("aucun compte TikTok relié au profil « %s »" % profile)
    return {"url": res.get("url"), "request_id": data.get("request_id") or idempotency,
            "job_id": data.get("job_id"), "scheduled": data.get("scheduled_date"),
            "warnings": res.get("warnings") or data.get("warnings")}


def upload_instagram(profile, video, caption, when=None, timezone="Europe/Paris", idempotency=None):
    """Envoie la même vidéo en Reel sur le compte Instagram relié au profil Upload-Post (22/11/2026).
    Lève TTError("aucun compte Instagram…") si aucun compte Instagram n'est relié."""
    args = ["-X", "POST", API + "/upload",
            "-F", "video=@" + str(video),
            "--form-string", "user=" + profile,
            "--form-string", "platform[]=instagram",
            "--form-string", "title=" + caption,
            "--form-string", "media_type=REELS",
            "--form-string", "share_to_feed=true"]
    if when:
        args += ["--form-string", "scheduled_date=" + when, "--form-string", "timezone=" + timezone]
    if idempotency:
        args += ["-H", "Idempotency-Key: " + idempotency, "--form-string", "request_id=" + idempotency]
    code, data = _curl(args)
    if code not in (200, 202) or not data.get("success", False):
        raise TTError("Upload-Post (Instagram) a répondu %s : %s" % (code, json.dumps(data, ensure_ascii=False)[:400]))
    res = (data.get("results") or {}).get("instagram") or {}
    if res.get("skipped"):
        raise TTError("aucun compte Instagram relié au profil « %s »" % profile)
    if res and not res.get("success", True):
        raise TTError("Instagram a refusé la vidéo : %s" % json.dumps(res, ensure_ascii=False)[:400])
    return {"url": res.get("url"), "request_id": data.get("request_id") or idempotency,
            "job_id": data.get("job_id"), "scheduled": data.get("scheduled_date")}


def upload_youtube(profile, video, title, description, tags, privacy="private", when=None,
                   timezone="UTC", idempotency=None):
    """Envoie la vidéo en YouTube Short sur la chaîne reliée au profil Upload-Post (24/11/2026).
    Plus besoin de projet Google : Upload-Post gère l'autorisation YouTube."""
    if privacy not in ("private", "public", "unlisted"):
        raise TTError("visibilité YouTube : private, public ou unlisted")
    args = ["-X", "POST", API + "/upload",
            "-F", "video=@" + str(video),
            "--form-string", "user=" + profile,
            "--form-string", "platform[]=youtube",
            "--form-string", "title=" + title[:100],
            "--form-string", "description=" + description[:4900],
            "--form-string", "privacyStatus=" + privacy,
            "--form-string", "categoryId=1",
            "--form-string", "selfDeclaredMadeForKids=false"]
    for t in tags[:15]:
        args += ["--form-string", "tags[]=" + t]
    if when:
        args += ["--form-string", "scheduled_date=" + when, "--form-string", "timezone=" + timezone]
    if idempotency:
        args += ["-H", "Idempotency-Key: " + idempotency, "--form-string", "request_id=" + idempotency]
    code, data = _curl(args)
    if code == 404:
        raise TTError("profil « %s » inconnu chez Upload-Post" % profile)
    if code not in (200, 202) or not data.get("success", False):
        raise TTError("Upload-Post (YouTube) a répondu %s : %s" % (code, json.dumps(data, ensure_ascii=False)[:400]))
    res = (data.get("results") or {}).get("youtube") or {}
    if res.get("skipped"):
        raise TTError("aucune chaîne YouTube reliée au profil « %s »" % profile)
    if res and not res.get("success", True):
        raise TTError("YouTube a refusé la vidéo : %s" % json.dumps(res, ensure_ascii=False)[:400])
    vid = res.get("video_id") or res.get("platform_post_id")
    url = res.get("url") if str(res.get("url") or "").startswith("http") else None   # en privé, Upload-Post renvoie une phrase
    return {"url": url or ("https://www.youtube.com/shorts/" + vid if vid else None),
            "request_id": data.get("request_id") or idempotency, "job_id": data.get("job_id"),
            "scheduled": data.get("scheduled_date")}


def instagram_relie(profile):
    """Vrai si un compte Instagram est relié au profil Upload-Post (12/12/2026). Une vidéo programmée
    n'est vérifiée qu'à l'heure de publication : sans ce contrôle, un Reel partait dans le vide.
    En cas de doute (Upload-Post injoignable), rend Vrai pour ne rien bloquer."""
    try:
        code, data = _curl([API + "/uploadposts/users"])
        if code != 200:
            return True
        for p in data.get("profiles") or []:
            if p.get("username") == profile:
                return bool((p.get("social_accounts") or {}).get("instagram"))
    except Exception:
        return True
    return True


def status(request_id):
    code, data = _curl([API + "/uploadposts/status?request_id=" + request_id])
    if code != 200:
        raise TTError("Upload-Post a répondu %s : %s" % (code, json.dumps(data, ensure_ascii=False)[:400]))
    return data


def sounds(profile, query=None, country="FR", limit=50):
    """Sons de la bibliothèque commerciale de TikTok : recherche par mot (« phonk », « lofi »…)
    ou, sans mot, les plus utilisés de la semaine dans le pays."""
    import urllib.parse
    if query:
        url = API + "/uploadposts/tiktok/music/search?profile=%s&query=%s&country_code=%s&limit=%d" % (
            urllib.parse.quote(profile), urllib.parse.quote(query), country, limit)
    else:
        url = API + "/uploadposts/tiktok/music/trending?profile=%s&country_code=%s&date_range=7DAY" % (
            urllib.parse.quote(profile), country)
    code, data = _curl([url])
    if code != 200:
        raise TTError("Upload-Post a répondu %s : %s" % (code, json.dumps(data, ensure_ascii=False)[:300]))
    return data.get("tracks") or []
