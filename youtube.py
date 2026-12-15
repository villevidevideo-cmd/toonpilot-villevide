"""
Envoi direct sur YouTube par l'API officielle (sans navigateur).

Fichiers, tous dans accounts/ (ne jamais les partager : ce sont des clés) :
  google_client.json      identifiants du projet Google Cloud (téléchargés une seule fois)
  youtube-<nom>.json      autorisation d'une chaîne (créée par « yt-connect <nom> »)

Une chaîne = un nom court (« main », « chaine2 »…). Le même projet Google sert à toutes.
"""
import http.server
import json
import os
import secrets
import subprocess
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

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

ROOT = Path(__file__).resolve().parent
ACCOUNTS = ROOT / "accounts"
CLIENT_FILE = ACCOUNTS / "google_client.json"
SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"
PORT = 8765
REDIRECT = "http://127.0.0.1:%d/" % PORT


class YTError(Exception):
    pass


def _client():
    # Dans le cloud, pas de dossier accounts/ : les identifiants viennent de l'environnement.
    if os.environ.get("YT_CLIENT_ID") and os.environ.get("YT_CLIENT_SECRET"):
        return os.environ["YT_CLIENT_ID"], os.environ["YT_CLIENT_SECRET"]
    if not CLIENT_FILE.exists():
        raise YTError("il manque %s (identifiants du projet Google Cloud)" % CLIENT_FILE)
    data = json.loads(CLIENT_FILE.read_text())
    c = data.get("installed") or data.get("web") or data
    return c["client_id"], c["client_secret"]


def _http(url, data=None, headers=None, method=None):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")
        if "uploadLimitExceeded" in body:
            raise YTError("LIMITE YOUTUBE : la chaîne a atteint son nombre maximum d'envois sur 24 heures "
                          "(limite fixée par YouTube, plus haute une fois la chaîne validée par téléphone)")
        raise YTError("Google a répondu %s : %s" % (e.code, body[:600]))


def _account_file(label):
    return ACCOUNTS / ("youtube-%s.json" % label)


def access_token(label):
    f = _account_file(label)
    env = os.environ.get("YT_REFRESH_TOKEN_" + label.upper().replace("-", "_"))
    if env and not f.exists():
        acc = {"refresh_token": env, "channel_title": os.environ.get("YT_CHANNEL_TITLE", label)}
        cid, csec = _client()
        body = urllib.parse.urlencode({
            "client_id": cid, "client_secret": csec,
            "refresh_token": env, "grant_type": "refresh_token"}).encode()
        _, _, raw = _http("https://oauth2.googleapis.com/token", body,
                          {"Content-Type": "application/x-www-form-urlencoded"})
        return json.loads(raw)["access_token"], acc
    if not f.exists():
        raise YTError("chaîne « %s » non autorisée : lance  python3 engine.py yt-connect %s" % (label, label))
    acc = json.loads(f.read_text())
    cid, csec = _client()
    body = urllib.parse.urlencode({
        "client_id": cid, "client_secret": csec,
        "refresh_token": acc["refresh_token"], "grant_type": "refresh_token"}).encode()
    _, _, raw = _http("https://oauth2.googleapis.com/token", body,
                      {"Content-Type": "application/x-www-form-urlencoded"})
    return json.loads(raw)["access_token"], acc


def connect(label):
    """Ouvre la page d'autorisation Google, attend le retour, enregistre la chaîne."""
    cid, csec = _client()
    ACCOUNTS.mkdir(exist_ok=True)
    state = secrets.token_urlsafe(16)
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode({
        "client_id": cid, "redirect_uri": REDIRECT, "response_type": "code",
        "scope": SCOPES, "access_type": "offline", "prompt": "consent", "state": state})
    got = {}

    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            if "code" in q or "error" in q:
                got.update({k: v[0] for k, v in q.items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write("<h2>C'est bon, tu peux fermer cet onglet.</h2>".encode())

        def log_message(self, *a):
            pass

    srv = http.server.HTTPServer(("127.0.0.1", PORT), H)
    srv.timeout = 600
    print("Ouvre ce lien dans le navigateur connecté à la chaîne, puis accepte :\n\n%s\n" % url)
    import webbrowser
    webbrowser.open(url)
    while not got:
        srv.handle_request()
    srv.server_close()
    if got.get("error"):
        raise YTError("autorisation refusée : %s" % got["error"])
    if got.get("state") != state:
        raise YTError("retour d'autorisation inattendu, recommence")
    body = urllib.parse.urlencode({
        "client_id": cid, "client_secret": csec, "code": got["code"],
        "redirect_uri": REDIRECT, "grant_type": "authorization_code"}).encode()
    _, _, raw = _http("https://oauth2.googleapis.com/token", body,
                      {"Content-Type": "application/x-www-form-urlencoded"})
    tok = json.loads(raw)
    if "refresh_token" not in tok:
        raise YTError("Google n'a pas donné d'autorisation durable, recommence")
    _, _, raw = _http("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
                      headers={"Authorization": "Bearer " + tok["access_token"]})
    items = json.loads(raw).get("items", [])
    if not items:
        raise YTError("ce compte Google n'a pas de chaîne YouTube")
    ch = items[0]
    f = _account_file(label)
    f.write_text(json.dumps({"refresh_token": tok["refresh_token"], "channel_id": ch["id"],
                             "channel_title": ch["snippet"]["title"]}, indent=1, ensure_ascii=False))
    os.chmod(f, 0o600)
    return ch["snippet"]["title"], ch["id"]


def upload(label, video, title, description, tags=None, privacy="private", language="fr",
           publish_at=None):
    """Envoi en un seul passage. Retourne (id de la vidéo, nom de la chaîne)."""
    if privacy not in ("private", "unlisted", "public"):
        raise YTError("visibilité : private, unlisted ou public")
    token, acc = access_token(label)
    status = {"privacyStatus": privacy, "selfDeclaredMadeForKids": False}
    if publish_at:
        # Programmation : YouTube garde la vidéo privée et la rend publique à l'heure dite (UTC).
        status.update({"privacyStatus": "private", "publishAt": publish_at})
    meta = json.dumps({
        "snippet": {"title": title[:100], "description": description[:4900],
                    "tags": tags or [], "categoryId": "24",
                    "defaultLanguage": language, "defaultAudioLanguage": language},
        "status": status,
    }).encode()
    size = os.path.getsize(video)
    _, headers, _ = _http(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        meta, {"Authorization": "Bearer " + token, "Content-Type": "application/json; charset=UTF-8",
               "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": str(size)}, "POST")
    loc = headers.get("Location") or headers.get("location")
    if not loc:
        raise YTError("Google n'a pas ouvert de session d'envoi")
    with open(video, "rb") as fh:
        data = fh.read()
    _, _, raw = _http(loc, data, {"Authorization": "Bearer " + token, "Content-Type": "video/mp4",
                                  "Content-Length": str(size)}, "PUT")
    res = json.loads(raw)
    return res["id"], acc.get("channel_title", label), res.get("status", {}).get("privacyStatus")
