/* ============ v8.46 : Trade Copier multi-comptes et contrôle du risque consolidé ============
   Suivi & placements :
   - « Trade Copier » : un compte Maître, des comptes Esclaves ; par esclave : risque par trade, mode de lot, SL/TP copiés, correspondance de symboles,
     glissement maximal, perte maximale du jour, Actif / Pause ; pause globale ; badge de connexion ; journal des copies.
   - « Exposition consolidée » : positions de tous les comptes regroupées par instrument (volume, P&L latent, risque jusqu'au stop).
   - Deux EA téléchargeables (déjà configurés) : le Maître écrit chaque ouverture, modification et fermeture dans le dossier commun de MetaTrader ;
     les Esclaves (un terminal par compte, sur la même machine) les exécutent aussitôt avec leur propre taille de lot. FOMO.DESK ne fait que les réglages,
     la limite de perte, la pause et le journal : aucun aller-retour réseau par ordre. */
const CP46={d:null,busy:false,err:'',at:0};
async function cp46Load(force){if(!setSess()||CP46.busy||(!force&&Date.now()-CP46.at<20e3))return;CP46.busy=true;
  try{CP46.d=await liveApi('/api/v1/copier');CP46.err='';}catch(e){CP46.err=e.message||String(e);}finally{CP46.busy=false;CP46.at=Date.now();if(ui.tab==='pf')renderPF();}}
async function cp46Patch(b){try{await liveApi('/api/v1/copier',{method:'PATCH',body:b});}catch(e){toast('Réglage refusé : '+(e.message||e));}cp46Load(true);}
/* v8.71 : comptes en groupe — sélection, puis un seul réglage appliqué à tous */
const cp46Sel=()=>(CP46.sel=CP46.sel||new Set()),cp46Err=e=>/ENCRYPTION_KEY/.test(e)?'Le serveur n\'a pas la clé qui protège les identifiants de courtier (ENCRYPTION_KEY) : les comptes MT5 ne peuvent ni être lus ni être copiés. Ajoutez-la dans les variables du projet FOMO.DESK sur FAUCONDEV, puis relancez le site.':e;
async function cp46Bulk(b,msg){const ids=[...cp46Sel()];if(!ids.length)return toast('Cochez au moins un compte');try{const r=await liveApi('/api/v1/copier',{method:'PATCH',body:{ids,...b}});toast(`${r.n||ids.length} compte(s) : ${msg}`);}catch(e){toast('Réglage refusé : '+(e.message||e));}cp46Load(true);}
function cp46Bar(A){const S0=cp46Sel();[...S0].forEach(i=>{if(!A.some(a=>a.id===i))S0.delete(i);});const n=S0.size,d=n?'':' disabled';
  return`<div class="row noprint cp46bar" style="gap:8px;flex-wrap:wrap;margin:0 0 10px"><b>${n?n+' compte'+(n>1?'s':'')+' sélectionné'+(n>1?'s':''):'Comptes en groupe'}</b>
    <button class="btn sm" data-act="cp46all">${n&&n===A.length?'Tout décocher':'Tout cocher'}</button><button class="btn sm" data-act="cp46grp"${d}>Suivre le Maître</button><button class="btn sm" data-act="cp46on"${d}>Activer la copie</button><button class="btn sm" data-act="cp46off"${d}>Mettre en pause</button>
    <span class="meta">Risque par position</span><input class="f cp46gr" value="${esc(CP46.gr||'1')}" style="width:55px" aria-label="Risque par position en % du capital"> %<button class="btn sm" data-act="cp46risk"${d}>Appliquer le risque</button></div>`;}
