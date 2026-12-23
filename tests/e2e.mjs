/* Test de bout en bout : charge index.html, parcourt les volets et les fonctions clés, échoue sur toute erreur JavaScript.
   Aucun appel réseau sortant (les CDN sont servis localement ou neutralisés). */
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lw = path.join(root, 'node_modules/lightweight-charts/dist/lightweight-charts.standalone.production.js');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
await p.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:')) return r.continue();
  if (/lightweight-charts/.test(u) && fs.existsSync(lw)) return r.fulfill({ path: lw, contentType: 'application/javascript' }); return r.fulfill({ status: 200, body: '' }); });
await p.goto('file://' + path.join(root, 'index.html')); await p.waitForTimeout(1000);
const step = async (name, fn) => { try { await fn(); console.log('ok   ' + name); } catch (e) { errs.push(name + ' : ' + e.message); console.log('FAIL ' + name); } };
await step('accueil : page affichée, fenêtre de connexion, entrée sans compte', async () => {
  if (!(await p.isVisible('#landing'))) throw new Error('page d\'accueil absente');
  await p.click('#landing nav .lp-btn.lp-pri'); if (!(await p.isVisible('#lpr'))) throw new Error('formulaire de création absent');
  await p.click('#lmd .lp-tabs [data-tab="in"]'); if (await p.isVisible('#lpr')) throw new Error('prénom affiché à la connexion');
  await p.fill('#lem', 'test@exemple.fr'); await p.fill('#lpw', 'motdepasse123'); await p.click('#lgo');
  const m = await p.textContent('#lmsg'); if (!/ne répond pas/.test(m)) throw new Error('message sans base : ' + m);
  if (await p.$('#lskip')) throw new Error('entrée sans compte encore possible');
  await p.evaluate(() => { FLUX.session = { access_token: 't', user: { email: 'test@exemple.fr', user_metadata: {} } }; renderAll(); });
  if (await p.isVisible('#landing')) throw new Error('accueil toujours visible avec une session');
  await p.evaluate(() => { FLUX.session = null; window.__landShow = landShow; landShow = () => {}; landHide(); renderAll(); }); /* suite des tests : bureau ouvert, sans appels serveur */
});
for (const t of ['bp', 'an', 'sc', 'lbo', 'pf', 'cm', 'pc', 'jr']) await step('volet ' + t, () => p.evaluate(t => { ui.tab = t; renderAll(); }, t));
for (const a of ['brent', 'gold', 'silver']) await step('commodities ' + a, () => p.evaluate(a => { ui.tab = 'cm'; ui.cmA = a; ui.cmOv = { cpi: true, ff: true, wasde: true, gsb: true }; renderAll(); }, a));
await step('commodities : aucune case vide, séries jusqu\'au 12/11/2026', () => p.evaluate(() => {
  if (cmSeries().d.slice(-1)[0] !== '2026-11-12') throw new Error('dernière séance ' + cmSeries().d.slice(-1)[0]);
  const bad = [];
  for (const T of ['t', 'c']) for (const a of ['brent', 'gold', 'silver']) { ui.tab = 'cm'; ui.cmA = a; ui.cmT = T; renderAll();
    document.querySelectorAll('#p-cm table.tbl td, #p-cm .card b, #p-cm .card span').forEach(e => { if (e.children.length) return; const t = e.textContent.trim();
      if ((e.tagName === 'TD' && t === '') || /^(—|NO DATA|NaN|undefined|n\.d\.)$/.test(t) || /pas de donnée/.test(t)) bad.push(T + '/' + a + ' : ' + (e.closest('tr') || e).textContent.replace(/\s+/g, ' ').slice(0, 60)); }); }
  if (bad.length) throw new Error(bad.length + ' case(s) vide(s) : ' + bad.slice(0, 3).join(' | '));
}));
await step('mapping visible dans Analyse financière, date de mise à jour sur chaque volet, spread sur contrats M1', () => p.evaluate(() => {
  ui.tab = 'an'; renderAll(); const mb = document.querySelector('#p-an [data-act=anmopen]'); if (!mb || !/^Mapping$/.test(mb.textContent.trim()) || mb.getBoundingClientRect().height > 28 || document.querySelector('#p-an .anmm')) throw new Error('bouton Mapping compact absent');
  for (const t of ['bp', 'an', 'sc', 'lbo', 'pf', 'cm', 'pc']) { ui.tab = t; renderAll(); const m = document.querySelector('#p-' + t + ' .majbar'); if (!m || !/Mise à jour : \d{2}\/\d{2}\/\d{4} à \d{2}:\d{2}/.test(m.textContent)) throw new Error('date de mise à jour absente : ' + t); }
  const C = cmCalc(), s = C.s, i = s.d.indexOf('2026-10-02'); if (Math.abs(C.R[i].spread - (s.brentS[i] - s.wtiF[i])) > 1e-9 || C.R[i].spread > 12) throw new Error('spread Brent − WTI ' + C.R[i].spread);
}));
await step('mapping multi-actifs', async () => { await p.evaluate(() => uvLoad().then(() => 1)); await p.evaluate(() => { ui.tab = 'an'; renderAll(); }); await p.click('[data-act=anmopen]');
  for (const c of ['stk', 'etf', 'cry', 'cmd']) await p.evaluate(c => { S.mm.cls = c; renderAnMap(); if (!document.querySelectorAll('#anmap svg.mm .pt').length) throw new Error('quadrant vide ' + c); }, c); });
