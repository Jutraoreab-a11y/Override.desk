/* ============ Volet 5 : Commodities & flows ============ */
const CM_ASSETS={brent:'Brent / WTI',gold:'Or / Argent'};   /* v8.37 : or et argent réunis dans une seule vue */
const CM_INST={brent:'Brent spot',wti:'WTI spot',brentF:'Brent futur',gold:'Or spot',goldF:'Or futur',silver:'Argent spot',silverF:'Argent contrat',cnh:'USD/CNH',spx:'S&P 500',dxy:'Dollar Index (DXY)',brentS:'Brent ICE (spread)',wtiF:'WTI NYMEX (spread)'};
function cmP(){return S.cm.p;}
/* Jours fériés de place (aucune cotation : la case l'indique au lieu de rester vide) */
const CM_HOL={us:new Set(['2025-01-01','2025-01-09','2025-01-20','2025-02-17','2025-04-18','2025-05-26','2025-06-19','2025-07-04','2025-09-01','2025-11-27','2025-12-25','2026-01-01','2026-01-19','2026-02-16','2026-04-03','2026-05-25','2026-06-19','2026-07-03','2026-09-07','2026-11-26','2026-12-25']),
  uk:new Set(['2025-01-01','2025-04-18','2025-04-21','2025-05-05','2025-05-26','2025-08-25','2025-12-25','2025-12-26','2026-01-01','2026-04-03','2026-04-06','2026-05-04','2026-05-25','2026-08-31','2026-12-25','2026-12-28'])};
