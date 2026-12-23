/* v8.73 — ouverture rapide : l'annuaire des sociétés n'est lu qu'au besoin, sans perte de données ni de saisie.  node --test tests/audit-vitesse.mjs */
import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { start, desk, ROOT } from './chrome.mjs';
let B; before(async () => { B = await start(); }, { timeout: 60000 }); after(() => B.stop());
const CNT = `window.LU=0;const F0=window.fetch;window.fetch=function(u){if(/univers-/.test(String(u)))window.LU++;return F0.apply(this,arguments);};`, lu = p => p.ev(() => window.LU);
const tick = (p, c, ms = 12000) => p.ev(async (c, ms) => { const t = Date.now(); while (!eval(c)) { if (Date.now() - t > ms) throw new Error('délai : ' + c); await new Promise(r => setTimeout(r, 60)); } return 1; }, c, ms);
test('fichier de l\'annuaire : complet, empreinte juste, scripts de départ sous 2,1 Mo', () => {
  const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), js = [...h.matchAll(/src="(js\/[^"?]+)\?v=(\d+)"/g)]; assert.equal(new Set(js.map(m => m[2])).size, 1, 'même version partout');
  const n = js.reduce((s, m) => s + fs.statSync(path.join(ROOT, m[1])).size, 0); assert.ok(n < 2.1e6, n + ' octets');
  const f = fs.readFileSync(path.join(ROOT, 'js/univers-data.js'), 'utf8').match(/UNIV_ROWS='([^']+)'/)[1], raw = zlib.gunzipSync(fs.readFileSync(path.join(ROOT, f)));
  assert.equal(f.match(/univers-(\w+)\./)[1], crypto.createHash('sha256').update(raw).digest('hex').slice(0, 12)); assert.equal(JSON.parse(raw).length, 44031); });
test('ouverture et Commodities sans annuaire ; Sélecteur : attente puis 75 industries', { timeout: 60000 }, async () => {
  const p = await B.page({ init: CNT }); await B.wait(1500); await desk(p); await p.ev(() => { S.an.assets = {}; ui.tab = 'cm'; renderAll(); }); await B.wait(3500); assert.equal(await lu(p), 0);
  const w = await p.ev(() => { ui.tab = 'sc'; renderAll(); return [!!document.querySelector('#p-sc .uvwait'), document.getElementById('p-sc').innerText.includes('44 031') || /44.031/.test(document.getElementById('p-sc').innerText)]; }); assert.deepEqual(w, [true, true]);
  await tick(p, 'UNIV.ready&&document.querySelectorAll("#p-sc tr.uvr").length>=70'); assert.equal(await lu(p), 1); assert.equal(await p.ev(() => !!document.querySelector('#p-sc .uvwait')), false);
  await p.ev(() => { ui.tab = 'cm'; renderAll(); ui.tab = 'sc'; renderAll(); }); assert.equal(await lu(p), 1, 'lu une seule fois'); assert.deepEqual(p.errs, []); });
test('recherche : la saisie reste, les résultats arrivent seuls', { timeout: 60000 }, async () => {
  const p = await B.page({}); await p.cmd('Emulation.setFocusEmulationEnabled', { enabled: true }); await B.wait(1500); await desk(p); await p.ev(() => { S.an.assets = {}; ui.tab = 'an'; renderAll(); const q = document.getElementById('q'); q.focus(); q.value = 'nestle'; q.dispatchEvent(new Event('input', { bubbles: true })); });
  await tick(p, '/NESN/.test((document.getElementById("ta64")||{}).innerText||"")'); await tick(p, 'UNIV.ready&&document.querySelectorAll("#ta64 .ta-r").length>0'); assert.equal(await p.ev(() => document.getElementById('q').value), 'nestle'); await p.ev(() => { EDIT71.act = 0; renderAll(); renderAll(); }); assert.deepEqual(await p.ev(() => [document.getElementById('q').value, document.activeElement.id]), ['nestle', 'q'], 'un rendu de fond n\'efface pas la recherche');
  await p.ev(() => { const q = document.getElementById('q'); q.value = ''; window.Q1 = q; EDIT71.act = 0; renderAll(); }); assert.equal(await p.ev(() => document.getElementById('q') === Q1), false, 'recherche vidée : l\'écran se met à jour'); assert.deepEqual(p.errs, []); });
test('annuaire illisible : message clair, le bouton Réessayer répare', { timeout: 60000 }, async () => {
  const p = await B.page({ init: `const F0=window.fetch;window.KO=1;window.fetch=function(u){return window.KO&&/univers-/.test(String(u))?Promise.resolve(new Response('',{status:503})):F0.apply(this,arguments);};` }); await B.wait(1500); await desk(p);
  await p.ev(() => { S.an.assets = {}; ui.tab = 'sc'; renderAll(); }); await tick(p, '/non lu : .*503/.test((document.querySelector("#p-sc .uvwait")||{}).innerText||"")'); await p.ev(() => { window.KO = 0; document.querySelector('[data-act=uvretry]').click(); });
  await tick(p, 'document.querySelectorAll("#p-sc tr.uvr").length>=70'); });
test('mise à niveau d\'un titre : mêmes estimations qu\'avec l\'annuaire présent dès le départ', { timeout: 60000 }, async () => {
  const p = await B.page({}); await B.wait(1500); await desk(p);
  const r = await p.ev(async () => { await uvLoad(); const k = 'NVDA', b = ficheGet(k); S.an.assets = {}; const ref = clone(ficheOpen(k, b)); const mk = () => Object.assign(clone(ref), { fv: 0, est: {} }); const R = UNIV.rows; UNIV.rows = []; UNIV.ready = false; UV_P = null; S.an.assets = { NVDA: mk() }; const d = fiMigrate(); ui.tab = 'an'; ui.tk = 'NVDA'; EDIT71.act = Date.now(); renderAll(); await new Promise(r => setTimeout(r, 100)); await uvWant(); return [d, UNIV.ready, JSON.stringify(ref.est) === JSON.stringify(S.an.assets.NVDA.est), S.an.assets.NVDA.fv === FICHE_V]; });
  assert.deepEqual(r, [false, true, true, true]); assert.deepEqual(p.errs, []); });
