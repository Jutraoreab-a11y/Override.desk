/* v8.69 — Audit :
   1. Matrice McKinsey (GE, 9 cases) dans l'étude de marché : attractivité du marché × position concurrentielle, verdict de viabilité.
   2. DXY réservé à l'or et à l'argent : jamais proposé, superposé ni noté sur Brent / WTI.
   3. Graphiques à plusieurs actifs : courbes en variation %, même fenêtre, légende et info-bulle communes.
   4. PDF : rubriques vides masquées, étiquettes de statut entières. */

/* ---------- 1. matrice McKinsey ---------- */
/* Une note de 1 à 5 par critère. Un critère sans donnée vaut null : affiché « À compléter », jamais compté. */
const MCK_MIN=60;   /* % du poids à renseigner sur chaque axe pour conclure */
const mckBand=(v,t)=>{if(v===null||v===undefined||!isFinite(v))return null;for(let i=0;i<t.length;i++)if(v>=t[i])return 5-i;return 5-t.length;};
function mckAxis(C){const W=C.reduce((a,c)=>a+c.w,0),K=C.filter(c=>c.s!==null),w=K.reduce((a,c)=>a+c.w,0);
  return{C,cov:W?w/W*100:0,score:w?K.reduce((a,c)=>a+c.w*c.s,0)/w:NaN};}
const mckLvl=s=>!isFinite(s)?null:s>=11/3?2:s>=7/3?1:0;   /* tiers égaux de l'échelle 1 à 5 */
const MCK_CELL=[   /* [attractivité][position] */
  [['ko','Se retirer'],['ko','Récolter puis sortir'],['am','Rentabiliser, sans investir']],
  [['ko','Limiter ou se spécialiser'],['am','Investir de façon sélective'],['ok','Investir et croître']],
  [['am','Se renforcer ou s\'abstenir'],['ok','Investir et croître'],['ok','Protéger la position']]];
function mckVerdict(att,pos){const a=mckLvl(att.score),p=mckLvl(pos.score);
  if(a===null||p===null||att.cov<MCK_MIN||pos.cov<MCK_MIN)return{a,p,st:'td',t:'DONNÉES INSUFFISANTES',act:`Il faut au moins ${MCK_MIN} % de chaque axe renseigné pour conclure`};
  const c=MCK_CELL[a][p];return{a,p,st:c[0],act:c[1],t:c[0]==='ok'?'MARCHÉ VIABLE':c[0]==='am'?'VIABLE SOUS CONDITIONS':'MARCHÉ NON VIABLE EN L\'ÉTAT'};}
