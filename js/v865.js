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
  const m=b.mkt;if(m&&Array.isArray(m.seas)&&m.seas.length===12&&!m.seas.some(v=>+v>0)){m.seas=Array(12).fill(+(100/12).toFixed(4));m.srcSeas=m.srcSeas||'Répartition uniforme : aucune saisonnalité mensuelle publiée trouvée pour ce secteur (à remplacer par une source).';ch=true;}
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

/* ---------- 4. correction sourcée SMEDE (une seule fois) ---------- */
const FX=1.1219,SRC65=[
 {grp:'Étude de marché',fig:'Marché européen de l\'équipement de sports de combat, 2025 (N-1)',val:'4,13 Md USD = 3 681 M€',url:'https://www.fortunebusinessinsights.com/combat-sports-equipment-market-116097',quote:'Europe reached USD 4.13 billion in 2025.',nat:'Publié',st:'ok'},
 {grp:'Étude de marché',fig:'Croissance annuelle du marché (CAGR)',val:'5,32 %',url:'https://www.fortunebusinessinsights.com/combat-sports-equipment-market-116097',quote:'exhibiting a CAGR of 5.32% during the forecast period',nat:'Publié',st:'ok'},
 {grp:'Étude de marché',fig:'Marché français de l\'équipement de boxe, 2024',val:'42,56 M USD',url:'https://www.cognitivemarketresearch.com/regional-analysis/europe-boxing-equipment-market-report',quote:'projected to witness growth at a CAGR of 5.7% during the forecast period with a market size of USD 42.56 million in 2024',nat:'Publié',st:'ok'},
 {grp:'Étude de marché',fig:'Marché français 2025 (N-1), calcul',val:'42,56 M USD × 1,057 = 44,99 M USD = 40,1 M€',src:'Calcul : valeur 2024 publiée × CAGR publié de 5,7 % ; conversion EUR/USD 1,1219 (taux du SaaS)',nat:'Calcul',st:'calc'},
 {grp:'Étude de marché',fig:'Part des ventes en ligne du sport en France, 2025',val:'24 %',url:'https://www.ecommerce-nation.fr/decathlon-20-milliards-bascule-modele-plateforme-sport/',quote:'Le digital représente désormais 24% du volume d’affaires en France',nat:'Publié (Decathlon, leader du marché, utilisé comme référence)',st:'am'},
 {grp:'Étude de marché',fig:'SAM : marché français en ligne de l\'équipement de boxe',val:'40,1 M€ × 24 % = 9,62 M€ (0,261 % du TAM)',src:'Calcul à partir des deux sources ci-dessus',nat:'Calcul',st:'calc'},
 {grp:'Étude de marché',fig:'SOM : part visée du SAM en année 5',val:'2 % = 192 k€',src:'Hypothèse de l\'analyste (aucune source publique de part de marché pour une jeune marque) : à valider',nat:'Hypothèse',st:'am'},
 {grp:'Demande',fig:'Pratiquants : licences FFBoxe saison 2023-2024',val:'70 068',url:'https://www.insee.fr/fr/statistiques/2408252',quote:'106 Fédération Française de Boxe 69 758 310 0 70 068',nat:'Publié',st:'ok'},
 {grp:'Demande',fig:'Licenciés FFBoxe au 31 août 2024',val:'62 000 (26 500 au plus bas de la crise sanitaire)',url:'https://www.ffboxe.com/wp-content/uploads/2024/11/PROGRAMME-DOMINIQUE-NATO.pdf',quote:'atteignant 62 000 licenciés au 31 août 2024 (contre 26 500 au cœur de la crise Covid)',nat:'Publié',st:'ok'},
 {grp:'Demande',fig:'Clients qui ne rachètent pas (achat unique, mode)',val:'environ 75 % par cohorte',url:'https://www.shopify.com/fr/blog/churn-e-commerce',quote:'environ 75 % de churn par cohorte serait considéré comme moyen',nat:'Publié',st:'ok'},
 {grp:'Concurrence',fig:'Prix le plus bas observé (gant d\'initiation)',val:'19,50 €',url:'https://www.decathlon.fr/vc/gants-de-boxe-metal-boxe',src:'Metal Boxe, gant d\'initiation (prix relevé le 15/12/2026)',nat:'Publié',st:'am'},
 {grp:'Concurrence',fig:'Prix Decathlon, gant débutant',val:'19,99 €',url:'https://www.decathlon.fr/tous-les-sports/fitness-cardio-training/gants-de-boxe',quote:'gants de boxe training pour débutant adulte, rouge et noir 19,99 €',nat:'Publié',st:'ok'},
 {grp:'Concurrence',fig:'Prix Venum Contender',val:'à partir de 32,95 €',url:'https://www.zalando.fr/equipement-de-sport/venum',quote:'Contender à partir de 32,95 €',nat:'Publié',st:'ok'},
 {grp:'Concurrence',fig:'Prix RDX F6 Kara',val:'42,99 €',url:'https://www.rdxsports.fr/',quote:'RDX F6 Kara Gants de Boxe Noir 42,99 €',nat:'Publié',st:'ok'},
 {grp:'Concurrence',fig:'Prix Everlast, kit Elite (gants + bandes)',val:'49,99 €',url:'https://www.decathlon.fr/tous-les-sports/boxes/marques-de-boxe',src:'Everlast kit Elite gants et bandes (prix relevé le 15/12/2026)',nat:'Publié',st:'am'},
 {grp:'Concurrence',fig:'Prix le plus élevé observé (Venum Contender 1.5 XT)',val:'62,88 €',url:'https://www.decathlon.fr/brands/venum?from=240',quote:'Gants de boxe Venum Contender 1.5 XT 3D … 62,88 €',nat:'Publié',st:'ok'},
 {grp:'Concurrence',fig:'Prix d\'un accessoire (bandes Venum)',val:'8,99 €',url:'https://www.decathlon.fr/brands/venum',quote:'VENUM BANDES VENUM KONTACT NOIR/OR 4M … 8,99 €',nat:'Publié',st:'ok'},
 {grp:'Hypothèses du modèle',fig:'Marge brute (industrie Recreation)',val:'39,8 %',url:'https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/margin.html',quote:'Recreation 49 39.79%',nat:'Publié',st:'ok'},
 {grp:'Hypothèses du modèle',fig:'Marge brute d\'une marque en vente directe (retenue : 60 %)',val:'60 à 70 %',url:'https://trueprofit.io/fr/blog/apparel-profit-margin',quote:'60–70 % de marge brute',nat:'Publié',st:'ok'},
 {grp:'Hypothèses du modèle',fig:'Coût d\'acquisition client Meta (Instagram, Facebook)',val:'20 à 45 € ; retenu 32,5 € (milieu)',url:'https://fullmetrix.com/en/blog/cout-acquisition-client-par-secteur',quote:'Meta Ads (Facebook/Instagram) 20 - 45',nat:'Publié',st:'ok'},
 {grp:'Hypothèses du modèle',fig:'Taux de conversion e-commerce moyen en France',val:'environ 2 %',url:'https://www.lafabriquedunet.fr/logiciels/tendances/taux-de-conversion-ecommerce-statistiques-et-benchmarks',quote:'autour de 2 %',nat:'Publié',st:'ok'}];
