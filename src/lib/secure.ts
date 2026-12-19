import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { q } from './db';

export const token = () => randomBytes(32).toString('base64url');
export const sha = (s: string | Buffer) => createHash('sha256').update(s).digest('hex');

const kdf = (pw: string, salt: Buffer) => new Promise<Buffer>((ok, no) => scrypt(pw.normalize('NFKC'), salt, 64, { N: 32768, r: 8, p: 1, maxmem: 96 * 1024 * 1024 }, (e, k) => e ? no(e) : ok(k)));
export async function hashPassword(pw: string) { const salt = randomBytes(16); return `s1$${salt.toString('base64')}$${(await kdf(pw, salt)).toString('base64')}`; }
const DUMMY = 's1$AAAAAAAAAAAAAAAAAAAAAA==$' + Buffer.alloc(64).toString('base64');
/** Always does the work, so a missing account takes as long as a wrong password. */
export async function checkPassword(pw: string, stored?: string) { const [, s, h] = (stored ?? DUMMY).split('$'); const ok = timingSafeEqual(await kdf(pw, Buffer.from(s, 'base64')), Buffer.from(h, 'base64')); return ok && !!stored; }

/** True while the key is under its limit. Every call counts. */
export async function allow(name: string, max: number, minutes: number) {
  const k = sha(name);
  await q(`delete from rate_hits where at < now() - interval '1 day'`);
  await q('insert into rate_hits(key) values($1)', [k]);
  const [r] = await q(`select count(*)::int n from rate_hits where key=$1 and at > now() - make_interval(mins => $2::int)`, [k, minutes]);
  return r.n <= max;
}
