/* ============ v8.73 : ouverture rapide ============
   L'annuaire des 44 031 sociétés n'est plus lu à l'ouverture du site : il l'est au premier écran qui s'en sert
   (Sélecteur, mapping, recherche, fiche d'une société), en arrière-plan et sans effacer la saisie. */
(function(){
/* redessine seulement ce qui dépend de l'annuaire */
function done(){try{const a=Object.keys(S.an.assets).some(k=>S.an.assets[k].fv!==FICHE_V);if(a&&fiMigrate()!==false){recalc();if(ui.tab==='an')renderAN();save();}
    if(ui.tab==='sc')renderSC();if(ui.anmOpen)renderAnMap();
    const q=document.getElementById('q');if(q&&q.value.trim()&&(document.activeElement===q||document.getElementById('ta64')))q.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){console.error('v873',e);}}
let on=null;
function want(){if(UNIV.ready)return Promise.resolve();if(!on)on=uvLoad().then(done,()=>{if(ui.tab==='sc')renderSC();if(ui.anmOpen)renderAnMap();}).finally(()=>{on=null;});return on;}
window.uvWant=want;
const auto=()=>{if(!UNIV.ready&&!UNIV.err)want();};
{const _s=renderSC;renderSC=function(){const r=_s.apply(this,arguments);if(ui.tab==='sc')auto();return r;};}
{const _m=renderAnMap;renderAnMap=function(){const r=_m.apply(this,arguments);if(ui.anmOpen)auto();return r;};}
{const _a=renderAN;renderAN=function(){const r=_a.apply(this,arguments);if(ui.tab==='an'&&FLUX.booted&&Object.keys(S.an.assets).length)auto();return r;};}
/* une fiche n'est calculée qu'avec l'annuaire ; s'il est illisible, elle s'ouvre quand même */
{const _f=ficheFetch;ficheFetch=async function(){const r=_f.apply(this,arguments);r.catch(()=>{});await want();return r;};}
{const _o=uvOpenCo;uvOpenCo=function(){const a=arguments;return UNIV.ready?_o.apply(this,a):want().then(()=>_o.apply(this,a));};}
['focusin','input'].forEach(t=>document.addEventListener(t,e=>{if(e.target&&e.target.id==='q'&&!UNIV.ready)want();}));
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="uvretry"]');if(!b)return;UNIV.err='';want();if(ui.tab==='sc')renderSC();if(ui.anmOpen)renderAnMap();});
/* titres à mettre à niveau alors que l'Analyse n'est pas ouverte */
const t=setInterval(()=>{if(!FLUX.booted)return;clearInterval(t);if(Object.keys(S.an.assets).some(k=>S.an.assets[k].fv!==FICHE_V&&ficheKeyOf(k)))auto();},3000);
})();
