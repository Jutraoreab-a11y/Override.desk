/* v8.55 — La fiche marque et marché n'est plus à remplir : elle est générée par l'étude de marché.
   Plus de formulaire pendant le chargement ; dans le dossier, la fiche générée s'affiche en lecture seule. */
(()=>{
if(typeof id50Card!=='function')return;
id50Card=function(){const b=S.bp;if(!b||S.bpLoad51||S.bpLoad52||typeof ID50==='undefined')return'';const I=b.ident||{};
  const rows=[];ID50.forEach(([h,fs])=>fs.forEach(([k,l,t,x])=>{let v=I[k];if(Array.isArray(v))v=v.join(', ');if(t==='s'&&v)v=x[v]||v;v=String(v??'').trim();if(v&&k!=='etude')rows.push([l,v]);}));
  if(!rows.length)return'';
  return`<div class="card s12" id="id55"><h2>Fiche marque et marché <span class="tag ok">générée par l'étude de marché</span></h2>
    <table class="tbl"><tbody>${rows.map(([l,v])=>`<tr><td style="width:30%" class="meta">${esc(l)}</td><td class="wrap">${esc(v)}</td></tr>`).join('')}</tbody></table>
    <p class="note">Déduite de tes informations de départ et des pages publiques citées dans « Dossier construit par l'étude de marché ».</p></div>`;};
})();
/* v8.57 — correction demandée par l'utilisateur : le dossier SMEDE (packs de gants de boxe / MMA) avait été créé
   dans « Logistique et transport » par erreur ; il passe dans « Sport et loisirs », versions comprises. Une seule fois. */
(()=>{const fix=()=>{try{let n=0;const ok=d=>d&&/smede/i.test(String(d.name||''))&&['Logistique et transport','Sport et loisirs'].includes(d.secLbl);
  const set=d=>{d.secLbl='Équipement de sports de combat';d.sector=(typeof BP_SEC_MAP==='object'&&BP_SEC_MAP['Sport et loisirs'])||'saas';n++;};
  if(ok(S.bp))set(S.bp);(S.prj&&S.prj.bp||[]).forEach(p=>(p.versions||[]).forEach(v=>{if(ok(v.data))set(v.data);}));
  if(n){save();if(typeof recalc==='function')recalc();renderAll();toast('Dossier SMEDE : secteur corrigé en « Équipement de sports de combat »');}}catch(e){console.error('fix57',e);}};
  setTimeout(fix,2500);})();