function fixSmede(b){if(!b||!/smede/i.test(b.name||'')||b.corr65)return false;
  const tam=+(4130/FX).toFixed(0),fr25=42.56*1.057/FX,sam=fr25*0.24,somPct=2,som=sam*somPct/100*1e6,c5=Math.round(som/68),c1=Math.round(c5*0.2);
  Object.assign(b,{tamOv:tam,tamAI:true,cagrOv:5.32,cagrAI:true,samPct:+(sam/tam*100).toFixed(4),somPct,arpu:+(68/12).toFixed(2),priceRec:68,clients1:c1,g:[49,49,49,49],
    churnY:75,churn:+mFromY(75).toFixed(2),churnUnit:'m',gm:60,channels:[{n:'Publicité Meta (Instagram, Facebook)',sh:100,cac:32.5}],
    vw:{tc:19.5,ch:32.95,ex:49.99,te:62.88},srcVw:'Pas d\'enquête Van Westendorp : seuils tirés des prix observés chez les concurrents (19,50 € Metal Boxe, 32,95 € Venum, 49,99 € kit Everlast, 62,88 € Venum 1.5 XT), relevés le 15/12/2026.',
    srcPt:'Prix relevés sur decathlon.fr, zalando.fr et rdxsports.fr le 15/12/2026'});
  b.fiche=b.fiche||{};if(!b.fiche.revType)b.fiche.revType='vente';if(!b.fiche.bmType)b.fiche.bmType='ecom';
  b.tamis=Object.assign(b.tamis||{},{liq:4,liqTxt:'Revente possible à une marque ou un distributeur du secteur, mais aucune transaction publique comparable trouvée pour une jeune marque d\'équipement de combat : liquidité faible à moyenne.',
    cat:7,catTxt:'Pratique en forte reprise : 62 000 licenciés FFBoxe au 31 août 2024 contre 26 500 au plus bas de la crise sanitaire (FFBoxe) ; 70 068 licences en 2023-2024 (INSEE).',
    conc:3,concTxt:'Concurrence forte et installée : Decathlon à 19,99 €, Metal Boxe dès 19,50 €, Venum, RDX, Everlast, Leone sur les mêmes canaux en ligne.'});
  const M=b.mkt=b.mkt||{};M.hist=[{y:2025,v:tam,q:null}];M.label='Équipement de sports de combat, Europe';M.src='https://www.fortunebusinessinsights.com/combat-sports-equipment-market-116097 ; https://www.cognitivemarketresearch.com/regional-analysis/europe-boxing-equipment-market-report';
  M.seas=Array(12).fill(+(100/12).toFixed(4));M.srcSeas='Répartition uniforme : aucune saisonnalité mensuelle publiée trouvée pour l\'équipement de sports de combat (à remplacer par une source).';
  const at=new Date().toISOString(),keep=(M.sourcing||[]).filter(x=>!SRC65.some(s=>s.fig===x.fig));M.sourcing=keep.concat(SRC65.map(s=>({...s,at,how:'claude'})));
  b.just=Object.assign(b.just||{},{
    arpu:`1 pack à 68 € par client et par an (prix de la fiche) ÷ 12 = ${nf(68/12,2)} €/mois. Le modèle raisonne au mois ; le panier réel reste 68 €.`,
    clients1:`SOM année 5 = SAM 9,62 M€ × 2 % = 192 k€, soit ${c5} clients à 68 €. Année 1 = 20 % de cet objectif = ${c1} clients (hypothèse de montée en charge, à valider).`,
    g:`49 % par an de l'année 2 à l'année 5 : rythme qui mène de ${c1} à environ ${Math.round(c1*Math.pow(1.49,4))} clients, sous le SOM (hypothèse).`,
    churn:'75 % des clients ne rachètent pas dans l\'année (moyenne des achats uniques en mode, Shopify : « environ 75 % de churn par cohorte »), soit 10,9 % par mois dans le modèle.',
    gm:'60 % : bas de la fourchette 60 à 70 % des marques en vente directe (TrueProfit). Référence prudente : 39,8 % pour l\'industrie Recreation, surtout des fabricants (Damodaran, janvier 2026).',
    cac:'32,5 € : milieu de la fourchette 20 à 45 € des publicités Meta (Fullmetrix).',
    tam:`TAM = marché européen 2025 : 4,13 Md USD ÷ 1,1219 = ${tam} M€ (Fortune Business Insights).`});
  b.corr65=new Date().toISOString();return true;}
