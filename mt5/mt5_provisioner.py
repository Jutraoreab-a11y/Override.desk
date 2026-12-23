#!/usr/bin/env python3
"""FOMO.DESK — provisionneur MT5 (v8.49)

Fait tourner un terminal MetaTrader 5 par compte ajouté dans FOMO.DESK, sans rien toucher dans MetaTrader :
  - toutes les 15 s, lit la liste des comptes actifs (GET /api/v1/trading/provision) ;
  - pour chaque compte sans terminal : copie le modèle MT5, écrit la configuration de démarrage
    (connexion, EA Maître ou Esclave selon le rôle, trading algo + WebRequest autorisés), lance le terminal caché ;
  - rôle, serveur ou mot de passe modifiés : redémarre le terminal ; compte désactivé ou supprimé : l'arrête ;
  - renvoie l'état de chaque terminal à FOMO.DESK (affiché devant le compte).

Fonctionne sous Windows (Windows Server, PC) et sous Linux / macOS avec Wine. Bibliothèque standard Python 3.9+ uniquement.

Variables d'environnement :
  PROVISIONER_TOKEN   jeton du provisionneur (le même que sur Vercel) — obligatoire
  FOMO_API            https://faucondev-fomodesk.157-180-44-243.sslip.io (par défaut)
  MT5_TEMPLATE        dossier d'un MetaTrader 5 installé et à jour (contient terminal64.exe)
                      Wine : un préfixe Wine complet dont drive_c/Program Files/MetaTrader 5 contient MT5
  MT5_INSTANCES       dossier des terminaux créés (par défaut ./mt5-instances)
  WINE                chemin de wine64 (Linux / macOS uniquement)
  MT5_SYMBOL          graphique sur lequel l'EA est posé (EURUSD par défaut)

Les mots de passe restent chiffrés (AES-256-GCM) dans FOMO.DESK ; ils transitent en HTTPS et ne sont écrits sur le disque
que le temps de la première connexion (le fichier de démarrage est ensuite purgé du mot de passe).
"""
import getpass, hashlib, json, os, shutil, signal, subprocess, sys, time, urllib.error, urllib.request
from pathlib import Path

API = os.environ.get("FOMO_API", "https://faucondev-fomodesk.157-180-44-243.sslip.io").rstrip("/")
TOKEN = os.environ.get("PROVISIONER_TOKEN", "")
TEMPLATE = Path(os.environ.get("MT5_TEMPLATE", "mt5-template")).expanduser()
INST = Path(os.environ.get("MT5_INSTANCES", "mt5-instances")).expanduser().resolve()
WINE = os.environ.get("WINE", "")
SYMBOL = os.environ.get("MT5_SYMBOL", "EURUSD")
WIN = os.name == "nt"
POLL = 5        # cycle du pont EA ↔ FOMO.DESK ; la liste des comptes est relue toutes les 15 s
MT5_REL = Path("drive_c/Program Files/MetaTrader 5")      # emplacement de MT5 dans un préfixe Wine

def log(*a):
    print(time.strftime("%H:%M:%S"), *a, flush=True)

def http(method, path, data=None, raw=False, key=None, body=None):
    if body is None and data is not None: body = json.dumps(data).encode()
    req = urllib.request.Request(API + path, method=method, data=body,
                                 headers={"Authorization": "Bearer " + (key or TOKEN), "Content-Type": "application/json", "User-Agent": "fomo-provisioner/8.49"})
    with urllib.request.urlopen(req, timeout=30) as r:
        b = r.read()
        return b if raw else json.loads(b or b"{}")

# ---------- emplacements ----------
def root(login):          # dossier de l'instance (Windows) ou préfixe Wine de l'instance
    return INST / str(login)
def mt5dir(login):        # dossier contenant terminal64.exe
    return root(login) if WIN else root(login) / MT5_REL