const cp46Beat=d=>{if(!d)return['ko','jamais connecté'];const s=(Date.now()-new Date(d))/1000;const t=s<60?Math.round(s)+' s':s<3600?Math.round(s/60)+' min':s<86400?Math.round(s/3600)+' h':Math.round(s/86400)+' j';return[s<180?'ok':s<900?'am':'ko',t];};
function cp46HTML(){const D=CP46.d;if(!setSess())return'';if(!D)return`<div class="card s12" id="cp46"><h2>Trade Copier & risque</h2><p class="note">${CP46.err?esc(cp46Err(CP46.err)):'Chargement…'}</p></div>`;
  const A=D.accounts||[],G=D.global||{},sel=(id,k,v,opts)=>`<select class="f cp46i" data-id="${id}" data-k="${k}" style="width:auto">${opts.map(([o,l])=>`<option value="${o}"${o===v?' selected':''}>${l}</option>`).join('')}</select>`,
    inp=(id,k,v,w,ph)=>`<input class="f cp46i" data-id="${id}" data-k="${k}" value="${esc(v??'')}" style="width:${w||70}px" ${ph?`placeholder="${ph}"`:''}>`;
  const master=A.find(a=>a.role==='master');
  const rows=A.map(a=>{const b=cp46Beat(a.last_sync_at),isS=a.role==='slave';
    return`<tr><td style="min-width:170px"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" class="cp46s" data-id="${a.id}"${cp46Sel().has(a.id)?' checked':''} aria-label="Sélectionner ${esc(a.label||a.login)}"><span><b>${esc(a.label||a.login)}</b><div class="meta">${esc(a.login)} · ${esc(a.server||'')}</div></span></label></td>
      <td class="n">${a.equity!=null?`<b>${nf(+a.equity,2)}</b> <span class="meta">${esc(a.currency||'')}</span>`:'<span class="meta">—</span>'}</td>
      <td class="n">${a.balance!=null?nf(+a.balance,2):'<span class="meta">—</span>'}</td>
      <td class="n ${a.equity!=null&&a.balance!=null?cls(a.equity-a.balance):''}">${a.equity!=null&&a.balance!=null?`${a.equity-a.balance>0?'+':''}${nf(a.equity-a.balance,2)} <span class="meta">${esc(a.currency||'')}</span>`:'<span class="meta">—</span>'}</td>
      <td>${sel(a.id,'role',a.role,[['master','Maître'],['slave','Esclave'],['monitor','Suivi seul']])}</td>
      <td>${isS?`<button class="btn sm cp46t ${a.copy_active?'pri':''}" data-id="${a.id}" data-on="${a.copy_active?1:0}">${a.copy_active?'Actif':'En pause'}</button>`:'<span class="meta">sans objet</span>'}</td>
      <td>${isS?sel(a.id,'lot_mode',a.lot_mode,[['risk_percent','% du capital'],['equity_ratio','Ratio de capital'],['fixed','Lot fixe']])+' '+(a.lot_mode==='fixed'?inp(a.id,'fixed_lot',a.fixed_lot,60):a.lot_mode==='equity_ratio'?inp(a.id,'equity_ratio',a.equity_ratio,60)+' ×':inp(a.id,'risk_percent',a.risk_percent,55)+' %'):'<span class="meta">sans objet</span>'}</td>
      <td>${isS?`<label class="row" style="gap:4px"><input type="checkbox" class="cp46c" data-id="${a.id}" data-k="copy_sl_tp"${a.copy_sl_tp?' checked':''}> SL/TP</label>`:'<span class="meta">sans objet</span>'}</td>
      <td>${isS?inp(a.id,'symbol_map',a.symbol_map,150,'XAUUSD=GOLD;USOIL=WTI')+' '+inp(a.id,'symbol_suffix',a.symbol_suffix,55,'.pro'):'<span class="meta">sans objet</span>'}</td>
      <td>${isS?inp(a.id,'max_slippage_points',a.max_slippage_points,60)+' pts':'<span class="meta">sans objet</span>'}</td>
      <td>${inp(a.id,'daily_max_loss_percent',a.daily_max_loss_percent||'',50,G.daily_max_loss_percent?String(G.daily_max_loss_percent):'0')} %</td>
      <td class="n ${a.day&&a.day.pnl!=null?cls(a.day.pnl):''}">${a.day&&a.day.pnl!=null?nf(a.day.pnl,2)+' '+esc(a.currency||'')+(a.day.pct!=null?`<div class="meta">${sgn(a.day.pct,2)}</div>`:''):'<span class="meta">sans objet</span>'}</td>
      <td><span class="tag ${b[0]}" title="Dernière synchronisation">${b[1]}</span>${a.paused_risk?`<div><span class="tag ko">PAUSED_RISK_LIMIT</span> <button class="btn sm" data-act="cp46re" data-id="${a.id}">Réactiver</button></div>`:''}</td></tr>`;}).join('');
  const X=D.exposure||{rows:[]},xr=X.rows.map(r=>`<tr><td><b>${esc(r.sym)}</b><div class="meta">${r.n} position${r.n>1?'s':''} · ${r.accounts} compte${r.accounts>1?'s':''}</div></td><td class="n">${nf(r.long,2)}</td><td class="n">${nf(r.short,2)}</td><td class="n ${r.net>0?'cf-up':r.net<0?'cf-dn':''}">${r.net>0?'+':''}${nf(r.net,2)}</td>
    <td class="n ${cls(r.pnl)}">${nf(r.pnl,2)}</td><td class="n">${r.risk?nf(r.risk,2):'—'}${r.risk_pct!=null&&r.risk?`<div class="meta">${nf(r.risk_pct,2)} % des fonds propres</div>`:''}${r.risk_unknown?`<div class="meta">${r.risk_unknown} sans stop ou sans mouvement</div>`:''}</td></tr>`).join('');
  const J=(D.journal||[]).map(j=>{const v=j.new_value||{},t=new Date(j.at).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
    if(v.event)return`<tr><td>${t}</td><td colspan="5"><span class="tag ${/PAUSE|RISK/.test(v.event)?'ko':'ok'}">${esc(v.event)}</span> ${v.login?esc(v.login):''}${v.pct!=null?` · ${sgn(v.pct,2)} (limite ${v.limit} %)`:''}</td></tr>`;
    return`<tr><td>${t}</td><td>${esc(v.action||'')}</td><td>#${esc(String(v.master_ticket??''))} <span class="meta">${esc(v.symbol||'')}${v.master_lot!=null?' · '+nf(+v.master_lot,2)+' lot':''}</span></td><td>→ ${esc(String(v.slave_login||''))} <span class="meta">${esc(v.slave_symbol||'')}</span></td><td class="n">${v.lot!=null?nf(+v.lot,2):'—'}</td>
      <td><span class="tag ${v.status==='ok'?'ok':v.status==='skipped'?'am':'ko'}">${esc(v.status||'')}</span>${v.error?`<div class="meta">${esc(v.error)}</div>`:''}${v.latency_ms!=null?`<div class="meta">${v.latency_ms} ms</div>`:''}</td></tr>`;}).join('');
  const capT=A.reduce((x,a)=>x+(a.equity!=null?+a.equity:0),0),capN=A.filter(a=>a.equity!=null).length;
  return`<div class="card s12" id="cp46"><h2><span>Trade Copier & risque <span class="meta">${capN?'capital total '+nf(capT,2)+' · ':''}${master?'Maître : '+esc(master.label||master.login):'aucun compte Maître désigné'} · ${A.filter(a=>a.role==='slave').length} esclave(s)</span></span>
      <span class="row noprint" style="gap:6px"><span class="meta">Perte max du jour (tous comptes)</span><input class="f cp46g" value="${esc(G.daily_max_loss_percent||'')}" placeholder="0" style="width:55px"> %
      <button class="btn sm ${G.paused?'pri':''}" data-act="cp46pause" data-on="${G.paused?1:0}" style="${G.paused?'':'border-color:var(--down);color:var(--down)'}">${G.paused?'▶ Reprendre la copie':'⏸ Tout mettre en pause'}</button></span></h2>
    ${G.paused?'<div class="msg" style="border-color:var(--down)"><b style="color:var(--down)">Copie en pause globale</b> : aucun nouvel ordre n\'est répliqué ; les modifications et fermetures des positions déjà copiées continuent d\'être suivies.</div>':''}
    ${A.length>1?cp46Bar(A):''}
    ${A.length?`<div class="tw"><table class="tbl"><thead><tr><th>Compte</th><th class="n" title="Fonds propres = balance + P&L latent">Capital</th><th class="n">Balance</th><th class="n" title="Positions ouvertes">P&L latent</th><th>Rôle</th><th>Copie</th><th>Taille de lot</th><th>SL/TP</th><th>Symboles (correspondance, suffixe)</th><th>Glissement max</th><th>Perte max jour</th><th class="n">P&L du jour</th><th>Connexion</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="note">Ajoutez vos comptes dans « Mes comptes MT5 » ci-dessus (le mot de passe investisseur n\'est pas nécessaire pour le copieur), puis désignez un Maître et des Esclaves.</p>'}
    <div class="row noprint" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm pri" data-act="cp46ea" data-k="master">⬇ EA Maître (OverrideCopier_Master.mq5)</button><button class="btn sm pri" data-act="cp46ea" data-k="slave">⬇ EA Esclave (OverrideCopier_Slave.mq5)</button><button class="btn sm" data-act="cp46help">${CP46.help?'Masquer le guide':'Guide d\'installation'}</button></div>
    ${CP46.help?`<div class="msg" style="margin-top:10px"><b style="color:var(--hi)">Installation (une fois, sur la machine Windows des terminaux)</b><ol class="note" style="margin:6px 0 0 18px;padding:0;line-height:1.6">
      <li>Un terminal MetaTrader 5 par compte (installez MT5 dans des dossiers différents, ou l'installeur de chaque courtier), tous sur la <b>même machine</b> : le Maître et les Esclaves échangent les ordres par le dossier commun de MetaTrader.</li>
      <li>Dans chaque terminal : Fichier › Ouvrir le dossier des données › MQL5 › Experts : copiez l'EA (Maître sur le compte principal, Esclave sur les autres), puis compilez-le dans MetaEditor.</li>
      <li>Outils › Options › Expert Advisors : cochez « Autoriser le trading algorithmique » et « Autoriser WebRequest pour les URL listées », ajoutez <code>${esc(location.origin)}</code>.</li>
      <li>Glissez l'EA sur un graphique (n'importe lequel) : la clé FOMO.DESK est déjà renseignée. L'icône en haut à droite du graphique doit être un chapeau bleu.</li>
      <li>Ici : désignez le Maître et les Esclaves, réglez le risque de chaque esclave. Les EA relisent les réglages toutes les 30 s.</li></ol>
      <p class="note">Le mode « % du capital » demande un stop sur l'ordre du Maître : sans SL, l'ordre n'est pas copié (et le journal le dit). Les EA envoient aussi solde, positions et historique toutes les 60 s : exposition, résultat du jour et limite de perte s'appuient dessus. La limite de perte bloque les nouvelles ouvertures du compte jusqu'à « Réactiver » ; les fermetures continuent d'être copiées.</p></div>`:''}
  </div>
  <div class="card s12" id="cp46x"><h2><span>Exposition consolidée <span class="meta">tous les comptes synchronisés · fonds propres cumulés ${X.equity?nf(X.equity,2):'—'}</span></span></h2>
    ${xr?`<div class="tw"><table class="tbl"><thead><tr><th>Instrument</th><th class="n">Achat (lots)</th><th class="n">Vente (lots)</th><th class="n">Net (lots)</th><th class="n">P&L latent</th><th class="n">Risque jusqu'au stop</th></tr></thead><tbody>${xr}</tbody></table></div>
      <p class="note">Instruments regroupés malgré les noms de courtier (GOLD, XAUUSD.pro → XAUUSD ; UKOIL → BRENT ; USOIL → WTI). Risque jusqu'au stop : P&L latent rapporté au chemin parcouru, prolongé jusqu'au SL (estimation linéaire).</p>`:'<p class="note">Aucune position ouverte synchronisée.</p>'}</div>
  <div class="card s12" id="cp46j"><h2><span>Journal du copieur <span class="meta">60 derniers événements</span></span><button class="btn sm noprint" data-act="cp46ref">Actualiser</button></h2>
    ${J?`<div class="tw"><table class="tbl"><thead><tr><th>Heure</th><th>Action</th><th>Ticket Maître</th><th>Compte Esclave</th><th class="n">Lot</th><th>Statut</th></tr></thead><tbody>${J}</tbody></table></div>`:'<p class="note">Aucun ordre copié pour l\'instant.</p>'}</div>`;}

/* ---------- EA MQL5 ---------- */
function cp46Common(){const api=location.origin,key=(typeof setKeyGet==='function'&&setKeyGet())||'COLLEZ_ICI_VOTRE_CLE_fdk_';
  return String.raw`input string API_URL  = "${api}";   // FOMO.DESK
input string FOMO_KEY = "${key}";   // clé FOMO.DESK (Paramètres > Connecteur Claude)
input string CHANNEL  = "fomo_copier";   // nom du canal partagé (dossier commun MetaTrader)
input int    SYNC_SECONDS = 60;          // envoi du compte à FOMO.DESK

string Hdr(){ return "Content-Type: application/json\r\nAuthorization: Bearer "+FOMO_KEY+"\r\n"; }
int Http(string method,string path,string body,string &resp){
   char d[],r[]; string rh; resp="";
   if(StringLen(body)>0) StringToCharArray(body,d,0,StringLen(body),CP_UTF8); else ArrayResize(d,0);
   int code=WebRequest(method,API_URL+path,Hdr(),8000,d,r,rh);
   if(code==-1){ int e=GetLastError(); int b=Bridge(method,path,body,resp); if(b>0) return b;
      static datetime warned=0; if(TimeLocal()-warned>600){ warned=TimeLocal(); Print("FOMO.DESK : WebRequest refusé (",e,"). Ajoutez ",API_URL," dans Outils > Options > Expert Advisors."); } return -1; }
   resp=CharArrayToString(r,0,WHOLE_ARRAY,CP_UTF8); return code;
}
/* v8.49 : terminal hébergé (provisionneur FOMO.DESK sur la même machine) — sans WebRequest, les échanges passent par le dossier commun */
int Bridge(string method,string path,string body,string &resp){
   string lg=IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)); resp="";
   if(!FileIsExist("fomo_bridge\\host.txt",FILE_COMMON)) return -1;
   if(method=="GET"){ int h=FileOpen("fomo_bridge\\cfg_"+lg+".json",FILE_READ|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE,'\t',CP_UTF8);
      if(h==INVALID_HANDLE) return -1; while(!FileIsEnding(h)) resp+=FileReadString(h); FileClose(h); return StringLen(resp)>2?200:-1; }
   static int n=0; n++; string f="fomo_bridge\\out_"+lg+"_"+IntegerToString((long)GetTickCount64())+"_"+IntegerToString(n);
   int h=FileOpen(f+".tmp",FILE_WRITE|FILE_TXT|FILE_ANSI|FILE_COMMON,'\t',CP_UTF8); if(h==INVALID_HANDLE) return -1;
   FileWriteString(h,method+"\n"+path+"\n"+body); FileClose(h);
   if(!FileMove(f+".tmp",FILE_COMMON,f+".req",FILE_COMMON|FILE_REWRITE)) return -1;
   resp="{\"ok\":true,\"bridge\":true}"; return 200;
}
string JVal(string j,string k){
   int p=StringFind(j,"\""+k+"\":"); if(p<0) return "";
   p+=StringLen(k)+3; while(p<StringLen(j) && StringGetCharacter(j,p)==' ') p++;
   if(StringGetCharacter(j,p)=='"'){ int e=StringFind(j,"\"",p+1); return e<0?"":StringSubstr(j,p+1,e-p-1); }
   int e=p; while(e<StringLen(j)){ ushort c=StringGetCharacter(j,e); if(c==',' || c=='}' || c==']') break; e++; }
   string v=StringSubstr(j,p,e-p); StringTrimLeft(v); StringTrimRight(v); return v;
}
string Esc(string s){ StringReplace(s,"\\","\\\\"); StringReplace(s,"\"","\\\""); return s; }
string Iso(datetime t){ datetime u=t-(TimeTradeServer()-TimeGMT()); string s=TimeToString(u,TIME_DATE|TIME_SECONDS); StringReplace(s,".","-"); StringReplace(s," ","T"); return s+"Z"; }
string N(double v,int dg=5){ return DoubleToString(v,dg); }