await step('mapping : secteurs puis industries, sociétés, fiche en cache et analyse financière', async () => {
  await p.evaluate(() => { ui.tab = 'an'; ui.anX = null; S.mm.cls = 'stk'; S.uv = { view: 'sec' }; ui.anmOpen = true; renderAnMap();
    if (UNIV.rows.length < 40000 || UNIV.cty.length < 100) throw new Error('univers incomplet ' + UNIV.rows.length);
    if (document.querySelectorAll('#anmap .uvchips button').length !== 12) throw new Error('11 secteurs + Tous attendus');
    if (document.querySelector('#anmap [data-act=uvlvl]')) throw new Error('le sélecteur de niveau doit avoir disparu');
    const all = document.querySelectorAll('#anmap tr.uvr').length; if (all < 70) throw new Error('industries manquantes ' + all);
    document.querySelector('#anmap .uvchips [data-id="Information Technology"]').click();
    const it = document.querySelectorAll('#anmap tr.uvr').length; if (!(it > 3 && it < 15)) throw new Error('filtre secteur ' + it);
    const semi = UNIV.ind.findIndex(d => d.i === 'Semiconductors & Chip Equipment'); const el = document.querySelector(`#anmap [data-act=uvsec][data-id="${semi}"]`); if (!el) throw new Error('industrie Semi-conducteurs absente'); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); });
  await p.evaluate(() => { const rows = [...document.querySelectorAll('#anmap tr.uvr')]; if (rows.length < 100) throw new Error('sociétés de l\'industrie ' + rows.length);
    const nv = rows.find(r => r.dataset.id === 'NVDA'); if (!nv || !/Analysée/.test(nv.textContent)) throw new Error('NVDA non reconnue comme analysée');
    nv.click(); if (ui.tk !== 'NVDA' || ui.tab !== 'an' || ui.anmOpen) throw new Error('ouverture analyse ' + ui.tk); });
  await p.evaluate(async () => { S.uv.view = 'cos'; S.uv.cty = 'Taiwan'; ui.anmOpen = true; renderAnMap();
    const ts = [...document.querySelectorAll('#anmap tr.uvr')].find(x => x.dataset.id === '2330.TW'); if (!ts || !/Fiche prête/.test(ts.textContent)) throw new Error('TSMC : fiche en cache attendue');
    ts.click(); await new Promise(z => setTimeout(z, 30)); const a = S.an.assets[ui.tk]; if (!a || a.t !== '2330.TW' || ui.tab !== 'an' || !(a.rev[4] > 0) || !a.est || !(a.hist.length > 40)) throw new Error('fiche TSMC non ouverte instantanément');
    if (!document.querySelector('#p-an .fi-fan svg') || !document.querySelector('#p-an .fi-cr')) throw new Error('analyse TSMC incomplète');
    let got = null; const _u = uxCreate; uxCreate = async q => { got = q; }; ui.anmOpen = true; renderAnMap();
    const r = [...document.querySelectorAll('#anmap tr.uvr')].find(x => /Lancer/.test(x.textContent)); r.click(); await new Promise(z => setTimeout(z, 20)); uxCreate = _u;
    if (!got || got !== r.dataset.id) throw new Error('lancement lecture ' + got); S.uv = { view: 'sec' }; ui.tab = 'an'; ui.anmOpen = true; renderAnMap(); });
});
await step('analyse institutionnelle : ROIC, création de valeur, DuPont, N+1 à N+3, multiples prospectifs, scénarios, sensibilité, trajectoire, catalyseurs', () => p.evaluate(() => {
  ui.anmOpen = false; ui.anX = null; ui.tk = 'MC'; ui.tab = 'an'; renderAll(); const P = document.getElementById('p-an'), a = S.an.assets.MC;
  if (!(isFinite(+a.roic) && a.roicAuto)) throw new Error('ROIC non calculé');
  const th = [...P.querySelectorAll('table.fin thead th.est')]; if (th.length !== 3) throw new Error('colonnes N+1 à N+3 : ' + th.length);
  for (const lab of ['Capex (% du CA)', 'Conversion FCF (FCF / EBITDA)', 'Couverture des intérêts (EBIT / intérêts)', 'ROIC (NOPAT / (capitaux propres + dette nette))', 'Création de valeur (ROIC − WACC)'])
    if (![...P.querySelectorAll('table.fin tr')].some(tr => tr.cells[0].textContent === lab)) throw new Error('ligne absente : ' + lab);
  if (!P.querySelector('.fi-vc') || !P.querySelector('.fi-eq')) throw new Error('bloc création de valeur / DuPont absent');
  if (![...P.querySelectorAll('td')].some(td => /^VE \/ EBITDA \d{4} \(E\)$/.test(td.textContent))) throw new Error('multiples prospectifs absents');
  if (P.querySelectorAll('.fi-3 .fi-s').length !== 3) throw new Error('3 scénarios attendus');
  if (P.querySelectorAll('.fi-sens tbody tr').length !== 5 || P.querySelectorAll('.fi-sens tbody tr:first-child td').length !== 6) throw new Error('table de sensibilité 5×5');
  if (!P.querySelector('.fi-fan svg polyline') || P.querySelector('svg.lv')) throw new Error('trajectoire prévisionnelle absente');
  if (P.querySelectorAll('.fi-rk li').length !== 3) throw new Error('3 risques attendus');
  if (/NaN|undefined/.test(P.textContent)) throw new Error('valeur NaN ou undefined affichée'); ui.anmOpen = true; renderAnMap(); }));
