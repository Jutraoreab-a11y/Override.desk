/* Copieur de trades multi-comptes + contrôle du risque consolidé — v8.46
   La copie elle-même se fait sur la machine des terminaux MT5 (EA Maître → fichier commun MetaTrader → EA Esclaves) :
   aucun aller-retour réseau par ordre. FOMO.DESK porte la configuration, la limite de perte, la pause et le journal.
   - GET  /api/v1/trading/copy-config?login=…   (op=cpc, Bearer fdk_) : réglages du compte pour l'EA, limite de perte évaluée à chaque appel ;
   - POST /api/v1/trading/copy-log              (op=cpl, Bearer fdk_) : journal des ordres copiés envoyé par les EA ;
   - GET/PATCH /api/v1/copier                   (op=cpm, session)     : comptes et réglages, exposition consolidée, journal, pause globale.
   Stockage : fomodesk_broker_connections (broker 'mt5c' par compte, 'mt5g' pour les réglages globaux, JSON chiffré),
   fomodesk_trading_accounts / fomodesk_active_trades / fomodesk_trade_history (données synchronisées), fomodesk_audit_events (journal, module 'copier'). */
import { send, body, q, HttpError, type Req, type Res } from './http.js';
import { db, check, requireUser } from './supabase.js';
import { encrypt, decrypt } from './crypto.js';
import { userFromFdk } from './mt-collector.js';

export type Cfg = { label: string; login: string; server: string; password?: string; active: boolean; account_id: string;
  role?: 'master' | 'slave' | 'monitor'; copy_active?: boolean; risk_percent?: number; lot_mode?: 'risk_percent' | 'equity_ratio' | 'fixed'; fixed_lot?: number; equity_ratio?: number;
  copy_sl_tp?: boolean; symbol_map?: string; symbol_suffix?: string; max_slippage_points?: number; daily_max_loss_percent?: number; paused_risk?: boolean; paused_risk_at?: string | null };
type Row = { id: string; label: string; credentials_enc: string | null };
type G = { paused: boolean; daily_max_loss_percent: number };
const DEF = { role: 'monitor', copy_active: true, risk_percent: 1, lot_mode: 'risk_percent', fixed_lot: 0.01, equity_ratio: 1, copy_sl_tp: true, symbol_map: '', symbol_suffix: '', max_slippage_points: 30, daily_max_loss_percent: 0, paused_risk: false } as const;
const rd = (r: Row): Cfg | null => { try { return r.credentials_enc ? { ...DEF, ...JSON.parse(decrypt(r.credentials_enc)) } as Cfg : null; } catch { return null; } };
/* v8.47 : un compte MT5 ajouté par un autre formulaire (ancien bloc « Lier mon compte », EA OverrideSync) reçoit sa fiche copieur automatiquement */
async function adopt(uid: string) {
  const acc = check(await db().from('fomodesk_trading_accounts').select('id,login,server').eq('user_id', uid).eq('platform', 'MT5')) as Array<{ id: string; login: string; server: string | null }>;
  if (!acc.length) return;
  const R = check(await db().from('fomodesk_broker_connections').select('id,credentials_enc').eq('user_id', uid).eq('broker', 'mt5c')) as Row[];
  const known = new Set(R.map(r => rd(r)).filter(Boolean).map(c => (c as Cfg).account_id));
  for (const a of acc) if (!known.has(a.id)) check(await db().from('fomodesk_broker_connections').insert({ user_id: uid, broker: 'mt5c', label: a.login, status: 'simulation',
    credentials_enc: encrypt(JSON.stringify({ label: a.login, login: a.login, server: a.server || '', password: '', active: true, account_id: a.id })) }));
}
async function all(uid: string) {
  await adopt(uid);
  const R = check(await db().from('fomodesk_broker_connections').select('id,label,credentials_enc,broker').eq('user_id', uid).in('broker', ['mt5c', 'mt5g'])) as Array<Row & { broker: string }>;
  const gRow = R.find(r => r.broker === 'mt5g'); let g: G = { paused: false, daily_max_loss_percent: 0 };
  if (gRow) try { g = { ...g, ...JSON.parse(decrypt(gRow.credentials_enc || '')) }; } catch { /* réglages par défaut */ }
  return { rows: R.filter(r => r.broker === 'mt5c').map(r => ({ r, c: rd(r) })).filter(x => x.c) as Array<{ r: Row; c: Cfg }>, g, gRow };
}
const save = async (id: string, c: Cfg) => { check(await db().from('fomodesk_broker_connections').update({ label: c.label, credentials_enc: encrypt(JSON.stringify(c)) }).eq('id', id)); };
async function saveG(uid: string, g: G, gRow?: Row) {
  const enc = encrypt(JSON.stringify(g));
  if (gRow) check(await db().from('fomodesk_broker_connections').update({ credentials_enc: enc }).eq('id', gRow.id));
  else check(await db().from('fomodesk_broker_connections').insert({ user_id: uid, broker: 'mt5g', label: 'Réglages copieur', credentials_enc: enc, status: 'simulation' }));
}

