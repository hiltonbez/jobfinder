import 'server-only';
import { one, q } from './db';
import { answerAsk, planAsk } from './ai';
import { adzuna, arbeitnow, himalayas, jobicy, remotive, webSearch } from './jobs';
import { boardQueries, fits, ruleText, type Where } from './where';
import type { AskPlan, AskResult, FoundJob, Wants } from './types';

/** Runs a question as a web search, has the AI answer it, and stores the result. Returns the new ask's id.
 *  `where` is the person's own choice of remote, hybrid or office and the place; it decides which sites are searched
 *  and which results are kept (see where.ts). Searches saved before that choice existed pass none and search as before. */
export async function runAsk(userId: string, question: string, briefId: string | null = null, where?: Where) {
  const p = await one('select wants from profiles where user_id=$1', [userId]), w: Partial<Wants> = p?.wants ?? {};
  const plan: AskPlan & { rule?: string } = await planAsk(userId, question, w, where);
  const fixed: Where = where ?? { mode: 'any', location: plan.location };
  const roles = plan.roles.length ? plan.roles : w.roles ?? [];
  const wants = { ...w, roles, location: plan.location, countries: plan.countries, mode: plan.mode } as Wants;
  const safe = (x: Promise<FoundJob[]>) => x.catch(() => [] as FoundJob[]);
  const remote = plan.mode === 'remote' && roles.length > 0;
  // The job sites that fit the rule, then a few of the AI's own searches (which were told the same rule).
  const qs = [...new Set([...boardQueries(roles, fixed), ...plan.queries.slice(0, fixed.mode === 'any' ? 6 : 3)])].slice(0, 12);
  let found = (await Promise.all([
    safe(webSearch(qs, true, fixed.mode === 'any' ? 8 : 6)),
    roles.length && plan.mode !== 'remote' ? safe(adzuna(wants)) : [],
    remote ? safe(remotive(wants)) : [], remote ? safe(himalayas(roles)) : [], remote ? safe(jobicy(roles)) : [], remote ? safe(arbeitnow(wants)) : []
  ])).flat();
  if (found.length < 5) found = found.concat(await safe(webSearch(qs.slice(0, 4), false, 8)));
  const seen = new Set<string>();
  found = found.filter(j => { const k = j.url.split('#')[0]; if (!j.title || seen.has(k)) return false; seen.add(k); return fits(j, fixed); });
  plan.rule = ruleText(fixed);
  const { data, by } = await answerAsk(userId, question, plan, found);
  const results: AskResult[] = data.items.slice(0, 30).map(x => ({ ...found[x.n], score: x.score, why: x.why }));
  const row = await one('insert into asks(user_id,question,plan,answer,tips,results,by,brief_id) values($1,$2,$3,$4,$5,$6,$7,$8) returning id',
    [userId, question, JSON.stringify(plan), data.answer, JSON.stringify(data.tips), JSON.stringify(results), by, briefId]);
  return { id: row!.id as string, results, answer: data.answer };
}

/** Puts one search result into the person's job list (as saved) and returns its job id. */
export async function keepResult(userId: string, askId: string, n: number) {
  const a = await one('select results from asks where id=$1 and user_id=$2', [askId, userId]);
  const j: AskResult | undefined = a?.results?.[n]; if (!j) return null;
  const had = await one('select id from jobs where user_id=$1 and url=$2', [userId, j.url]); if (had) return had.id as string;
  const r = await one(`insert into jobs(user_id,url,title,company,location,mode,source,snippet,posted,score,why,status) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'saved') returning id`,
    [userId, j.url, j.title, j.company, j.location, j.mode, j.source, j.snippet, j.posted, j.score, j.why]);
  return r!.id as string;
}
export { q };
