/* GET /api/v1/oil (réécrit vers api/v1/ai/market-parser?op=oil) — v8.41
   Variations hebdomadaires des stocks de brut US : API (mardi soir) et EIA (mercredi), réel, consensus et précédent,
   lues sur le calendrier économique public de TradingView (sources citées : api.org, eia.gov). Cache Vercel 10 minutes. */
import { send, q, type Req, type Res } from './http.js';
const KEEP: Record<string, 'api' | 'eia'> = { 'API Crude Oil Stock Change': 'api', 'EIA Crude Oil Stocks Change': 'eia' };
/* v8.71 : API officielle de l'EIA, utilisée seulement si EIA_API_KEY est définie (clé gratuite : eia.gov/opendata/register.php).
   Sans clé, le niveau est calculé dans l'interface : dernier niveau publié + variations EIA publiées. Mémoire de 3 heures. */
const EIA_MEM = new Map<string, { at: number; rows: Array<{ d: string; v: number }> }>();
export async function eiaSeries(path: string, series: string, freq: 'weekly' | 'daily', n: number, f: typeof fetch = fetch): Promise<Array<{ d: string; v: number }>> {
  const key = process.env.EIA_API_KEY; if (!key) throw new Error('EIA_API_KEY non définie');
  const m = EIA_MEM.get(series); if (m && Date.now() - m.at < 3 * 3600e3) return m.rows;
  try {
    const u = `https://api.eia.gov/v2/${path}/data/?api_key=${encodeURIComponent(key)}&frequency=${freq}&data%5B0%5D=value&facets%5Bseries%5D%5B%5D=${series}&sort%5B0%5D%5Bcolumn%5D=period&sort%5B0%5D%5Bdirection%5D=desc&length=${n}`;
    const r = await f(u, { headers: { 'User-Agent': 'FomoDesk/1.0' }, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('EIA HTTP ' + r.status);
    const j = await r.json() as { response?: { data?: Array<{ period: string; value: string | number | null }> } };
    const rows = (j.response?.data || []).map(x => ({ d: String(x.period), v: x.value === null || x.value === '' ? NaN : Number(x.value) })).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x.d) && isFinite(x.v)).reverse();
    if (!rows.length) throw new Error('EIA : série vide'); EIA_MEM.set(series, { at: Date.now(), rows }); return rows;
  } catch (e) { if (m) return m.rows; throw e; }
}
/** Stocks commerciaux de brut hors réserve stratégique, niveau publié en fin de semaine (millions de barils). */
export async function eiaLevels(f: typeof fetch = fetch): Promise<Array<{ wk: string; lvl: number }>> {
  return (await eiaSeries('petroleum/stoc/wstk', 'WCESTUS1', 'weekly', 60, f)).map(x => ({ wk: x.d, lvl: Math.round(x.v) / 1000 }));
}
export async function oilData(f: typeof fetch = fetch): Promise<Record<string, unknown>> {
  const from = new Date(Date.now() - 56 * 864e5).toISOString(), to = new Date(Date.now() + 10 * 864e5).toISOString();
  const url = `https://economic-calendar.tradingview.com/events?from=${from}&to=${to}&countries=US`;
  const r = await f(url, { headers: { Origin: 'https://www.tradingview.com', 'User-Agent': 'Mozilla/5.0 FOMO.DESK' } });
  if (!r.ok) throw new Error('TradingView HTTP ' + r.status);
  const j = await r.json() as { result?: Array<Record<string, unknown>> };
  const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null);
  const ev = (j.result || []).filter(e => KEEP[String(e.title)]).map(e => ({ k: KEEP[String(e.title)], at: String(e.date), actual: num(e.actual), forecast: num(e.forecast), previous: num(e.previous),
    period: e.period || null, src: e.source_url || null })).sort((a, b) => (a.at < b.at ? -1 : 1));
  let levels: Array<{ wk: string; lvl: number }> = [], levelsErr = ''; if (process.env.EIA_API_KEY) try { levels = await eiaLevels(f); } catch (e) { levelsErr = String((e as Error).message || e); }
  return { at: new Date().toISOString(), levels, levelsErr, levelsSrc: 'https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=WCESTUS1&f=W', src: 'https://www.tradingview.com/economic-calendar/ (American Petroleum Institute, U.S. Energy Information Administration)', events: ev };
}
export async function oilRoute(_req: Req, res: Res): Promise<void> {
  try { const out = await oilData(); res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=600'); send(res, 200, out); }
  catch (e) { send(res, 502, { error: 'calendrier indisponible : ' + (e instanceof Error ? e.message : String(e)) }); }
}

/* GET /api/v1/spot (op=spot) — v8.41 : comptant or et argent, USD/CNH, DXY et S&P 500 (dernier cours, ouverture, clôture précédente)
   lus sur l'interface publique de TradingView ; la clôture précédente = dernier − variation absolue de la séance. Cache 5 minutes. */
const SPOT: Array<[string, string]> = [['gold', 'OANDA:XAUUSD'], ['silver', 'TVC:SILVER'], ['cnh', 'FX_IDC:USDCNH'], ['dxy', 'TVC:DXY'], ['spx', 'SP:SPX'], ['jpy', 'FX_IDC:USDJPY']];
export async function spotRoute(_req: Req, res: Res): Promise<void> {
  try { const r = await fetch('https://scanner.tradingview.com/global/scan', { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 FOMO.DESK' },
      body: JSON.stringify({ symbols: { tickers: SPOT.map(x => x[1]) }, columns: ['close', 'open', 'change_abs', 'update_mode'] }) });
    if (!r.ok) throw new Error('TradingView HTTP ' + r.status);
    const j = await r.json() as { data?: Array<{ s: string; d: unknown[] }> }, n = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null), out: Record<string, unknown> = {};
    for (const [k, t] of SPOT) { const x = (j.data || []).find(y => y.s === t); if (!x) continue; const c = n(x.d[0]), ch = n(x.d[2]);
      out[k] = { t, last: c, open: n(x.d[1]), prev: c !== null && ch !== null ? Math.round((c - ch) * 1e5) / 1e5 : null, mode: x.d[3] }; }
    /* v8.42 : premiers contrats à terme (ligne du jour) et volume échangé du contrat or COMEX */
    const FUT: Array<[string, string]> = [['goldF', 'COMEX:GC1!'], ['silverF', 'COMEX:SI1!'], ['brentS', 'ICEEUR:BRN1!'], ['wtiF', 'NYMEX:CL1!']];
    try { const r2 = await fetch('https://scanner.tradingview.com/futures/scan', { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 FOMO.DESK' },
        body: JSON.stringify({ symbols: { tickers: FUT.map(x => x[1]) }, columns: ['close', 'open', 'change_abs', 'volume', 'average_volume_10d_calc', 'average_volume_30d_calc'] }) });
      if (r2.ok) { const j2 = await r2.json() as { data?: Array<{ s: string; d: unknown[] }> };
        for (const [k, t] of FUT) { const x = (j2.data || []).find(y => y.s === t); if (!x) continue; const c = n(x.d[0]), ch = n(x.d[2]);
          out[k] = { t, last: c, open: n(x.d[1]), prev: c !== null && ch !== null ? Math.round((c - ch) * 1e5) / 1e5 : null, vol: n(x.d[3]), avg10: n(x.d[4]), avg30: n(x.d[5]) }; } } } catch { /* contrats à terme facultatifs */ }
    /* 2e contrat (Brent ICE, WTI NYMEX) : le 1er contrat continu « 1! » est identifié par son prix parmi les 5 prochaines échéances, puis l'échéance suivante est lue directement */
    try { const MC = 'FGHJKMNQUVXZ', now = new Date(), cand: string[] = [];
      for (let k = 0; k < 6; k++) { const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + k, 1)); for (const root of ['ICEEUR:BRN', 'NYMEX:CL']) cand.push(root + MC[d.getUTCMonth()] + d.getUTCFullYear()); }
      const r4 = await fetch('https://scanner.tradingview.com/futures/scan', { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 FOMO.DESK' }, body: JSON.stringify({ symbols: { tickers: cand }, columns: ['close', 'open', 'change_abs', 'description'] }) });
      const j4 = await r4.json() as { data?: Array<{ s: string; d: unknown[] }> }, got = new Map((j4.data || []).map(x => [x.s, x.d]));
      for (const [k, root, front] of [['brentF2', 'ICEEUR:BRN', out.brentS], ['wtiF2', 'NYMEX:CL', out.wtiF]] as Array<[string, string, { last?: number | null } | undefined]>) {
        const fl = front && typeof front.last === 'number' ? front.last : null; if (fl === null) continue;
        const L = cand.filter(t => t.startsWith(root) && got.has(t)); const fi = L.findIndex(t => { const c = n((got.get(t) as unknown[])[0]); return c !== null && Math.abs(c - fl) < 0.02; });
        if (fi >= 0 && front) { const y = got.get(L[fi]) as unknown[], yc = n(y[0]), yh = n(y[2]); if (yc !== null && yh !== null) Object.assign(front, { contract: L[fi], prevC: Math.round((yc - yh) * 1e5) / 1e5 }); }   /* v8.71 : clôture veille de la MÊME échéance (jour de roulement) */
        if (fi < 0 || fi + 1 >= L.length) continue; const t = L[fi + 1], x = got.get(t) as unknown[], c = n(x[0]), ch = n(x[2]);
        out[k] = { t, label: x[3], front: L[fi], last: c, open: n(x[1]), prev: c !== null && ch !== null ? Math.round((c - ch) * 1e5) / 1e5 : null }; } } catch { /* 2e contrat facultatif */ }
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=300');
    send(res, 200, { at: new Date().toISOString(), src: 'https://www.tradingview.com/ (OANDA XAU/USD et TVC SILVER comptant, FX_IDC USD/CNH, TVC DXY, S&P 500, premiers contrats COMEX, ICE et NYMEX)', q: out });
  } catch (e) { send(res, 502, { error: 'cours indisponibles : ' + (e instanceof Error ? e.message : String(e)) }); }
}

