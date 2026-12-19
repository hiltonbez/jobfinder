import 'server-only';
import { q, one } from './db';
import { allow, checkPassword, hashPassword, sha, token } from './secure';

export type Res<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const no = (error: string) => ({ ok: false as const, error });
export const cleanEmail = (e: string) => e.trim().toLowerCase();
const DAYS = 30;
const TOO_MANY = 'Too many tries. Wait 15 minutes, then try again.';
export const passwordProblem = (p: string) => p.length < 10 ? 'Use at least 10 characters for your password.' : p.length > 200 ? 'That password is too long.' : /^(.)\1+$|password|12345678|qwerty/i.test(p) ? 'That password is easy to guess. Try three or four unrelated words.' : '';
export interface User { id: string; email: string; name: string; is_admin: boolean; ai_ok_at: string | null }

async function newSession(userId: string) {
  const t = token();
  await q(`insert into sessions(hash,user_id,expires_at) values($1,$2,now() + make_interval(days => $3::int))`, [sha(t), userId, DAYS]);
  return t;
}

export async function signUp(emailRaw: string, name: string, pw: string, ip: string): Promise<Res<{ session: string }>> {
  const email = cleanEmail(emailRaw);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return no('Check the email address.');
  const bad = passwordProblem(pw); if (bad) return no(bad);
  if (!(await allow(`signup:${ip}`, 8, 60))) return no(TOO_MANY);
  if (await one('select 1 from users where email=$1', [email])) return no('There is already an account with that email. Sign in instead.');
  const [u] = await q('insert into users(email,name,pw) values($1,$2,$3) returning id', [email, name.trim().slice(0, 80), await hashPassword(pw)]);
  await q('insert into profiles(user_id) values($1)', [u.id]);
  return { ok: true, session: await newSession(u.id) };
}

export async function signIn(emailRaw: string, pw: string, ip: string): Promise<Res<{ session: string }>> {
  const email = cleanEmail(emailRaw);
  if (!(await allow(`signin:${ip}`, 20, 15)) || !(await allow(`signin:${email}`, 8, 15))) return no(TOO_MANY);
  const u = await one('select id,pw from users where email=$1', [email]);
  if (!(await checkPassword(pw, u?.pw))) return no('That email and password do not match.');
  return { ok: true, session: await newSession(u!.id) };
}

export async function whoIs(t?: string): Promise<User | null> {
  if (!t) return null;
  const u = await one<User>(`select u.id,u.email,u.name,u.is_admin,u.ai_ok_at from sessions s join users u on u.id=s.user_id where s.hash=$1 and s.expires_at > now()`, [sha(t)]);
  if (u) await q(`update users set last_seen_at=now() where id=$1 and (last_seen_at is null or last_seen_at < now() - interval '1 hour')`, [u.id]);
  return u ?? null;
}
export const endSession = (t: string) => q('delete from sessions where hash=$1', [sha(t)]);

export async function changePassword(userId: string, current: string, next: string): Promise<Res> {
  if (!(await allow(`pw:${userId}`, 6, 15))) return no(TOO_MANY);
  const u = await one('select pw from users where id=$1', [userId]);
  if (!(await checkPassword(current, u?.pw))) return no('Your current password is not right.');
  const bad = passwordProblem(next); if (bad) return no(bad);
  await q('update users set pw=$2 where id=$1', [userId, await hashPassword(next)]);
  return { ok: true };
}

/** Emails a one-hour reset link. Always answers the same way, so it does not reveal who has an account. */
export async function startReset(emailRaw: string, ip: string): Promise<Res> {
  const email = cleanEmail(emailRaw);
  if (!(await allow(`reset:${ip}`, 10, 60)) || !(await allow(`reset:${email}`, 3, 60))) return no(TOO_MANY);
  const u = await one('select id from users where email=$1', [email]);
  if (!u) return { ok: true };
  const t = token();
  await q(`delete from password_resets where user_id=$1 or expires_at < now()`, [u.id]);
  await q(`insert into password_resets(hash,user_id,expires_at) values($1,$2,now() + interval '1 hour')`, [sha(t), u.id]);
  const { send, APP_URL } = await import('./mail');
  await send({ to: email, subject: 'Reset your JobFinder password', button: ['Choose a new password', `${APP_URL}/reset?t=${t}`],
    lines: ['Someone asked to reset the password for your JobFinder account. If it was you, press the button below. The link works for one hour.', 'If it was not you, ignore this email. Your password stays the same.'] });
  return { ok: true };
}
export async function finishReset(t: string, next: string): Promise<Res> {
  const bad = passwordProblem(next); if (bad) return no(bad);
  const r = await one(`select user_id from password_resets where hash=$1 and used_at is null and expires_at > now()`, [sha(t)]);
  if (!r) return no('This reset link has expired or was already used. Ask for a new one.');
  await q('update password_resets set used_at=now() where hash=$1', [sha(t)]);
  await q('update users set pw=$2 where id=$1', [r.user_id, await hashPassword(next)]);
  await q('delete from sessions where user_id=$1', [r.user_id]);
  return { ok: true };
}
