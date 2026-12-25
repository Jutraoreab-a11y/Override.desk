/* v8.64 — 1. Tous les blocs dépliés par défaut (plus de repli automatique du mode simple ; replis manuels remis à zéro une fois).
   2. Export PDF en thème sombre, couleurs des graphiques identiques à l'écran, page de garde :
      type de document au centre, nom de la société ou du titre en dessous, nom et prénom de l'utilisateur en bas à gauche,
      FOMO.DESK et son logo en bas à droite ; tous les blocs dépliés à l'impression. */
(()=>{
/* ---- 1. tout déplier ---- */
try{if(typeof uxFold==='function')uxFold=function(){document.body.classList.toggle('ux-simple',false);document.querySelectorAll('#main .card.fold').forEach(c=>c.classList.remove('fold'));};}catch(e){}
try{if(!localStorage.getItem('fomo.unfold64')){localStorage.setItem('fomo.fold','{}');if(typeof FOLD42==='object')Object.keys(FOLD42).forEach(k=>delete FOLD42[k]);localStorage.setItem('fomo.unfold64','1');}}catch(e){}

/* ---- 2. page de garde ---- */
const LOGO='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="4" fill="#FAFAFA"/><path d="M6 16.5l4-4.5 3 3 5-6.5" stroke="#09090B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="8.5" r="1.6" fill="#09090B"/></svg>';
function docInfo(){const T={bp:'Business plan',an:'Analyse financière',lbo:'Dossier LBO',sc:'Sélecteur et mapping',pf:'Suivi des placements',cm:'Commodities et flux',pc:'Calculateur de position',jr:'Journal de trading',ab:'Abonnement'},t=T[ui.tab]||'Rapport';
  let n='';try{if(ui.tab==='bp')n=S.bp.name;else if(ui.tab==='an'){const a=S.an.assets[ui.tk]||{};n=(a.n||'')+(a.t?' ('+a.t+')':'');}
    else if(ui.tab==='lbo'){const d=typeof lboCur==='function'?lboCur():null;n=d&&(d.name||d.n)||'';}
    else if(ui.tab==='cm')n=typeof CM_ASSETS==='object'?CM_ASSETS[ui.cmA||'brent']:'';
    else if(ui.tab==='sc'){const c=(S.sc.list||[]).find(x=>x.id===ui.sel);n=c?c.n:'';}}catch(e){}
  let who='';try{const p=typeof prof==='function'?prof():(S.profile||{});who=[p.prenom,p.nom].filter(Boolean).join(' ').trim()||(typeof prenom==='function'?prenom():'');if(!who&&typeof FLUX==='object'&&FLUX.session&&FLUX.session.user){const u=FLUX.session.user,m=u.user_metadata||{};who=([m.prenom,m.nom].filter(Boolean).join(' ')||m.full_name||m.name||'').trim();}}catch(e){}
  return{t,n:n||'',who};}
function cover(){let c=document.getElementById('pcover64');const M=document.getElementById('main');if(!M)return;if(!c){c=document.createElement('section');c.id='pcover64';M.prepend(c);}
  const i=docInfo(),d=new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
  c.innerHTML=`<div class="pc-mid"><div class="pc-t">${esc(i.t)}</div><div class="pc-l"></div><div class="pc-n">${esc(i.n||'—')}</div><div class="pc-d">${esc(d)}</div></div>
    <div class="pc-bl">${i.who?`<div class="pc-k">Préparé par</div><div class="pc-w">${esc(i.who)}</div>`:''}</div>
    <div class="pc-br"><span class="pc-logo">${LOGO}</span><span class="pc-b">FOMO<span>.DESK</span></span></div>`;}
addEventListener('beforeprint',()=>{try{cover();document.querySelectorAll('#main .card.fold,#main .card.folded').forEach(c=>{c.dataset.p64=c.classList.contains('fold')?'fold':'folded';c.classList.remove('fold','folded');});}catch(e){}});
addEventListener('afterprint',()=>{try{document.querySelectorAll('#main .card[data-p64]').forEach(c=>{c.classList.add(c.dataset.p64);delete c.dataset.p64;});}catch(e){}});

const st=document.createElement('style');st.textContent=`
#pcover64{display:none}
@media print{
  :root{color-scheme:dark!important;--shell:#09090B!important;--pane:#111113!important;--raised:#18181B!important;--hover:#18181B!important;--line:#27272A!important;--line2:#3F3F46!important;--text:#E4E4E7!important;--hi:#FAFAFA!important;--mute:#A1A1AA!important;--mute2:#8A8A93!important;--accent:#3B82F6!important;--accentbg:rgba(59,130,246,.14)!important;--upbg:rgba(34,197,94,.14)!important;--downbg:rgba(239,68,68,.14)!important;--amberbg:rgba(217,119,6,.16)!important}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
  html,body{background:#09090B!important;color:#E4E4E7!important}
  .main,.panel,section.panel{background:#09090B!important}
  .card,.ph,.bph{background:#111113!important;border-color:#27272A!important}
  .print-head{border-bottom-color:#3F3F46!important}.print-head h1{color:#FAFAFA!important}.print-head p{color:#A1A1AA!important}
  .card.fold>*,.card.folded>*{display:revert!important}
  @page{margin:10mm;background:#09090B}
  #pcover64{display:block!important;position:relative;height:265mm;break-after:page;page-break-after:always;background:#09090B;color:#FAFAFA;margin:0 0 4mm}
  #pcover64 .pc-mid{position:absolute;left:0;right:0;top:38%;transform:translateY(-50%);text-align:center}
  #pcover64 .pc-t{font-size:34pt;font-weight:700;letter-spacing:-.5px;color:#FAFAFA}
  #pcover64 .pc-l{width:90mm;height:1px;background:#52525B;margin:7mm auto}
  #pcover64 .pc-n{font-size:20pt;font-weight:500;color:#E4E4E7}
  #pcover64 .pc-d{margin-top:5mm;font-size:10pt;color:#A1A1AA}
  #pcover64 .pc-bl{position:absolute;left:0;bottom:0}
  #pcover64 .pc-k{font-size:8.5pt;color:#A1A1AA;text-transform:uppercase;letter-spacing:.8px}
  #pcover64 .pc-w{font-size:13pt;font-weight:600;color:#FAFAFA;margin-top:1mm}
  #pcover64 .pc-br{position:absolute;right:0;bottom:0;display:flex;align-items:center;gap:3mm}
  #pcover64 .pc-logo svg{width:9mm;height:9mm;display:block}
  #pcover64 .pc-b{font-size:14pt;font-weight:700;letter-spacing:1px;color:#FAFAFA}#pcover64 .pc-b span{color:#A1A1AA;font-weight:500}
}`;document.head.appendChild(st);
})();