/* GET /api/v1/hist?sym=GC%3DF (op=hist) — v8.43 : historique quotidien d'un an (ouverture, clôture, volume) lu sur Yahoo Finance
   (point d'accès public query2). Liste fermée de symboles. Cache Vercel 6 heures. */
const HIST_OK = new Set(['GC=F', 'SI=F', 'BZ=F', 'CL=F', 'DX-Y.NYB', 'CNH=X', '^GSPC', 'CNY=X', 'JPY=X']);
/* v8.51 : séries FRED (comptant Brent daté et WTI Cushing publiés par l'EIA), relues en CSV public */
const FRED_OK = new Set(['DCOILBRENTEU', 'DCOILWTICO']);
async function fredRows(id: string): Promise<Array<{ d: string; o: null; c: number | null; v: null }>> {
  const r = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}`, { headers: { 'User-Agent': 'Mozilla/5.0 FOMO.DESK' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('FRED HTTP ' + r.status);
  const t = await r.text(), from = new Date(Date.now() - 800 * 864e5).toISOString().slice(0, 10);
  return t.split('\n').slice(1).map(l => l.trim().split(',')).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x[0]) && x[0] >= from)
    .map(x => { const v = parseFloat(x[1]); return { d: x[0], o: null, c: isFinite(v) && v > 0 ? v : null, v: null }; });
}
/* v8.71 : Brent, premier et deuxième contrats séance par séance (échéances BZ… de Yahoo Finance). Le contrat M expire à la fin du mois M−2 :
   en décembre le premier contrat est février, le deuxième mars. Le premier est reconnu par son prix dans la série continue, sinon par le calendrier. */
type HR = { d: string; o: number | null; c: number | null; v: number | null };
const MCODE = 'FGHJKMNQUVXZ';
async function yahooRows(sym: string, range: string): Promise<HR[]> {
  const r = await fetch(`https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=1d`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error('Yahoo HTTP ' + r.status);
  const j = await r.json() as { chart?: { result?: Array<{ timestamp?: number[]; indicators?: { quote?: Array<{ open?: (number | null)[]; close?: (number | null)[]; volume?: (number | null)[] }> } }> } }, R = j.chart?.result?.[0], Q = R?.indicators?.quote?.[0] || {};
  return (R?.timestamp || []).map((t, i) => ({ d: new Date(t * 1000).toLocaleDateString('en-CA', { timeZone: 'America/New_York' }), o: Q.open?.[i] ?? null, c: Q.close?.[i] ?? null, v: Q.volume?.[i] ?? null }));
}
const mKey = (y: number, m: number) => y * 12 + m, mSym = (k: number) => `BZ${MCODE[k % 12]}${String(Math.floor(k / 12)).slice(-2)}.NYM`;
export function brentCurve(front: HR[], C: Map<number, HR[]>): Array<Record<string, unknown>> {
  const M = new Map([...C].map(([k, a]) => [k, new Map(a.filter(x => x.c !== null).map(x => [x.d, x]))])), prevC = (k: number, d: string) => { let p: number | null = null; for (const x of C.get(k) || []) { if (x.d >= d) break; if (x.c !== null) p = x.c; } return p; };
  const r5 = (v: number) => Math.round(v * 1e5) / 1e5, out: Array<Record<string, unknown>> = [];
  for (const f of front) { if (f.c === null) continue; const [y, m] = f.d.split('-').map(Number), cal = mKey(y, m - 1) + 2, fc = f.c;
    const hit = [cal, cal + 1].find(k => { const x = M.get(k)?.get(f.d); return x && Math.abs((x.c as number) - fc) < 0.075; }), k1 = hit ?? cal, a = M.get(k1)?.get(f.d), b = M.get(k1 + 1)?.get(f.d);
    if (!b || b.c === null) continue; const m1 = a && a.c !== null ? a.c : fc, p1 = prevC(k1, f.d), p2 = prevC(k1 + 1, f.d);
    out.push({ d: f.d, m1: r5(m1), o1: a?.o ?? f.o, m2: r5(b.c), c1: mSym(k1), c2: mSym(k1 + 1), r1: p1 ? r5(m1 / p1 - 1) : null, r2: p2 ? r5(b.c / p2 - 1) : null }); }
  return out;
}
async function brentCurveRoute(res: Res): Promise<void> {
  try { const now = new Date(), k0 = mKey(now.getUTCFullYear(), now.getUTCMonth()), C = new Map<number, HR[]>();
    const [front] = await Promise.all([yahooRows('BZ=F', '6mo'), ...[1, 2, 3, 4].map(async i => { try { C.set(k0 + i, await yahooRows(mSym(k0 + i), '6mo')); } catch { /* échéance expirée ou absente */ } })]);
    const rows = brentCurve(front, C); if (!rows.length) throw new Error('aucune échéance lisible'); res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=3600');
    send(res, 200, { at: new Date().toISOString(), sym: 'BRENT:CURVE', src: 'https://finance.yahoo.com/quote/BZ%3DF/futures/', rows });
  } catch (e) { send(res, 502, { error: 'échéances Brent indisponibles : ' + (e instanceof Error ? e.message : String(e)) }); }
}
export async function histRoute(req: Req, res: Res): Promise<void> {
  if (String(q(req, 'sym') || '') === 'BRENT:CURVE') return brentCurveRoute(res);
  const sym = String(q(req, 'sym') || ''), range = q(req, 'range') === '2y' ? '2y' : '1y';
  if (sym.startsWith('FRED:') && FRED_OK.has(sym.slice(5))) {
    try { let rows: Array<{ d: string; o: null; c: number | null; v: null }>; try { rows = await fredRows(sym.slice(5)); } catch { rows = (await eiaSeries('petroleum/pri/spt', sym.slice(5) === 'DCOILBRENTEU' ? 'RBRTE' : 'RWTC', 'daily', 560)).map(x => ({ d: x.d, o: null, c: x.v, v: null })); }   /* FRED muet : même série, API de l'EIA */ res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=21600');
      send(res, 200, { at: new Date().toISOString(), sym, src: `https://fred.stlouisfed.org/series/${sym.slice(5)}`, rows }); }
    catch (e) { send(res, 502, { error: 'historique indisponible : ' + (e instanceof Error ? e.message : String(e)) }); }
    return; }
  if (!HIST_OK.has(sym)) { send(res, 400, { error: 'symbole non autorisé' }); return; }
  const url = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=1d`;
  try { const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error('Yahoo HTTP ' + r.status);
    const j = await r.json() as { chart?: { result?: Array<{ meta?: { gmtoffset?: number; exchangeTimezoneName?: string }; timestamp?: number[]; indicators?: { quote?: Array<{ open?: (number | null)[]; close?: (number | null)[]; volume?: (number | null)[] }> } }> } };
    const R = j.chart && j.chart.result && j.chart.result[0]; if (!R || !R.timestamp) throw new Error('réponse vide');
    const off = (R.meta && R.meta.gmtoffset) || 0, tz = R.meta && R.meta.exchangeTimezoneName, Q = (R.indicators && R.indicators.quote && R.indicators.quote[0]) || {};
    /* v8.51.2 : date de séance lue dans le fuseau de la place (heure d'été comprise) ; le décalage fixe d'hiver rangeait les cours d'été la veille */
    const day = (t: number) => { if (tz) { try { return new Date(t * 1000).toLocaleDateString('en-CA', { timeZone: tz }); } catch { /* fuseau inconnu */ } } return new Date((t + off) * 1000).toISOString().slice(0, 10); };
    const rows = R.timestamp.map((t, i) => ({ d: day(t), o: Q.open ? Q.open[i] ?? null : null, c: Q.close ? Q.close[i] ?? null : null, v: Q.volume ? Q.volume[i] ?? null : null }));
    res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=21600');
    send(res, 200, { at: new Date().toISOString(), sym, src: `https://finance.yahoo.com/quote/${encodeURIComponent(sym)}/history/`, rows });
  } catch (e) { send(res, 502, { error: 'historique indisponible : ' + (e instanceof Error ? e.message : String(e)) }); }
}
