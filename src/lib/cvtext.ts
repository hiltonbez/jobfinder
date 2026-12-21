import type { Extracted } from './types';

/** The CV as plain text, for WhatsApp and for phones that cannot open a Word file. */
export function cvText(c: Extracted) {
  const out: string[] = [`*${c.name || 'My CV'}*`];
  if (c.headline) out.push(c.headline);
  const contact = [c.phone, c.email, c.location].filter(Boolean).join(' | '); if (contact) out.push(contact);
  if (c.summary) out.push('', '*SUMMARY*', c.summary);
  if (c.skills.length) out.push('', '*SKILLS*', c.skills.join(', '));
  if (c.experience.length) {
    out.push('', '*WORK EXPERIENCE*');
    for (const j of c.experience) {
      out.push(`${j.title}${j.company ? `, ${j.company}` : ''}${j.start || j.end ? ` (${[j.start, j.end].filter(Boolean).join(' - ')})` : ''}`);
      for (const b of j.bullets) out.push(`- ${b}`);
    }
  }
  if (c.education.length) { out.push('', '*EDUCATION*'); for (const e of c.education) out.push([e.qualification, e.institution, e.year].filter(Boolean).join(', ')); }
  if (c.certifications.length) { out.push('', '*CERTIFICATES AND LICENCES*'); for (const x of c.certifications) out.push(`- ${x}`); }
  if (c.languages.length) out.push('', '*LANGUAGES*', c.languages.join(', '));
  return out.join('\n');
}
