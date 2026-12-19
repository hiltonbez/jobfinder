import type { Extracted, Suggestion } from './types';

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Applies only the suggestions the person approved. Nothing else on the CV changes. */
export function applyTailor(base: Extracted, sugg: Suggestion[], approved: number[]): Extracted {
  const cv: Extracted = structuredClone(base);
  for (const i of approved) {
    const s = sugg[i]; if (!s || !s.suggested.trim()) continue;
    const text = s.suggested.trim();
    if (s.section === 'headline') cv.headline = text.slice(0, 220);
    else if (s.section === 'summary') cv.summary = text.slice(0, 1500);
    else if (s.section === 'skills') {
      const add = text.split(/[,;•\n]/).map(x => x.trim()).filter(Boolean), seen = new Set<string>();
      cv.skills = [...add, ...cv.skills].filter(x => { const k = norm(x); if (!k || seen.has(k)) return false; seen.add(k); return true; }).slice(0, 30);
    } else if (s.section === 'experience') {
      const j = cv.experience[s.job]; if (!j) continue;
      const cur = norm(s.current), at = cur ? j.bullets.findIndex(b => norm(b) === cur || (cur.length > 25 && norm(b).startsWith(cur.slice(0, 25)))) : -1;
      if (at >= 0) j.bullets[at] = text; else if (j.bullets.length < 10) j.bullets.unshift(text);
    }
  }
  return cv;
}
