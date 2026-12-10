/* v8.53 — Moteur IA au choix, comme FOLO : « Claude » (abonnement Claude, via le connecteur FOMO.DESK et la routine cloud : aucune clé)
   ou « API Anthropic » (votre clé personnelle). Par défaut : Claude, sur tous les volets du SaaS.
   - Mode Claude : chaque recherche devient une demande dans la file traitée par Claude ; le serveur n'appelle jamais l'API Anthropic
     (la lecture des résultats déjà en base reste permise, à 0 jeton).
   - Mode API Anthropic : comportement historique (clé personnelle chiffrée côté serveur). */
(()=>{
const ENG_K='fomo.engine';
const eng53=()=>{try{return localStorage.getItem(ENG_K)==='anthropic'?'anthropic':'claude';}catch(e){return'claude';}};
function eng53Set(v){try{localStorage.setItem(ENG_K,v);if(v==='claude')localStorage.setItem('fomo.mcp','1');else localStorage.removeItem('fomo.mcp');}catch(e){}}
window.eng53=eng53;
/* le mode Claude active la file des demandes sur cet appareil (jobsOn lit fomo.mcp) */
if(eng53()==='claude')eng53Set('claude');

/* mode Claude : aucun appel serveur à l'API Anthropic */
if(typeof liveApi==='function'){const _la=liveApi;liveApi=async function(path,opt){
  if(eng53()==='claude'&&/^\/api\/v1\/ai\/ingest/.test(String(path))&&opt&&String(opt.method||'').toUpperCase()==='POST')
    throw new Error('moteur Claude : la recherche passe par la file des demandes');
  return _la.apply(this,arguments);};}

function eng53Card(){const e=eng53(),sess=typeof setSess==='function'&&setSess();
  return`<div class="card s12" id="eng53"><h2><span>Moteur de recherche IA <span class="meta">tous les volets : business plan, analyse financière, LBO, commodities, assistant</span></span></h2>
    <div class="eng53-t" role="radiogroup" aria-label="Moteur IA">
      <button class="eng53-o${e==='claude'?' on':''}" data-act="eng53" data-v="claude" role="radio" aria-checked="${e==='claude'}"><b>Claude</b><span>Ton abonnement Claude, via le connecteur FOMO.DESK : chaque recherche est envoyée à Claude, qui la traite automatiquement (routine cloud). Aucune clé.</span></button>
      <button class="eng53-o${e==='anthropic'?' on':''}" data-act="eng53" data-v="anthropic" role="radio" aria-checked="${e==='anthropic'}"><b>API Anthropic</b><span>Ta clé personnelle (sk-ant-…), enregistrée dans Collecte IA et chiffrée côté serveur. Réponse immédiate, facturée sur ton compte Anthropic.</span></button>
    </div>
    <p class="note" style="margin-top:8px">${e==='claude'?(sess?'Actif : les recherches partent dans la file de Claude ; le résultat s\'applique ici dès qu\'il est prêt (quelques minutes).':'Connecte-toi à ton compte FOMO.DESK pour envoyer les recherches à Claude.'):'Actif : les recherches appellent l\'API Anthropic avec ta clé. Sans clé enregistrée, elles échouent.'}</p></div>`;}
{const _rs=renderSET;renderSET=function(){const r=_rs.apply(this,arguments);try{const P=document.getElementById('p-set');if(P&&!P.querySelector('#eng53')){const g=P.querySelector('.grid>.card');if(g)g.insertAdjacentHTML('afterend',eng53Card());}}catch(e){}return r;};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act=eng53]');if(!b)return;eng53Set(b.dataset.v);renderAll();
  toast(b.dataset.v==='claude'?'Moteur IA : Claude (connecteur, sans clé)':'Moteur IA : API Anthropic (ta clé)');});

/* bandeau d'en-tête : le bouton « Collecte IA » indique le moteur */
setInterval(()=>{const el=document.querySelector('[aria-label^="Collecte IA"],button[title^="Collecte IA"]');if(el)el.setAttribute('data-eng',eng53());},3000);

const st=document.createElement('style');st.textContent=`#eng53 .eng53-t{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#eng53 .eng53-o{display:flex;flex-direction:column;gap:4px;text-align:left;padding:12px 14px;border:1px solid var(--line2);border-radius:10px;background:transparent;color:var(--text);cursor:pointer;font:inherit}
#eng53 .eng53-o b{color:var(--hi);font-size:14px}#eng53 .eng53-o span{font-size:12px;color:var(--mute);line-height:1.45}
#eng53 .eng53-o.on{border-color:var(--accent);background:var(--accentbg);box-shadow:inset 0 0 0 1px var(--accent)}
@media (max-width:700px){#eng53 .eng53-t{grid-template-columns:1fr}}`;document.head.appendChild(st);
})();