/* ---- résultat du jour (réalisé + latent) et limite de perte ---- */
type Acc = { id: string; login: string; balance: number | null; equity: number | null; currency: string | null; last_sync_at: string | null; status: string | null };
async function dayPnl(uid: string, accs: Acc[]) {
  const d0 = new Date(); d0.setUTCHours(0, 0, 0, 0);
  const H = check(await db().from('fomodesk_trade_history').select('account_id,profit,swap,commission').eq('user_id', uid).gte('closed_at', d0.toISOString())) as Array<{ account_id: string; profit: number; swap: number; commission: number }>;
  const out: Record<string, { realized: number; floating: number; pnl: number; pct: number | null; start: number | null }> = {};
  for (const a of accs) { const realized = H.filter(h => h.account_id === a.id).reduce((s, h) => s + (+h.profit || 0) + (+h.swap || 0) + (+h.commission || 0), 0);
    const floating = a.equity != null && a.balance != null ? +a.equity - +a.balance : 0, start = a.balance != null ? +a.balance - realized : null, pnl = realized + floating;
    out[a.id] = { realized, floating, pnl, start, pct: start && start > 0 ? pnl / start * 100 : null }; }
  return out;
}
/** Applique la limite de perte journalière : un compte qui l'atteint passe en pause (paused_risk) jusqu'à réactivation manuelle. */
async function enforce(uid: string) {
  const { rows, g } = await all(uid), accs = check(await db().from('fomodesk_trading_accounts').select('id,login,balance,equity,currency,last_sync_at,status').eq('user_id', uid).eq('platform', 'MT5')) as Acc[];
  const P = await dayPnl(uid, accs);
  for (const x of rows) { const lim = +(x.c.daily_max_loss_percent || 0) || +(g.daily_max_loss_percent || 0), p = P[x.c.account_id];
    if (lim > 0 && p && p.pct !== null && p.pct <= -lim && !x.c.paused_risk) { x.c.paused_risk = true; x.c.paused_risk_at = new Date().toISOString(); await save(x.r.id, x.c);
      check(await db().from('fomodesk_audit_events').insert({ workspace_id: null, user_id: uid, module: 'copier', path: 'risk/' + x.c.login, mode: 'risk', new_value: { event: 'PAUSED_RISK_LIMIT', login: x.c.login, pct: +p.pct.toFixed(2), limit: lim } })); } }
  return { rows, g, accs, P };
}