/* envoi du compte (solde, positions, historique des 2 derniers jours) : exposition, résultat du jour et limite de perte */
void SyncAccount(){
   string pos="";
   for(int i=PositionsTotal()-1;i>=0;i--){ ulong t=PositionGetTicket(i); if(!PositionSelectByTicket(t)) continue;
      if(pos!="") pos+=",";
      pos+="{\"ticket\":"+IntegerToString((long)t)+",\"symbol\":\""+Esc(PositionGetString(POSITION_SYMBOL))+"\",\"side\":\""+(PositionGetInteger(POSITION_TYPE)==POSITION_TYPE_BUY?"buy":"sell")+"\",\"volume\":"+N(PositionGetDouble(POSITION_VOLUME),2)
          +",\"open_price\":"+N(PositionGetDouble(POSITION_PRICE_OPEN))+",\"current_price\":"+N(PositionGetDouble(POSITION_PRICE_CURRENT))+",\"stop_loss\":"+N(PositionGetDouble(POSITION_SL))+",\"take_profit\":"+N(PositionGetDouble(POSITION_TP))
          +",\"swap\":"+N(PositionGetDouble(POSITION_SWAP),2)+",\"profit\":"+N(PositionGetDouble(POSITION_PROFIT),2)+",\"opened_at\":\""+Iso((datetime)PositionGetInteger(POSITION_TIME))+"\"}"; }
   string hist=""; datetime to=TimeCurrent()+86400, from=TimeCurrent()-2*86400;
   if(HistorySelect(from,to)){ for(int i=HistoryDealsTotal()-1;i>=0;i--){ ulong d=HistoryDealGetTicket(i); long en=HistoryDealGetInteger(d,DEAL_ENTRY), ty=HistoryDealGetInteger(d,DEAL_TYPE);
      if((en!=DEAL_ENTRY_OUT && en!=DEAL_ENTRY_INOUT && en!=DEAL_ENTRY_OUT_BY) || (ty!=DEAL_TYPE_BUY && ty!=DEAL_TYPE_SELL)) continue;
      if(hist!="") hist+=",";
      hist+="{\"ticket\":"+IntegerToString((long)d)+",\"symbol\":\""+Esc(HistoryDealGetString(d,DEAL_SYMBOL))+"\",\"side\":\""+(ty==DEAL_TYPE_BUY?"sell":"buy")+"\",\"volume\":"+N(HistoryDealGetDouble(d,DEAL_VOLUME),2)
           +",\"close_price\":"+N(HistoryDealGetDouble(d,DEAL_PRICE))+",\"commission\":"+N(HistoryDealGetDouble(d,DEAL_COMMISSION),2)+",\"swap\":"+N(HistoryDealGetDouble(d,DEAL_SWAP),2)
           +",\"profit\":"+N(HistoryDealGetDouble(d,DEAL_PROFIT),2)+",\"closed_at\":\""+Iso((datetime)HistoryDealGetInteger(d,DEAL_TIME))+"\"}"; } }
   string b="{\"account\":{\"platform\":\"MT5\",\"login\":\""+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))+"\",\"server\":\""+Esc(AccountInfoString(ACCOUNT_SERVER))+"\",\"broker\":\""+Esc(AccountInfoString(ACCOUNT_COMPANY))
      +"\",\"currency\":\""+AccountInfoString(ACCOUNT_CURRENCY)+"\",\"balance\":"+N(AccountInfoDouble(ACCOUNT_BALANCE),2)+",\"equity\":"+N(AccountInfoDouble(ACCOUNT_EQUITY),2)+",\"margin\":"+N(AccountInfoDouble(ACCOUNT_MARGIN),2)
      +",\"free_margin\":"+N(AccountInfoDouble(ACCOUNT_MARGIN_FREE),2)+",\"leverage\":"+IntegerToString(AccountInfoInteger(ACCOUNT_LEVERAGE))+"},\"positions\":["+pos+"],\"history\":["+hist+"]}";
   string r; int c=Http("POST","/api/v1/trading/mt-sync",b,r); if(c!=200) Print("FOMO.DESK synchro : HTTP ",c," ",StringSubstr(r,0,160));
}`;}
function cp46Master(){return String.raw`//+------------------------------------------------------------------+
//| OverrideCopier_Master.mq5 — FOMO.DESK Trade Copier (compte Maître) |
//| Détecte chaque ouverture, modification de SL/TP et fermeture et  |
//| l'écrit dans le dossier commun de MetaTrader, lu par les Esclaves.|
//+------------------------------------------------------------------+
#property version "8.46"
`+cp46Common()+String.raw`
string g_role=""; datetime g_cfg=0, g_sync=0;
int OnInit(){ if(StringFind(FOMO_KEY,"fdk_")!=0 && StringFind(FOMO_KEY,"fda_")!=0){ Alert("FOMO.DESK : renseignez FOMO_KEY"); return INIT_PARAMETERS_INCORRECT; } EventSetTimer(1); Config(); SyncAccount(); return INIT_SUCCEEDED; }
void OnDeinit(const int r){ EventKillTimer(); }
void Config(){ string r; if(Http("GET","/api/v1/trading/copy-config?login="+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)),"",r)==200){ g_role=JVal(r,"role");
   if(g_role!="master") Print("FOMO.DESK : ce compte n'est pas désigné Maître dans FOMO.DESK (rôle : ",g_role,"). Aucun ordre n'est diffusé."); } g_cfg=TimeLocal(); }
