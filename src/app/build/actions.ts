'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q } from '@/lib/db';
import { profileOf, signedIn } from '@/lib/session';
import { allow } from '@/lib/secure';
import { writeAtsCv } from '@/lib/ai';
import { cvDocx } from '@/lib/cvdoc';
import { send } from '@/lib/mail';
import { WORK, inSA, type WorkMode } from '@/lib/where';
import { emptyExtracted, type Extracted, type Wants } from '@/lib/types';

// The CV Builder: one short question per screen for people with no CV (often on a phone).
// Every answer is saved as they go, so a dropped connection loses nothing. Only the work they want and their name
// are needed; skills, qualifications and work experience can all be skipped.
type St = { error?: string; ok?: string } | undefined;
const s = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? '').trim().slice(0, max);
const list = (v: string, max = 30) => [...new Set(v.split(/[,;\n]/).map(x => x.trim()).filter(Boolean))].slice(0, max);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const blankWants = (): Wants => ({ roles: [], location: '', countries: '', mode: 'any', relocate: false, level: '', types: ['Full-time'], salary: '', availability: '', industries: '', skills: [], dream: '', dealbreakers: '', other: '' });

async function load() {
  const u = await signedIn();
  let p = await profileOf(u.id);
  if (!p) { await q('insert into profiles(user_id) values($1) on conflict do nothing', [u.id]); p = await profileOf(u.id); }
  const ex: Extracted = { ...emptyExtracted(), ...(p?.extracted ?? {}) }, w: Wants = { ...blankWants(), ...(p?.wants ?? {}) };
  return { u, p: p!, ex, w };
}
const save = (userId: string, ex: Extracted, w: Wants) => q('update profiles set extracted=$2, wants=$3, updated_at=now() where user_id=$1', [userId, JSON.stringify(ex), JSON.stringify(w)]);

/** 1. What work do you want, and how and where. */
export async function buildWorkAction(_: St, f: FormData): Promise<St> {
  const { u, ex, w } = await load();
  const roles = list(s(f, 'roles', 300), 5), mode = s(f, 'mode', 10) as WorkMode, loc = s(f, 'loc', 120).replace(/\s+/g, ' ');
  if (!roles.length) return { error: 'Type the work you want, for example: cleaner, driver, shop assistant.' };
  if (!(mode in WORK)) return { error: 'Choose remote, hybrid or at the office.' };
  if (mode === 'onsite' && loc.length < 2) return { error: 'Type where you want to work, for example Gauteng, Durban or Soweto.' };
  const next: Wants = { ...w, roles, mode, location: mode === 'remote' ? w.location : loc };
  if (mode !== 'remote' && inSA({ mode, location: loc })) next.countries = 'South Africa';
  if (!ex.location && mode !== 'remote') ex.location = loc;
  await save(u.id, ex, next); redirect('/build?s=2');
}

/** 2. Skills and languages (both optional). */
export async function buildSkillsAction(_: St, f: FormData): Promise<St> {
  const { u, ex, w } = await load();
  const skills = [...new Set([...f.getAll('skill').map(String), ...list(s(f, 'more', 1000))])].map(x => x.slice(0, 60)).slice(0, 30);
  const langs = [...new Set([...f.getAll('lang').map(String), ...list(s(f, 'langs', 300))])].map(x => x.slice(0, 40)).slice(0, 10);
  ex.skills = skills; ex.languages = langs; w.skills = skills;
  await save(u.id, ex, w); redirect('/build?s=3');
}

/** 3. School, courses and driver's licence (all optional). */
export async function buildQualAction(_: St, f: FormData): Promise<St> {
  const { u, ex, w } = await load();
  const school = s(f, 'school', 80), where = s(f, 'school_name', 120), year = s(f, 'school_year', 4), licence = s(f, 'licence', 60);
  ex.education = school ? [{ qualification: school, institution: where, year: /^\d{4}$/.test(year) ? year : '' }] : [];
  ex.certifications = [...list(s(f, 'courses', 1500), 10), ...(licence ? [`Driver’s licence: ${licence}`] : [])];
  await save(u.id, ex, w); redirect('/build?s=4');
}

