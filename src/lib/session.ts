import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { whoIs } from './auth';
import { one } from './db';

const prod = process.env.NODE_ENV === 'production';
export const COOKIE = (prod ? '__Host-' : '') + 'jf';
export async function setSession(v: string) { (await cookies()).set(COOKIE, v, { httpOnly: true, secure: prod, sameSite: 'lax', path: '/', maxAge: 30 * 86400 }); }
export async function clearSession() { (await cookies()).delete(COOKIE); }
export const sessionToken = async () => (await cookies()).get(COOKIE)?.value;
/** Cloudflare sets cf-connecting-ip; the last forwarded address is the one our own proxy saw. */
export async function ip() { const h = await headers(); return h.get('cf-connecting-ip') ?? h.get('x-forwarded-for')?.split(',').pop()?.trim() ?? 'local'; }
export const me = cache(async () => whoIs(await sessionToken()));
export async function signedIn() { const m = await me(); if (!m) redirect('/signin'); return m; }
export const profileOf = (userId: string) => one('select * from profiles where user_id=$1', [userId]);
/** Signed in and finished with setup. */
export async function ready() { const u = await signedIn(), p = await profileOf(u.id); if (!p || p.step < 5) redirect('/start'); return { u, p }; }
export async function admin() { const u = await signedIn(); if (!u.is_admin) redirect('/jobs'); return u; }
