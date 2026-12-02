/* Collecteur MetaTrader 5 multi-comptes — v8.45
   Un seul script Python (bibliothèque officielle MetaTrader5, sur un PC ou un VPS Windows) synchronise tous les comptes :
   - GET  /api/v1/trading/mt-accounts   (op=mtc, clé de connecteur « Bearer fdk_… ») : comptes actifs à synchroniser, mot de passe investisseur déchiffré ;
   - GET/POST/PATCH/DELETE /api/v1/mt5   (op=mtm, session de l'utilisateur) : gestion des comptes dans FOMO.DESK (le mot de passe n'est jamais renvoyé au navigateur).
   Stockage : fomodesk_broker_connections (broker = 'mt5c', identifiants chiffrés AES-256-GCM avec ENCRYPTION_KEY) + fomodesk_trading_accounts (données synchronisées).
   Le mot de passe investisseur ne permet que la lecture : aucun ordre ne peut être passé avec. */
import { send, body, header, q, HttpError, type Req, type Res } from './http.js';
import { db, check, requireUser } from './supabase.js';
import { encrypt, decrypt, sha256, sameHash } from './crypto.js';
import { createHmac } from 'node:crypto';

type Cred = { label: string; login: string; server: string; password: string; active: boolean; account_id: string };
type Row = { id: string; user_id: string; label: string; credentials_enc: string | null; status: string; last_sync_at: string | null; last_error: string | null };