function mckCalc(r){const b=S.bp,k=r.mk||mkCalc(r),SF=typeof DAMO==='object'?DAMO[b.sector]:null,n=v=>v===null||v===undefined||v===''||!isFinite(+v)?null:+v,p1=v=>v===null?'':nf(v,1);
  const po=(b.porter||[]).map(f=>+f.s).filter(v=>v>0),PO=po.length>=3?po.reduce((a,c)=>a+c,0)/po.length:null;
  const se=((b.mkt||{}).seas||[]).map(Number),sT=se.reduce((a,c)=>a+(c||0),0),mx=sT>0?Math.max(...se)/sT*100:null,seas=mx!==null&&mx>8.6?mx:null;   /* répartition uniforme = aucune information */
  const sam=r.sam>0?r.sam:null,cg=n(r.cagr),ebm=SF?n(SF.ebm):null;
  const att=mckAxis([
    {l:'Marché réellement accessible',w:25,s:mckBand(sam,[1e8,3e7,1e7,3e6]),v:sam?`SAM ${big(sam)}`:'',r:'SAM et non TAM, souvent d\'un périmètre plus large : 5 dès 100 M€, 4 dès 30 M€, 3 dès 10 M€, 2 dès 3 M€'},
    {l:'Croissance du marché',w:25,s:mckBand(cg,[10,5,2,0]),v:cg===null?'':`${pct(cg)} par an`,r:'5 dès 10 %, 4 dès 5 %, 3 dès 2 %, 2 dès 0 %'},
    {l:'Rentabilité du secteur',w:20,s:mckBand(ebm,[20,12,8,4]),v:ebm===null?'':`marge EBITDA ${pct(ebm)}`,r:'5 dès 20 %, 4 dès 12 %, 3 dès 8 %, 2 dès 4 %'},
    {l:'Intensité concurrentielle (Porter)',w:20,s:PO===null?null:clamp(6-PO,1,5),v:PO===null?'':`${p1(PO)} / 5`,r:'6 moins l\'intensité moyenne'},
    {l:'Régularité des ventes',w:10,s:seas===null?null:seas<=10?5:seas<=12.5?4:seas<=16?3:seas<=22?2:1,v:seas===null?'':`mois le plus fort : ${pct(seas)} de l'année`,r:'5 jusqu\'à 10 %, 4 jusqu\'à 12,5 %, 3 jusqu\'à 16 %, 2 jusqu\'à 22 %'}]);
  const lp=(k.proj||[])[(k.proj||[]).length-1],pdm=r.sam>0&&r.Y[r.H-1]?r.Y[r.H-1].rev/r.sam*100:lp?n(lp.sv):null;
  const gmS=r.s&&SECT[b.sector]?n(r.s.gm):null,dg=n(b.gm)>0&&gmS!==null?+b.gm-gmS:null,posSet=(b.comp||[]).filter(c=>String(c.n||'').trim()).length>=2&&n(b.py)>0?+b.py:null;
  const ra=r.cac>0?n(r.ratio):null,real=+((b.real||{}).rev)>0?+b.real.rev:null,bf=(b.tamis||{}).conc>0?+b.tamis.conc:null;
  const pos=mckAxis([
    {l:'Rentabilité par client (LTV / CAC)',w:30,s:mckBand(ra,[5,3,2,1]),v:ra===null?'':`${p1(ra)} ×`,r:'5 dès 5 ×, 4 dès 3 ×, 3 dès 2 ×, 2 dès 1 ×'},
    {l:'Marge brute face au secteur',w:20,s:mckBand(dg,[10,0,-10,-20]),v:dg===null?'':`${pct(+b.gm,0)} contre ${pct(gmS,0)}`,r:'5 dès +10 points, 4 à égalité, 3 dès −10, 2 dès −20'},
    {l:'Différenciation',w:20,s:mckBand(posSet,[80,60,40,20]),v:posSet===null?'':`${nf(posSet,0)} / 100`,r:'position sur la carte concurrentielle, par paliers de 20'},
    {l:'Part du marché accessible visée',w:15,s:mckBand(pdm,[10,5,1,.2]),v:pdm===null?'':`${pct(pdm,2)} du SAM en année ${r.H}`,r:'5 dès 10 %, 4 dès 5 %, 3 dès 1 %, 2 dès 0,2 %'},
    {l:'Ventes déjà réalisées',w:15,s:mckBand(real,[1e6,2.5e5,5e4,1]),v:real===null?'':`${big(real)} en ${esc(String((b.real||{}).y||'N-1'))}`,r:'5 dès 1 M€, 4 dès 250 k€, 3 dès 50 k€, 2 dès la première vente'}]);
  return{att,pos,v:mckVerdict(att,pos)};}
