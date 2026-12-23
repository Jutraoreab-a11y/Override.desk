/* v8.71 — saisie : rien ne saute, rien n'est effacé, dossiers sauvegardés et restaurés.  node --test tests/audit-saisie.mjs */
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import { start, desk, smede } from './chrome.mjs';
let B, saved = null, posts = 0; const api = (p, m, b) => { if (p !== '/api/v1/desk') return null; if (m === 'POST') { posts++; if (b.full) saved = { at: new Date().toISOString(), ...b.full }; return { j: { ok: true, saved: saved && saved.at } }; } return { j: { backup: saved, hist: [] } }; };
before(async () => { B = await start({ api }); }, { timeout: 60000 }); after(() => B.stop());
const type = (p, t) => p.cmd('Input.insertText', { text: t });
test('nouveau dossier : texte, curseur et défilement gardés malgré 20 rendus automatiques, puis après rechargement', { timeout: 60000 }, async () => {
  const p = await B.page({}); await B.wait(1500); await desk(p);
  await p.ev(() => { ui.tab = 'bp'; S.bpStarted = false; ui.bpNew = true; EDIT71.act = Date.now(); renderAll(); document.querySelector('#bp0form [name=name]').focus(); }); await type(p, 'SMEDE combat'); await B.wait(800);
  await p.ev(() => document.querySelector('#bp0form [name=summary]').focus()); await type(p, 'Gants de boxe noirs'); await B.wait(800);
  const r = await p.ev(async () => { const a = document.activeElement; a.setSelectionRange(5, 5); const m = document.getElementById('main'), y = m.scrollTop; for (let i = 0; i < 20; i++) { renderAll(); renderBP(); await new Promise(r => setTimeout(r, 20)); }
    const F = document.getElementById('bp0form'); return { same: document.activeElement === a, name: F.elements.name.value, sum: F.elements.summary.value, cur: a.selectionStart, dy: m.scrollTop - y }; });
  assert.deepEqual(r, { same: true, name: 'SMEDE combat', sum: 'Gants de boxe noirs', cur: 5, dy: 0 });
  await p.cmd('Page.reload'); await B.wait(2500); await desk(p); const v = await p.ev(() => { const F = document.getElementById('bp0form'); return F && [F.elements.name.value, F.elements.summary.value]; });
  assert.deepEqual(v, ['SMEDE combat', 'Gants de boxe noirs']); assert.deepEqual(p.errs, []); });
test('recherche en cours : le dossier reste affiché et modifiable, valeur saisie non remplacée', { timeout: 60000 }, async () => {
  const p = await B.page({}); await B.wait(1500); await desk(p); await smede(p);
  const r = await p.ev(async () => { const n0 = document.querySelectorAll('#p-bp .card').length; S.bpLoad51 = { at: Date.now() }; S.bpLoad52 = { at: Date.now() }; EDIT71.act = Date.now(); renderAll(); await new Promise(r => setTimeout(r, 1300));
    const o = { n0, n: document.querySelectorAll('#p-bp .card').length, bar: !!document.getElementById('ld71'), wall: !!document.querySelector('#ld51,#ld52') };
    S.bp.tamOv = 777; S.bp.usr71 = { tamOv: 1 }; rsRun = async () => ({ p: { tam: 5000, unit: 'M', currency: 'EUR', cagr_pct: 4, sources: [] }, how: 'claude' }); await rsMarket('job'); o.tam = S.bp.tamOv; o.cagr = S.bp.cagrOv; return o; });
  assert.ok(r.n >= r.n0 && r.n > 5, JSON.stringify(r)); assert.equal(r.bar, true); assert.equal(r.wall, false); assert.equal(r.tam, 777); assert.equal(r.cagr, 4); assert.deepEqual(p.errs, []); });
test('fenêtres sombres : nom de dossier, confirmation, Échap', { timeout: 60000 }, async () => {
  const p = await B.page({}); await B.wait(1500); await desk(p);
  const r = await p.ev(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); const q = anNewDos(); await w(50); const b = document.querySelector('.dlg71b'), bg = getComputedStyle(b).backgroundColor; b.querySelector('input').value = 'Sociétés cotées'; b.querySelector('[type=submit]').click(); await q; await w(50);
    const c = dlgOk('Supprimer le projet ? Définitif.'); await w(20); document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return { bg, n: S.prj.an.some(x => x.name === 'Sociétés cotées'), c: await c, left: document.querySelectorAll('.dlg71').length }; });
  const l = r.bg.match(/\d+/g).slice(0, 3).map(Number); assert.ok(Math.max(...l) < 40, r.bg); assert.equal(r.n, true); assert.equal(r.c, false); assert.equal(r.left, 0); assert.deepEqual(p.errs, []); });
test('sauvegarde sur le compte, puis restauration dans un navigateur vide', { timeout: 90000 }, async () => {
  const p = await B.page({ store: { test_session: '1', 'fomo.entered': '1' } }); await B.wait(5000); await smede(p); await p.ev(() => { S.bp.name = 'SMEDE'; S.bp.summary = 'Marque de combat'; save(); }); await B.wait(10000);
  assert.ok(saved && saved.n >= 1, 'sauvegarde reçue'); const n = posts; await p.close();
  const q = await B.page({ store: { test_session: '1', 'fomo.entered': '1' } }); await B.wait(7000); const r = await q.ev(() => [S.bp.name, S.bp.summary, S.prj.bp.length]); assert.deepEqual(r, ['SMEDE', 'Marque de combat', 1]); assert.ok(saved.n >= 1 && posts >= n); assert.deepEqual(q.errs, []); });
