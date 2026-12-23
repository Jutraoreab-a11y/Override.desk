/* v8.71 — Commodities : aucune case vide sans raison.
   1. Brent daté et WTI Cushing publiés (EIA via FRED) : remplacent le cours provisoire dès leur publication.
   2. Tant que le Brent daté n'est pas publié : premier contrat (M1) contre deuxième contrat (M2), séance par séance ; variations sur la même échéance.
   3. Stocks de brut US : API puis EIA, niveau réel, dates exactes de publication, cette semaine et la précédente, et colonne dans le tableau. */
const M71={busy:false,at:0,err:''};
const near71=(a,b)=>Math.abs(a-b)<.005;
async function m71Get(sym){const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);try{const r=await fetch('/api/v1/hist?v=3&range=2y&sym='+encodeURIComponent(sym),{signal:c.signal}),j=await r.json();if(!r.ok)throw new Error(j.error||r.status);return j;}finally{clearTimeout(t);}}
async function m71Load(force){if(M71.busy||(!force&&Date.now()-M71.at<30*60e3))return;M71.busy=true;let n=0;const err=[];S.cm.c71=S.cm.c71||{};S.cm.pub71=S.cm.pub71||{brent:{},wti:{}};
  await Promise.all([['BRENT:CURVE'],['FRED:DCOILBRENTEU','brent'],['FRED:DCOILWTICO','wti']].map(async([sym,k])=>{try{const j=await m71Get(sym);
    if(!k)(j.rows||[]).forEach(x=>{if(!(x.m1>0&&x.m2>0))return;const v=[x.m1,x.m2,x.c1,x.c2,x.r1,x.r2,x.o1];if(JSON.stringify(S.cm.c71[x.d])!==JSON.stringify(v)){S.cm.c71[x.d]=v;n++;}});
    else{const from=new Date(Date.now()-120*864e5).toISOString().slice(0,10);(j.rows||[]).forEach(x=>{if(x.d>=from&&x.c>0&&S.cm.pub71[k][x.d]!==x.c){S.cm.pub71[k][x.d]=x.c;n++;}});}}catch(e){err.push(sym+' : '+(e.message||e));}}));
  M71.err=err.join(' ; ');M71.at=Date.now();M71.busy=false;if(n){save();if(ui.tab==='cm')renderCM();}}
