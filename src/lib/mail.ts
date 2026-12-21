import 'server-only';
import { createTransport, type Transporter } from 'nodemailer';

// Email goes through any SMTP service (set SMTP_URL and MAIL_FROM). Without SMTP_URL, emails are printed in the log on your own machine.
export const APP_URL = (process.env.APP_URL ?? 'http://localhost:3200').replace(/\/$/, '');
export const mailOn = () => !!(process.env.RESEND_API_KEY || process.env.SMTP_URL) || process.env.NODE_ENV !== 'production';
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
let t: Transporter | undefined;
export interface Mail { to: string; subject: string; lines: string[]; button?: [string, string]; html?: string; unsubscribe?: string; files?: { filename: string; content: Buffer }[]; replyTo?: string }
const FROM = () => process.env.MAIL_FROM || (process.env.RESEND_API_KEY ? 'JobFinder by AiFundi <jobs@mail.aifundi.io>' : 'JobFinder <no-reply@aifundi.io>');

export async function send(m: Mail) {
  const text = [...m.lines, ...(m.button ? [`${m.button[0]}: ${m.button[1]}`] : []), 'JobFinder by AiFundi · https://jobfinder.aifundi.io'].join('\n\n');
  const html = m.html ?? wrap(`${m.lines.map(l => `<p>${esc(l)}</p>`).join('')}${m.button ? btn(m.button[0], m.button[1]) : ''}`);
  const headers: Record<string, string> = m.unsubscribe ? { 'List-Unsubscribe': `<${m.unsubscribe}>` } : {};
  if (process.env.RESEND_API_KEY) {
    // Resend (resend.com): the AiFundi sending domain mail.aifundi.io is verified there.
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(20000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM(), to: [m.to], subject: m.subject, text, html, headers, ...(m.replyTo ? { reply_to: m.replyTo } : {}), ...(m.files?.length ? { attachments: m.files.map(f => ({ filename: f.filename, content: f.content.toString('base64') })) } : {}) }) });
    if (!r.ok) throw new Error(`Resend ${r.status} ${(await r.text()).slice(0, 200)}`);
    return;
  }
  if (!process.env.SMTP_URL) {
    if (process.env.NODE_ENV === 'production') throw new Error('SMTP_URL is not set');
    console.log(`\n--- email to ${m.to} ---\n${m.subject}\n\n${text}${m.files?.length ? `\n[attached: ${m.files.map(f => f.filename).join(', ')}]` : ''}\n---`); return;
  }
  t ??= createTransport(process.env.SMTP_URL);
  await t.sendMail({ from: FROM(), to: m.to, subject: m.subject, text, html, headers, replyTo: m.replyTo, attachments: m.files });
}

const wrap = (body: string, foot = '') => `<div style="font:16px/1.55 Arial,sans-serif;color:#04222F;max-width:600px;margin:0 auto;padding:28px 20px"><p style="font-weight:bold;font-size:18px;color:#053B50">JobFinder <span style="font-weight:normal;color:#4A6571;font-size:14px">by AiFundi</span></p>${body}<p style="color:#4A6571;font-size:13px;border-top:1px solid #DCE6E9;padding-top:14px;margin-top:28px">JobFinder by AiFundi · free and open source${foot}</p></div>`;
const btn = (t: string, href: string) => `<p><a href="${esc(href)}" style="display:inline-block;background:#00728F;color:#fff;padding:12px 22px;border-radius:23px;text-decoration:none;font-weight:bold">${esc(t)}</a></p>`;
/** The morning brief: the AI's summary, then each new job with a link to it. */
export function briefHtml(question: string, answer: string, jobs: { url: string; title: string; company: string; location: string; source: string; why: string; score: number }[], open: string, stop: string) {
  const list = jobs.map(j => `<div style="border:1px solid #DCE6E9;border-radius:12px;padding:14px 16px;margin:12px 0"><p style="margin:0 0 4px"><a href="${esc(j.url)}" style="color:#00728F;font-weight:bold;text-decoration:none">${esc(j.title)}</a> <span style="color:#4A6571;font-size:13px">· ${j.score}/100</span></p><p style="margin:0;color:#4A6571;font-size:14px">${esc([j.company, j.location, j.source].filter(Boolean).join(' · '))}</p>${j.why ? `<p style="margin:6px 0 0;font-size:14px">${esc(j.why)}</p>` : ''}</div>`).join('');
  return wrap(`<p>Good morning. Here is what is new for <b>“${esc(question)}”</b>.</p><p>${esc(answer)}</p>${list}${btn('Save jobs and tailor my CV', open)}<p style="font-size:14px;color:#4A6571">Always apply on the employer’s own page. A real employer never asks you to pay for a job.</p>`,
    ` · <a href="${esc(stop)}" style="color:#4A6571">Change or stop this email</a>`);
}