await step('marque FOMO.DESK et stocks de brut API / EIA sur 5 semaines', () => p.evaluate(() => {
  if (!/FOMO/.test(document.querySelector('.brand').textContent) || !/^FOMO\.DESK/.test(document.title)) throw new Error('marque');
  ui.tab = 'cm'; renderAll(); const c = document.getElementById('oilk'); if (!c) throw new Error('carte stocks absente');
  if (c.querySelectorAll('svg.oilc rect[fill]').length < 10) throw new Error('graphique 5 semaines incomplet');
  if (c.querySelectorAll('tbody tr').length !== 5) throw new Error('5 semaines attendues');
  if (!/\+3,38 Mb/.test(c.textContent) || !/\+5,30 Mb/.test(c.textContent)) throw new Error('chiffres EIA / API du 17-18/11 absents');
  const rows = oilParse('Nov 18, 2026 10:30 3.380M 0.400M 4.657M Nov 12, 2026 12:00 4.657M -0.600M -0.865M'); if (rows.length !== 2 || rows[0].a !== 3.38 || oilWk(rows[0].d) !== '2026-11-13' || oilWk('2026-11-17') !== '2026-11-13') throw new Error('analyse du calendrier');
  if (/NaN|undefined/.test(c.textContent)) throw new Error('NaN'); ui.tab = 'an'; renderAll(); ui.anmOpen = true; renderAnMap(); }));
