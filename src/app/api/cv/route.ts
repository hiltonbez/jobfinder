import { NextResponse } from 'next/server';
import { me, profileOf } from '@/lib/session';
import { cvDocx } from '@/lib/cvdoc';

export async function GET() {
  const u = await me(); if (!u) return NextResponse.redirect(new URL('/signin', process.env.APP_URL || 'http://localhost:3200'));
  const p = await profileOf(u.id); if (!p?.ats) return new NextResponse('No CV yet', { status: 404 });
  const buf = await cvDocx(p.ats.cv), name = (p.ats.cv.name || 'my').replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-') || 'my';
  return new NextResponse(new Uint8Array(buf), { headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'Content-Disposition': `attachment; filename="${name}-CV-ATS.docx"`, 'Cache-Control': 'private, no-store' } });
}
