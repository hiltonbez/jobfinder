import 'server-only';
import { one, q } from './db';
import { answerAsk, planAsk } from './ai';
import { adzuna, remotive, webSearch } from './jobs';
import type { AskResult, FoundJob, Wants } from './types';

/** Runs a question as a web search, has the AI answer it, and stores the result. Returns the new ask's id. */
export async function runAsk(userId: string, question: string, briefId: string | null = null) {
  const p = await one('select wants from profiles where user_id=$1', [userId]), w: Partial<Wants> = p?.wants ?? {};
  const plan = await planAsk(userId, question, w);
  const wants = { ...w, roles: plan.roles.length ? plan.roles : w.roles ?? [], location: plan.location, countries: plan.countries, mode: plan.mode } as Wants;
  const safe = (x: Promise<FoundJob[]>) => x.catch(() => [] as FoundJob[]);
  let found = (await Promise.all([safe(webSearch(plan.queries, true, 8)), wants.roles.length ? safe(adzuna(wants)) : [], plan.mode === 'remote' && wants.roles.length ? safe(remotive(wants)) : []])).flat();
  if (found.length < 5) found = found.concat(await safe(webSearch(plan.queries.slice(0, 3), false, 8)));
  const seen = new Set<string>();
  found = found.filter(j => { const k = j.url.split('#')[0]; if (!j.title || seen.has(k)) return false; seen.add(k); return true; });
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