function mckSVG(M){const W=560,H=372,L=70,T=14,cw=156,ch=102,X=v=>L+(v-1)/4*cw*3,Y=v=>T+(5-v)/4*ch*3,F={ok:'rgba(16,185,129,.20)',am:'rgba(217,119,6,.20)',ko:'rgba(220,38,38,.18)'};
  let s=`<svg class="sc mck" viewBox="0 0 ${W} ${H}" role="img" aria-label="Matrice McKinsey : attractivité du marché et position concurrentielle">`;
  for(let a=2;a>=0;a--)for(let p=0;p<3;p++){const c=MCK_CELL[a][p],x=L+p*cw,y=T+(2-a)*ch,on=M.v.a===a&&M.v.p===p&&M.v.st!=='td',w=c[1].split(' '),h=Math.ceil(w.length/2),ln=c[1].length>20?[w.slice(0,h).join(' '),w.slice(h).join(' ')]:[c[1]];
    s+=`<rect x="${x+2}" y="${y+2}" width="${cw-4}" height="${ch-4}" rx="5" fill="${F[c[0]]}" stroke="${on?'#FAFAFA':'#27272A'}" stroke-width="${on?2:1}"/>`;
    const low=on&&Y(M.att.score)<y+ch*.55;ln.forEach((t,i)=>s+=`<text x="${x+10}" y="${(low?y+ch-12-(ln.length-1)*13:y+19)+i*13}" font-size="11" fill="${on?'#FAFAFA':'#A1A1AA'}" font-weight="${on?600:400}">${esc(t)}</text>`);}
  ['Forte','Moyenne','Faible'].forEach((t,i)=>s+=`<text x="${L-8}" y="${T+ch*i+ch/2+4}" font-size="11" fill="#A1A1AA" text-anchor="end">${t}</text>`);
  ['Faible','Moyenne','Forte'].forEach((t,i)=>s+=`<text x="${L+cw*i+cw/2}" y="${T+ch*3+17}" font-size="11" fill="#A1A1AA" text-anchor="middle">${t}</text>`);
  s+=`<text x="${L+cw*1.5}" y="${H-8}" font-size="11.5" fill="#D4D4D8" text-anchor="middle">Position concurrentielle</text><text transform="translate(12 ${T+ch*1.5}) rotate(-90)" font-size="11.5" fill="#D4D4D8" text-anchor="middle">Attractivité du marché</text>`;
  if(isFinite(M.att.score)&&isFinite(M.pos.score))s+=`<circle cx="${X(M.pos.score)}" cy="${Y(M.att.score)}" r="9" fill="#FAFAFA" stroke="#09090B" stroke-width="2"/><text x="${X(M.pos.score)+(M.pos.score>4?-14:14)}" y="${Y(M.att.score)+4}" font-size="12" font-weight="600" fill="#FAFAFA" text-anchor="${M.pos.score>4?'end':'start'}">${esc(S.bp.name||'Projet')}</text>`;
  return s+'</svg>';}
function mckCard(r){const M=mckCalc(r),tag=M.v.st==='td'?'am':M.v.st,miss=[...M.att.C,...M.pos.C].filter(c=>c.s===null).map(c=>c.l.toLowerCase());
  const tb=(t,A)=>`<h3 class="h3">${t} : ${isFinite(A.score)?nf(A.score,1)+' / 5':'à compléter'} <span class="meta">${nf(A.cov,0)} % renseigné</span></h3><div class="tw"><table class="tbl"><thead><tr><th>Critère</th><th>Mesure</th><th class="n">Poids</th><th class="n">Note</th></tr></thead><tbody>${A.C.map(c=>`<tr title="${esc(c.r)}"><td>${c.l}</td><td>${c.s===null?'<span class="meta">À compléter, non compté</span>':c.v}</td><td class="n">${c.w} %</td><td class="n">${c.s===null?'':'<b>'+nf(c.s,1)+'</b>'}</td></tr>`).join('')}</tbody></table></div>`;
  return`<div class="card s12" id="mck69"><h2><span>Matrice McKinsey <span class="meta">le marché est-il viable pour ce projet ?</span></span><span class="tag ${tag}">${M.v.t}</span></h2>
    <div class="mck-g"><div>${mckSVG(M)}<p class="mck-v ${tag}"><b>${M.v.t}</b> ${esc(M.v.act)}.</p></div><div>${tb('Attractivité du marché',M.att)}${tb('Position concurrentielle',M.pos)}</div></div>
    <p class="note">Notes de 1 à 5 calculées sur les données du dossier ; barème au survol de chaque ligne. Les poids et les seuils sont une convention de FOMO.DESK, pas une norme publiée.${miss.length?' À compléter : '+esc(miss.join(', '))+'.':''} La matrice juge le marché et la place du projet ; le financement est jugé à part, dans le verdict d'arbitrage.</p></div>`;}
