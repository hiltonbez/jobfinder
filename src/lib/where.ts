import type { FoundJob } from './types';

// Where a search may look, and which results it may keep. The person picks how they want to work:
//  - remote: only remote jobs, from remote job sites worldwide (no place).
//  - hybrid: South African jobs only; with a place (e.g. Gauteng), only jobs in that province.
//  - onsite (at the office): a place is required, and only jobs in that area are kept.
// The AI also scores results against these rules, but the filter here is the hard line.

export const WORK = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'At the office' } as const;
export type WorkMode = keyof typeof WORK;
/** 'any' is only for searches saved before the work-style choice existed. */
export interface Where { mode: WorkMode | 'any'; location: string }

/** South African provinces, each with its common short names and the towns, cities and suburbs people type. */
const PROVINCES: Record<string, { alias: string[]; places: string[] }> = {
  Gauteng: { alias: ['gauteng', 'gp'], places: ['johannesburg', 'joburg', 'jozi', 'jhb', 'pretoria', 'tshwane', 'sandton', 'midrand', 'centurion', 'randburg', 'roodepoort', 'soweto', 'fourways', 'rosebank', 'bryanston', 'rivonia', 'sunninghill', 'woodmead', 'kempton park', 'benoni', 'boksburg', 'germiston', 'alberton', 'edenvale', 'bedfordview', 'krugersdorp', 'mogale city', 'randfontein', 'vereeniging', 'vanderbijlpark', 'springs', 'brakpan', 'nigel', 'ekurhuleni', 'east rand', 'west rand', 'isando', 'lanseria', 'hatfield', 'menlyn', 'lynnwood', 'irene', 'olifantsfontein', 'tembisa', 'diepsloot', 'lenasia', 'meyerton', 'heidelberg', 'braamfontein', 'parktown', 'illovo', 'melrose', 'northcliff', 'honeydew', 'kyalami', 'waterfall', 'modderfontein', 'or tambo', 'silverton', 'pretoria east', 'akasia', 'soshanguve', 'mamelodi', 'atteridgeville', 'cullinan', 'bronkhorstspruit', 'carletonville', 'westonaria'] },
  'Western Cape': { alias: ['western cape', 'wc'], places: ['cape town', 'stellenbosch', 'paarl', 'bellville', 'durbanville', 'somerset west', 'strand', 'george', 'mossel bay', 'knysna', 'worcester', 'franschhoek', 'wellington', 'hermanus', 'claremont', 'century city', 'sea point', 'green point', 'woodstock', 'observatory', 'tygervalley', 'brackenfell', 'kuils river', 'parow', 'goodwood', 'milnerton', 'table view', 'blouberg', 'khayelitsha', 'mitchells plain', 'muizenberg', 'fish hoek', 'oudtshoorn', 'beaufort west', 'malmesbury', 'saldanha', 'vredenburg', 'plettenberg bay', 'caledon', 'swellendam', 'robertson', 'montague gardens', 'epping', 'pinelands', 'rondebosch', 'constantia', 'tokai'] },
  'KwaZulu-Natal': { alias: ['kwazulu-natal', 'kwazulu natal', 'kzn', 'natal'], places: ['durban', 'pietermaritzburg', 'umhlanga', 'ballito', 'richards bay', 'newcastle', 'pinetown', 'westville', 'hillcrest', 'amanzimtoti', 'ladysmith', 'port shepstone', 'margate', 'empangeni', 'umlazi', 'chatsworth', 'phoenix', 'verulam', 'tongaat', 'la lucia', 'umhlanga rocks', 'kloof', 'stanger', 'kwadukuza', 'estcourt', 'howick', 'vryheid', 'dundee', 'eshowe', 'mtubatuba', 'cato ridge', 'durban north', 'berea', 'morningside', 'glenwood', 'new germany', 'queensburgh', 'mobeni', 'prospecton', 'jacobs'] },
  'Eastern Cape': { alias: ['eastern cape', 'ec'], places: ['gqeberha', 'port elizabeth', 'east london', 'mthatha', 'makhanda', 'grahamstown', 'uitenhage', 'kariega', 'jeffreys bay', 'queenstown', 'komani', 'king williams town', 'qonce', 'bhisho', 'graaff-reinet', 'port alfred', 'humansdorp', 'butterworth', 'nelson mandela bay', 'buffalo city', 'mdantsane', 'aliwal north', 'cradock'] },
  'Free State': { alias: ['free state', 'fs'], places: ['bloemfontein', 'mangaung', 'welkom', 'kroonstad', 'bethlehem', 'sasolburg', 'parys', 'harrismith', 'phuthaditjhaba', 'virginia', 'botshabelo', 'thaba nchu', 'ficksburg'] },
  Limpopo: { alias: ['limpopo'], places: ['polokwane', 'pietersburg', 'tzaneen', 'mokopane', 'thohoyandou', 'lephalale', 'bela-bela', 'musina', 'phalaborwa', 'louis trichardt', 'makhado', 'modimolle', 'giyani', 'burgersfort', 'thabazimbi', 'seshego'] },
  Mpumalanga: { alias: ['mpumalanga'], places: ['mbombela', 'nelspruit', 'emalahleni', 'witbank', 'middelburg', 'secunda', 'standerton', 'ermelo', 'white river', 'hazyview', 'barberton', 'malelane', 'komatipoort', 'lydenburg', 'mashishing', 'bethal', 'piet retief', 'delmas', 'kriel', 'sabie', 'kwamhlanga'] },
  'North West': { alias: ['north west', 'north-west', 'nw'], places: ['rustenburg', 'mahikeng', 'mafikeng', 'potchefstroom', 'klerksdorp', 'brits', 'hartbeespoort', 'lichtenburg', 'vryburg', 'zeerust', 'orkney', 'stilfontein', 'mmabatho', 'sun city', 'madibeng', 'koster', 'wolmaransstad'] },
  'Northern Cape': { alias: ['northern cape', 'nc'], places: ['kimberley', 'upington', 'springbok', 'kuruman', 'de aar', 'kathu', 'postmasburg', 'colesberg', 'calvinia', 'port nolloth', 'alexander bay'] }
};
const SHORT = new Set(['gp', 'wc', 'ec', 'fs', 'nw', 'nc']); // short codes count only when they are the whole answer, not inside other text

