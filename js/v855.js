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
