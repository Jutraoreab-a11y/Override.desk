/* v8.54 — Saisie unique : la fiche de renseignements fait partie du formulaire « Créer un dossier ».
   On remplit une seule fois (projet + marque + marché + moyens + distribution), on clique, et tout se lance :
   création du dossier, étude de marché par zone, puis dossier complet (concurrents, prix, hypothèses chiffrées, analyses). */
(()=>{
const V54=()=>ui.bpId54||(ui.bpId54={video:[]});
function f54(f){const [k,l,t,x,opt]=f,v=V54()[k],ph=t==='s'||t==='c'?'':esc('ex. '+x);
  if(t==='c')return`<div class="id54-full"><span class="lb">${esc(l)} <span class="meta">plusieurs choix possibles</span></span><span class="id50-chips">${x.map(o=>`<label class="id50-chip"><input type="checkbox" data-id54c="${k}" value="${esc(o)}"${(v||[]).includes(o)?' checked':''}> ${esc(o)}</label>`).join('')}</span></div>`;
  if(t==='s')return`<label>${esc(l)}<select class="f" data-id54="${k}">${Object.entries(x).map(([a,b])=>`<option value="${esc(a)}"${v===a?' selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  if(t==='a')return`<label class="id54-full">${esc(l)}${opt?' <span class="meta">(facultatif)</span>':''}<textarea class="f" rows="2" data-id54="${k}" placeholder="${ph}">${esc(v||'')}</textarea></label>`;
  return`<label>${esc(l)}<input class="f" data-id54="${k}" value="${esc(v||'')}" placeholder="${ph}"></label>`;}
function id54HTML(){if(typeof ID50==='undefined')return'';
  return`<div class="full" id="id54"><div class="id54-h"><b>Fiche de renseignements</b> <span class="meta">saisie une seule fois : elle sert à toute la recherche (marché, concurrents, prix, personas, prévisionnel). Les exemples en grisé ne sont pas enregistrés.</span></div>
    ${ID50.map(([h,fs])=>`<div class="id54-sec"><h3>${esc(h)}</h3><div class="id54-g">${fs.map(f54).join('')}</div></div>`).join('')}</div>`;}
function inj54(){return;try{const F=document.getElementById('bp0form');
  if(F&&!F.querySelector('#id54')){F.insertAdjacentHTML('beforeend',id54HTML());
    const sm=F.elements.summary&&F.elements.summary.closest('label');if(sm)sm.hidden=true;   /* l'activité vient de la fiche (« Le business ») */
    const go=document.querySelector('[data-act=bp0go]');if(go)go.textContent='Créer le dossier et tout lancer';
    const p=document.querySelector('.bp0>p');if(p)p.textContent='Remplis une seule fois le projet et sa fiche de renseignements, puis lance : FOMO.DESK crée le dossier, recherche le marché de chaque zone, les concurrents et leurs prix, et construit tout le business plan avec les sources citées.';}}catch(e){console.error('id54',e);}}
{const _rb=renderBP;renderBP=function(){const r=_rb.apply(this,arguments);inj54();return r;};}
{const _ra=renderAll;renderAll=function(){const r=_ra.apply(this,arguments);inj54();return r;};}
new MutationObserver(()=>{if(document.getElementById('bp0form')&&!document.getElementById('id54'))inj54();}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('input',e=>{const el=e.target;if(el&&el.dataset&&el.dataset.id54!==undefined)V54()[el.dataset.id54]=el.value;},true);
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset)return;if(el.dataset.id54!==undefined)V54()[el.dataset.id54]=el.value;
  if(el.dataset.id54c){const I=V54(),a=Array.isArray(I.video)?I.video:[];I.video=el.checked?[...new Set([...a,el.value])]:a.filter(x=>x!==el.value);
    if(el.checked&&el.value==='Aucune vidéo')I.video=['Aucune vidéo'];else if(el.checked)I.video=I.video.filter(x=>x!=='Aucune vidéo');
    document.querySelectorAll('[data-id54c]').forEach(c=>{c.checked=I.video.includes(c.value);});}},true);

/* création : la fiche saisie part avec le dossier, puis tout se lance (étude de marché → dossier complet) */
{const _bc=bpCreate;bpCreate=function(){const I=JSON.parse(JSON.stringify(V54())),F=document.getElementById('bp0form');
  if(F&&F.elements.name&&!F.elements.name.value.trim()&&String(I.marque||'').trim())F.elements.name.value=I.marque.trim();
  if(F&&F.elements.summary&&!F.elements.summary.value.trim()&&I.business)F.elements.summary.value=String(I.business).slice(0,1200);
  const n0=(S.prj&&S.prj.bp||[]).length;const r=_bc.apply(this,arguments);
  if((S.prj&&S.prj.bp||[]).length>n0&&S.bp){if(!String(I.marque||'').trim())I.marque=S.bp.name;S.bp.ident=I;
    try{const p=prjCur('bp');if(p){p.ident51=JSON.parse(JSON.stringify(I));(p.versions||[]).forEach(v=>{if(v&&v.data)v.data.ident=JSON.parse(JSON.stringify(I));});}}catch(e){}
    ui.bpId54=null;save();}
  return r;};}

/* l'instantané lu par Claude (fomo_desk) contient aussi la fiche et l'état du dossier */
if(typeof deskSnap==='function'){const _ds=deskSnap;deskSnap=function(){const o=_ds.apply(this,arguments);try{const b=S.bp||{};Object.assign(o.bp||(o.bp={}),{secteur_libelle:b.secLbl||'',zones:b.zones||[],fiche:b.ident||{},manquants:typeof ficheMiss==='function'?ficheMiss():[],complete52:b.doss52&&b.doss52.at||null});}catch(e){}return o;};}

const st=document.createElement('style');st.textContent=`#id54{margin-top:6px;padding-top:12px;border-top:1px solid var(--line)}
#id54 .id54-h{margin-bottom:8px}#id54 .id54-sec{margin-top:10px}#id54 .id54-sec h3{margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
#id54 .id54-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px 12px}#id54 .id54-full{grid-column:1/-1}
#id54 label{display:flex;flex-direction:column;gap:4px}#id54 textarea.f{width:100%;resize:vertical}#id54 .f::placeholder{color:var(--mute2);font-style:italic}
#id54 .id50-chips{display:flex;flex-wrap:wrap;gap:6px}#id54 .id50-chip{display:inline-flex;flex-direction:row;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--line2);border-radius:999px;font-size:12px;cursor:pointer}`;document.head.appendChild(st);
})();
