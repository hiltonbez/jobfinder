import { one } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() { await one('select 1 x'); return Response.json({ ok: true }); }
