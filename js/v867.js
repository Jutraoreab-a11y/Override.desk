/* v8.67 — Business plan et étude de marché :
   1. E-commerce : plus aucun texte de prix mensuel ; panier moyen, marge unitaire, réachat et CAC seulement.
   2. Historique réel 2025 de SMEDE (CA 28 800 € déclaré) comme socle ; prévisionnel 2026-2030 ; financements réels affichés.
   3. Dossier des sources : colonne « Périmètre et fiabilité » (zone, catégorie, année, recoupement).
   4. Ordre de lecture : synthèse et repères réels, marché, demande, concurrence, offre et acquisition, projections, puis porteur et annexes.
   5. PDF A4 paysage, conteneurs déverrouillés, tableaux à largeur fixe, aucune coupure de ligne, carte ou graphique. */
(()=>{
/* ---------- 2. SMEDE : historique 2025 (une fois) ---------- */
function smede67(b){if(!b||!/smede/i.test(b.name||'')||b.corr67)return false;
  b.real=b.real||{};if(!(+b.real.rev>0)){b.real.y=2025;b.real.rev=28800;b.real.src=b.real.src||'CA 2025 déclaré par le porteur de projet, à justifier par les comptes ou l\'export de la boutique.';}
  b.startY=(+b.real.y||2025)+1;b.fiche=b.fiche||{};b.fiche.stade='actif';
  b.just=b.just||{};
  b.just.arpu='Panier moyen de 68 € par commande (prix du pack de la fiche), 1 achat par client et par an.';
  b.just.churn='25 % des clients rachètent dans l\'année ; 75 % des acheteurs uniques ne reviennent pas (Shopify, moyenne par cohorte).';
  b.corr67=new Date().toISOString();return true;}
function allBp(f){let ch=false;if(f(S.bp))ch=true;(S.prj&&S.prj.bp||[]).forEach(p=>(p.versions||[]).forEach(v=>{if(v.data){if(!v.data.name)v.data.name=p.name;if(f(v.data))ch=true;}}));return ch;}

/* ---------- 3. périmètre et fiabilité de chaque source ---------- */
function perim(x){const t=[x.fig,x.val,x.src,x.quote,x.title].join(' ');const z=/\bFrance|français|INSEE|\bFR\b/i.test(t)?'France':/Europe|\bUE\b|EU-27|européen/i.test(t)?'Europe (périmètre élargi)':/monde|mondial|global|world|worldwide/i.test(t)?'Monde (périmètre élargi)':'';
  const c=/combat|boxe|boxing|mma|martial|gant/i.test(t)?'':/sport/i.test(t)?'catégorie élargie : articles de sport':'';
  const y=(String(x.val||'')+' '+String(x.fig||'')+' '+String(x.src||'')).match(/20[0-3]\d/);
  const f={ok:x.quote?'recoupé (extrait cité)':'publié, extrait non contrôlé',am:'estimation non recoupée',calc:'calculé à partir des sources',hyp:'hypothèse utilisateur',ko:'aucune source'}[x.st]||'à vérifier';
  return [z,c,y?'année '+y[0]:''].filter(Boolean).join(' · ')+(z||c||y?' — ':'')+f;}
const _sr=srcRows;srcRows=function(){const rows=_sr.apply(this,arguments);rows.forEach(x=>{x.nat=perim(x);});
  try{const b=S.bp,R=b.real||{};if(+R.rev>0&&!rows.some(x=>x.fig==='Chiffre d\'affaires réel')){rows.unshift({grp:'Historique réel',fig:'Chiffre d\'affaires réel',val:big(+R.rev)+' en '+(R.y||''),src:R.src||'Déclaré par le porteur de projet',st:'hyp',nat:'Entreprise, exercice '+(R.y||'')+' — déclaré, à justifier'});}}catch(e){}
  return rows;};
const _sc=srcCard;srcCard=function(){return _sc.apply(this,arguments).replace(/<th>Nature<\/th>/g,'<th>Périmètre et fiabilité</th>').replace(/<th>Consultée le<\/th>/g,'<th>Consultée</th>');};

/* ---------- 2. carte des repères réels dans la synthèse ---------- */
function reals(){const P=document.getElementById('p-bp');if(!P)return;const c=P.querySelector('#real66'),s1=P.querySelector('#bp-s1 .grid');if(!c||!s1)return;
  const b=S.bp,fin=[['Apports en capital',+b.equity],['Subventions',+b.grant],['Emprunts',+b.loan],['Levée prévue',+b.raise]].filter(f=>f[1]>0);
  const h=c.querySelector('h2>span');if(h)h.innerHTML='Repères réels <span class="meta">historique N-1 et financements, socle du prévisionnel</span>';
  if(!c.querySelector('.fin67')){const p=document.createElement('p');p.className='note fin67';p.innerHTML=fin.length?'Financements du projet : '+fin.map(f=>`${f[0]} ${big(f[1])}`).join(' · ')+'.':'Financements du projet : aucun apport, subvention ou emprunt saisi dans les paramètres de structure.';c.appendChild(p);}
  const tag=c.querySelector('h2 .tag.ok');if(tag&&/déclaré/i.test((b.real||{}).src||''))tag.outerHTML='<span class="tag am">Déclaré, à justifier</span>';
  if(c.parentElement!==s1)s1.insertBefore(c,s1.children[1]||null);}

/* ---------- 4. ordre de lecture et titres ---------- */
const TIT={1:'Synthèse et repères réels',2:'Marché, périmètres et saisonnalité',3:'Demande et personas',4:'Concurrence et positionnement',5:'Offre, prix et acquisition',6:'Stratégie commerciale et plan de lancement'};
function order(){const P=document.getElementById('p-bp');if(!P)return;Object.entries(TIT).forEach(([k,t])=>{const h=P.querySelector(`#bp-s${k} .bph h2`);if(h)h.textContent=t;});
  const team=P.querySelector('#bp-s7'),annex=P.querySelector('#bp-s12');if(team&&annex&&!team.dataset.o67){const pt=team.previousElementSibling;const par=annex.parentElement;
    if(pt&&pt.classList.contains('bpart'))par.insertBefore(pt,annex);par.insertBefore(team,annex);team.dataset.o67=1;}
  let i=0;P.querySelectorAll('section.bps').forEach(s=>{const n=s.querySelector('.bph .bpn');if(n&&s.id!=='bp-s0')n.textContent=String(++i).padStart(2,'0');});
  let j=0;P.querySelectorAll('.bpart>span').forEach(s=>{s.textContent='Partie '+(++j);});
  [...P.querySelectorAll('.verdict')].slice(1).forEach(v=>v.classList.add('e66'));}

/* ---------- 5. PDF A4 paysage ---------- */
const st=document.createElement('style');st.id='print67';st.textContent=`@media print{
  @page{size:A4 landscape;margin:10mm 12mm}
  @page:first{margin:0}
  html,body,#app,.app,.main,#main,#p-bp,section.bps{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;position:static!important}
  html,body,#app,.app,.main,#main{display:block!important;width:auto!important}
  header.top,nav.rail,#rail,aside.side,#side,.ai,#toast,.banner,.noprint,button,.pen,.q64,.fold42,select.f,input.f{display:none!important}
  #pcover64{height:190mm!important;width:273mm!important;margin:0 auto!important;break-after:page}
  #p-bp{zoom:.72!important;width:100%!important}
  #p-bp .bpart{break-inside:avoid!important;page-break-inside:avoid!important}
  #p-bp .bpart~.bpart{break-before:page!important;page-break-before:always!important}
  *,*::before,*::after{box-sizing:border-box!important}
  #p-bp .card,#p-bp .grid,#p-bp section.bps{max-width:100%!important}
  #p-bp .tw{overflow:visible!important;max-width:100%!important}
  #p-bp table{width:100%!important;max-width:100%!important;table-layout:fixed!important}
  #p-bp td,#p-bp th{overflow-wrap:anywhere!important;word-break:normal!important;white-space:normal!important}
  #p-bp td.n,#p-bp th.n{white-space:nowrap!important;overflow-wrap:normal!important}
  #p-bp svg,#p-bp canvas,#p-bp img{max-width:100%!important;height:auto}
  #p-bp tr,#p-bp thead,#p-bp svg,#p-bp canvas,#p-bp .stat,#p-bp .av66,#p-bp .verdict,#p-bp .gocard,#p-bp li{break-inside:avoid!important;page-break-inside:avoid!important}
  #p-bp h1,#p-bp h2,#p-bp h3,#p-bp .h3,#p-bp .bph,#p-bp .bpart,#p-bp .lb{break-after:avoid!important;page-break-after:avoid!important}
  #p-bp .grid{gap:6px!important}
  .src-t th:nth-child(5),.src-t td:nth-child(5),.src-t th:nth-child(6),.src-t td:nth-child(6){display:table-cell!important}
  .src-t th:nth-child(1){width:17%!important}.src-t th:nth-child(2){width:11%!important}.src-t th:nth-child(3){width:19%!important}.src-t th:nth-child(4){width:23%!important}.src-t th:nth-child(5){width:7%!important}.src-t th:nth-child(6){width:15%!important}.src-t th:nth-child(7){width:8%!important}
  .src-b{columns:2}}`;
document.head.appendChild(st);
window.addEventListener('beforeprint',()=>{try{order();reals();}catch(e){}});

{const _r=renderAll;renderAll=function(){try{if(allBp(smede67)){save();setTimeout(()=>toast('SMEDE : historique 2025 (CA 28 800 € déclaré) intégré comme base du prévisionnel 2026-2030'),600);}}catch(e){console.error('v867',e);}
  const r=_r.apply(this,arguments);try{if(ui.tab==='bp'){order();reals();if(window.hideEmpty66)hideEmpty66();}}catch(e){console.error('v867 rendu',e);}return r;};}
})();
