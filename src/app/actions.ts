'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { q, one } from '@/lib/db';
import { changePassword, endSession, finishReset, signIn, signUp, startReset } from '@/lib/auth';
import { admin, clearSession, ip, profileOf, sessionToken, setSession, signedIn } from '@/lib/session';
import { allow, checkPassword } from '@/lib/secure';
import { fileText } from '@/lib/read';
import { compareToJob, extractProfile, rankJobs, reviewLinkedIn, writeAtsCv } from '@/lib/ai';
import { keepResult, runAsk } from '@/lib/asker';
import { HOURS, briefWhere } from '@/lib/briefs';
import { token } from '@/lib/secure';
import { pageText } from '@/lib/page';
import { applyTailor } from '@/lib/tailor';
import { findJobs } from '@/lib/jobs';
import { loadDemo } from '@/lib/demo';
import { emptyExtracted, MODES, type Extracted, type JobFit, type Wants } from '@/lib/types';
import { WORK, inSA, type Where, type WorkMode } from '@/lib/where';

type St = { error?: string; ok?: string } | undefined;
const s = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? '').trim().slice(0, max);
const list = (v: string, max = 30) => [...new Set(v.split(/[,;\n]/).map(x => x.trim()).filter(Boolean))].slice(0, max);

export async function signUpAction(_: St, f: FormData): Promise<St> {
  if (s(f, 'agree') !== 'yes') return { error: 'Please agree to the terms and privacy notice.' };
  const r = await signUp(s(f, 'email'), s(f, 'name'), String(f.get('password') ?? ''), await ip());
  if (!r.ok) return { error: r.error };
  await setSession(r.session); redirect('/start');
}
export async function signInAction(_: St, f: FormData): Promise<St> {
  const r = await signIn(s(f, 'email'), String(f.get('password') ?? ''), await ip());
  if (!r.ok) return { error: r.error };
  await setSession(r.session); redirect('/start');
}
export async function signOutAction() { const t = await sessionToken(); if (t) await endSession(t); await clearSession(); redirect('/'); }

/** Step 1: read the CV and LinkedIn profile, with the person's permission. */
export async function uploadAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn();
  if (s(f, 'consent') !== 'yes') return { error: 'Please tick the box to let JobFinder read your CV and LinkedIn profile.' };
  if (!(await allow(`upload:${u.id}`, 15, 60))) return { error: 'Too many uploads. Try again in an hour.' };
  const p = await profileOf(u.id);
  const cv = await fileText(f.get('cv') as File | null); if (cv.error) return { error: cv.error };
  const liFile = await fileText(f.get('linkedin_pdf') as File | null); if (liFile.error) return { error: `LinkedIn file: ${liFile.error}` };
  const cvText = cv.text || p?.cv_text || '', liText = [liFile.text, s(f, 'linkedin_text', 30000)].filter(Boolean).join('\n\n') || p?.linkedin_text || '';
  const url = s(f, 'linkedin_url', 300);
  if (url && !/^https?:\/\/([a-z]+\.)?linkedin\.com\/in\/[^\s]+$/i.test(url)) return { error: 'The LinkedIn link should look like https://www.linkedin.com/in/your-name' };
  if (!cvText && !liText) return { error: 'Please upload your CV (or your LinkedIn PDF) so we have something to work with.' };
  if (cvText.length < 150 && !liText) return { error: 'We could only read a few words from that file. If it is a scanned image, save it as a Word file or a text-based PDF.' };
  await q('update users set ai_ok_at=now() where id=$1', [u.id]);
  const ex = await extractProfile(u.id, cvText, liText);
  if (url && !ex.data.linkedin) ex.data.linkedin = url.replace(/^https?:\/\/(www\.)?/, '');
  await q(`update profiles set cv_text=$2, cv_name=$3, linkedin_url=$4, linkedin_text=$5, extracted=$6, step=greatest(step,2), updated_at=now() where user_id=$1`,
    [u.id, cvText, cv.name || p?.cv_name || '', url, liText, JSON.stringify(ex.data)]);
  redirect('/start');
}

