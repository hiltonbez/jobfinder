import { Form, Submit } from './client';
import { briefSaveAction, briefUpdateAction } from '@/app/actions';
import { HOURS, hh } from '@/lib/briefs';
import { WhereFields } from './ask';
import type { Where } from '@/lib/where';

/** Asks whether the person wants a morning brief, at what time and to which address. */
export function BriefForm({ question, askId, email, b, where }: { question?: string; askId?: string; email: string; b?: { id: string; hour: number; daily: boolean; email: string }; where?: Partial<Where> }) {
  return <Form action={b ? briefUpdateAction : briefSaveAction} className="stack">
    {b ? <input type="hidden" name="id" value={b.id} /> : question === undefined ? <><label>What are you looking for?<textarea name="q" required minLength={5} maxLength={500} style={{ minHeight: 70 }} placeholder="Handyman work" /></label><WhereFields /></>
      : <><input type="hidden" name="q" value={question} />{askId && <input type="hidden" name="ask" value={askId} />}
        {where?.mode && where.mode !== 'any' ? <><input type="hidden" name="mode" value={where.mode} /><input type="hidden" name="loc" value={where.location ?? ''} /></> : <WhereFields />}</>}
    <label className="row" style={{ alignItems: 'center', gap: 10, fontWeight: 400 }}><input type="checkbox" name="daily" defaultChecked={b?.daily ?? true} style={{ width: 20, height: 20 }} />
      <span>Yes, email me a <b>morning brief</b> with new jobs for this search every day</span></label>
    <div className="row" style={{ gap: 14, alignItems: 'flex-end', flexWrap: 'wrap' }}>
      <label style={{ flex: '0 0 150px' }}>What time?<select name="hour" defaultValue={String(b?.hour ?? 7)}>{HOURS.map(h => <option key={h} value={h}>{hh(h)}</option>)}</select></label>
      <label style={{ flex: '1 1 260px' }}>Which email address?<input type="email" name="email" defaultValue={b?.email ?? email} required maxLength={200} autoComplete="email" /></label>
      <Submit busy="Saving…">{b ? 'Save changes' : 'Save search'}</Submit>
    </div>
    <p className="dim small" style={{ margin: 0 }}>Times are South African time. We only email when there is something new, and every email has a link to stop it.</p>
  </Form>;
}