const M71_LAB=c=>{const m=String(c||'').match(/BZ([FGHJKMNQUVXZ])(\d\d)/);return m?['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.']['FGHJKMNQUVXZ'.indexOf(m[1])]+' 20'+m[2]:'';};
{if(typeof CM_1112==='object')CM_1112.prov=CM_1112.prov||{};
 const _cs=cmSeries;cmSeries=function(){const s=_cs.apply(this,arguments);try{const C=S.cm.c71||{},P=S.cm.pub71||{},Q=typeof LIVE42==='object'&&LIVE42.q;s.k71={};s.brentFV=s.brentFV||s.d.map(()=>null);
  const prev=(a,i)=>{for(let j=i-1;j>=0;j--)if(a[j]!==null&&a[j]!==undefined&&isFinite(a[j]))return a[j];return null;};
  s.d.forEach((d,i)=>{const live=d===s.live,c=C[d];
    ['brent','wti'].forEach(k=>{const v=P[k]&&P[k][d];if(!(v>0)||live||!s[k])return;s[k][i]=v;const pv=prev(s[k],i);s[k+'V'][i]=pv?v/pv-1:null;if(typeof CM_1112==='object'){if((CM_1112.prov[k]||[]).includes(d))CM_1112.prov[k]=CM_1112.prov[k].filter(x=>x!==d);if(k==='brent'&&CM_1112.m2)CM_1112.m2=CM_1112.m2.filter(x=>x!==d);}});
    if(!(P.wti&&P.wti[d]>0)&&s.wtiF&&s.wtiF[i]>0&&P.wti&&P.wti[s.d[i-1]]>0){const pf=prev(s.wtiF,i);if(pf)s.wtiV[i]=s.wtiF[i]/pf-1;}   /* premier jour provisoire : variation du contrat, pas contrat contre comptant */
    const pub=P.brent&&P.brent[d]>0&&!live,prov=live||typeof CM_1112==='object'&&(CM_1112.prov.brent||[]).includes(d);
    if(pub){const m1=c?c[0]:s.brentS&&s.brentS[i];if(!(s.brentO[i]>0)&&c&&c[6]>0)s.brentO[i]=c[6];if(s.brentO[i]>0)(s.kO71=s.kO71||{})[d]=1;if(m1>0){s.brentF[i]=m1;s.brentFV[i]=c&&c[4]!==null?c[4]:null;s.k71[d]={t:'spot',c:c&&c[2]};}return;}
    if(live&&Q&&Q.brentS&&isFinite(Q.brentS.last)){const q=Q.brentS,q2=Q.brentF2;if(q.prevC>0){s.brentV[i]=q.last/q.prevC-1;const pv=prev(s.brent,i);if(pv&&Math.abs(q.prevC/pv-1)>.005)s.k71r={d,p:q.prevC,c:q.contract};}
      if(q2&&isFinite(q2.last)){s.brentF[i]=q2.last;s.brentFV[i]=q2.prev>0?q2.last/q2.prev-1:null;s.k71[d]={t:'m2',c:q2.label||q2.t};return;}}
    if((prov||s.brent[i]===null)&&c){if(s.brent[i]===null||s.brent[i]===undefined){s.brent[i]=c[0];s.brentO[i]=c[6]||null;}if(c[4]!==null){s.brentV[i]=c[4];const pc=c[0]/(1+c[4]),pv=prev(s.brent,i);if(!live&&pv&&!(P.brent&&P.brent[s.d[i-1]])&&Math.abs(pc/pv-1)>.005)(s.k71x=s.k71x||{})[d]=pc;}
      s.brentF[i]=c[1];s.brentFV[i]=c[5];s.k71[d]={t:'m2',c:c[3]};}});
  M71.s=s;}catch(e){console.error('v871m',e);}return s;};}

/* ---------- stocks de brut : niveaux EIA publiés (série WCESTUS1, relevés le 23/12/2026) ---------- */
const OIL_LVL71={'2026-10-30':409.760,'2026-11-06':414.417,'2026-11-13':417.797,'2026-11-20':418.906,'2026-11-27':422.194,'2026-12-04':424.555,'2026-12-11':422.481};
const OIL_PUB71=[['2026-11-20',['2026-11-24','22:30',.126,1.45],['2026-11-25','16:30',1.109,1.3]],['2026-11-27',['2026-12-01','22:30',-1.191,1],['2026-12-02','16:30',3.288,1]],['2026-12-04',['2026-12-08','22:30',2.231,1.5],['2026-12-09','16:30',2.36,1.5]],
  ['2026-12-11',['2026-12-15','22:30',-1.432,.8],['2026-12-16','16:30',-2.074,.8]],['2026-12-18',['2026-12-22','22:30',2.484,-1],['2026-12-23','16:30',.828,-1]]];
const has71=v=>v!==null&&v!==undefined&&v!==''&&isFinite(v);
function oilFix71(lv){const map=new Map(OIL_STK.w.map(x=>[x.wk,x]));
  OIL_PUB71.forEach(([wk,a,e])=>{let w=map.get(wk);if(!w){w={wk,api:a.slice(),eia:e.slice(),lvl:null};map.set(wk,w);}else{if(!has71(w.api&&w.api[2]))w.api=a.slice();if(!has71(w.eia&&w.eia[2]))w.eia=e.slice();}});
  const L=Object.assign({},OIL_LVL71);(lv||OIL_STK.levels||[]).forEach(x=>{if(x&&x.wk&&x.lvl>100)L[x.wk]=x.lvl;});
  const W=[...map.values()].sort((p,q)=>p.wk<q.wk?-1:1);W.forEach((w,i)=>{const p=W[i-1];if(L[w.wk]){w.lvl=L[w.wk];w.lvlCalc=false;}else if(!has71(w.lvl)||w.lvlCalc){const ok=p&&has71(p.lvl)&&has71(w.eia&&w.eia[2])&&(new Date(w.wk)-new Date(p.wk))/864e5<=8;w.lvl=ok?Math.round((p.lvl+w.eia[2])*1000)/1000:null;w.lvlCalc=ok;}});
  OIL_STK.w=W;}
