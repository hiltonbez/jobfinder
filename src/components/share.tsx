'use client';
import { useState } from 'react';

/** Send the CV on WhatsApp. On a phone this shares the Word file itself (pick WhatsApp in the list);
 *  where a file cannot be shared it opens WhatsApp with the CV as a message. */
export function WhatsAppCv({ text, file, url = '/api/cv' }: { text: string; file: string; url?: string }) {
  const [busy, set] = useState(false);
  const asText = () => window.open(`https://wa.me/?text=${encodeURIComponent(text.slice(0, 3500))}`, '_blank', 'noopener');
  async function go() {
    set(true);
    try {
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.share && nav.canShare) {
        const blob = await (await fetch(url)).blob();
        const f = new File([blob], file, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        if (nav.canShare({ files: [f] })) { await nav.share({ files: [f], title: 'My CV' }); return; }
      }
      asText();
    } catch (e) { if ((e as Error).name !== 'AbortError') asText(); } finally { set(false); }
  }
  return <div className="stack" style={{ gap: 6 }}>
    <button type="button" className="btn wa" onClick={go} disabled={busy}>{busy ? 'Opening…' : 'Send on WhatsApp'}</button>
    <button type="button" className="btn ghost small" onClick={asText}>Or send it as a WhatsApp message</button>
  </div>;
}