/** Matches a word or phrase on its own, not inside a longer word. */
const has = (text: string, w: string) => new RegExp(`(^|[^a-z])${w.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&')}($|[^a-z])`).test(text);

/** The South African province a place is in (the place itself may be the province). */
export function province(location: string): string | null {
  const t = location.toLowerCase().replace(/\s+/g, ' ').trim(); if (!t) return null;
  for (const [name, p] of Object.entries(PROVINCES)) if (p.alias.some(a => SHORT.has(a) ? t === a : has(t, a))) return name;
  for (const [name, p] of Object.entries(PROVINCES)) if (p.places.some(x => has(t, x))) return name;
  return null;
}
// Place names that are also ordinary words, names or places abroad. They still work when someone types them as
// their location, but they never decide that a job advert is in another province.
const AMBIGUOUS = new Set(['george', 'strand', 'wellington', 'springs', 'nigel', 'irene', 'heidelberg', 'hatfield', 'lynnwood', 'silverton', 'waterfall',
  'woodstock', 'claremont', 'observatory', 'epping', 'goodwood', 'robertson', 'phoenix', 'chatsworth', 'glenwood', 'morningside', 'newcastle', 'dundee',
  'margate', 'howick', 'jacobs', 'berea', 'virginia', 'bethlehem', 'butterworth', 'brits', 'springbok', 'koster', 'orkney', 'kimberley', 'queenstown',
  'barberton', 'middelburg', 'parys', 'natal', 'ladysmith']);
const words = (name: string) => [...PROVINCES[name].alias.filter(a => !SHORT.has(a) && !AMBIGUOUS.has(a)), ...PROVINCES[name].places.filter(x => !AMBIGUOUS.has(x))];
/** Provinces whose name or places appear in a piece of text. */
export function provincesIn(text: string) {
  const t = text.toLowerCase(), out = new Set<string>();
  for (const name of Object.keys(PROVINCES)) if (words(name).some(w => has(t, w))) out.add(name);
  return out;
}

// Job sites. site: searches across these, on top of the job APIs.
export const SA_BOARDS = ['pnet.co.za', 'careers24.com', 'careerjunction.co.za', 'za.indeed.com', 'jobmail.co.za', 'za.linkedin.com/jobs', 'gumtree.co.za', 'executiveplacements.com', 'offerzen.com', 'adzuna.co.za'];
export const REMOTE_BOARDS = ['weworkremotely.com', 'remoteok.com', 'remotive.com', 'himalayas.app', 'workingnomads.com', 'jobspresso.co', 'wellfound.com', 'dynamitejobs.com', 'justremote.co', 'jobicy.com'];
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
const onBoard = (h: string, list: string[]) => list.some(b => { const d = b.split('/')[0]; return h === d || h.endsWith(`.${d}`); });
const saHost = (h: string) => h.endsWith('.za') || h.startsWith('za.') || onBoard(h, SA_BOARDS);