def common_shared():      # dossier commun partagé par tous les terminaux (canal Maître → Esclaves)
    d = INST / "_common"; d.mkdir(parents=True, exist_ok=True); return d

def bridge_dir():
    """Dossier d'échange EA ↔ provisionneur (dossier commun MetaTrader, sous-dossier Files/fomo_bridge)."""
    base = Path(os.environ.get("APPDATA", "")) / "MetaQuotes/Terminal/Common" if WIN else common_shared()
    d = base / "Files/fomo_bridge"; d.mkdir(parents=True, exist_ok=True)
    (d / "host.txt").write_text("FOMO.DESK provisioner " + API)
    return d

def bridge(accounts, cfg=True):
    """Remplace WebRequest pour les terminaux hébergés : réglages du copieur → fichier, envois des EA → FOMO.DESK."""
    d = bridge_dir(); keys = {str(a["login"]): a["ea_key"] for a in accounts.values()}
    for login, k in (keys.items() if cfg else []):
        try:
            cfg = http("GET", "/api/v1/trading/copy-config?login=" + login, raw=True, key=k)
            (d / f"cfg_{login}.tmp").write_bytes(cfg); os.replace(d / f"cfg_{login}.tmp", d / f"cfg_{login}.json")
        except Exception as e:
            log(f"{login} : réglages du copieur indisponibles ({e})")
    for f in sorted(d.glob("out_*.req")):
        login = f.name.split("_")[1]; k = keys.get(login)
        try:
            method, path, payload = f.read_text(encoding="utf-8", errors="replace").split("\n", 2)
            if k and path.startswith("/api/v1/"):
                http(method, path, raw=True, key=k, body=payload.encode("utf-8") if method != "GET" else None)
            f.unlink()
        except urllib.error.HTTPError as e:
            log(f"{login} : envoi refusé {e.code} ({f.name})"); f.unlink()
        except Exception as e:
            if time.time() - f.stat().st_mtime > 3600: f.unlink()
            else: log(f"{login} : envoi reporté ({e})")

def clone(src, dst):
    """Copie le modèle ; copie instantanée (clonefile / reflink) quand le système le permet."""
    if sys.platform == "darwin":
        if subprocess.call(["cp", "-cR", str(src), str(dst)]) == 0: return
    elif not WIN:
        if subprocess.call(["cp", "-a", "--reflink=auto", str(src), str(dst)]) == 0: return
    shutil.copytree(src, dst, symlinks=True)