await step('bandeau d\'alimentation automatique', () => p.evaluate(() => { const b = document.getElementById('afbar'); if (!b || !/Alimentation automatique/.test(b.textContent) || !b.querySelector('[data-act=afall]') || !b.querySelector('[data-af=on]')) throw new Error('bandeau absent'); let msg = ''; const _t = toast; toast = m => { msg = m; }; b.querySelector('[data-act=afall]').click(); toast = _t; if (!/application Claude/.test(msg)) throw new Error('hors Claude et hors serveur, le clic doit expliquer pourquoi : ' + msg); }));
await step('dossier sourcing en fin d\'étude de marché', () => p.evaluate(() => { ui.tab = 'bp'; renderAll(); const d = document.getElementById('bp-sourcing'); if (!d || d !== document.getElementById('p-bp').lastElementChild) throw new Error('dossier sourcing absent ou pas en bas');
  if (d.querySelectorAll('.src-t tbody tr').length < 10) throw new Error('lignes de sourcing'); if (!/Hypothèses du modèle/.test(d.textContent)) throw new Error('registre des hypothèses');
  S.bp.mktAI = { how: 'claude', at: new Date().toISOString(), quotes: [{ url: 'https://exemple.org/etude', quote: 'Le marché atteint 12 M€ en 2025', figure: 'Taille du marché 2025' }] }; renderAll();
  const t = document.getElementById('bp-sourcing').textContent; if (!/Le marché atteint 12 M€ en 2025/.test(t) || !/exemple\.org/.test(t)) throw new Error('extrait cité absent'); delete S.bp.mktAI; renderAll(); ui.tab = 'an'; renderAll(); ui.anmOpen = true; renderAnMap(); }));
await step('paramètres : profil, accueil Bonjour, connecteur Claude', () => p.evaluate(() => {
  const btn = document.querySelector('#rail [data-id=set]'); if (!btn) throw new Error('bouton Paramètres absent de la barre latérale'); btn.click();
  if (ui.tab !== 'set' || !document.getElementById('p-set').classList.contains('on')) throw new Error('panneau Paramètres');
  document.getElementById('setPrenom').value = 'Abdoulaye'; document.querySelector('[data-act=setprof]').click();
  if (S.profile.prenom !== 'Abdoulaye' || !/Bonjour Abdoulaye/.test(document.getElementById('afbar').textContent)) throw new Error('accueil Bonjour');
  const m = document.getElementById('setMsg').value; if (!/fomo_next_job/.test(m) || !/fomo_submit_job/.test(m) || !/\/api\/v1\/mcp/.test(m)) throw new Error('message pour Claude');
  if (!/Paramètres › Connecteurs/.test(document.getElementById('p-set').textContent)) throw new Error('marche à suivre');
  if (/NaN|undefined/.test(document.getElementById('p-set').textContent)) throw new Error('NaN');
  S.profile.prenom = ''; ui.tab = 'an'; renderAll(); ui.anmOpen = true; renderAnMap(); }));
await step('clic ETF vers analyse', async () => { await p.evaluate(() => { S.mm.cls = 'etf'; renderAnMap(); }); await p.click('#anmap svg.mm .pt[data-id="SPY"]');
  if (await p.evaluate(() => document.querySelector('#p-an .sh-t')?.textContent) !== 'SPY') throw new Error('slide ETF absente'); });
await step('recherche universelle', async () => { await p.keyboard.press('Control+k'); await p.keyboard.type('bitc'); await p.keyboard.press('Enter');
  if (await p.evaluate(() => ui.anX && ui.anX.id) !== 'BTC') throw new Error('BTC non ouvert'); });
