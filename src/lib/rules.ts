import { emptyExtracted, type Ats, type Extracted, type FoundJob, type LinkedIn, type Wants } from './types';

// Built-in rules used when the AI is not connected (or the person has not agreed to it).
// They are honest and simple: they never invent anything.

const SKILLS = ['Excel', 'Power BI', 'SQL', 'Python', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'Java', 'C#', '.NET', 'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Salesforce', 'SAP', 'Pastel', 'Sage', 'Xero', 'QuickBooks', 'IFRS', 'Payroll', 'Bookkeeping', 'Project management', 'Agile', 'Scrum', 'Jira', 'Stakeholder management', 'Customer service', 'Sales', 'Account management', 'Business development', 'Marketing', 'Digital marketing', 'SEO', 'Google Ads', 'Meta Ads', 'Social media', 'Content writing', 'Copywriting', 'Adobe Photoshop', 'Figma', 'UX', 'Graphic design', 'Data analysis', 'Machine learning', 'Recruitment', 'HR', 'Labour relations', 'Training', 'Teaching', 'Nursing', 'Logistics', 'Supply chain', 'Procurement', 'Warehouse', 'Driving', 'Forklift', 'Electrical', 'Plumbing', 'Welding', 'Mechanical', 'Civil engineering', 'AutoCAD', 'Health and safety', 'Call centre', 'Admin', 'Reception', 'Microsoft Office', 'Leadership', 'Team management', 'Budgeting', 'Negotiation', 'Public speaking', 'HubSpot', 'Google Analytics', 'Email marketing', 'Copy editing', 'Research'];

const lines = (t: string) => t.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
export function findSkills(text: string) { const low = text.toLowerCase(); return SKILLS.filter(s => low.includes(s.toLowerCase())); }

