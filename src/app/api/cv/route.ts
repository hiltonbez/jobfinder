import { NextResponse } from 'next/server';
import { me, profileOf } from '@/lib/session';
import { cvDocx } from '@/lib/cvdoc';
import { one } from '@/lib/db';

const slug = (t: string) => t.replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40);
export async function GET(req: Request) {
  const u = await me(); if (!u) return NextResponse.redirect(new URL('/signin', process.env.APP_URL || 'http://localhost:3200'));
  const t = new URL(req.url).searchParams.get('t');
  let cv, end = 'ATS';
  if (t) {
    const row = /^[0-9a-f-]{36}$/i.test(t) ? await one('select cv, title, company from tailored where id=$1 and user_id=$2', [t, u.id]) : null;
    if (!row?.cv) return new NextResponse('No tailored CV yet', { status: 404 });
    cv = row.cv; end = slug(row.company || row.title) || 'tailored';
  } else {
    const p = await profileOf(u.id); if (!p?.ats) return new NextResponse('No CV yet', { status: 404 });
    cv = p.ats.cv;
  }
  const buf = await cvDocx(cv), name = slug(cv.name || '') || 'my';
  return new NextResponse(new Uint8Array(buf), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': `attachment; filename="${name}-CV-${end}.docx"`, 'Cache-Control': 'private, no-store' } });
}
