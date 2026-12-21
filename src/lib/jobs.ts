import 'server-only';
import type { FoundJob, Wants } from './types';

// Where jobs come from. Each source is optional and fails quietly, so one broken site never stops a search.
//  - Firecrawl web search (FIRECRAWL_API_KEY): the whole web, including LinkedIn Jobs, Indeed, PNet, Careers24, Glassdoor and company sites.
//  - Adzuna (ADZUNA_APP_ID + ADZUNA_APP_KEY): a large job index in 19 countries, South Africa included.
//  - Remotive and Arbeitnow: free public job boards, no key needed.
const UA = { 'User-Agent': 'JobFinder by AiFundi (+https://jobfinder.aifundi.io)' };
const strip = (h: string) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
async function get(url: string, init: RequestInit = {}, ms = 20000) {
  const r = await fetch(url, { ...init, headers: { ...UA, ...(init.headers ?? {}) }, signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`${new URL(url).host} ${r.status}`);
  return r.json();
}

const BOARDS = ['linkedin.com/jobs', 'indeed.com', 'glassdoor.com', 'pnet.co.za', 'careers24.com', 'careerjunction.co.za', 'jobmail.co.za', 'weworkremotely.com', 'wellfound.com', 'remoteok.com'];
export function queries(w: Wants) {
  const roles = w.roles.slice(0, 3), where = w.mode === 'remote' ? 'remote' : w.location, out: string[] = [];
  for (const r of roles) {
    out.push(`"${r}" job ${where} apply`);
    if (w.mode === 'remote' || w.mode === 'any') out.push(`"${r}" remote job hiring`);
  }
  if (roles[0]) out.push(`${roles[0]} vacancy ${w.location} ${w.countries}`.trim());
  return [...new Set(out)].slice(0, 6);
}

/** Firecrawl web search for a list of queries. `month` keeps results to the last month. */
export async function webSearch(qs: string[], month = true, limit = 10): Promise<FoundJob[]> {
  const key = (process.env.FIRECRAWL_API_KEY ?? '').trim().replace(/^Bearer\s+/i, ''); if (!key || !qs.length) return [];
  const all = await Promise.allSettled(qs.map(query => get('https://api.firecrawl.dev/v2/search', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, limit, sources: [{ type: 'web' }], ...(month ? { tbs: 'qdr:m' } : {}), ignoreInvalidURLs: true })
  }, 45000)));
  const out: FoundJob[] = [];
  for (const r of all) {
    if (r.status !== 'fulfilled') { console.error('firecrawl', r.reason?.message); continue; }
    const items = Array.isArray(r.value?.data) ? r.value.data : r.value?.data?.web ?? [];
    for (const it of items) {
      if (!it?.url || !/^https?:/.test(it.url)) continue;
      const host = new URL(it.url).hostname.replace(/^www\./, '');
      out.push({ url: it.url, title: strip(it.title || '').replace(/\s*[|–-]\s*(LinkedIn|Indeed.*|Glassdoor|PNet|Careers24).*$/i, '').slice(0, 160) || 'Job advert', company: '', location: '', mode: /remote/i.test(`${it.title} ${it.description}`) ? 'Remote' : '', source: host, snippet: strip(it.description || '').slice(0, 600), posted: '' });
    }
  }
  if (!out.length) console.error('firecrawl: no results for', qs.length, 'queries');
  return out;
}
const firecrawl = (w: Wants) => webSearch(queries(w));

const ADZUNA = new Set(['gb', 'us', 'za', 'au', 'ca', 'de', 'fr', 'in', 'it', 'nl', 'nz', 'pl', 'sg', 'at', 'be', 'br', 'ch', 'es', 'mx']);
const COUNTRY: Record<string, string> = { 'south africa': 'za', 'united kingdom': 'gb', uk: 'gb', england: 'gb', 'united states': 'us', usa: 'us', australia: 'au', canada: 'ca', germany: 'de', france: 'fr', india: 'in', italy: 'it', netherlands: 'nl', 'new zealand': 'nz', poland: 'pl', singapore: 'sg', austria: 'at', belgium: 'be', brazil: 'br', switzerland: 'ch', spain: 'es', mexico: 'mx' };
export function countryCodes(w: Wants) {
  const text = `${w.countries} ${w.location}`.toLowerCase(), set = new Set<string>();
  for (const [k, v] of Object.entries(COUNTRY)) if (text.includes(k)) set.add(v);
  if (/johannesburg|cape town|durban|pretoria|gauteng|sandton|port elizabeth|gqeberha|bloemfontein|centurion|midrand/.test(text)) set.add('za');
  return [...set].filter(c => ADZUNA.has(c)).slice(0, 3);
}
export async function adzuna(w: Wants): Promise<FoundJob[]> {
  const id = process.env.ADZUNA_APP_ID, key = process.env.ADZUNA_APP_KEY; if (!id || !key) return [];
  const codes = countryCodes(w); if (!codes.length) codes.push('za');
  const calls = codes.flatMap(c => w.roles.slice(0, 2).map(r => ({ c, r })));
  const all = await Promise.allSettled(calls.map(({ c, r }) => get(`https://api.adzuna.com/v1/api/jobs/${c}/search/1?${new URLSearchParams({ app_id: id, app_key: key, what: r, results_per_page: '20', max_days_old: '30', ...(w.mode !== 'remote' && w.location && c === codes[0] ? { where: w.location.split(',')[0] } : {}) })}`)));
  return all.flatMap(r => r.status === 'fulfilled' ? (r.value.results ?? []).map((j: any) => ({ url: j.redirect_url, title: strip(j.title ?? ''), company: j.company?.display_name ?? '', location: j.location?.display_name ?? '', mode: /remote/i.test(j.title + j.description) ? 'Remote' : '', source: 'Adzuna', snippet: strip(j.description ?? '').slice(0, 600), posted: (j.created ?? '').slice(0, 10) })) : []);
}

