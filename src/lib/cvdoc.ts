import 'server-only';
import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } from 'docx';
import type { Extracted } from './types';

// One plain column, standard headings, real text only: the format ATS readers handle best.
const FONT = 'Calibri';
const run = (text: string, o: { bold?: boolean; size?: number; color?: string } = {}) => new TextRun({ text, font: FONT, size: o.size ?? 21, bold: o.bold, color: o.color });
const heading = (t: string) => new Paragraph({ spacing: { before: 240, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: '053B50', space: 2 } }, children: [run(t.toUpperCase(), { bold: true, size: 22, color: '053B50' })] });
const para = (t: string) => new Paragraph({ spacing: { after: 80 }, children: [run(t)] });
const bullet = (t: string) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [run(t)] });

export async function cvDocx(c: Extracted) {
  const contact = [c.location, c.phone, c.email, c.linkedin].filter(Boolean).join('  |  ');
  const kids: Paragraph[] = [
    new Paragraph({ alignment: AlignmentType.LEFT, children: [run(c.name || 'Your Name', { bold: true, size: 36, color: '04222F' })] }),
    ...(c.headline ? [new Paragraph({ children: [run(c.headline, { size: 24, color: '00728F' })] })] : []),
    ...(contact ? [new Paragraph({ spacing: { after: 120 }, children: [run(contact, { size: 20 })] })] : [])
  ];
  if (c.summary) kids.push(heading('Professional Summary'), para(c.summary));
  if (c.skills.length) kids.push(heading('Core Skills'), para(c.skills.join(' • ')));
  if (c.experience.length) {
    kids.push(heading('Work Experience'));
    for (const j of c.experience) {
      kids.push(new Paragraph({ spacing: { before: 120 }, children: [run(j.title, { bold: true }), run(j.company ? `, ${j.company}` : '')] }));
      const meta = [j.location, [j.start, j.end].filter(Boolean).join(' – ')].filter(Boolean).join('  |  ');
      if (meta) kids.push(new Paragraph({ spacing: { after: 60 }, children: [run(meta, { size: 19, color: '4A6571' })] }));
      for (const b of j.bullets) kids.push(bullet(b));
    }
  }
  if (c.education.length) { kids.push(heading('Education')); for (const e of c.education) kids.push(para([e.qualification, e.institution, e.year].filter(Boolean).join(', '))); }
  if (c.certifications.length) { kids.push(heading('Certifications')); for (const x of c.certifications) kids.push(bullet(x)); }
  if (c.languages.length) kids.push(heading('Languages'), para(c.languages.join(', ')));
  const doc = new Document({ creator: 'JobFinder by AiFundi', title: `${c.name} CV`, sections: [{ properties: { page: { margin: { top: 900, bottom: 900, left: 1000, right: 1000 } } }, children: kids }] });
  return Packer.toBuffer(doc);
}