/* v8.64 — 3. Bulle « ? » sur chaque titre de bloc : explique ce que montre le bloc et comment le lire. */
(()=>{
const H=[
[/^1\. Décision d'investissement|Critères de qualité/i,"Synthèse du verdict sur le titre : achat, attente ou refus. Elle combine les critères de qualité (croissance, marges, rentabilité des capitaux, dette, flux de trésorerie) et l'écart entre le cours et la valeur estimée. Un critère au vert est franchi, au rouge il bloque la décision."],
[/Executive summary/i,"Résumé en une page : ce que fait la société ou le projet, les chiffres clés, la thèse et la conclusion. C'est ce qu'un investisseur lit en premier."],
[/Scoring macro et tamis|Tamis : les 4 filtres|Tamis d'entrée|Passage au tamis/i,"Filtres éliminatoires appliqués avant toute analyse détaillée : taille du marché, croissance, rentabilité du secteur et risque. Un filtre non franchi suffit à écarter le dossier."],
[/Fondamentaux historiques/i,"Comptes publiés des derniers exercices (chiffre d'affaires, marges, résultat, flux de trésorerie, dette) et la prévision N+1. Les colonnes (E) sont des estimations : consensus des analystes quand il existe, sinon prolongement de la tendance, signalé comme tel."],
[/Montage financier|Configuration du montage/i,"Comment l'acquisition est financée : part de dette senior, dette subordonnée et fonds propres, avec leur coût. Le montage détermine le risque et le rendement pour l'acheteur."],
[/Modèle de remboursement/i,"Échéancier de la dette d'acquisition année par année : intérêts, amortissement et dette restante, payés par les flux de trésorerie de la cible."],
[/Scoring vs vos seuils/i,"Chaque indicateur est comparé aux seuils que vous avez fixés dans les paramètres. Le score total indique si le titre respecte votre méthode."],
[/Plan de création de valeur/i,"Leviers prévus pour augmenter la valeur pendant la détention : croissance du chiffre d'affaires, gain de marge, désendettement et revente à un multiple différent."],
[/Valorisation intrinsèque et relative|Valorisation multi-méthodes|Valorisation du projet/i,"Valeur estimée par plusieurs méthodes : flux de trésorerie actualisés (valeur intrinsèque) et multiples de sociétés comparables (valeur relative). L'écart avec le prix actuel donne le potentiel."],
[/Zones d'intervention/i,"Niveaux de prix où acheter, renforcer ou alléger, calculés à partir de la valeur estimée et d'une marge de sécurité."],
[/^7\. Comparables|Comparables du narratif|^Comparables/i,"Sociétés cotées proches par activité et taille, avec leurs multiples (VE/EBITDA, PER, VE/CA). Elles servent de référence pour juger si le titre est cher ou bon marché."],
[/Sources et traçabilité|Dossier sourcing|Origine de chaque chiffre|Bibliographie/i,"Liste des sources de chaque chiffre avec la date de consultation. Une donnée sans source est signalée comme hypothèse."],
[/Bilan et flux de trésorerie/i,"Structure du bilan (actifs, dette, capitaux propres) et flux de trésorerie disponible (FCF) : l'argent réellement produit après investissements."],
[/Calendrier des catalyseurs/i,"Événements à venir qui peuvent faire bouger le cours (résultats, décisions réglementaires, lancements) et les risques dont l'impact serait disproportionné."],
[/Double mapping|Mapping des sociétés de l'industrie|Mapping 2/i,"Positionnement des sociétés de l'industrie sur deux axes (par exemple croissance et rentabilité). En haut à droite : les meilleures opportunités."],
[/Mapping 1 : marché global|Mapping 1 : le marché|Mapping des industries cotées|Toutes les industries/i,"Toutes les industries cotées placées selon leur attractivité (croissance, marges, valorisation). Le tableau classe les industries de la meilleure à la moins bonne affaire."],
[/Quadrant dynamique/i,"Les actifs placés selon deux indicateurs choisis. Le quadrant indique la situation : fort et en amélioration, fort mais en baisse, faible, en reprise."],
[/Notes sectorielles/i,"Note de 1 à 5 par secteur sur la liquidité, la cyclicité et d'autres critères, utilisée par le sélecteur."],
[/Marché par zone/i,"Taille du marché du projet par zone géographique, avec sa source. Base de calcul du marché adressable."],
[/Dossier construit par l'étude de marché|Dossier en cours de complétion|Étude de marché en cours/i,"État de la complétion automatique : ce que l'étude de marché a rempli, ce qui reste à confirmer et les sources lues."],
[/Fiche de renseignements|Fiche marque et marché/i,"Les informations de base du projet (niche, cible, prix, concurrents, budget). Générées par l'étude de marché, elles alimentent tout le dossier."],
[/Historique du marché/i,"Taille du marché sur les dernières années, en valeur et en volume quand c'est publié. Sert à calculer la croissance historique."],
[/Saisonnalité/i,"Répartition des ventes du secteur par mois, en % du total annuel. Permet de prévoir les mois forts et faibles de trésorerie."],
[/Concentration géographique/i,"Part du marché réalisée dans chaque région. Montre où se trouvent les clients."],
[/Villes clés/i,"Villes où se concentrent les clients cibles, avec leur nombre estimé quand il est publié."],
[/Extension Europe/i,"Pays envisagés pour une expansion, avec la taille de leur marché et la phase prévue."],
[/Repères financiers du secteur|Structure de marge|Fonds de roulement/i,"Ratios moyens des sociétés cotées du secteur (marges, multiples, besoin en fonds de roulement), source Damodaran. Ils servent à vérifier que les hypothèses du projet sont réalistes."],
[/Porter/i,"Les 5 forces qui déterminent la rentabilité d'un secteur : rivalité, nouveaux entrants, substituts, pouvoir des clients et des fournisseurs. Note de 1 (faible) à 5 (forte)."],
[/PESTEL/i,"Facteurs externes : politiques, économiques, sociologiques, technologiques, écologiques et légaux qui peuvent aider ou freiner le projet."],
[/SWOT/i,"Forces et faiblesses internes, opportunités et menaces externes, en une grille."],
[/Concurrents|concurrentielle|Cartographie intégrale/i,"Les concurrents identifiés, leurs prix, leurs parts de marché quand elles sont publiées et leur positionnement."],
[/Personas|Psychologie client|Fiche d'identité du client|clientèle/i,"Profil détaillé des clients visés : qui ils sont, ce qu'ils achètent, pourquoi, et ce qui les freine."],
[/4P|Mix marketing/i,"Produit, prix, distribution et communication : les quatre décisions marketing du projet."],
[/Van Westendorp|prix psychologique/i,"Méthode qui fixe la fourchette de prix acceptable : trop cher, cher, bonne affaire, trop bon marché."],
[/TAM, SAM, SOM|Marché adressable/i,"TAM : marché total. SAM : la part accessible avec votre offre et vos zones. SOM : la part que vous pouvez réellement prendre."],
[/Compte de résultat/i,"Chiffre d'affaires, charges et résultat prévus chaque année."],
[/Bilan prévisionnel/i,"Ce que l'entreprise possède et doit à la fin de chaque année prévue."],
[/Plan de financement/i,"Besoins (investissements, fonds de roulement) et ressources (apports, emprunts, subventions) année par année."],
[/Trésorerie/i,"Entrées et sorties d'argent par période. Montre si la caisse reste positive."],
[/Seuil de rentabilité/i,"Chiffre d'affaires à partir duquel le projet couvre toutes ses charges, et la date prévue pour l'atteindre."],
[/Unit economics/i,"Rentabilité par client : coût d'acquisition (CAC), valeur sur la durée de vie (LTV) et délai de récupération."],
[/Besoin en fonds de roulement/i,"Argent immobilisé par l'activité courante : stocks et délais de paiement clients moins délais fournisseurs."],
[/Scénarios|Sensibilités|Stress test/i,"Résultats si les hypothèses changent (pessimiste, central, optimiste) et impact de chaque variable clé."],
[/Pourquoi on y va|Pourquoi on n'y va pas|Go \/ No-Go/i,"Arguments pour et contre l'investissement, et le verdict qui en découle."],
[/Registre des hypothèses|Hypothèses/i,"Toutes les hypothèses du modèle avec leur source. Celles sans source sont à confirmer."],
[/Performance du compte|Performances par horizon|Rendements calendaires/i,"Rendement du compte ou de l'actif sur différentes périodes."],
[/Positions/i,"Positions actuellement ouvertes, avec leur taille et leur résultat latent."],
[/Exposition consolidée|Concentration et devises|Répartition/i,"Répartition du capital par actif, secteur et devise, pour repérer une concentration excessive."],
[/Tableau de décision/i,"Signaux du jour sur l'actif, calculés à partir des seuils du classeur : acheter, vendre ou attendre."],
[/Spreads, basis/i,"Écarts de prix entre contrats ou actifs et leur Z-score : un Z-score extrême signale un écart inhabituel."],
[/Inflation|Taux directeurs/i,"Données de prix et décisions des banques centrales, qui influencent les taux, le dollar et les actifs."],
[/WASDE/i,"Bilans offre et demande agricoles publiés chaque mois par le ministère américain de l'Agriculture (USDA)."],
[/Trade Copier/i,"Copie des positions d'un compte vers un autre et contrôle du risque associé."],
[/Grille de décision/i,"Critères pondérés utilisés pour noter les dossiers d'acquisition."],
[/Validation de l'entrée/i,"Contrôle final avant d'entrer sur le titre : prix, taille de position et risque maximal."],
[/Offre et dilution/i,"Nombre d'actions en circulation et son évolution : une hausse dilue les actionnaires existants."],
];
const tx=h=>[...h.childNodes].filter(n=>n.nodeType===3||(n.tagName==='SPAN'&&!/meta|tag|badge/.test(n.className||''))).map(n=>n.nodeType===3?n.textContent:(n.firstChild&&n.firstChild.nodeType===3?n.firstChild.textContent:'')).join(' ').replace(/\s+/g,' ').trim();
function explain(h){const t=tx(h);const r=H.find(x=>x[0].test(t));if(r)return{t,w:r[1]};
  const c=h.closest('.card');const n=c&&c.querySelector(':scope .note');const s=n&&n.textContent.replace(/\s+/g,' ').trim();
  return{t,w:s&&s.length>30?s.slice(0,320)+(s.length>320?'…':''):'Ce bloc présente « '+t+' ». Les chiffres affichés sont sourcés ou signalés comme hypothèses ; le crayon permet de les corriger.'};}
function add(){const M=document.getElementById('main');if(!M)return;M.querySelectorAll('.card > h2').forEach(h=>{if(h.querySelector(':scope .q64'))return;const t=tx(h);if(!t)return;
  const b=document.createElement('button');b.type='button';b.className='q64 noprint';b.textContent='?';b.setAttribute('aria-label','Explication du bloc');
  const first=h.firstElementChild&&h.firstElementChild.tagName==='SPAN'?h.firstElementChild:null;if(first)first.appendChild(b);else h.insertBefore(b,h.childNodes[1]||null);});}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.q64');const old=document.getElementById('qpop64');
  if(!b){if(old&&!e.target.closest('#qpop64'))old.remove();return;}e.preventDefault();e.stopPropagation();if(old){old.remove();if(old.dataset.k===String(b.dataset.k||''))return;}
  const h=b.closest('h2');const x=explain(h);const p=document.createElement('div');p.id='qpop64';b.dataset.k=b.dataset.k||String(Math.random());p.dataset.k=b.dataset.k;
  p.innerHTML=`<b>${esc(x.t)}</b><p>${esc(x.w)}</p>`;document.body.appendChild(p);const r=b.getBoundingClientRect();
  p.style.top=Math.min(innerHeight-p.offsetHeight-8,r.bottom+6)+'px';p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.left-10))+'px';},true);
addEventListener('scroll',()=>{const o=document.getElementById('qpop64');if(o)o.remove();},true);
{const _r=renderAll;renderAll=function(){const r=_r.apply(this,arguments);try{add();}catch(e){}return r;};}
{let q=0;const obs=new MutationObserver(()=>{if(!q)q=setTimeout(()=>{q=0;try{add();}catch(e){}},60);});const st=()=>{const M=document.getElementById('main');if(M){obs.observe(M,{childList:true,subtree:true});add();}else setTimeout(st,300);};st();}
const s=document.createElement('style');s.textContent=`
.q64{display:inline-flex;align-items:center;justify-content:center;width:17px;height:17px;margin-left:7px;border-radius:50%;border:1px solid var(--line2,#3F3F46);background:transparent;color:var(--mute,#A1A1AA);font:600 10.5px/1 var(--sans,system-ui);cursor:pointer;padding:0;vertical-align:middle;flex:none}
.q64:hover{color:var(--hi,#FAFAFA);border-color:var(--mute,#A1A1AA)}
#qpop64{position:fixed;z-index:9999;max-width:340px;background:#18181B;border:1px solid #3F3F46;border-radius:8px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.5);color:#E4E4E7;font-size:12.5px;line-height:1.5}
#qpop64 b{color:#FAFAFA;display:block;margin-bottom:4px;font-size:12.5px}#qpop64 p{margin:0}
@media print{.q64,#qpop64{display:none!important}}`;document.head.appendChild(s);
})();

/* v8.64 — 4. Fondamentaux historiques : la prévision N+1 (au moins) est toujours affichée, même sans consensus. */
{const _r=renderAll;renderAll=function(){try{if(ui.tab==='an'&&typeof ficheEst==='function'){const a=S.an.assets[ui.tk];if(a&&Array.isArray(a.y)&&a.y.length&&Array.isArray(a.rev)&&(!a.est||!a.est.y||!(a.est.rev||[]).some(v=>v!==null))){a.est=ficheEst(a,NaN);}}}catch(e){}return _r.apply(this,arguments);};}

/* v8.64 — 5. Titres couverts : ouvrir et supprimer chaque titre ; recherche approchante sur les 44 031 sociétés cotées
   (sans accents, fautes de frappe tolérées, noms usuels : Google, Facebook, Total, L'Oréal…). */
(()=>{
const nz=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’'`.,()\-&/]/g,' ').replace(/\b(inc|corp|corporation|co|ltd|limited|plc|sa|s a|se|ag|nv|n v|spa|group|groupe|holding|holdings|company|the)\b/g,' ').replace(/\s+/g,' ').trim();
const ALIAS={google:'GOOG',alphabet:'GOOG',facebook:'META',instagram:'META',whatsapp:'META',meta:'META',amazon:'AMZN',apple:'AAPL',microsoft:'MSFT',nvidia:'NVDA',tesla:'TSLA',netflix:'NFLX',berkshire:'BRK-B',buffett:'BRK-B',visa:'V',mastercard:'MA',coca:'KO','coca cola':'KO',pepsi:'PEP',mcdonald:'MCD',mcdonalds:'MCD',disney:'DIS',intel:'INTC',amd:'AMD',boeing:'BA',nike:'NKE',jpmorgan:'JPM','jp morgan':'JPM','goldman':'GS','morgan stanley':'MS',exxon:'XOM',chevron:'CVX',walmart:'WMT',costco:'COST',palantir:'PLTR',
  lvmh:'MC.PA','louis vuitton':'MC.PA',dior:'CDI.PA',hermes:'RMS.PA',kering:'KER.PA',gucci:'KER.PA',loreal:'OR.PA','l oreal':'OR.PA',total:'TTE.PA',totalenergies:'TTE.PA',airbus:'AIR.PA',safran:'SAF.PA',sanofi:'SAN.PA',bnp:'BNP.PA','bnp paribas':'BNP.PA',axa:'CS.PA','societe generale':'GLE.PA',socgen:'GLE.PA','credit agricole':'ACA.PA',danone:'BN.PA',orange:'ORA.PA',renault:'RNO.PA',stellantis:'STLAM.MI',peugeot:'STLAM.MI',michelin:'ML.PA',vinci:'DG.PA',schneider:'SU.PA','air liquide':'AI.PA',capgemini:'CAP.PA',thales:'HO.PA',dassault:'AM.PA',carrefour:'CA.PA',engie:'ENGI.PA',edf:'EDF.PA',veolia:'VIE.PA',ubisoft:'UBI.PA',
  asml:'ASML',sap:'SAP',siemens:'SIE.DE',volkswagen:'VOW3.DE',vw:'VOW3.DE',bmw:'BMW.DE',mercedes:'MBG.DE',adidas:'ADS.DE',puma:'PUM.DE',allianz:'ALV.DE',bayer:'BAYN.DE',basf:'BAS.DE',nestle:'NESN.SW',novartis:'NOVN.SW',roche:'ROG.SW',ubs:'UBSG.SW',shell:'SHEL',bp:'BP',unilever:'ULVR.L',hsbc:'HSBA.L',astrazeneca:'AZN',novo:'NVO','novo nordisk':'NVO',ferrari:'RACE',spotify:'SPOT',tsmc:'TSM',samsung:'005930.KS',toyota:'TM',sony:'SONY',alibaba:'BABA',tencent:'0700.HK',byd:'1211.HK'};
let IDX=null;function idx(){if(IDX&&IDX.length===UNIV.rows.length)return IDX;IDX=(typeof UNIV==='object'&&UNIV.rows||[]).map(r=>({sym:r[0],n:r[1],cap:r[5],nn:nz(r[1]),ns:r[0].toLowerCase()}));return IDX;}
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let mn=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));mn=Math.min(mn,c[j]);}if(mn>max)return max+1;p=c;}return p[b.length];}
function find(q){const n=nz(q),u=String(q||'').trim().toUpperCase();if(!n&&!u)return[];const out=new Map(),A=S.an.assets||{};
  const add=(sym,name,sc,cov,cap)=>{const o=out.get(sym);if(!o||o.sc<sc)out.set(sym,{sym,name,sc,cov,cap:cap??9});};
  Object.entries(A).forEach(([k,a])=>{const nn=nz(a.n),t=String(a.t||k).toUpperCase();let sc=0;if(t===u||k===u||t.split('.')[0]===u)sc=100;else if(nn.startsWith(n))sc=90;else if(nn.includes(n)||t.startsWith(u))sc=80;else if(n.length>3&&nn.split(' ').some(w=>lev(w,n,2)<=(n.length>6?2:1)))sc=60;if(sc)add(k,a.n,sc+20,true,0);});
  const al=ALIAS[n]||Object.entries(ALIAS).find(([k])=>n.length>=4&&k.startsWith(n))?.[1];if(al){const r=idx().find(x=>x.sym===al);if(r||A[al])add(al,r?r.n:(A[al].n||al),115,!!A[al],r?r.cap:0);}
  const ws=n.split(' ').filter(Boolean);
  for(const r of idx()){let sc=0;if(r.sym.toUpperCase()===u||r.sym.split('.')[0].toUpperCase()===u)sc=100;else if(r.nn.startsWith(n))sc=85;else if(ws.length&&ws.every(w=>r.nn.split(' ').some(x=>x.startsWith(w))))sc=75;else if(r.ns.startsWith(n.replace(/\s/g,''))&&n.length>=2)sc=65;
    if(sc)add(r.sym,r.n,sc-r.cap*2,!!A[r.sym],r.cap);}
  if(out.size<6&&n.length>=4){for(const r of idx()){if(r.cap>3)continue;const w0=r.nn.split(' ')[0]||'',lw=ws.slice().sort((x,y)=>y.length-x.length)[0]||n;if(lw.length<4)break;if(w0&&lev(w0,lw,lw.length>6?2:1)<=(lw.length>6?2:1))add(r.sym,r.n,50-r.cap*2,!!A[r.sym],r.cap);}}
  return[...out.values()].sort((a,b)=>b.sc-a.sc||a.cap-b.cap).slice(0,12);}
window.find64=find;
function open(sym){const A=S.an.assets||{};const k=A[sym]?sym:Object.keys(A).find(x=>A[x].t===sym);hide();
  if(k){ui.tab='an';ui.tk=k;ui.anX=null;renderAll();save();const m=document.getElementById('main');if(m)m.scrollTop=0;return;}
  if(typeof uvOpenCo==='function'){ui.tab='an';uvOpenCo(sym);}else{const q=document.getElementById('q');if(q)q.value=sym;doSearch();}}
function hide(){const d=document.getElementById('ta64');if(d)d.remove();}
let sel=0,cur=[];
function show(inp){const R=find(inp.value);cur=R;sel=0;let d=document.getElementById('ta64');if(!inp.value.trim()||!R.length){if(!R.length&&inp.value.trim().length>1){if(!d){d=document.createElement('div');d.id='ta64';document.body.appendChild(d);}d.innerHTML=!UNIV.ready?'<div class="ta-e">Lecture de l\'annuaire des sociétés…</div>':'<div class="ta-e">Aucune société proche. Essayez le ticker (ex. MC.PA) ou une autre orthographe.</div>';place(d,inp);}else hide();return;}
  if(!d){d=document.createElement('div');d.id='ta64';document.body.appendChild(d);}
  d.innerHTML=R.map((x,i)=>`<button type="button" class="ta-r${i===0?' on':''}" data-sym="${esc(x.sym)}"><b>${esc(x.sym)}</b><span>${esc(x.name)}</span>${x.cov?'<i>couvert</i>':''}</button>`).join('');place(d,inp);}
function place(d,inp){const r=inp.getBoundingClientRect();d.style.top=(r.bottom+4)+'px';d.style.left=r.left+'px';d.style.width=Math.max(r.width,380)+'px';}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='q')show(e.target);},true);
document.addEventListener('keydown',e=>{if(!(e.target&&e.target.id==='q'))return;const d=document.getElementById('ta64');if(!d||!cur.length)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+cur.length)%cur.length;d.querySelectorAll('.ta-r').forEach((b,i)=>b.classList.toggle('on',i===sel));}
  else if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();open(cur[sel].sym);e.target.value='';}
  else if(e.key==='Escape')hide();},true);
