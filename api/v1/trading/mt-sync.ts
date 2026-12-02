/* POST /api/v1/trading/mt-sync : réception des données envoyées par l'EA MetaTrader (MT4/MT5).
   Authentification par compte : en-tête X-Override-Key (clé générée dans FOMO.DESK, stockée hachée). */
import { handler, header, body, send, HttpError, type Req, type Res } from '../../../lib/http.js';
import { db, check } from '../../../lib/supabase.js';
import { sha256, sameHash } from '../../../lib/crypto.js';
import { ingestMt } from '../../../lib/sync.js';
import { userFromFdk } from '../../../lib/mt-collector.js';
import type { MtSyncPayload } from '../../../types/models.js';

export function validate(p: MtSyncPayload): string | null {
  if (!p?.account || p.account.login == null || !p.account.currency) return 'account.login et account.currency requis';
  if (!Number.isFinite(p.account.balance) || !Number.isFinite(p.account.equity)) return 'account.balance et account.equity numériques requis';
  if (!Array.isArray(p.positions)) return 'positions doit être un tableau';
  for (const x of p.positions) if (!x.symbol || !['buy', 'sell'].includes(x.side) || !Number.isFinite(x.volume)) return 'position invalide (symbol, side buy/sell, volume)';
  for (const x of p.history ?? []) if (!x.symbol || !['buy', 'sell'].includes(x.side) || !Number.isFinite(x.profit) || !x.closed_at) return 'historique invalide (symbol, side, profit, closed_at)';
  return null;
}
export default handler(async (req: Req, res: Res) => {
  if (req.method !== 'POST') throw new HttpError(405, 'POST attendu');
  const key = header(req, 'x-override-key'), auth = header(req, 'authorization');
  const p = body<MtSyncPayload>(req), err = validate(p);
  if (err) throw new HttpError(400, err);
  /* v8.45 : collecteur Python multi-comptes, authentifié par la clé FOMO.DESK (Bearer fdk_…) */
  if (!key && (auth.startsWith('Bearer fdk_') || auth.startsWith('Bearer fda_'))) {
    const uid = await userFromFdk(req);
    let acc = (check(await db().from('fomodesk_trading_accounts').select('id,user_id').eq('user_id', uid).eq('login', String(p.account.login)).eq('platform', p.account.platform)) as Array<{ id: string; user_id: string }>)[0];
    /* v8.48 : un compte qui envoie ses données avec votre clé est créé automatiquement (rôle « Suivi seul » dans le copieur) */
    if (!acc) acc = check(await db().from('fomodesk_trading_accounts').insert({ user_id: uid, platform: p.account.platform, login: String(p.account.login), server: p.account.server ?? null, broker: p.account.broker ?? null,
      account_type: /demo|démo|trial/i.test(String(p.account.server || '')) ? 'Démo' : 'Réel', currency: p.account.currency || 'EUR' }).select('id,user_id').single()) as { id: string; user_id: string };
    const r = await ingestMt(acc.id, acc.user_id, p); send(res, 200, { ok: true, account_id: acc.id, ...r }); return;
  }
  if (!key) throw new HttpError(401, 'En-tête X-Override-Key manquant');
  const rows = check(await db().from('fomodesk_trading_accounts').select('id,user_id,webhook_key_hash').eq('login', String(p.account.login)).eq('platform', p.account.platform));
  const acc = (rows as Array<{ id: string; user_id: string; webhook_key_hash: string | null }>).find(r => r.webhook_key_hash && sameHash(r.webhook_key_hash, sha256(key)));
  if (!acc) throw new HttpError(403, 'Clé inconnue pour ce compte');
  const r = await ingestMt(acc.id, acc.user_id, p);
  send(res, 200, { ok: true, account_id: acc.id, ...r });
});