def prepare(a):
    login = str(a["login"]); r = root(login)
    if not r.exists():
        log(f"{login} : création de l'instance"); r.parent.mkdir(parents=True, exist_ok=True); clone(TEMPLATE, r)
        for junk in ("logs", "MQL5/Logs", "config/accounts.dat"):
            p = mt5dir(login) / junk
            if p.is_dir(): shutil.rmtree(p, ignore_errors=True)
            elif p.exists(): p.unlink()
    m = mt5dir(login)
    tm = TEMPLATE if WIN else TEMPLATE / MT5_REL
    try:   # liste des serveurs de courtiers : toujours celle du modèle (un courtier ajouté au modèle sert à tous les comptes)
        sd = tm / "config/servers.dat"
        if sd.exists(): (m / "config").mkdir(parents=True, exist_ok=True); shutil.copy2(sd, m / "config/servers.dat")
    except Exception as e: log(f"{login} : servers.dat non copié ({e})")
    if not WIN:   # dossier commun MetaTrader du préfixe → dossier partagé
        c = r / "drive_c/users" / getpass.getuser() / "AppData/Roaming/MetaQuotes/Terminal/Common"
        if not c.is_symlink():
            c.parent.mkdir(parents=True, exist_ok=True)
            if c.exists(): shutil.rmtree(c, ignore_errors=True)
            c.symlink_to(common_shared(), target_is_directory=True)
    # EA compilés (servis par FOMO.DESK, mis à jour à chaque (re)démarrage)
    ed = m / "MQL5/Experts/FOMO"; ed.mkdir(parents=True, exist_ok=True)
    for n in ("Master", "Slave"):
        try: (ed / f"OverrideCopier_{n}.ex5").write_bytes(http("GET", f"/mt5/OverrideCopier_{n}.ex5", raw=True))
        except Exception as e: log(f"{login} : téléchargement de l'EA {n} impossible ({e})")
    # paramètres de l'EA (clé propre au compte, canal propre à l'utilisateur)
    pd = m / "MQL5/Presets"; pd.mkdir(parents=True, exist_ok=True)
    (pd / f"fomo_{login}.set").write_text(f"API_URL={API}\r\nFOMO_KEY={a['ea_key']}\r\nCHANNEL={a['channel']}\r\nSYNC_SECONDS=60\r\n", encoding="utf-16")
    ea = "OverrideCopier_Slave" if a.get("role") == "slave" else "OverrideCopier_Master"
    experts = f"[Experts]\r\nAllowLiveTrading=1\r\nAllowDllImport=0\r\nEnabled=1\r\nAccount=0\r\nProfile=0\r\nWebRequest=1\r\nWebRequestUrl={API}\r\n"
    ini = (f"[Common]\r\nLogin={login}\r\nPassword={a['password']}\r\nServer={a['server']}\r\nKeepPrivate=1\r\nNewsEnable=0\r\nCertInstall=0\r\n"
           f"{experts}[StartUp]\r\nExpert=FOMO\\{ea}\r\nExpertParameters=fomo_{login}.set\r\nSymbol={SYMBOL}\r\nPeriod=H1\r\n")
    (m / f"fomo_{login}.ini").write_text(ini, encoding="utf-16")
    # WebRequest également inscrit dans la configuration permanente du terminal
    cf = m / "config/common.ini"; cf.parent.mkdir(parents=True, exist_ok=True)
    try: t = cf.read_text(encoding="utf-16")
    except Exception: t = ""
    import re
    t = re.sub(r"\[Experts\][^\[]*", "", t).rstrip("\r\n")
    cf.write_text((t + "\r\n" if t else "") + experts, encoding="utf-16")
    return m, ea

def purge_password(login):
    p = mt5dir(login) / f"fomo_{login}.ini"
    try:
        t = p.read_text(encoding="utf-16")
        if "Password=" in t:
            p.write_text("\r\n".join(l for l in t.split("\r\n") if not l.startswith("Password=")), encoding="utf-16")
    except Exception: pass

# ---------- processus ----------
def pids(login):
    """Terminaux en cours pour ce compte (y compris un terminal relancé par la mise à jour MetaTrader)."""
    tag = f"fomo_{login}.ini"
    try:
        if WIN:
            out = subprocess.run(["powershell", "-NoProfile", "-Command",
                f"Get-CimInstance Win32_Process -Filter \"Name='terminal64.exe'\" | Where-Object {{ $_.CommandLine -like '*{tag}*' }} | ForEach-Object {{ $_.ProcessId }}"],
                capture_output=True, text=True, timeout=20).stdout
        else:
            out = subprocess.run(["pgrep", "-f", tag], capture_output=True, text=True, timeout=10).stdout
        return [int(x) for x in out.split() if x.strip().isdigit()]
    except Exception:
        return []

