/* v8.71 — Saisie protégée, chargement discret, sauvegarde complète sur le serveur, fenêtres sombres.
   Chargé en dernier (avant i18n) : enveloppe renderAll, chaque renderXX et save. */
/* ---------- 1. Fenêtres sombres (remplacent prompt et confirm du navigateur) ---------- */
function dlgOpen({title,text='',value=null,ok='Valider',danger=false}){return new Promise(res=>{
  const back=document.activeElement,w=document.createElement('div');w.className='dlg71';w.innerHTML=`<form class="dlg71b" role="dialog" aria-modal="true" aria-label="${esc(title)}"><b>${esc(title)}</b>${text?`<p>${esc(text)}</p>`:''}
    ${value!==null?`<input class="f" type="text" maxlength="200" value="${esc(value)}" autocomplete="off" aria-label="${esc(title)}">`:''}
    <div class="row"><button type="button" class="btn" data-n>Annuler</button><button type="submit" class="btn ${danger?'dlg71d':'pri'}">${esc(ok)}</button></div></form>`;
  const i=w.querySelector('input'),end=v=>{w.remove();try{back&&back.isConnected&&back.focus({preventScroll:true});}catch(e){}res(v);};
  w.addEventListener('click',e=>{e.stopPropagation();if(e.target===w||e.target.closest('[data-n]'))end(value!==null?null:false);});
  w.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')end(value!==null?null:false);
    if(e.key==='Tab'){const F=[...w.querySelectorAll('input,button')],k=F.indexOf(document.activeElement);e.preventDefault();F[(k+(e.shiftKey?-1:1)+F.length)%F.length].focus();}});
  w.querySelector('form').addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();end(i?i.value:true);});
  document.body.appendChild(w);if(i){i.focus();i.select();}else w.querySelector('[type=submit]').focus();});}
const dlgAsk=(title,value='')=>dlgOpen({title,value:String(value??'')});
const dlgOk=text=>{const del=/^(Supprimer|Vider|Révoquer|Retirer)/.test(text),i=text.indexOf('?');return dlgOpen({title:i>0?text.slice(0,i+1).trim():text,text:i>0?text.slice(i+1).trim():'',ok:del?text.split(' ')[0]:'Confirmer',danger:del});};

(()=>{
/* ---------- 2. Aucun rendu pendant une saisie ---------- */
const T={act:0,last:0,wait:new Set(),deep:0,timer:0};window.EDIT71=T;
const isField=el=>!!(el&&el.matches&&el.matches('textarea,select,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range]):not([type=file])')&&el.closest('#main,#topbar,#ctx,main,.ai-box'));
/* v8.73 : la barre de recherche compte aussi, tant qu'elle contient du texte */
const typing=()=>isField(document.activeElement)&&!(document.activeElement.id==='q'&&!document.activeElement.value.trim())&&document.hasFocus!==undefined&&Date.now()-T.last<180000;
const hot=()=>Date.now()-T.act<700;
addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-act],button,a,[role=tab],summary');if(c&&!isField(e.target)){T.act=Date.now();
  const F=c.closest('form');if(F&&c.dataset.act)[...F.elements].forEach(x=>{x._sent71=true;});}},true);
addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'||e.key==='Escape')T.act=Date.now();},true);
addEventListener('change',e=>{T.act=Date.now();T.last=Date.now();},true);
addEventListener('focusin',e=>{if(isField(e.target))T.last=Date.now();},true);
addEventListener('input',e=>{const el=e.target;if(!isField(el))return;T.last=Date.now();el._dirty71=true;el._sent71=false;if(el.dataset.ui)T.act=Date.now();
  /* chaque frappe est gardée : brouillon du nouveau dossier, puis enregistrement local */
  if(el.closest('#bp0form')&&typeof bpFormKeep==='function')bpFormKeep();
  if(el.type!=='password'){if(el.dataset.lk||el.dataset.k)mark(el.dataset.lk||el.dataset.k);clearTimeout(T.timer);T.timer=setTimeout(()=>{try{save();}catch(x){}},400);}},true);