function mckPut(){const P=document.getElementById('p-bp'),g=P&&P.querySelector('#bp-s4 .grid');if(!g)return;const o=P.querySelector('#mck69');if(o)o.remove();
  const r=bpCalc();if(!r.mk)r.mk=mkCalc(r);g.insertAdjacentHTML('afterbegin',mckCard(r));
  const s1=P.querySelector('#bp-s1 .grid');if(s1){const q=s1.querySelector('#mck69s');if(q)q.remove();const M=mckCalc(r);
    s1.insertAdjacentHTML('beforeend',`<div class="card s12" id="mck69s"><h2><span>Viabilité du marché <span class="meta">matrice McKinsey, détail en section Concurrence et positionnement</span></span><span class="tag ${M.v.st==='td'?'am':M.v.st}">${M.v.t}</span></h2><p class="v txt">Attractivité ${isFinite(M.att.score)?nf(M.att.score,1):'—'} / 5, position ${isFinite(M.pos.score)?nf(M.pos.score,1):'—'} / 5 : ${esc(M.v.act.replace(/^./,c=>c.toLowerCase()))}.</p></div>`);}}

/* ---------- 2. DXY : or et argent seulement ---------- */
const DXY_ASSETS=['gold','silver'];
const dxyOn=a=>DXY_ASSETS.includes(a);