void OnTimer(){ if(TimeLocal()-g_cfg>=30) Config(); if(TimeLocal()-g_sync>=SYNC_SECONDS){ SyncAccount(); g_sync=TimeLocal(); } }
void Emit(string action,ulong pos,string sym,string side,double vol,double price,double sl,double tp,double remaining){
   if(g_role!="master") return;
   int h=FileOpen(CHANNEL+"_signals.csv",FILE_READ|FILE_WRITE|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE);
   if(h==INVALID_HANDLE){ Print("FOMO.DESK : fichier de signaux inaccessible (",GetLastError(),")"); return; }
   FileSeek(h,0,SEEK_END);
   string line=IntegerToString((long)GetTickCount64())+";"+IntegerToString((long)(TimeGMT()))+";"+action+";"+IntegerToString((long)pos)+";"+sym+";"+side+";"+N(vol,2)+";"+N(price)+";"+N(sl)+";"+N(tp)+";"
      +N(AccountInfoDouble(ACCOUNT_EQUITY),2)+";"+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))+";"+N(remaining,2)+"\r\n";
   FileWriteString(h,line); FileClose(h);
   Print("FOMO.DESK Maître : ",action," #",pos," ",sym," ",side," ",N(vol,2));
}
void OnTradeTransaction(const MqlTradeTransaction &tr,const MqlTradeRequest &rq,const MqlTradeResult &rs){
   if(tr.type==TRADE_TRANSACTION_DEAL_ADD){
      if(!HistoryDealSelect(tr.deal)) return;
      long en=HistoryDealGetInteger(tr.deal,DEAL_ENTRY), ty=HistoryDealGetInteger(tr.deal,DEAL_TYPE); if(ty!=DEAL_TYPE_BUY && ty!=DEAL_TYPE_SELL) return;
      ulong pos=(ulong)HistoryDealGetInteger(tr.deal,DEAL_POSITION_ID); string sym=HistoryDealGetString(tr.deal,DEAL_SYMBOL); double vol=HistoryDealGetDouble(tr.deal,DEAL_VOLUME), px=HistoryDealGetDouble(tr.deal,DEAL_PRICE);
      if(en==DEAL_ENTRY_IN){ double sl=0,tp=0; if(PositionSelectByTicket(pos)){ sl=PositionGetDouble(POSITION_SL); tp=PositionGetDouble(POSITION_TP); }
         Emit("OPEN",pos,sym,ty==DEAL_TYPE_BUY?"buy":"sell",vol,px,sl,tp,0); }
      else if(en==DEAL_ENTRY_OUT || en==DEAL_ENTRY_OUT_BY || en==DEAL_ENTRY_INOUT){
         if(PositionSelectByTicket(pos)) Emit("PARTIAL",pos,sym,ty==DEAL_TYPE_BUY?"sell":"buy",vol,px,0,0,PositionGetDouble(POSITION_VOLUME));
         else Emit("CLOSE",pos,sym,ty==DEAL_TYPE_BUY?"sell":"buy",vol,px,0,0,0); }
   }
   else if(tr.type==TRADE_TRANSACTION_POSITION){
      if(PositionSelectByTicket(tr.position)) Emit("MODIFY",tr.position,PositionGetString(POSITION_SYMBOL),PositionGetInteger(POSITION_TYPE)==POSITION_TYPE_BUY?"buy":"sell",PositionGetDouble(POSITION_VOLUME),PositionGetDouble(POSITION_PRICE_OPEN),PositionGetDouble(POSITION_SL),PositionGetDouble(POSITION_TP),0);
   }
}
`;}
function cp46Slave(){return String.raw`//+------------------------------------------------------------------+
//| OverrideCopier_Slave.mq5 — FOMO.DESK Trade Copier (compte Esclave) |
//| Lit les signaux du Maître (dossier commun MetaTrader) et les      |
//| exécute avec la taille de lot propre à ce compte.                 |
//+------------------------------------------------------------------+
#property version "8.46"
#include <Trade/Trade.mqh>
`+cp46Common()+String.raw`
input long MAGIC = 20261202;             // identifiant des ordres copiés
CTrade trade;
string c_master=""; bool c_open=false; string c_role=""; double c_risk=1, c_fixed=0.01, c_ratio=1; string c_mode="risk_percent"; bool c_sltp=true; string c_map="", c_suffix=""; int c_slip=30;
datetime g_cfg=0, g_sync=0; long g_off=-1; string g_logs="";
int OnInit(){ if(StringFind(FOMO_KEY,"fdk_")!=0 && StringFind(FOMO_KEY,"fda_")!=0){ Alert("FOMO.DESK : renseignez FOMO_KEY"); return INIT_PARAMETERS_INCORRECT; }
   trade.SetExpertMagicNumber(MAGIC); Config(); SyncAccount(); g_off=FileEnd(); EventSetMillisecondTimer(300); return INIT_SUCCEEDED; }
