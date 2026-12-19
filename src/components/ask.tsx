import Link from 'next/link';
import { Form, Submit } from './client';
import { askAction } from '@/app/actions';

export const EXAMPLES = [
  'Find me any work in the Fourways area for a handyman',
  'Remote customer service jobs that hire in South Africa',
  'Part-time bookkeeping work near Pretoria',
  'Entry-level warehouse jobs in Durban with no experience needed'
];
/** The "ask in your own words" box, used on the Jobs and Ask pages. */
export function AskBox({ value = '', examples = true }: { value?: string; examples?: boolean }) {
  return <Form action={askAction} className="card stack">
    <label htmlFor="ask-q"><b>Ask JobFinder</b> <span className="dim">in your own words</span></label>
    <textarea id="ask-q" name="q" defaultValue={value} required minLength={5} maxLength={500} style={{ minHeight: 80, marginTop: 0 }}
      placeholder="For example: find me any work in the Fourways area for a handyman" />
    <div className="row between" style={{ alignItems: 'center' }}>
      <p className="dim small" style={{ margin: 0 }}>The AI searches the web and tells you what it found.</p>
      <Submit busy="Searching the web… up to a minute">Ask</Submit>
    </div>
    {examples && <div className="chips" aria-label="Example questions">{EXAMPLES.map(e => <Link key={e} className="chip" href={`/ask?q=${encodeURIComponent(e)}`}>{e}</Link>)}</div>}
  </Form>;
}