addEventListener('focusout',()=>setTimeout(flush,250),true);
setInterval(()=>{if(T.wait.size)flush();},5000);
function flush(){if(!T.wait.size||typing())return;const L=T.wait;T.wait=new Set();const ks=L.has('renderAll')?['renderAll']:[...L];ks.forEach(k=>{try{window71[k]();}catch(e){console.error('v871 '+k,e);}});}
const keyOf=el=>el.dataset.lk?`[data-lk="${CSS.escape(el.dataset.lk)}"]`:el.dataset.k?`.f[data-k="${CSS.escape(el.dataset.k)}"]`:el.dataset.id54!==undefined?`[data-id54="${CSS.escape(el.dataset.id54)}"]`:el.dataset.ui?`[data-ui="${CSS.escape(el.dataset.ui)}"]`:el.id?'#'+CSS.escape(el.id):el.name?`${el.form&&el.form.id?'#'+CSS.escape(el.form.id)+' ':''}[name="${CSS.escape(el.name)}"]`:null;
function snap(){const a=document.activeElement,M=document.getElementById('main'),D=[];
  document.querySelectorAll('#main input,#main textarea,#main select,#ctx input').forEach(el=>{if(!el._dirty71||el._sent71||!isField(el)||el.dataset.lk||el.dataset.k||el.dataset.ui)return;const k=keyOf(el);if(k)D.push([k,el.value]);});
  let f=null;if(isField(a)){f={k:keyOf(a),s:null,e:null};try{f.s=a.selectionStart;f.e=a.selectionEnd;}catch(e){}}
  return{D,f,sc:M?M.scrollTop:0,wy:scrollY,tab:ui.tab,vol:hot()};}
function back(s){if(s.tab!==ui.tab)return;s.D.forEach(([k,v])=>{let el=null;try{el=document.querySelector(k);}catch(e){}if(el&&el.value!==v&&(!s.vol||el.name)){el.value=v;el._dirty71=true;}else if(el&&el.value===v)el._dirty71=true;});
  if(s.f&&s.f.k&&!isField(document.activeElement)){let el=null;try{el=document.querySelector(s.f.k);}catch(e){}if(el){el.focus({preventScroll:true});try{if(s.f.s!==null)el.setSelectionRange(s.f.s,s.f.e);}catch(e){}}}
  if(!s.vol){const M=document.getElementById('main');if(M&&M.scrollTop!==s.sc)M.scrollTop=s.sc;if(scrollY!==s.wy)scrollTo(0,s.wy);}}
const window71={};
const guard=(name,fn)=>function(){if(T.deep)return fn.apply(this,arguments);if(typing()&&!hot()){T.wait.add(name);return;}
  T.deep++;const s=snap();try{return fn.apply(this,arguments);}finally{T.deep--;try{back(s);}catch(e){}if(name==='renderAll')T.wait.clear();else T.wait.delete(name);}};
renderAll=guard('renderAll',renderAll);window71.renderAll=()=>renderAll();
if(typeof renderBP==='function'){renderBP=guard('renderBP',renderBP);window71.renderBP=()=>{if(ui.tab==='bp')renderBP();};}
if(typeof renderAN==='function'){renderAN=guard('renderAN',renderAN);window71.renderAN=()=>{if(ui.tab==='an')renderAN();};}
if(typeof renderPF==='function'){renderPF=guard('renderPF',renderPF);window71.renderPF=()=>{if(ui.tab==='pf')renderPF();};}
if(typeof renderCM==='function'){renderCM=guard('renderCM',renderCM);window71.renderCM=()=>{if(ui.tab==='cm')renderCM();};}
if(typeof renderSC==='function'){renderSC=guard('renderSC',renderSC);window71.renderSC=()=>{if(ui.tab==='sc')renderSC();};}
if(typeof renderLBO==='function'){renderLBO=guard('renderLBO',renderLBO);window71.renderLBO=()=>{if(ui.tab==='lbo')renderLBO();};}

/* ---------- 3. Une valeur saisie à la main n'est jamais remplacée par une recherche ---------- */
function mark(p){if(!/^bp\./.test(p)||!S.bp)return;const v=getP(S,p);(S.bp.usr71=S.bp.usr71||{})[p.slice(3)]=1;return v;}
if(typeof rsMarket==='function'){const _m=rsMarket;rsMarket=async function(){const b=S.bp,r0=typeof rsRun==='function'?rsRun:null;let keep=null;
  const U=()=>Object.keys(b.usr71||{}).filter(k=>/^(tamOv|cagrOv|mkt\.)/.test(k)).map(k=>[k,getP(b,k)]);
  const take=setInterval(()=>{keep=U();},200);keep=U();try{return await _m.apply(this,arguments);}finally{clearInterval(take);let n=0;(keep||[]).forEach(([k,v])=>{if(v!==null&&v!==undefined&&v!==''&&JSON.stringify(getP(b,k))!==JSON.stringify(v)){setP(b,k,v);n++;}});if(n){save();renderAll();}}};}

