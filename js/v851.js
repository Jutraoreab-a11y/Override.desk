/* ============ v8.51 ============
   1. Tous les tableaux : clic sur une ligne = ligne repérée (contour bleu), flèches ↑ ↓ pour se déplacer,
      paramètres par tableau (colonnes figées, en-tête figé, mise en forme conditionnelle), colonne Date figée par défaut.
   2. Mise en forme conditionnelle sur le fond des cases : vert = pousse à l'achat, rouge = à la vente, orange = neutre.
   3. Commodities : cases « à relire » comblées par des sources publiques (Yahoo Finance : contrats
      à terme, DXY, S&P 500, USD/CNY en repli du USD/CNH), week-ends retirés, tableaux de tendance et de confirmation dépliés.
   4. Tableau de confirmation : USD/JPY, sa variation et « Yen fort / faible ».
   5. Chaque signal (BUY GÉOPOLITIQUE, SELL NOW…) dit pourquoi, chiffres à l'appui. Répartition des signaux réécrite.
   6. Diagnostic : calculé à partir des indicateurs quand l'IA de Claude n'est pas disponible dans la page.
   7. Étude de marché : la fiche ne s'efface plus, recherche dans les longues listes (secteur, avec « Autre »),
      le dossier s'affiche une fois l'étude chargée. */

const W51=typeof window==='object'?window:{};
const pct51=v=>nn(v)?sgn(v*100,2):'—';
const dParse51=t=>{const m=String(t||'').match(/(\d{2})\/(\d{2})\/(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:null;};
const isWk51=d=>{const w=new Date(d+'T12:00:00Z').getUTCDay();return w>0&&w<6;};

/* ---------------- 3. données : week-ends retirés, trous comblés ---------------- */
{const _cs=cmSeries;cmSeries=function(){const s=_cs.apply(this,arguments);try{const N=s.d.length,keep=s.d.map(d=>isWk51(d)||d===s.live);
  if(!keep.every(Boolean))Object.keys(s).forEach(k=>{if(Array.isArray(s[k])&&s[k].length===N)s[k]=s[k].filter((_,i)=>keep[i]);});}catch(e){console.error('cmSeries51',e);}return s;};}

const H51={busy:false,err:'',n:0};
/* comptant absent : premier contrat à terme, signalé « provisoire » (p). FRED refuse les appels du serveur : non utilisé */
const H51_MAP=[['BZ=F','brent','brent'],['CL=F','wti','wti'],['GC=F','gold','gold'],['SI=F','silver','silver'],
  ['GC=F','goldF',''],['SI=F','silverF',''],['BZ=F','brentS',''],['CL=F','wtiF',''],['DX-Y.NYB','dxy',''],['^GSPC','spx',''],['CNY=X','cnh','cny'],['JPY=X','jpy51','']];
function prov51Apply(){try{const P=S.cm&&S.cm.prov51;if(!P||typeof CM_1112!=='object')return;CM_1112.prov=CM_1112.prov||{};
  ['brent','wti','gold','silver'].forEach(k=>{const L=P[k]||[];if(!L.length)return;const a=CM_1112.prov[k]=CM_1112.prov[k]||[];const h=new Set(a);L.forEach(d=>{if(!h.has(d))a.push(d);});});}catch(e){}}
/* v8.51.2 : réparation des cours Yahoo rangés la veille en heure d'été (ancien calcul de date du serveur) :
   une valeur égale au cours de la séance suivante et différente de celui du jour est remplacée par le bon cours */
const REP51={'GC=F':[['goldF','c'],['gvol','v'],['gold','c']],'SI=F':[['silverF','c'],['silver','c']],'BZ=F':[['brentF','c'],['brentS','c'],['brent','c']],'CL=F':[['wtiF','c'],['wti','c']],'DX-Y.NYB':[['dxy','c']],'^GSPC':[['spx','c']],'CNY=X':[['cnh','c']],'CNH=X':[['cnh','c']]};
function rep51(sym,rows){const L=REP51[sym];if(!L||!rows.length)return;const D=rows.map(x=>x.d).filter(Boolean).sort();
  for(const [k,f] of L){const A=S.cm.add&&S.cm.add[k];if(!A)continue;const Y=new Map(rows.filter(x=>x&&typeof x[f]==='number').map(x=>[x.d,x[f]]));
    const eq=(a,b)=>typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<=Math.max(1e-6,Math.abs(b)*1e-6);
    Object.keys(A).sort().forEach(d=>{const r=A[d];if(!Array.isArray(r))return;const i=D.findIndex(x=>x>d);const nx=i>=0?D[i]:null;
      if(nx&&eq(r[0],Y.get(nx))&&!eq(r[0],Y.get(d))){if(Y.has(d)){const o=rows.find(x=>x.d===d);A[d]=[Y.get(d),f==='c'&&o&&typeof o.o==='number'?o.o:null,null];}else delete A[d];}});}
  if(sym==='JPY=X')S.cm.jpy51={};}
async function hist51Load(force){if(S.cm&&!S.cm.h51fix)force=true;if(H51.busy)return;if(!force&&Date.now()-(+(S.cm&&S.cm.h51At)||0)<6*3600e3){prov51Apply();return;}H51.busy=true;let n=0;
  try{const today=typeof live42Day==='function'?live42Day():new Date().toISOString().slice(0,10),cache={};S.cm.add=S.cm.add||{};S.cm.prov51=S.cm.prov51||{};S.cm.jpy51=S.cm.jpy51||{};
    for(const [sym,k,flag] of H51_MAP){let j=cache[sym];
      if(!j){try{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),20000);const r=await fetch('/api/v1/hist?v=2&range=2y&sym='+encodeURIComponent(sym),{signal:ac.signal});clearTimeout(tm);j=await r.json();if(!r.ok)throw new Error(j.error||r.status);cache[sym]=j;}catch(e){H51.err=sym+' : '+(e.message||e);continue;}}
      if(!S.cm.h51fix)rep51(sym,j.rows||[]);
      if(k==='jpy51'){(j.rows||[]).forEach(x=>{if(x&&x.d&&x.d<today&&isWk51(x.d)&&typeof x.c==='number'&&x.c>0&&!S.cm.jpy51[x.d]){S.cm.jpy51[x.d]=+x.c.toFixed(4);n++;}});continue;}
      const s=cmSeries(),at=new Map(s.d.map((d,i)=>[d,i])),A=S.cm.add[k]=S.cm.add[k]||{},F=flag?(S.cm.prov51[flag]=S.cm.prov51[flag]||[]):null,FS=F?new Set(F):null;
      const near=d=>{const i=at.get(d);if(i===undefined||!s[k])return null;for(let o=1;o<12;o++){for(const q of [i-o,i+o]){const v=s[k][q];if(v!==null&&v!==undefined&&isFinite(v))return v;}}return null;};
      (j.rows||[]).forEach(x=>{if(!x||!x.d||x.d>=today||!isWk51(x.d))return;const v=x.c;if(!(typeof v==='number'&&isFinite(v)&&v>0))return;
        const i=at.get(x.d),cur=i!==undefined&&s[k]?s[k][i]:null;if((cur!==null&&cur!==undefined)||A[x.d])return;
        const ref=near(x.d);if(ref&&(v/ref<.75||v/ref>1.33))return;   /* valeur aberrante par rapport aux séances voisines : écartée */
        A[x.d]=[+v.toFixed(5),typeof x.o==='number'&&x.o>0?+x.o.toFixed(5):null,null];n++;if(F&&!FS.has(x.d)){F.push(x.d);FS.add(x.d);}});}
    S.cm.h51fix=2;S.cm.h51At=Date.now();S.cm.h51Src='FRED (EIA : Brent daté, WTI Cushing), Yahoo Finance (contrats à terme ICE, NYMEX, COMEX, DXY, S&P 500, USD/CNY, USD/JPY)';prov51Apply();H51.n=n;save();
    if(n){if(typeof recalc==='function')recalc('Historique complété : '+n+' cours ajoutés (sources publiques)');else renderAll();}}
  catch(e){H51.err=String(e.message||e);}finally{H51.busy=false;}}