oilFix71();
{const _o=oilLive;oilLive=async function(){const r0=window.fetch;let lv=null;const at=OIL_STK.at;const r=await _o.apply(this,arguments);
  if(OIL_STK.at!==at||!OIL_STK.levels){try{const x=await fetch('/api/v1/oil'),j=await x.json();if(x.ok&&Array.isArray(j.levels)&&j.levels.length)lv=OIL_STK.levels=j.levels.slice(-20);}catch(e){}}
  oilFix71(lv);try{localStorage.setItem('fomo.oil',JSON.stringify(OIL_STK));}catch(e){}if(ui.tab==='cm')renderCM();return r;};}
const day71=d=>{if(!d)return'—';const x=new Date(d+'T12:00:00');return isNaN(x)?'—':x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});};
const sh71=d=>{if(!d)return'—';const x=new Date(d+'T12:00:00');return isNaN(x)?'—':x.toLocaleDateString('fr-FR',{weekday:'short',day:'2-digit',month:'2-digit'});};
const v71=v=>has71(v)?(v>0?'+':'')+nf(v,2):'—';
oilCard=function(){const W=OIL_STK.w,done=W.filter(x=>has71(x.api&&x.api[2])||has71(x.eia&&x.eia[2])),two=done.slice(-2).reverse(),W8=done.slice(-8);if(!two.length)return'';
  const blk=(x,t)=>{const a=x.api||[],e=x.eia||[],ra=oilRead(a),re=oilRead(e);const c=(n,r,rd,off)=>`<div class="st71c"><div class="k">${n}</div><div class="x ${rd[0]}">${has71(r[2])?v71(r[2])+' Mb':'en attente'}</div><div class="d"><b>${has71(r[2])?'Publié':'Prévu'} le ${day71(r[0])}</b> à ${esc(r[1]||off)}<br>${has71(r[3])?'Prévision '+v71(r[3])+' Mb':'Prévision non publiée'}${has71(r[2])?' · '+rd[1]:''}</div></div>`;
    return`<section class="st71"><h3>${t} <span class="meta">stocks arrêtés au ${day71(x.wk)}</span></h3><div class="st71g">${c('1. API',a,ra,'22:30')}${c('2. EIA (officiel)',e,re,'16:30')}
      <div class="st71c"><div class="k">Stock réel de brut US</div><div class="x">${has71(x.lvl)?nf(x.lvl,3)+' Mb':'en attente de l\'EIA'}</div><div class="d">${has71(x.lvl)?(x.lvlCalc?'Dernier niveau publié + variation EIA du '+sh71(e[0]):'Niveau publié par l\'EIA'):'Publié avec le rapport EIA'}</div></div></div></section>`;};
  const nx=d=>{const x=new Date(d);return isNaN(x)||x<Date.now()-3*3600e3?null:x.toLocaleString('fr-FR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'});},na=nx(OIL_STK.next.api),ne=nx(OIL_STK.next.eia);
  return`<div class="card s12 oilk" id="oilk"><h2><span>Stocks de brut US : API puis EIA <span class="meta">stocks commerciaux hors réserve stratégique, en millions de barils (Mb)</span></span><button class="btn sm noprint" data-act="oilref">${ui.oilBusy?'Lecture…':'Mettre à jour'}</button></h2>
    ${blk(two[0],'Cette semaine')}${two[1]?blk(two[1],'Semaine précédente'):''}
    <div class="oil-g"><div>${oilChart(W8.slice(-5).map(x=>({...x,api:(x.api||[]).map((v,i)=>i>1&&!has71(v)?NaN:v),eia:(x.eia||[]).map((v,i)=>i>1&&!has71(v)?NaN:v)})))}</div>
    <div class="tw"><table class="tbl"><thead><tr><th>Stocks au</th><th>API publié le</th><th class="n">API</th><th class="n">Prévu</th><th>EIA publié le</th><th class="n">EIA</th><th class="n">Prévu</th><th class="n">Stock réel (Mb)</th></tr></thead><tbody>
    ${[...W8].reverse().map(x=>{const a=x.api||[],e=x.eia||[],k=v=>has71(v)?(v>0?'down':'up'):'';return`<tr><td>${sh71(x.wk)}</td><td>${sh71(a[0])} ${esc(a[1]||'')}</td><td class="n ${k(a[2])}">${v71(a[2])}</td><td class="n meta">${v71(a[3])}</td><td>${sh71(e[0])} ${esc(e[1]||'')}</td><td class="n ${k(e[2])}">${v71(e[2])}</td><td class="n meta">${v71(e[3])}</td><td class="n">${has71(x.lvl)?nf(x.lvl,3)+(x.lvlCalc?'<sup class="cmf" title="Calculé : dernier niveau EIA publié + variation EIA de la semaine">c</sup>':''):'—'}</td></tr>`;}).join('')}</tbody></table></div></div>
    <p class="note">${na?'Prochaine API : '+na+'. ':''}${ne?'Prochaine EIA : '+ne+'. ':''}Heures de Paris. L'API paraît le mardi soir, l'EIA le mercredi (un jour plus tard en cas de férié américain). Une hausse supérieure à la prévision pèse sur le brut, une baisse plus forte le soutient. c = calculé.</p>
    <p class="note">Sources : <a href="https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=WCESTUS1&f=W" target="_blank" rel="noopener">EIA, stocks commerciaux de brut (WCESTUS1)</a> pour les niveaux ; <a href="https://www.tradingview.com/economic-calendar/" target="_blank" rel="noopener">calendrier TradingView</a> pour les variations API et EIA, les prévisions et les heures.</p></div>`;};

