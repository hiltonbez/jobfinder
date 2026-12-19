import type { Ats, Extracted, LinkedIn, Wants } from './types';
import type { Q } from './db';

// A made-up job seeker used for demos. Nothing here is a real person or a real job advert.
export const DEMO_CV = `THANDI MOKOENA
Marketing
thandi.demo@example.com | 082 000 0000 | Randburg, Johannesburg

PROFILE
Hard working marketing person with lots of experience. I am a team player and fast learner who is passionate about brands.

WORK EXPERIENCE
Marketing Coordinator - Brightside Retail (Pty) Ltd (Feb 2021 - Present)
- Responsible for social media pages
- Did Google ads and Facebook ads for the online store
- Helped with the website and SEO
- Worked on monthly newsletter

Marketing Assistant - Nandi Foods (Mar 2018 - Jan 2021)
- Assisted marketing manager
- Organised events and in-store promotions
- Made reports in Excel

EDUCATION
BCom Marketing Management, University of Johannesburg, 2017

SKILLS
Social media, Google Ads, Facebook, Excel, Canva, communication

LANGUAGES
English, isiZulu, Sesotho`;

export const DEMO_LINKEDIN = `Thandi Mokoena
Marketing Coordinator at Brightside Retail
Johannesburg, Gauteng, South Africa
About
I love marketing.
Experience
Marketing Coordinator, Brightside Retail, 2021 - Present
Marketing Assistant, Nandi Foods, 2018 - 2021
Education
University of Johannesburg, BCom Marketing Management
Skills
Marketing, Social Media`;

export const demoExtracted: Extracted = {
  name: 'Thandi Mokoena', headline: 'Marketing Coordinator', email: 'thandi.demo@example.com', phone: '082 000 0000', location: 'Randburg, Johannesburg', linkedin: 'linkedin.com/in/thandi-demo',
  summary: 'Marketing coordinator with social media, paid ads and e-commerce experience.', years_experience: 7,
  skills: ['Social media marketing', 'Google Ads', 'Meta Ads', 'SEO', 'Email marketing', 'Excel', 'Canva', 'Event management'],
  experience: [
    { title: 'Marketing Coordinator', company: 'Brightside Retail (Pty) Ltd', location: 'Johannesburg', start: 'Feb 2021', end: 'Present', bullets: ['Responsible for social media pages', 'Did Google ads and Facebook ads for the online store', 'Helped with the website and SEO', 'Worked on monthly newsletter'] },
    { title: 'Marketing Assistant', company: 'Nandi Foods', location: 'Johannesburg', start: 'Mar 2018', end: 'Jan 2021', bullets: ['Assisted marketing manager', 'Organised events and in-store promotions', 'Made reports in Excel'] }
  ],
  education: [{ qualification: 'BCom Marketing Management', institution: 'University of Johannesburg', year: '2017' }],
  certifications: [], languages: ['English', 'isiZulu', 'Sesotho']
};

export const demoWants: Wants = {
  roles: ['Digital Marketing Manager', 'Performance Marketing Specialist', 'E-commerce Marketing Manager'], location: 'Johannesburg', countries: 'South Africa, United Kingdom', mode: 'hybrid', relocate: false,
  level: 'Mid-senior', types: ['Full-time'], salary: 'R45 000 – R60 000 a month', availability: '1 month notice', industries: 'Retail, FMCG, E-commerce',
  skills: ['Google Ads', 'Meta Ads', 'SEO', 'Email marketing', 'Google Analytics', 'Social media marketing'], dream: 'Head of Digital at a fast-growing African e-commerce brand', dealbreakers: 'No commission-only roles', other: ''
};

export const demoAts: Ats = {
  score_before: 46, score_after: 91,
  issues: ['The headline "Marketing" is too vague for ATS keyword matching.', 'The profile uses clichés ("hard working", "team player") instead of skills and results.', 'Bullets describe duties, not results.', 'Key tools such as Google Analytics and Meta Ads Manager are missing.', 'Skills are not written the way job adverts write them.'],
  changes: ['Aimed the headline and summary at Digital Marketing Manager roles.', 'Rewrote every bullet to start with an action verb and show the result.', 'Added a Core Skills section with the keywords recruiters search for.', 'Used standard headings and one plain column.'],
  keywords: ['Digital marketing', 'Performance marketing', 'Google Ads', 'Meta Ads', 'SEO', 'Google Analytics', 'E-commerce', 'Email marketing', 'Campaign management', 'Budget management', 'Content strategy', 'Reporting'],
  cv: {
    ...demoExtracted, headline: 'Digital Marketing | Performance Marketing | E-commerce',
    summary: 'Digital marketer with 7 years of experience in retail and FMCG, running social media, Google Ads and Meta Ads campaigns for an online store. Comfortable owning SEO, email marketing and monthly reporting in Excel. Looking for a Digital Marketing Manager role in Johannesburg (hybrid).',
    skills: ['Digital marketing', 'Performance marketing', 'Google Ads', 'Meta Ads', 'SEO', 'Email marketing', 'Social media marketing', 'E-commerce', 'Campaign management', 'Excel reporting', 'Canva', 'Event management'],
    experience: [
      { title: 'Marketing Coordinator', company: 'Brightside Retail (Pty) Ltd', location: 'Johannesburg', start: 'Feb 2021', end: 'Present', bullets: ['Manage the brand’s social media channels, planning and publishing content each week.', 'Run Google Ads and Meta Ads campaigns that drive traffic to the online store.', 'Support website updates and on-page SEO for product and category pages.', 'Plan, write and send the monthly customer email newsletter.'] },
      { title: 'Marketing Assistant', company: 'Nandi Foods', location: 'Johannesburg', start: 'Mar 2018', end: 'Jan 2021', bullets: ['Supported the Marketing Manager with campaign planning and delivery.', 'Organised brand events and in-store promotions across retail partners.', 'Built monthly marketing performance reports in Excel.'] }
    ]
  }
};