export async function remotive(w: Wants): Promise<FoundJob[]> {
  if (w.mode !== 'remote' && w.mode !== 'any') return [];
  const all = await Promise.allSettled(w.roles.slice(0, 3).map(r => get(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(r)}&limit=20`)));
  return all.flatMap(r => r.status === 'fulfilled' ? (r.value.jobs ?? []).map((j: any) => ({ url: j.url, title: j.title, company: j.company_name ?? '', location: j.candidate_required_location || 'Remote', mode: 'Remote', source: 'Remotive', snippet: strip(j.description ?? '').slice(0, 600), posted: (j.publication_date ?? '').slice(0, 10) })) : []);
}

/** Himalayas: a free remote-only job board with a search API. */
export async function himalayas(roles: string[]): Promise<FoundJob[]> {
  const all = await Promise.allSettled(roles.slice(0, 2).map(r => get(`https://himalayas.app/jobs/api/search?q=${encodeURIComponent(r)}`)));
  return all.flatMap(r => r.status === 'fulfilled' ? (r.value.jobs ?? []).slice(0, 20).map((j: any) => ({ url: j.applicationLink || j.guid, title: strip(j.title ?? ''), company: j.companyName ?? '', location: Array.isArray(j.locationRestrictions) && j.locationRestrictions.length ? `Remote (${j.locationRestrictions.slice(0, 3).join(', ')})` : 'Remote, worldwide', mode: 'Remote', source: 'Himalayas', snippet: strip(j.excerpt || j.description || '').slice(0, 600), posted: j.pubDate ? new Date(Number(j.pubDate) * 1000).toISOString().slice(0, 10) : '' })) : []);
}

/** Jobicy: a free remote-only job board. Its search is by tag (a word from the job title). */
export async function jobicy(roles: string[]): Promise<FoundJob[]> {
  const tags = [...new Set(roles.slice(0, 2).map(r => r.toLowerCase().replace(/[^a-z ]/g, '').trim()).filter(Boolean))];
  const all = await Promise.allSettled(tags.map(t => get(`https://jobicy.com/api/v2/remote-jobs?count=20&tag=${encodeURIComponent(t)}`)));
  return all.flatMap(r => r.status === 'fulfilled' ? (r.value.jobs ?? []).map((j: any) => ({ url: j.url, title: strip(j.jobTitle ?? ''), company: j.companyName ?? '', location: j.jobGeo ? `Remote (${j.jobGeo})` : 'Remote', mode: 'Remote', source: 'Jobicy', snippet: strip(j.jobExcerpt || j.jobDescription || '').slice(0, 600), posted: (j.pubDate ?? '').slice(0, 10) })) : []);
}

export async function arbeitnow(w: Wants): Promise<FoundJob[]> {
  // A Europe-focused board: use it for remote searches, or when the person names Europe.
  const europe = /germany|europe|netherlands|austria|switzerland|berlin|munich/i.test(`${w.countries} ${w.location}`);
  if (!europe && w.mode !== 'remote' && w.mode !== 'any') return [];
  try {
    const d = await get('https://www.arbeitnow.com/api/job-board-api');
    const roleWords = w.roles.flatMap(r => r.toLowerCase().split(/\s+/)).filter(x => x.length > 3);
    return (d.data ?? []).filter((j: any) => roleWords.some(x => j.title.toLowerCase().includes(x)) && (europe ? (w.mode !== 'remote' || j.remote) : j.remote))
      .slice(0, 20).map((j: any) => ({ url: j.url, title: j.title, company: j.company_name ?? '', location: j.location ?? '', mode: j.remote ? 'Remote' : '', source: 'Arbeitnow', snippet: strip(j.description ?? '').slice(0, 600), posted: j.created_at ? new Date(j.created_at * 1000).toISOString().slice(0, 10) : '' }));
  } catch { return []; }
}

export const sourcesOn = () => ({ firecrawl: !!process.env.FIRECRAWL_API_KEY, adzuna: !!(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY), remotive: true, arbeitnow: true });

export async function findJobs(w: Wants): Promise<FoundJob[]> {
  const parts = await Promise.all([firecrawl(w), adzuna(w), remotive(w), arbeitnow(w)].map(p => p.catch(() => [] as FoundJob[])));
  const seen = new Set<string>(), out: FoundJob[] = [];
  for (const j of parts.flat()) {
    const k = j.url.split('#')[0].replace(/[?&]utm_[^&]+/g, '');
    if (!j.url || seen.has(k) || !j.title) continue;
    if (/\/(search|jobs\/?$|q-)|courses?|salary|salaries|blog|news|how-to/i.test(new URL(j.url).pathname) && j.source !== 'Adzuna') continue;
    seen.add(k); out.push(j);
  }
  return out.slice(0, 120);
}