/* ---------- tableau du Brent : colonne des stocks, repères M2 et roulement ---------- */
function cmPost71(){const P=document.getElementById('p-cm'),s=M71.s;if(!P||!s||(ui.cmA||'brent')!=='brent')return;const fd=d=>new Date(d+'T00:00:00').toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'}),ix=new Map(s.d.map(d=>[fd(d),d]));
  P.querySelectorAll('table.tbl').forEach(t=>{const H=[...t.querySelectorAll('thead th')],h=H.map(x=>x.textContent.replace(/\s*i\s*$/,'').trim());if(!/^Date/.test(h[0]||''))return;const jf=h.findIndex(x=>/^Brent futur/.test(x)),jb=h.findIndex(x=>/^Basis Brent/.test(x)),js=h.findIndex(x=>/^Spread/.test(x)),jp=h.findIndex(x=>/^Ferm\./.test(x)),jo=h.findIndex(x=>/^Ouv/.test(x));if(js<0&&jf<0)return;const add=!t.dataset.s71;t.dataset.s71=1;
    const at=jb>=0?jb:js;if(add&&H[at])H[at].insertAdjacentHTML('afterend','<th class="n" title="Stock commercial de brut américain connu ce jour-là. Les jours de publication, la variation API ou EIA est écrite.">Stocks US (Mb)</th>');
    t.querySelectorAll('tbody tr').forEach(tr=>{const d=ix.get((tr.cells[0]&&tr.cells[0].textContent.match(/\d{2}\/\d{2}\/\d{4}/)||[])[0]);if(!d)return;const k=s.k71[d];
      if(k&&jf>=0&&tr.cells[jf]&&!tr.cells[jf].querySelector('.m71')&&k.t==='m2')tr.cells[jf].insertAdjacentHTML('beforeend',`<sup class="cmf m71" title="Deuxième contrat ICE Brent${M71_LAB(k.c)?' ('+M71_LAB(k.c)+')':''} : le Brent daté de ce jour n'est pas encore publié, le basis est donc l'écart premier contrat − deuxième contrat">M2</sup>`);
      if(jo>=0&&s.kO71&&s.kO71[d]&&tr.cells[jo]&&!tr.cells[jo].querySelector('sup')){const i=s.d.indexOf(d);tr.cells[jo].innerHTML=nf(s.brentO[i],2)+'<sup class="cmf" title="Ouverture du premier contrat ICE : le Brent daté est un cours unique par jour, sans ouverture">f</sup>';}
      const rp=s.k71r&&s.k71r.d===d?s.k71r.p:s.k71x&&s.k71x[d];if(rp&&jp>=0&&tr.cells[jp]&&!tr.cells[jp].querySelector('.m71')){tr.cells[jp].innerHTML=nf(rp,2)+`<sup class="cmf m71" title="Changement d'échéance : clôture de la veille du même contrat, pour une variation exacte">r</sup>`;}
      if(add&&tr.cells[at]){const W=OIL_STK.w,a=W.find(x=>x.api&&x.api[0]===d&&has71(x.api[2])),e=W.find(x=>x.eia&&x.eia[0]===d&&has71(x.eia[2])),kn=[...W].reverse().find(x=>x.eia&&x.eia[0]&&x.eia[0]<=d&&has71(x.lvl));
        tr.cells[at].insertAdjacentHTML('afterend',`<td class="n">${kn?`<span class="${e?'':'meta'}">${nf(kn.lvl,1)}</span>`:'<span class="meta" title="Niveau antérieur au suivi">—</span>'}${a?`<br><span class="${a.api[2]>0?'down':'up'}">API ${v71(a.api[2])}</span>`:''}${e?`<br><span class="${e.eia[2]>0?'down':'up'}">EIA ${v71(e.eia[2])}</span>`:''}</td>`);}});});}
{const _r=renderCM;renderCM=function(){const r=_r.apply(this,arguments);try{cmPost71();}catch(e){console.error('v871m',e);}m71Load();return r;};}
setTimeout(()=>m71Load(true),3500);setInterval(()=>{if(document.visibilityState==='visible')m71Load();},10*60e3);

