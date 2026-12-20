import { randomBytes } from 'node:crypto';

// Every 5 minutes, asks the app to send any morning briefs that are due.
// The key is made fresh at each start and only this process knows it.
export function startBriefClock() {
  process.env.CRON_KEY ||= randomBytes(24).toString('hex');
  const port = process.env.PORT || (process.env.NODE_ENV === 'development' ? '3200' : '3000');
  const tick = () => fetch(`http://127.0.0.1:${port}/api/cron/briefs`, { method: 'POST', headers: { 'x-cron-key': process.env.CRON_KEY! }, signal: AbortSignal.timeout(15 * 60_000) })
    .then(r => r.ok ? r.json() : null).then(r => { if (r?.ran) console.log(`morning briefs run: ${r.ran}`); }).catch(e => console.error('brief clock', e.message));
  setTimeout(tick, 60_000);
  setInterval(tick, 5 * 60_000);
}