function readWants(f: FormData, ex: Extracted): Wants | string {
  const roles = list(s(f, 'roles'), 5);
  if (!roles.length) return 'Tell us at least one job title you are looking for.';
  const mode = s(f, 'mode') as Wants['mode'];
  return { roles, location: s(f, 'location', 120), countries: s(f, 'countries', 200), mode: mode in MODES ? mode : 'any', relocate: s(f, 'relocate') === 'yes',
    level: s(f, 'level', 60), types: f.getAll('types').map(String).slice(0, 5), salary: s(f, 'salary', 120), availability: s(f, 'availability', 120),
    industries: s(f, 'industries', 300), skills: list(s(f, 'skills')).length ? list(s(f, 'skills')) : ex.skills, dream: s(f, 'dream', 500), dealbreakers: s(f, 'dealbreakers', 500), other: s(f, 'other', 1000) };
}

/** Step 2: what they want. Then the ATS CV is written straight away. */
export async function wantsAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), p = await profileOf(u.id); if (!p) redirect('/start');
  const ex: Extracted = { ...emptyExtracted(), ...(p.extracted ?? {}) };
  for (const k of ['name', 'email', 'phone', 'location', 'headline'] as const) if (f.has(`ex_${k}`)) ex[k] = s(f, `ex_${k}`, 200);
  const w = readWants(f, ex); if (typeof w === 'string') return { error: w };
  const first = p.step < 3;
  await q('update profiles set wants=$2, extracted=$3, updated_at=now() where user_id=$1', [u.id, JSON.stringify(w), JSON.stringify(ex)]);
  if (first) {
    const ats = await writeAtsCv(u.id, ex, w, p.cv_text);
    await q('update profiles set ats=$2, step=greatest(step,3) where user_id=$1', [u.id, JSON.stringify({ ...ats.data, by: ats.by })]);
    redirect('/start');
  }
  revalidatePath('/profile'); return { ok: 'Saved. Your next job search will use these answers.' };
}

export async function rewriteCvAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), p = await profileOf(u.id); if (!p?.wants) redirect('/start');
  if (!(await allow(`cv:${u.id}`, 6, 60))) return { error: 'You have rewritten your CV a few times this hour. Try again later.' };
  const ats = await writeAtsCv(u.id, { ...emptyExtracted(), ...p.extracted }, p.wants, p.cv_text);
  await q('update profiles set ats=$2 where user_id=$1', [u.id, JSON.stringify({ ...ats.data, by: ats.by })]);
  revalidatePath('/cv'); revalidatePath('/start');
  return { ok: ats.by === 'ai' ? 'Your CV has been rewritten.' : 'Updated with the built-in rules. The full AI rewrite starts once the AI is connected.' };
}

/** Step 3 → 4: review LinkedIn. */
export async function linkedinAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), p = await profileOf(u.id); if (!p?.wants) redirect('/start');
  if (!(await allow(`li:${u.id}`, 8, 60))) return { error: 'Too many reviews this hour. Try again later.' };
  const r = await reviewLinkedIn(u.id, { ...emptyExtracted(), ...p.extracted }, p.wants, p.linkedin_text, p.linkedin_url);
  await q(`update profiles set linkedin=$2, linkedin_done='[]', step=greatest(step,4) where user_id=$1`, [u.id, JSON.stringify({ ...r.data, by: r.by })]);
  if (p.step >= 5) { revalidatePath('/linkedin'); return { ok: 'Your LinkedIn review is up to date.' }; }
  redirect('/start');
}

export async function linkedinDoneAction(f: FormData) {
  const u = await signedIn(), i = Number(f.get('i')), p = await profileOf(u.id);
  const done = new Set<number>(p?.linkedin_done ?? []); done.has(i) ? done.delete(i) : done.add(i);
  await q('update profiles set linkedin_done=$2 where user_id=$1', [u.id, JSON.stringify([...done])]);
  revalidatePath('/linkedin'); revalidatePath('/start');
}

