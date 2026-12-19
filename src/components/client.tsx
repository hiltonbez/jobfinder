'use client';
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';

export function Submit({ children, busy, className = 'btn', name, value }: { children: React.ReactNode; busy?: string; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} name={name} value={value} aria-busy={pending}>{pending ? <><span className="spin" aria-hidden="true" /> {busy ?? 'Working…'}</> : children}</button>;
}

type St = { error?: string; ok?: string } | undefined;
/** A form that shows the action's error or success message under it. */
export function Form({ action, children, className = 'stack' }: { action: (s: St, f: FormData) => Promise<St>; children: React.ReactNode; className?: string }) {
  const [st, run] = useActionState(action, undefined);
  return <form action={run} className={className}>
    {children}
    {st?.error && <p className="msg bad" role="alert">{st.error}</p>}
    {st?.ok && <p className="msg good" role="status">{st.ok}</p>}
  </form>;
}

export function Copy({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, set] = useState(false);
  return <button type="button" className="btn line small" onClick={async () => { await navigator.clipboard.writeText(text); set(true); setTimeout(() => set(false), 1800); }}>{done ? 'Copied ✓' : label}</button>;
}