const when = (m: string, y: string) => /^\d{4}$/.test(y) ? `${/^[A-Z][a-z]{2}$/.test(m) ? `${m} ` : ''}${y}` : '';
/** 4. Work experience, one job at a time (optional; up to 5). */
export async function buildJobAction(_: St, f: FormData): Promise<St> {
  const { u, ex, w } = await load(), go = s(f, 'go', 10), title = s(f, 'title', 120);
  if (go === 'skip') redirect('/build?s=5');
  if (title) {
    if (ex.experience.length >= 5) return { error: 'You have 5 jobs on your CV, which is plenty. Press Next.' };
    const now = s(f, 'current') === 'yes';
    ex.experience.unshift({ title, company: s(f, 'company', 120), location: s(f, 'place', 120), start: when(s(f, 'sm', 3), s(f, 'sy', 4)), end: now ? 'Present' : when(s(f, 'em', 3), s(f, 'ey', 4)),
      bullets: s(f, 'duties', 1500).split(/\n|(?<=\.)\s+/).map(x => x.replace(/^[-•*\s]+/, '').trim()).filter(x => x.length > 2).map(x => x[0].toUpperCase() + x.slice(1)).slice(0, 8) });
    ex.experience.sort((a, b) => (b.end === 'Present' ? 9999 : Number(b.end.slice(-4)) || 0) - (a.end === 'Present' ? 9999 : Number(a.end.slice(-4)) || 0));
    if (!ex.headline) ex.headline = title;
    await save(u.id, ex, w);
  } else if (go === 'add') return { error: 'Type the job title first, for example: Cashier.' };
  redirect(go === 'add' ? '/build?s=4&added=1' : '/build?s=5');
}
export async function buildJobDeleteAction(f: FormData) {
  const { u, ex, w } = await load(), i = Number(f.get('i'));
  if (Number.isInteger(i) && ex.experience[i]) { ex.experience.splice(i, 1); await save(u.id, ex, w); }
  revalidatePath('/build');
}

/** 5. Contact details, then the AI writes the CV. */
export async function buildContactAction(_: St, f: FormData): Promise<St> {
  const { u, p, ex, w } = await load();
  const name = s(f, 'name', 120), phone = s(f, 'phone', 40), email = s(f, 'email', 200).toLowerCase(), area = s(f, 'area', 120);
  if (name.length < 2) return { error: 'Type your full name.' };
  if (!phone && !email) return { error: 'Give a phone number or an email address, so employers can reach you.' };
  if (email && !EMAIL.test(email)) return { error: 'That email address does not look right. Check it, or leave it empty.' };
  if (s(f, 'consent') !== 'yes') return { error: 'Please tick the box so JobFinder can write your CV.' };
  if (!w.roles.length) redirect('/build?s=1');
  if (!(await allow(`cv:${u.id}`, 6, 60))) return { error: 'You have made your CV a few times this hour. Try again later.' };
  Object.assign(ex, { name, phone, email, location: area || ex.location });
  if (!ex.headline) ex.headline = w.roles[0];
  const first = (ex.experience.at(-1)?.start ?? '').slice(-4);
  ex.years_experience = /^\d{4}$/.test(first) ? Math.max(0, new Date().getFullYear() - Number(first)) : 0;
  await q('update users set ai_ok_at=coalesce(ai_ok_at, now()) where id=$1', [u.id]);
  await save(u.id, ex, w);
  const ats = await writeAtsCv(u.id, ex, w, p.cv_text || '');
  await q('update profiles set ats=$2, no_cv=(cv_text=\'\'), step=greatest(step,5), updated_at=now() where user_id=$1', [u.id, JSON.stringify({ ...ats.data, by: ats.by })]);
  revalidatePath('/', 'layout'); redirect('/build?s=6');
}

/** Emails the CV as a Word file: to the person, or straight to an employer with the person's email as reply-to. */
export async function emailCvAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), p = await profileOf(u.id), to = s(f, 'to', 200).toLowerCase(), note = s(f, 'note', 1000);
  if (!p?.ats?.cv) return { error: 'Make your CV first.' };
  if (!EMAIL.test(to)) return { error: 'Type a valid email address.' };
  if (!(await allow(`mailcv:${u.id}`, 10, 60))) return { error: 'You have sent your CV 10 times this hour. Try again later.' };
  const cv: Extracted = p.ats.cv, mine = to === u.email.toLowerCase() || to === (cv.email ?? '').toLowerCase();
  const file = `${(cv.name || 'my').replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-') || 'my'}-CV.docx`;
  const who = cv.name || u.name || 'A job seeker', reach = [cv.phone, cv.email || u.email].filter(Boolean).join(' or ');
  try {
    await send({
      to, replyTo: cv.email || u.email, subject: mine ? 'Your CV from JobFinder' : `CV: ${who}${cv.headline ? `, ${cv.headline}` : ''}`,
      lines: mine ? ['Here is your CV, attached as a Word file. Send it to employers, or print it.', 'Good luck with your job search!']
        : [`Hello,`, note || `Please find my CV attached. I am interested in working for you${cv.headline ? ` as a ${cv.headline}` : ''}.`, `You can reach me on ${reach}.`, `Kind regards,\n${who}`],
      files: [{ filename: file, content: await cvDocx(cv) }]
    });
  } catch (e) { console.error('email cv', (e as Error).message); return { error: 'The email could not be sent right now. Download the CV instead, or try again later.' }; }
  return { ok: mine ? `Sent to ${to}. Check your inbox (and spam folder).` : `Sent to ${to}. Replies come to ${cv.email || u.email}.` };
}