async function runSearch(userId: string) {
  const p = await profileOf(userId); if (!p?.wants) return { error: 'Finish your profile first.' };
  if (!(await allow(`search:${userId}`, 10, 60))) return { error: 'You have searched 10 times this hour. New jobs appear daily, so try again later.' };
  const found = await findJobs(p.wants);
  const fresh = [];
  for (const j of found) if (!(await one('select 1 from jobs where user_id=$1 and url=$2', [userId, j.url]))) fresh.push(j);
  const ranks = await rankJobs(userId, { ...emptyExtracted(), ...p.extracted }, p.wants, fresh);
  let kept = 0;
  for (const [i, j] of fresh.entries()) {
    if (ranks[i].score < 30) continue;
    await q(`insert into jobs(user_id,url,title,company,location,mode,source,snippet,posted,score,why) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict do nothing`,
      [userId, j.url, j.title, j.company, j.location, j.mode, j.source, j.snippet, j.posted, ranks[i].score, ranks[i].why]); kept++;
  }
  await q('insert into searches(user_id,found,note) values($1,$2,$3)', [userId, kept, `${found.length} looked at`]);
  return { ok: kept ? `Found ${kept} new matching job${kept === 1 ? '' : 's'}.` : found.length ? 'No new matches this time. Try more job titles or a wider location under Profile.' : 'No jobs came back from the job sites. Try again in a few minutes.' };
}
export async function finishAction() {
  const u = await signedIn();
  await q('update profiles set step=5 where user_id=$1 and step>=4', [u.id]);
  await runSearch(u.id); redirect('/jobs');
}
export async function searchAction(_: St, f: FormData): Promise<St> { const u = await signedIn(); const r = await runSearch(u.id); revalidatePath('/jobs'); return r; }

export async function jobAction(f: FormData) {
  const u = await signedIn(), st = s(f, 'status');
  if (['new', 'saved', 'applied', 'hidden'].includes(st)) await q('update jobs set status=$3 where id=$2 and user_id=$1', [u.id, s(f, 'id', 60), st]);
  revalidatePath('/jobs');
}

export async function reuploadAction() { const u = await signedIn(); await q('update profiles set step=1 where user_id=$1', [u.id]); redirect('/start'); }

export async function passwordAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), next = String(f.get('next') ?? '');
  if (next !== String(f.get('again') ?? '')) return { error: 'The two new passwords are not the same.' };
  const r = await changePassword(u.id, String(f.get('current') ?? ''), next);
  return r.ok ? { ok: 'Your password has been changed.' } : { error: r.error };
}
export async function deleteAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), row = await one('select pw from users where id=$1', [u.id]);
  if (!(await allow(`del:${u.id}`, 5, 15)) || !(await checkPassword(String(f.get('password') ?? ''), row?.pw))) return { error: 'That password is not right.' };
  if (u.is_admin) return { error: 'The admin account cannot be deleted here.' };
  await q('delete from users where id=$1', [u.id]); await clearSession(); redirect('/?deleted=1');
}

export async function demoAction() { const u = await admin(); await loadDemo(q, u.id); revalidatePath('/', 'layout'); redirect('/jobs'); }

/** Tailor the CV to one job advert: read the advert, compare, and save the suggestions for the person to approve. */
export async function tailorStartAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), p = await profileOf(u.id); if (!p || p.step < 3) redirect('/start');
  if (!(await allow(`tailor:${u.id}`, 12, 60))) return { error: 'You have compared 12 adverts this hour. Try again a little later.' };
  const file = await fileText(f.get('jd_file') as File | null); if (file.error) return { error: file.error };
  let jd = [s(f, 'jd_text', 40000), file.text].filter(Boolean).join('\n\n'), url = s(f, 'jd_url', 1000);
  const job = s(f, 'job', 60) ? await one('select * from jobs where id=$1 and user_id=$2', [s(f, 'job', 60), u.id]) : null;
  if (!url && job) url = job.url;
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  if (!jd && url) { const r = await pageText(url); jd = r.text; if (!jd && job && job.snippet.length > 200) jd = `${job.title}\n${job.company}\n${job.location}\n\n${job.snippet}`; if (!jd) return { error: r.error }; }
  if (jd.length < 200) return { error: jd ? 'That advert is very short. Paste the whole job description, including the duties and requirements.' : 'Paste the job description, upload it, or give us the link to the advert.' };
  const base: Extracted = { ...emptyExtracted(), ...(p.ats?.cv ?? p.extracted) };
  const r = await compareToJob(u.id, base, p.linkedin_text, jd);
  const title = job?.title || r.data.title || '', company = job?.company || r.data.company || '';
  const row = await one(`insert into tailored(user_id,title,company,url,jd_text,base,review) values($1,$2,$3,$4,$5,$6,$7) returning id`,
    [u.id, title.slice(0, 160), company.slice(0, 120), url.slice(0, 1000), jd, JSON.stringify(base), JSON.stringify({ ...r.data, title, company, by: r.by })]);
  redirect(`/tailor/${row!.id}`);
}