void OnDeinit(const int r){ EventKillTimer(); Flush(); }
long FileEnd(){ int h=FileOpen(CHANNEL+"_signals.csv",FILE_READ|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE); if(h==INVALID_HANDLE) return 0; long s=(long)FileSize(h); FileClose(h); return s; }
void Config(){ string r; if(Http("GET","/api/v1/trading/copy-config?login="+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN)),"",r)==200){
   c_role=JVal(r,"role"); c_master=JVal(r,"master_login"); c_open=(JVal(r,"copy_open")=="true") && c_role=="slave"; c_mode=JVal(r,"lot_mode"); c_risk=StringToDouble(JVal(r,"risk_percent"));
   c_fixed=StringToDouble(JVal(r,"fixed_lot")); c_ratio=StringToDouble(JVal(r,"equity_ratio")); c_sltp=JVal(r,"copy_sl_tp")=="1"; c_map=JVal(r,"symbol_map"); c_suffix=JVal(r,"symbol_suffix"); c_slip=(int)StringToInteger(JVal(r,"max_slippage_points"));
   if(c_role!="slave") Print("FOMO.DESK : ce compte n'est pas désigné Esclave (rôle : ",c_role,"). Les nouveaux ordres ne sont pas copiés."); }
   g_cfg=TimeLocal(); }
