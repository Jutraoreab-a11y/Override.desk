/* GET /api/v1/oil (réécrit vers api/v1/ai/market-parser?op=oil) — v8.41
   Variations hebdomadaires des stocks de brut US : API (mardi soir) et EIA (mercredi), réel, consensus et précédent,
   lues sur le calendrier économique public de TradingView (sources citées : api.org, eia.gov). Cache Vercel 10 minutes. */
import { send, q, type Req, type Res } from './http.js';
const KEEP: Record<string, 'api' | 'eia'> = { 'API Crude Oil Stock Change': 'api', 'EIA Crude Oil Stocks Change': 'eia' };
export async function oilData(f: typeof fetch = fetch): Promise<Record<string, unknown>> {
  const from = new Date(Date.now() - 56 * 864e5).toISOString(), to = new Date(Date.now() + 10 * 864e5).toISOString();
  const url = `https://economic-calendar.tradingview.com/events?from=${from}&to=${to}&countries=US`;
  const r = await f(url, { headers: { Origin: 'https://www.tradingview.com', 'User-Agent': 'Mozilla/5.0 FOMO.DESK' } });
  if (!r.ok) throw new Error('TradingView HTTP ' + r.status);
  const j = await r.json() as { result?: Array<Record<string, unknown>> };
  const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null);
  const ev = (j.result || []).filter(e => KEEP[String(e.title)]).map(e => ({ k: KEEP[String(e.title)], at: String(e.date), actual: num(e.actual), forecast: num(e.forecast), previous: num(e.previous),
    period: e.period || null, src: e.source_url || null })).sort((a, b) => (a.at < b.at ? -1 : 1));
  return { at: new Date().toISOString(), src: 'https://www.tradingview.com/economic-calendar/ (American Petroleum Institute, U.S. Energy Information Administration)', events: ev };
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
export async function histRoute(req: Req, res: Res): Promise<void> {
  const sym = String(q(req, 'sym') || ''), range = q(req, 'range') === '2y' ? '2y' : '1y';
  if (sym.startsWith('FRED:') && FRED_OK.has(sym.slice(5))) {
    try { const rows = await fredRows(sym.slice(5)); res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=21600');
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
