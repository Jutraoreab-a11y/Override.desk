/* ============ v8.74 : prévisionnel tiré du marché accessible ============
   Vente de produits : la part visée en dernière année va de 2 à 6 % du marché accessible (SAM), jusqu'à 10 % pour un dossier très solide,
   selon la viabilité (matrice McKinsey, sans le critère « part visée » qui serait circulaire). Clients et croissance en découlent.
   L'objectif est comparé au marché de la MÊME année. La part reste une hypothèse : elle est affichée comme telle. */
(function(){
const LO=2,HI=6,MAX=10,r2=v=>Math.round(v*100)/100;
const horizon=b=>Math.max(3,Math.min(5,+b.h||5));

/* ---------- 1. mesures de la dernière année ---------- */
{const _c=bpCalc;bpCalc=function(){const r=_c.apply(this,arguments);try{const q=(1+r.cagr/100)**(r.H-1),v=r.Y[r.H-1].rev;r.samH=r.sam*q;r.somH=r.som*q;r.samShare=r.samH>0?v/r.samH*100:NaN;r.somShare=r.somH>0?v/r.somH*100:NaN;}catch(e){}return r;};}

/* ---------- 1 bis. v8.75 : le CA 2025 de 28 800 € venait d'un exemple, pas des comptes. Retiré de tous les dossiers SMEDE. ---------- */
function faux75(b){if(!b||!/smede/i.test(b.name||'')||b.corr75)return false;b.corr75='1';const R=b.real||{};if(+R.rev!==28800)return true;
  b.real={y:null,rev:null,clients:null,src:''};if(+b.startY===2026)b.startY=2027;if(b.fiche&&b.fiche.stade==='actif')b.fiche.stade='pilote';b.av74=null;if(b.mode74!=='manuel')b.auto74=null;return 2;}
function net75(){let n=0,c=false;const f=b=>{const x=faux75(b);if(x)c=true;if(x===2)n++;};f(S.bp);((S.prj&&S.prj.bp)||[]).forEach(p=>(p.versions||[]).forEach(v=>{if(v.data){if(!v.data.name)v.data.name=p.name;f(v.data);}}));
  if(c)save();if(n)setTimeout(()=>toast('SMEDE : le CA 2025 de 28 800 € (un exemple, pas un vrai chiffre) a été retiré'),600);}

/* ---------- 2. part visée selon la viabilité ---------- */
function viab(r){const M=mckCalc(r),P=mckAxis(M.pos.C.filter(c=>!/^Part du marché/.test(c.l))),A=M.att,ok=A.cov>=MCK_MIN&&P.cov>=MCK_MIN&&isFinite(A.score)&&isFinite(P.score),n=ok?(A.score+P.score)/2:NaN;
  let s=!ok?LO:n<=2?LO:n<=4?LO+(n-2)*(HI-LO)/2:HI+(n-4)*(MAX-HI);const cap=r.cac>0&&r.ltv<r.cac;const sans=!(+((S.bp.real||{}).rev)>0);if(cap||sans)s=LO;return{ok,sans,n,a:A.score,p:P.score,cap,s:Math.round(s*2)/2};}
/* clients de l'année 1 et croissance constante qui mènent au CA visé, saisonnalité comprise */
function plan(b,r,share){const H=r.H,rev=r.samH*share/100,W=b.mkt&&String(b.mkt.seasApply)==='true'?seasW():Array(12).fill(1/12);let f=0,A=0;W.forEach((w,i)=>{const n=i===11?1:f+w;A+=(f+n)/2/12;f=n;});
  const c0=bpC0(b),u=12*b.arpu;if(!(u>0)||!(rev>0))return null;let q,c1;
  if(c0>0){let lo=.01,hi=50;const F=x=>u*c0*x**(H-1)*(1+(x-1)*A);for(let i=0;i<80;i++){q=(lo+hi)/2;if(F(q)<rev)lo=q;else hi=q;}q=Math.max(q,1+Math.max(0,r.cagr)/100);c1=c0*q;}
  else{/* sans historique : l'année 1 fait 10 % des clients visés (hypothèse de démarrage) */q=10**(1/(H-1));c1=rev/u/(q**(H-2)*(1+(q-1)*A));}
  return{c1:Math.max(1,Math.round(c1)),g:r2((q-1)*100),q,rev,c0};}
function put(b,p,share){b.somPct=share;b.clients1=p.c1;b.g=(b.g||[]).slice();for(let i=0;i<4;i++)if(i<horizon(b)-1)b.g[i]=p.g;}
const sig=b=>JSON.stringify([+b.clients1,(b.g||[]).slice(0,horizon(b)-1).map(Number)]);
const can=b=>!!(b&&bpEc(b)&&+b.samPct>0&&+b.arpu>0);
function sync(){const b=S.bp;if(!can(b))return false;const a=b.auto74;
  if(b.mode74==='manuel')return false;
  if(a){if(a.sig!==sig(b)){b.mode74='manuel';return true;}   /* clients ou croissance retouchés à la main : on respecte */
    if(Math.abs(+b.somPct-a.som)>1e-6)b.part74=+b.somPct;}   /* part saisie à la main : la projection la suit */
  const r=bpCalc();if(!(r.sam>0))return false;const V=viab(r),share=+b.part74>0?+b.part74:V.s,p=plan(b,r,share);if(!p)return false;
  const before=sig(b)+b.somPct;if(!a&&!b.av74&&!b.corr75)b.av74={somPct:b.somPct,clients1:b.clients1,g:(b.g||[]).slice()};
  put(b,p,share);b.auto74={sig:sig(b),som:share};
  const J=b.just=b.just||{};J.clients1=`${p.c0>0?`Base réelle de ${nf(p.c0,0)} clients`:'Démarrage à zéro client'}, puis rythme constant jusqu'à ${big(p.rev)} en année ${r.H}, soit ${pct(share,1)} du marché accessible (${big(r.samH)} cette année-là). Hypothèse de part de marché, à valider.`;
  J.g=`${pct(p.g,0)} par an : rythme nécessaire pour atteindre la part visée, calculé et non observé.`;
  return before!==sig(b)+b.somPct||!a;}
window.BP74={sync,viab,plan};
{const _r=renderAll;renderAll=function(){let c=false;try{net75();c=sync();}catch(e){console.error('v874',e);}const r=_r.apply(this,arguments);try{if(sync()||c){save();if(ui.tab==='bp')_r.apply(this,arguments);}}catch(e){console.error('v874',e);}return r;};}
/* une nouvelle étude apporte de nouveaux chiffres : la projection est refaite, sauf choix manuel */
if(typeof apply52==='function'){const _ap=apply52;apply52=function(){const r=_ap.apply(this,arguments);try{const b=S.bp;if(b&&b.mode74!=='manuel'){b.auto74=null;if(sync()){save();renderAll();}}}catch(e){console.error('v874',e);}return r;};window.apply52=apply52;}

/* ---------- 3. contrôles : même année, part du marché accessible ---------- */
{const _a=bpAlerts;bpAlerts=function(r){const A=_a.apply(this,arguments).filter(x=>!/supérieur au marché obtenable|du SOM : part de marché agressive/.test(x.t||''));try{const v=r.Y[r.H-1].rev;
  if(r.somShare>102)A.push({l:'ko',t:`CA de l'année ${r.H} (${big(v)}) supérieur à l'objectif de part de marché de la même année (${big(r.somH)}).`});
  if(r.samShare>MAX)A.push({l:'am',t:`Le CA de l'année ${r.H} représente ${pct(r.samShare,0)} du marché accessible : au-delà de ${MAX} %, part à démontrer.`});
  /* un petit besoin de départ se finance : c'est une réserve chiffrée, pas un modèle non viable (seuil : 10 % du CA de l'année 1) */
  const need=-r.min.cash;if(need>0&&need<=r.Y[0].rev*.1){for(let i=A.length-1;i>=0;i--)if(A[i].l==='ko'&&/rupture de trésorerie|Trésorerie négative en fin d'année 1/.test(A[i].t))A.splice(i,1);
    A.push({l:'am',t:`Trésorerie de départ à prévoir : au moins ${nf(Math.ceil(need/100)*100,0)} € (point bas au mois ${r.min.k} de l'année ${r.min.t}), à saisir en apport.`});}
  if(bpEc(S.bp)&&!r.Y.some(y=>y.pers>0))A.push({l:'am',t:`Aucun salaire compté sur ${r.H} ans : l'EBITDA de ${big(r.Y[r.H-1].ebitda)} en année ${r.H} doit encore payer le fondateur.`});
  const b=S.bp,g=Math.max(...(b.g||[]).slice(0,r.H-1).map(Number));if(b.auto74&&b.mode74!=='manuel'&&g>60)A.push({l:'am',t:`La part visée demande ${pct(g,0)} de croissance chaque année pendant ${r.H} ans : à confirmer par les ventes de la première année.`});}catch(e){}return A;};}

/* ---------- 4. carte des trois niveaux ---------- */
function card(){const P=document.getElementById('p-bp'),b=S.bp;if(!P||!can(b))return;const g=P.querySelector('#bp-s1 .grid');if(!g||P.querySelector('#pm74'))return;
  const r=bpCalc();if(!(r.sam>0))return;const V=viab(r),man=b.mode74==='manuel',cur=man?r.samShare:+b.somPct,L=[['Prudent',LO],['Ambitieux',HI]].filter(x=>Math.abs(x[1]-cur)>.01);
  const row=(n,s,x,on)=>{const y=x.Y[x.H-1],k=x.Y.reduce((a,c)=>a+c.mkt,0);return`<tr class="${on?'on74':''}"><td><b>${n}</b></td><td class="n">${pct(s,1)}</td><td class="n">${big(y.rev)}</td><td class="n">${nf(y.clients,0)}</td><td class="n">${big(k)}</td><td class="n ${y.ebitda<0?'down':''}">${big(y.ebitda)}</td><td class="n ${x.min.cash<0?'down':''}">${big(x.min.cash)}</td></tr>`;};
  const sim=s=>bpWith(B=>{const p=plan(B,r,s);if(p)put(B,p,s);}),R=L.map(([n,s])=>[s,row(n,s,sim(s),false)]);R.push([cur,row(man?'Tes chiffres':'Retenu',cur,r,true)]);R.sort((a,c)=>a[0]-c[0]);
  const why=V.cap?`coût d'acquisition supérieur à ce que rapporte un client : part limitée à ${LO} %`:V.sans?`part prudente, car aucun chiffre d'affaires annuel réel n'est saisi. Elle suivra la viabilité dès qu'un exercice réel sera renseigné`:V.ok?`viabilité de ${nf(V.n,1)} / 5 (marché ${nf(V.a,1)}, projet ${nf(V.p,1)})`:`critères de viabilité incomplets : part prudente de ${LO} %`;
  g.insertAdjacentHTML('beforeend',`<div class="card s12" id="pm74"><h2><span>Part du marché visée <span class="meta">marché accessible : ${big(r.sam)} aujourd'hui, ${big(r.samH)} en année ${r.H}</span></span><span class="tag am">Hypothèse</span></h2>
    <div class="tw"><table class="tbl"><thead><tr><th>Niveau</th><th class="n">Part du SAM</th><th class="n">CA année ${r.H}</th><th class="n">Clients</th><th class="n">Publicité sur ${r.H} ans</th><th class="n">EBITDA année ${r.H}</th><th class="n">Point bas de trésorerie</th></tr></thead><tbody>${R.map(x=>x[1]).join('')}</tbody></table></div>
    <p class="note">${man?'Clients et croissance saisis à la main. ':''}Part conseillée : <b>${pct(V.s,1)}</b>, ${why}. Repère : de ${LO} à ${HI} % selon la viabilité, jusqu'à ${MAX} % au-delà de 4 / 5. C'est une convention de FOMO.DESK, pas une part de marché observée.</p>
    ${r.cac>0&&r.ratio<3?`<p class="note"><b>Vendre plus ne suffit pas.</b> Un client rapporte ${nf(r.ltv,0)} € de marge pour ${nf(r.cac,2)} € de publicité (${nf(r.ratio,1)} fois). Pour atteindre 3 fois : coût d'acquisition à ${nf(r.ltv/3,0)} € au plus${bpEc(b)&&b.aov>0?(()=>{const x=100-(b.aov*(+b.freq||1)*b.gm/100)/(3*r.cac)*100;return x>0&&x<100?`, ou réachat annuel à ${pct(x,0)} au lieu de ${pct(+b.rebuy,0)}`:'';})():''}.</p>`:''}
    <div class="row noprint" style="gap:8px;flex-wrap:wrap">${man||+b.part74>0?`<button class="btn sm" data-pm74="auto">Utiliser la part conseillée (${pct(V.s,1)})</button>`:''}${!man&&b.av74?'<button class="btn sm" data-pm74="old">Revenir à mes anciens chiffres</button>':''}</div></div>`);}
{const _b=renderBP;renderBP=function(){const r=_b.apply(this,arguments);try{card();}catch(e){console.error('v874 carte',e);}return r;};}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-pm74]');if(!t)return;const b=S.bp;
  if(t.dataset.pm74==='old'){const a=b.av74;Object.assign(b,{somPct:a.somPct,clients1:a.clients1,g:a.g.slice(),mode74:'manuel'});}else{b.mode74='';b.part74=0;b.auto74=null;}
  if(window.EDIT71)EDIT71.act=Date.now();save();recalc();renderAll();toast(t.dataset.pm74==='old'?'Anciens chiffres remis':'Projection refaite depuis le marché');});
const st=document.createElement('style');st.textContent='#pm74 tr.on74 td{background:var(--raised,#18181B);color:var(--hi,#FAFAFA)}#pm74 .row:empty{display:none}';document.head.appendChild(st);
})();