void Log(string json){ if(g_logs!="") g_logs+=","; g_logs+=json; }
void Flush(){ if(g_logs=="") return; string r; Http("POST","/api/v1/trading/copy-log","{\"events\":["+g_logs+"]}",r); g_logs=""; }
string MapSym(string s){
   string m=c_map; string parts[]; int n=StringSplit(m,';',parts);
   for(int i=0;i<n;i++){ string kv[]; if(StringSplit(parts[i],'=',kv)==2){ StringTrimLeft(kv[0]); StringTrimRight(kv[0]); StringTrimLeft(kv[1]); StringTrimRight(kv[1]); if(kv[0]==s) return kv[1]; } }
   return s+c_suffix;
}
ulong Find(ulong mpos){ string tag="FD#"+IntegerToString((long)mpos);
   for(int i=PositionsTotal()-1;i>=0;i--){ ulong t=PositionGetTicket(i); if(PositionSelectByTicket(t) && PositionGetInteger(POSITION_MAGIC)==MAGIC && PositionGetString(POSITION_COMMENT)==tag) return t; } return 0; }
double NormLot(string sym,double lot){ double st=SymbolInfoDouble(sym,SYMBOL_VOLUME_STEP), mn=SymbolInfoDouble(sym,SYMBOL_VOLUME_MIN), mx=SymbolInfoDouble(sym,SYMBOL_VOLUME_MAX);
   if(st<=0) st=0.01; lot=MathFloor(lot/st+1e-9)*st; if(lot>mx) lot=mx; if(lot<mn) return 0; return NormalizeDouble(lot,2); }
