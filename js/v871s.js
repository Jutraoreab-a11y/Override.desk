/* ============ v8.71 (3/3) : cohérence du dossier après une étude ============
   1. TAM : la valeur affichée est celle de la source citée (même année, même taux de change), pas une reconversion au taux du jour.
   2. Prix : si le prix de la fiche et le panier moyen du modèle se contredisent, le dossier le dit et propose le choix. Rien n'est changé sans clic. */
(function(){
const px=b=>{const m=String((b&&b.ident&&b.ident.prix)||'').replace(/\s/g,'').match(/(\d+(?:[.,]\d+)?)€/);return m?+m[1].replace(',','.'):NaN;};
window.fichePx71=px;
const _r=renderAll;renderAll=function(){try{const b=S.bp,H=b&&b.mkt&&b.mkt.hist,l=H&&H[H.length-1];
  if(b&&b.corr65&&!(b.usr71&&b.usr71.tamOv)&&l&&+l.v>0&&+b.tamOv>0&&+b.tamOv!==+l.v&&Math.abs(b.tamOv/l.v-1)<.08){b.tamOv=+l.v;save();}}catch(e){console.error('v871s',e);}
  return _r.apply(this,arguments);};
const _b=renderBP;renderBP=function(){const r=_b.apply(this,arguments);try{const b=S.bp,P=document.getElementById('p-bp'),g=P&&P.querySelector('#bp-s1 .grid'),v=px(b);
  if(g&&bpEc(b)&&v>0&&+b.aov>0&&Math.abs(v/b.aov-1)>.05&&b.pxOk71!==v+'/'+b.aov&&!g.querySelector('#px71'))
    g.insertAdjacentHTML('afterbegin',`<div class="card s12" id="px71"><h2><span>Deux prix se contredisent</span><span class="tag am">À trancher</span></h2><p class="note" style="margin:0 0 10px">La fiche annonce <b>${nf(v,2)} €</b>, le prévisionnel est calculé avec un panier moyen de <b>${nf(+b.aov,2)} €</b>. Le chiffre d'affaires de base ne change pas ; le nombre de clients, la marge par commande et le remboursement du coût d'acquisition changent.${(()=>{const c=bpCalc().cac,m=x=>x*(+b.gm||0)/100;return m(v)<c?` À ${nf(v,2)} €, une commande laisse ${nf(m(v),2)} € de marge brute pour ${nf(c,2)} € de coût d'acquisition : chaque nouveau client coûterait plus qu'il ne rapporte à la première commande.`:'';})()}</p>
      <div class="row noprint" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-px71="keep">Garder ${nf(+b.aov,2)} €</button><button class="btn sm" data-px71="use">Utiliser ${nf(v,2)} €</button></div></div>`);}catch(e){console.error('v871s',e);}return r;};
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-px71]');if(!t)return;const b=S.bp,v=px(b);
  if(t.dataset.px71==='use'){const n=v/b.aov;b.aov=v;b.priceRec=v;b.arpu=+(v*(+b.freq||1)/12).toFixed(4);if(+b.clients1>0)b.clients1=Math.round(b.clients1/n);
    b.just=b.just||{};b.just.arpu=`Panier moyen de ${nf(v,2)} € par commande (prix de la fiche), ${nf(+b.freq||1,0)} achat par client et par an.`;}
  else b.pxOk71=v+'/'+b.aov;
  if(window.EDIT71)EDIT71.act=Date.now();save();recalc();renderAll();toast(t.dataset.px71==='use'?`Panier moyen : ${nf(v,2)} €`:'Panier moyen conservé');});
})();
/* 3. SMEDE : zones, hypothèses et fiche complétées avec les sources déjà citées et les réponses de la fiche. Une case déjà remplie n'est jamais touchée. */
(function(){
const CMR='https://www.cognitivemarketresearch.com/regional-analysis/europe-boxing-equipment-market-report',FBI='https://www.fortunebusinessinsights.com/combat-sports-equipment-market-116097';
const vide=v=>v===null||v===undefined||String(v).trim()==='';
function fill71(b){if(!b||!/smede/i.test(b.name||'')||!b.corr65)return false;const I=b.ident||{},f2=!b.corr71i&&!!I.niche;if(b.corr71&&!f2)return false;const put=(o,k,v)=>{if(o&&vide(o[k])&&!vide(v))o[k]=v;};
  if(!b.corr71){const Z=b.mktZones=Array.isArray(b.mktZones)?b.mktZones:[],has=z=>Z.some(x=>String(x.zone||'').toLowerCase()===z&&+x.tam>0),add=o=>{const i=Z.findIndex(x=>String(x.zone||'').toLowerCase()===o.zone.toLowerCase());if(i>=0)Z.splice(i,1);Z.push(o);};
  if(!has('france'))add({zone:'France',tam:40.1,unit:'M',cur:'EUR',year:2025,cagr:5.7,hz:'',src:[{url:CMR,quote:'market size of USD 42.56 million in 2024'}],note:'Équipement de boxe seul ; 2025 calculé avec la croissance publiée, éditeur unique.'});
  if(!has('europe'))add({zone:'Europe',tam:3681,unit:'M',cur:'EUR',year:2025,cagr:5.32,hz:'',src:[{url:FBI,quote:'Europe reached USD 4.13 billion in 2025.'}],note:'Tous sports de combat, périmètre plus large que la boxe.'});
  const M=b.mkt=b.mkt||{},S0=M.sourcing=M.sourcing||[],fig='Écart entre éditeurs sur la taille du marché européen, 2025';
  if(!S0.some(x=>x.fig===fig))S0.push({grp:'Étude de marché',fig,val:'0,61 à 4,13 Md USD selon le périmètre',src:'Fortune Business Insights (tous sports de combat) contre PMR (équipement de fitness-combat) : prendre le TAM comme un ordre de grandeur haut',url:'https://pmarketresearch.com/?p=2303416',nat:'Publié',st:'am',how:'claude',at:new Date().toISOString()});
  b.corr71='2';}
  if(f2){const J=b.just=b.just||{};if(/seul/i.test(I.equipe||''))put(J,'hc','Aucun salarié prévu : fondateur seul (fiche de renseignements). Toute embauche est à ajouter au plan.');
  put(J,'bfr','0 jour côté clients : paiement comptant en ligne. 0 jour côté fournisseurs : hypothèse prudente, achat payé à la commande, à remplacer par les conditions réelles.');
  b.fiche=b.fiche||{};put(b,'whatSell',I.niche);put(b.fiche,'forWho',I.age?`Les débutants en boxe de ${I.age}`:'');put(b,'edge',I.edge);
  b.corr71i='1';}return true;}
const _r=renderAll;renderAll=function(){try{let c=fill71(S.bp);((S.prj&&S.prj.bp)||[]).forEach(p=>(p.versions||[]).forEach(v=>{if(v.data&&fill71(v.data))c=true;}));if(c)save();}catch(e){console.error('v871s fill',e);}return _r.apply(this,arguments);};
/* 4. lignes, colonnes et tuiles sans aucune donnée : masquées à la lecture, visibles en mode Override (sauf suivi du réalisé, à saisir) */
const E=t=>/^(—|-|–|non renseigné|non publié|en attente de l'étude|)$/i.test(String(t||'').replace(/\s+/g,' ').trim());
function hide71(){const P=document.getElementById('p-bp');if(!P||ui.edit)return;P.querySelectorAll('section.bps:not(#bp-s10):not(#bp-s0) table.tbl,#bpzones table').forEach(t=>{const B=t.tBodies[0];if(!B||!t.tHead||B.querySelector('input,textarea,select'))return;const R=[...B.rows].filter(r=>r.cells.length>1);
    R.forEach(r=>{if([...r.cells].slice(1).every(c=>E(c.textContent)))r.classList.add('e71');});
    const V=R.filter(r=>!r.classList.contains('e71')),H=t.tHead.rows[0];if(V.length&&H&&t.tHead.rows.length===1&&V.every(r=>r.cells.length===H.cells.length))for(let j=1;j<H.cells.length;j++)if(V.every(r=>E(r.cells[j].textContent)))[H,...R].forEach(r=>r.cells[j]&&r.cells[j].classList.add('e71'));});
  const M=(S.bp.mkt||{}).hist||[];if(M.length&&!M.some(x=>+x.q>0)){const c=[...P.querySelectorAll('.card')].find(c=>/^Historique du marché/.test((c.querySelector('h2')||{}).textContent||''));if(c){c.querySelectorAll('.stat').forEach(s=>{if(/^Volume/.test((s.querySelector('.k')||{}).textContent||''))s.classList.add('e71');});
      c.querySelectorAll('.legend span').forEach(s=>{if(/^Volume/.test(s.textContent.trim()))s.classList.add('e71');});if(M.length===1){c.querySelectorAll('.stat .d').forEach(d=>{if(/^—\s*sur un an/.test(d.textContent.trim()))d.textContent='un seul exercice publié gratuitement';});}}}
  P.querySelectorAll('section.bps:not(#bp-s10) .stat').forEach(s=>{const x=s.querySelector('.x');if(x&&E(x.textContent)&&!s.querySelector('input'))s.classList.add('e71');});}
const _b=renderBP;renderBP=function(){const r=_b.apply(this,arguments);try{hide71();setTimeout(hide71,60);}catch(e){console.error('v871s hide',e);}return r;};
const st=document.createElement('style');st.textContent='.e71{display:none!important}#p-bp td .fv>.mini.e66{display:inline-flex!important}#p-bp .bmq{background:transparent}#p-bp .bmq>div{box-shadow:0 0 0 1px var(--line)}';document.head.appendChild(st);
})();