document.addEventListener('mousedown',e=>{const b=e.target.closest&&e.target.closest('#ta64 .ta-r');if(b){e.preventDefault();open(b.dataset.sym);const q=document.getElementById('q');if(q)q.value='';return;}if(!(e.target.closest&&e.target.closest('#ta64'))&&!(e.target.id==='q'))hide();},true);

/* ouvrir / supprimer dans « Titres couverts » */
function wl(){if(ui.tab!=='an')return;document.querySelectorAll('#side button.wl[data-act="tk"]').forEach(b=>{if(b.parentElement.classList.contains('wl64'))return;
  const w=document.createElement('div');w.className='wl64';b.parentElement.insertBefore(w,b);w.appendChild(b);
  w.insertAdjacentHTML('beforeend',`<span class="wl64-a"><button type="button" class="wl64-o" data-o64="${esc(b.dataset.id)}" title="Ouvrir l'analyse" aria-label="Ouvrir">↗</button><button type="button" class="wl64-d" data-d64="${esc(b.dataset.id)}" title="Supprimer ce titre de la liste" aria-label="Supprimer">✕</button></span>`);});}
document.addEventListener('click',async e=>{const o=e.target.closest&&e.target.closest('[data-o64]'),d=e.target.closest&&e.target.closest('[data-d64]');
  if(o){e.preventDefault();e.stopPropagation();open(o.dataset.o64);}
  if(d){e.preventDefault();e.stopPropagation();const k=d.dataset.d64,a=S.an.assets[k];if(!a)return;
    if(!await dlgOk(`Retirer ${a.t||k} (${a.n||''}) des titres couverts ? La fiche reste en cache et peut être rouverte par la recherche.`))return;
    delete S.an.assets[k];if(ui.tk===k)ui.tk=Object.keys(S.an.assets)[0]||null;save();renderAll();toast(`${a.t||k} retiré des titres couverts`);}},true);
{const _r=renderAll;renderAll=function(){const r=_r.apply(this,arguments);try{wl();}catch(e){}return r;};}
const s=document.createElement('style');s.textContent=`
#ta64{position:fixed;z-index:9998;max-height:360px;overflow:auto;background:#18181B;border:1px solid #3F3F46;border-radius:8px;box-shadow:0 12px 32px rgba(0,0,0,.55);padding:4px}
#ta64 .ta-r{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:transparent;border:0;border-radius:6px;padding:7px 9px;color:#E4E4E7;cursor:pointer;font-size:12.5px}
#ta64 .ta-r b{font:600 12px var(--mono,ui-monospace);color:#FAFAFA;min-width:74px}#ta64 .ta-r span{flex:1;color:#A1A1AA;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ta64 .ta-r i{font-style:normal;font-size:10.5px;color:#22C55E;border:1px solid rgba(34,197,94,.4);border-radius:4px;padding:1px 5px}
#ta64 .ta-r.on,#ta64 .ta-r:hover{background:#27272A}#ta64 .ta-e{padding:9px 10px;color:#A1A1AA;font-size:12.5px}
.wl64{position:relative}.wl64>.wl{width:100%}
.wl64-a{position:absolute;right:4px;top:50%;transform:translateY(-50%);display:none;gap:3px;background:var(--pane,#111113);padding:2px;border-radius:6px}
.wl64:hover .wl64-a,.wl64:focus-within .wl64-a{display:flex}
.wl64-a button{width:22px;height:22px;border-radius:5px;border:1px solid var(--line2,#3F3F46);background:#18181B;color:#A1A1AA;cursor:pointer;font-size:11px;padding:0}
.wl64-a .wl64-d:hover{color:#EF4444;border-color:#EF4444}.wl64-a .wl64-o:hover{color:#FAFAFA}
@media (hover:none){.wl64-a{display:flex}}`;document.head.appendChild(s);
})();