string Ev(string act,string mt,string ml,string sym,string ss,string side,double mlot,double lot,double sl,double tp,double px,string st,string err,ulong tk,long lat){
   return "{\"action\":\""+act+"\",\"master_ticket\":\""+mt+"\",\"master_login\":\""+ml+"\",\"slave_login\":\""+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))+"\",\"symbol\":\""+Esc(sym)+"\",\"slave_symbol\":\""+Esc(ss)
     +"\",\"side\":\""+side+"\",\"master_lot\":"+N(mlot,2)+",\"lot\":"+N(lot,2)+",\"sl\":"+N(sl)+",\"tp\":"+N(tp)+",\"price\":"+N(px)+",\"status\":\""+st+"\",\"error\":\""+Esc(err)+"\",\"slave_ticket\":\""+IntegerToString((long)tk)+"\",\"latency_ms\":"+IntegerToString(lat)+"}"; }
void Handle(string line){
   string f[]; if(StringSplit(line,';',f)<13) return;
   string act=f[2], mpos=f[3], sym=f[4], side=f[5], mlogin=f[11]; double mvol=StringToDouble(f[6]), px=StringToDouble(f[7]), sl=StringToDouble(f[8]), tp=StringToDouble(f[9]), meq=StringToDouble(f[10]), rem=StringToDouble(f[12]);
   long lat=(long)((TimeGMT()-(datetime)StringToInteger(f[1]))*1000);
   if(c_master=="" || mlogin!=c_master) return;                                      // signal d'un autre compte que le Maître désigné
   if(IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))==mlogin) return;            // jamais sur le Maître lui-même
   string ss=MapSym(sym); ulong mine=Find((ulong)StringToInteger(mpos));
   if(act=="OPEN"){
      if(!c_open){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,px,"skipped","copie en pause (compte, pause globale ou limite de perte)",0,lat)); return; }
      if(mine>0) return;
      if(!SymbolSelect(ss,true)){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,px,"error","symbole introuvable chez ce courtier : ajoutez une correspondance",0,lat)); return; }
      double now=side=="buy"?SymbolInfoDouble(ss,SYMBOL_ASK):SymbolInfoDouble(ss,SYMBOL_BID), pt=SymbolInfoDouble(ss,SYMBOL_POINT);
      if(pt>0 && c_slip>0 && MathAbs(now-px)/pt>c_slip){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"skipped","écart de prix "+N(MathAbs(now-px)/pt,0)+" pts au-delà de "+IntegerToString(c_slip),0,lat)); return; }
      double lot=0;
      if(c_mode=="fixed") lot=c_fixed;
      else if(c_mode=="equity_ratio"){ if(meq>0) lot=mvol*AccountInfoDouble(ACCOUNT_EQUITY)/meq*c_ratio; }
      else { if(sl<=0){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"skipped","ordre sans SL : le mode % du capital a besoin d'un stop",0,lat)); return; }
         double pl=0; if(!OrderCalcProfit(side=="buy"?ORDER_TYPE_BUY:ORDER_TYPE_SELL,ss,1.0,now,sl,pl) || pl>=0){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"error","stop du mauvais côté du prix ou calcul impossible",0,lat)); return; }
         lot=AccountInfoDouble(ACCOUNT_EQUITY)*c_risk/100.0/(-pl); }
      lot=NormLot(ss,lot);
      if(lot<=0){ Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,now,"skipped","lot calculé sous le minimum du courtier",0,lat)); return; }
      double s2=c_sltp?sl:0, t2=c_sltp?tp:0; trade.SetDeviationInPoints(c_slip>0?c_slip:30);
      bool ok=side=="buy"?trade.Buy(lot,ss,0,s2,t2,"FD#"+mpos):trade.Sell(lot,ss,0,s2,t2,"FD#"+mpos);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,lot,s2,t2,now,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),ok?trade.ResultOrder():0,lat));
   }
   else if(act=="MODIFY"){ if(mine==0 || !c_sltp) return; bool ok=trade.PositionModify(mine,sl,tp);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,sl,tp,px,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),mine,lat)); }
   else if(act=="CLOSE"){ if(mine==0) return; bool ok=trade.PositionClose(mine);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,0,0,0,px,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),mine,lat)); }
   else if(act=="PARTIAL"){ if(mine==0 || !PositionSelectByTicket(mine)) return; double frac=mvol/(mvol+rem); double v=NormLot(PositionGetString(POSITION_SYMBOL),PositionGetDouble(POSITION_VOLUME)*frac);
      if(v<=0) return; bool ok=trade.PositionClosePartial(mine,v);
      Log(Ev(act,mpos,mlogin,sym,ss,side,mvol,v,0,0,px,ok?"ok":"error",ok?"":trade.ResultRetcodeDescription(),mine,lat)); }
}
void OnTimer(){
   if(TimeLocal()-g_cfg>=30) Config();
   int h=FileOpen(CHANNEL+"_signals.csv",FILE_READ|FILE_TXT|FILE_ANSI|FILE_COMMON|FILE_SHARE_READ|FILE_SHARE_WRITE);
   if(h!=INVALID_HANDLE){ long sz=(long)FileSize(h); if(g_off<0 || sz<g_off) g_off=sz;
      if(sz>g_off){ FileSeek(h,g_off,SEEK_SET); while(!FileIsEnding(h)){ string ln=FileReadString(h); if(StringLen(ln)>5) Handle(ln); } g_off=(long)FileTell(h); }
      FileClose(h); }
   if(TimeLocal()-g_sync>=SYNC_SECONDS){ SyncAccount(); g_sync=TimeLocal(); }
   Flush();
}
`;}
function cp46Dl(k){const t=k==='master'?cp46Master():cp46Slave(),n=k==='master'?'OverrideCopier_Master.mq5':'OverrideCopier_Slave.mq5',b=new Blob([t],{type:'text/plain'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
  toast(n+' téléchargé'+((typeof setKeyGet==='function'&&setKeyGet())?' avec votre clé FOMO.DESK':' : renseignez FOMO_KEY (Paramètres › Connecteur Claude)'));}

/* ---------- actions ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-act],.cp46t');if(!b)return;
  if(b.classList.contains('cp46t')){cp46Patch({id:b.dataset.id,copy_active:b.dataset.on!=='1'});return;}const a=b.dataset.act;
  if(a==='cp46pause'){const on=b.dataset.on==='1';if(!on&&!await dlgOk('Mettre en pause la copie de TOUS les comptes ? Les nouveaux ordres du Maître ne seront plus répliqués (les fermetures continuent d\'être suivies).'))return;cp46Patch({global:{paused:!on}});}
  else if(a==='cp46re'){if(await dlgOk('Réactiver la copie de ce compte malgré la limite de perte du jour ?'))cp46Patch({id:b.dataset.id,reactivate:true});}
  else if(a==='cp46ea')cp46Dl(b.dataset.k);
  else if(a==='cp46help'){CP46.help=!CP46.help;renderPF();}
  else if(a==='cp46ref')cp46Load(true);
  else if(a==='cp46all'){const A=(CP46.d&&CP46.d.accounts)||[],S0=cp46Sel(),f=S0.size===A.length;S0.clear();if(!f)A.forEach(x=>S0.add(x.id));renderPF();}
  else if(a==='cp46grp'){const A=(CP46.d&&CP46.d.accounts)||[],M=A.find(x=>x.role==='master');if(!M)return toast('Choisissez d\'abord le compte Maître dans la colonne Rôle');cp46Sel().delete(M.id);if(cp46Sel().size&&await dlgOk(`Faire suivre le Maître (${M.label||M.login}) par ${cp46Sel().size} compte(s) ? Ses prochaines positions seront ouvertes sur ces comptes, avec la taille de lot réglée pour chacun.`))cp46Bulk({role:'slave',copy_active:true},'suivent le Maître');else renderPF();}
  else if(a==='cp46on'){if(await dlgOk('Activer la copie sur les comptes cochés ? Les prochaines positions du Maître y seront ouvertes.'))cp46Bulk({copy_active:true},'copie active');}
  else if(a==='cp46off')cp46Bulk({copy_active:false},'copie en pause');
  else if(a==='cp46risk'){const v=+String((document.querySelector('.cp46gr')||{}).value||'').replace(',','.');if(!(v>0&&v<=10))return toast('Risque entre 0,01 et 10 %');CP46.gr=String(v).replace('.',',');cp46Bulk({lot_mode:'risk_percent',risk_percent:v},`risque de ${CP46.gr} % par position`);}});
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.classList)return;
  if(t.classList.contains('cp46s')){t.checked?cp46Sel().add(t.dataset.id):cp46Sel().delete(t.dataset.id);renderPF();return;}
  if(t.classList.contains('cp46i')){const k=t.dataset.k,v=['role','lot_mode','symbol_map','symbol_suffix'].includes(k)?t.value:(t.value===''?0:+String(t.value).replace(',','.'));cp46Patch({id:t.dataset.id,[k]:v});}
  else if(t.classList.contains('cp46c'))cp46Patch({id:t.dataset.id,[t.dataset.k]:t.checked});
  else if(t.classList.contains('cp46g'))cp46Patch({global:{daily_max_loss_percent:+String(t.value||0).replace(',','.')}});});
{const _rp=renderPF;renderPF=function(){const r=_rp.apply(this,arguments);try{const P=document.getElementById('p-pf'),G=P&&P.querySelector('.grid');if(!G)return r;['#cp46','#cp46x','#cp46j'].forEach(s=>{const o=G.querySelector(s);if(o)o.remove();});
  const m=G.querySelector('#mt45');const h=cp46HTML();if(m)m.insertAdjacentHTML('afterend',h);else G.insertAdjacentHTML('afterbegin',h);cp46Load();}catch(e){console.error('pf46',e);}return r;};}
setInterval(()=>{if(ui.tab==='pf'&&document.visibilityState==='visible')cp46Load(true);},30e3);
