import { timingSafeEqual } from 'node:crypto';
import { runDueBriefs } from '@/lib/briefs';
export const dynamic = 'force-dynamic';
export const maxDuration = 800;

// Called every few minutes by the app itself (see src/instrumentation.ts), or by an outside scheduler with CRON_SECRET.
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
export async function POST(req: Request) {
  const got = req.headers.get('x-cron-key') ?? '';
  const ok = [process.env.CRON_KEY, process.env.CRON_SECRET].some(k => !!k && same(got, k));
  if (!ok) return new Response('Not allowed', { status: 403 });
  return Response.json(await runDueBriefs());
}