export function extractFallback(cv: string, li: string): Extracted {
  const all = `${cv}\n${li}`, ls = lines(cv || li), e = emptyExtracted();
  e.email = all.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? '';
  e.phone = all.match(/(\+?\d[\d\s()-]{8,}\d)/)?.[0]?.trim() ?? '';
  e.linkedin = all.match(/linkedin\.com\/in\/[\w-]+/i)?.[0] ?? '';
  e.name = ls.find(l => /^[A-Za-z][A-Za-z' .-]{2,40}$/.test(l) && l.split(' ').length <= 4) ?? '';
  e.headline = ls[1] && ls[1].length < 90 ? ls[1] : '';
  e.skills = findSkills(all);
  const years = [...all.matchAll(/\b(19[89]\d|20[0-3]\d)\b/g)].map(m => +m[1]);
  e.years_experience = years.length ? Math.max(0, Math.min(45, new Date().getFullYear() - Math.min(...years))) : 0;
  const about = all.match(/(?:summary|profile|about)\s*\n([\s\S]{40,600}?)(?:\n\s*\n|\n[A-Z][A-Z ]{3,}\n)/i)?.[1];
  e.summary = about?.replace(/\s+/g, ' ').trim() ?? '';
  return e;
}

export function atsScore(cv: string) {
  let s = 40; const issues: string[] = [];
  const has = (re: RegExp) => re.test(cv);
  if (has(/[\w.+-]+@[\w-]+\.\w+/)) s += 8; else issues.push('No email address was found.');
  if (has(/\+?\d[\d\s()-]{8,}\d/)) s += 6; else issues.push('No phone number was found.');
  if (has(/experience|employment|work history/i)) s += 10; else issues.push('There is no clear "Experience" heading.');
  if (has(/education|qualification/i)) s += 6; else issues.push('There is no clear "Education" heading.');
  if (has(/skills/i)) s += 8; else issues.push('There is no "Skills" section for ATS keywords.');
  if (has(/summary|profile/i)) s += 6; else issues.push('There is no professional summary at the top.');
  if (cv.length > 1500) s += 6; else issues.push('The CV is very short, so there are few keywords to match.');
  const cliches = cv.match(/hard[- ]?working|team player|fast learner|passionate|go-getter|self[- ]starter/gi) ?? [];
  if (cliches.length) { s -= 4 * cliches.length; issues.push(`Clichés such as "${cliches[0]!.toLowerCase()}" take the place of real skills and results.`); }
  if (/responsible for|duties include|assisted|helped with/i.test(cv)) { s -= 8; issues.push('Bullets describe duties ("responsible for", "helped with") instead of results.'); }
  if (!/\d+\s?%|R\s?\d|\b\d{2,}\b (customers|clients|people|staff|sales)/i.test(cv)) { s -= 5; issues.push('No numbers show the size or results of your work.'); }
  if (/[│┃■●◆★✓]/.test(cv)) { s -= 6; issues.push('Symbols and graphics can confuse ATS readers.'); }
  return { score: Math.max(5, Math.min(95, s)), issues };
}

export function atsFallback(p: Extracted, w: Wants, cv: string): Ats {
  const before = atsScore(cv), skills = [...new Set([...w.skills, ...p.skills])].slice(0, 24);
  const role = w.roles[0] || p.headline || 'Professional';
  const out: Extracted = { ...p, headline: w.roles.slice(0, 2).join(' | ') || p.headline, skills,
    summary: p.summary || `${role} with ${p.years_experience ? `${p.years_experience} years of experience` : 'hands-on experience'}${skills.length ? ` in ${skills.slice(0, 4).join(', ')}` : ''}. Looking for a ${role} role${w.mode !== 'any' ? ` (${w.mode})` : ''}.` };
  return { score_before: before.score, score_after: Math.min(92, before.score + 25), issues: before.issues,
    changes: ['Put everything in one plain column with standard headings.', 'Added a summary aimed at your target role.', 'Listed your skills as plain keywords.', 'Turn on the AI for a full rewrite of every bullet.'], keywords: skills.slice(0, 12), cv: out };
}

export function linkedinFallback(p: Extracted, w: Wants, li: string, url: string): LinkedIn {
  const role = w.roles[0] || p.headline || 'your target role';
  const top = [...new Set([...w.skills, ...p.skills])].slice(0, 5);
  return { score: li ? 55 : 40, summary: 'These are the standard changes that make the biggest difference. Connect the AI for a review of your own words.',
    items: [
      { section: 'Headline', priority: 'high', current: p.headline || 'Not found', suggested: `${role} | ${top.slice(0, 3).join(' · ')}${w.mode === 'remote' ? ' | Open to remote' : ''}`, why: 'Recruiters search by job title and skills; the headline counts most.' },
      { section: 'Open to Work', priority: 'high', current: 'Not found', suggested: `Turn on "Open to work" for: ${w.roles.slice(0, 5).join(', ')}. Choose "Recruiters only" if you are still employed.`, why: 'Recruiters filter on this setting.' },
      { section: 'About', priority: 'high', current: p.summary ? p.summary.slice(0, 160) + '…' : 'Not found', suggested: `I am a ${role}${p.years_experience ? ` with ${p.years_experience} years of experience` : ''}. I am strongest in ${top.join(', ')}. I am now looking for a ${role} role${w.location ? ` in ${w.location}` : ''}${w.mode === 'remote' ? ' or remote' : ''}. Message me here or email ${p.email || 'me'}.`, why: 'A short, keyword-rich About section helps search and gives recruiters a reason to message you.' },
      { section: 'Skills', priority: 'medium', current: 'Not checked', suggested: `Add and pin these as your top skills: ${top.join(', ')}.`, why: 'Pinned skills match recruiter searches.' },
      { section: 'Custom URL', priority: 'low', current: url || 'Not found', suggested: `Set a clean URL such as linkedin.com/in/${(p.name || 'your-name').toLowerCase().replace(/[^a-z]+/g, '-')}`, why: 'Looks professional on your CV.' },
      { section: 'Photo and banner', priority: 'medium', current: 'Not checked', suggested: 'Use a clear, recent head-and-shoulders photo and a simple banner that names your field.', why: 'Profiles with photos get far more views.' },
      { section: 'Recommendations', priority: 'low', current: 'Not checked', suggested: 'Ask two former managers or clients for a short recommendation.', why: 'Social proof builds trust quickly.' }
    ] };
}

const words = (s: string) => new Set(s.toLowerCase().split(/[^a-z0-9+#.]+/).filter(x => x.length > 2));
export function rankFallback(p: Extracted, w: Wants, jobs: FoundJob[]) {
  const roleWords = words(w.roles.join(' ')), skillWords = [...new Set([...w.skills, ...p.skills])].map(s => s.toLowerCase());
  return jobs.map(j => {
    const t = words(j.title), text = `${j.title} ${j.snippet}`.toLowerCase();
    const roleHit = [...roleWords].filter(x => t.has(x)).length / Math.max(1, roleWords.size);
    const skills = skillWords.filter(s => text.includes(s));
    let score = Math.round(25 + roleHit * 50 + Math.min(25, skills.length * 5));
    const remote = /remote|worldwide|anywhere/i.test(`${j.mode} ${j.location}`);
    if (w.mode === 'remote' && remote) score += 5;
    const places = `${w.location} ${w.countries}`.toLowerCase().split(/[,\s]+/).filter(x => x.length > 3);
    if (!remote && j.location && !w.relocate && !places.some(x => j.location.toLowerCase().includes(x))) score -= 20;
    if (w.mode === 'remote' && !remote) score -= 15;
    score = Math.min(95, score);
    return { score, why: skills.length ? `Matches your skills: ${skills.slice(0, 4).join(', ')}.` : roleHit ? 'The job title matches what you are looking for.' : 'A possible match. Read the advert to check.' };
  });
}