/* ---- EA : réglages du compte ---- */
export async function copyConfigRoute(req: Req, res: Res): Promise<void> {
  const uid = await userFromFdk(req), login = String(q(req, 'login') || '');
  const { rows, g, P } = await enforce(uid), me = rows.find(x => x.c.login === login), master = rows.find(x => x.c.role === 'master');
  if (!me) throw new HttpError(404, 'Compte ' + login + ' absent de FOMO.DESK : ajoutez-le dans Suivi & placements');
  const c = me.c, p = P[c.account_id], blocked = g.paused || !c.copy_active || !!c.paused_risk || !c.active;
  res.setHeader('Cache-Control', 'no-store');
  send(res, 200, { login: c.login, role: c.role, master_login: master ? master.c.login : null, copy_open: !blocked, reason: g.paused ? 'pause globale' : c.paused_risk ? 'limite de perte journalière atteinte' : !c.copy_active || !c.active ? 'compte en pause' : '',
    risk_percent: c.risk_percent, lot_mode: c.lot_mode, fixed_lot: c.fixed_lot, equity_ratio: c.equity_ratio, copy_sl_tp: c.copy_sl_tp ? 1 : 0, symbol_map: c.symbol_map || '', symbol_suffix: c.symbol_suffix || '',
    max_slippage_points: c.max_slippage_points, day_pnl_pct: p && p.pct !== null ? +p.pct.toFixed(2) : null, poll_s: 30 });
}
/* ---- EA : journal des copies ---- */
export async function copyLogRoute(req: Req, res: Res): Promise<void> {
  if (req.method !== 'POST') throw new HttpError(405, 'POST attendu');
  const uid = await userFromFdk(req), b = body<{ events?: Array<Record<string, unknown>> } & Record<string, unknown>>(req);
  const E = (Array.isArray(b.events) ? b.events : [b]).slice(0, 50).map(e => ({ workspace_id: null, user_id: uid, module: 'copier', path: 'copy/' + String(e.slave_login || e.login || ''), mode: 'copy',
    new_value: Object.fromEntries(Object.entries(e).filter(([k]) => ['action', 'master_ticket', 'master_login', 'slave_login', 'symbol', 'slave_symbol', 'side', 'master_lot', 'lot', 'sl', 'tp', 'price', 'status', 'error', 'slave_ticket', 'latency_ms'].includes(k)).map(([k, v]) => [k, typeof v === 'string' ? v.slice(0, 160) : v])) }));
  if (E.length) check(await db().from('fomodesk_audit_events').insert(E));
  send(res, 200, { ok: true, n: E.length });
}

/* ---- exposition consolidée ---- */
export function normSym(s: string): string {
  const u = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (/^(XAUUSD|GOLD|XAU)/.test(u)) return 'XAUUSD'; if (/^(XAGUSD|SILVER|XAG)/.test(u)) return 'XAGUSD';
  if (/^(UKOIL|BRENT|BRN|XBRUSD|UKO)/.test(u)) return 'BRENT'; if (/^(USOIL|WTI|XTIUSD|CL(?!P)|USO)/.test(u)) return 'WTI';
  if (/^(US30|DJ30|DOW|WS30)/.test(u)) return 'US30'; if (/^(NAS100|USTEC|NDX|US100)/.test(u)) return 'NAS100'; if (/^(SPX500|US500|SP500)/.test(u)) return 'US500';
  if (/^(GER40|DE40|DAX|GER30)/.test(u)) return 'GER40';
  const m = u.match(/^([A-Z]{6})/); return m ? m[1] : u;
}
async function exposure(uid: string, accs: Acc[]) {
  const T = check(await db().from('fomodesk_active_trades').select('account_id,symbol,side,volume,open_price,current_price,stop_loss,profit,swap').eq('user_id', uid)) as Trade[];
  return exposureOf(T, accs.reduce((s, a) => s + (+(a.equity || 0)), 0));
}
export type Trade = Record<string, number | string | null>;
export function exposureOf(T: Trade[], eq: number) {
  const by: Record<string, { sym: string; long: number; short: number; net: number; pnl: number; risk: number; riskUnknown: number; n: number; accounts: Set<string> }> = {};
  for (const t of T) { const k = normSym(String(t.symbol)), e = by[k] = by[k] || { sym: k, long: 0, short: 0, net: 0, pnl: 0, risk: 0, riskUnknown: 0, n: 0, accounts: new Set() };
    const v = +(t.volume || 0); if (t.side === 'buy') e.long += v; else e.short += v; e.net += t.side === 'buy' ? v : -v; e.pnl += (+(t.profit || 0)) + (+(t.swap || 0)); e.n++; e.accounts.add(String(t.account_id));
    /* risque jusqu'au stop : P&L latent rapporté à la distance parcourue, prolongé jusqu'au SL (approximation linéaire, sans taille de contrat) */
    const op = +(t.open_price || 0), cp = +(t.current_price || 0), sl = +(t.stop_loss || 0), pr = +(t.profit || 0);
    if (sl > 0 && op > 0 && cp > 0 && Math.abs(cp - op) > 1e-9) { const perUnit = pr / (t.side === 'buy' ? cp - op : op - cp); e.risk += Math.max(0, Math.abs(perUnit) * (t.side === 'buy' ? op - sl : sl - op)); }   /* stop déjà en gain : plus de risque */ else e.riskUnknown++; }
  return { equity: eq, rows: Object.values(by).map(e => ({ sym: e.sym, long: +e.long.toFixed(2), short: +e.short.toFixed(2), net: +e.net.toFixed(2), pnl: +e.pnl.toFixed(2), risk: +e.risk.toFixed(2), risk_pct: eq > 0 ? +(e.risk / eq * 100).toFixed(2) : null, risk_unknown: e.riskUnknown, n: e.n, accounts: e.accounts.size })).sort((a, b) => Math.abs(b.pnl) - Math.abs(a.pnl)) };
}

