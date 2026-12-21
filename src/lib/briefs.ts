import 'server-only';
import { one, q } from './db';
import { runAsk } from './asker';
import { APP_URL, briefHtml, send } from './mail';
import { WORK, type Where } from './where';

/** A saved search's remote / hybrid / office rule. Searches saved before the choice existed have none. */
export const briefWhere = (b: { mode?: string; location?: string }): Where | undefined => b.mode && b.mode in WORK ? { mode: b.mode as Where['mode'], location: b.location ?? '' } : undefined;

/** Today's date and hour in South Africa, where brief times are set. */
export function saNow(d = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(p => [p.type, p.value]));
  return { day: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}
export const HOURS = [5, 6, 7, 8, 9, 10, 11, 12];
const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

/** Runs one saved search and emails what is new. Returns how many new results it emailed. */
export async function sendBrief(b: { id: string; user_id: string; question: string; email: string; token: string; sent: string[]; mode?: string; location?: string }, day: string) {
  const r = await runAsk(b.user_id, b.question, b.id, briefWhere(b));
  const sent = new Set(b.sent ?? []);
  const fresh = r.results.filter(j => !sent.has(j.url));
  await q('update briefs set last_ask_id=$2, sent=$3 where id=$1', [b.id, r.id, JSON.stringify([...fresh.map(j => j.url), ...(b.sent ?? [])].slice(0, 600))]);
  if (!fresh.length) return 0;
  await send({
    to: b.email, subject: `${fresh.length} new job${fresh.length === 1 ? '' : 's'} for “${b.question.slice(0, 60)}”`,
    lines: [`Good morning. Here is your JobFinder brief for ${day}.`, r.answer],
    button: ['See them all in JobFinder', `${APP_URL}/ask/${r.id}`],
    html: briefHtml(b.question, r.answer, fresh.slice(0, 10), `${APP_URL}/ask/${r.id}`, `${APP_URL}/stop?t=${b.token}`),
    unsubscribe: `${APP_URL}/stop?t=${b.token}`
  });
  await q('update briefs set last_sent_at=now() where id=$1', [b.id]);
  return fresh.length;
}

let running = false;
/** Sends every brief that is due now. Each brief is claimed first, so it goes out at most once a day. */
export async function runDueBriefs() {
  if (running) return { ran: 0 };
  running = true;
  try {
    const { day, hour } = saNow(); let ran = 0;
    const due = await q('select id from briefs where daily and hour <= $1 and last_day <> $2 order by hour limit 50', [hour, day]);
    for (const { id } of due) {
      const b = await one('update briefs set last_day=$2 where id=$1 and last_day <> $2 returning *', [id, day]); if (!b) continue;
      try { await sendBrief(b as any, day); ran++; } catch (e) { console.error('brief', id, (e as Error).message); }
    }
    return { ran };
  } finally { running = false; }
}
export { hh };