(()=>{
/* ---------- 3. comparaisons en % par défaut (une fois par configuration, le bouton « Prix réels » reste possible) ---------- */
{const _mx=mktX;mktX=function(){const X=_mx.apply(this,arguments);if(ui.cmSilverPass||!X)return X;const a=ui.cmA||'brent';
  if(!X.init69){X.init69=1;if(a==='brent'&&X.main==='brent'&&!X.cmp.length)X.cmp=['wti'];if(X.cmp.length)X.b100=true;}
  if(X.cmp.includes(X.main)){X.cmp=X.cmp.filter(k=>k!==X.main);if(!X.cmp.length&&dxyOn(a))X.cmp=[X.main==='silver'?'gold':'silver'];}   /* un actif n'est jamais comparé à lui-même */
  if(!dxyOn(a)){X.cmp=X.cmp.filter(k=>k!=='dxy');if(X.main==='dxy')X.main='brent';}return X;};}

/* ---------- 4. PDF ---------- */
const VIDE=/^(|—|-|–|0|non renseigné\w*|à renseigner.*|à saisir|à préciser|n\.d\.)$/i;
const VIDE0=/^(|—|-|–|non renseigné\w*|à renseigner.*|à saisir|à préciser|n\.d\.)$/i;
function prep69(){const P=document.getElementById('p-bp');if(!P)return;P.querySelectorAll('.ph69').forEach(e=>e.classList.remove('ph69'));
  const hid=e=>e.closest('.e66,.ph66,.ph69,.noprint')!==null;
  P.querySelectorAll('.six>div,.swot>div').forEach(d=>{const c=d.cloneNode(true);c.querySelectorAll('h3,button,.pen,.meta,.noprint').forEach(x=>x.remove());if(VIDE.test(c.textContent.trim()))d.classList.add('ph69');});
  P.querySelectorAll('.six,.swot').forEach(g=>{if([...g.children].every(hid)){const c=g.closest('.card');if(c)c.classList.add('ph69');}});
  P.querySelectorAll('.stat').forEach(s=>{const x=s.querySelector('.x');if(x&&/^(|—|non renseigné\w*|à saisir|à préciser)$/i.test(x.textContent.trim()))s.classList.add('ph69');});
  P.querySelectorAll('.go-k>div').forEach(d=>{const x=d.querySelector('b');if(x&&VIDE0.test(x.textContent.trim()))d.classList.add('ph69');});
  /* rubriques « titre + champ » sans texte : le titre seul ne s'imprime pas */
  P.querySelectorAll('.card h3').forEach(h=>{const d=h.parentElement;if(d.tagName!=='DIV'||d.classList.contains('card')||[...d.querySelectorAll('svg,table,canvas,.stat')].some(x=>!x.closest('button')&&!x.classList.contains('ic')))return;const c=d.cloneNode(true);c.querySelectorAll('.e66,h3,.h3,.lb,.note,button,.meta,.u,.pen').forEach(x=>x.remove());if(VIDE0.test(c.textContent.trim()))d.classList.add('ph69');});
  /* tableau sans ligne, carte concurrentielle sans concurrent, volume de marché inconnu */
  P.querySelectorAll('.tw').forEach(w=>{const t=w.querySelector('table');if(t&&t.tHead&&![...t.tBodies].some(b=>[...b.rows].some(x=>!x.classList.contains('e66'))))w.classList.add('ph69');});
  if(!(S.bp.comp||[]).some(c=>String(c.n||'').trim()))P.querySelectorAll('.card').forEach(c=>{if(/^Carte concurrentielle/.test((c.querySelector('h2')||{}).textContent||''))c.classList.add('ph69');});
  P.querySelectorAll('.stat').forEach(e=>{if(/^Volume/.test((e.querySelector('.k')||{}).textContent||'')&&/^0?$/.test((e.querySelector('.x')||{}).textContent.trim()))e.classList.add('ph69');});
  const HID='.e66,.ph66,.ph69,.noprint';P.querySelectorAll('.card>div').forEach(w=>{const k=[...w.children];if(k.length&&k.every(e=>e.matches(HID)))w.classList.add('ph69');});
  P.querySelectorAll('.card').forEach(c=>{const k=[...c.children].filter(e=>e.tagName!=='H2'&&!e.classList.contains('note'));if(k.length&&k.every(e=>e.matches('.e66,.ph66,.ph69,.noprint')||(!e.textContent.trim()&&!e.querySelector('svg,canvas'))))c.classList.add('ph69');});
  /* colonnes entièrement vides */
  P.querySelectorAll('table').forEach(t=>{const h=t.tHead&&t.tHead.rows[0],R=[...t.tBodies].flatMap(b=>[...b.rows]).filter(x=>!x.classList.contains('e66'));if(!h||!R.length||R.some(x=>x.cells.length!==h.cells.length))return;
    for(let j=1;j<h.cells.length;j++)if(R.every(x=>!x.cells[j].querySelector('svg,img,input,select')&&VIDE0.test(x.cells[j].textContent.trim())))[h,...R].forEach(x=>x.cells[j].classList.add('ph69'));});
  /* une carte qui tient sur une page n'est jamais coupée (page utile ≈ 990 px à l'échelle d'impression) */
  P.querySelectorAll('.card').forEach(c=>{if(c.offsetHeight&&c.offsetHeight<960)c.classList.add('av66');});
  P.querySelectorAll('section.bps').forEach(s=>{const c=[...s.querySelectorAll('.card')];if(c.length&&c.every(hid))s.classList.add('ph69');});}
window.prep69=prep69;
window.addEventListener('beforeprint',()=>{try{prep69();}catch(e){console.error('v869 pdf',e);}});
const st=document.createElement('style');st.textContent=`.mck-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.mck-g svg{width:100%;height:auto;display:block}
@media(max-width:900px){.mck-g{grid-template-columns:minmax(0,1fr)}}
.mck-v{margin:8px 0 0;padding:9px 12px;border-left:3px solid var(--amber,#D97706);background:var(--raised,#18181B);color:var(--text,#D4D4D8)}.mck-v b{color:var(--hi,#FAFAFA);margin-right:6px}.mck-v.ok{border-color:var(--up,#10B981)}.mck-v.ko{border-color:var(--down,#DC2626)}
/* hauteur constante du bandeau d'alimentation : la progression s'affiche dans la ligne, sans pousser la page */
@media(min-width:901px){.afbar{flex-wrap:nowrap;height:46px;overflow:visible}.afbar .aft{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.afbar .afb,.afbar .hello{flex:none;white-space:nowrap}.afbar .fd-prog{flex:0 1 300px;margin:0;min-width:0}.afbar .fd-prog .meta{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px}
.afbar .afd{position:relative}.afbar .afd[open] ul{position:absolute;right:0;top:100%;z-index:9;background:#111113;border:1px solid #27272A;border-radius:6px;padding:10px 14px 10px 26px;width:340px;max-height:300px;overflow:auto;white-space:normal}}
#main{overflow-anchor:auto}
@media print{.ph69{display:none!important}.mck-g{grid-template-columns:1fr 1fr!important}#mck69{break-inside:avoid!important}
#p-bp .src-t th:nth-child(4),#p-bp .src-t td:nth-child(4){width:20%!important}#p-bp .src-t th:nth-child(7),#p-bp .src-t td:nth-child(7){width:11%!important}
#p-bp .src-t td.n,#p-bp .src-t th.n{white-space:normal!important;overflow-wrap:anywhere!important}#p-bp .fields:not(.one){grid-template-columns:repeat(auto-fit,minmax(200px,1fr))!important}.lwhint,.lwleg{display:none!important}#p-bp .mck{max-height:none!important}
#p-bp .tag{white-space:normal!important;height:auto!important;max-width:100%!important;overflow-wrap:break-word!important}}`;document.head.appendChild(st);

/* périmètre du TAM : la valeur SMEDE est celle du marché européen, le libellé ne doit pas dire « France » */
function tamZone(){const b=S.bp,P=document.getElementById('p-bp');if(!P||!((b.mkt||{}).sourcing||[]).some(x=>/^Marché européen/.test(x.fig||''))||!(+b.tamOv>0))return;
  P.querySelectorAll('.stat .k,.gocard li,.gocard td,.gocard b').forEach(e=>{if(/TAM/.test(e.textContent)&&/France/.test(e.textContent)&&!/Europe/.test(e.textContent))e.innerHTML=e.innerHTML.replace(/TAM France/,'TAM Europe (périmètre élargi)').replace(/\(France\)/,'(Europe, périmètre élargi)');});}

/* un volet redessiné seul (arrivée d'une donnée) garde ses bandeaux et ses rubriques : la page ne saute plus */
let ALL=0;
/* aucun dossier ouvert : pas de bandeau ajouté après coup au-dessus de l'écran d'accueil du volet */
['rsBar','majBar'].forEach(n=>{const o=window[n];window[n]=function(){if(ui.tab==='bp'&&document.querySelector('#p-bp .bp0'))return;return o.apply(this,arguments);};});
['BP','AN','SC','LBO','PF','CM','PC','JR'].forEach(k=>{const n='render'+k,o=window[n];if(typeof o!=='function')return;window[n]=function(){if(ALL)return o.apply(this,arguments);
  if(k==='BP'&&ui.tab==='bp')return renderAll();const r=o.apply(this,arguments);if(ui.tab===k.toLowerCase())try{majBar();majFill();rsBar();}catch(e){}return r;};});
{const _r=renderAll;renderAll=function(){ALL++;let r;try{r=_r.apply(this,arguments);}finally{ALL--;}try{if(ui.tab==='bp'&&S.bp){mckPut();tamZone();}}catch(e){console.error('v869',e);}return r;};}
})();
