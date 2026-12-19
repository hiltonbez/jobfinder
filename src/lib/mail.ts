import 'server-only';
import { createTransport, type Transporter } from 'nodemailer';

// Email goes through any SMTP service (set SMTP_URL and MAIL_FROM). Without SMTP_URL, emails are printed in the log on your own machine.
export const APP_URL = (process.env.APP_URL ?? 'http://localhost:3200').replace(/\/$/, '');
export const mailOn = () => !!process.env.SMTP_URL || process.env.NODE_ENV !== 'production';
const esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
let t: Transporter | undefined;
export interface Mail { to: string; subject: string; lines: string[]; button?: [string, string] }

export async function send(m: Mail) {
  const text = [...m.lines, ...(m.button ? [`${m.button[0]}: ${m.button[1]}`] : []), 'JobFinder by AiFundi · https://jobfinder.aifundi.io'].join('\n\n');
  if (!process.env.SMTP_URL) {
    if (process.env.NODE_ENV === 'production') throw new Error('SMTP_URL is not set');
    console.log(`\n--- email to ${m.to} ---\n${m.subject}\n\n${text}\n---`); return;
  }
  t ??= createTransport(process.env.SMTP_URL);
  const html = `<div style="font:16px/1.55 Arial,sans-serif;color:#04222F;max-width:520px;margin:0 auto;padding:28px 20px"><p style="font-weight:bold;font-size:18px;color:#053B50">JobFinder <span style="font-weight:normal;color:#4A6571;font-size:14px">by AiFundi</span></p>${m.lines.map(l => `<p>${esc(l)}</p>`).join('')}${m.button ? `<p><a href="${esc(m.button[1])}" style="display:inline-block;background:#00728F;color:#fff;padding:12px 22px;border-radius:23px;text-decoration:none;font-weight:bold">${esc(m.button[0])}</a></p>` : ''}<p style="color:#4A6571;font-size:14px">JobFinder by AiFundi · free and open source</p></div>`;
  await t.sendMail({ from: process.env.MAIL_FROM || 'JobFinder <no-reply@aifundi.io>', to: m.to, subject: m.subject, text, html });
}