/** Writes the tailored CV using only the suggestions the person ticked. */
export async function tailorApplyAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), t = await one('select * from tailored where id=$1 and user_id=$2', [s(f, 'id', 60), u.id]);
  if (!t) return { error: 'We could not find that comparison.' };
  const review = t.review as JobFit, ok = [...new Set(f.getAll('ok').map(Number))].filter(i => Number.isInteger(i) && review.suggestions[i] && review.suggestions[i].section !== 'other');
  if (!ok.length) return { error: 'Tick at least one change to make.' };
  const cv = applyTailor({ ...emptyExtracted(), ...t.base }, review.suggestions, ok);
  await q('update tailored set approved=$3, cv=$4, updated_at=now() where id=$1 and user_id=$2', [t.id, u.id, JSON.stringify(ok), JSON.stringify(cv)]);
  revalidatePath(`/tailor/${t.id}`); revalidatePath('/tailor');
  return { ok: `Done. Your CV for this job has ${ok.length} change${ok.length === 1 ? '' : 's'}. Download it above.` };
}

export async function tailorDeleteAction(f: FormData) {
  const u = await signedIn(); await q('delete from tailored where id=$1 and user_id=$2', [s(f, 'id', 60), u.id]);
  revalidatePath('/tailor'); redirect('/tailor');
}

export async function forgotAction(_: St, f: FormData): Promise<St> {
  const r = await startReset(s(f, 'email', 200), await ip());
  if (!r.ok) return { error: r.error };
  return { ok: 'If there is an account with that email, we have sent a link to reset your password. Check your inbox and spam folder. The link works for one hour.' };
}
export async function resetAction(_: St, f: FormData): Promise<St> {
  const next = String(f.get('next') ?? '');
  if (next !== String(f.get('again') ?? '')) return { error: 'The two passwords are not the same.' };
  const r = await finishReset(s(f, 't', 200), next);
  if (!r.ok) return { error: r.error };
  redirect('/signin?reset=1');
}
/** Admin: set one person's monthly AI allowance in thousands of tokens. Empty means the default. */
export async function limitAction(f: FormData) {
  await admin();
  const raw = s(f, 'limit', 20), v = raw === '' ? null : Math.max(0, Math.min(100_000, Math.round(Number(raw)))) * 1000;
  if (raw !== '' && !Number.isFinite(Number(raw))) return;
  await q('update users set token_limit=$2 where id=$1', [s(f, 'id', 60), v]);
  revalidatePath('/admin');
}

// Ask: a question in the person's own words becomes a web search, and the AI answers from what it finds.
/** The person's remote / hybrid / office choice and place, from the Ask box or a saved search form. */
function readWhere(f: FormData): Where | string {
  const mode = s(f, 'mode', 10) as WorkMode, location = s(f, 'loc', 120).replace(/\s+/g, ' ');
  if (!(mode in WORK)) return 'Choose how you want to work: remote, hybrid or at the office.';
  if (mode === 'onsite' && location.length < 2) return 'Type where you want to work, for example Gauteng, Durban or Fourways.';
  return { mode, location: mode === 'remote' ? '' : location };
}
export async function askAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), question = s(f, 'q', 500).replace(/\s+/g, ' ');
  if (question.length < 5) return { error: 'Type what you are looking for, for example “find me handyman work near Fourways”.' };
  const where = readWhere(f); if (typeof where === 'string') return { error: where };
  if (!(await allow(`ask:${u.id}`, 15, 60))) return { error: 'You have asked 15 questions this hour. Please try again a bit later.' };
  const r = await runAsk(u.id, question, null, where);
  redirect(`/ask/${r.id}`);
}
export async function askSaveAction(f: FormData) {
  const u = await signedIn(); await keepResult(u.id, s(f, 'id', 60), Number(s(f, 'n', 4)));
  revalidatePath('/ask'); revalidatePath('/jobs');
}
/** Saves the result to the person's jobs, then opens Tailor CV for it. */
export async function askTailorAction(f: FormData) {
  const u = await signedIn(), id = await keepResult(u.id, s(f, 'id', 60), Number(s(f, 'n', 4)));
  redirect(id ? `/tailor?job=${id}` : '/tailor');
}
export async function askDeleteAction(f: FormData) {
  const u = await signedIn(); await q('delete from asks where id=$1 and user_id=$2', [s(f, 'id', 60), u.id]); redirect('/ask');
}

