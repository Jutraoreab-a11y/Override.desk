/* ============ v8.76 : une étude = un projet, et rien d'autre ============
   Une étude sert à décider si on lance un projet. Elle ne contient que ses propres recherches et saisies :
   aucune vente passée, aucune boutique, aucun chiffre venu d'une autre étude ou ajouté d'après le nom.
   Chaque résultat de recherche est rangé dans l'étude qui l'a demandé. */
(function(){
const K='fomo.jobown',PID=()=>ui.prj_bp||((typeof prjCur==='function'&&S.prj&&S.prj.bp&&S.prj.bp.length&&prjCur('bp'))||{}).id||null;
const own=()=>{try{return JSON.parse(localStorage.getItem(K))||{};}catch(e){return{};}};

/* ---------- 1. à qui appartient une recherche ---------- */
if(typeof rsRun==='function'){const _r=rsRun;rsRun=function(mod,subject,a,b,trigger){if(mod==='bp'&&trigger!=='job'&&PID()){try{const o=own();delete o[subject];o[subject]=PID();const k=Object.keys(o);k.slice(0,Math.max(0,k.length-200)).forEach(x=>delete o[x]);localStorage.setItem(K,JSON.stringify(o));}catch(e){}}return _r.apply(this,arguments);};}
/* sujets qu'une étude peut avoir demandés depuis un autre appareil */
const subj=b=>{const Z={fr:'France',eu:'Europe',world:'monde'},z=Array.isArray(b.zones)&&b.zones.length?b.zones.join(', '):Z[b.zone]||b.zone||'',sl=b.secLbl||((typeof SECT==='object'&&SECT[b.sector])||{}).l||b.sector||'';
  return[('Dossier complet · '+(b.name||'projet')+' · '+(b.secLbl||'')).slice(0,80),`${sl} ${z}`.trim(),String((b.mkt&&b.mkt.label)||'').trim()].filter(Boolean);};
/* « ici » : l'étude ouverte ; « autre » : le résultat attend l'ouverture de la sienne ; « perdu » : l'étude a été supprimée */
window.bpOwn76=function(s){const o=own()[s],L=(S.prj&&S.prj.bp)||[],cur=PID();
  if(o)return o===cur?'ici':L.some(p=>p.id===o)?'autre':'perdu';
  return S.bp&&subj(S.bp).includes(s)?'ici':'autre';};
/* résultat arrivé pendant qu'une autre étude était ouverte : appliqué à l'ouverture de la sienne */
let vu=null;setInterval(()=>{try{const id=PID();if(!id||id===vu||!S.bp||typeof bpStarted==='function'&&!bpStarted())return;vu=id;if(S.bp.doss52&&S.bp.doss52.at)return;
  const R=JSON.parse(localStorage.getItem('fomo.d52res.'+id)||'null');if(R&&R.p&&R.name===S.bp.name)apply52(R.p,'restore60');}catch(e){console.error('v876',e);}},2000);

/* ---------- 2. études existantes : retour au stade « idée », plus aucune mention de la boutique ---------- */
function net(b){if(!b||typeof b!=='object'||b.corr76)return false;b.corr76='1';const f=b.fiche;
  if(f&&(f.stade==='actif'||(b.corr67&&f.stade==='pilote')))f.stade='idee';
  Object.keys(b.just||{}).forEach(k=>{if(/shopify/i.test(b.just[k]||''))b.just[k]=String(b.just[k]).replace(/shopify/ig,'article public sur le e-commerce');});return true;}
{const _r=renderAll;renderAll=function(){try{let c=net(S.bp);((S.prj&&S.prj.bp)||[]).forEach(p=>(p.versions||[]).forEach(v=>{if(v.data&&net(v.data))c=true;}));if(c)save();}catch(e){console.error('v876',e);}return _r.apply(this,arguments);};}

/* ---------- 3. pas de chiffre ni de décision tant que l'étude n'est pas faite ---------- */
/* les moyennes de secteur ne remplacent jamais l'étude : il faut une taille de marché, un prix et des clients propres au projet */
const manque=b=>[[+b.tamOv>0||((b.mkt||{}).hist||[]).some(h=>+h.v>0),'la taille du marché'],[+b.arpu>0,'le prix ou le panier moyen'],[+b.clients1>0,'les clients visés la première année'],[(b.channels||[]).some(c=>+c.cac>0),'le coût d\'acquisition d\'un client'],[+b.gm>0,'la marge']].filter(x=>!x[0]).map(x=>x[1]);
window.bpManque76=manque;const attente=()=>manque(S.bp).length>0;
{const _g=bpGo;bpGo=function(){const G=_g.apply(this,arguments);try{if(attente())G.verdict=['am','EN ATTENTE','Décision possible une fois l\'étude terminée'];}catch(e){}return G;};}
{const _s=bpState;bpState=function(){const r=_s.apply(this,arguments);try{if(attente()){r.st=['am','Étude à faire'];r.ko=0;r.res=manque(S.bp).length;}}catch(e){}return r;};}
{const _b=renderBP;renderBP=function(){const r=_b.apply(this,arguments);try{const P=document.getElementById('p-bp');if(P&&typeof bpStarted==='function'&&bpStarted()){const w=attente(),L=manque(S.bp);P.classList.toggle('att76',w&&!ui.edit);let c=P.querySelector('#att76');if(c)c.remove();
  const s0=P.querySelector('#d52')||P.querySelector('#bpzones')||P.querySelector('.card');if(w&&s0)s0.insertAdjacentHTML('beforebegin',`<div class="card s12" id="att76"><h2><span>Lancer ce projet ou non ? <span class="tag am">Décision en attente</span></span></h2><p class="note">Cette étude part de zéro : aucun chiffre n'est repris d'ailleurs. Il manque encore ${esc(L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0])}. Lance l'étude avec « Compléter le dossier », ou saisis tes chiffres avec « Override ». Le prévisionnel et la décision s'afficheront ensuite.</p></div>`);}}catch(e){console.error('v876 attente',e);}return r;};}
/* synthèse latérale : pas de zéro ni de moyenne de secteur présentés comme des résultats */
const cote=()=>{const e=document.getElementById('side');if(!e)return;const w=ui.tab==='bp'&&typeof bpStarted==='function'&&bpStarted()&&attente();e.classList.toggle('att76',w);const t=e.querySelector('.vbox>span');if(w&&t){const n=manque(S.bp).length;t.textContent=`${n} élément${n>1?'s':''} à trouver avant de décider`;}};
{const _r=renderAll;renderAll=function(){const r=_r.apply(this,arguments);try{cote();}catch(e){}return r;};}
const st=document.createElement('style');st.textContent='#p-bp.att76 section.bps:not(#bp-s0):not(#bp-s7){display:none!important}#side.att76 .kv,#side.att76 .secl button:not([data-id=bp-s0]):not([data-id=bp-s7]){display:none!important}';document.head.appendChild(st);

/* ---------- 4. export PDF : aucun rafraîchissement entre la préparation des pages et la fin de l'impression ---------- */
(function(){let on=0,due=false;const busy=()=>on&&Date.now()-on<120e3,end=()=>{const d=due;on=0;due=false;if(d)renderAll();};
window.addEventListener('beforeprint',()=>{on=Date.now();});window.addEventListener('afterprint',end);
const _r=renderAll;renderAll=function(){if(busy()){due=true;return;}return _r.apply(this,arguments);};
const _b=renderBP;renderBP=function(){if(busy()){due=true;return;}return _b.apply(this,arguments);};})();
})();
