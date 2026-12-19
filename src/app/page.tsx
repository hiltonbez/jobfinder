import Link from 'next/link';
import { Foot, Top } from '@/components/top';

const FAQ = [
  ['Is JobFinder really free?', 'Yes. JobFinder is free to use and its code is open source. There are no adverts and we never sell your details.'],
  ['What is an ATS-ready CV?', 'Most companies use an Applicant Tracking System (ATS) to read CVs before a person does. An ATS-ready CV uses one plain column, standard headings and the keywords employers search for, so your CV is read correctly and ranks well.'],
  ['Where do the jobs come from?', 'JobFinder searches across the web, including job boards such as LinkedIn Jobs, Indeed, PNet, Careers24 and Glassdoor, remote-job boards and company career pages. Every result links to the original advert, where you apply.'],
  ['Does it work outside South Africa?', 'Yes. Tell JobFinder which countries you want, or choose remote work, and it searches globally.'],
  ['Can JobFinder change my LinkedIn profile for me?', 'LinkedIn does not allow other apps to edit your profile, and logging in on your behalf would put your account at risk. Instead JobFinder writes ready-to-paste text for each section and opens the right LinkedIn page, so each change takes seconds.'],
  ['What happens to my CV?', 'Your CV file is read in memory and not stored. We keep the text so you can update your CV later, and you can delete your account and everything in it at any time.']
];

export const dynamic = 'force-static';
export default function Home() {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'JobFinder by AiFundi', url: 'https://jobfinder.aifundi.io', applicationCategory: 'BusinessApplication', operatingSystem: 'Any (web browser)', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'ZAR' }, description: 'Free AI job search tool: ATS-ready CV, LinkedIn profile review and matching jobs from across the web.', publisher: { '@type': 'Organization', name: 'AiFundi', url: 'https://aifundi.io' }, license: 'https://opensource.org/licenses/MIT' },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'VideoObject', name: 'How to use JobFinder by AiFundi', description: 'A narrated walkthrough: create a free account, upload your CV, get an ATS-ready CV, improve your LinkedIn profile and find matching jobs.', thumbnailUrl: 'https://jobfinder.aifundi.io/video/jobfinder-how-to.jpg', contentUrl: 'https://jobfinder.aifundi.io/video/jobfinder-how-to.mp4', embedUrl: 'https://jobfinder.aifundi.io/#video', uploadDate: '2026-12-19', duration: 'PT1M38S', publisher: { '@type': 'Organization', name: 'AiFundi', url: 'https://aifundi.io' } },
    { '@context': 'https://schema.org', '@type': 'HowTo', name: 'How to find a job with JobFinder', step: ['Create a free account', 'Upload your CV and LinkedIn profile', 'Answer a few questions about the work you want', 'Download your ATS-ready CV', 'Update LinkedIn with the suggested text', 'Review matching jobs and apply'].map((t, i) => ({ '@type': 'HowToStep', position: i + 1, name: t })) }
  ];
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <Top pub />
    <main>
      <section className="hero"><div className="wrap stack-lg">
        <span className="kicker">Free · Open source · Made in South Africa</span>
        <h1>Find work faster with a free AI job coach</h1>
        <p>Upload your CV once. JobFinder makes it ATS-ready, tells you exactly what to fix on LinkedIn, and searches the web for jobs that fit you, locally, remote or abroad.</p>
        <div className="row"><Link href="/signup" className="btn">Start free, no card needed</Link><a href="#video" className="btn line">Watch how it works</a></div>
      </div></section>

      <section className="section" id="how"><div className="wrap stack-lg">
        <div className="stack"><h2>How JobFinder works</h2><p className="note">Five short steps. Most people are done in ten minutes.</p></div>
        <ol className="grid g3" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {[
            ['Upload your CV and LinkedIn', 'Add your CV as a PDF or Word file and your LinkedIn profile. You choose what JobFinder may read.'],
            ['Tell us what you want', 'Job titles, where you live, remote or hybrid, your skills, salary and your dream job.'],
            ['Get an ATS-ready CV', 'See your ATS score before and after, and download a clean Word CV that recruiters’ systems can read.'],
            ['Fix your LinkedIn', 'A new headline, About section and skills, written for you. Copy, paste, done.'],
            ['Get matched jobs', 'JobFinder searches job boards and company sites worldwide and scores each job against your profile.']
          ].map(([t, d], i) => <li key={t} className="card stack"><span className="step-n">{i + 1}</span><h3>{t}</h3><p className="dim">{d}</p></li>)}
        </ol>
        <figure className="stack" style={{ margin: 0 }} id="video">
          <h3>Watch the 2-minute walkthrough</h3>
          <video controls preload="none" playsInline poster="/video/jobfinder-how-to.jpg" width={1280} height={720} style={{ width: '100%', height: 'auto', borderRadius: 16, border: '1px solid var(--line)', background: 'var(--petrol)' }} aria-label="How to use JobFinder, a narrated walkthrough">
            <source src="/video/jobfinder-how-to.mp4" type="video/mp4" />
            <a href="/video/jobfinder-how-to.mp4">Download the JobFinder walkthrough video</a>
          </video>
          <figcaption className="dim small">Sign up, upload your CV, get an ATS-ready CV, fix your LinkedIn and see matched jobs.</figcaption>
        </figure>
      </div></section>

      <section className="section alt"><div className="wrap grid g2" style={{ alignItems: 'center' }}>
        <div className="stack"><h2>Built for people looking for work</h2>
          <p className="note">Losing a job is hard enough. JobFinder does the slow parts for you: rewriting your CV for applicant tracking systems, keeping your LinkedIn sharp and checking hundreds of job adverts so you only read the ones that fit.</p>
          <ul className="stack dim" style={{ paddingLeft: 20 }}>
            <li>Never invents experience: it only rewords what you have done.</li>
            <li>Works for every kind of job, from call centre and retail to engineering and management.</li>
            <li>Searches South Africa, Africa and the world, or remote only.</li>
          </ul>
        </div>
        <div className="card stack" aria-label="Example result">
          <div className="row between"><b>ATS readiness</b><span className="dim small">Example</span></div>
          <div className="row"><span className="score">46</span><span className="dim">→</span><span className="score hi">91</span><span className="dim small">after the rewrite</span></div>
          <div className="bar" aria-hidden="true"><i style={{ width: '91%' }} /></div>
          <hr style={{ border: 0, borderTop: '1px solid var(--line)', width: '100%' }} />
          <div className="row"><span className="score hi">92</span><div><b>Digital Marketing Manager</b><p className="dim small">Johannesburg · Hybrid · “Your Google Ads work fits this role closely.”</p></div></div>
        </div>
      </div></section>

      <section className="section"><div className="wrap narrow stack-lg faq">
        <h2>Questions</h2>
        <div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        <div className="row"><Link href="/signup" className="btn">Create your free account</Link></div>
      </div></section>
    </main>
    <Foot />
  </>;
}
