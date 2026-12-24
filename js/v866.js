/* v8.66 — Étude de marché et export PDF :
   1. Mode e-commerce / vente de produits : panier moyen (AOV), achats par an et taux de réachat annuel remplacent prix mensuel et churn mensuel.
   2. (retiré en v8.76 : une étude sert à décider d'un lancement, elle ne contient aucune vente passée).
   3. Saisonnalité : profil sport / e-commerce proposé comme hypothèse (jamais « Sourcé ») au lieu du 8,33 % plat.
   4. Statuts des sources : Sourcé, Hypothèse utilisateur, Non sourcé.
   5. Masquage des lignes et champs vides ou à zéro, à l'écran (hors édition) et dans le PDF.
   6. Gabarit PDF sombre : A4, marges 15 mm, pagination « Page X / Y », aucun bloc coupé, titres jamais isolés. */
(()=>{
const mFromY=a=>(1-Math.pow(1-clamp(a,0,99.9)/100,1/12))*100;

/* ---------- 1. synchronisation du mode e-commerce ---------- */
function sync(b){if(!b||typeof b!=='object')return false;let ch=false;
  if(!bpEc(b))return ch;
  if(!(+b.aov>0)){const v=+b.priceRec>0?+b.priceRec:Math.round((+b.arpu||0)*12*100)/100;if(v>0){b.aov=v;ch=true;}}
  if(!(+b.aov>0))return ch;   /* v8.76 : rien n'est posé tant que l'étude n'a pas trouvé de prix */
  if(!(+b.freq>0)){b.freq=1;ch=true;}
  if(b.rebuy==null||b.rebuy===''){const ch0=+b.churn>0?(b.churnUnit==='m'?100*(1-Math.pow(1-b.churn/100,12)):+b.churn):0,cy0=+b.churnY>0?+b.churnY:ch0,F=cy0>0;b.rebuy=F?Math.round((100-cy0)*10)/10:25;b.just=b.just||{};if(!F&&!String(b.just.churn||'').trim())b.just.churn='Hypothèse par défaut : 25 % des clients rachètent dans l\'année, à remplacer par un chiffre de l\'étude.';ch=true;}
  const arpu=+(b.aov*b.freq/12).toFixed(4),cy=clamp(100-(+b.rebuy||0),0.1,100),cm=+mFromY(cy).toFixed(4);
  if(+b.arpu!==arpu||+b.churnY!==cy||+b.churn!==cm||b.churnUnit!=='m'){b.arpu=arpu;b.churnY=cy;b.churn=cm;b.churnUnit='m';ch=true;}
  return ch;}

/* libellés du modèle selon le mode */
const R0=REG[0].slice(),R3=REG[3].slice();
const RE0=['Panier moyen et achats par an',()=>`${fld('bp.aov')}<em class="u">€ par commande</em><span class="mini">${fld('bp.freq')}<em class="u">achat(s) par an</em></span>`,'arpu',['bp.aov','bp.freq']];
const RE3=['Taux de réachat annuel',()=>`${fld('bp.rebuy')}<em class="u">% des clients rachètent dans l'année</em>`,'churn',['bp.rebuy']];
function regMode(){const e=S.bp&&bpEc(S.bp);[[0,e?RE0:R0],[3,e?RE3:R3]].forEach(([i,v])=>{REG[i].length=0;v.forEach(x=>REG[i].push(x));});}

/* remboursement du CAC : en vente de produits, couvert dès la 1re commande si la marge d'une commande dépasse le CAC */
const _c=bpCalc;bpCalc=function(){const r=_c.apply(this,arguments);try{const b=S.bp;if(bpEc(b)&&+b.aov>0){const m1=b.aov*b.gm/100;r.payback=r.cac<=m1?0:(r.cac/m1)*12/(+b.freq||1);}}catch(e){}return r;};

/* ---------- 3. saisonnalité sport / e-commerce (hypothèse) ---------- */
const SEAS_SPORT=[9,8,8,7.5,7,6.5,5,5.5,11,10,10.5,12];
const SEAS_TXT='Hypothèse : profil saisonnier sport / e-commerce (rentrée sept.-oct., fêtes nov.-déc., creux juil.-août), à remplacer par une courbe sourcée.';
function seas(b){const m=b&&b.mkt;if(!m||!(b.doss52&&b.doss52.at))return false;const s=(m.seas||[]).map(Number),flat=s.length!==12||s.every(v=>Math.abs(v-s[0])<0.01);
  const sport=b.sector==='sport'||/boxe|mma|combat|sport/i.test([b.secLbl,(b.fiche||{}).niche,b.name].join(' '));
  if(flat&&sport&&!/^Hypothèse : profil saisonnier/.test(m.srcSeas||'')&&(!m.srcSeas||/^Répartition uniforme/i.test(m.srcSeas))){m.seas=SEAS_SPORT.slice();m.srcSeas=SEAS_TXT;m.seasApply='true';return true;}
  return false;}

function allBp(f){let ch=false;if(f(S.bp))ch=true;(S.prj&&S.prj.bp||[]).forEach(p=>(p.versions||[]).forEach(v=>{if(v.data){if(!v.data.name)v.data.name=p.name;if(f(v.data))ch=true;}}));return ch;}

/* ---------- 4. statuts des sources ---------- */
Object.assign(SRC_ST,{ok:['ok','Sourcé'],calc:['ok','Sourcé (calcul)'],hyp:['am','Hypothèse utilisateur'],am:['ok','Sourcé, à confirmer'],ko:['ko','Non sourcé']});
const _sr=srcRows;srcRows=function(){const rows=_sr.apply(this,arguments);rows.forEach(x=>{const s=String(x.src||''),n=String(x.nat||'');
  if(/^Répartition uniforme/i.test(s)){x.st='ko';x.val=x.val||'8,33 % par mois';x.src='Non sourcé — répartition uniforme par défaut (8,33 %/mois)';}
  else if(/^Hypoth/i.test(s)||/Hypoth|Saisie/i.test(n)){x.st='hyp';}
  else if(x.st==='calc'){}
  else if(x.url||x.quote){x.st=x.quote?'ok':(x.st==='ko'?'am':x.st);}
  else if(!s.trim())x.st='ko';
  else if(x.st!=='ok')x.st='hyp';});
  return rows;};
const _sc=srcCard;srcCard=function(){const h=_sc.apply(this,arguments);try{const rows=srcRows(),n=k=>rows.filter(x=>k.includes(x.st)).length;
  return h.replace(/<div class="src-k">[\s\S]*?<\/div>/,`<div class="src-k"><span class="tag ok">${n(['ok','calc','am'])} sourcée(s)</span><span class="tag am">${n(['hyp'])} hypothèse(s) utilisateur</span><span class="tag ko">${n(['ko'])} non sourcée(s)</span></div>`)
    .replace(/<p class="note">Vérifié :[\s\S]*?<\/p>/,'<p class="note">Sourcé : chiffre publié ou calculé à partir de sources citées (lien et extrait). Hypothèse utilisateur : valeur posée par l\'analyste, à valider. Non sourcé : aucune source ; valeur par défaut à remplacer.</p>');}catch(e){return h;}};

/* ---------- 5. masquage des champs vides ---------- */
const EMPTY=/^(—|-|–|0|0[,.]0+|0\s*(%|€|k€|M€|j|mois|répondants?|clients?)|0[,.]0+\s*%|à renseigner.*|à saisir|à préciser|non renseigné.*|aucune?|n\/a|none|null|undefined)$/i;
const isE=t=>{t=String(t||'').replace(/\s+/g,' ').trim();return !t||EMPTY.test(t);};
function hideEmpty(root){root=root||document.getElementById('p-bp');if(!root)return;root.querySelectorAll('.e66').forEach(e=>e.classList.remove('e66'));if(ui.edit)return;
  const live=el=>!el.closest('.e66');
  root.querySelectorAll('tbody tr').forEach(tr=>{const td=[...tr.children].slice(1);if(td.length&&td.every(c=>!c.querySelector('input,select,textarea,svg,img')&&isE(c.innerText)))tr.classList.add('e66');});
  root.querySelectorAll('.tw').forEach(w=>{const rs=[...w.querySelectorAll('tbody tr')];if(rs.length&&rs.every(r=>r.classList.contains('e66')))w.classList.add('e66');});
  root.querySelectorAll('.pv').forEach(pv=>{if(isE(pv.innerText)){const h=pv.closest('.fld,label,.stat,.mini,td')||pv;if(h.tagName!=='TD')h.classList.add('e66');}});
  root.querySelectorAll('p').forEach(p=>{if(!p.closest('.note')&&!p.classList.contains('note')&&isE(p.innerText)){const h=p.parentElement;if(h&&h.querySelector(':scope>.lb')&&h.children.length<=2)h.classList.add('e66');else p.classList.add('e66');}});
  root.querySelectorAll('.card').forEach(c=>{if(c.id==='att76'||c.closest('#bp-sourcing'))return;
    const kids=[...c.children].filter(ch=>ch.tagName!=='H2'&&!ch.classList.contains('note')&&!ch.classList.contains('e66'));
    if(kids.some(ch=>ch.querySelector('svg:not(.ic):not(button svg),canvas,img')&&live(ch)))return;
    const txt=kids.map(ch=>{const k=ch.cloneNode(true);k.querySelectorAll('.e66,button,.meta,h3,.h3,.lb,th,.u,.tag').forEach(x=>x.remove());return k.textContent;}).join(' ')
      .replace(/à renseigner( dans la fiche)?|non renseigné\w*|à saisir|à préciser|aucune?\b|—|–/gi,' ');
    if(!/[A-Za-zÀ-ÿ]{3,}|[1-9]/.test(txt))c.classList.add('e66');});}
{const st=document.createElement('style');st.textContent=`.e66{display:none!important}`;document.head.appendChild(st);}

/* ---------- 6. gabarit PDF sombre paginé ---------- */
const PST=document.createElement('style');PST.id='print66';document.head.appendChild(PST);
function printCss(){const b=S.bp||{},t=String((ui.tab==='bp'?'Business plan · '+(b.name||''):'FOMO.DESK')).replace(/["\\]/g,'');
  PST.textContent=`@media print{
  @page{size:A4;margin:15mm 15mm 16mm 15mm;background:#09090B;
    @top-left{content:"${t}";font:7.5pt Inter,system-ui,sans-serif;color:#71717A;vertical-align:bottom;padding-bottom:3mm}
    @top-right{content:"FOMO.DESK";font:600 7.5pt Inter,system-ui,sans-serif;color:#71717A;letter-spacing:.6pt;vertical-align:bottom;padding-bottom:3mm}
    @bottom-center{content:"Page " counter(page) " / " counter(pages);font:7.5pt Inter,system-ui,sans-serif;color:#A1A1AA;vertical-align:top;padding-top:3mm}}
  @page:first{@top-left{content:none}@top-right{content:none}@bottom-center{content:none}}
  #pcover64{height:262mm!important;margin:0!important}
  body{font-size:9.2pt!important;line-height:1.38!important}
  .main{padding:0!important}.grid{gap:5px!important}
  .card{padding:8px 10px!important;margin:0!important}
  .card h2{font-size:10.5pt!important;margin:0 0 5px!important}
  h3,.h3{font-size:9pt!important;margin:6px 0 3px!important}
  .tbl{font-size:8pt!important}.tbl td,.tbl th{padding:2.5px 5px!important}
  .note{font-size:7.8pt!important;margin:3px 0!important}
  .bph{margin:6px 0 4px!important;padding:5px 8px!important}
  .av66,thead,tr,svg,canvas,figure,.stat,.kpi,.go-h,.go-k,.src-k,.fld,.cmt,.diag li,.gol li,.pv-a,.bph{break-inside:avoid!important;page-break-inside:avoid!important}
  .card:not(.av66),table:not(.av66),.grid,section.bps{break-inside:auto!important}
  .ph66{display:none!important}.tx66{color:transparent!important}
  .bpart{break-before:auto!important;page-break-before:auto!important;margin-top:6px!important}
  #p-bp{zoom:.8}
  #p-bp .card svg:not(.ic){max-height:58mm;width:auto;max-width:100%}
  .disc{margin-top:4mm!important;break-before:avoid}
  .src-t{table-layout:fixed;width:100%}.src-t th:nth-child(5),.src-t td:nth-child(5),.src-t th:nth-child(6),.src-t td:nth-child(6){display:none}
  .src-t th:nth-child(1){width:24%}.src-t th:nth-child(2){width:16%}.src-t th:nth-child(3){width:24%}.src-t th:nth-child(4){width:24%}.src-t th:nth-child(7){width:12%}
  .src-t td{font-size:7pt!important;word-break:break-word}.src-b{font-size:6.8pt!important;columns:2;column-gap:6mm}.src-b li{break-inside:avoid}
  .tw{overflow:visible!important}
  h1,h2,h3,h4,.h3,.bph,.lb,.card>h2{break-after:avoid!important;page-break-after:avoid!important}
  section.bps{break-before:auto}
  .pen,.noprint,.q64,button,.ai,select.f,input.f{display:none!important}
  .e66{display:none!important}}`;}
/* marquage avant impression : petits blocs insécables, sections sans données masquées, textes « non renseigné » effacés */
function prep(){const P=document.getElementById('p-bp');if(!P)return;P.querySelectorAll('.av66,.ph66,.tx66').forEach(e=>e.classList.remove('av66','ph66','tx66'));
  P.querySelectorAll('.card').forEach(c=>{if(c.offsetHeight&&c.offsetHeight<620)c.classList.add('av66');
    const td=[...c.querySelectorAll('tbody td')];if(td.length>=12&&td.filter(t=>isE(t.innerText)||/^non renseigné/i.test(t.innerText.trim())).length/td.length>=.45)c.classList.add('ph66');});
  P.querySelectorAll('table').forEach(t=>{if(t.querySelectorAll('tbody tr').length<=18)t.classList.add('av66');});
  [...P.querySelectorAll('.verdict')].slice(1).forEach(v=>v.classList.add('ph66'));
  P.querySelectorAll('section.bps').forEach(s=>{if(/Fiche de renseignements/i.test((s.querySelector('h2')||{}).textContent||''))s.classList.add('ph66');});
  P.querySelectorAll('td,.v,span.meta,em').forEach(e=>{if(!e.children.length&&/^(non renseigné\w*|à renseigner.*|à saisir|à préciser)$/i.test(e.textContent.trim()))e.classList.add('tx66');});}
window.addEventListener('beforeprint',()=>{try{printCss();hideEmpty();prep();}catch(e){}});
window.addEventListener('afterprint',()=>{try{hideEmpty();}catch(e){}});

/* ---------- branchements ---------- */
{const _r=renderAll;renderAll=function(){try{const a=allBp(sync),d=allBp(seas);regMode();if(a||d)save();}catch(e){console.error('v866',e);}
  const r=_r.apply(this,arguments);try{if(ui.tab==='bp'){hideEmpty();printCss();}}catch(e){console.error('v866 rendu',e);}return r;};}
window.hideEmpty66=hideEmpty;
})();
