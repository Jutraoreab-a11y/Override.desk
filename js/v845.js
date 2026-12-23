/* ============ v8.45 : MetaTrader 5 multi-comptes, un seul script Python ============
   Suivi & placements › « Mes comptes MT5 » : ajouter, activer / désactiver, supprimer des comptes (numéro, serveur, mot de passe investisseur
   en lecture seule, chiffré sur le serveur, jamais réaffiché) et télécharger le collecteur Python déjà configuré (adresse + clé FOMO.DESK).
   Le script tourne sur un PC ou un VPS Windows avec MetaTrader 5 : toutes les 60 s il lit la liste des comptes, se connecte à chacun
   (bibliothèque officielle MetaTrader5), lit solde, positions et historique, et les envoie à FOMO.DESK. */
const MT45={list:null,busy:false,err:'',open:false};
async function mt45Load(){if(!setSess()){MT45.list=null;return;}MT45.busy=true;try{const r=await liveApi('/api/v1/mt5');MT45.list=r.accounts||[];MT45.err='';}catch(e){MT45.err=e.message||String(e);}finally{MT45.busy=false;if(ui.tab==='pf')renderPF();}}
const mt45Ago=d=>{if(!d)return'jamais';const m=Math.round((Date.now()-new Date(d))/60000);return m<1?'à l\'instant':m<60?'il y a '+m+' min':m<1440?'il y a '+Math.round(m/60)+' h':new Date(d).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});};
function mt45HTML(){const L=MT45.list,key=typeof setKeyGet==='function'?setKeyGet():'';
  const rows=(L||[]).map(a=>{const live=a.last_sync_at&&Date.now()-new Date(a.last_sync_at)<5*60e3;
    return`<tr><td><b>${esc(a.label||a.login)}</b><div class="meta">${esc(a.login||'')} · ${esc(a.server||'')}</div></td>
      <td class="n">${a.balance!=null?nf(+a.balance,2)+' '+esc(a.currency||''):'—'}</td><td class="n">${a.equity!=null?nf(+a.equity,2)+' '+esc(a.currency||''):'—'}</td>
      <td>${!a.active?'<span class="tag">désactivé</span>':a.last_error?`<span class="tag ko" title="${esc(a.last_error)}">erreur</span>`:live?'<span class="tag ok">synchronisé</span>':a.last_sync_at?'<span class="tag am">en attente</span>':'<span class="tag am">jamais synchronisé</span>'}<div class="meta">${mt45Ago(a.last_sync_at)}</div>${a.host?`<div class="meta" title="Terminal hébergé par FOMO.DESK">☁ ${esc(a.host)}</div>`:''}</td>
      <td class="noprint"><span class="row" style="gap:6px"><button class="btn sm" data-act="mt45tog" data-id="${a.id}" data-on="${a.active?1:0}">${a.active?'Désactiver':'Activer'}</button><button class="btn sm" data-act="mt45del" data-id="${a.id}">Supprimer</button></span></td></tr>`;}).join('');
  return`<div class="card s12" id="mt45"><h2><span>Mes comptes MT5 <span class="meta">collecteur multi-comptes · ${L?L.length:0} compte${L&&L.length>1?'s':''}</span></span>
      <span class="row noprint" style="gap:6px"><button class="btn sm pri" data-act="mt45dl">⬇ Télécharger le collecteur (.py)</button><button class="btn sm" data-act="mt45help">${MT45.open?'Masquer le guide':'Guide d\'installation'}</button></span></h2>
    ${!setSess()?'<p class="note">Connectez-vous pour gérer vos comptes MT5.</p>':MT45.err?`<p class="note" style="color:var(--down)">${esc(cp46Err(MT45.err))}</p>`:''}
    ${L&&L.length?`<div class="tw"><table class="tbl"><thead><tr><th>Compte</th><th class="n">Solde</th><th class="n">Fonds propres</th><th>État</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`:setSess()?'<p class="note">Aucun compte : ajoutez le premier ci-dessous.</p>':''}
    ${setSess()?`<form class="fields noprint" id="mt45f" onsubmit="return false" style="margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">
      <label class="fld"><span class="lb">Nom</span><input class="f" name="label" maxlength="60" placeholder="ex. IC Markets swing"></label>
      <label class="fld"><span class="lb">Numéro de compte</span><input class="f" name="login" inputmode="numeric" maxlength="15" placeholder="ex. 51234567"></label>
      <label class="fld"><span class="lb">Serveur du courtier</span><input class="f" name="server" maxlength="80" placeholder="ex. ICMarketsSC-Live07"></label>
      <label class="fld"><span class="lb">Rôle</span><select class="f" name="role"><option value="master">Maître (copié)</option><option value="slave">Esclave (copie le maître)</option><option value="monitor" selected>Suivi seul</option></select></label>
      <label class="fld"><span class="lb">Mot de passe MT5</span><input class="f" name="password" type="password" maxlength="64" autocomplete="new-password" placeholder="investisseur ou principal"></label>
      <div class="fld" style="align-self:end"><button class="btn pri" data-act="mt45add"${MT45.busy?' disabled':''}>Ajouter le compte</button></div></form>
      <p class="note"><b>Hébergé par FOMO.DESK</b> : dès l'ajout, un terminal MetaTrader 5 est ouvert pour ce compte sur le serveur de copie (moins d'une minute), sans rien installer de votre côté. <b>Maître</b> ou <b>Suivi seul</b> : le <b>mot de passe investisseur</b> (lecture seule) suffit et c'est le plus sûr. <b>Esclave</b> : il faut le <b>mot de passe principal</b>, sinon aucun ordre ne peut être copié. Le mot de passe est chiffré (AES-256) et n'est plus jamais affiché.</p>`:''}
    ${MT45.open?`<div class="msg" style="margin-top:10px"><b style="color:var(--hi)">Installer le collecteur une seule fois</b><ol class="note" style="margin:6px 0 0 18px;padding:0;line-height:1.6">
      <li>Sur un PC Windows ou un VPS Windows (Oracle Cloud Always Free, ou tout VPS Windows), installez <b>MetaTrader 5</b> (celui de votre courtier ou la version MetaQuotes) et <b>Python 3.10+</b> (python.org, cocher « Add to PATH »).</li>
      <li>Ouvrez une invite de commandes et tapez : <code>pip install MetaTrader5 requests</code></li>
      <li>Téléchargez le collecteur avec le bouton ci-dessus : il contient déjà l'adresse de FOMO.DESK et ${key?'votre clé':'<b>votre clé FOMO.DESK (créez-en une dans Paramètres › Connecteur Claude, puis retéléchargez)</b>'}.</li>
      <li>Lancez-le : <code>python fomo_mt5_collector.py</code> (laissez la fenêtre ouverte, ou ajoutez-le au Planificateur de tâches Windows « au démarrage »).</li>
      <li>Ajoutez vos comptes ci-dessus : chacun passe « synchronisé » en moins d'une minute. MetaTrader 5 peut rester fermé : le script l'ouvre et se connecte tout seul à chaque compte.</li></ol>
      <p class="note">La bibliothèque officielle MetaTrader5 ne fonctionne que sous Windows. Sur Mac, utilisez un VPS Windows (ou une machine virtuelle). Aucune donnée ne passe par un service tiers : le script parle directement à MetaTrader et à FOMO.DESK.</p></div>`:''}</div>`;}
