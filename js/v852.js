/* v8.52 — Dossier complet à partir de la seule fiche de renseignements de départ.
   - L'utilisateur ne remplit que la fiche marque et marché (S.bp.ident) : le SaaS trouve tout le reste.
   - Une recherche « Dossier complet » (Claude dans l'application, sinon la file des demandes traitée par Claude) renvoie :
     textes du dossier (offre, cible, positionnement, PESTEL, SWOT, Porter, personas, 4P…), concurrents réels avec leurs prix,
     hypothèses chiffrées (panier, clients A1, marge brute, CAC par canal, croissance, réachat, équipe, charges) avec source ou calcul justifié.
   - Les champs déjà saisis ne sont jamais écrasés ; chaque valeur ajoutée est listée dans « Complété par la recherche ».
   - L'écran de chargement reste affiché jusqu'à ce que le dossier complet soit appliqué.
   - Lecture des pages : navigateur intégré uniquement (aucun service payant de lecture). */
(()=>{
const D52={busy:false};
const sub52=()=>{const b=S.bp||{};return('Dossier complet · '+(b.name||'projet')+' · '+(b.secLbl||'')).slice(0,80);};
const blank=v=>v===undefined||v===null||(typeof v==='string'&&!v.trim())||(typeof v==='number'&&!(v>0))||(Array.isArray(v)&&(!v.length||v.every(x=>x===0||x===null||x==='')));
const num=v=>v!==null&&v!==undefined&&v!==''&&isFinite(+v)?+v:null;
const I52=()=>(S.bp&&S.bp.ident)||{};
function ficheTxt(){const I=I52(),b=S.bp||{},out=[];if(b.name)out.push('- Nom du projet : '+b.name);if(b.secLbl)out.push('- Secteur : '+b.secLbl);if(Array.isArray(b.zones)&&b.zones.length)out.push('- Zones : '+b.zones.join(', '));if(String(b.summary||'').trim())out.push('- Activité : '+String(b.summary).slice(0,1200));if(typeof ID50==='undefined')return out.join('\n');
  ID50.forEach(([,fs])=>fs.forEach(([k,l,t,x])=>{let v=I[k];if(Array.isArray(v))v=v.join(', ');if(t==='s'&&v)v=x[v]||v;v=String(v??'').trim();if(v)out.push(`- ${l} : ${v.slice(0,500)}`);}));
  return out.join('\n');}
function ficheN(){const b=S.bp||{};return (b.name?1:0)+(b.secLbl?1:0)+(String(b.summary||'').trim()?1:0)+(typeof id50Done==='function'?id50Done()[0]:0);}

/* ---- 1. Ce que la fiche dit déjà : reporté tel quel, sans recherche ---- */
const BMAP={site:'ecom',reseaux:'ecom',marketplace:'market',boutique:'retail',b2b:'negoce',mixte:'ecom'};
const OBJ={ventes:'développer les ventes directes',prospects:'générer des prospects',rdv:'obtenir des prises de rendez-vous',notoriete:'construire la notoriété',abonnes:'bâtir une communauté',trafic:'générer du trafic vers le site'};
function fromFiche(){const b=S.bp,I=I52(),f=b.fiche||(b.fiche={}),set=[];const put=(lab,get,setv,val)=>{if(val===null||val===undefined||!String(val).trim())return;if(!blank(get()))return;setv(val);set.push([lab,'fiche de renseignements']);};
  put('Ce que l\'on vend',()=>b.whatSell,v=>b.whatSell=v,I.business);
  put('À qui on le vend',()=>f.forWho,v=>f.forWho=v,[I.age&&('Clients de '+I.age),I.interets&&('intéressés par : '+I.interets),I.particularites].filter(Boolean).join(' ; '));
  put('Avantage concurrentiel',()=>b.edge,v=>b.edge=v,I.edge);
  put('Objet du business plan',()=>f.besoin,v=>f.besoin=v,I.objectif?`Business plan de lancement de ${I.marque||b.name||'la marque'} : ${OBJ[I.objectif]||I.objectif}${I.localite?' ('+I.localite+')':''}.`:'');
  put('Porteur principal',()=>f.porteur,v=>f.porteur=v,(typeof prenom==='function'&&prenom())||(I.marque||b.name?'Fondateur de '+(I.marque||b.name):''));
  if(I.canal&&BMAP[I.canal]&&(f.bmType==='saas'||!f.bmType)&&!/saas|logiciel/i.test(b.secLbl||'')){f.bmType=BMAP[I.canal];set.push(['Type d\'activité','canal de vente de la fiche']);}
  if((f.revType==='abo'||!f.revType)&&!/abonnement/i.test(I.business||'')&&!/saas|logiciel/i.test(b.secLbl||'')){f.revType='vente';set.push(['Mode de rémunération','produit vendu à l\'unité (fiche)']);}
  return set;}

/* ---- 2. Recherche : tout le reste ---- */
const SCH52='{"ident":{"marque":"","niche":"","business":"","prix":"","localite":"","objectif":"ventes","age":"","interets":"","habitudes":"","objection":"","particularites":"","concurrents":"","edge":"","reputation":"","budget":"100_300","equipe":"","video":["Face caméra"],"ton":"","canal":"site"},"whatSell":"","forWho":"","besoin":"","summary":"","valueProp":"","posStmt":"","segments":"","demand":"","team_role":"Fondateur","team_p":"","teamTxt":"","arpu":nombre|null,"clients1":nombre|null,"gm":nombre|null,"churn":nombre|null,"g":[a2,a3,a4,a5],"hc":[a1,a2,a3,a4,a5],"salary":nombre|null,"other1":nombre|null,"otherG":nombre|null,"capex":[a1,a2,a3,a4,a5],"dso":nombre|null,"dpo":nombre|null,"channels":[{"n":"","sh":nombre,"cac":nombre}],"comp":[{"n":"","url":"","prix":"","cible":"","distrib":"","f":"","k":"","z":"","a":"","x":0-100,"y":0-100}],"px":0-100,"py":0-100,"offers":[{"n":"","p":nombre,"seg":"","d":""}],"priceRec":nombre|null,"personas":[{"n":"","who":"","spend":"","when":"","why":"","fears":"","where":""}],"pestel":{"p":"","e":"","s":"","t":"","env":"","l":""},"swot":{"s":"","w":"","o":"","t":""},"porter":[{"n":"","s":1-5,"t":""}],"drivers":"","constraints":"","macro":"","barriers":"","fcs":"","p4":{"prod":"","prix":"","place":"","promo":""},"touch":{"in":"","out":"","dig":"","sal":""},"penetration":"","revModel":"","just":{"arpu":"","clients1":"","g":"","churn":"","gm":"","cac":"","hc":"","bfr":""},"sources":[{"url":"","quote":"","figure":""}]}';
function ins52(){const b=S.bp,Z=Array.isArray(b.zones)&&b.zones.length?b.zones.join(', '):(b.scope||'');
  const mk=b.tamOv>0?` Marché déjà trouvé : ${b.tamOv} M€${b.cagrOv>0?', croissance '+b.cagrOv+' %/an':''}.`:'';
  return `Construis le business plan de « ${b.name||I52().marque||'la marque'} » (secteur : ${b.secLbl||''} ; zones : ${Z}) à partir UNIQUEMENT des informations de départ ci-dessous ; tout le reste se trouve par recherche web (pages ouvertes, jamais de mémoire).${mk}
INFORMATIONS DE DÉPART :
${ficheTxt()}
RÈGLES :
0. Génère d'abord la fiche de renseignements (champ ident) à partir de l'étude de marché : niche précise, produit, prix moyen (médiane des prix concurrents lus), localité, objectif (ventes|prospects|rdv|notoriete|abonnes|trafic), âge, centres d'intérêt, habitudes, principale objection, particularités, concurrents (1 à 3 noms réels), edge, réputation visée, budget (zero|lt100|100_300|300_500|500_1000|1000_3000|gt3000, adapté au stade), équipe, ressources vidéo, ton, canal (site|reseaux|marketplace|boutique|b2b|mixte). Un champ déjà rempli ci-dessus est repris tel quel.
1. Textes (offre, cible, positionnement, personas, PESTEL, SWOT, Porter, 4P, points de contact) : reformule et développe la fiche ; un fait de marché (tendance, réglementation, chiffre) n'y entre que s'il est lu sur une page citée dans sources.
2. Concurrents : 3 à 5 marques RÉELLES du même créneau et de la même zone, avec leur site (url) et un prix lu sur ce site (champ prix) ; x = prix relatif 0-100, y = gamme/qualité perçue 0-100 ; px, py = position de la marque.
3. Chiffres : soit tirés de la fiche (prix, budget, équipe), soit d'une source publique citée (url + extrait mot pour mot) : marge brute du secteur, coût d'acquisition (CAC) par canal, taux de conversion e-commerce, fréquence d'achat ou taux de réachat, salaire chargé, coûts fixes. Chaque calcul est écrit dans just (ex. « 300 €/mois × 12 / CAC 25 € = 144 clients »).
4. Toujours l'année N-1 (${new Date().getFullYear()-1}) sourcée ; si la source est plus ancienne, projeter avec son CAGR et l'écrire dans just. arpu = panier × achats/an ÷ 12 (€/mois). Volumes depuis le marché : samPct = part du TAM réellement accessible (zone + canal, ex. part du e-commerce sourcée) ; somPct = part visée du SAM en A5 (hypothèse dite) ; clients A5 = SAM×somPct ÷ panier annuel, clients1 = 20 à 30 % de ce chiffre (jamais budget÷CAC seul). churn = % de clients qui ne rachètent PAS dans l'année (le modèle le convertit au mois). vw = {tc,ch,ex,te} prix observés min, P25, P75, max des concurrents. tamis = {liq,cat,conc} notes /10 + liqTxt, catTxt, concTxt sourcés. Ajouter samPct, somPct, vw, tamis au premier niveau du JSON. hc, salary, capex, other1 comme avant.
5. Une valeur introuvable vaut null : n'invente rien. Réponds en français, en euros.`;}
function q52(){const b=S.bp,I=I52(),w=(I.niche||b.secLbl||'')+' '+(I.localite||((b.zones||[])[0]||''));return`${w} concurrents prix marge brute coût d'acquisition client`.slice(0,190);}

async function rsDoss52(trigger,opt){const b=S.bp;if(!b||D52.busy)return null;
  const pre=fromFiche();if(pre.length){b.doss52=b.doss52||{};b.doss52.fiche=pre;save();}
  if(ficheN()<2){if(trigger!=='init')toast('Renseigne le nom, le secteur et l\'activité du dossier : le reste en découle');return null;}
  const pid0=ui.prj_bp||null,nom0=b.name;D52.busy=true;S.bpLoad52={at:Date.now(),pid:pid0};save();renderAll();
  try{const r=await rsRun('bp',sub52(),async()=>{const urls=[];for(const q of [q52(),`${I52().niche||b.secLbl} marge brute moyenne secteur`,`coût d'acquisition client e-commerce ${I52().niche||b.secLbl}`]){try{(await rsSearch(q,2)).forEach(u=>{if(!urls.includes(u))urls.push(u);});}catch(e){}}
      if(!urls.length)throw new Error('aucune source trouvée');return rsRead(urls.slice(0,6),ins52(),SCH52);},{query:q52(),instr:ins52().slice(0,3990),schema:SCH52},trigger==='job'?'job':'recalc');
    if(!r){/* demande transmise à Claude (file) : l'écran d'attente reste affiché jusqu'au résultat ; sans file ni moteur, on rend la main */
      if(!(typeof jobsOn==='function'&&jobsOn())){S.bpLoad52=null;save();renderAll();}return null;}
    if((ui.prj_bp||null)!==pid0){try{localStorage.setItem('fomo.d52res.'+(pid0||nom0),JSON.stringify({at:Date.now(),name:nom0,p:r.p}));}catch(e){}S.bpLoad52=null;save();toast(`Étude « ${nom0} » terminée : elle s'appliquera à son ouverture`);return r;}   /* v8.76 */
    apply52(r.p,r.how);return r;}
  catch(e){toast('Complétion du dossier : '+(e.message||e));S.bpLoad52=null;save();renderAll();return null;}
  finally{D52.busy=false;}}

function apply52(p,how){const b=S.bp;if(!p||typeof p!=='object')return;if(how!=='restore60')try{localStorage.setItem('fomo.d52res.'+(ui.prj_bp||b.name||'x'),JSON.stringify({at:Date.now(),name:b.name,p}));}catch(e){}const gI=[];if(p.ident&&typeof p.ident==='object'){const I=b.ident&&typeof b.ident==='object'?b.ident:(b.ident={video:[]});Object.entries(p.ident).forEach(([k,v])=>{if(Array.isArray(v)){if(!(Array.isArray(I[k])&&I[k].length)&&v.length){I[k]=v.map(String);gI.push(k);}return;}v=String(v??'').trim();if(v&&!String(I[k]??'').trim()){I[k]=v;gI.push(k);}});try{const pj=prjCur('bp');if(pj)pj.ident51=JSON.parse(JSON.stringify(I));}catch(e){}}const pre=fromFiche();if(pre.length){b.doss52=b.doss52||{};b.doss52.fiche=[...(b.doss52.fiche||[]),...pre];}const f=b.fiche||(b.fiche={}),J=b.just||(b.just={}),done=[];
  const txt=(lab,path,val)=>{val=typeof val==='string'?val.trim():'';if(!val)return;const k=path.split('.');let o=b;for(let i=0;i<k.length-1;i++)o=o[k[i]]||(o[k[i]]={});const cur=o[k[k.length-1]];if(!blank(cur)&&!(path==='teamTxt'&&String(cur).trim().length<40&&val.length>=40))return;o[k[k.length-1]]=val;done.push(lab);};
  const nb=(lab,key,val,min=0)=>{const v=num(val);if(v===null||v<min)return;if(!blank(b[key]))return;b[key]=v;done.push(lab);};
  const arr=(lab,key,val,len)=>{if(!Array.isArray(val))return;const a=val.slice(0,len).map(num);if(a.every(x=>x===null))return;if(!blank(b[key]))return;b[key]=Array.from({length:len},(_,i)=>a[i]!==null&&a[i]!==undefined?a[i]:(a.filter(x=>x!==null).slice(-1)[0]||0));done.push(lab);};
  const rows=(lab,key,val,map)=>{if(!Array.isArray(val)||!val.length)return;if(Array.isArray(b[key])&&b[key].some(x=>x&&String(x.n||'').trim()))return;const R=val.filter(x=>x&&String(x.n||'').trim()).map(map);if(!R.length)return;b[key]=R;done.push(lab+' ('+R.length+')');};
  txt('Ce que l\'on vend','whatSell',p.whatSell);txt('À qui on le vend','fiche.forWho',p.forWho);txt('Objet du business plan','fiche.besoin',p.besoin);
  ['summary:Résumé','valueProp:Proposition de valeur','posStmt:Positionnement','segments:Segments','demand:Demande','drivers:Moteurs du marché','constraints:Contraintes','macro:Contexte macro','barriers:Barrières à l\'entrée','fcs:Facteurs clés de succès','penetration:Pénétration','revModel:Modèle de revenus','teamTxt:Complémentarité de l\'équipe'].forEach(x=>{const[k,l]=x.split(':');txt(l,k,p[k]);});
  ['p','e','s','t','env','l'].forEach(k=>txt('PESTEL','pestel.'+k,p.pestel&&p.pestel[k]));['s','w','o','t'].forEach(k=>txt('SWOT','swot.'+k,p.swot&&p.swot[k]));
  ['prod','prix','place','promo'].forEach(k=>txt('Marketing mix (4P)','p4.'+k,p.p4&&p.p4[k]));['in','out','dig','sal'].forEach(k=>txt('Points de contact','touch.'+k,p.touch&&p.touch[k]));
  /* équipe : le porteur et son parcours, tirés de la fiche */
  if((!b.team||!b.team.length||!b.team.some(x=>String(x.p||'').trim().length>=40))&&String(p.team_p||'').trim().length>=20){const n=f.porteur||(typeof prenom==='function'&&prenom())||'Fondateur';let tp=String(p.team_p).trim();if(tp.length<40)tp+=' (fiche de renseignements).';
    b.team=[{n,r:p.team_role||'Fondateur',p:tp}].concat((b.team||[]).filter(x=>x&&x.n&&x.n!==n));done.push('Parcours du fondateur');}
  nb('Prix moyen mensuel par client','arpu',p.arpu,0.01);nb('Clients en année 1','clients1',p.clients1,1);nb('Marge brute','gm',p.gm,1);nb('Taux de perte de clients','churn',p.churn,0.01);
  arr('Croissance des clients A2-A5','g',p.g,4);arr('Effectif','hc',p.hc,5);nb('Salaire chargé','salary',p.salary,0.01);nb('Autres charges fixes A1','other1',p.other1,1);nb('Hausse des charges fixes','otherG',p.otherG,0.01);
  arr('Investissements','capex',p.capex,5);nb('Délai clients','dso',p.dso,0.01);nb('Délai fournisseurs','dpo',p.dpo,0.01);nb('Prix recommandé','priceRec',p.priceRec,0.01);
  if(num(p.px)!==null&&!(b.px>0)){b.px=num(p.px);b.py=num(p.py)||50;}
  rows('Canaux et CAC','channels',p.channels,x=>({n:String(x.n),sh:num(x.sh)||0,cac:num(x.cac)||0}));
  rows('Concurrents','comp',p.comp,x=>({n:String(x.n),x:num(x.x)??50,y:num(x.y)??50,sv:0,sq:0,f:x.f||'',k:x.k||'',z:x.z||'',a:x.a||'',prix:x.prix||'',cible:x.cible||'',distrib:x.distrib||'',impl:x.url||'',url:x.url||'',ca:null,eff:null,polcom:''}));
  rows('Offres','offers',p.offers,x=>({n:String(x.n),p:num(x.p)||0,seg:x.seg||'',d:x.d||''}));
  rows('Personas','personas',p.personas,x=>({n:String(x.n),who:x.who||'',spend:x.spend||'',when:x.when||'',why:x.why||'',fears:x.fears||'',where:x.where||''}));
  rows('Forces de Porter','porter',p.porter,x=>({n:String(x.n),s:Math.max(1,Math.min(5,num(x.s)||3)),t:x.t||''}));
  if(p.just&&typeof p.just==='object')Object.entries(p.just).forEach(([k,v])=>{if(v&&String(v).trim()&&!String(J[k]||'').trim())J[k]=String(v).trim();});
  const src=(Array.isArray(p.sources)?p.sources:[]).filter(s=>s&&s.url).slice(0,30);
  if(gI.length)done.unshift('Fiche de renseignements ('+gI.length+' champs)');b.doss52=Object.assign(b.doss52||{},{at:new Date().toISOString(),how,done,src});S.bpLoad52=null;
  save();if(typeof recalc==='function')recalc();renderAll();
  toast(`Dossier complété (${typeof rsLabel==='function'?rsLabel(how):how}) : ${done.length} rubrique(s) ajoutée(s), ${src.length} source(s) citée(s)`);}
window.rsDoss52=rsDoss52;window.apply52=apply52;

/* ---- 3. Enchaînement : étude de marché puis dossier complet ; résultats de la file de Claude ---- */
{const _rm=rsMarket;rsMarket=async function(trigger){
  if(trigger==='job'&&typeof JOBRES==='object'){const k='bp|'+sub52(),kk=Object.keys(JOBRES).find(x=>x===k||x.startsWith('bp|Dossier complet'));
    if(kk){const p=JOBRES[kk];delete JOBRES[kk];apply52(p,'claude');if(!Object.keys(JOBRES).some(x=>x.startsWith('bp|')))return;}}
  const r=await _rm.apply(this,arguments);
  if(trigger==='recalc'&&S.bp&&!D52.busy){try{await rsDoss52('recalc');}catch(e){}}
  return r;};}

/* ---- 4. Écran d'attente : jusqu'au dossier complet ---- */
const LD52_MAX=30*60e3;
function ld52HTML(){const L=S.bpLoad52,sec=Math.max(0,Math.round((Date.now()-L.at)/1000)),pc=Math.min(94,Math.round(6+sec/600*88));
  const steps=['Informations de départ reçues','Étude de marché (taille, croissance)','Fiche de renseignements, concurrents, prix et repères chiffrés sourcés','Rédaction du dossier et hypothèses financières','Application au dossier'];const st=S.bp.mktAI&&S.bp.mktAI.at>new Date(L.at-60e3).toISOString()?2:1;
  return`<div class="grid"><div class="card s12" id="ld52"><h2>Dossier en cours de complétion <span class="meta">${esc(S.bp.name||'dossier')}</span></h2>
    <div class="ld51-bar"><i style="width:${pc}%"></i></div><div class="meta ld52-t">${sec<60?sec+' s':Math.floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s'} · le dossier s'affichera complet dès que tout sera chargé (quelques minutes)</div>
    <ol class="ld51-s">${steps.map((x,i)=>`<li class="${i<st?'done':i===st?'on':''}">${x}</li>`).join('')}</ol>
    <p class="note">Seules les informations de départ (nom, secteur, zones, activité) viennent de toi ; la fiche de renseignements, les concurrents, prix, marges, coûts d'acquisition, personas et analyses sont recherchés sur des pages publiques citées. Tes saisies ne sont jamais écrasées.</p>
    <div class="row"><button class="btn sm" data-act="ld52skip">Afficher le dossier sans attendre</button></div></div>
    ${typeof id50Card==='function'?id50Card():''}</div>`;}
{const _rb=renderBP;renderBP=function(){const L=S.bpLoad52;
  if(L&&ui.tab==='bp'&&typeof bpStarted==='function'&&bpStarted()&&Date.now()-L.at<LD52_MAX&&(!L.pid||L.pid===ui.prj_bp)){
    if(typeof bp51Typing==='function'&&bp51Typing())return _rb.apply(this,arguments);return _rb.apply(this,arguments);}   /* v8.71 : plus d'écran d'attente à la place du dossier */
  if(L&&Date.now()-L.at>=LD52_MAX){S.bpLoad52=null;save();}
  return _rb.apply(this,arguments);};}
setInterval(()=>{const L=S.bpLoad52;if(!L||ui.tab!=='bp')return;const P=document.getElementById('ld52');if(!P)return;const sec=Math.round((Date.now()-L.at)/1000),b=P.querySelector('.ld51-bar i'),t=P.querySelector('.ld52-t');
  if(b)b.style.width=Math.min(94,Math.round(6+sec/600*88))+'%';if(t)t.firstChild.textContent=(sec<60?sec+' s':Math.floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s')+' · le dossier s\'affichera complet dès que tout sera chargé (quelques minutes)';
  if(Date.now()-L.at>=LD52_MAX){S.bpLoad52=null;save();renderAll();}},1000);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act=ld52skip],[data-act=d52go]');if(!b)return;e.stopPropagation();
  if(b.dataset.act==='ld52skip'){S.bpLoad52=null;save();renderAll();}else rsDoss52('recalc');},true);

