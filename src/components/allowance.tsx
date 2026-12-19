import { allowance } from '@/lib/ai';

const k = (n: number) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')} million` : `${Math.round(n / 1000).toLocaleString('en-ZA')} thousand`;
/** Shows how much of this month's AI allowance is used. `brief` only speaks up when it is nearly or fully used. */
export async function Allowance({ userId, brief }: { userId: string; brief?: boolean }) {
  const a = await allowance(userId); if (!a.on) return null;
  const pct = a.limit ? Math.min(100, Math.round(a.used / a.limit * 100)) : 100, out = a.used >= a.limit;
  const next = new Date(); next.setMonth(next.getMonth() + 1, 1);
  const when = next.toLocaleDateString('en-ZA', { day: 'numeric', month: 'long' });
  if (brief) return out ? <p className="msg info small">You have used this month’s AI allowance, so JobFinder is using its built-in rules until {when}. Those still work, but the suggestions are simpler.</p>
    : pct >= 80 ? <p className="msg info small">You have used {pct}% of this month’s AI allowance. It resets on {when}.</p> : null;
  return <div className="card stack"><h2>AI allowance this month</h2>
    <p className="dim">JobFinder is free, so each person gets a monthly allowance of AI work ({k(a.limit)} tokens). You have used {pct}%. It resets on {when}.{out && ' Until then, JobFinder uses its built-in rules.'}</p>
    <div className="bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
    <p className="dim small">Roughly: setting up your profile uses about a quarter of it, and each job you tailor your CV for uses about a twentieth.</p>
  </div>;
}