function mt45Py(){const key=(typeof setKeyGet==='function'&&setKeyGet())||'COLLEZ_ICI_VOTRE_CLE_fdk_',api=location.origin;
  return `# FOMO.DESK — collecteur MetaTrader 5 multi-comptes (v8.45)
# Installation : pip install MetaTrader5 requests   (Windows, Python 3.10+)
# Lancement    : python fomo_mt5_collector.py
# Toutes les 60 s : lit la liste de vos comptes dans FOMO.DESK, se connecte à chacun (mot de passe investisseur, lecture seule),
# envoie solde, fonds propres, marge, positions ouvertes et historique des 30 derniers jours. Aucun ordre n'est jamais passé.
import time, datetime, sys
import requests
import MetaTrader5 as mt5

API = "${api}"
KEY = "${key}"                       # clé FOMO.DESK (Paramètres > Connecteur Claude) : ne la partagez pas
TERMINAL = None                      # chemin de terminal64.exe si MetaTrader 5 n'est pas trouvé automatiquement, ex. r"C:\\Program Files\\MetaTrader 5\\terminal64.exe"
INTERVAL = 60                        # secondes entre deux cycles
HISTORY_DAYS = 30
H = {"Authorization": "Bearer " + KEY, "Content-Type": "application/json"}

def log(*a): print(datetime.datetime.now().strftime("%H:%M:%S"), *a, flush=True)
def iso(ts): return datetime.datetime.fromtimestamp(ts, datetime.timezone.utc).isoformat()

def accounts():
    r = requests.get(API + "/api/v1/trading/mt-accounts", headers=H, timeout=30)
    if r.status_code != 200: raise RuntimeError("liste des comptes : HTTP %s %s" % (r.status_code, r.text[:200]))
    return r.json().get("accounts", [])

def collect(a):
    kw = dict(login=int(a["login"]), password=a["password"], server=a["server"], timeout=60000)
    if TERMINAL: kw["path"] = TERMINAL
    if not mt5.initialize(**kw):
        raise RuntimeError("connexion MT5 impossible : %s" % (mt5.last_error(),))
    try:
        i = mt5.account_info()
        if i is None: raise RuntimeError("compte illisible : %s" % (mt5.last_error(),))
        pos = []
        for p in (mt5.positions_get() or []):
            pos.append({"ticket": p.ticket, "symbol": p.symbol, "side": "buy" if p.type == mt5.POSITION_TYPE_BUY else "sell", "volume": p.volume,
                        "open_price": p.price_open, "current_price": p.price_current, "stop_loss": p.sl, "take_profit": p.tp,
                        "swap": p.swap, "profit": p.profit, "opened_at": iso(p.time)})
        now = datetime.datetime.now(); deals = mt5.history_deals_get(now - datetime.timedelta(days=HISTORY_DAYS), now + datetime.timedelta(days=1)) or []
        opens = {d.position_id: d for d in deals if d.entry == mt5.DEAL_ENTRY_IN}
        hist = []
        for d in deals:
            if d.entry not in (mt5.DEAL_ENTRY_OUT, mt5.DEAL_ENTRY_INOUT, mt5.DEAL_ENTRY_OUT_BY): continue
            if d.type not in (mt5.DEAL_TYPE_BUY, mt5.DEAL_TYPE_SELL): continue
            o = opens.get(d.position_id)
            hist.append({"ticket": d.ticket, "symbol": d.symbol, "side": "sell" if d.type == mt5.DEAL_TYPE_BUY else "buy",   # l'ordre de clôture est inverse de la position
                         "volume": d.volume, "open_price": o.price if o else None, "close_price": d.price,
                         "commission": d.commission + (o.commission if o else 0), "swap": d.swap, "profit": d.profit,
                         "opened_at": iso(o.time) if o else None, "closed_at": iso(d.time)})
        return {"account": {"platform": "MT5", "login": str(i.login), "server": i.server, "broker": i.company, "currency": i.currency,
                            "balance": i.balance, "equity": i.equity, "margin": i.margin, "free_margin": i.margin_free, "leverage": i.leverage},
                "positions": pos, "history": hist}
    finally:
        mt5.shutdown()

def send(payload):
    r = requests.post(API + "/api/v1/trading/mt-sync", headers=H, json=payload, timeout=60)
    if r.status_code != 200: raise RuntimeError("envoi : HTTP %s %s" % (r.status_code, r.text[:200]))
    return r.json()

def main():
    if KEY.startswith("COLLEZ"): sys.exit("Renseignez KEY (Paramètres > Connecteur Claude dans FOMO.DESK) puis relancez.")
    log("Collecteur FOMO.DESK démarré :", API)
    while True:
        try:
            L = accounts(); log(len(L), "compte(s) à synchroniser")
            for a in L:
                try:
                    r = send(collect(a)); log("OK", a.get("label") or a["login"], ":", r.get("positions"), "position(s),", r.get("history"), "trade(s) clôturé(s)")
                except Exception as e:
                    log("ERREUR", a.get("label") or a.get("login"), ":", e)
        except Exception as e:
            log("ERREUR", e)
        time.sleep(INTERVAL)

if __name__ == "__main__":
    main()
`;}
function mt45Download(){const b=new Blob([mt45Py()],{type:'text/x-python'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='fomo_mt5_collector.py';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
  toast((typeof setKeyGet==='function'&&setKeyGet())?'Collecteur téléchargé avec votre clé FOMO.DESK':'Collecteur téléchargé : renseignez votre clé (Paramètres › Connecteur Claude)');}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='mt45dl')mt45Download();
  else if(a==='mt45help'){MT45.open=!MT45.open;renderPF();}
  else if(a==='mt45add'){const F=document.getElementById('mt45f');if(!F)return;const v=n=>(F.elements[n].value||'').trim();
    if(!/^\d{3,15}$/.test(v('login'))){toast('Numéro de compte : chiffres uniquement');return;}if(!v('server')){toast('Indiquez le serveur du courtier');return;}if(!F.elements.password.value){toast('Indiquez le mot de passe MT5');return;}
    MT45.busy=true;try{await liveApi('/api/v1/mt5',{method:'POST',body:{label:v('label'),login:v('login'),server:v('server'),password:F.elements.password.value,role:F.elements.role.value}});F.reset();MT45.err='';toast('Compte ajouté : son terminal hébergé démarre (moins d\'une minute)');if(typeof cp46Load==='function')cp46Load(true);}
    catch(err){toast('Ajout impossible : '+(err.message||err));MT45.err='Ajout impossible : '+(err.message||err);}finally{MT45.busy=false;mt45Load();}}
  else if(a==='mt45tog'){try{await liveApi('/api/v1/mt5',{method:'PATCH',body:{id:b.dataset.id,active:b.dataset.on!=='1'}});}catch(err){toast(err.message);}mt45Load();}
  else if(a==='mt45del'){if(!await dlgOk('Supprimer ce compte de FOMO.DESK (et ses données synchronisées) ? Le compte chez votre courtier n\'est pas touché.'))return;try{await liveApi('/api/v1/mt5?id='+encodeURIComponent(b.dataset.id),{method:'DELETE'});toast('Compte supprimé');}catch(err){toast(err.message);}mt45Load();}});
{const _rp=renderPF;renderPF=function(){const r=_rp.apply(this,arguments);try{const P=document.getElementById('p-pf'),G=P&&P.querySelector('.grid');if(!G)return r;const old=G.querySelector('#mt45');if(old)old.remove();
  G.insertAdjacentHTML('afterbegin',mt45HTML());if(MT45.list===null&&!MT45.busy&&setSess())mt45Load();}catch(e){console.error('pf45',e);}return r;};}
setInterval(()=>{if(ui.tab==='pf'&&document.visibilityState==='visible'&&setSess())mt45Load();},60e3);