function fixAll(){let ch=false;if(fixSmede(S.bp))ch=true;(S.prj&&S.prj.bp||[]).forEach(p=>{if(!/smede/i.test(p.name||''))return;(p.versions||[]).forEach(v=>{if(v.data&&!v.data.name)v.data.name=p.name;if(fixSmede(v.data))ch=true;});});return ch;}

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
const KEEP65=['tamOv','tamAI','cagrOv','cagrAI','samPct','somPct','arpu','priceRec','clients1','g','churn','churnY','churnUnit','gm','channels','vw','srcVw','srcPt','tamis','just'];
if(typeof apply52==='function'){const _ap=apply52;apply52=function(p){const b0=S.bp,u=b0&&b0.churnUnit,mm=(p&&p.model)||p||{},old=b0&&b0.corr65&&!(+mm.samPct>0);
  const snap=old?JSON.parse(JSON.stringify({k:KEEP65.map(k=>[k,b0[k]]),hist:b0.mkt&&b0.mkt.hist,src:b0.mkt&&b0.mkt.sourcing,seas:b0.mkt&&b0.mkt.seas,srcSeas:b0.mkt&&b0.mkt.srcSeas})):null;
  if(b0)b0.churnUnit=null;const r=_ap.apply(this,arguments);
  try{if(snap&&S.bp===b0){snap.k.forEach(([k,v])=>{if(v!==undefined)b0[k]=v;});const M=b0.mkt=b0.mkt||{};M.hist=snap.hist;M.seas=snap.seas;M.srcSeas=snap.srcSeas;
    const add=(M.sourcing||[]).filter(x=>!(snap.src||[]).some(y=>y.fig===x.fig));M.sourcing=(snap.src||[]).concat(add);save();renderAll();
    setTimeout(()=>toast('Étude reçue (anciennes règles) : textes ajoutés, chiffres sourcés N-1 conservés'),500);return r;}}catch(e){console.error('v865 keep',e);}
  try{const b=S.bp,m=mm;
  if(b){if(m.churn==null&&u==='m')b.churnUnit='m';norm(b);
    if(+m.samPct>0)b.samPct=+m.samPct;if(+m.somPct>0)b.somPct=+m.somPct;
    if(m.vw&&+m.vw.te>0)b.vw={tc:+m.vw.tc||0,ch:+m.vw.ch||0,ex:+m.vw.ex||0,te:+m.vw.te||0};
    if(m.tamis&&typeof m.tamis==='object')b.tamis=Object.assign(b.tamis||{},m.tamis);
    save();if(typeof renderAll==='function')renderAll();}}catch(e){console.error('v865 apply',e);}return r;};window.apply52=apply52;}

/* ---------- branchements ---------- */
{const _r=renderAll;renderAll=function(){try{const a=normAll(),f=fixAll();if(a||f){save();if(f)setTimeout(()=>toast('SMEDE : chiffres corrigés et sourcés (marché N-1 2025, SAM, SOM, prix, réachat, marge, CAC)'),400);}}catch(e){console.error('v865',e);}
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