const prov51=(k,d)=>!!(S.cm&&S.cm.prov51&&S.cm.prov51[k]&&S.cm.prov51[k].includes(d));
/* comptant remplacé par le contrat à terme : le basis (comptant − futur) ne se calcule pas ce jour-là */
{const _cc=cmCalc;cmCalc=function(){const C=_cc.apply(this,arguments);try{(C.R||[]).forEach(r=>{
  if(prov51('gold',r.d)){r.bG=null;r.bGSt='NO DATA';r.bGRk='';}if(prov51('silver',r.d)){r.bS=null;r.bSSt='NO DATA';r.bSRk='';}});}catch(e){}return C;};}

/* ---------------- 6. diagnostic sans IA ---------------- */
function diag51(){const C=cmCalc(),{R,N,s}=C,P=cmP(),last=f=>{for(let i=N-1;i>=0;i--){const v=f(R[i],i);if(v!==null&&v!==undefined&&v!==''&&!(typeof v==='number'&&!isFinite(v))&&!/NO DATA/.test(String(v)))return[v,i];}return[null,-1];};
  const lab=t=>cmStrip(t).split(' : ')[0],why=t=>{const x=cmStrip(t).split(' : ');return x.slice(1).join(' : ').replace(/\.\s*$/,'');};
  const [sc,ic]=last(r=>r.sigChine),[ss]=last(r=>r.sigStruct),[sp,ip]=last(r=>r.spread),[sg,ig]=last(r=>r.sigGold),[sgs]=last(r=>r.sigGoldSt),[sv]=last(r=>r.sigSilver),[gs]=last(r=>r.gs);
  const rp=ip>=0?R[ip]:{},rg=ig>=0?R[ig]:{};
  const b1=`Pétrole (${fdate(s.d[ip>=0?ip:N-1])}) : spread Brent − WTI ${nf(sp,2)} $ (${esc(rp.spSt||'n.d.')}), basis Brent ${nf(rp.bB,2)} (${esc(rp.bBSt||'n.d.')}), z-score du spread ${nf(rp.zSp,2)}. Signal Brent vs Chine : ${sc?lab(sc):'n.d.'}${sc&&why(sc)?' ('+why(sc)+')':''}.`;
  const b2=`Métaux précieux (${fdate(s.d[ig>=0?ig:N-1])}) : signal or ${sg?lab(sg):'n.d.'}${sg&&why(sg)?' : '+why(sg):''} Structure : ${sgs||'n.d.'}, z-score or ${nf(rg.zG,2)}. Ratio or/argent ${nf(gs,1)} (${nn(gs)?(gs>P.gsRef?'au-dessus du seuil refuge '+P.gsRef:'sous le seuil refuge '+P.gsRef):'n.d.'}). Argent : ${sv?cmStrip(sv):'n.d.'}.`;
  const L=[sc,ss,sg,sgs,sv].filter(Boolean),ok=L.filter(t=>cmCls(t)==='ok').length,ko=L.filter(t=>cmCls(t)==='ko').length,am=L.length-ok-ko;
  const b3=`Conclusion : ${ok} ${ok>1?'signaux':'signal'} à l'achat, ${ko} à la vente, ${am} neutre${am>1?'s':''} sur ${L.length}. ${ok>ko+1?'Biais acheteur, à confirmer à la séance suivante avant de renforcer.':ko>ok+1?'Biais vendeur : prudence sur les positions acheteuses, stops serrés.':'Pas de biais net : attendre une confirmation (spread, yuan, dollar) avant d\'agir.'} Ne constitue pas un conseil.`;
  return{b:[b1,b2,b3],d:s.d[N-1]};}
{const _cd=cmDiag;cmDiag=async function(){let sample=null;try{sample=typeof claude==='object'&&claude&&claude.use?await claude.use('sample'):null;}catch(e){}
  if(sample)return _cd.apply(this,arguments);
  try{const x=diag51();ui.cmDiag={b:x.b,d:x.d,at:new Date().toISOString(),rule51:true};}catch(e){ui.cmDiag={err:'Diagnostic impossible : '+(e.message||e)};}renderCM();};}