/* ---- 5. Carte « Complété par la recherche » en tête du dossier ---- */
{const _rb=renderBP;renderBP=function(){const r=_rb.apply(this,arguments);try{const P=document.getElementById('p-bp'),b=S.bp;if(!P||!b||document.getElementById('ld52')||document.getElementById('ld51')||!(typeof bpStarted==='function'&&bpStarted()))return r;
  const D=b.doss52||{},miss=typeof ficheMiss==='function'?ficheMiss():[],src=D.src||[];
  const h=`<div class="card s12" id="d52"><h2><span>Dossier construit par l'étude de marché ${D.at?`<span class="tag ok">complété le ${fdate(D.at.slice(0,10))}</span>`:'<span class="tag am">à compléter</span>'}</span><button class="btn sm pri" data-act="d52go">${D.at?'Relancer la complétion':'Compléter le dossier'}</button></h2>
    <p class="meta" style="margin:0 0 6px">Tu donnes seulement le nom, le secteur, les zones et l'activité ; FOMO.DESK génère la fiche de renseignements et recherche le reste (concurrents, prix, marges, coûts d'acquisition, personas, analyses) sur des pages publiques citées. Les champs que tu as saisis ne sont jamais remplacés.</p>
    ${(D.fiche||[]).length||(D.done||[]).length?`<p style="margin:4px 0"><b>Repris de la fiche :</b> ${(D.fiche||[]).map(x=>esc(x[0])).join(', ')||'—'}<br><b>Trouvé par la recherche :</b> ${[...new Set(D.done||[])].map(esc).join(', ')||'en attente'}</p>`:''}
    ${miss.length?`<p class="meta" style="margin:4px 0">Encore manquant : ${miss.map(esc).join(', ')}.</p>`:''}
    ${src.length?`<details><summary class="meta">${src.length} source(s) citée(s)</summary><ul class="d52s">${src.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc((()=>{try{return new URL(s.url).hostname;}catch(e){return s.url;}})())}</a>${s.figure?' · <b>'+esc(s.figure)+'</b>':''}${s.quote?' « '+esc(String(s.quote).slice(0,220))+' »':''}</li>`).join('')}</ul></details>`:''}</div>`;
  const z=P.querySelector('#bpzones')||P.querySelector('.card');if(z)z.insertAdjacentHTML('beforebegin',h);}catch(e){console.error('d52',e);}return r;};}

/* ---- 6. Dossier déjà ouvert (ex. SMEDE) : complétion automatique une fois, si la fiche est remplie et le dossier incomplet ---- */
setTimeout(()=>{try{const b=S.bp;if(!b||!(typeof bpStarted==='function'&&bpStarted())||b.doss52&&b.doss52.at||S.bpLoad52)return;
  if(ficheN()>=2&&typeof ficheMiss==='function'&&ficheMiss().length){const k='fomo.d60.'+(ui.prj_bp||b.name);if(Date.now()-(+localStorage.getItem(k)||0)<6*3600e3)return;localStorage.setItem(k,String(Date.now()));rsDoss52('recalc');}}catch(e){console.error('d52 auto',e);}},6000);

/* ---- 7. Lecture des pages : navigateur intégré seulement ---- */
if(typeof aiPage==='function'&&typeof aiPageBrowser==='function'){aiPage=async function(url){const t=await aiPageBrowser(url);AI.via='browser';return t;};}

const st=document.createElement('style');st.textContent=`#d52 h2{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}#d52 .d52s{margin:6px 0 0;padding-left:18px;font-size:12px;line-height:1.5}#d52 .d52s li{margin:3px 0}
@media print{#d52 .btn{display:none}}`;document.head.appendChild(st);
})();