/* ---- interface ---- */
export async function copierRoute(req: Req, res: Res): Promise<void> {
  /* session de l'utilisateur, ou sa clé FOMO.DESK (Bearer fdk_…) pour régler le copieur depuis Claude */
  const auth = String(req.headers['authorization'] || ''), uid = auth.startsWith('Bearer fdk_') ? await userFromFdk(req) : await requireUser(req);
  if (req.method === 'GET') {
    const { rows, g, accs, P } = await enforce(uid), X = await exposure(uid, accs);
    const J = check(await db().from('fomodesk_audit_events').select('at,path,mode,new_value').eq('user_id', uid).eq('module', 'copier').order('at', { ascending: false }).limit(60));
    send(res, 200, { global: g, exposure: X, journal: J, accounts: rows.map(({ r, c }) => { const a = accs.find(x => x.id === c.account_id), p = P[c.account_id];
      return { id: r.id, label: c.label, login: c.login, server: c.server, active: c.active, has_password: !!c.password, role: c.role, copy_active: c.copy_active, risk_percent: c.risk_percent, lot_mode: c.lot_mode, fixed_lot: c.fixed_lot,
        equity_ratio: c.equity_ratio, copy_sl_tp: c.copy_sl_tp, symbol_map: c.symbol_map, symbol_suffix: c.symbol_suffix, max_slippage_points: c.max_slippage_points, daily_max_loss_percent: c.daily_max_loss_percent,
        paused_risk: c.paused_risk, paused_risk_at: c.paused_risk_at, balance: a ? a.balance : null, equity: a ? a.equity : null, currency: a ? a.currency : null, last_sync_at: a ? a.last_sync_at : null,
        day: p ? { pnl: +p.pnl.toFixed(2), pct: p.pct !== null ? +p.pct.toFixed(2) : null } : null }; }) });
    return;
  }
  if (req.method === 'PATCH') {
    const b = body<Record<string, unknown>>(req), { rows, g, gRow } = await all(uid);
    if (b.global) { const n = b.global as Partial<G>; if (typeof n.paused === 'boolean') g.paused = n.paused; if (n.daily_max_loss_percent !== undefined) g.daily_max_loss_percent = Math.max(0, Math.min(50, +n.daily_max_loss_percent || 0)); await saveG(uid, g, gRow);
      check(await db().from('fomodesk_audit_events').insert({ workspace_id: null, user_id: uid, module: 'copier', path: 'global', mode: 'control', new_value: { event: g.paused ? 'PAUSE_ALL' : 'RESUME_ALL', daily_max_loss_percent: g.daily_max_loss_percent } }));
      send(res, 200, { ok: true, global: g }); return; }
    let x = rows.find(y => y.r.id === b.id || (b.login && y.c.login === String(b.login)));
    /* compte désigné par son numéro et pas encore connu : créé (rôle et réglages ensuite) */
    if (!x && b.login && /^\d{3,15}$/.test(String(b.login))) {
      const acc = check(await db().from('fomodesk_trading_accounts').upsert({ user_id: uid, platform: 'MT5', login: String(b.login), server: b.server ? String(b.server) : null, account_type: 'Démo', currency: 'USD' }, { onConflict: 'user_id,platform,login,server' }).select('id').single()) as { id: string };
      await adopt(uid); x = (await all(uid)).rows.find(y => y.c.account_id === acc.id); }
    const ids = Array.isArray(b.ids) ? b.ids.map(String).slice(0, 100) : [], group = rows.filter(y => ids.includes(y.r.id));
    if (ids.length ? group.length !== new Set(ids).size : !x) throw new HttpError(404, 'Compte introuvable');
    /* v8.71 : réglage en groupe — ids: [...] applique le même réglage à plusieurs comptes (un seul Maître possible) */
    const T = group.length ? group : [x as { r: Row; c: Cfg }]; if (b.role === 'master' && T.length > 1) throw new HttpError(400, 'Un seul compte peut être Maître');
    const num = (v: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, +(v as number) || 0));
    for (const t of T) { const c = t.c;
    if (b.role !== undefined) { if (!['master', 'slave', 'monitor'].includes(String(b.role))) throw new HttpError(400, 'Rôle : master, slave ou monitor');
      if (b.role === 'master') for (const y of rows) if (y.r.id !== t.r.id && y.c.role === 'master') { y.c.role = 'monitor'; await save(y.r.id, y.c); }
      c.role = b.role as Cfg['role']; }
    if (typeof b.copy_active === 'boolean') c.copy_active = b.copy_active;
    if (b.risk_percent !== undefined) c.risk_percent = num(b.risk_percent, 0.01, 10);
    if (b.lot_mode !== undefined) { if (!['risk_percent', 'equity_ratio', 'fixed'].includes(String(b.lot_mode))) throw new HttpError(400, 'Mode de lot inconnu'); c.lot_mode = b.lot_mode as Cfg['lot_mode']; }
    if (b.fixed_lot !== undefined) c.fixed_lot = num(b.fixed_lot, 0.01, 100);
    if (b.equity_ratio !== undefined) c.equity_ratio = num(b.equity_ratio, 0.01, 20);
    if (typeof b.copy_sl_tp === 'boolean') c.copy_sl_tp = b.copy_sl_tp;
    if (b.symbol_map !== undefined) c.symbol_map = String(b.symbol_map).replace(/[^A-Za-z0-9.=;,_#+-]/g, '').slice(0, 400);
    if (b.symbol_suffix !== undefined) c.symbol_suffix = String(b.symbol_suffix).replace(/[^A-Za-z0-9._#+-]/g, '').slice(0, 12);
    if (b.max_slippage_points !== undefined) c.max_slippage_points = Math.round(num(b.max_slippage_points, 0, 10000));
    if (b.daily_max_loss_percent !== undefined) c.daily_max_loss_percent = num(b.daily_max_loss_percent, 0, 50);
    if (b.reactivate === true) { c.paused_risk = false; c.paused_risk_at = null;
      check(await db().from('fomodesk_audit_events').insert({ workspace_id: null, user_id: uid, module: 'copier', path: 'risk/' + c.login, mode: 'control', new_value: { event: 'REACTIVATED', login: c.login } })); }
    await save(t.r.id, c); }
    send(res, 200, { ok: true, n: T.length }); return;
  }
  throw new HttpError(405, 'Méthode non prise en charge');
}

export const adoptAccounts = adopt;