await step('mode simple et alertes', () => p.evaluate(() => { document.getElementById('uxMode').click(); document.getElementById('uxBell').click(); if (!document.getElementById('uxal') || document.getElementById('uxal').hidden) throw new Error('panneau alertes'); }));
await step('lecture de page : navigateur absent, repli automatique sur le connecteur Firecrawl du compte Claude', () => p.evaluate(async () => {
  const calls = []; const saved = aiPage;
  AI.via = null; AI.mcp = { callTool: async (srv, tool, input) => { calls.push(srv + ':' + tool);
    if (srv === 'host:claude_browser') throw Object.assign(new Error('absent'), { code: 'server_not_connected' });
    if (srv === 'Firecrawl' && tool === 'firecrawl_scrape') return { content: [], payload: { markdown: 'Page lue ' + input.url } };
    throw new Error('inattendu'); } };
  const t = await saved('https://example.com/x');
  if (t !== 'Page lue https://example.com/x' || AI.via !== 'firecrawl' || calls[0] !== 'host:claude_browser:navigate') throw new Error('repli ' + t + ' ' + calls);
  const t2 = await saved('https://example.com/y'); if (calls.length !== 3 || !/Firecrawl/.test(calls[2])) throw new Error('le navigateur ne doit plus être retenté ' + calls);
  ui.tab = 'an'; ui.anX = null; renderAll(); if (!document.querySelector('#p-an .sparks .vl')) throw new Error('valeurs absentes des graphiques des fondamentaux');
}));
await step('création par lecture IA (navigateur et Claude simulés)', () => p.evaluate(async () => {
  const pages = { 'https://stockanalysis.com/quote/epa/RMS/': 'Hermes International (EPA:RMS) 2,104.00 EUR Nov 11, 2026 Shares Out 104.7M ' + 'Market data. '.repeat(60),
    'https://stockanalysis.com/quote/epa/RMS/financials/': 'Financials in millions EUR FY 2025 FY 2024 FY 2023 FY 2022 FY 2021 Revenue 16,002 15,170 13,427 11,602 8,982 Net Income 4,524 4,603 4,311 3,367 2,445',
    'https://stockanalysis.com/quote/epa/RMS/financials/ratios/': 'ROE 28.1% EBITDA margin 47.9%' };
  AI.mcp = {}; AI.sample = { json: async () => ({ name: 'Hermès', sector: 'Luxe', currency: 'EUR', fiscal_years: [2021, 2022, 2023, 2024, 2025], revenue: [8982, 11602, 13427, 15170, 16002],
    ebitda: [null, null, null, null, null], ebitda_margin_pct: [45, 46, 47, 47.5, 47.9], net_income: [2445, 3367, 4311, 4603, 4524], eps: [23.3, 32.09, 41.12, 43.87, 43.07],
    fcf: [3002, 3770, 3750, 4072, 4666], net_debt: [-9000, -9500, -10000, -11000, -12000], roe_pct: [25, 27, 28, 28.5, 28.1], shares: 104.7, price: 2104, price_date: '2026-11-11' }) };
  aiPage = async u => pages[u] || 'page not found';
  await uxCreate('RMS.PA'); const a = S.an.assets[ui.tk];
  if (a.rev[4] !== 16002 || a.ni[0] !== 2445 || a.price !== 2104 || Math.round(a.ebitda[4]) !== 7665) throw new Error('comptes mal appliqués ' + JSON.stringify([a.rev, a.ebitda, a.price]));
  AI.sample = { json: async () => ({ fiscal_years: [2025], revenue: [99999], net_income: [11111] }) };   // montants absents des pages : doit être rejeté
  const before = Object.keys(S.an.assets).length; await uxCreate('EPA:XYZ'); const z = S.an.assets[ui.tk];
  if (z.rev.some(v => v)) throw new Error('extraction non vérifiée acceptée');
}));
await step('cours recoupés entre sites (navigateur et Claude simulés)', () => p.evaluate(async () => {
  const pad = 'Cours, graphique, actualités. '.repeat(20), P = {
    'https://www.google.com/finance/quote/MC:EPA': 'PRICE=403.10 ' + pad, 'https://www.tradingview.com/symbols/EURONEXT-MC/': 'PRICE=404.70 ' + pad,
    'https://www.google.com/finance/quote/AIR:EPA': 'PRICE=150.00 ' + pad, 'https://www.tradingview.com/symbols/EURONEXT-AIR/': 'PRICE=210.70 ' + pad, 'https://stockanalysis.com/quote/epa/AIR/': 'PRICE=211.20 ' + pad };
  AI.mcp = {}; aiPage = async u => P[u] || 'page not found';
  AI.sample = { json: async q => { const m = q.match(/PRICE=([\d.]+)/); return { price: m ? +m[1] : null, currency: 'EUR', date: '2026-11-12' }; } };
  S.an.assets.MC.pxManual = false; S.an.assets.AIR.pxManual = false;
  await aiRefreshPrices();
  const mc = S.an.assets.MC, air = S.an.assets.AIR, ko = S.an.assets.KO;
  if (mc.price !== 403.1 && mc.price !== 404.7) throw new Error('MC non recoupé ' + mc.price);
  if (!/Recoupé · Google Finance et TradingView/.test(mc.pxSrc)) throw new Error('source MC ' + mc.pxSrc);
  if (![210.7, 211.2].includes(air.price) || !/TradingView et stockanalysis/.test(air.pxSrc)) throw new Error('AIR : la source discordante devait être écartée ' + air.price + ' ' + air.pxSrc);
  if (/lecture IA/.test(ko.pxSrc || '')) throw new Error('KO sans page lisible ne devait pas changer');
}));
await step('étude de marché du BP par Claude (navigateur et Claude simulés)', () => p.evaluate(async () => {
  ui.tab = 'bp'; renderAll(); if (!document.querySelector('#p-bp .rsbar [data-act=rsbp]')) throw new Error('bouton Lancer la recherche absent');
  const U = 'https://www.insee.fr/fr/statistiques/marche-test', body = 'Étude sectorielle. Le marché français atteint 4 200 M€ en 2025, contre 3 900 M€ en 2024. Croissance annuelle moyenne attendue de 5,2 % sur 2025-2030. '.repeat(4);
  AI.mcp = {}; aiPage = async u => /duckduckgo/.test(u) ? 'Résultats : www.insee.fr/fr/statistiques/marche-test Étude du marché '.repeat(10) : u === U ? body : 'page not found';
  AI.sample = { json: async q => /Résultats d'une recherche/.test(q) ? { urls: [U] } : { market_label: 'Marché test France', currency: 'EUR', unit: 'M', year: 2025, tam: 4200, cagr_pct: 5.2, cagr_horizon: '2025-2030',
    hist: [{ year: 2024, value: 3900 }, { year: 2025, value: 4200 }], sources: [{ url: U, quote: 'Le marché français atteint 4 200 M€ en 2025' }] } };
  await rsMarket();
  if (S.bp.tamOv !== 4200 || !S.bp.tamAI || S.bp.cagrOv !== 5.2) throw new Error('BP non alimenté ' + S.bp.tamOv + ' ' + S.bp.cagrOv);
  if (!S.bp.mktAI || S.bp.mktAI.how !== 'claude' || !/insee/.test(S.bp.mkt.src)) throw new Error('moteur ou source BP');
  const t0 = S.bp.tamOv; AI.sample = { json: async q => /Résultats d'une recherche/.test(q) ? { urls: [U] } : { tam: 9999, sources: [{ url: U, quote: 'phrase inventée absente de la page' }] } };
  await rsMarket(); if (S.bp.tamOv !== t0) throw new Error('extrait non vérifiable accepté');
}));
await step('dossier LBO : Claude indisponible, repli sur l\'API (simulée)', () => p.evaluate(async () => {
  if (!S.lbo.list.length) lboNew(Object.keys(S.an.assets).map(k => 'an:' + k)[0]); ui.tab = 'lbo'; renderAll();
  if (!document.querySelector('#p-lbo .rsbar [data-act=rslbo]')) throw new Error('bouton LBO absent');
  const d = lboCur(); AI.mcp = null; AI.sample = null; FLUX.on = true; let sent = null;
  liveApi = async (path, o = {}) => { if (path === '/api/v1/ai/ingest' && o.method === 'POST') sent = { path, body: o.body }; return { record: { payload: { euribor_3m_pct: 2.051, euribor_date: '2026-11-11', sector_label: 'Luxe', sector_ev_ebitda: 13.5, sector_source: 'Étude test', sources: [{ url: 'https://x', quote: 'q' }] } }, cached: false, tokens: 900 }; };
  await rsLbo(); FLUX.on = false;
  if (!sent || sent.path !== '/api/v1/ai/ingest' || sent.body.module !== 'lbo' || sent.body.trigger !== 'recalc') throw new Error('appel API ' + JSON.stringify(sent));
  if (d.p.euribor !== 2.051 || d.p.entryMult !== 13.5 || !['infra', 'byok'].includes(d.rsAI.how)) throw new Error('LBO non alimenté ' + d.p.euribor + ' ' + d.p.entryMult);
  const e0 = d.p.euribor; await rsLbo(); if (d.p.euribor !== e0) throw new Error('sans moteur, rien ne doit changer');
}));
await step('paramètres : déconnexion ramène à la page d\'accueil', async () => {
  await p.evaluate(() => { landShow = window.__landShow; ui.tab = 'set'; renderAll(); landHide(); }); await p.evaluate(() => document.getElementById('setLogoutTop').click()); await p.waitForTimeout(300);
  if (!(await p.isVisible('#landing'))) throw new Error('page d\'accueil non réaffichée');
  if (await p.$('#setTopBtn')) throw new Error('bouton Paramètres en double dans la barre du haut');
  if (!(await p.$('.rb[data-id="set"]'))) throw new Error('Paramètres absent de la barre latérale');
  await p.evaluate(() => { landShow = () => {}; landHide(); renderAll(); });
});
await step('lancement réel : aucune donnée fictive par défaut', () => p.evaluate(() => {
  if (DEF.bp.name || DEF.bp.team.length || DEF.sc.list.length || DEF.pf.positions.length) throw new Error('données d\'exemple encore présentes');
}));
await step('valorisation multi-méthodes : 4 méthodes, moyenne, métrique modifiable et réinitialisation', () => p.evaluate(() => {
  if (!Object.keys(S.an.assets).length && typeof ficheGet === 'function') ficheOpen('MC.PA', ficheGet('MC.PA'));
  const tk = Object.keys(S.an.assets).includes('MC') ? 'MC' : Object.keys(S.an.assets)[0]; ui.tab = 'an'; ui.tk = tk; ui.anOpen = true; renderAll();
  const R = anCalc(tk); if (R.VM.m.length !== 4) throw new Error('méthodes : ' + R.VM.m.length);
  const ok = R.VM.m.filter(m => m.ok).map(m => m.v); if (ok.length && Math.abs(R.ref - ok.reduce((x, y) => x + y, 0) / ok.length) > 1e-6) throw new Error('moyenne fausse');
  if (!document.querySelector('.vl-card')) throw new Error('bloc absent');
  const a = S.an.assets[tk], v0 = R.VM.m[0].v; a.val = { wacc: +a.wacc + 2 }; const v1 = anCalc(tk).VM.m[0].v; if (!(v1 < v0)) throw new Error('WACC sans effet');
  a.val = {}; if (Math.abs(anCalc(tk).VM.m[0].v - v0) > 1e-6) throw new Error('réinitialisation');
}));
await step('Recalculer : volet affiché seulement, Claude puis repli sur votre clé après délai dépassé', () => p.evaluate(async () => {
  ui.tab = 'cm'; ui.cmA = 'gold'; renderAll(); if (!document.querySelector('#p-cm .rsbar [data-act=rscm]')) throw new Error('bouton commodities absent');
  const last = rsCmLast('gold').v, P = { 'https://www.tradingview.com/symbols/TVC-GOLD/': ('Gold spot price PRICE=' + (last * 1.01).toFixed(2) + ' USD per troy ounce. ').repeat(30),
    'https://www.investing.com/commodities/gold': ('Gold Futures PRICE=' + (last * 1.012).toFixed(2) + ' USD. ').repeat(30) };
  AI.mcp = {}; aiPage = async u => P[u] || 'page not found'; FLUX.on = false;
  AI.sample = { json: async q => { const m = q.match(/PRICE=([\d.]+)/); return { price: m ? +m[1] : null, currency: 'USD', date: '2026-11-12' }; } };
  let calls = []; const _bp = rsMarket, _lbo = rsLbo; rsMarket = () => calls.push('bp'); rsLbo = () => calls.push('lbo');
  document.querySelector('[data-act=recalc]').click();
  if (!/pulse/.test(document.querySelector('#aiBtn .dot').className)) throw new Error('voyant non pulsé pendant la collecte');
  for (let i = 0; i < 50 && RS.busy.cm; i++) await new Promise(r => setTimeout(r, 20));
  rsMarket = _bp; rsLbo = _lbo; if (calls.length) throw new Error('autres volets appelés : ' + calls);
  const g = S.cm.add.gold['2026-11-12']; if (!g || Math.abs(g[0] / last - 1.01) > 0.003 || !S.cm.rsAI.gold.checked) throw new Error('or non recoupé ' + JSON.stringify(g));
  if (!/ok/.test(document.querySelector('#aiBtn .dot').className)) throw new Error('voyant non revenu au vert');
  /* Claude ne répond pas : repli automatique sur le backend, moteur « byok » rapporté par le serveur */
  RS.to = 60; AI.sample = { json: () => new Promise(() => {}) }; FLUX.on = true; RS.key = { has: true, last4: 'abcd', infra: true }; let sent = null;
  liveApi = async (path, o = {}) => { if (path === '/api/v1/ai/ingest' && o.method === 'POST') { sent = o.body; return { engine: 'byok', cached: false, tokens: 700, record: { payload: { instrument: 'gold', rows: [{ date: '2026-11-11', close: +(last * 1.005).toFixed(2) }] } } }; } return {}; };
  await rsCm('recalc'); FLUX.on = false; RS.to = 0;
  if (!sent || sent.module !== 'cm' || sent.force !== true || sent.subject !== 'gold') throw new Error('repli backend ' + JSON.stringify(sent));
  if (S.cm.rsAI.gold.how !== 'byok' || !S.cm.add.gold['2026-11-11']) throw new Error('moteur de repli ' + S.cm.rsAI.gold.how);
}));
await b.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('Test de bout en bout : aucune erreur');
