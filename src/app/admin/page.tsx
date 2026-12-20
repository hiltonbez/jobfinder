import type { Metadata } from 'next';
import { Foot, Top } from '@/components/top';
import { Submit } from '@/components/client';
import { demoAction, limitAction } from '../actions';
import { q } from '@/lib/db';
import { admin } from '@/lib/session';
import { aiOn, CAP } from '@/lib/ai';
import { mailOn } from '@/lib/mail';
import { sourcesOn } from '@/lib/jobs';

export const metadata: Metadata = { title: 'Admin', robots: { index: false } };
export default async function Admin() {
  await admin();
  const [t] = await q(`select (select count(*)::int from users) users, (select count(*)::int from users where created_at > now() - interval '7 days') week,
    (select count(*)::int from profiles where step>=5) done, (select count(*)::int from searches) searches, (select count(*)::int from searches where at > now() - interval '1 day') today,
    (select count(*)::int from jobs) jobs, (select count(*)::int from jobs where status='applied') applied, (select coalesce(sum(tokens),0)::bigint from ai_usage where month=to_char(now(),'YYYY-MM')) tokens`);
  const recent = await q(`select u.id, u.email, u.created_at, u.last_seen_at, u.token_limit, p.step, (select count(*)::int from jobs j where j.user_id=u.id) jobs,
    coalesce((select tokens from ai_usage a where a.user_id=u.id and a.month=to_char(now(),'YYYY-MM')),0)::bigint used from users u left join profiles p on p.user_id=u.id order by u.created_at desc limit 100`);
  const kt = (n: number) => `${Math.round(n / 1000).toLocaleString('en-ZA')}k`;
  const s = sourcesOn(), on = (b: boolean) => b ? '✓ On' : '— Off (add key in Coolify)';
  return <><Top here="/admin" /><main className="wrap section stack-lg">
    <h1>Admin</h1>
    <div className="grid g3">{([['People', t.users], ['New this week', t.week], ['Finished setup', t.done], ['Searches today', t.today], ['All searches', t.searches], ['Jobs found', t.jobs], ['Marked applied', t.applied], ['AI tokens this month', Number(t.tokens).toLocaleString('en-ZA')]] as const).map(([k, v]) =>
      <div key={k} className="card"><p className="dim small">{k}</p><p style={{ fontSize: 28, fontWeight: 700 }}>{v}</p></div>)}</div>
    <div className="card stack"><h2>Services</h2><table className="t"><tbody>
      <tr><td>Claude AI (ANTHROPIC_API_KEY)</td><td>{on(aiOn())}</td></tr>
      <tr><td>Firecrawl web search (FIRECRAWL_API_KEY)</td><td>{on(s.firecrawl)}</td></tr>
      <tr><td>Adzuna job index (ADZUNA_APP_ID, ADZUNA_APP_KEY)</td><td>{on(s.adzuna)}</td></tr>
      <tr><td>Remotive and Arbeitnow</td><td>✓ On (no key needed)</td></tr>
      <tr><td>Email: morning briefs and password resets (RESEND_API_KEY, or SMTP_URL)</td><td>{on(!!(process.env.RESEND_API_KEY || process.env.SMTP_URL))}</td></tr>
      <tr><td>Database</td><td>{process.env.DATABASE_URL ? '✓ Postgres' : 'Local file (PGlite): add DATABASE_URL for backups'}</td></tr></tbody></table></div>
    <div className="card stack"><h2>Demo</h2><p className="dim">Reloads the made-up demo job seeker (Thandi Mokoena) into your own account: CV, answers, ATS CV, LinkedIn review and sample jobs.</p>
      <form action={demoAction}><Submit busy="Loading…">Reset my account to the demo profile</Submit></form></div>
    <div className="card stack"><h2>People and AI limits</h2>
      <p className="dim small">Everyone gets {Math.round(CAP / 1000).toLocaleString('en-ZA')} thousand AI tokens a month by default (AI_MONTHLY_TOKENS in Coolify). Type a number to give one person more or less; leave it empty for the default, or 0 to switch the AI off for them. When someone runs out, JobFinder uses its built-in rules until the next month.</p><div style={{ overflowX: 'auto' }}><table className="t"><thead><tr><th>Email</th><th>Joined</th><th>Last seen</th><th>Step</th><th>Jobs</th><th>AI used this month</th><th>Monthly limit (thousand tokens)</th></tr></thead><tbody>
      {recent.map(r => { const lim = r.token_limit == null ? CAP : Number(r.token_limit); return <tr key={r.id}><td>{r.email}</td><td>{new Date(r.created_at).toISOString().slice(0, 10)}</td><td>{r.last_seen_at ? new Date(r.last_seen_at).toISOString().slice(0, 10) : '—'}</td><td>{r.step >= 5 ? 'Done' : r.step}</td><td>{r.jobs}</td>
        <td>{kt(Number(r.used))} of {kt(lim)}{Number(r.used) >= lim && ' · used up'}</td>
        <td><form action={limitAction} className="row" style={{ gap: 6, flexWrap: 'nowrap' }}><input type="hidden" name="id" value={r.id} />
          <input type="number" name="limit" min={0} max={100000} step={1} defaultValue={r.token_limit == null ? '' : Math.round(Number(r.token_limit) / 1000)} placeholder={`${Math.round(CAP / 1000)} (default)`} aria-label={`Monthly AI limit for ${r.email}, in thousands of tokens`} style={{ width: 130 }} />
          <Submit className="btn line small" busy="…">Save</Submit></form></td></tr>; })}
    </tbody></table></div></div>
  </main><Foot /></>;
}
