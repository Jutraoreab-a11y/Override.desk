/* ============ v8.47 : saisie protégée dans Suivi & placements ============
   Les rafraîchissements automatiques (comptes MT5, copieur, toutes les 30 à 60 s) redessinaient la page et effaçaient ce qui était
   en cours de saisie. Désormais : pas de rafraîchissement pendant qu'un champ a le focus, et les valeurs saisies (hors mot de passe
   déjà envoyé) sont conservées d'un rendu à l'autre. */
const PF47={vals:{}};
const pf47Typing=()=>{const a=document.activeElement;return!!(a&&a.closest&&a.closest('#p-pf')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));};
function pf47Save(){document.querySelectorAll('#mt45f [name], #p-pf .cp46g').forEach(el=>{const k=(el.name||el.className)+'';PF47.vals[k]=el.value;});}
function pf47Restore(){document.querySelectorAll('#mt45f [name], #p-pf .cp46g').forEach(el=>{const k=(el.name||el.className)+'';if(PF47.vals[k]!==undefined&&PF47.vals[k]!==''&&el.value==='')el.value=PF47.vals[k];});}
{const _rp=renderPF;renderPF=function(){if(pf47Typing()&&ui.tab==='pf'){PF47.pending=true;return;}pf47Save();const r=_rp.apply(this,arguments);try{pf47Restore();}catch(e){}PF47.pending=false;return r;};}
/* le rendu repoussé reprend dès que le champ perd le focus */
document.addEventListener('focusout',()=>{setTimeout(()=>{if(PF47.pending&&!pf47Typing()&&ui.tab==='pf')renderPF();},250);},true);
/* après un ajout réussi, le formulaire repart vide */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act=mt45add]');if(b)setTimeout(()=>{const F=document.getElementById('mt45f');if(F&&!F.elements.login.value)['label','login','server','password'].forEach(k=>delete PF47.vals[k]);},1500);},true);