/* v8.64 — 6. Dossier LBO : cibles = business plans (tous les dossiers) et sociétés non cotées du mapping, aucun titre coté.
   Passage en 1 clic d'une société du mapping (ou d'un business plan) vers son dossier LBO ; un dossier existant est rouvert, pas dupliqué. */
(()=>{
const nc=()=>(S.sc&&S.sc.list||[]).filter(c=>!c.lead&&c.fund!=='Coté');
lboSrcOpts=function(cur){const o=(v,l)=>`<option value="${esc(v)}"${v===cur?' selected':''}>${esc(l)}</option>`;
  const B=(S.prj&&S.prj.bp||[]).filter(p=>p&&p.name),N=nc();
  return(B.length?`<optgroup label="Business plans">${B.map(p=>o('bpp:'+p.id,p.name+' (business plan)')).join('')}</optgroup>`:`<optgroup label="Business plan">${o('bp',(S.bp.name||'Projet')+' (business plan)')}</optgroup>`)
    +`<optgroup label="Sociétés non cotées (mapping)">${N.length?N.map(c=>o('sc:'+c.id,c.n+(c.ebm>0?'':' (EBITDA négatif)'))).join(''):'<option disabled>Aucune : créez-en une dans le mapping non coté</option>'}</optgroup>`;};
const _t=lboTarget;lboTarget=function(src){const[type,id]=String(src).split(':');
  if(type==='an')return null;
  if(type==='bpp'){const p=(S.prj.bp||[]).find(x=>x.id===id);if(!p)return null;if(p.id===ui.prj_bp)return _t('bp');const v=(p.versions||[]).find(x=>x.id===p.cur)||(p.versions||[])[0];if(!v||!v.data)return null;
    const keep=S.bp;try{S.bp=clone(v.data);return _t('bp');}finally{S.bp=keep;}}
  return _t.apply(this,arguments);};
const _n=lboNew;lboNew=function(src){src=String(src||'');if(src==='bp'&&ui.prj_bp)src='bpp:'+ui.prj_bp;
  const ex=(S.lbo&&S.lbo.list||[]).find(d=>d.src===src||(src.startsWith('bpp:')&&d.src==='bp'&&src==='bpp:'+ui.prj_bp));if(ex){S.lbo.cur=ex.id;return ex;}
  return _n.call(this,src);};
/* cible par défaut du sélecteur LBO : jamais un titre coté */
{const _r=renderAll;renderAll=function(){try{if(ui.tab==='lbo'){const s=String(ui.lboSrc||'');if(!s||s.startsWith('an:')||(s.startsWith('sc:')&&!nc().some(c=>'sc:'+c.id===s))){const B=(S.prj&&S.prj.bp||[])[0],N=nc()[0];ui.lboSrc=B?'bpp:'+B.id:N?'sc:'+N.id:'bp';}}}catch(e){}return _r.apply(this,arguments);};}
/* bouton « Dossier LBO » sur chaque société non cotée du mapping 2, et sur chaque dossier business plan */
function btns(){if(ui.tab!=='sc')return;const m2=document.getElementById('nc-m2');if(!m2||m2.querySelector('.lbo64'))return;const ind=ui.ncInd;
  const L=nc().filter(c=>typeof ncInd!=='function'||ncInd(c)===ind);if(!L.length)return;
  m2.insertAdjacentHTML('beforeend',`<div class="lbo64 noprint"><span class="meta">Passer en dossier LBO :</span>${L.map(c=>`<button class="btn sm" data-act="lbogen" data-id="sc:${esc(c.id)}">${esc(c.n)} → LBO</button>`).join('')}</div>`);}
{const _r=renderAll;renderAll=function(){const r=_r.apply(this,arguments);try{btns();}catch(e){}return r;};}
{let q=0;const o=new MutationObserver(()=>{if(!q)q=setTimeout(()=>{q=0;try{btns();}catch(e){}},80);});const st=()=>{const M=document.getElementById('main');if(M)o.observe(M,{childList:true,subtree:true});else setTimeout(st,300);};st();}
const s=document.createElement('style');s.textContent='.lbo64{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}';document.head.appendChild(s);
})();