// Saved searches and the morning brief.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function briefFields(f: FormData) {
  const hour = Number(s(f, 'hour', 2)), email = s(f, 'email', 200).toLowerCase(), daily = f.get('daily') === 'on';
  if (daily && !EMAIL.test(email)) return { error: 'Please type a valid email address for the morning brief.' } as const;
  return { hour: HOURS.includes(hour) ? hour : 7, email, daily } as const;
}
export async function briefSaveAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), question = s(f, 'q', 500).replace(/\s+/g, ' '), v = briefFields(f);
  if ('error' in v) return { error: v.error };
  if (question.length < 5) return { error: 'Type what you are looking for first.' };
  const where = readWhere(f); if (typeof where === 'string') return { error: where };
  const n = await one('select count(*)::int n from briefs where user_id=$1', [u.id]);
  if ((n?.n ?? 0) >= 10) return { error: 'You can keep up to 10 saved searches. Delete one under Profile first.' };
  const had = await one('select id from briefs where user_id=$1 and lower(question)=lower($2)', [u.id, question]);
  if (had) await q('update briefs set email=$2, hour=$3, daily=$4, mode=$5, location=$6 where id=$1', [had.id, v.email || u.email, v.hour, v.daily, where.mode, where.location]);
  else await q('insert into briefs(user_id,question,email,hour,daily,token,sent,mode,location) values($1,$2,$3,$4,$5,$6,$7,$8,$9)', [u.id, question, v.email || u.email, v.hour, v.daily, token(), JSON.stringify(sentFrom(await one('select results from asks where id=$1 and user_id=$2', [/^[0-9a-f-]{36}$/i.test(s(f, 'ask', 60)) ? s(f, 'ask', 60) : null, u.id]))), where.mode, where.location]);
  revalidatePath('/ask', 'layout'); revalidatePath('/profile');
  return { ok: v.daily ? `Saved. Your morning brief goes to ${v.email} at ${String(v.hour).padStart(2, '0')}:00 (South African time), with any new jobs.` : 'Saved. Find it under Profile, and run it again any time.' };
}
const sentFrom = (a?: { results?: { url: string }[] }) => (a?.results ?? []).map(r => r.url);
export async function briefUpdateAction(_: St, f: FormData): Promise<St> {
  const u = await signedIn(), v = briefFields(f); if ('error' in v) return { error: v.error };
  await q('update briefs set email=$3, hour=$4, daily=$5 where id=$1 and user_id=$2', [s(f, 'id', 60), u.id, v.email || u.email, v.hour, v.daily]);
  revalidatePath('/profile'); return { ok: 'Saved.' };
}
export async function briefDeleteAction(f: FormData) {
  const u = await signedIn(); await q('delete from briefs where id=$1 and user_id=$2', [s(f, 'id', 60), u.id]); revalidatePath('/profile');
}
export async function briefRunAction(f: FormData) {
  const u = await signedIn(), b = await one('select id, question, mode, location from briefs where id=$1 and user_id=$2', [s(f, 'id', 60), u.id]); if (!b) redirect('/profile');
  if (!(await allow(`ask:${u.id}`, 15, 60))) redirect('/profile?busy=1');
  const r = await runAsk(u.id, b.question, b.id, briefWhere(b)); redirect(`/ask/${r.id}`);
}
/** From the link in the email: no sign-in needed, the token is the key. */
export async function stopAction(_: St, f: FormData): Promise<St> {
  const t = s(f, 't', 100); if (!t) return { error: 'This link is not valid.' };
  const r = await q('update briefs set daily=false where token=$1 returning id', [t]);
  return r.length ? { ok: 'Done. You will not get this morning email again. Your saved search stays in JobFinder.' } : { error: 'This link is not valid any more.' };
}
