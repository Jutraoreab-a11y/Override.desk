/* v8.50 — Fiche marque et marché (étude de marché, avant les personas) : 4 blocs, exemples en grisé.
   Les réponses sont stockées dans S.bp.ident et alimentent la recherche de marché (rsMarket). */
const ID50=[
  ['1 · Ta marque',[
    ['marque','Nom de la marque','t','Maison Entrepreneuriale'],
    ['niche','Secteur / niche précise','t','Ebooks et formations pour entrepreneurs débutants'],
    ['business','Le business : produit ou service','a','Ebooks pratiques pour lancer et structurer son entreprise, vendus en ligne'],
    ['prix','Prix moyen du produit / panier moyen','t','27 €'],
    ['localite','Localité','t','France et Afrique francophone'],
    ['objectif','Objectif business principal','s',{'':'— choisir —',ventes:'Ventes directes',prospects:'Prospects / leads',rdv:'Prises de rendez-vous',notoriete:'Notoriété',abonnes:'Abonnés / communauté',trafic:'Trafic vers le site'}]]],
  ['2 · Ton marché',[
    ['age','Âge','t','25 à 40 ans'],
    ['interets','Centres d\'intérêt','a','Entrepreneuriat, liberté financière, développement personnel'],
    ['habitudes','Habitudes','a','Instagram et TikTok le soir, achète sur mobile après avoir vu des avis'],
    ['objection','Principale objection ou peur du client','a','« Encore un ebook qui ne m\'apprendra rien de concret »'],
    ['particularites','Particularités (facultatif)','a','Salariés qui préparent un projet à côté de leur emploi',1],
    ['concurrents','Mes concurrents (facultatif, 1 à 3)','a','Concurrent 1, concurrent 2, concurrent 3',1],
    ['edge','Avantage concurrentiel','a','Méthodes testées, étapes concrètes, modèles prêts à l\'emploi'],
    ['reputation','Qu\'est-ce qu\'on dit quand on parle de vous ?','a','« Clair, concret, ça m\'a enfin fait passer à l\'action »'],
    ['etude','Mon étude de marché (optionnel)','a','Colle ici tes chiffres ou notes d\'étude de marché',1]]],
  ['3 · Tes moyens et ton ton',[
    ['budget','Budget publicitaire','s',{'':'— choisir —',zero:'Aucun budget',lt100:'Moins de 100 € / mois','100_300':'100 à 300 € / mois','300_500':'300 à 500 € / mois','500_1000':'500 à 1 000 € / mois','1000_3000':'1 000 à 3 000 € / mois',gt3000:'Plus de 3 000 € / mois'}],
    ['equipe','Équipe et temps disponible','a','Seul, 1 à 2 h par jour'],
    ['video','Ressources vidéo actuelles','c',['Face caméra','Voix off','Vidéos produit','Avis clients','Aucune vidéo']],
    ['ton','Ton / valeurs de marque','a','Direct, bienveillant, orienté action']]],
  ['4 · Distribution',[
    ['canal','Canal de vente principal','s',{'':'— choisir —',site:'Site e-commerce',reseaux:'Réseaux sociaux / DM',marketplace:'Marketplace',boutique:'Boutique physique',b2b:'Vente directe B2B',mixte:'Mixte'}]]]];

function id50Ens(){if(!S.bp)return null;if(!S.bp.ident||typeof S.bp.ident!=='object')S.bp.ident={};if(!Array.isArray(S.bp.ident.video))S.bp.ident.video=[];return S.bp.ident;}
function id50Fld(f){const [k,l,t,x]=f,p='bp.ident.'+k;
  if(t==='c'){const cur=(S.bp.ident.video||[]);
    return`<div class="fld id50-full"><span class="lb">${esc(l)} <span class="meta">plusieurs choix possibles</span></span><span class="id50-chips">${x.map(o=>`<label class="id50-chip"><input type="checkbox" data-id50c="${k}" value="${esc(o)}"${cur.includes(o)?' checked':''}> ${esc(o)}</label>`).join('')}</span></div>`;}
  if(t==='s')return LF(esc(l),p,'s',{opts:x});
  const h=LF(esc(l),p,t,{ph:'ex. '+x,rows:2});
  return t==='a'?h.replace('<label class="fld"','<label class="fld id50-full"'):h;}
function id50Done(){const I=id50Ens()||{};let n=0,t=0;ID50.forEach(([,fs])=>fs.forEach(f=>{if(f[4])return;t++;const v=I[f[0]];if(Array.isArray(v)?v.length:String(v??'').trim())n++;}));return[n,t];}
function id50Card(){if(!id50Ens())return'';const[n,t]=id50Done();
  return`<div class="card s12" id="id50"><h2>Fiche marque et marché <span class="tag ${n===t?'ok':'am'}">${n}/${t} renseignés</span></h2>
    <p class="meta" style="margin:-2px 0 10px">Ta marque, ton marché, tes moyens et ta distribution : la base des personas et de la recherche de marché. Les exemples en grisé ne sont pas enregistrés.</p>
    ${ID50.map(([h,fs])=>`<div class="id50-sec"><h3>${esc(h)}</h3><div class="id50-g">${fs.map(id50Fld).join('')}</div></div>`).join('')}</div>`;}
function id50Ctx(){const I=(S.bp&&S.bp.ident)||{},out=[];
  ID50.forEach(([,fs])=>fs.forEach(([k,l,t,x])=>{let v=I[k];if(Array.isArray(v))v=v.join(', ');if(t==='s'&&v)v=x[v]||v;v=String(v??'').trim();if(v)out.push(`${l} : ${v.slice(0,400)}`);}));
  return out.length?` Contexte fourni par l'entreprise (à utiliser pour cadrer le marché, la cible et les concurrents, jamais comme source chiffrée) : ${out.join(' ; ')}.`:'';}
document.addEventListener('change',e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.id50c)return;const I=id50Ens();if(!I)return;
  const k=el.dataset.id50c,a=Array.isArray(I[k])?I[k]:[];
  I[k]=el.checked?[...new Set([...a,el.value])]:a.filter(x=>x!==el.value);
  if(el.checked&&el.value==='Aucune vidéo')I[k]=['Aucune vidéo'];else if(el.checked)I[k]=I[k].filter(x=>x!=='Aucune vidéo');
  save();const sc=$('#main').scrollTop;renderAll();$('#main').scrollTop=sc;});
(()=>{const st=document.createElement('style');st.textContent=`
#id50 .id50-sec{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}
#id50 .id50-sec:first-of-type{border-top:0;padding-top:0}
#id50 .id50-sec h3{margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}
#id50 .id50-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px 14px}
#id50 .id50-full{grid-column:1/-1}
#id50 textarea.f{width:100%;resize:vertical}
#id50 .f::placeholder{color:var(--mute2);font-style:italic}
#id50 .id50-chips{display:flex;flex-wrap:wrap;gap:6px}
#id50 .id50-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--line2);border-radius:999px;font-size:12px;cursor:pointer;color:var(--text)}
#id50 .id50-chip:has(input:checked){background:var(--accentbg);border-color:var(--accent);color:var(--hi)}`;document.head.appendChild(st);})();
