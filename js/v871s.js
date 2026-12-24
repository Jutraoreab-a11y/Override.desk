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
(function(){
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
