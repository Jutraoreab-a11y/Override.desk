/* v8.65 — Fiabilité du business plan (cas SMEDE) :
   1. Le taux de perte de clients fourni par l'étude est ANNUEL ; le modèle travaille au mois : conversion 1-(1-a)^(1/12).
   2. Vente de produits : LTV = marge par client et par an ÷ taux de perte annuel ; alertes de prix comparées au panier, pas à l'ARPU mensuel.
   3. Alertes fausses supprimées : prix psychologique ou saisonnalité non renseignés, SAM comparé au mauvais périmètre.
   4. Correction unique et sourcée du dossier SMEDE (marché N-1 2025, SAM, SOM, prix observés, réachat, marge, CAC, tamis).
   5. Dossier des sources après les annexes : toutes les sources du dossier, y compris celles de la complétion automatique.
   6. Une société non cotée du mapping s'ouvre dans l'Analyse financière avec ses propres chiffres. */
(()=>{
const PROD_BM=['ecom','negoce','retail','market','indus'];
const isProd=b=>{const f=b.fiche||{};if(f.revType==='abo'||f.revType==='licence')return false;return f.revType==='vente'||PROD_BM.includes(f.bmType)||b.churnUnit==='m';};
const mFromY=a=>(1-Math.pow(1-clamp(a,0,99.9)/100,1/12))*100;

/* ---------- 1. normalisation (dossier courant et versions) ---------- */
function norm(b){if(!b||typeof b!=='object')return false;let ch=false;
  if(b.doss52&&b.churnUnit!=='m'&&+b.churn>0){b.churnY=+b.churn;b.churn=+mFromY(+b.churn).toFixed(2);b.churnUnit='m';ch=true;}
  const m=b.mkt;if(m&&b.doss52&&b.doss52.at&&Array.isArray(m.seas)&&m.seas.length===12&&!m.seas.some(v=>+v>0)){m.seas=Array(12).fill(+(100/12).toFixed(4));m.srcSeas=m.srcSeas||'Répartition uniforme : aucune saisonnalité mensuelle publiée trouvée pour ce secteur (à remplacer par une source).';ch=true;}
  return ch;}
function normAll(){let ch=norm(S.bp);(S.prj&&S.prj.bp||[]).forEach(p=>(p.versions||[]).forEach(v=>{if(norm(v.data))ch=true;}));return ch;}

/* ---------- 2. modèle : LTV des ventes de produits ---------- */
const _c=bpCalc;bpCalc=function(){const r=_c.apply(this,arguments);try{const b=S.bp;if(isProd(b)){const gm=b.gm/100,cy=(+b.churnY>0?+b.churnY:100-100*Math.pow(1-b.churn/100,12))/100;
  const yr=b.arpu*12*gm;r.ltv=cy>0?yr/cy:yr*5;r.life=cy>0?12/cy:60;r.mc=b.arpu*gm;r.ratio=r.cac?r.ltv/r.cac:NaN;r.prod=true;r.basket=b.arpu*12;}}catch(e){}return r;};

/* ---------- 3. alertes ---------- */
const _a=bpAlerts;bpAlerts=function(r){let A=_a.apply(this,arguments);try{const b=S.bp,vw=b.vw||{},prod=isProd(b),bk=prod?b.arpu*12:+b.arpu;
  const drop=[/hors de la zone de prix acceptable/,/au-dessus du seuil de rejet/,/éloigné de plus de 15 % du prix recommandé/,/SAM \(.*incohérent avec la valeur du marché N-1/,/La saisonnalité totalise/,/LTV de .* inférieure au CAC/,/Modèle non viable en l'état : LTV/,/LTV\/CAC de .* sous le seuil/];
  A=A.filter(a=>!drop.some(re=>re.test(a.t||a.m||a.txt||a[1]||'')));
  const add=(l,t)=>A.push({l,t});const lab=prod?'Panier annuel par client':'ARPU';
  if(+vw.te>0){if(bk<+vw.ch||bk>+vw.ex)add('am',`${lab} de ${big(bk)} hors de la zone de prix observée (${nf(+vw.ch,0)} à ${nf(+vw.ex,0)} €).`);
    (b.offers||[]).forEach(o=>{if(+o.p>+vw.te)add('am',`Offre « ${esc(o.n)} » (${nf(+o.p,0)} €) au-dessus du prix le plus élevé observé (${nf(+vw.te,0)} €) : la valeur ajoutée (accessoires inclus) doit le justifier.`);});}
  if(+b.priceRec>0&&Math.abs(bk-+b.priceRec)/+b.priceRec>.15)add('am',`${lab} du modèle (${big(bk)}) éloigné de plus de 15 % du prix recommandé (${big(+b.priceRec)}).`);
  if(!(r.sam>0))add('td','SAM non renseigné : indiquer la part du marché réellement accessible (zone, canal) et sa source.');
  else{const k=r.mk;if(isFinite(k.last.v)&&r.sam>k.last.v*1e6*1.05)add('am',`SAM (${big(r.sam)}) supérieur à la valeur du marché N-1 (${big(k.last.v*1e6)}).`);}
  if(r.cac>0&&r.ltv<r.cac)add('ko',`Modèle non viable en l'état : LTV de ${big(r.ltv)} inférieure au CAC de ${big(r.cac)}${prod?' (marge brute d\'une commande '+big(b.arpu*12*b.gm/100)+')':''}.`);
  else if(r.cac>0&&r.ratio<3)add('am',`LTV / CAC de ${nf(r.ratio,1)} : en dessous de 3, la rentabilité de l'acquisition est fragile.`);}catch(e){}return A;};
/* le statut global suit les alertes recalculées */

/* ---------- 4. v8.76 : aucun chiffre ajouté d'après le nom du projet. Une étude ne contient que ses propres recherches et saisies. ---------- */

/* ---------- 5. dossier des sources ---------- */
const _s=srcRows;srcRows=function(){const rows=_s.apply(this,arguments);try{const b=S.bp,seen=new Set(rows.map(x=>(x.url||'')+'|'+(x.quote||'')));
  ((b.doss52&&b.doss52.src)||[]).forEach(s=>{const k=(s.url||'')+'|'+(s.quote||'');if(seen.has(k))return;seen.add(k);rows.push({grp:'Complétion automatique du dossier',fig:s.figure||'Donnée du dossier',url:s.url,quote:s.quote,at:b.doss52.at,nat:'Publié',st:s.quote?'ok':'am'});});
  (b.comp||[]).forEach(c=>{if(!c||!c.url)return;const k=c.url+'|';if(seen.has(k))return;seen.add(k);rows.push({grp:'Concurrence',fig:'Prix '+(c.n||''),val:c.prix||'',url:c.url,nat:'Publié',st:'am'});});}catch(e){}return rows;};
const _sc=srcCard;srcCard=function(){return _sc.apply(this,arguments).replace('<h2>Dossier sourcing</h2>','<h2>Dossier des sources</h2>').replace('<span class="bpn">SRC</span>','<span class="bpn">13</span>');};

/* ---------- 6. société non cotée → Analyse financière ---------- */
function ncToAn(id){const c=(S.sc.list||[]).find(x=>x.id===id);if(!c)return;const k='NC_'+String(id).toUpperCase().replace(/[^A-Z0-9]/g,'_'),yr=new Date().getFullYear();
  const rev1=+c.arr||0,g=+c.gr||0,rev0=g>-100?rev1/(1+g/100):rev1,em=isFinite(+c.ebm)?+c.ebm:0;
  if(!S.an.assets[k]){S.an.assets[k]=A({t:k,n:c.n+' (non cotée)',sec:(SECT[c.sec]||{}).l||c.sec||'Non coté',cur:'EUR',rcur:'EUR',fx:1,price:0,pxDate:'',preMoney:+c.pre||0,fy:'décembre',shares:1,epsE:null,
    y:['FY'+(yr-2),'FY'+(yr-1)],rev:[+rev0.toFixed(2),rev1],ebitda:[+(rev0*em/100).toFixed(2),+(rev1*em/100).toFixed(2)],ni:[0,0],eps:[0,0],fcf:[0,0],nd:[0,0],roe:[0,0],
    g:clamp(g,0,60),tg:2,wacc:12,cat:+c.cat||5,catTxt:c.catTxt||'',tamS:+c.tam||5,tamTxt:c.tamTxt||'',src:'Dossier non coté du mapping : CA N-1 et croissance saisis dans le dossier ; N-2 déduit de la croissance ; aucun cours de bourse (société non cotée) ; valorisation pre-money du dossier : '+(+c.pre||0)+' M€.',nc:id});}
  ui.tab='an';ui.tk=k;ui.anX=null;save();renderAll();const m=document.getElementById('main');if(m)m.scrollTop=0;toast(c.n+' : analyse financière ouverte avec les chiffres du dossier');}
window.ncToAn65=ncToAn;
function ncBtns(){if(ui.tab!=='sc')return;document.querySelectorAll('#p-sc [data-act="lbogen"][data-id^="sc:"]').forEach(b=>{if(b.nextElementSibling&&b.nextElementSibling.matches('[data-a65]'))return;
  b.insertAdjacentHTML('afterend',` <button class="btn sm noprint" data-a65="${esc(b.dataset.id.slice(3))}">${b.closest('.lbo64')?esc(b.textContent.replace(/ → LBO$/,''))+' → Analyse':'Analyse financière'}</button>`);});}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a65]');if(!b)return;e.preventDefault();ncToAn(b.dataset.a65);},true);


/* ---------- 7. études suivantes : règle N-1 et volumes depuis le marché ---------- */
if(typeof apply52==='function'){const _ap=apply52;apply52=function(p){const b0=S.bp,u=b0&&b0.churnUnit,mm=(p&&p.model)||p||{};
  if(b0)b0.churnUnit=null;const r=_ap.apply(this,arguments);
  try{const b=S.bp,m=mm;
  if(b){if(m.churn==null&&u==='m')b.churnUnit='m';norm(b);
    if(+m.samPct>0)b.samPct=+m.samPct;if(+m.somPct>0)b.somPct=+m.somPct;
    if(m.vw&&+m.vw.te>0)b.vw={tc:+m.vw.tc||0,ch:+m.vw.ch||0,ex:+m.vw.ex||0,te:+m.vw.te||0};
    if(m.tamis&&typeof m.tamis==='object')b.tamis=Object.assign(b.tamis||{},m.tamis);
    save();if(typeof renderAll==='function')renderAll();}}catch(e){console.error('v865 apply',e);}return r;};window.apply52=apply52;}

/* ---------- branchements ---------- */
{const _r=renderAll;renderAll=function(){try{if(normAll())save();}catch(e){console.error('v865',e);}
  const r=_r.apply(this,arguments);try{ncBtns();}catch(e){}return r;};}
{let q=0;const o=new MutationObserver(()=>{if(!q)q=setTimeout(()=>{q=0;try{ncBtns();}catch(e){}},90);});const st=()=>{const M=document.getElementById('main');if(M)o.observe(M,{childList:true,subtree:true});else setTimeout(st,300);};st();}
})();
/* v8.68 : FOLO lit les études de marché de FOMO.DESK (connecteur, section bp.etudes) pour les proposer à la création d'une marque.
   Chaque dossier Business plan et sa version en cours : nom, secteur, zone, fiche d'identité, marché (TAM, croissance) et étude. */
if(typeof deskSnap==='function'){const _ds868=deskSnap;deskSnap=function(){const o=_ds868.apply(this,arguments);try{
  if(typeof prjInit==='function')prjInit();
  const L=((S.prj&&S.prj.bp)||[]).map(p=>{const v=(p.versions||[]).find(x=>x.id===p.cur)||(p.versions||[])[(p.versions||[]).length-1],d=(v&&v.data)||{};
    return{id:p.id,nom:p.name||d.name||'',dossier:p.folder||'',cree:p.created||'',version:v?v.label:'',maj:v?v.date:'',secteur:d.sector||'',secteur_libelle:d.secLbl||'',zone:d.zone||'',zones:d.zones||[],fiche:d.ident||{},tam:d.tamOv??null,croissance:d.cagrOv??null,marche:d.mkt||null};});
  let etudes=L;if(JSON.stringify(etudes).length>600000)etudes=L.map(e=>Object.assign({},e,{marche:null,etude_tronquee:true}));
  (o.bp||(o.bp={})).etudes=etudes;}catch(e){}return o;};}