/* v8.49 : clé propre à un compte hébergé (fda_<id>_<signature>), générée par le serveur pour l'EA lancé par le provisionneur */
const hk = (id: string) => createHmac('sha256', Buffer.from(process.env.ENCRYPTION_KEY || '', 'base64')).update('ea:' + id).digest('hex').slice(0, 32);
export const eaKey = (rowId: string): string => 'fda_' + rowId.replace(/-/g, '') + '_' + hk(rowId);
/** Utilisateur d'une clé de connecteur fdk_ (Paramètres › Connecteur Claude) ou d'une clé de compte hébergé fda_. */
export async function userFromFdk(req: Req): Promise<string> {
  const a = header(req, 'authorization'), k = a.startsWith('Bearer ') ? a.slice(7).trim() : String(q(req, 'key') || '');
  const m = /^fda_([0-9a-f]{32})_([0-9a-f]{32})$/.exec(k);
  if (m) { const h = m[1], id = `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
    if (!sameHash(hk(id), m[2])) throw new HttpError(401, 'Clé de compte hébergé invalide');
    const r = check(await db().from('fomodesk_broker_connections').select('user_id').eq('id', id).eq('broker', 'mt5c').limit(1)) as Array<{ user_id: string }>;
    if (!r.length) throw new HttpError(401, 'Compte hébergé supprimé de FOMO.DESK');
    return r[0].user_id; }
  if (!/^fdk_[A-Za-z0-9_-]{20,64}$/.test(k)) throw new HttpError(401, 'Clé FOMO.DESK manquante ou invalide (Authorization: Bearer fdk_…)');
  const r = check(await db().from('fomodesk_keys').select('id,user_id').eq('key_hash', sha256(k)).is('revoked_at', null).limit(1)) as Array<{ id: string; user_id: string }>;
  if (!r.length) throw new HttpError(401, 'Clé FOMO.DESK révoquée ou inconnue : créez-en une dans Paramètres');
  await db().from('fomodesk_keys').update({ last_used_at: new Date().toISOString() }).eq('id', r[0].id);
  return r[0].user_id;
}
const cred = (r: Row): Cred | null => { try { return r.credentials_enc ? JSON.parse(decrypt(r.credentials_enc)) as Cred : null; } catch { return null; } };
async function rows(uid: string): Promise<Row[]> {
  return check(await db().from('fomodesk_broker_connections').select('id,user_id,label,credentials_enc,status,last_sync_at,last_error').eq('user_id', uid).eq('broker', 'mt5c')) as Row[];
}

/* ---- collecteur : liste des comptes actifs ---- */
export async function mtCollectorRoute(req: Req, res: Res): Promise<void> {
  if (req.method !== 'GET') throw new HttpError(405, 'GET attendu');
  const uid = await userFromFdk(req), L = await rows(uid), out: Array<Record<string, unknown>> = [];
  for (const r of L) { const c = cred(r); if (c && c.active && c.password) out.push({ id: r.id, label: c.label, login: c.login, server: c.server, password: c.password }); }
  res.setHeader('Cache-Control', 'no-store'); send(res, 200, { accounts: out, interval_s: 60 });
}

/* ---- gestion dans FOMO.DESK ---- */
export async function mtManageRoute(req: Req, res: Res): Promise<void> {
  const uid = await requireUser(req), s = db();
  if (req.method === 'GET') {
    try { const { adoptAccounts } = await import('./copier.js'); await adoptAccounts(uid); } catch { /* facultatif */ }
    const L = await rows(uid), hs = (r: Row) => r.last_error && r.last_error.startsWith('[hébergé]') ? { host: r.last_error.slice(10), host_at: r.last_sync_at } : { host: null, host_at: null }, acc = check(await s.from('fomodesk_trading_accounts').select('id,login,server,balance,equity,currency,status,last_sync_at,last_error').eq('user_id', uid).eq('platform', 'MT5')) as Array<Record<string, unknown>>;
    send(res, 200, { accounts: L.map(r => { const c = cred(r), a = c ? acc.find(x => x.id === c.account_id) : null;
      return { id: r.id, label: c ? c.label : r.label, login: c ? c.login : null, server: c ? c.server : null, active: !!(c && c.active), readable: !!c,
        balance: a ? a.balance : null, equity: a ? a.equity : null, currency: a ? a.currency : null, status: a ? a.status : null, last_sync_at: a ? a.last_sync_at : null, last_error: a ? a.last_error : null, ...hs(r) }; }) });
    return;
  }
  if (req.method === 'POST') {
    const b = body<{ label?: string; login?: string; server?: string; password?: string; role?: string }>(req);
    const login = String(b.login || '').trim(), server = String(b.server || '').trim(), password = String(b.password || ''), label = String(b.label || '').trim().slice(0, 60) || login;
    if (!/^\d{3,15}$/.test(login)) throw new HttpError(400, 'Numéro de compte MT5 invalide (chiffres uniquement)');
    if (!server || server.length > 80) throw new HttpError(400, 'Serveur du courtier requis (ex. ICMarketsSC-Live07)');
    if (password.length > 64) throw new HttpError(400, 'Mot de passe trop long');
    const role = ['master', 'slave', 'monitor'].includes(String(b.role)) ? String(b.role) : undefined;   /* facultatif : sans mot de passe, le compte est suivi par les EA du copieur (pas par le collecteur Python) */
    const acc = check(await s.from('fomodesk_trading_accounts').upsert({ user_id: uid, platform: 'MT5', login, server, account_type: 'Réel', currency: 'EUR' }, { onConflict: 'user_id,platform,login,server' }).select('id').single()) as { id: string };
    const ex = (await rows(uid)).find(r => { const c = cred(r); return c && c.login === login && c.server === server; }), prev = ex ? cred(ex) : null;
    const enc = encrypt(JSON.stringify({ ...(prev || {}), label, login, server, password: password || (prev ? prev.password : ''), active: true, account_id: acc.id, ...(role ? { role } : {}) } as Cred));
    if (ex) check(await s.from('fomodesk_broker_connections').update({ label, credentials_enc: enc }).eq('id', ex.id));
    else check(await s.from('fomodesk_broker_connections').insert({ user_id: uid, broker: 'mt5c', label, credentials_enc: enc, status: 'simulation' }));
    send(res, 200, { ok: true }); return;
  }
  if (req.method === 'PATCH') {
    const b = body<{ id?: string; active?: boolean; label?: string }>(req), r = (await rows(uid)).find(x => x.id === b.id), c = r && cred(r);
    if (!r || !c) throw new HttpError(404, 'Compte introuvable');
    if (typeof b.active === 'boolean') c.active = b.active; if (b.label) c.label = String(b.label).slice(0, 60);
    check(await s.from('fomodesk_broker_connections').update({ label: c.label, credentials_enc: encrypt(JSON.stringify(c)) }).eq('id', r.id));
    send(res, 200, { ok: true }); return;
  }
  if (req.method === 'DELETE') {
    const id = String(q(req, 'id') || ''), r = (await rows(uid)).find(x => x.id === id), c = r && cred(r);
    if (!r) throw new HttpError(404, 'Compte introuvable');
    check(await s.from('fomodesk_broker_connections').delete().eq('id', r.id));
    if (c && c.account_id) check(await s.from('fomodesk_trading_accounts').delete().eq('id', c.account_id).eq('user_id', uid));
    send(res, 200, { ok: true }); return;
  }
  throw new HttpError(405, 'Méthode non prise en charge');
}

/* ---- v8.49 : provisionneur (serveur qui héberge les terminaux MT5 de tous les comptes) ----
   GET  /api/v1/trading/provision  (Bearer PROVISIONER_TOKEN) : comptes à faire tourner, tous utilisateurs ;
   POST /api/v1/trading/provision  { reports: [{ id, state, msg }] } : état de chaque terminal, affiché dans FOMO.DESK. */
function provAuth(req: Req) {
  const t = process.env.PROVISIONER_TOKEN || '', a = header(req, 'authorization'), k = a.startsWith('Bearer ') ? a.slice(7).trim() : '';
  if (t.length < 24) throw new HttpError(503, 'PROVISIONER_TOKEN non configuré sur le serveur');
  if (!sameHash(sha256(k), sha256(t))) throw new HttpError(401, 'Jeton du provisionneur invalide');
}
export async function provisionRoute(req: Req, res: Res): Promise<void> {
  provAuth(req); const s = db(); res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const R = check(await s.from('fomodesk_broker_connections').select('id,user_id,label,credentials_enc,status,last_sync_at,last_error').eq('broker', 'mt5c')) as Row[], out: Array<Record<string, unknown>> = [];
    for (const r of R) { let c: (Cred & { role?: string; hosted?: boolean }) | null = null; try { c = r.credentials_enc ? JSON.parse(decrypt(r.credentials_enc)) : null; } catch { c = null; }
      if (!c || !c.active || !c.password || c.hosted === false) continue;
      out.push({ id: r.id, label: c.label, login: c.login, server: c.server, password: c.password, role: c.role || 'monitor', channel: 'fd' + sha256(r.user_id).slice(0, 12), ea_key: eaKey(r.id) }); }
    send(res, 200, { accounts: out, poll_s: 15 }); return;
  }
  if (req.method === 'POST') {
    const b = body<{ reports?: Array<{ id?: string; state?: string; msg?: string }> }>(req), now = new Date().toISOString();
    for (const x of (b.reports || []).slice(0, 500)) { if (!x.id || !/^[0-9a-f-]{36}$/.test(x.id)) continue;
      await s.from('fomodesk_broker_connections').update({ last_error: ('[hébergé] ' + String(x.state || '') + (x.msg ? ' · ' + String(x.msg) : '')).slice(0, 300), last_sync_at: now }).eq('id', x.id).eq('broker', 'mt5c'); }
    send(res, 200, { ok: true }); return;
  }
  throw new HttpError(405, 'Méthode non prise en charge');
}