/* v8.64 — 7. Mapping 1 (marché global, toutes les industries) : tableau classé de la meilleure à la moins bonne affaire à côté
   du graphique (hauteur fixe, défilement interne). Un clic sur une industrie affiche tout : Mapping 2, étude de marché en 1 clic,
   analyse financière des sociétés cotées de l'industrie en 1 clic. */
(()=>{
if(typeof ncM1!=='function')return;
const rk=(arr,v,asc)=>{const s=arr.filter(isFinite).sort((a,b)=>a-b);const i=s.findIndex(x=>x>=v);const p=(i<0?s.length:i)/Math.max(1,s.length-1);return asc?1-p:p;};
const _m1=ncM1;ncM1=function(){const h=_m1.apply(this,arguments);try{
  const yk=ui.ncY==='opm'?'opm':'g5',yl=yk==='g5'?'Crois. BPA 5 ans':'Marge op.';
  const In=UNIV.ind.map((d,i)=>({d,i})).filter(x=>isFinite(x.d.eve)&&x.d.eve>0&&x.d.eve<80&&isFinite(x.d[yk]));
  const E=In.map(x=>x.d.eve),Y=In.map(x=>x.d[yk]);
  const R=In.map(x=>({...x,sc:Math.round((rk(E,x.d.eve,true)*0.5+rk(Y,x.d[yk],false)*0.5)*100)})).sort((a,b)=>b.sc-a.sc);
  const tb=`<div class="m1t64"><table class="tbl"><thead><tr><th>#</th><th>Industrie</th><th class="n">VE/EBITDA</th><th class="n">${yl}</th><th class="n">Score</th></tr></thead><tbody>${R.map((x,j)=>`<tr class="${x.i===ui.ncInd?'on':''}" data-act="ncind" data-id="${x.i}" title="${esc(x.d.fs)}"><td class="meta">${j+1}</td><td>${esc(x.d.fi)}</td><td class="n">${nf(x.d.eve,1)}×</td><td class="n ${x.d[yk]>=0?'up':'down'}">${nf(x.d[yk],1)} %</td><td class="n"><span class="sc64" style="background:hsl(${Math.round(x.sc*1.2)},60%,22%);color:hsl(${Math.round(x.sc*1.2)},70%,70%)">${x.sc}</span></td></tr>`).join('')}</tbody></table></div>`;
  return h.replace(/<div class="mmwrap">([\s\S]*?)<\/div>\s*<p class="note">/,(m,svg)=>`<div class="m1g64"><div class="mmwrap">${svg}</div>${tb}</div><p class="note">Score : 50 % valorisation (VE/EBITDA bas = mieux) et 50 % ${yk==='g5'?'croissance du BPA':'marge opérationnelle'} (haut = mieux), en rang parmi les ${In.length} industries. `);
}catch(e){return h;}};

/* actions de l'industrie choisie */
function act(){if(ui.tab!=='sc'||ui.ncInd===undefined||ui.ncInd===null)return;const m2=document.getElementById('nc-m2'),d=UNIV.ind[ui.ncInd];if(!m2||!d||m2.querySelector('.ia64'))return;
  const seen=new Set(),co=UNIV.rows.filter(r=>r[2]===ui.ncInd&&!/Depositary|Preferred|Pref\b|Notes|Warrant|Debenture|Units?\b|Rights?\b|% /i.test(r[1])).sort((a,b)=>a[5]-b[5]).filter(r=>{const k=String(r[1]).toLowerCase().replace(/[^a-z]/g,'').slice(0,14);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,10);
  m2.insertAdjacentHTML('afterbegin',`<div class="ia64 noprint"><div class="ia64-h"><b>${esc(d.fi)}</b><span class="meta">${esc(d.fs)} · VE/EBITDA ${nf(d.eve,1)}× · marge op. ${nf(d.opm,1)} % · croissance BPA 5 ans ${nf(d.g5,1)} %</span>
    <button class="btn sm pri" data-a64="mkt" data-id="${ui.ncInd}">Étude de marché de l'industrie</button></div>
    ${co.length?`<div class="ia64-c"><span class="meta">Analyse financière en 1 clic :</span>${co.map(r=>`<button class="btn sm" data-a64="an" data-id="${esc(r[0])}" title="${esc(r[1])}">${esc(r[0])} <span class="meta">${esc(String(r[1]).slice(0,22))}</span></button>`).join('')}</div>`:''}</div>`);}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a64]');if(!b)return;e.preventDefault();
  if(b.dataset.a64==='an'){ui.tab='an';if(typeof uvOpenCo==='function')uvOpenCo(b.dataset.id);else{renderAll();}return;}
  if(b.dataset.a64==='mkt'){const d=UNIV.ind[+b.dataset.id];if(!d)return;const name='Étude de marché : '+d.fi;
    const ex=(S.prj.bp||[]).find(p=>p.name===name);if(ex&&typeof prjOpen==='function'){prjOpen('bp',ex.id);ui.tab='bp';renderAll();save();return;}
    prjInit();const D=clone(DEF.bp);Object.assign(D,{name,sector:'saas',secLbl:d.fi,secOther:d.fi,zone:'eu',zones:['Union européenne'],startY:new Date().getFullYear()+1,summary:`Étude du marché de l'industrie ${d.fi} (${d.fs}).`,edge:'',team:[]});
    const map=typeof BP_SEC_MAP==='object'?BP_SEC_MAP:{};if(map[d.fi])D.sector=map[d.fi];
    delete D.mkt;delete D.mktAI;delete D.tamOv;delete D.cagrOv;
    const ver={id:uid('v'),label:'Version A',date:new Date().toISOString(),note:'Créé depuis le mapping',data:clone(D)};ver.dd=ver.date.slice(0,10);
    const p={id:uid('p'),name,folder:'Mapping',created:today(),versions:[ver],cur:ver.id};S.prj.bp.unshift(p);ui.prj_bp=p.id;S.bp=clone(D);S.bpStarted=true;ui.bpNew=false;ui.tab='bp';save();renderAll();
    toast('Étude de marché lancée : '+d.fi);setTimeout(()=>{try{rsMarket('recalc');}catch(e){}},300);}},true);
{const _r=renderAll;renderAll=function(){const r=_r.apply(this,arguments);try{act();}catch(e){}return r;};}
{let q=0;const o=new MutationObserver(()=>{if(!q)q=setTimeout(()=>{q=0;try{act();}catch(e){}},80);});const st=()=>{const M=document.getElementById('main');if(M)o.observe(M,{childList:true,subtree:true});else setTimeout(st,300);};st();}
const s=document.createElement('style');s.textContent=`
.m1g64{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px;align-items:start}
.m1t64{height:460px;overflow:auto;border:1px solid var(--line,#27272A);border-radius:6px}
.m1t64 thead th{position:sticky;top:0;background:var(--pane,#111113);z-index:1}
.m1t64 tbody tr{cursor:pointer}.m1t64 tbody tr:hover td{background:var(--hover,#18181B)}.m1t64 tr.on td{background:var(--accentbg)}
.sc64{display:inline-block;min-width:30px;text-align:center;border-radius:4px;padding:1px 4px;font-weight:600}
.ia64{border:1px solid var(--line,#27272A);border-radius:8px;padding:10px 12px;margin:0 0 12px;background:var(--raised,#18181B)}
.ia64-h{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.ia64-h .btn{margin-left:auto}
.ia64-c{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}
@media (max-width:900px){.m1g64{grid-template-columns:1fr}.m1t64{height:340px}}
@media print{.m1t64{height:auto;overflow:visible}}`;document.head.appendChild(s);
})();