/* ---------- 4. Recherche en cours : une barre discrète, le dossier reste affiché et modifiable ---------- */
const bar=()=>{const L=S.bpLoad52||S.bpLoad51,P=document.getElementById('p-bp');let el=document.getElementById('ld71');
  if(!L||ui.tab!=='bp'||!P||(L.pid&&L.pid!==ui.prj_bp)){if(el)el.remove();return;}
  if(!el){el=document.createElement('div');el.id='ld71';el.className='ld71 noprint';el.setAttribute('role','status');document.body.appendChild(el);}
  const s=Math.max(0,Math.round((Date.now()-L.at)/1000)),t=s<60?s+' s':Math.floor(s/60)+' min';
  const h=`<i></i><span>Recherche en cours · ${t} · tu peux continuer à écrire</span>`;if(el._h!==h){el._h=h;el.innerHTML=h;}};
setInterval(bar,1000);
setInterval(()=>{const now=Date.now();let c=false;[['bpLoad51',20],['bpLoad52',30]].forEach(([k,m])=>{if(S[k]&&now-S[k].at>m*60e3){S[k]=null;c=true;}});if(S.bpLoad51&&S.bp&&S.bp.mktAI&&S.bp.mktAI.at>new Date(S.bpLoad51.at).toISOString()){S.bpLoad51=null;c=true;}if(c){save();renderAll();}},3000);

/* ---------- 5. Sauvegarde complète sur le compte ---------- */
const DEV=(()=>{let d='';try{d=localStorage.getItem('fomo.dev')||'';if(!d){d=(/iPhone|iPad/.test(navigator.userAgent)?'iPhone/iPad':/Mac/.test(navigator.userAgent)?'Mac':/Android/.test(navigator.userAgent)?'Android':'PC')+' '+Math.random().toString(36).slice(2,6);localStorage.setItem('fomo.dev',d);}}catch(e){}return d;})();
const B={ready:false,busy:false,last:'',hist:[],cur:null,err:'',t:0};window.BK71=B;
const nDos=s=>((s.prj&&s.prj.bp||[]).length)+((s.prj&&s.prj.an||[]).length)+Object.keys(s.an&&s.an.assets||{}).length+((s.jr&&s.jr.list||[]).length||0);
const b64=u=>{let r='';for(let i=0;i<u.length;i+=32768)r+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(r);};
const pipe=async(d,f)=>new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(f)).arrayBuffer());
const pack=async o=>b64(await pipe(new TextEncoder().encode(JSON.stringify(o)),new CompressionStream('gzip')));
const unpack=async s=>JSON.parse(new TextDecoder().decode(await pipe(Uint8Array.from(atob(s),c=>c.charCodeAt(0)),new DecompressionStream('gzip'))));
window.BK71.pack=pack;window.BK71.unpack=unpack;
const sess=()=>typeof FLUX==='object'&&!!FLUX.session;
async function push(){if(!B.ready||B.busy||!sess()||typeof CompressionStream!=='function')return;const n=nDos(S);if(!n)return;const raw=JSON.stringify({S,ui:{tab:ui.tab,prj_bp:ui.prj_bp,prj_an:ui.prj_an}});if(raw===B.last)return;B.busy=true;
  try{const r=await liveApi('/api/v1/desk',{method:'POST',body:{state:typeof deskSnap==='function'?deskSnap():undefined,full:{gz:await pack({S,ui}),dev:DEV,n}}});B.last=raw;B.err='';B.cur={at:r.saved||new Date().toISOString(),dev:DEV,n};}catch(e){B.err=e.message||String(e);}finally{B.busy=false;card();}}
{const _s=save;save=function(){const r=_s.apply(this,arguments);if(B.ready&&sess()){if(!B.t)B.t=setTimeout(()=>{B.t=0;push();},8000);}   /* délai fixe : des enregistrements répétés ne repoussent pas l'envoi */return r;};}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push();});
async function pull(v){const r=await liveApi('/api/v1/desk'+(v===undefined?'':'?v='+v));B.hist=r.hist||[];if(v===undefined)B.cur=r.backup?{at:r.backup.at,dev:r.backup.dev,n:r.backup.n}:null;return r.backup;}
function apply(o){if(!o||!o.S||!o.S.bp)throw new Error('sauvegarde illisible');S=o.S;S.v837clean=S.v837clean||new Date().toISOString();Object.keys(DEF).forEach(k=>{if(!S[k])S[k]=clone(DEF[k]);});if(o.ui)['tab','prj_bp','prj_an','tk','anOpen','anDos'].forEach(k=>{if(o.ui[k]!==undefined)ui[k]=o.ui[k];});save();T.act=Date.now();if(typeof recalc==='function')recalc('Dossiers restaurés');}
async function boot(){if(B.ready||B.booting||!sess()||document.getElementById('tab60'))return;B.booting=true;
  try{const b=await pull();if(b&&b.n>0&&nDos(S)===0){apply(await unpack(b.gz));toast(`${b.n} dossier(s) et titre(s) restaurés depuis ta sauvegarde`);}B.ready=true;push();}catch(e){B.err=e.message||String(e);}finally{B.booting=false;card();}}
