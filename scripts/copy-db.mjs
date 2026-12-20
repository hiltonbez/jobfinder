// Manual fallback (the app now does this by itself on first start against Postgres): copies everything from the local PGlite folder into the Postgres database in DATABASE_URL.
// Run inside the app container after DATABASE_URL is set:  node scripts/copy-db.mjs
// The app must have started once against Postgres first, so the tables exist. Existing rows in Postgres are replaced.
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

const dir = process.env.LOCAL_DB ?? '/app/.data/pg';
if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is not set'); process.exit(1); }
const src = new PGlite(dir), dst = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 2 });
const TABLES = ['users', 'profiles', 'sessions', 'jobs', 'searches', 'ai_usage', 'tailored', 'password_resets', 'asks', 'briefs'];
const val = v => v !== null && typeof v === 'object' && !(v instanceof Date) ? JSON.stringify(v) : v;

const c = await dst.connect();
try {
  await c.query('begin');
  await c.query(`truncate ${[...TABLES].reverse().join(', ')} cascade`);
  for (const t of TABLES) {
    const exists = (await src.query(`select 1 from information_schema.tables where table_name=$1`, [t])).rows.length;
    if (!exists) { console.log(`${t}: not in the local database, skipped`); continue; }
    const rows = (await src.query(`select * from ${t}`)).rows;
    for (const r of rows) {
      const cols = Object.keys(r);
      await c.query(`insert into ${t} (${cols.map(k => `"${k}"`).join(',')}) values (${cols.map((_, i) => `$${i + 1}`).join(',')})`, cols.map(k => val(r[k])));
    }
    console.log(`${t}: ${rows.length} rows copied`);
  }
  await c.query('commit');
  console.log('Done. The local folder is untouched, so you can keep it as a backup.');
} catch (e) { await c.query('rollback'); console.error('Copy failed, nothing was changed:', e.message); process.exitCode = 1; }
finally { c.release(); await dst.end(); await src.close(); }
