import { z } from 'zod';

export const Job = z.object({ title: z.string(), company: z.string(), location: z.string(), start: z.string(), end: z.string(), bullets: z.array(z.string()) });
export const Extracted = z.object({
  name: z.string(), headline: z.string(), email: z.string(), phone: z.string(), location: z.string(), linkedin: z.string(),
  summary: z.string(), years_experience: z.number(), skills: z.array(z.string()),
  experience: z.array(Job),
  education: z.array(z.object({ qualification: z.string(), institution: z.string(), year: z.string() })),
  certifications: z.array(z.string()), languages: z.array(z.string())
});
export type Extracted = z.infer<typeof Extracted>;
export const MODES = { any: 'Does not matter', remote: 'Remote', hybrid: 'Hybrid', onsite: 'At the office' } as const;
export interface Wants {
  roles: string[]; location: string; countries: string; mode: keyof typeof MODES; relocate: boolean; level: string; types: string[];
  salary: string; availability: string; industries: string; skills: string[]; dream: string; dealbreakers: string; other: string;
}
export const Ats = z.object({
  score_before: z.number(), score_after: z.number(), issues: z.array(z.string()), changes: z.array(z.string()), keywords: z.array(z.string()),
  cv: Extracted
});
export type Ats = z.infer<typeof Ats>;
export const LinkedIn = z.object({
  score: z.number(), summary: z.string(),
  items: z.array(z.object({ section: z.string(), priority: z.enum(['high', 'medium', 'low']), current: z.string(), suggested: z.string(), why: z.string() }))
});
export type LinkedIn = z.infer<typeof LinkedIn>;
export interface FoundJob { url: string; title: string; company: string; location: string; mode: string; source: string; snippet: string; posted: string }
export const emptyExtracted = (): Extracted => ({ name: '', headline: '', email: '', phone: '', location: '', linkedin: '', summary: '', years_experience: 0, skills: [], experience: [], education: [], certifications: [], languages: [] });

/** One suggested change to the CV for a particular job. `job` is the index into cv.experience (or -1). */
export const Suggestion = z.object({
  section: z.enum(['headline', 'summary', 'skills', 'experience', 'other']), job: z.number(),
  current: z.string(), suggested: z.string(), why: z.string()
});
export type Suggestion = z.infer<typeof Suggestion>;
export const JobFit = z.object({
  title: z.string(), company: z.string(), match_before: z.number(), match_after: z.number(), summary: z.string(),
  matched: z.array(z.string()), missing: z.array(z.string()), suggestions: z.array(Suggestion), linkedin: z.array(z.string())
});
export type JobFit = z.infer<typeof JobFit>;

/** What a free-text question asks for, turned into a search. */
export const AskPlan = z.object({
  understood: z.string(), roles: z.array(z.string()), location: z.string(), countries: z.string(),
  mode: z.enum(['any', 'remote', 'hybrid', 'onsite']), queries: z.array(z.string())
});
export type AskPlan = z.infer<typeof AskPlan>;
export const AskAnswer = z.object({
  answer: z.string(), tips: z.array(z.string()),
  items: z.array(z.object({ n: z.number(), score: z.number(), why: z.string() }))
});
export type AskAnswer = z.infer<typeof AskAnswer>;
export interface AskResult extends FoundJob { score: number; why: string }