/* ---------------- 5. répartition des signaux, lisible ---------------- */
cmSigPie=function(R,a){try{const key=a==='gold'?'sigGold':a==='silver'?'sigSilver':'sigChine',name=a==='gold'?'Or':a==='silver'?'Argent':'Brent',
    rule=a==='gold'?"Chaque séance compare la variation de l'or à celle du dollar (DXY) : un or qui monte quand le dollar baisse est un mouvement sain ; un or qui baisse avec le dollar trahit une faiblesse propre à l'or."
      :a==='silver'?"Chaque séance place l'argent par rapport à sa moyenne 20 séances (z-score et distance) pour repérer euphorie, capitulation ou tendance saine."
      :"Chaque séance compare la variation du Brent à celle du yuan (USD/CNH). La Chine est le premier importateur de brut : un yuan qui se renforce confirme la demande, un yuan qui faiblit la contredit.";
  const rows=R.slice(-60),G={},cnt={ok:0,ko:0,am:0};let nod=0;
  rows.forEach(r=>{const sg=r[key];if(!sg||/NO DATA/.test(String(sg).toUpperCase())){nod++;return;}const c=cmCls(sg)||'am',l=cmStrip(sg).split(' : ')[0];cnt[c]++;
    const g=G[l]=G[l]||{l,c,n:0,last:null,why:cmStrip(sg).split(' : ').slice(1).join(' : ')};g.n++;g.last=r.d;});
  const tot=cnt.ok+cnt.ko+cnt.am,p=k=>tot?Math.round(cnt[k]/tot*100):0;
  const r10=R.slice(-10).map(r=>r[key]).filter(x=>x&&!/NO DATA/.test(String(x).toUpperCase())),c10={ok:0,ko:0,am:0};r10.forEach(x=>c10[cmCls(x)||'am']++);
  const bias=cnt.ok>cnt.ko*1.5&&cnt.ok>cnt.am?['ok','biais acheteur']:cnt.ko>cnt.ok*1.5&&cnt.ko>cnt.am?['ko','biais vendeur']:['am','pas de biais net'];
  const L=Object.values(G).sort((x,y)=>y.n-x.n);
  return`<div class="card s12" id="sp51"><h2><span>Répartition des signaux <span class="meta">${name} · 60 dernières séances · ${tot} séance${tot>1?'s':''} avec un signal</span></span></h2>
    ${tot?`<p class="sp51-v"><span class="tag ${bias[0]}">${bias[1]}</span> Sur les 60 dernières séances, <b class="up">${cnt.ok} ${cnt.ok>1?'poussent':'pousse'} à l'achat</b> (${p('ok')} %), <b class="down">${cnt.ko} à la vente</b> (${p('ko')} %) et <b class="am51">${cnt.am} ${cnt.am>1?'sont neutres':'est neutre'}</b> (${p('am')} %). Sur les 10 dernières : ${c10.ok} achat, ${c10.ko} vente, ${c10.am} neutre.${nod?` <span class="meta">${nod} séance${nod>1?'s':''} sans cours complet, non comptée${nod>1?'s':''}.</span>`:''}</p>
    <div class="sp51-bar" role="img" aria-label="Achat ${p('ok')} %, neutre ${p('am')} %, vente ${p('ko')} %">${['ok','am','ko'].filter(k=>cnt[k]).map(k=>`<span class="${k}" style="flex:${cnt[k]}">${p(k)} %</span>`).join('')}</div>
    <div class="tw"><table class="tbl sp51t"><thead><tr><th>Signal</th><th class="n">Séances</th><th class="n">Part</th><th>Dernière fois</th><th>Ce que ça veut dire</th></tr></thead><tbody>
      ${L.map(g=>`<tr><td><span class="tag ${g.c}">${esc(g.l)}</span></td><td class="n">${g.n}</td><td class="n">${Math.round(g.n/tot*100)} %</td><td>${fdate(g.last)}</td><td class="wrap">${esc(g.why||'—')}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">${rule} Vert = pousse à l'achat, rouge = à la vente, orange = neutre ou à surveiller.</p>`
    :'<p class="note">Aucun signal calculé sur les 60 dernières séances.</p>'}</div>`;}catch(e){console.error('cmSigPie51',e);return'';}};

/* ---------------- 4 et 5 : post-traitement des tableaux Commodities ---------------- */
function jpy51At(d){const M=S.cm&&S.cm.jpy51||{};const today=typeof live42Day==='function'?live42Day():null;
  if(d===today&&typeof LIVE42==='object'&&LIVE42.q&&LIVE42.q.jpy&&isFinite(LIVE42.q.jpy.last))return{v:LIVE42.q.jpy.last,p:LIVE42.q.jpy.prev,live:true};
  const v=M[d];if(!nn(v))return null;const ks=Object.keys(M).filter(x=>x<d).sort();const p=ks.length?M[ks[ks.length-1]]:null;return{v,p};}
function why51(col,r,s,i){const pv=k=>{for(let j=i-1;j>=0;j--)if(nn(s[k]&&s[k][j]))return s[k][j];return null;},vr=k=>{const v=s[k]&&s[k][i],p=pv(k);return nn(v)&&nn(p)&&p>0?v/p-1:null;};
  if(col==='chine'){const dB=vr('brent'),dC=vr('cnh');if(!nn(dB)||!nn(dC))return'';
    const y=dC<0?'le yuan se renforce':dC>0?'le yuan faiblit':'le yuan ne bouge pas';let t=`Brent ${pct51(dB)}, USD/CNH ${pct51(dC)} : ${y}.`;
    if(/SELL PRESSION/.test(r.sigChine))t+=` Spread ${nf(r.spread,2)} $, basis ${nf(r.bB,2)} : écarts trop tendus.`;
    else if(/BUY GÉOPOLITIQUE/.test(r.sigChine))t+=' Hausse sans l\'appui de la Chine : portée par le risque géopolitique, plus fragile.';
    else if(/SOUTIEN CHINE/.test(r.sigChine))t+=' La demande chinoise confirme la hausse.';
    else if(/FAIBLESSE/.test(r.sigChine))t+=' Le yuan et le pétrole baissent ensemble : ralentissement de la demande.';return t;}
  if(col==='struct')return nn(r.zSp)?`Z-score du spread ${nf(r.zSp,2)} : ${Math.abs(r.zSp)<=.75?'proche de sa moyenne (±0,75)':Math.abs(r.zSp)>2?'extrême (au-delà de ±2)':r.zSp>0?'au-dessus de sa moyenne':'sous sa moyenne'}.`:'';
  if(col==='gold'){const dG=vr('gold'),dX=vr('dxy');return nn(dG)&&nn(dX)?`Or ${pct51(dG)}, dollar (DXY) ${pct51(dX)}.`:'';}
  if(col==='goldst')return nn(r.zG)?`Z-score or ${nf(r.zG,2)} (fort au-delà de ±1,5)${nn(r.perf)?`, performance vs S&P 500 ${sgn(r.perf,2)} pt`:''}.`:'';
  if(col==='silver')return nn(r.zS)?`Z-score 20 j ${nf(r.zS,2)} (extrême au-delà de ±1,7), distance à la moyenne ${nf(r.sDist,2)} $.`:'';
  return'';}
function cm51(){const P=document.getElementById('p-cm');if(!P)return;let C;try{C=cmCalc();}catch(e){return;}const {s,R}=C,ix=new Map(s.d.map((d,i)=>[d,i])),Pm=cmP();
  /* bouton et note du diagnostic */
  const db=P.querySelector('[data-act=cmdiag]');if(db&&!/en cours/.test(db.textContent))db.textContent='Lancer le diagnostic';
  if(ui.cmDiag&&ui.cmDiag.rule51){const n=P.querySelector('#cm-diag .note');if(n&&!n.dataset.r51){n.dataset.r51=1;n.textContent=`Séance du ${fdate(ui.cmDiag.d)} · calculé à partir des indicateurs affichés (règles du classeur), sans IA · ${new Date(ui.cmDiag.at).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · ne constitue pas un conseil.`;}
    const m=P.querySelector('#cm-diag .row .meta');if(m)m.textContent='Note de synthèse calculée à partir des seuls indicateurs affichés';}
  [...P.querySelectorAll('.card')].forEach(card=>{const h=((card.querySelector(':scope>h2')||{}).textContent||'');if(!/Tableau (de confirmation|chronologique)/.test(h))return;
    const conf=/confirmation/.test(h);
    card.querySelectorAll('table').forEach(t=>{const ths=[...t.querySelectorAll('thead th')],H=ths.map(th=>th.textContent.replace(/\s*i\s*$/,'').trim());if(!H.length)return;
      const col=re=>H.findIndex(x=>re.test(x));
      /* 4. Yen : USD/JPY, variation, fort / faible, juste après le yuan */
      if(conf&&!t.dataset.y51){t.dataset.y51=1;const gold=col(/^Yuan$/)>=0;let at=gold?col(/^Yuan$/):col(/^USD\/CNH$/);
        if(at>=0){const hr=t.querySelector('thead tr');hr.cells[at].insertAdjacentHTML('afterend',`<th class="n" title="Dollar contre yen japonais (FX_IDC sur TradingView en séance, Yahoo Finance pour l'historique)">USD/JPY</th><th class="n" title="Variation du USD/JPY sur la séance précédente">Var. USD/JPY</th><th title="${gold?'Yen fort (USD/JPY en baisse) : demande refuge, favorable à l\'or. Yen faible : appétit pour le risque, défavorable à l\'or.':'Yen faible (USD/JPY en hausse) : appétit pour le risque, favorable au pétrole. Yen fort : fuite vers le refuge, défavorable au pétrole.'}">Yen</th>`);
          t.querySelectorAll('tbody tr').forEach(tr=>{const d=dParse51(tr.cells[0]&&tr.cells[0].textContent),J=d&&jpy51At(d),v=J&&nn(J.v)&&nn(J.p)&&J.p>0?J.v/J.p-1:null;
            const st=!nn(v)?null:Math.abs(v)<0.0005?['am','Yen stable']:v<0?[gold?'ok':'ko','Yen fort']:[gold?'ko':'ok','Yen faible'];
            const hol=d&&typeof cmHolTxt==='function'?cmHolTxt(d):'<span class="meta">—</span>';
            tr.cells[at].insertAdjacentHTML('afterend',`<td class="n">${J&&nn(J.v)?nf(J.v,3):hol}</td><td class="n ${nn(v)?cls(v):''}">${nn(v)?sgn(v*100,2):'—'}</td><td class="${st?(st[0]==='ok'?'cf-up':st[0]==='ko'?'cf-dn':'cf-am'):''}">${st?`<span class="tag ${st[0]}">${st[1]}</span>`:'—'}</td>`);});}}
      /* après l'ajout des colonnes yen, les index sont relus */
      H.splice(0,H.length,...[...t.querySelectorAll('thead th')].map(th=>th.textContent.replace(/\s*i\s*$/,'').trim()));
      /* USD/CNY en repli du USD/CNH */
      const jc=col(/^USD\/CNH$/);if(jc>=0)t.querySelectorAll('tbody tr').forEach(tr=>{const d=dParse51(tr.cells[0]&&tr.cells[0].textContent),c=tr.cells[jc];if(d&&c&&prov51('cny',d)&&!c.querySelector('.y51'))c.insertAdjacentHTML('beforeend','<sup class="cmf y51" title="USD/CNY onshore (Yahoo Finance) : le USD/CNH offshore n\'est pas publié ce jour-là">y</sup>');});
      /* 5. pourquoi de chaque signal + mise en forme des indicateurs */
      const cols=[[col(/^Brent vs Chine$/),'chine'],[conf&&!H.includes('Signal Or / USD')?col(/^Structure$/):-1,'struct'],[col(/^Signal Or \/ USD$/),'gold'],[H.includes('Signal Or / USD')?col(/^Structure$/):-1,'goldst'],[col(/^Signal argent$/),'silver']].filter(x=>x[0]>=0);
      const cSp=conf?col(/^Spread$/):-1,cZ=conf?col(/^Z-score \d+ j$/):-1;
      t.querySelectorAll('tbody tr').forEach(tr=>{const d=dParse51(tr.cells[0]&&tr.cells[0].textContent),i=d?ix.get(d):undefined;if(i===undefined)return;const r=R[i];if(!r)return;
        cols.forEach(([j,k])=>{const c=tr.cells[j];if(!c||c.querySelector('.why51'))return;const w=why51(k,r,s,i);if(w)c.insertAdjacentHTML('beforeend',`<div class="why51">${esc(w)}</div>`);});
        const paint=(j,k)=>{const c=tr.cells[j];if(!c||!k)return;c.classList.remove('cf-up','cf-dn','cf-am');c.classList.add(k==='ok'?'cf-up':k==='ko'?'cf-dn':'cf-am');};
        if(cSp>=0&&nn(r.spread))paint(cSp,cmCls(r.spRk));if(cZ>=0&&nn(r.zSp))paint(cZ,cmCls(r.sigStruct));
        /* comptant non publié : la case le dit au lieu de « à relire » */
        if(prov51('gold',d)||prov51('silver',d))[...tr.cells].forEach(c=>{if(/^(à relire|NO DATA)$/.test(c.textContent.trim()))c.innerHTML='<span class="meta" title="Comptant non publié ce jour : cours du premier contrat à terme affiché (p), basis non calculable">comptant non publié</span>';});});});});
  /* 3. tableaux de tendance et de confirmation dépliés à l'ouverture */
  if(!W51.unf51){W51.unf51=1;P.querySelectorAll('.card.folded').forEach(c=>{const h=((c.querySelector(':scope>h2')||{}).textContent||'');if(/Tableau (de confirmation|chronologique)/.test(h)){const b=c.querySelector(':scope>h2 .fold42');if(b)b.click();}});}}
{const _rc=renderCM;renderCM=function(){if(ui.cmAll===undefined)ui.cmAll=true;const r=_rc.apply(this,arguments);try{cm51();}catch(e){console.error('cm51',e);}return r;};}
setTimeout(()=>{try{hist51Load();}catch(e){}},3000);

/* ---------------- 1 et 2 : tous les tableaux ---------------- */
let T51={};try{T51=JSON.parse(localStorage.getItem('fomo.tbl51')||'{}')||{};}catch(e){}
const SEL51={};
const t51Key=t=>{const c=t.closest('.card'),h=c&&c.querySelector(':scope>h2');const p=t.closest('[id^=p-]');const base=(p?p.id:'x')+'|'+(h?[...h.childNodes].map(n=>n.nodeType===3?n.textContent:(n.matches&&n.matches('button,select,.row,.fold42,.tag')?'':n.textContent)).join(' '):'').replace(/\d[\d\s,.]*/g,'#').replace(/\s+/g,' ').trim().slice(0,60);
  const all=c?[...c.querySelectorAll('table.tbl')]:[t];return base+'#'+all.indexOf(t);};
const t51Get=k=>Object.assign({c:1,h:1,cf:1},T51[k]||{});
const t51Row=tr=>((tr.cells[0]&&tr.cells[0].textContent)||'').replace(/\s+/g,' ').trim().slice(0,40)+'|'+[...tr.parentNode.children].filter(x=>x.cells[0]&&x.cells[0].textContent===tr.cells[0].textContent).indexOf(tr);
function t51Freeze(t,k){const hr=t.tHead&&t.tHead.rows[t.tHead.rows.length-1];const rows=[...t.rows];
  rows.forEach(r=>[...r.cells].forEach(c=>{if(c.classList.contains('fz51')){c.classList.remove('fz51','fz51e');c.style.left='';}}));
  if(!k||!hr)return;const n=Math.min(k,hr.cells.length-1);if(n<1)return;const L=[];let x=0;for(let j=0;j<n;j++){L.push(x);x+=hr.cells[j].getBoundingClientRect().width;}
  rows.forEach(r=>{if(r.cells.length<hr.cells.length-2)return;for(let j=0;j<n&&j<r.cells.length;j++){const c=r.cells[j];c.classList.add('fz51');c.style.left=L[j]+'px';if(j===n-1)c.classList.add('fz51e');}});}
function tbl51(){const M=document.getElementById('main');if(!M)return;
  M.querySelectorAll('table.tbl').forEach(t=>{if(!t.tHead||!t.tBodies[0]||t.closest('.tb51-skip')||t.offsetParent===null)return;const k=t51Key(t),o=t51Get(k),n=t.tBodies[0].rows.length;
    const w=t.parentElement&&t.parentElement.classList.contains('tw')?t.parentElement:t;
    if(n>=3&&!(w.previousElementSibling&&w.previousElementSibling.classList.contains('tb51'))){
      w.insertAdjacentHTML('beforebegin',`<div class="tb51 noprint" data-k="${esc(k)}"><span class="lb">Figer</span><select class="f" data-t51="c" aria-label="Colonnes figées">${[0,1,2,3].map(v=>`<option value="${v}"${o.c===v?' selected':''}>${v?v===1?'1re colonne':v+' premières colonnes':'aucune colonne'}</option>`).join('')}</select><label><input type="checkbox" data-t51="h"${o.h?' checked':''}> en-tête</label><label><input type="checkbox" data-t51="cf"${o.cf?' checked':''}> mise en forme</label><span class="meta">clic sur une ligne pour la repérer · ↑ ↓ pour se déplacer</span></div>`);}
    t.classList.toggle('hd51',!!o.h);t.classList.toggle('nohd51',!o.h);t.classList.toggle('nocf51',!o.cf);t.classList.add('t51');
    const sel=SEL51[k];[...t.tBodies[0].rows].forEach(tr=>{const on=!!sel&&t51Row(tr)===sel;if(tr.classList.contains('sel51')!==on)tr.classList.toggle('sel51',on);});
    t51Freeze(t,o.c);});}
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.t51)return;const bar=el.closest('.tb51');if(!bar)return;const k=bar.dataset.k,o=t51Get(k);
  o[el.dataset.t51]=el.type==='checkbox'?(el.checked?1:0):+el.value;T51[k]=o;try{localStorage.setItem('fomo.tbl51',JSON.stringify(T51));}catch(_){}e.stopPropagation();tbl51();},true);
document.addEventListener('click',e=>{const tr=e.target.closest&&e.target.closest('#main table.t51 tbody tr');if(!tr||e.target.closest('button,a,input,select,textarea,label,[data-act]'))return;
  const t=tr.closest('table'),k=t51Key(t),id=t51Row(tr);SEL51[k]=SEL51[k]===id?null:id;SEL51.last=k;tbl51();});
document.addEventListener('keydown',e=>{if(!/^Arrow(Up|Down)$/.test(e.key)||e.metaKey||e.ctrlKey||e.altKey)return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  const tr=document.querySelector('#main tr.sel51');if(!tr)return;const nx=e.key==='ArrowUp'?tr.previousElementSibling:tr.nextElementSibling;if(!nx)return;e.preventDefault();
  const t=tr.closest('table'),k=t51Key(t);SEL51[k]=t51Row(nx);tbl51();nx.scrollIntoView({block:'nearest'});});
{const _ra=renderAll;renderAll=function(){const r=_ra.apply(this,arguments);try{tbl51();}catch(e){console.error('tbl51',e);}return r;};}
{let q=0;const run=()=>{q=0;try{tbl51();}catch(e){}};const o=new MutationObserver(()=>{if(!q)q=setTimeout(run,80);});const st=()=>{const M=document.getElementById('main');if(M)o.observe(M,{childList:true,subtree:true});else setTimeout(st,300);};st();
  window.addEventListener('resize',()=>{clearTimeout(W51.rz);W51.rz=setTimeout(run,150);});}

/* ---------------- 7. étude de marché ---------------- */
const id51Has=o=>!!o&&Object.entries(o).some(([,v])=>Array.isArray(v)?v.length:String(v??'').trim());
function id51Keep(){try{const p=typeof prjCur==='function'&&S.prj&&S.prj.bp&&S.prj.bp.length?prjCur('bp'):null;if(p&&S.bp&&id51Has(S.bp.ident))p.ident51=clone(S.bp.ident);}catch(e){}}
/* la fiche est aussi gardée au niveau du dossier : rouvrir le dossier ou une version ne l'efface plus */
{const _pa=prjApply;prjApply=function(mod){const r=_pa.apply(this,arguments);try{if(mod==='bp'&&S.bp&&!id51Has(S.bp.ident)){const p=prjCur('bp');if(p&&id51Has(p.ident51))S.bp.ident=clone(p.ident51);}}catch(e){}return r;};}
try{if(S.bp&&!id51Has(S.bp.ident)&&S.prj&&S.prj.bp&&S.prj.bp.length){const p=prjCur('bp');if(p&&id51Has(p.ident51))S.bp.ident=clone(p.ident51);}}catch(e){}
/* chaque frappe est enregistrée (avant : seulement en quittant le champ) */
document.addEventListener('input',e=>{const el=e.target;if(!el||!el.closest||!el.closest('#id50'))return;clearTimeout(W51.idT);W51.idT=setTimeout(()=>{id51Keep();save();},400);});
document.addEventListener('change',e=>{if(e.target&&e.target.closest&&e.target.closest('#id50'))setTimeout(()=>{id51Keep();save();},0);});
/* pas de redessin de l'étude pendant une saisie : il reprend quand le champ est quitté */
const BP51={pending:false};
let ACT51=0;document.addEventListener('pointerdown',()=>{ACT51=Date.now();},true);document.addEventListener('keydown',e=>{if(e.key==='Enter')ACT51=Date.now();},true);document.addEventListener('submit',()=>{ACT51=Date.now();},true);
const bp51Typing=()=>{if(Date.now()-ACT51<900)return false;const a=document.activeElement;return!!(a&&a.closest&&a.closest('#p-bp')&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&!/^(checkbox|radio|button|submit)$/.test(a.type))));};
/* le dossier ne s'affiche qu'une fois l'étude de marché chargée */
function ld51HTML(){const L=S.bpLoad51,sec=Math.max(0,Math.round((Date.now()-L.at)/1000)),busy=typeof RS==='object'&&RS.busy&&RS.busy.bp;
  const st=sec<4?1:busy?2:sec<40?2:3,pc=Math.min(92,Math.round(8+sec/240*84));
  return`<div class="grid"><div class="card s12" id="ld51"><h2>Étude de marché en cours de chargement <span class="meta">${esc(S.bp.name||'dossier')}</span></h2>
    <div class="ld51-bar"><i style="width:${pc}%"></i></div><div class="meta ld51-t">${sec<60?sec+' s':Math.floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s'} · le dossier s'affichera complet, sans tableau vide, dès que tous les chiffres seront chargés</div>
    <ol class="ld51-s">${['Dossier créé','Recherche des sources publiques','Lecture des pages et extraction des chiffres sourcés','Application au dossier'].map((x,i)=>`<li class="${i<st?'done':i===st?'on':''}">${x}</li>`).join('')}</ol>
    <p class="note">La recherche tourne en arrière-plan : tu peux remplir la fiche ci-dessous en attendant, elle sert à cadrer la recherche.</p>
    <div class="row"><button class="btn sm" data-act="ld51skip">Afficher le dossier sans attendre</button></div></div>
    ${typeof id50Card==='function'?id50Card():''}</div>`;}
{const _rb=renderBP;renderBP=function(){
  if(ui.tab==='bp'&&bp51Typing()){BP51.pending=true;return;}BP51.pending=false;
  const L=S.bpLoad51;if(L&&typeof bpStarted==='function'&&bpStarted()&&S.bp&&!(S.bp.mktAI&&S.bp.mktAI.at>new Date(L.at).toISOString())&&Date.now()-L.at<20*60e3){
    return _rb.apply(this,arguments);}   /* v8.71 : le dossier reste affiché, une barre discrète suit la recherche (js/v871.js) */
  if(L){S.bpLoad51=null;save();}
  return _rb.apply(this,arguments);};}
document.addEventListener('focusout',()=>{setTimeout(()=>{if(BP51.pending&&!bp51Typing()&&ui.tab==='bp')renderBP();},200);},true);
setInterval(()=>{if(!S.bpLoad51||ui.tab!=='bp')return;const P=document.getElementById('ld51');if(!P){return;}const L=S.bpLoad51,sec=Math.round((Date.now()-L.at)/1000),pc=Math.min(92,Math.round(8+sec/240*84));
  const b=P.querySelector('.ld51-bar i'),t=P.querySelector('.ld51-t');if(b)b.style.width=pc+'%';if(t)t.firstChild.textContent=(sec<60?sec+' s':Math.floor(sec/60)+' min '+String(sec%60).padStart(2,'0')+' s')+' · le dossier s\'affichera complet, sans tableau vide, dès que tous les chiffres seront chargés';
  if(Date.now()-L.at>20*60e3){S.bpLoad51=null;save();renderAll();}},1000);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act=bp0go],[data-act=ld51skip]');if(!b)return;
  if(b.dataset.act==='ld51skip'){e.stopPropagation();S.bpLoad51=null;save();renderAll();return;}
  const F=document.getElementById('bp0form');if(F&&F.elements.name&&F.elements.name.value.trim())S.bpLoad51={at:Date.now()};},true);
{const _rm=rsMarket;rsMarket=async function(){const a0=S.bp&&S.bp.mktAI&&S.bp.mktAI.at;const r=await _rm.apply(this,arguments);
  try{if(S.bpLoad51&&S.bp&&S.bp.mktAI&&S.bp.mktAI.at!==a0){S.bpLoad51=null;save();renderAll();toast('Étude de marché chargée');}}catch(e){}return r;};}

/* recherche dans les longues listes (secteur…), avec « Autre » quand rien ne correspond */
const nrm51=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
function sel51(){const M=document.getElementById('main');if(!M)return;M.querySelectorAll('select').forEach(s=>{if(s.options.length<15||s.dataset.s51||s.closest('.tb51'))return;s.dataset.s51=1;
  const id='s51_'+Math.random().toString(36).slice(2,8);s.insertAdjacentHTML('beforebegin',`<span class="s51w"><input class="f s51" id="${id}" placeholder="Rechercher dans la liste…" autocomplete="off" aria-label="Rechercher dans la liste"><span class="s51l" hidden></span></span>`);});}
function s51Pick(inp,val,txt){const w=inp.closest('.s51w'),s=w&&w.nextElementSibling;if(!s||s.tagName!=='SELECT')return;
  if(val==='__other51'){const o=[...s.options].find(o=>/^__autre$|^autre$|^other$/i.test(o.value)||/^Autre/i.test(o.textContent));if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));s.dispatchEvent(new Event('input',{bubbles:true}));
      setTimeout(()=>{const F=s.form||document.getElementById('bp0form'),x=F&&F.elements&&F.elements.secOther,box=document.getElementById('bp0autre');if(box)box.hidden=false;if(x){x.value=txt;x.focus();}},30);}}
  else{s.value=val;s.dispatchEvent(new Event('change',{bubbles:true}));s.dispatchEvent(new Event('input',{bubbles:true}));}
  inp.value='';const l=w.querySelector('.s51l');l.hidden=true;}
document.addEventListener('input',e=>{const inp=e.target;if(!inp.classList||!inp.classList.contains('s51'))return;const w=inp.closest('.s51w'),s=w.nextElementSibling,l=w.querySelector('.s51l'),q=nrm51(inp.value.trim());
  if(!q){l.hidden=true;return;}const hit=[...s.options].filter(o=>o.value!==''&&!/^__autre$/i.test(o.value)&&nrm51(o.textContent).includes(q)).slice(0,10),hasOther=[...s.options].some(o=>/^__autre$|^autre$|^other$/i.test(o.value)||/^Autre/i.test(o.textContent));
  l.innerHTML=hit.map(o=>`<button type="button" data-s51v="${esc(o.value)}">${esc(o.textContent)}</button>`).join('')+(hasOther?`<button type="button" data-s51v="__other51" class="s51o">Autre : « ${esc(inp.value.trim())} »</button>`:'')+(!hit.length&&!hasOther?'<span class="meta">Aucun résultat</span>':'');l.hidden=false;});
document.addEventListener('keydown',e=>{const inp=e.target;if(!inp.classList||!inp.classList.contains('s51')||e.key!=='Enter')return;e.preventDefault();const b=inp.closest('.s51w').querySelector('.s51l button');if(b)s51Pick(inp,b.dataset.s51v,inp.value.trim());});
document.addEventListener('mousedown',e=>{const b=e.target.closest&&e.target.closest('[data-s51v]');if(!b)return;e.preventDefault();const inp=b.closest('.s51w').querySelector('.s51');s51Pick(inp,b.dataset.s51v,inp.value.trim());},true);
document.addEventListener('focusout',e=>{if(e.target.classList&&e.target.classList.contains('s51'))setTimeout(()=>{const l=e.target.closest('.s51w')&&e.target.closest('.s51w').querySelector('.s51l');if(l)l.hidden=true;},150);});
{let q=0;const o=new MutationObserver(()=>{if(!q)q=setTimeout(()=>{q=0;try{sel51();}catch(e){}},80);});const st=()=>{const M=document.getElementById('main');if(M)o.observe(M,{childList:true,subtree:true});else setTimeout(st,300);};st();}

(()=>{const st=document.createElement('style');st.textContent=`
/* lignes repérées */
#main table.t51 tbody tr{cursor:pointer}
#main table.t51 tbody tr.sel51>td{box-shadow:inset 0 2px 0 #3B82F6,inset 0 -2px 0 #3B82F6,inset 0 0 0 999px rgba(59,130,246,.10)}
#main table.t51 tbody tr.sel51>td:first-child{box-shadow:inset 2px 0 0 #3B82F6,inset 0 2px 0 #3B82F6,inset 0 -2px 0 #3B82F6,inset 0 0 0 999px rgba(59,130,246,.10)}
#main table.t51 tbody tr.sel51>td:last-child{box-shadow:inset -2px 0 0 #3B82F6,inset 0 2px 0 #3B82F6,inset 0 -2px 0 #3B82F6,inset 0 0 0 999px rgba(59,130,246,.10)}
/* colonnes et en-tête figés */
#main table.t51 .fz51{position:sticky;z-index:1;background-color:var(--pane,#111113)}
#main table.t51 th.fz51{z-index:4}
#main table.t51 .fz51e{border-right:1px solid var(--line2,#3F3F46)}
#main table.hd51 thead th{position:sticky;top:0;z-index:3;background-color:var(--pane,#111113)}
#main table.nohd51 thead th{position:static!important}
.tb51{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:2px 0 6px;font-size:11.5px;color:var(--mute)}
.tb51 .lb{font-weight:600;color:var(--text)}.tb51 select.f{width:auto;min-height:0;height:24px;padding:0 6px;font-size:11.5px}
.tb51 label{display:inline-flex;align-items:center;gap:4px;cursor:pointer}
/* mise en forme conditionnelle : fond de la case */
#main .tbl td.up,#main .tbl td.cf-up,#main .tbl td:has(>.tag.ok){background-color:var(--upbg)}
#main .tbl td.down,#main .tbl td.cf-dn,#main .tbl td:has(>.tag.ko){background-color:var(--downbg)}
#main .tbl td.cf-am,#main .tbl td:has(>.tag.am){background-color:var(--amberbg)}
#main .tbl td.fz51.up,#main .tbl td.fz51.cf-up{background-image:linear-gradient(var(--upbg),var(--upbg))}
#main .tbl td.fz51.down,#main .tbl td.fz51.cf-dn{background-image:linear-gradient(var(--downbg),var(--downbg))}
#main .tbl.nocf51 td{background-color:transparent!important;background-image:none!important}
#main .tbl.nocf51 td.fz51{background-color:var(--pane,#111113)!important}
.am51{color:var(--amber,#D97706)}
/* pourquoi du signal */
.why51{margin-top:3px;font-size:10.5px;line-height:1.3;color:var(--text);opacity:.8;white-space:normal;min-width:260px;max-width:420px}
/* répartition des signaux */
#sp51 .sp51-v{margin:0 0 10px;line-height:1.55}#sp51 .sp51-v .tag{margin-right:6px}
#sp51 .sp51-bar{display:flex;height:26px;border-radius:6px;overflow:hidden;margin:0 0 12px;font-size:11.5px;font-weight:700}
#sp51 .sp51-bar span{display:flex;align-items:center;justify-content:center;color:#fff;min-width:34px}
#sp51 .sp51-bar .ok{background:#10B981}#sp51 .sp51-bar .am{background:#D97706}#sp51 .sp51-bar .ko{background:#DC2626}
/* chargement de l'étude */
#ld51 .ld51-bar{height:8px;border-radius:99px;background:var(--line,#27272A);overflow:hidden;margin:6px 0 6px}
#ld51 .ld51-bar i{display:block;height:100%;background:var(--accent,#3B82F6);transition:width .8s ease}
#ld51 .ld51-s{margin:12px 0;padding-left:20px;line-height:1.9;color:var(--mute)}
#ld51 .ld51-s li.done{color:var(--up,#10B981)}#ld51 .ld51-s li.done::marker{content:'✓  '}
#ld51 .ld51-s li.on{color:var(--hi,#FAFAFA);font-weight:600}
/* recherche dans les listes */
.s51w{position:relative;display:block;margin-bottom:4px}.s51w .s51{width:100%}
.s51l{position:absolute;left:0;right:0;top:100%;z-index:30;display:flex;flex-direction:column;max-height:260px;overflow:auto;background:var(--pane,#111113);border:1px solid var(--line2,#3F3F46);border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.s51l[hidden]{display:none}
.s51l button{all:unset;padding:7px 10px;cursor:pointer;font-size:12.5px;color:var(--text)}.s51l button:hover{background:var(--accentbg)}
.s51l .s51o{border-top:1px solid var(--line);color:var(--accent,#3B82F6)}.s51l .meta{padding:7px 10px}
@media print{.tb51,.s51w{display:none!important}#main table.t51 tbody tr.sel51>td{box-shadow:none}}`;document.head.appendChild(st);})();