/* ---------- messages : silencieux quand l'utilisateur n'a rien demandé ---------- */
{const _t=toast;toast=function(m){const T=window.EDIT71;if((!T||Date.now()-T.act>90000)&&/^Recalculé|recherche impossible|API Anthropic|File des demandes|^Bonjour !|transmise|demande\(s\)|lecture directe|Historique complété|aucun moteur disponible|rédigée à partir du dossier/i.test(String(m)))return;return _t.apply(this,arguments);};}
{const st=document.createElement('style');st.textContent='.st71{margin:0 0 12px}.st71 h3{font-size:13px;margin:0 0 8px;color:var(--hi)}.st71g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.st71c{border:1px solid var(--line,#27272A);border-radius:8px;padding:10px 12px;min-width:0}.st71c .k{font-size:11.5px;color:var(--muted)}.st71c .x{font-size:19px;font-weight:600;margin:3px 0;color:var(--hi);font-variant-numeric:tabular-nums}.st71c .x.up{color:var(--up)}.st71c .x.down{color:var(--down)}.st71c .d{font-size:11.5px;line-height:1.45;color:var(--muted)}#oilk .oil-g{display:block}#oilk .oil-g>div{margin-bottom:10px}#oilk .oil-g svg{max-width:640px}@media(max-width:760px){.st71g{grid-template-columns:1fr}}';document.head.appendChild(st);}

/* v8.72 : au changement d'échéance, TradingView compare le nouveau contrat Brent à l'ancien ; la liste de droite reprend la variation du même contrat, comme l'en-tête et le tableau */
function brnFix72(){const D=typeof CMB==='object'&&CMB.d,q=typeof LIVE42==='object'&&LIVE42.q&&LIVE42.q.brentS;if(!D||!q||!(q.prevC>0))return;(D.groups||[]).forEach(g=>g.items.forEach(x=>{if(x.t==='ICEEUR:BRN1!'&&x.c>0&&Math.abs(x.c/q.last-1)<.03)x.ch=(x.c/q.prevC-1)*100;}));}
{const _a=cmTop4HTML;cmTop4HTML=function(){brnFix72();return _a.apply(this,arguments);};const _b=cmBoardInner;cmBoardInner=function(){brnFix72();return _b.apply(this,arguments);};}
