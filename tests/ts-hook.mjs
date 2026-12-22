/* Lance les tests TypeScript avec Node seul (sans tsx) : « ./x.js » → « ./x.ts ».  node --import ./tests/ts-hook.mjs --test tests/backend.test.ts */
import { registerHooks } from 'node:module';
registerHooks({ resolve(s, c, n) { try { return n(s, c); } catch (e) { if (/^\.{1,2}\//.test(s) && s.endsWith('.js')) return n(s.slice(0, -3) + '.ts', c); throw e; } } });