const FOREIGN = /\b(united states|usa|u\.s\.|united kingdom|\buk\b|london|manchester|new york|california|texas|canada|toronto|australia|sydney|melbourne|germany|berlin|france|paris|netherlands|amsterdam|ireland|dublin|india|bangalore|philippines|manila|nigeria|lagos|kenya|nairobi|egypt|dubai|uae|saudi|qatar|singapore|europe|emea|latam)\b/i;
const REMOTE_WORDS = /\b(remote|work from home|work-from-home|wfh|home[- ]based|anywhere|fully distributed|telecommute)\b/i;
const NOT_REMOTE = /\b(hybrid|on-?site|in[- ]office|office[- ]based|in the office)\b/i;

/** Hybrid is always South Africa; at the office it is South Africa when the place is (or no place is given). */
export const inSA = (w: Where) => w.mode === 'hybrid' || !w.location || !!province(w.location) || /south africa|\brsa\b|^sa$/i.test(w.location.trim());

/** Plain words for the rule a search follows, shown to the person and given to the AI. */
export function ruleText(w: Where) {
  const prov = province(w.location);
  if (w.mode === 'remote') return 'Remote jobs only, from remote job sites around the world.';
  if (w.mode === 'hybrid') return w.location ? `Hybrid jobs in South Africa only, in ${w.location}${prov && prov.toLowerCase() !== w.location.toLowerCase() ? ` (${prov})` : ''}.` : 'Hybrid jobs in South Africa only.';
  if (w.mode === 'onsite') return `Office and on-site jobs in ${w.location}${prov && prov.toLowerCase() !== w.location.toLowerCase() ? ` (${prov})` : ''} only.`;
  return '';
}

/** Web searches across the job sites that fit the rule. Roles first, most common first. */
export function boardQueries(roles: string[], w: Where, max = 9): string[] {
  const r0 = roles[0]; if (!r0 || w.mode === 'any') return [];
  const out: string[] = [];
  if (w.mode === 'remote') {
    for (const b of REMOTE_BOARDS.slice(0, 6)) out.push(`${r0} remote job site:${b}`);
    for (const r of roles.slice(1, 3)) out.push(`${r} remote job hiring worldwide`);
    out.push(`${r0} fully remote job work from anywhere`);
  } else {
    const prov = province(w.location), sa = inSA(w);
    const where = w.location || 'South Africa', style = w.mode === 'hybrid' ? 'hybrid ' : '';
    if (sa) {
      for (const b of SA_BOARDS.slice(0, 6)) out.push(`${r0} ${style}job ${where} site:${b}`);
      for (const r of roles.slice(1, 3)) out.push(`${r} ${style}vacancy ${where} South Africa`);
      if (prov && prov.toLowerCase() !== where.toLowerCase()) out.push(`${r0} ${style}vacancy ${prov}`);
    } else {
      for (const r of roles.slice(0, 3)) out.push(`${r} job ${where}`, `${r} vacancy ${where} apply`);
    }
  }
  return [...new Set(out.map(x => x.replace(/\s+/g, ' ').trim()))].slice(0, max);
}

/** Whether a result keeps to the person's rule. Unclear results stay in when they come from a fitting site; the AI then scores them. */
export function fits(j: FoundJob, w: Where): boolean {
  if (w.mode === 'any') return true;
  const h = host(j.url), text = `${j.title} ${j.location} ${j.mode} ${j.snippet}`.toLowerCase(), path = j.url.toLowerCase();
  if (w.mode === 'remote') {
    if (onBoard(h, REMOTE_BOARDS) || ['Remotive', 'Himalayas', 'Jobicy', 'Arbeitnow'].includes(j.source)) return !/\bhybrid\b/i.test(`${j.title} ${j.location}`);
    return REMOTE_WORDS.test(`${j.title} ${j.location} ${j.mode}`) || (REMOTE_WORDS.test(text) && !NOT_REMOTE.test(`${j.title} ${j.location}`));
  }
  const want = province(w.location), sa = inSA(w);
  if (sa) {
    const found = provincesIn(`${text} ${path}`), saText = /south africa|\bsa\b|\brsa\b/.test(text) || found.size > 0;
    if (!saHost(h) && !saText && j.source !== 'Adzuna') return false;      // not a South African job
    if (FOREIGN.test(`${j.title} ${j.location}`) && !found.size) return false; // a foreign place named and no SA one
    if (want && found.size && !found.has(want)) return false;               // in another province
    if (w.mode === 'onsite' && /\b(fully remote|100% remote)\b/i.test(text)) return false;
    return true;
  }
  // At the office somewhere outside South Africa: keep results that name the place, or name no place at all.
  const place = w.location.toLowerCase().split(',')[0].trim();
  if (place && text.includes(place)) return true;
  return !provincesIn(text).size && !(saHost(h)) && !/\bremote\b/i.test(j.title);
}
