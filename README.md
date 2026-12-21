# JobFinder by AiFundi

A free, open-source AI job hunting assistant for people looking for work. Live at **https://jobfinder.aifundi.io**.

1. **Sign up** with an email address and password.
2. **Upload your CV** (PDF, Word or text) and your **LinkedIn profile** (link plus LinkedIn's "Save to PDF" export, or pasted text), with your permission.
3. **Answer a few questions**: job titles, location, remote/hybrid/on-site, skills, level, salary, dream job, deal-breakers.
4. **Get an ATS-ready CV**: before and after scores, what changed, and a clean one-column Word file to download (or print to PDF).
5. **Fix LinkedIn**: a prioritised list of changes with ready-to-paste text, a Copy button and a link to the profile.
6. **Get matched jobs** from across the web, each scored 0 to 100 with a reason. Save, mark as applied or hide.
7. **Tailor your CV to a job**: paste, upload or link a job advert. JobFinder compares it with your CV and LinkedIn, shows what matches and what is missing, and suggests changes. You tick the ones you want, and it makes a CV for that job to download. It never adds skills you have not shown.
8. **Ask in your own words**: “find me handyman work near Fourways”. The AI works out what you mean, searches job sites and the web, and answers with the best matches.
9. **Saved searches and a morning brief**: save any question and JobFinder runs it every morning and emails you what is new (through Resend). Every email has a one-click stop link.
10. **No CV? CV Builder**: five short questions on a phone (the work you want, skills, schooling, work experience, contact details). Work experience is optional: add one job, up to five, or skip. The AI writes an ATS-ready CV to download, email (to yourself or straight to an employer) or send on WhatsApp.
11. **Remote, hybrid or at the office**: every search asks how and where you want to work. Remote searches only remote job sites worldwide; hybrid searches South African job sites only; a place (e.g. Gauteng) keeps results to that province. The rules are in `src/lib/where.ts`.

## Why LinkedIn is not edited directly

LinkedIn has no public API that lets other apps read or edit a member's profile, and signing in on someone's behalf breaks LinkedIn's terms and can get their account restricted. JobFinder writes the text and the person pastes it in, which takes seconds per section. For the same reason there is no LinkedIn login inside the app: LinkedIn blocks being shown inside other sites, and an app-run browser holding someone's LinkedIn session is exactly the automation LinkedIn bans.

## Stack

Next.js 16 (App Router, server actions), Postgres (or PGlite in a folder), Anthropic Claude for reading, rewriting and ranking, `docx` for the Word CV, `unpdf` and `mammoth` for reading uploads.

Job sources (each optional, each fails quietly):

| Source | Key | What it covers |
| --- | --- | --- |
| Firecrawl search | `FIRECRAWL_API_KEY` | The whole web: LinkedIn Jobs, Indeed, PNet, Careers24, Glassdoor, company sites |
| Adzuna | `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | Job index in 19 countries including South Africa |
| Remotive | none | Remote jobs |
| Himalayas, Jobicy | none | Remote jobs worldwide |
| Arbeitnow | none | Remote and European jobs |

Without `ANTHROPIC_API_KEY` every step still works on simple built-in rules, so the app can run before the key is added.

## Run it yourself

```bash
cp .env.example .env.local   # set ADMIN_PASSWORD to make the admin account
npm install
npm run dev                  # http://localhost:3200
```

## Deploy (Coolify)

Build pack **Dockerfile**, port **3000**. Set `APP_URL`, `ADMIN_PASSWORD`, and either `DATABASE_URL` (Postgres) or `ALLOW_LOCAL_DB=1` with a persistent volume mounted at `/app/.data`. Add `ANTHROPIC_API_KEY`, `FIRECRAWL_API_KEY` and optionally the Adzuna keys. Health check: `/api/health`.

## Privacy

Uploaded files are read in memory and not stored. CV and LinkedIn text go to Claude only after the person agrees. Job searches send only job titles and places. People can delete their account and all their data at any time. See `/privacy`.

## Licence

MIT. Made by [AiFundi](https://aifundi.io) in South Africa.
