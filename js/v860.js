/* v8.60 — Fiabilité des données.
   1. Un seul onglet FOMO.DESK actif : le dernier ouvert prend la main ; les autres onglets passent en lecture seule
      (plus d'enregistrement local, plus d'envoi au serveur), sinon un vieil onglet écrasait le dossier en cours.
   2. Le résultat d'une complétion de dossier est conservé par projet : s'il est perdu (rechargement Safari, autre onglet),
      il est réappliqué à l'ouverture suivante.
   3. Un dossier dont le nom a disparu est restauré depuis sa dernière version enregistrée. */
(()=>{
const ME=Date.now()+'-'+Math.random().toString(36).slice(2,7);let PASSIVE=false;
function goPassive(){if(PASSIVE)return;PASSIVE=true;
  const d=document.createElement('div');d.id='tab60';d.innerHTML=`<div class="tab60b"><b>FOMO.DESK est ouvert dans un autre onglet</b><p>Pour ne pas écraser tes dossiers, cet onglet ne modifie plus rien. Ferme-le, ou reprends la main ici (l'autre onglet passera en lecture seule).</p><button class="btn pri" type="button" id="tab60go">Utiliser cet onglet</button></div>`;
  document.body.appendChild(d);document.getElementById('tab60go').onclick=()=>location.reload();}
try{const bc=new BroadcastChannel('fomo-desk-tab');bc.onmessage=e=>{const m=e.data||{};if(m.t==='hello'&&m.id!==ME)goPassive();};bc.postMessage({t:'hello',id:ME});}catch(e){
  /* repli sans BroadcastChannel : signal par le stockage */
  addEventListener('storage',e=>{if(e.key==='fomo.tab60'&&e.newValue&&e.newValue!==ME)goPassive();});try{localStorage.setItem('fomo.tab60',ME);}catch(_){}}
if(typeof save==='function'){const _s=save;save=function(){if(PASSIVE)return;return _s.apply(this,arguments);};}
if(typeof liveApi==='function'){const _l=liveApi;liveApi=function(){if(PASSIVE)return Promise.reject(new Error('onglet en lecture seule'));return _l.apply(this,arguments);};}
const st=document.createElement('style');st.textContent=`#tab60{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}
.tab60b{max-width:440px;background:var(--pane,#111113);border:1px solid var(--line2,#3F3F46);border-radius:10px;padding:22px}.tab60b p{color:var(--muted,#A1A1AA);margin:10px 0 16px;line-height:1.5}`;document.head.appendChild(st);

/* 2. conserver chaque résultat de complétion par projet */
const RK=pid=>'fomo.d52res.'+pid;
/* (l'enregistrement se fait dans apply52, js/v852.js) */

setTimeout(()=>{if(PASSIVE)return;try{
  /* 3. nom disparu : restaurer la dernière version enregistrée du projet */
  if(typeof prjCur==='function'&&S.prj&&S.prj.bp&&S.prj.bp.length&&!String(S.bp&&S.bp.name||'').trim()){const p=prjCur('bp');
    const v=p&&(p.versions||[]).slice().reverse().find(x=>x&&x.data&&String(x.data.name||'').trim());if(v){S.bp=clone(v.data);save();if(typeof recalc==='function')recalc();renderAll();toast('Dossier « '+v.data.name+' » restauré depuis sa dernière version');}}
  /* 2. résultat perdu : le réappliquer */
  const pid=ui.prj_bp||(S.bp&&S.bp.name)||'x',raw=localStorage.getItem(RK(pid));
  /* réappliqué si le résultat manque, ou une fois si des rubriques restent à compléter (fusion : seuls les champs vides ou trop courts changent) */
  const rk2='fomo.r61.'+pid,lost=!(S.bp&&S.bp.doss52&&S.bp.doss52.at),miss=typeof ficheMiss==='function'&&ficheMiss().length>0;
  if(raw&&S.bp&&typeof apply52==='function'&&(lost||(miss&&!localStorage.getItem(rk2)))){const R=JSON.parse(raw);if(R&&R.p&&(!R.name||R.name===S.bp.name)){localStorage.setItem(rk2,'1');apply52(R.p,'restore60');}}
}catch(e){console.error('v860',e);}},3500);
})();
/* v8.62 — texte « Complémentarité et résilience » resté trop court : repris du dernier résultat de complétion conservé pour ce projet */
setTimeout(()=>{try{if(document.getElementById('tab60'))return;const b=S.bp;if(!b||String(b.teamTxt||'').trim().length>=40)return;
  const pid=ui.prj_bp||b.name||'x',raw=localStorage.getItem('fomo.d52res.'+pid);if(!raw)return;const R=JSON.parse(raw),t=R&&R.p&&String(R.p.teamTxt||'').trim();
  if(t&&t.length>=40&&(!R.name||R.name===b.name)){b.teamTxt=t;save();if(typeof recalc==='function')recalc();renderAll();toast('Complémentarité et résilience de l\'équipe complétée');}}catch(e){console.error('v862',e);}},5000);
/* v8.63 — si aucun résultat conservé ne fournit le texte d'équipe, il est rédigé à partir des seules données du dossier
   (champ « Équipe » de la fiche et effectif prévu par année) : rien d'inventé. */
setTimeout(()=>{try{if(document.getElementById('tab60'))return;const b=S.bp;if(!b||String(b.teamTxt||'').trim().length>=40)return;
  const eq=String(b.ident&&b.ident.equipe||'').trim(),hc=Array.isArray(b.hc)?b.hc.map(x=>+x||0):[];if(!eq&&!hc.length)return;
  const yrs=hc.map((n,i)=>'A'+(i+1)+' : '+n+' ETP').join(', '),solo=hc.length&&hc[0]<=1;
  b.teamTxt=(eq?'Équipe déclarée : '+eq+'. ':'')+(hc.length?'Effectif prévu : '+yrs+'. ':'')+(solo?"Résilience limitée au démarrage : l'activité repose sur une seule personne tant que l'effectif reste à 1 ETP ; les tâches de fabrication et d'expédition sont à confier à des prestataires.":"Les rôles sont répartis entre plusieurs personnes dès le démarrage.");
  save();if(typeof recalc==='function')recalc();renderAll();toast('Complémentarité et résilience de l\'équipe rédigée à partir du dossier');}catch(e){console.error('v863',e);}},6500);