setInterval(()=>{if(!B.ready)boot();},4000);setTimeout(boot,1500);
const fd=d=>new Date(d).toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function card(){const M=document.getElementById('bk71');if(!M)return;const L=B.hist;
  M.innerHTML=`<h2><span>Sauvegarde de tes dossiers ${B.err?'<span class="tag ko">à vérifier</span>':B.cur?'<span class="tag ok">active</span>':'<span class="tag am">en attente</span>'}</span><button class="btn sm" data-bk="save">Sauvegarder maintenant</button></h2>
  <p class="meta">${!sess()?'Connecte-toi pour sauvegarder tes dossiers sur ton compte.':B.err?'Dernière erreur : '+esc(B.err)+'. Tes dossiers restent enregistrés dans ce navigateur.':B.cur?`Dernière sauvegarde : ${fd(B.cur.at)} (${esc(B.cur.dev)}), ${B.cur.n} dossier(s) et titre(s). Elle se refait seule après chaque modification.`:'Aucune sauvegarde pour le moment.'}</p>
  ${B.cur&&B.cur.dev!==DEV?`<div class="row"><button class="btn sm" data-bk="cur">Reprendre la sauvegarde de ${esc(B.cur.dev)}</button></div>`:''}
  ${L.length?`<div class="tw"><table class="tbl"><thead><tr><th>Version précédente</th><th>Appareil</th><th class="num">Dossiers et titres</th><th></th></tr></thead><tbody>${L.map((h,i)=>`<tr><td>${fd(h.at)}</td><td>${esc(h.dev)}</td><td class="num">${h.n}</td><td><button class="btn sm" data-bk="${i}">Restaurer</button></td></tr>`).join('')}</tbody></table></div>`:''}`;}
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-bk]');if(!b)return;const k=b.dataset.bk;
  if(k==='save'){B.last='';if(!B.ready)await boot();await push();toast(B.err?'Sauvegarde impossible : '+B.err:'Dossiers sauvegardés');return;}
  if(!await dlgOk('Restaurer cette version ? Tes dossiers actuels seront remplacés ; une copie en est gardée sur ton compte.'))return;
  try{const b1=await pull(k==='cur'?undefined:+k);B.last='';await push();apply(await unpack(b1.gz));await pull();card();}catch(x){toast('Restauration impossible : '+(x.message||x));}});
{const _r=renderAll;renderAll=function(){const r=_r.apply(this,arguments);try{const em=document.querySelector('.set-g');const box=em&&em.closest('.grid,.ai-box');const any=document.getElementById('bk71');if(box&&!any){const d=document.createElement('div');d.id='bk71';d.className='card s12';const c=box.querySelector('.card');c?c.after(d):box.prepend(d);card();}}catch(e){}return r;};window71.renderAll=()=>renderAll();}

const st=document.createElement('style');st.textContent=`
.dlg71{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.66);display:flex;align-items:center;justify-content:center;padding:16px;color-scheme:dark}
.dlg71b{width:min(460px,100%);background:var(--pane,#111113);color:var(--hi,#FAFAFA);border:1px solid var(--line2,#3F3F46);border-radius:12px;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.6);display:grid;gap:12px}
.dlg71b b{font-size:15px;line-height:1.4}.dlg71b p{margin:0;color:var(--muted,#A1A1AA);line-height:1.5}.dlg71b input{width:100%;box-sizing:border-box;background:#0A0A0B;color:#FAFAFA;border:1px solid var(--line2,#3F3F46);border-radius:8px;padding:10px 12px;font:inherit}
.dlg71b .row{display:flex;justify-content:flex-end;gap:8px}.dlg71d{background:#7F1D1D!important;border-color:#B91C1C!important;color:#fff!important}
.ld71{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;gap:9px;align-items:center;background:var(--pane,#111113);border:1px solid var(--line2,#3F3F46);border-radius:999px;padding:8px 14px;font-size:12px;color:var(--muted,#A1A1AA);pointer-events:none}
.ld71 i{width:8px;height:8px;border-radius:50%;background:var(--amber,#F5A524);animation:p71 1.4s ease-in-out infinite}@keyframes p71{50%{opacity:.25}}@media print{.ld71,.dlg71{display:none!important}}@media(prefers-reduced-motion:reduce){.ld71 i{animation:none}}`;
document.head.appendChild(st);
})();
