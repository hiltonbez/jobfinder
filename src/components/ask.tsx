import Link from 'next/link';
import { Form, Submit } from './client';
import { askAction } from '@/app/actions';
import { WORK, type Where } from '@/lib/where';

export const EXAMPLES = [
  'Find me any work in the Fourways area for a handyman',
  'Customer service jobs',
  'Part-time bookkeeping work',
  'Entry-level warehouse jobs with no experience needed'
];
const HINT = { remote: 'Work from home. We search remote job sites around the world.', hybrid: 'Some days at home, some at the office. South African jobs only.', onsite: 'At the workplace every day. Only jobs in the place you type.' } as const;

/** Remote, hybrid or at the office, and where. Used by the Ask box, saved searches and the CV Builder. */
export function WhereFields({ w }: { w?: Partial<Where> }) {
  const mode = w?.mode && w.mode !== 'any' ? w.mode : undefined;
  return <>
    <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0, gap: 6 }}>
      <legend><b>How do you want to work?</b></legend>
      <div className="choice big" role="radiogroup">
        {(Object.keys(WORK) as (keyof typeof WORK)[]).map(k => <label key={k}><input type="radio" name="mode" value={k} required defaultChecked={mode === k} /><span><b>{WORK[k]}</b><small>{HINT[k]}</small></span></label>)}
      </div>
    </fieldset>
    <label>Where? <span className="dim">(town, city or province, e.g. Gauteng, Durban, Fourways. Not needed for remote.)</span>
      <input type="text" name="loc" defaultValue={w?.location ?? ''} maxLength={120} autoComplete="address-level2" placeholder="e.g. Gauteng" /></label>
  </>;
}

/** The "ask in your own words" box, used on the Jobs and Ask pages. */
export function AskBox({ value = '', examples = true, where }: { value?: string; examples?: boolean; where?: Partial<Where> }) {
  return <Form action={askAction} className="card stack">
    <label htmlFor="ask-q"><b>What work are you looking for?</b> <span className="dim">Say it in your own words</span></label>
    <textarea id="ask-q" name="q" defaultValue={value} required minLength={5} maxLength={500} style={{ minHeight: 80, marginTop: 0 }}
      placeholder="For example: handyman work, or cleaning jobs" />
    <WhereFields w={where} />
    <Submit busy="Searching job sites… up to a minute">Search for jobs</Submit>
    <p className="dim small" style={{ margin: 0 }}>The AI searches job sites and the web, then tells you what it found.</p>
    {examples && <div className="chips" aria-label="Example questions">{EXAMPLES.map(e => <Link key={e} className="chip" href={`/ask?q=${encodeURIComponent(e)}`}>{e}</Link>)}</div>}
  </Form>;
}