const cmHolTxt=(d,pref)=>{const us=CM_HOL.us.has(d),uk=CM_HOL.uk.has(d),t=pref==='uk'?(uk?'férié Londres':us?'férié New York':''):(us?'férié New York':uk?'férié Londres':'');return t?`<span class="meta">${t}</span>`:'<span class="meta" title="Séance ouvrée sans cours enregistré : à relire (Tout mettre à jour)">à relire</span>';};
const cmV=(v,dg,d,pref)=>nn(v)?nf(v,dg):cmHolTxt(d,pref);
const cmProv=(d,k)=>typeof CM_1112==='object'&&CM_1112.prov[k]&&CM_1112.prov[k].includes(d);
const cmLiveT=d=>{if(typeof CM_1112!=='object'||d!==CM_1112.meta.at.slice(0,10))return'';return' <span class="meta">'+new Date(CM_1112.meta.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+'</span>';};
const cmM2=d=>typeof M71==='object'&&M71.s&&M71.s.k71&&M71.s.k71[d]?M71.s.k71[d].t==='m2':typeof CM_1112==='object'&&CM_1112.m2.includes(d);
/* Seuils de mise en conditionnelle (repris du classeur, modifiables) */
const CM_TH={sp:[0,3,6,10,15],bB:[0,1,3,6],bBr:[1.5,3.5,6],bS:[-0.15,0,0.08],bG:[-8,0,4]};
function cmTh(){const P=S.cm.p;if(!P.th)P.th=clone(CM_TH);Object.keys(CM_TH).forEach(k=>{if(!P.th[k])P.th[k]=clone(CM_TH[k]);});return Object.fromEntries(Object.entries(P.th).map(([k,a])=>[k,a.map(Number)]));}
const cmStrip=t=>String(t||'').replace(/^[^\p{L}\p{N}]+/u,'').replace(/\s+/g,' ').trim();
function cmCls(t){const u=String(t||'').toUpperCase();
  if(!t||/NO DATA|MANQUE/.test(u))return'';
  if(/GÉOPOLITIQUE|NEUTRE|TENSION|ATTENTION|PIVOT|FLUX TENDUS|PARITÉ|CONVERGENCE|MODÉRÉ|SERRÉ|FLAT|STANDARD|SAINE \(|STRUCTURE SAINE/.test(u)&&!/BUY NOW|SELL NOW/.test(u))return'am';
  if(/SELL|VENTE|ALERTE|CAPITULATION|RUPTURE|PANIQUE|BLOCAGE|BAISSIER|BAISSIÈRE|CRITIQUE|DISTRIBUTION|SURCHAUFFE|EXTRÊME|SURCHARGE|PRESSION SUR|FAIBLESSE|BAISSE SAINE/.test(u))return'ko';
  if(/BUY|ACHAT|HAUSSE|ACCUMULATION|RÉSILIENCE|SAIN|HAUSSIER|BON/.test(u))return'ok';
  return'am';}
function cmDays(d0){if(!d0.length)return d0;const out=new Set(d0),t=new Date(d0[0]+'T12:00:00Z'),end=new Date(d0[d0.length-1]+'T12:00:00Z');
  for(;t<=end;t.setUTCDate(t.getUTCDate()+1)){const w=t.getUTCDay();if(w>0&&w<6)out.add(t.toISOString().slice(0,10));}return[...out].sort();}
/* Fusion des séries du classeur et des imports CSV */
function cmSeries(){
  const add=S.cm.add||{},keys=Object.keys(CM_INST),map={};
  keys.forEach(k=>{const m=new Map();CMD.d.forEach((d,i)=>{const c=CMD[k+'C'][i];if(c!==null)m.set(d,[c,CMD[k+'O']?CMD[k+'O'][i]:null,CMD[k+'V']?CMD[k+'V'][i]:(k==='spx'?CMD.spxV[i]:null)]);});
    Object.entries(add[k]||{}).forEach(([d,r])=>m.set(d,r));map[k]=m;});
  /* Axe des dates : union des séances Brent, WTI, or et argent (le comptant des métaux est publié les jours sans Brent daté) */
  const d0=[...new Set(['brent','wti','gold','silver'].flatMap(k=>[...map[k].keys()]))].sort();
  /* v8.29 : aucune date sautée. Chaque jour ouvré (lundi à vendredi) entre la première et la dernière séance a sa ligne,
     même sans cours : la case dit alors « férié » ou « à relire » au lieu de disparaître du tableau */
  const d=cmDays(d0);
  const col=(k,j)=>d.map(x=>{const r=map[k].get(x);return r?r[j]:null;});
  const s={d};keys.forEach(k=>{s[k]=col(k,0);s[k+'O']=col(k,1);s[k+'V']=col(k,2);});return s;
}
const win=(a,i,n)=>a.slice(Math.max(0,i-n+1),i+1).filter(v=>v!==null&&isFinite(v));
function mean(a){return a.length?sum(a)/a.length:NaN;}
function sd(a){if(a.length<2)return NaN;const m=mean(a);return Math.sqrt(sum(a.map(v=>(v-m)**2))/(a.length-1));}
function corr(x,y,i,n){const X=[],Y=[];for(let j=Math.max(0,i-n+1);j<=i;j++){if(x[j]!==null&&y[j]!==null){X.push(x[j]);Y.push(y[j]);}}if(X.length<3)return NaN;const mx=mean(X),my=mean(Y);let a=0,b=0,c=0;X.forEach((v,j)=>{a+=(v-mx)*(Y[j]-my);b+=(v-mx)**2;c+=(Y[j]-my)**2;});return a/Math.sqrt(b*c);}
function zAt(a,i,n){if(a[i]===null)return NaN;const w=win(a,i,n);return(a[i]-mean(w))/sd(w);}
function pctRank(a,i,n){if(a[i]===null)return NaN;const w=win(a,i,n);if(w.length<2)return NaN;return w.filter(v=>v<a[i]).length/(w.length-1);}
const nn=v=>v!==null&&isFinite(v);
function cmCalc(){
  const s=cmSeries(),P=cmP(),N=s.d.length,R=[],th=cmTh(),tSp=th.sp,tBb=th.bB,tBr=th.bBr,tS=th.bS,tG=th.bG;
  /* Spread Brent − WTI : écart entre les deux premiers contrats (ICE Brent − NYMEX WTI), mesure de marché standard ; à défaut, écart des deux cotations du classeur */
  const spread=s.d.map((_,i)=>nn(s.brentS&&s.brentS[i])&&nn(s.wtiF&&s.wtiF[i])?s.brentS[i]-s.wtiF[i]:nn(s.brent[i])&&nn(s.wti[i])?s.brent[i]-s.wti[i]:null);
  const bB=s.d.map((_,i)=>nn(s.brent[i])&&nn(s.brentF[i])?s.brent[i]-s.brentF[i]:null);
  const bS=s.d.map((_,i)=>nn(s.silver[i])&&nn(s.silverF[i])?s.silver[i]-s.silverF[i]:null);
  const bG=s.d.map((_,i)=>nn(s.gold[i])&&nn(s.goldF[i])?s.gold[i]-s.goldF[i]:null);
  const silDist=s.d.map((_,i)=>nn(s.silver[i])?s.silver[i]-mean(win(s.silver,i,20)):null);
  for(let i=0;i<N;i++){const p=i-1,r={i,d:s.d[i]};
    r.spread=spread[i];r.bB=bB[i];r.bS=bS[i];r.bG=bG[i];
    const x=r.spread;
    r.spSt=!nn(x)?'NO DATA':x>=-10&&x<=tSp[0]?'Risque logistique US':x>tSp[0]&&x<=tSp[1]?'Moyen':x>tSp[1]&&x<=tSp[2]?'Bon':x>tSp[2]&&x<=tSp[3]?'Attention':x>tSp[3]&&x<=tSp[4]?'Situation critique':'Panique';
    r.spRk=!nn(x)?'':x>=-10&&x<=tSp[0]?"BLOCAGE LOGISTIQUE US : le brut américain reste coincé localement. L'approvisionnement mondial dépend entièrement du Brent.":x>tSp[0]&&x<=tSp[1]?"FLUX TENDUS US : l'offre américaine est insuffisante pour soulager le marché mondial. Le Brent compense.":x>tSp[1]&&x<=tSp[2]?"APPROVISIONNEMENT SAIN : arbitrage fluide. Le marché mondial s'approvisionne correctement.":x>tSp[2]&&x<=tSp[3]?"PRESSION SUR L'OFFRE : l'approvisionnement global se tend. Le Brent surperforme le WTI (risque géopolitique majeur).":x>tSp[3]&&x<=tSp[4]?"SURCHARGE D'ARBITRAGE : le Brent est devenu trop cher par rapport au WTI. Risque de blocage de la demande mondiale.":"RUPTURE DE FLUX : panique sur les approvisionnements. Le marché physique mondial est déconnecté.";
    const e=r.bB,ep=p>=0?bB[p]:null;
    r.bBSt=!nn(e)?'NO DATA':e>=-30&&e<=tBb[0]?'Contango':e>tBb[0]&&e<=tBb[1]?'Flat / légère backwardation':e>tBb[1]&&e<=tBb[2]?'Backwardation modérée':e>tBb[2]&&e<=tBb[3]?'Forte backwardation':e>tBb[3]?'Backwardation de crise':'';
    r.bBRk=!nn(e)?'':e<tBb[0]?"CONTANGO : surplus de pétrole, le stockage coûte cher. Si le Yuan est faible, signal de vente puissant.":e<=tBr[0]?(nn(ep)&&e<ep?"CONTANGO SERRÉ : le spread se resserre vers l'équilibre. Base saine, hausse très probable.":"BACKWARDATION SAINE : équilibre dynamique. La demande est présente sans être paniquée."):e<=tBr[1]?"BACKWARDATION FORTE : demande physique dominante. Le marché a besoin de barils maintenant. Signal baissier.":e<=tBr[2]?"SURCHAUFFE PHYSIQUE : tension extrême sur les livraisons. Prix fragile, trop cher pour les raffineurs. Signal baissier si Yuan fort.":"RUPTURE / PANIQUE : pénurie réelle ou peur irrationnelle. Risque de retournement baissier violent par destruction de la demande.";
    const h=r.bS;
    r.bSSt=!nn(h)?'NO DATA':h<tS[0]?'Contango extrême':h<tS[1]?'Contango standard':h===tS[1]?'Parité sans arbitrage':h<=tS[2]?'Tension':'Panique : backwardation critique';
    r.bSRk=!nn(h)?'':h<tS[0]?"Stockage saturé (opportunité d'arbitrage cash & carry)":h<tS[1]?'Structure saine (marché normalement approvisionné)':h===tS[1]?'Convergence parfaite spot / futur':h<=tS[2]?'Backwardation initiale (demande physique en hausse à court terme)':'Backwardation critique (pénurie de métal physique, crise de liquidité)';
    const k=r.bG;
    r.bGSt=!nn(k)?'NO DATA':k<tG[0]?'Contango extrême':k<tG[1]?'Contango standard':k===tG[1]?'Parité sans arbitrage':k<=tG[2]?'Tension':'Panique macro';
    r.bGRk=!nn(k)?'':k<tG[0]?"Surcharge de portage (opportunité d'arbitrage cash & carry)":k<tG[1]?'Structure saine (marché normalement approvisionné)':k===tG[1]?'Convergence parfaite spot / futur':k<=tG[2]?'Prime sur le physique (stress bancaire)':'Backwardation critique (fuite vers le physique, crise systémique)';
    /* Confirmation Brent */
    r.zSp=zAt(spread,i,+P.zWin);r.pct=pctRank(spread,i,+P.pctWin);
    r.cC20=corr(s.brent,s.cnh,i,+P.cS);r.cC60=corr(s.brent,s.cnh,i,+P.cM);r.cWB=corr(s.brent,s.wti,i,+P.cS);
    const g=r.zSp;
    r.sigStruct=!nn(g)?'NO DATA':g>2?'RETOURNEMENT BAISSIER : Brent en surchauffe statistique (> +2). Risque de correction.':g<-2?"RETOURNEMENT HAUSSIER : Brent en capitulation statistique (< −2). Opportunité d'achat.":Math.abs(g)<=.75?'ZONE NEUTRE : le prix est proche de sa moyenne. Pas de signal.':g>0?'TENDANCE HAUSSIÈRE : flux acheteur modéré.':'TENDANCE BAISSIÈRE : flux vendeur modéré.';
    const pvn=(A,k)=>{for(let j=k-1;j>=0;j--)if(A[j]!==null&&A[j]!==undefined)return A[j];return null;},B=s.brent[i],Bp=pvn(s.brent,i),D=s.cnh[i],Dp=pvn(s.cnh,i);
    r.sigChine=!(nn(B)&&nn(D)&&nn(r.spread)&&nn(r.bB)&&nn(Bp)&&nn(Dp))?'NO DATA':B>Bp&&D>=Dp?'BUY GÉOPOLITIQUE : le Brent monte mais le Yuan stagne ou baisse. Hausse non soutenue par la Chine.':B<Bp&&D<Dp&&(r.spread>8||r.bB>3)?'SELL PRESSION TECHNIQUE : le Yuan monte mais le Brent chute. Pression des spreads (WTI-Brent / basis) trop forte.':B>Bp&&D<Dp?'BUY NOW SOUTIEN CHINE : hausse saine. Le Yuan se renforce et tire le prix vers le haut.':B<Bp&&D>Dp?'SELL NOW FAIBLESSE ÉCO : le Yuan chute et le pétrole capitule. Ralentissement global.':'NEUTRE : flux équilibrés.';
    /* Confirmation Or / Argent */
    const Gd=s.gold[i],Gp=pvn(s.gold,i),Sv=s.silver[i];
    r.gs=nn(Gd)&&nn(Sv)?Gd/Sv:NaN;r.gb=nn(Gd)&&nn(B)?Gd/B:NaN;r.cCG=corr(s.gold,s.dxy||s.cnh,i,+P.cS);r.zG=zAt(s.gold,i,+P.zWin);
    r.perf=nn(s.goldV[i])&&nn(s.spxV[i])?(s.goldV[i]-s.spxV[i])*100:NaN;
    /* v8.42 : l'or se lit face au dollar (DXY), pas face au yuan */
    const X=s.dxy?s.dxy[i]:null,Xp=s.dxy?pvn(s.dxy,i):null;
    r.sigGold=!(nn(Gd)&&nn(X)&&nn(Gp)&&nn(Xp))?'NO DATA':X<Xp&&Gd>Gp?"ACHAT FONDAMENTAL : le dollar (DXY) recule, l'or monte. Mouvement sain, porté par la baisse du billet vert.":X>=Xp&&Gd>Gp?"RÉSILIENCE : l'or monte malgré un dollar ferme. Forte demande refuge ou banques centrales.":X>Xp&&Gd<Gp?"VENTE MACRO : le dollar se renforce, l'or recule. Pression classique du billet vert.":X<=Xp&&Gd<Gp?"ALERTE ROUGE : le dollar baisse mais l'or baisse aussi. Faiblesse propre à l'or (ventes, taux réels en hausse).":'NEUTRE';
    const H=r.zG,J=r.perf;
    r.sigGoldSt=!(nn(H)&&nn(J))?'NO DATA':H>1.5?(J<0?'DISTRIBUTION (vente institutionnelle)':'SURCHAUFFE (euphorie)'):H<-1.5?(J>0?'ACCUMULATION (achat institutionnel)':'CAPITULATION (panique)'):Math.abs(H)<.75?'PIVOT / NEUTRE':J>0?'HAUSSE SAINE':'BAISSE SAINE';
    r.cCS=corr(s.silver,s.dxy||s.cnh,i,+P.cS);r.zS=zAt(s.silver,i,20);r.sDist=silDist[i];const sdp=p>=0?silDist[p]:null;
    r.sigSilver=!(nn(r.zS)&&nn(r.sDist))?'NO DATA':r.zS>1.7?(r.sDist<0?'SELL NOW DISTRIBUTION ARGENT':'BUY NOW EUPHORIE ARGENT'):r.zS<-1.7?(nn(sdp)&&sdp>0?'ATTENTION BUY : ACCUMULATION ARGENT si USD faible':'SELL : CAPITULATION ARGENT si USD fort'):Math.abs(r.zS)<.75?'NEUTRE ARGENT':r.sDist>0?'BUY NOW : HAUSSE SAINE ARGENT':'SELL NOW : BAISSE SAINE ARGENT';
    R.push(r);}
  return{s,R,N};
}
function cmCorrLab(v){const P=cmP();return!nn(v)?'—':Math.abs(v)>P.cStrong?'forte':Math.abs(v)>P.cMod?'modérée':'faible';}
function cmImport(txt,inst){
  const L=txt.replace(/\r/g,'').split('\n').filter(x=>x.trim());if(L.length<2)return 0;
  const sep=L[0].includes(';')?';':',',split=l=>{const o=[];let cur='',q=false;for(const ch of l){if(ch==='"'){q=!q;continue;}if(ch===sep&&!q){o.push(cur);cur='';}else cur+=ch;}o.push(cur);return o.map(x=>x.trim());};
  const h=split(L[0]).map(x=>x.toLowerCase()),ix=(...k)=>h.findIndex(x=>k.some(y=>x.startsWith(y)));
  const iD=Math.max(0,ix('date')),iC=ix('dernier','price','close','clôture'),iO=ix('ouv','open'),iV=ix('variation','change');
  const num=v=>{v=String(v||'').replace(/\s/g,'').replace('%','');if(/\d,\d/.test(v)&&v.includes('.'))v=v.replace(/\./g,'');return parseFloat(v.replace(',','.'));};
  const dt=v=>{let m=String(v).match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);if(m)return`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[0]:null;};
  S.cm.add=S.cm.add||{};S.cm.add[inst]=S.cm.add[inst]||{};let n=0;
  L.slice(1).forEach(l=>{const c=split(l),d=dt(c[iD]),v=num(c[iC<0?1:iC]);if(!d||!isFinite(v))return;const o=iO>=0?num(c[iO]):NaN,va=iV>=0?num(c[iV])/100:NaN;S.cm.add[inst][d]=[v,isFinite(o)?o:null,isFinite(va)?va:null];n++;});
  return n;
}
function renderCM(){
  if(ui.cmA==='silver'&&!ui.cmSilverPass)ui.cmA='gold';if(!CM_ASSETS[ui.cmA]&&!ui.cmSilverPass)ui.cmA='brent';
  const X=mktX(),MA=mktAll(),MX=MA[X.main]||MA.brent,noMain=!mktPts(X.main).length;
  const C=cmCalc(),{s,R,N}=C,a=ui.cmA,oil=a==='brent',tab=ui.cmT||'t',last=R[N-1],E=ui.edit,P=cmP();
  const li=(()=>{for(let i=N-1;i>=0;i--)if(s[a][i]!==null)return i;return N-1;})(),r=R[li];
  const px=s[a][li],pv=s[a+'V'][li],lastD=s.d[N-1],age=Math.round((new Date()-new Date(lastD+'T00:00:00'))/864e5);
  const fd=d=>new Date(d+'T00:00:00').toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'});
  const ind={brent:['Basis Brent (spot − futur)','bB','bBSt','bBRk'],wti:['Spread Brent − WTI','spread','spSt','spRk'],gold:['Basis Or (spot − futur)','bG','bGSt','bGRk'],silver:['Basis Argent (spot − contrat)','bS','bSSt','bSRk']}[a];
  const sigMain=oil?r.sigChine:a==='gold'?r.sigGold:r.sigSilver,sigStruct=oil?r.sigStruct:a==='gold'?r.sigGoldSt:'';
  const tag=t=>`<span class="tag ${cmCls(t)}">${esc(cmStrip(t).split(' : ')[0])}</span>`;
  const nRows=ui.cmAll?N:Math.min(N,60),rows=R.slice(-nRows).reverse();
  let table,chartId='cm-ch',chartMake;
  const prevOf=(k,i)=>{for(let j=i-1;j>=0;j--)if(s[k][j]!==null)return s[k][j];return null;};
  if(tab==='t'&&oil){
    table=`<table class="tbl fin"><thead><tr><th>Date</th><th class="n">Ouv.</th><th class="n">En cours</th><th class="n">Ferm. (veille)</th><th class="n">Var.</th><th class="n" title="Premier contrat à terme ICE Brent">Brent futur</th><th class="n">Var. futur</th><th class="n">WTI</th><th class="n">Var. WTI</th><th class="n" title="Écart entre le premier contrat ICE Brent et le premier contrat NYMEX WTI">Spread Brent − WTI</th><th class="n">Basis Brent (spot − futur)</th><th>État du marché</th><th>Risque et interprétation</th></tr></thead><tbody>${rows.map(x=>{const i=x.i,chg=k=>{const V=s[k+'V']&&s[k+'V'][i];if(nn(V))return V;if(!nn(s[k][i]))return null;const p=prevOf(k,i);return nn(p)&&p>0?s[k][i]/p-1:null;},v=chg('brent'),w=chg('wti'),vf=chg('brentF'),st=(a,b)=>a==='NO DATA'?'':`<span class="tag ${cmCls(b)}">${esc(a)}</span>`;const sup=(t,tt)=>`<sup class="cmf" title="${tt}">${t}</sup>`,f=x.d>='2026-06-15'&&nn(s.brentO[i])?sup('f','Ouverture du premier contrat ICE : le Brent daté est une cotation de clôture, sans ouverture'):'',pB=cmProv(x.d,'brent')?sup('p','Provisoire : Brent daté pas encore publié par l\'EIA, premier contrat ICE en attendant'):'',pW=cmProv(x.d,'wti')?sup('p','Provisoire : WTI Cushing pas encore publié par l\'EIA, premier contrat NYMEX en attendant'):'',m2=cmM2(x.d)?sup('c1−c2','Écart entre le premier et le deuxième contrat ICE, faute de Brent daté publié'):'',stx=st(x.spSt,x.spRk)+st(x.bBSt,x.bBRk);
      return`<tr><td>${fd(x.d)}${cmLiveT(x.d)}</td><td class="n">${cmV(s.brentO[i],2,x.d,'us')}${f}</td><td class="n">${cmV(s.brent[i],2,x.d,'uk')}${pB}</td><td class="n">${nf(prevOf('brent',i),2)}</td><td class="n ${nn(v)?cls(v):''}">${nn(v)?sgn(v*100,2):cmHolTxt(x.d,'uk')}</td><td class="n">${cmV(s.brentF[i],2,x.d,'uk')}</td><td class="n ${nn(vf)?cls(vf):''}">${nn(vf)?sgn(vf*100,2):cmHolTxt(x.d,'uk')}</td><td class="n">${cmV(s.wti[i],2,x.d,'us')}${pW}</td><td class="n ${nn(w)?cls(w):''}">${nn(w)?sgn(w*100,2):cmHolTxt(x.d,'us')}</td><td class="n">${cmV(x.spread,2,x.d)}</td><td class="n">${cmV(x.bB,2,x.d,'us')}${nn(x.bB)?m2:''}</td><td><div class="col" style="gap:4px;align-items:flex-start">${stx||cmHolTxt(x.d)}</div></td><td class="wrap">${x.spRk?'<b>Spread :</b> '+esc(x.spRk):''}${x.bBRk?'<br><b>Basis :</b> '+esc(x.bBRk):''}${!x.spRk&&!x.bBRk?'<span class="meta">Séance incomplète : une place fermée, indicateurs non calculés ce jour-là.</span>':''}</td></tr>`;}).join('')}</tbody></table>`;
    chartMake=el=>{const ch=lwBase(el,p=>nf(p,2)),pts=k=>s.d.map((d,i)=>s[k][i]!==null?{time:d,value:s[k][i]}:null).filter(Boolean);
      const b=ch.addLineSeries({color:'#E4E4E7',lineWidth:2,priceLineVisible:false,title:'Brent'});b.setData(pts('brent'));
      const w=ch.addLineSeries({color:'#6B8AB8',lineWidth:1,lineStyle:0,priceLineVisible:false,title:'WTI'});w.setData(pts('wti'));
      ch.priceScale('right').applyOptions({scaleMargins:{top:.06,bottom:.34}});
      const h=ch.addHistogramSeries({priceScaleId:'ind',priceLineVisible:false,lastValueVisible:true,title:'Spread'});ch.priceScale('ind').applyOptions({scaleMargins:{top:.72,bottom:0}});
      h.setData(R.filter(x=>nn(x.spread)).map(x=>({time:x.d,value:+x.spread.toFixed(3),color:x.spread>6?'rgba(220,38,38,.45)':x.spread>3?'rgba(16,185,129,.45)':'rgba(245,158,11,.45)'})));
      const bb=ch.addLineSeries({priceScaleId:'ind',color:'#A1A1AA',lineWidth:1,lineStyle:2,priceLineVisible:false,title:'Basis'});bb.setData(R.filter(x=>nn(x.bB)).map(x=>({time:x.d,value:+x.bB.toFixed(3)})));
      ch.timeScale().fitContent();return ch;};
  }else if(tab==='t'){
    table=`<table class="tbl fin"><thead><tr><th>Date</th><th class="n">Ouv.</th><th class="n">En cours</th><th class="n">Ferm. (veille)</th><th class="n">Var.</th><th class="n" title="Premier contrat à terme COMEX">Futur M1</th><th class="n">Var. futur</th><th class="n">Var. 5 séances</th><th class="n">${ind[0]}</th><th class="n">Var. basis</th><th>État du marché</th><th>Risque et interprétation</th></tr></thead><tbody>${rows.map(x=>{const i=x.i,prev=(()=>{for(let j=i-1;j>=0;j--)if(s[a][j]!==null)return s[a][j];return null;})(),
      chg=k=>{const V=s[k+'V']&&s[k+'V'][i];if(nn(V))return V;if(!nn(s[k][i]))return null;const p=prevOf(k,i);return nn(p)&&p>0?s[k][i]/p-1:null;},vf=chg(a+'F'),
      v5=(()=>{if(!nn(s[a][i]))return null;let j=i,n=0;while(j>0&&n<5){j--;if(s[a][j]!==null)n++;}return n===5&&s[a][j]>0?s[a][i]/s[a][j]-1:null;})(),
      bPrev=(()=>{for(let j=x.i-1;j>=0;j--){const y=R[j];if(y&&nn(y[ind[1]]))return y[ind[1]];}return null;})(),dB=nn(x[ind[1]])&&nn(bPrev)?x[ind[1]]-bPrev:null,
      prov=typeof cmProv==='function'&&cmProv(x.d,a)?'<sup class="cmf" title="Provisoire : comptant incohérent ou absent ce jour-là, premier contrat COMEX en attendant">p</sup>':'';return`<tr><td>${fd(x.d)}${cmLiveT(x.d)}</td><td class="n">${cmV(s[a+'O'][i],2,x.d)}</td><td class="n">${cmV(s[a][i],2,x.d)}${prov}</td><td class="n">${nf(prev,2)}</td><td class="n ${nn(s[a+'V'][i])?cls(s[a+'V'][i]):''}">${nn(s[a+'V'][i])?sgn(s[a+'V'][i]*100,2):cmHolTxt(x.d)}</td><td class="n">${s[a+'F']?cmV(s[a+'F'][i],2,x.d):'—'}</td><td class="n ${nn(vf)?cls(vf):''}">${nn(vf)?sgn(vf*100,2):'—'}</td><td class="n ${nn(v5)?cls(v5):''}">${nn(v5)?sgn(v5*100,2):'—'}</td><td class="n ${nn(x[ind[1]])?(x[ind[1]]<0?'cf-dn':'cf-up'):''}">${nn(x[ind[1]])?(x[ind[1]]>0?'+':'')+nf(x[ind[1]],Math.abs(x[ind[1]])<1?3:2):CM_HOL.us.has(x.d)?'<span class="meta">COMEX fermé</span>':cmHolTxt(x.d)}</td><td class="n ${nn(dB)?cls(dB):''}">${nn(dB)?(dB>0?'+':'')+nf(dB,a==='silver'?3:2):'—'}</td><td>${x[ind[2]]==='NO DATA'?(CM_HOL.us.has(x.d)?'<span class="meta">COMEX fermé (férié New York)</span>':cmHolTxt(x.d)):`<span class="tag ${cmCls(x[ind[3]])}">${esc(x[ind[2]])}</span>`}</td><td class="wrap">${x[ind[3]]?esc(x[ind[3]]):((typeof cmProv==='function'&&cmProv(x.d,a))||(s[a+'F']&&nn(s[a][i])&&s[a][i]===s[a+'F'][i])?'<span class="meta">Comptant non publié ce jour-là (cours provisoire du contrat) : basis non calculé, redemandé.</span>':'<span class="meta">Contrat à terme non coté ce jour-là : basis non calculé.</span>')}</td></tr>`;}).join('')}</tbody></table>`;
    chartMake=el=>{const ch=lwBase(el,p=>nf(p,2));const l=ch.addLineSeries({color:'#E4E4E7',lineWidth:2,priceLineVisible:false,title:CM_ASSETS[a]});
      l.setData(s.d.map((d,i)=>s[a][i]!==null?{time:d,value:s[a][i]}:null).filter(Boolean));
      const h=ch.addHistogramSeries({priceScaleId:'ind',priceLineVisible:false,lastValueVisible:true,title:ind[0].split(' (')[0]});ch.priceScale('ind').applyOptions({scaleMargins:{top:.72,bottom:0}});
      h.setData(R.filter(x=>nn(x[ind[1]])).map(x=>({time:x.d,value:+x[ind[1]].toFixed(4),color:x[ind[1]]>=0?'rgba(16,185,129,.45)':'rgba(220,38,38,.45)'})));ch.timeScale().fitContent();return ch;};
  }else if(oil){
    table=`<table class="tbl fin"><thead><tr><th>Date</th><th class="n">Brent</th><th class="n">WTI</th><th class="n">USD/CNH</th><th class="n">Spread</th><th class="n">Z-score ${P.zWin} j</th><th class="n">Percentile ${P.pctWin} j</th><th class="n">Corr. CNH/Brent ${P.cS} j</th><th class="n">${P.cM} j</th><th class="n">Corr. WTI/Brent ${P.cS} j</th><th>Structure</th><th>Brent vs Chine</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${fd(x.d)}${cmLiveT(x.d)}</td><td class="n">${cmV(s.brent[x.i],2,x.d,'uk')}${cmProv(x.d,'brent')?'<sup class="cmf" title="Provisoire : premier contrat ICE">p</sup>':''}</td><td class="n">${cmV(s.wti[x.i],2,x.d,'us')}${cmProv(x.d,'wti')?'<sup class="cmf" title="Provisoire : premier contrat NYMEX">p</sup>':''}</td><td class="n">${cmV(s.cnh[x.i],4,x.d)}</td><td class="n">${cmV(x.spread,2,x.d)}</td><td class="n">${cmV(x.zSp,2,x.d)}</td><td class="n">${nn(x.pct)?pct(x.pct*100,0):cmHolTxt(x.d)}</td><td class="n">${nf(x.cC20,2)}</td><td class="n">${nf(x.cC60,2)}</td><td class="n">${nf(x.cWB,2)}</td><td>${x.sigStruct==='NO DATA'?cmHolTxt(x.d):tag(x.sigStruct)}</td><td>${x.sigChine==='NO DATA'?cmHolTxt(x.d):tag(x.sigChine)}</td></tr>`).join('')}</tbody></table>`;
    chartMake=el=>{const ch=zChart(el,R.map(x=>({time:x.d,value:x.zSp})),'Z-score du spread');return ch;};
  }else if(a==='gold'){
    /* v8.41 : tableau de confirmation complet : variations, basis exact, USD/CNH et sa variation (Yuan fort / faible), DXY et sa variation */
    const vr=(k,i)=>{const v=s[k]&&s[k][i];if(!nn(v))return null;const p=prevOf(k,i);return nn(p)&&p>0?v/p-1:null;},bx=v=>nn(v)?(v>0?'+':'')+nf(v,Math.abs(v)<1?3:2):null,pv=v=>nn(v)?sgn(v*100,2):'—';
    table=`<table class="tbl fin cmconf"><thead><tr><th>Date</th><th class="n">Or</th><th class="n">Var. or</th><th class="n">Argent</th><th class="n">Var. argent</th><th class="n">Basis Or (spot − futur)</th><th class="n">Ratio Or/Argent</th><th class="n">Ratio Or/Brent</th><th class="n">USD/CNH</th><th class="n">Var. USD/CNH</th><th>Yuan</th><th class="n">Corr. DXY/Or ${P.cS} j</th><th class="n">Z-score Or ${P.zWin} j</th><th class="n">DXY</th><th class="n">Var. DXY</th><th class="n">Perf. vs S&P 500</th><th>Signal Or / USD</th><th>Structure</th></tr></thead><tbody>${rows.map(x=>{const i=x.i,vg=vr('gold',i),vs=vr('silver',i),vc=vr('cnh',i),vd=vr('dxy',i);
      return`<tr><td>${fd(x.d)}${cmLiveT(x.d)}</td><td class="n">${cmV(s.gold[i],2,x.d,'us')}</td><td class="n ${nn(vg)?cls(vg):''}">${pv(vg)}</td><td class="n">${cmV(s.silver[i],2,x.d,'us')}</td><td class="n ${nn(vs)?cls(vs):''}">${pv(vs)}</td><td class="n ${nn(x.bG)?(x.bG<0?'cf-dn':'cf-up'):''}" title="${nn(x.bG)?(x.bG<0?'Contango : le futur est plus cher que le comptant':'Backwardation : le comptant est plus cher que le futur'):''}">${bx(x.bG)||(cmProv(x.d,'gold')?'<span class="meta">comptant non publié</span>':cmHolTxt(x.d,'us'))}</td><td class="n">${nf(x.gs,1)}</td><td class="n">${cmV(x.gb,1,x.d,'uk')}</td><td class="n">${cmV(s.cnh[i],4,x.d)}</td><td class="n ${nn(vc)?(vc<0?'cf-up':'cf-dn'):''}">${pv(vc)}</td><td>${nn(vc)?(Math.abs(vc)<0.0005?'<span class="tag am">Yuan stable</span>':vc<0?'<span class="tag ok">Yuan fort</span>':'<span class="tag ko">Yuan faible</span>'):'—'}</td><td class="n">${nf(x.cCG,2)}</td><td class="n">${nf(x.zG,2)}</td><td class="n">${cmV(s.dxy?s.dxy[i]:null,2,x.d,'us')}</td><td class="n ${nn(vd)?(vd<0?'cf-up':'cf-dn'):''}">${pv(vd)}</td><td class="n ${nn(x.perf)?cls(x.perf):''}">${nn(x.perf)?sgn(x.perf,2):cmHolTxt(x.d,'us')}</td><td>${x.sigGold==='NO DATA'?cmHolTxt(x.d):tag(x.sigGold)}</td><td>${x.sigGoldSt==='NO DATA'?cmHolTxt(x.d,'us'):tag(x.sigGoldSt)}</td></tr>`;}).join('')}</tbody></table>`;
    chartMake=el=>zChart(el,R.map(x=>({time:x.d,value:x.zG})),'Z-score de l\'or');
  }else{
    table=`<table class="tbl fin"><thead><tr><th>Date</th><th class="n">Argent</th><th class="n">Z-score 20 j</th><th class="n">Distance à la moyenne 20 j</th><th class="n">Ratio Or/Argent</th><th>Signal argent</th></tr></thead><tbody>${rows.map(x=>`<tr><td>${fd(x.d)}${cmLiveT(x.d)}</td><td class="n">${nf(s.silver[x.i],2)}</td><td class="n">${nf(x.zS,2)}</td><td class="n">${nf(x.sDist,2)}</td><td class="n">${nf(x.gs,1)}</td><td>${tag(x.sigSilver)}</td></tr>`).join('')}</tbody></table>`;
    chartMake=el=>zChart(el,R.map(x=>({time:x.d,value:x.zS})),'Z-score de l\'argent');
  }
  const k=(l,v,d,c)=>`<div class="stat"><div class="k">${l}</div><div class="x ${c||''}">${v}</div><div class="d">${d||''}</div></div>`;
  const kpis=oil?k('WTI',nf(s.wti[li],2),nn(s.wtiV[li])?sgn(s.wtiV[li]*100,2)+' sur la séance':'',nn(s.wtiV[li])?cls(s.wtiV[li]):'')+k('Spread Brent − WTI',nf(r.spread,2),r.spSt)+k('Basis Brent',nf(r.bB,2),r.bBSt)+k(`Z-score spread ${P.zWin} j`,nf(r.zSp,2),Math.abs(r.zSp)>P.zCrit?'critique':Math.abs(r.zSp)>P.zAlert?'alerte':'normal')+k(`Corr. CNH/Brent ${P.cS} j`,nf(r.cC20,2),cmCorrLab(r.cC20))+k(`Corr. CNH/Brent ${P.cM} j`,nf(r.cC60,2),cmCorrLab(r.cC60))
    :a==='gold'?k('Basis Or',nf(r.bG,2),r.bGSt)+k('Ratio Or/Argent',nf(r.gs,1),r.gs>P.gsRef?'zone refuge (> '+P.gsRef+') : pousse à l\'achat d\'or':'sous le seuil refuge',nn(r.gs)?(r.gs>P.gsRef?'up':'down'):'')+k('Ratio Or/Brent',nf(r.gb,1),r.gb>P.gbDis?'déséquilibre (> '+P.gbDis+') : or recherché':'sous le seuil de déséquilibre',nn(r.gb)?(r.gb>P.gbDis?'up':'down'):'')+k(`Z-score Or ${P.zWin} j`,nf(r.zG,2),Math.abs(r.zG)>P.zCrit?'critique':Math.abs(r.zG)>P.zAlert?'alerte':'normal')+k(`Corr. DXY/Or ${P.cS} j`,nf(r.cCG,2),cmCorrLab(r.cCG))
    :k('Basis Argent',nf(r.bS,3),r.bSSt)+k('Z-score 20 j',nf(r.zS,2),Math.abs(r.zS)>1.7?'extrême':'normal')+k('Distance à la moyenne 20 j',nf(r.sDist,2))+k('Ratio Or/Argent',nf(r.gs,1));
  $('#p-cm').innerHTML=`<div class="grid">
    <div class="card s12"><div class="symhead">
      <div class="sh-id"><div class="sh-t">${oil?'Brent':CM_ASSETS[a]}</div><div class="sh-n">${tab==='t'?'Pression et approvisionnement':'Confirmation et corrélations macro'}</div><div class="sh-m">séance du ${fd(s.d[li])}${typeof CM_1112==='object'&&s.d[li]===CM_1112.meta.at.slice(0,10)?', cours à '+new Date(CM_1112.meta.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''}</div></div>
      <div><div class="sh-px"><span class="v">${nf(px,2)}</span><em class="u">USD</em></div><div class="sh-d ${nn(pv)?cls(pv):''}">${nn(pv)?sgn(pv*100,2):''} sur la séance</div></div>
      <div class="sh-kv">${oil?`<div><span>WTI (complément)</span><b>${nf(s.wti[li],2)}</b></div><div><span>Spread Brent − WTI</span><b>${nf(r.spread,2)} · ${esc(r.spSt)}</b></div><div><span>Basis Brent</span><b>${nf(r.bB,2)} · ${esc(r.bBSt)}</b></div>`:`<div><span>${ind[0]}</span><b>${nf(r[ind[1]],2)}</b></div><div><span>État du marché</span><b>${esc(r[ind[2]])}</b></div>`}</div>
      <div class="badge ${cmCls(sigMain)==='ok'?'ok':cmCls(sigMain)==='ko'?'ko':'am'}">${esc(cmStrip(sigMain).split(' : ')[0].toUpperCase())}</div>
    </div>
    <div class="diag-ia" id="cm-diag"><div class="row"><button class="btn sm noprint${ui.cmDiag&&ui.cmDiag.busy?'':' pri'}" data-act="cmdiag"${ui.cmDiag&&ui.cmDiag.busy?' disabled':''}>${ui.cmDiag&&ui.cmDiag.busy?'Analyse en cours…':'Run Diagnostics'}</button><span class="meta">Note de synthèse macro générée par l'IA à partir des seuls indicateurs affichés</span></div>
      ${ui.cmDiag&&ui.cmDiag.b?`<ul>${ui.cmDiag.b.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="note" style="margin:0">Données de la séance du ${fd(ui.cmDiag.d)} · générée le ${new Date(ui.cmDiag.at).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · à vérifier, ne constitue pas un conseil.</p>`:ui.cmDiag&&ui.cmDiag.err?`<p class="note down" style="margin:4px 0 0">${esc(ui.cmDiag.err)}</p>`:''}</div></div>
    <div class="card s12"><h2>Signaux du jour</h2><div class="dec">
      <div class="dc"><span class="dot ${cmCls(sigMain)}"></span><div><b>Signal principal</b><span>${esc(cmStrip(sigMain))}</span></div></div>
      ${sigStruct?`<div class="dc"><span class="dot ${cmCls(sigStruct)}"></span><div><b>Structure</b><span>${esc(cmStrip(sigStruct))}</span></div></div>`:''}
      <div class="dc"><span class="dot ${cmCls(r[ind[3]])}"></span><div><b>${esc(r[ind[2]])}</b><span>${esc(r[ind[3]])}</span></div></div>
      ${oil?`<div class="dc"><span class="dot ${cmCls(r.spRk)}"></span><div><b>Spread Brent − WTI : ${nf(r.spread,2)}</b><span>${esc(r.spRk)}</span></div></div>`:''}
    </div></div>
    <div class="card s12"><div class="stats">${kpis}</div></div>
    ${cmHeat(C)}
    <div class="card s12"><h2><span>Graphique principal <span class="meta">${esc(MX.l)} (blanc)${MX.k==='brent'&&!X.b100&&!X.cmp.includes('wti')?' et WTI (bleu)':''} · menu pour permuter ou superposer un actif, puces pour les indicateurs</span></span>
      <span class="row noprint"><button class="chip" data-act="cmsplit" aria-pressed="${!!ui.cmSplit}">Écran partagé</button></span></h2>
      ${mktBar()}<div class="chips noprint" role="group" aria-label="Indicateurs superposés">${CM_OV.map(o=>{const on=!!cmOv()[o.k];return`<button class="chip ovc" data-act="cmov" data-id="${o.k}" aria-pressed="${on}" style="--c:${o.c}"><i></i>${o.l(a)}</button>`;}).join('')}</div>
      <div class="thw noprint"><span class="lb">Seuils sur la vue</span>
        <span>Z-score alerte ±${fld('cm.p.zAlert','n',{al:'Z-score alerte'})}</span><span>critique ±${fld('cm.p.zCrit','n',{al:'Z-score critique'})}</span>
        ${a==='gold'?`<span>Basis or : tension ≤ ${fld('cm.p.th.bG.2','n',{al:'Seuil tension or'})}</span>`:a==='silver'?`<span>Basis argent : tension ≤ ${fld('cm.p.th.bS.2','n',{al:'Seuil tension argent'})}</span>`:`<span>Backwardation forte &gt; ${fld('cm.p.th.bB.2','n',{al:'Seuil backwardation forte'})}</span><span>Spread critique &gt; ${fld('cm.p.th.sp.3','n',{al:'Seuil spread critique'})}</span>`}</div>
      ${noMain?mktEmpty(X.main):`<div class="lwc${ui.cmSplit?' sm':''}" id="cm-ch"></div>${ui.cmSplit?'<div class="lwc sm" id="cm-ch2" style="margin-top:6px"></div>':''}`}${X.cmp.filter(k=>!mktPts(k).length).map(k=>mktEmpty(k)).join('')}
      <div class="legend">${[['#E4E4E7',MX.l+(X.b100?' (variation %)':'')]].concat(MX.k==='brent'&&!X.b100&&!X.cmp.includes('wti')?[['#6B8AB8','WTI']]:[],X.cmp.filter(k=>mktPts(k).length).map(k=>[MKT_COLORS[X.cmp.indexOf(k)%MKT_COLORS.length],(MA[k]||{l:k}).l+(X.b100?' (variation %)':X.cmp.indexOf(k)===0?' (échelle gauche)':'')])).concat(CM_OV.filter(o=>cmOv()[o.k]).flatMap(o=>o.series?o.series(C,a).map(t=>[t.c,t.t]):[[o.c,o.l(a)]])).map(([c,l])=>`<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}${ui.cmSplit?'<span>Haut : cours · bas : indicateurs</span>':'<span>Indicateurs dans la bande basse, chacun sur sa propre échelle</span>'}</div></div>
    <div class="card s12"><h2><span>${tab==='t'?'Tableau chronologique':'Tableau de confirmation'} <span class="meta">${nRows} séances sur ${N}</span></span><span class="row noprint"><button class="btn sm" data-act="cmall">${ui.cmAll?'60 dernières séances':'Toutes les séances'}</button><button class="btn sm" data-act="cmimp">Importer un export (CSV)</button>${ui.cmImp?`<select class="f" style="width:auto" data-ui="cmInst" aria-label="Instrument à mettre à jour"><optgroup label="Analyse commodities">${Object.entries(CM_INST).map(([k,l])=>`<option value="${k}"${k===(ui.cmInst||'brent')?' selected':''}>${l}</option>`).join('')}</optgroup>${[...MKT_GROUPS.map(g=>g[0]),'Actions'].map(g=>`<optgroup label="${g}">${Object.values(MA).filter(x=>x.g===g&&!x.loc).map(x=>`<option value="${x.k}"${x.k===ui.cmInst?' selected':''}>${esc(x.l)}</option>`).join('')}</optgroup>`).join('')}</select><button class="btn pri sm" data-act="cmfile">Choisir le fichier</button>`:''}</span></h2><div class="tw" style="max-height:620px;overflow:auto">${table}</div></div>
    <div class="card s8"><h2>Paramètres des signaux <span class="meta">repris du classeur</span></h2>
      <div class="fields">${F('Fenêtre Z-score','cm.p.zWin','n',{u:'j'})}${F('Fenêtre percentile','cm.p.pctWin','n',{u:'j'})}${F('Corrélation court terme','cm.p.cS','n',{u:'j'})}${F('Corrélation moyen terme','cm.p.cM','n',{u:'j'})}${F('Corrélation forte au-delà de','cm.p.cStrong')}${F('Corrélation modérée au-delà de','cm.p.cMod')}${F('Z-score alerte','cm.p.zAlert')}${F('Z-score critique','cm.p.zCrit')}${F('Ratio Or/Argent refuge','cm.p.gsRef')}${F('Ratio Or/Brent déséquilibre','cm.p.gbDis')}</div></div>
    ${typeof cmSigPie==='function'?cmSigPie(R,a):''}
    <div class="card s12"><h2><span>Seuils de mise en conditionnelle <span class="meta">états du marché : backwardation, contango, basis</span></span><span class="meta">valeurs du classeur par défaut, crayon pour modifier</span></h2>
      <div class="tw"><table class="tbl"><thead><tr><th>Indicateur</th><th>Bornes (de la plus basse à la plus haute)</th><th>États produits</th></tr></thead><tbody>
        <tr><td>Spread Brent − WTI (USD)</td><td>${[0,1,2,3,4].map(j=>fld('cm.p.th.sp.'+j,'n',{al:'Seuil spread '+(j+1)})).join(' · ')}</td><td class="wrap">Risque logistique US ≤ b1 &lt; Moyen ≤ b2 &lt; Bon ≤ b3 &lt; Attention ≤ b4 &lt; Critique ≤ b5 &lt; Panique</td></tr>
        <tr><td>Basis Brent : états (USD)</td><td>${[0,1,2,3].map(j=>fld('cm.p.th.bB.'+j,'n',{al:'Seuil basis Brent '+(j+1)})).join(' · ')}</td><td class="wrap">Contango ≤ b1 &lt; Flat ≤ b2 &lt; Backwardation modérée ≤ b3 &lt; Forte ≤ b4 &lt; Crise</td></tr>
        <tr><td>Basis Brent : risques (USD)</td><td>${[0,1,2].map(j=>fld('cm.p.th.bBr.'+j,'n',{al:'Seuil risque Brent '+(j+1)})).join(' · ')}</td><td class="wrap">Backwardation saine ≤ r1 &lt; Forte ≤ r2 &lt; Surchauffe ≤ r3 &lt; Rupture</td></tr>
        <tr><td>Basis Or (USD)</td><td>${[0,1,2].map(j=>fld('cm.p.th.bG.'+j,'n',{al:'Seuil basis or '+(j+1)})).join(' · ')}</td><td class="wrap">Contango extrême &lt; b1 ≤ Contango standard &lt; b2 = Parité ; Tension ≤ b3 &lt; Panique macro</td></tr>
        <tr><td>Basis Argent (USD)</td><td>${[0,1,2].map(j=>fld('cm.p.th.bS.'+j,'n',{al:'Seuil basis argent '+(j+1)})).join(' · ')}</td><td class="wrap">Contango extrême &lt; b1 ≤ Contango standard &lt; b2 = Parité ; Tension ≤ b3 &lt; Panique</td></tr>
      </tbody></table></div><p class="note">Toute modification recalcule immédiatement les états, risques et signaux de toutes les séances.</p></div>
    <div class="card s12"><h2>Sources</h2><div class="tw"><table class="tbl srcg"><tbody>
      <tr><td>Cours quotidiens (spot, futurs, USD/CNH, S&P 500)</td><td>Classeur TRADING_Dashboard (exports Investing.com) jusqu'au 17/06/2026, puis ${typeof CM_1112==='object'?esc(CM_1112.src)+', appel du '+new Date(CM_1112.meta.at).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'collectes datées'} ; séries du ${fd(s.d[0])} au ${fd(lastD)}</td></tr>
      <tr><td>Règles d'état et de signal</td><td>Formules des onglets Tendance, Confirmation Brent et Confirmation Or-Argent du même classeur</td></tr>
      <tr><td>Comptant or / argent, Brent daté, WTI Cushing</td><td>EODHD, Twelve Data et FRED / EIA, appel du 12/11/2026 à 19:33</td></tr>${typeof MKT_SRC==='object'?`<tr><td>Instruments du sélecteur universel</td><td>${Object.entries(MKT_SRC).map(([k,v])=>esc((mktAll()[k]||{l:k}).l+' : '+v)).join(' · ')}</td></tr>`:''}<tr><td>DXY</td><td>Non fourni dans le classeur : colonne à alimenter</td></tr>
      ${Object.keys(S.cm.add||{}).filter(k=>Object.keys(S.cm.add[k]).length).map(k=>{const mk=Object.keys(MA).find(x=>MA[x].k===k||MA[x].loc===k),m=(S.mktMeta||{})[mk];return`<tr><td>${esc(CM_INST[k]||(MA[k]||{l:k}).l)}</td><td>${Object.keys(S.cm.add[k]).length} séances ajoutées${m?' · '+esc(m.src)+', '+fdate(m.at.slice(0,10)):' (import CSV ou flux live)'}</td></tr>`;}).join('')}
    </tbody></table></div></div>
  </div>`;
  if(!noMain)queueChart('cm-ch',el=>cmMain(el,C,a,oil,!!ui.cmSplit),()=>'<p class="note">Graphique indisponible hors connexion.</p>');
  if(ui.cmSplit&&!noMain)queueChart('cm-ch2',el=>cmLower(el,C,a),()=>'');
  mountCharts();
  if(ui.cmSplit&&CH['cm-ch']&&CH['cm-ch2']){const A1=CH['cm-ch'].timeScale(),A2=CH['cm-ch2'].timeScale();let lock=false;
    A1.subscribeVisibleLogicalRangeChange(r=>{if(lock||!r)return;lock=true;A2.setVisibleLogicalRange(r);lock=false;});A2.subscribeVisibleLogicalRangeChange(r=>{if(lock||!r)return;lock=true;A1.setVisibleLogicalRange(r);lock=false;});}
}
/* ---- Superpositions en un clic, écran partagé, matrice cross-asset, diagnostic IA ---- */
const CM_OV=[
  {k:'spread',c:'#C08A3E',l:()=>'Spread Brent − WTI',v:(x)=>x.spread},
  {k:'basis',c:'#8B9DC3',l:a=>'Basis '+(a==='gold'?'Or':a==='silver'?'Argent':'Brent'),v:(x,a)=>a==='gold'?x.bG:a==='silver'?x.bS:x.bB},
  {k:'z',c:'#D4D4D8',l:a=>a==='gold'?'Z-score Or 60 j':a==='silver'?'Z-score Argent 20 j':'Z-score spread 60 j',v:(x,a)=>a==='gold'?x.zG:a==='silver'?x.zS:x.zSp,z:true},
  {k:'corr',c:'#6FA8A0',l:a=>(a==='brent'?'Corrélation USD/CNH / Brent':'Corrélation DXY / '+(a==='gold'?'Or':'Argent'))+' 20 j',v:(x,a)=>a==='gold'?x.cCG:a==='silver'?x.cCS:x.cC20},
  {k:'gs',c:'#B07A8C',l:()=>'Ratio Or / Argent',v:x=>x.gs}];
function cmOv(){if(!ui.cmOv)ui.cmOv={spread:true};return ui.cmOv;}
function cmAddOv(ch,C,a,band){const{R}=C,P=cmP();CM_OV.filter(o=>cmOv()[o.k]).forEach((o,j)=>{
  /* Puce multi-tracé (macro, WASDE, bêta) : chaque tracé a sa propre échelle masquée */
  if(o.series){o.series(C,a).forEach((t,q)=>{const sid='ov_'+o.k+'_'+q,sr=ch.addLineSeries({priceScaleId:sid,color:t.c,lineWidth:t.w||1.5,lineStyle:t.ls||0,priceLineVisible:false,lastValueVisible:true,title:t.t,pointMarkersVisible:t.data.length<4});
    ch.priceScale(sid).applyOptions({scaleMargins:band?{top:.68,bottom:.02}:{top:.08,bottom:.08},visible:false});sr.setData(t.data);(t.lines||[]).forEach(([v,c])=>sr.createPriceLine({price:v,color:c,lineWidth:1,lineStyle:2,axisLabelVisible:false,title:''}));});return;}
  const id='ov_'+o.k,sr=ch.addLineSeries({priceScaleId:id,color:o.c,lineWidth:o.z?2:1.5,priceLineVisible:false,lastValueVisible:true,title:o.l(a)});
  ch.priceScale(id).applyOptions({scaleMargins:band?{top:.68,bottom:.02}:{top:.08,bottom:.08},visible:false});
  sr.setData(R.map(x=>{const v=o.v(x,a);return nn(v)?{time:x.d,value:+(+v).toFixed(4)}:null;}).filter(Boolean));
  if(o.z)[[+P.zCrit,TVC.down],[+P.zAlert,TVC.amber],[-P.zAlert,TVC.amber],[-P.zCrit,TVC.down]].forEach(([v,c])=>sr.createPriceLine({price:v,color:c,lineWidth:1,lineStyle:2,axisLabelVisible:false,title:''}));});}
function cmMain(el,C,a,oil,split){const X=mktX(),A=mktAll(),ch=lwBase(el,p=>nf(p,2)),tf=mktDraw(ch,X);
  const m69=ch.addLineSeries({color:'#E4E4E7',lineWidth:2,priceLineVisible:false,title:(A[X.main]||{l:X.main}).l+(X.b100?' (%)':'')});m69.pct69=!!X.b100;m69.setData(tf(X.main));if(X.b100)m69.createPriceLine({price:0,color:'#52525B',lineWidth:1,lineStyle:2,axisLabelVisible:false,title:''});
  if(X.main==='brent'&&!X.b100&&!X.cmp.includes('wti'))ch.addLineSeries({color:'#6B8AB8',lineWidth:1,priceLineVisible:false,title:'WTI'}).setData(mktPts('wti'));
  const any=CM_OV.some(o=>cmOv()[o.k]);ch.priceScale('right').applyOptions({scaleMargins:{top:.06,bottom:!split&&any?.36:.06}});
  if(X.cmp.length&&!X.b100)ch.priceScale('left').applyOptions({scaleMargins:{top:.06,bottom:!split&&any?.36:.06}});
  if(!split)cmAddOv(ch,C,a,true);ch.timeScale().fitContent();return ch;}
function cmLower(el,C,a){const ch=lwBase(el,p=>nf(p,2));if(!CM_OV.some(o=>cmOv()[o.k])){el.innerHTML='<p class="note" style="padding:10px">Activez au moins une puce pour afficher un indicateur ici.</p>';return ch;}cmAddOv(ch,C,a,false);ch.timeScale().fitContent();return ch;}
function cmCell(st){const c=cmCls(st);return c==='ok'?['ok','Sain']:c==='ko'?['ko','Critique']:c==='am'?['am','Tendu']:['','—'];}
function cmHeat(C){const{R,N,s}=C,P=cmP(),last=k=>{for(let i=N-1;i>=0;i--)if(nn(R[i][k]))return R[i];return R[N-1];};
  const zc=z=>!nn(z)?['','—']:Math.abs(z)>+P.zCrit?['ko','Critique']:Math.abs(z)>+P.zAlert?['am','Tendu']:['ok','Sain'];
  const cc=v=>!nn(v)?['','—']:Math.abs(v)>+P.cStrong?['ok','Forte']:Math.abs(v)>+P.cMod?['am','Modérée']:['','Faible'];
  const rB=last('bB'),rG=last('bG'),rS=last('bS'),rZ=last('zSp'),rZG=last('zG'),rZS=last('zS');
  const rows=[['Brent / WTI',[cmCell(rB.spRk),nf(rB.spread,2)],[cmCell(rB.bBRk),nf(rB.bB,2)],[zc(rZ.zSp),nf(rZ.zSp,2)],[cc(rZ.cC20),nf(rZ.cC20,2)],[cmCell(rB.sigChine),cmStrip(rB.sigChine).split(' : ')[0]]],
    ['Or',[['','Sans objet'],'spread pétrole'],[cmCell(rG.bGRk),nf(rG.bG,2)],[zc(rZG.zG),nf(rZG.zG,2)],[cc(rZG.cCG),nf(rZG.cCG,2)],[cmCell(rZG.sigGold),cmStrip(rZG.sigGold).split(' : ')[0]]],
    ['Argent',[['','Sans objet'],'spread pétrole'],[cmCell(rS.bSRk),nf(rS.bS,3)],[zc(rZS.zS),nf(rZS.zS,2)],[cc(rZS.cCS),nf(rZS.cCS,2)],[cmCell(rZS.sigSilver),cmStrip(rZS.sigSilver).split(' : ')[0]]]];
  return`<div class="card s12"><h2><span>Matrice cross-asset <span class="meta">état instantané, dernière séance disponible</span></span><span class="legend" style="margin:0"><span><i style="background:var(--up)"></i>Sain</span><span><i style="background:var(--amber)"></i>Tendu</span><span><i style="background:var(--down)"></i>Critique</span></span></h2>
    <div class="tw"><table class="tbl heat"><thead><tr><th>Actif</th><th>Spread</th><th>Basis</th><th>Z-score</th><th>Corrélation (yuan pour le pétrole, dollar pour les métaux)</th><th>Signal</th></tr></thead><tbody>
    ${rows.map(r=>`<tr><td><b>${r[0]}</b></td>${r.slice(1).map(([c,v])=>`<td class="hc ${c[0]}"><span>${esc(c[1])}</span><b>${esc(String(v))}</b></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;}
let CM_DIAG=null;
async function cmDiag(){
  const out=document.getElementById('cm-diag');let sample=null;try{sample=await claude.use('sample');}catch(e){}
  if(!sample){ui.cmDiag={err:"Diagnostic IA indisponible ici : il fonctionne quand la page est ouverte dans Claude."};renderCM();return;}
  const C=cmCalc(),{R,N,s}=C,r=R[N-1],d=s.d[N-1],f=v=>nn(v)?(+v).toFixed(3):'n.d.';
  const data=`Séance du ${d}. Brent ${f(s.brent[N-1])}, WTI ${f(s.wti[N-1])}, spread ${f(r.spread)} (${r.spSt}), basis Brent ${f(r.bB)} (${r.bBSt}), Z-score spread 60 j ${f(r.zSp)}, corrélation USD/CNH-Brent 20 j ${f(r.cC20)}, signal Chine : ${cmStrip(r.sigChine)}. Or ${f(s.gold[N-1])}, basis or ${f(r.bG)} (${r.bGSt}), Z-score or ${f(r.zG)}, signal or : ${cmStrip(r.sigGold)}, structure : ${r.sigGoldSt}. Argent ${f(s.silver[N-1])}, Z-score 20 j ${f(r.zS)}, signal : ${r.sigSilver}. Ratio Or/Argent ${f(r.gs)}, ratio Or/Brent ${f(r.gb)}. USD/CNH ${f(s.cnh[N-1])}.`;
  ui.cmDiag={busy:true};renderCM();
  try{const j=await sample.json(`Tu es analyste matières premières. À partir UNIQUEMENT des indicateurs ci-dessous (aucune autre donnée, aucune actualité inventée), rédige une note de synthèse macro en exactement 3 puces courtes en français : 1) pression d'approvisionnement pétrole, 2) métaux précieux, 3) conclusion opérationnelle prudente. Cite les chiffres utilisés. Réponds uniquement en JSON : {"bullets":["...","...","..."]}.\n\n${data}`,{modelTier:'quick',cache:{gcTime:3600000}});
    const b=(j&&Array.isArray(j.bullets)?j.bullets:[]).slice(0,3).map(String);if(b.length!==3)throw{code:'invalid_json'};
    ui.cmDiag={b,d,at:new Date().toISOString()};}
  catch(e){ui.cmDiag={err:e&&e.code==='not_granted'?'Claude non autorisé pour cette page.':e&&e.code==='rate_limited'?'Trop de demandes : réessayez plus tard.':'Diagnostic impossible ('+((e&&e.code)||'erreur')+').'};}
  renderCM();}
function zChart(el,data,title){const P=cmP(),ch=lwBase(el,p=>nf(p,2)),l=ch.addBaselineSeries({baseValue:{type:'price',price:0},topLineColor:'#E4E4E7',bottomLineColor:'#E4E4E7',topFillColor1:'rgba(255,255,255,.06)',topFillColor2:'rgba(255,255,255,0)',bottomFillColor1:'rgba(255,255,255,0)',bottomFillColor2:'rgba(255,255,255,.06)',lineWidth:2,priceLineVisible:false,title});
  l.setData(data.filter(x=>nn(x.value)).map(x=>({time:x.time,value:+x.value.toFixed(3)})));
  [[+P.zCrit,TVC.down],[+P.zAlert,TVC.amber],[-P.zAlert,TVC.amber],[-P.zCrit,TVC.up]].forEach(([v,c])=>l.createPriceLine({price:v,color:c,lineWidth:1,lineStyle:2,axisLabelVisible:true,title:''}));
  ch.timeScale().fitContent();return ch;}
