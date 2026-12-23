/* Outils des tests d'interface, sans dépendance : serveur local avec API simulée + Chrome sans interface piloté par CDP.
   Rien ne sort vers le site en ligne ; profil Chrome temporaire, supprimé à la fin. */
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_BIN || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(f => fs.existsSync(f));
const wait = ms => new Promise(r => setTimeout(r, ms));
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' };
/* Supabase simulé : session renvoyée si localStorage.test_session = 1 */
const SB = `window.supabase={createClient(){const s=localStorage.test_session==='1'?{access_token:'t',user:{id:'u1',email:'test@exemple.fr',user_metadata:{}}}:null;
 return{auth:{getSession:()=>new Promise(r=>setTimeout(()=>r({data:{session:s}}),400)),onAuthStateChange(f){window.__auth=f;setTimeout(()=>f('INITIAL_SESSION',s),50);return{data:{subscription:{unsubscribe(){}}}};}}};}};`;
/* api(chemin, methode, corps) : réponse simulée { s, j } ; rien = 503 */
export async function start({ api } = {}) {
  const srv = http.createServer(async (q, r) => { const u = new URL(q.url, 'http://x'), p = decodeURIComponent(u.pathname);
    if (p === '/sb.js') { r.setHeader('content-type', T['.js']); return r.end(SB); }
    if (p.startsWith('/api/')) { r.setHeader('content-type', 'application/json');
      if (p === '/api/v1/status') return setTimeout(() => r.end(JSON.stringify({ backend: true, supabase: { url: 'http://localhost', anonKey: 'x' } })), 500);
      if (api) { let t = ''; for await (const c of q) t += c; const x = await api(p, q.method, t ? JSON.parse(t) : null, u); if (x) { r.statusCode = x.s || 200; return r.end(JSON.stringify(x.j)); } }
      r.statusCode = 503; return r.end('{"error":"API simulée"}'); }
    const f = path.join(ROOT, p === '/' ? 'index.html' : p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', T[path.extname(f)] || 'application/octet-stream');
    if (f.endsWith('index.html')) return r.end(fs.readFileSync(f, 'utf8').replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@supabase[^"]+/, '/sb.js'));
    fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fomo-test-'));
  const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--window-size=1440,900', 'about:blank'], { stdio: 'ignore' });
  let port; for (let i = 0; i < 100 && !port; i++) { await wait(100); try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  if (!port) throw new Error('Chrome n\'a pas démarré');
  const pages = [];
  async function page({ store = {}, init = '' } = {}) {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); let id = 0; const W = new Map(), errs = [], on = {};
    ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = W.get(m.id); W.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); return; }
      if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map(a => a.value || a.description || '').join(' ').slice(0, 300));
      if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/Failed to load resource/.test(m.params.entry.text)) errs.push(m.params.entry.text.slice(0, 300));
      (on[m.method] || []).splice(0).forEach(f => f(m.params)); };
    const cmd = (method, params = {}) => new Promise((r, j) => { W.set(++id, [r, j]); ws.send(JSON.stringify({ id, method, params })); });
    const ev = async (fn, ...a) => { const r = await cmd('Runtime.evaluate', { expression: typeof fn === 'string' ? fn : `(${fn})(${a.map(x => JSON.stringify(x)).join(',')})`, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (const d of ['Page', 'Runtime', 'Log']) await cmd(d + '.enable');
    await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `if(!sessionStorage.__s){sessionStorage.__s=1;localStorage.clear();Object.assign(localStorage,${JSON.stringify(store)});}\n${init}` });
    const load = new Promise(r => (on['Page.loadEventFired'] = on['Page.loadEventFired'] || []).push(r)); await cmd('Page.navigate', { url: base + '/' }); await load;
    const P = { cmd, ev, errs, close: () => { ws.close(); return fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {}); } }; pages.push(P); return P; }
  const stop = async () => { for (const p of pages) await p.close(); ch.kill(); await new Promise(r => ch.once('exit', r)); srv.closeAllConnections(); srv.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); };
  return { page, stop, wait }; }
/* Bureau ouvert sans compte, puis dossier SMEDE construit par les règles du site */
export const desk = p => p.ev(() => { landShow = () => {}; landHide(); if (typeof bootHide === 'function') bootHide(); FLUX.booted = true; renderAll(); });
export const smede = p => p.ev(() => { prjInit(); const D = clone(DEF.bp); Object.assign(D, { name: 'SMEDE', secLbl: 'Équipement de sports de combat', sector: SECT.sport ? 'sport' : 'saas' });
  D.fiche = Object.assign({}, D.fiche, { bmType: 'ecom', revType: 'vente' });
  const v = { id: 'v1', label: 'V1', date: new Date().toISOString(), data: D }; S.prj.bp = [{ id: 'p1', name: 'SMEDE', folder: '', created: today(), versions: [v], cur: 'v1' }];
  ui.prj_bp = 'p1'; S.bp = clone(D); S.bpStarted = true; ui.tab = 'bp'; renderAll(); renderAll(); return S.bp.name; });