def start(a):
    login = str(a["login"]); m, ea = prepare(a)
    if WIN:
        cmd = [str(m / "terminal64.exe"), "/portable", f"/config:fomo_{login}.ini"]
        subprocess.Popen(cmd, cwd=m, creationflags=0x00000008 | 0x00000200)   # DETACHED_PROCESS | NEW_PROCESS_GROUP
    else:
        env = dict(os.environ, WINEPREFIX=str(root(login)), WINEDEBUG="-all")
        subprocess.Popen([WINE, "terminal64.exe", "/portable", f"/config:fomo_{login}.ini"], cwd=m, env=env,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    log(f"{login} : terminal lancé ({ea}, {a['server']})")

def stop(login):
    for p in pids(login):
        try:
            if WIN: subprocess.run(["taskkill", "/PID", str(p), "/T"], capture_output=True)
            else: os.kill(p, signal.SIGTERM)
        except Exception: pass
    log(f"{login} : terminal arrêté")

def journal(login):
    """Dernier événement utile du journal du terminal (connexion, mot de passe refusé…)."""
    d = mt5dir(login) / "logs"
    try:
        f = max(d.glob("2*.log"), key=lambda p: p.stat().st_mtime)
        lines = f.read_bytes().decode("utf-16", "ignore").splitlines()
    except Exception:
        return ""
    for l in reversed(lines[-400:]):
        low = l.lower()
        if "authorization" in low and "failed" in low: return "connexion refusée : numéro, serveur ou mot de passe incorrect"
        if "trading has been disabled" in low or "investor" in low: return "mot de passe investisseur : copie impossible sur un compte Esclave"
        if "authorized on" in low: return "connecté au serveur"
    return ""

# ---------- boucle ----------
def fp(a):
    return hashlib.sha256(json.dumps([a["login"], a["server"], a["password"], a.get("role"), a["channel"], a["ea_key"]]).encode()).hexdigest()

def main():
    if len(TOKEN) < 24: sys.exit("PROVISIONER_TOKEN manquant")
    if not (TEMPLATE / ("terminal64.exe" if WIN else MT5_REL / "terminal64.exe")).exists():
        sys.exit(f"MT5_TEMPLATE invalide : terminal64.exe introuvable dans {TEMPLATE}")
    if not WIN and not (WINE and Path(WINE).exists()): sys.exit("WINE : indiquez le chemin de wine64")
    INST.mkdir(parents=True, exist_ok=True)
    statef = INST / "_state.json"
    state = json.loads(statef.read_text()) if statef.exists() else {}    # login -> {fp, id, started}
    log(f"Provisionneur FOMO.DESK prêt — {API} — instances : {INST}")
    accounts, last = {}, 0.0
    while True:
        reports = []
        try:
            if time.time() - last >= 15:
                last = time.time()
                accounts = {str(a["login"]): a for a in http("GET", "/api/v1/trading/provision").get("accounts", [])}
                for login in list(state):                      # comptes retirés ou désactivés
                    if login not in accounts:
                        stop(login); state.pop(login, None)
                for login, a in accounts.items():
                    s = state.get(login); running = bool(pids(login)); f = fp(a)
                    if s and s["fp"] != f:
                        log(f"{login} : réglages modifiés, redémarrage"); stop(login); time.sleep(3); running = False; s = None
                    if not running:
                        if s and time.time() - s["started"] < 90:      # mise à jour MetaTrader en cours : on laisse le temps de relancer
                            reports.append({"id": a["id"], "state": "démarrage"}); continue
                        start(a); state[login] = {"fp": f, "id": a["id"], "started": time.time()}
                        reports.append({"id": a["id"], "state": "démarrage"}); continue
                    if not s: s = state[login] = {"fp": f, "id": a["id"], "started": time.time()}
                    if time.time() - s["started"] > 120: purge_password(login)
                    j = journal(login)
                    if not j and time.time() - s["started"] > 150:
                        j = "serveur du courtier introuvable : ajoutez ce courtier au modèle MT5 (servers.dat) puis redémarrez"
                    reports.append({"id": a["id"], "state": "erreur" if "refusée" in j or "impossible" in j or "introuvable" in j else "en ligne", "msg": j})
                bridge(accounts, cfg=True)
                statef.write_text(json.dumps(state))
                if reports: http("POST", "/api/v1/trading/provision", {"reports": reports})
            else:
                bridge(accounts, cfg=False)
        except Exception as e:
            log("cycle en erreur :", e)
        time.sleep(POLL)

if __name__ == "__main__":
    main()