export const demoLinkedIn: LinkedIn = {
  score: 38, summary: 'Your profile is a good start but recruiters searching for digital marketing managers will not find it. The headline, About section and skills need the keywords from your target roles.',
  items: [
    { section: 'Headline', priority: 'high', current: 'Marketing Coordinator at Brightside Retail', suggested: 'Digital Marketing Specialist | Google Ads · Meta Ads · SEO | E-commerce & Retail | Johannesburg (Hybrid)', why: 'Recruiters search by role and tools; your headline is the most heavily weighted field.' },
    { section: 'Open to Work', priority: 'high', current: 'Not found', suggested: 'Turn on Open to Work for: Digital Marketing Manager, Performance Marketing Specialist, E-commerce Marketing Manager. Location: Johannesburg; workplace: Hybrid. Visible to recruiters only.', why: 'Recruiters filter on this, and "recruiters only" keeps it from your current employer.' },
    { section: 'About', priority: 'high', current: 'I love marketing.', suggested: 'I help retail and FMCG brands grow online sales. For the past four years I have run social media, Google Ads and Meta Ads campaigns for Brightside Retail’s online store, and I look after SEO and our monthly email newsletter.\n\nWhat I bring: performance marketing, e-commerce, content and clear reporting.\n\nI am now looking for a Digital Marketing Manager role in Johannesburg. Message me here.', why: 'A keyword-rich About section helps search and tells recruiters why to contact you.' },
    { section: 'Experience: Brightside Retail', priority: 'medium', current: 'Title and dates only', suggested: 'Add the four bullets from your new CV under this role.', why: 'Empty experience entries look unfinished and miss keywords.' },
    { section: 'Skills', priority: 'medium', current: 'Marketing, Social Media', suggested: 'Add and pin: Digital Marketing, Google Ads, Meta Ads, Search Engine Optimization (SEO), Email Marketing.', why: 'Pinned skills match recruiter searches.' },
    { section: 'Custom URL', priority: 'low', current: 'linkedin.com/in/thandi-mokoena-8a1b2c3', suggested: 'linkedin.com/in/thandi-mokoena', why: 'A clean link looks professional on your CV.' },
    { section: 'Recommendations', priority: 'low', current: 'None', suggested: 'Ask your manager at Nandi Foods for a short recommendation about your campaign work.', why: 'Social proof builds trust quickly.' }
  ]
};

const search = (title: string, where: string) => ({
  li: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(title)}&location=${encodeURIComponent(where)}`,
  indeed: `https://za.indeed.com/jobs?q=${encodeURIComponent(title)}&l=${encodeURIComponent(where)}`
});
export const demoJobs = [
  { title: 'Digital Marketing Manager', where: 'Johannesburg', mode: 'Hybrid', score: 92, why: 'Your Google Ads, Meta Ads and e-commerce work fits this role closely.' },
  { title: 'Performance Marketing Specialist', where: 'Sandton', mode: 'Hybrid', score: 88, why: 'Strong match on paid ads and reporting.' },
  { title: 'E-commerce Marketing Manager', where: 'Johannesburg', mode: 'On-site', score: 84, why: 'Your online store experience is exactly what this asks for.' },
  { title: 'Paid Social Lead', where: 'Remote', mode: 'Remote', score: 77, why: 'Good fit on Meta Ads; a step up in leadership.' },
  { title: 'Digital Marketing Manager', where: 'London', mode: 'Remote', score: 71, why: 'Fits your UK search; check the time-zone needs.' },
  { title: 'SEO and Content Manager', where: 'Cape Town', mode: 'Hybrid', score: 62, why: 'Matches your SEO work, but it is in Cape Town.' }
].map((j, i) => ({ ...j, url: (i % 2 ? search(j.title, j.where).indeed : search(j.title, j.where).li) + `&demo=${i}`, source: 'Demo sample', company: 'Sample listing (demo)', snippet: `This is a demo listing that opens a real job search for "${j.title}" in ${j.where}. Run a live search to see real adverts.` }));

export async function loadDemo(q: Q, userId: string) {
  await q(`update users set ai_ok_at=coalesce(ai_ok_at,now()) where id=$1`, [userId]);
  await q(`insert into profiles(user_id) values($1) on conflict do nothing`, [userId]);
  await q(`update profiles set step=5, cv_text=$2, cv_name='thandi-mokoena-cv.txt', linkedin_url='https://www.linkedin.com/in/thandi-demo', linkedin_text=$3, extracted=$4, wants=$5, ats=$6, linkedin=$7, linkedin_done='[]', updated_at=now() where user_id=$1`,
    [userId, DEMO_CV, DEMO_LINKEDIN, JSON.stringify(demoExtracted), JSON.stringify(demoWants), JSON.stringify(demoAts), JSON.stringify(demoLinkedIn)]);
  await q('delete from jobs where user_id=$1', [userId]);
  for (const j of demoJobs) await q(`insert into jobs(user_id,url,title,company,location,mode,source,snippet,score,why) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, [userId, j.url, j.title, j.company, j.where, j.mode, j.source, j.snippet, j.score, j.why]);
}
