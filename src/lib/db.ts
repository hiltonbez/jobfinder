import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

// One small interface over two databases: Postgres on the server, PGlite (Postgres in a folder) on your own machine and in tests.
export type Row = Record<string, any>;
export interface Q { <T = Row>(sql: string, args?: unknown[]): Promise<T[]> }
interface Db { q: Q; tx: <T>(fn: (q: Q) => Promise<T>) => Promise<T> }

async function open(): Promise<Db> {
  let db: Db;
  const url = process.env.DATABASE_URL;
  if (url) {
    const pg = (await import('pg')).default;
    pg.types.setTypeParser(20, Number);      // bigint: cents, always far below 2^53
    pg.types.setTypeParser(1082, (v: string) => v); // date stays 'yyyy-mm-dd'
    const pool = new pg.Pool({ connectionString: url, max: 10 });
    db = {
      q: async (s, a) => (await pool.query(s, a as any[])).rows as any,
      tx: async fn => {
        const c = await pool.connect();
        try { await c.query('begin'); const r = await fn(async (s, a) => (await c.query(s, a as any[])).rows as any); await c.query('commit'); return r; }
        catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
      }
    };
  } else {
    if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_LOCAL_DB) throw new Error('DATABASE_URL is not set');
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = process.env.LOCAL_DB ?? path.join(process.cwd(), '.data', 'pg');
    if (dir !== 'memory://') fs.mkdirSync(dir, { recursive: true });
    const lite = await PGlite.create(dir, { parsers: { 1082: (v: string) => v, 20: (v: string) => Number(v) } });
    db = { q: async (s, a) => (await lite.query(s, a as any[])).rows as any, tx: fn => lite.transaction(t => fn(async (s, a) => (await t.query(s, a as any[])).rows as any)) as any };
    (db as any).exec = (s: string) => lite.exec(s);
  }
  await migrate(db);
  if (url) await copyFromLocal(db);
  await (await import('./seed')).seed(db.q);
  return db;
}

async function migrate(db: Db) {
  await db.q('create table if not exists migrations (name text primary key, at timestamptz not null default now())');
  const dir = path.join(process.cwd(), 'migrations');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) {
    await db.tx(async q => {
      await q('select pg_advisory_xact_lock(74121)');
      if ((await q('select 1 from migrations where name=$1', [f])).length) return;
      for (const s of fs.readFileSync(path.join(dir, f), 'utf8').split(/;\s*\n/).map(s => s.trim()).filter(Boolean)) await q(s);
      await q('insert into migrations(name) values($1)', [f]);
    });
  }
}

// When the app first starts on Postgres, it brings over everything from the old local folder (if there is one).
// It runs only while Postgres has no users, in one transaction, and leaves the folder untouched as a backup.
const TABLES = ['users', 'profiles', 'sessions', 'jobs', 'searches', 'ai_usage', 'tailored', 'password_resets', 'asks', 'briefs'];
async function copyFromLocal(db: Db) {
  const dir = process.env.LOCAL_DB ?? path.join(process.cwd(), '.data', 'pg');
  if (!fs.existsSync(path.join(dir, 'PG_VERSION'))) return;
  if ((await db.q('select count(*)::int n from users'))[0].n > 0) return;
  const { PGlite } = await import('@electric-sql/pglite');
  const src = await PGlite.create(dir);
  const val = (v: unknown) => v !== null && typeof v === 'object' && !(v instanceof Date) ? JSON.stringify(v) : v;
  try {
    await db.tx(async q => {
      await q('select pg_advisory_xact_lock(74122)');
      if ((await q('select count(*)::int n from users'))[0].n > 0) return;
      for (const t of TABLES) {
        if (!(await src.query('select 1 from information_schema.tables where table_name=$1', [t])).rows.length) continue;
        const rows = (await src.query(`select * from ${t}`)).rows as Row[];
        for (const r of rows) { const cols = Object.keys(r); await q(`insert into ${t} (${cols.map(k => `"${k}"`).join(',')}) values (${cols.map((_, i) => `$${i + 1}`).join(',')}) on conflict do nothing`, cols.map(k => val(r[k]))); }
        console.log(`moved to Postgres: ${t} ${rows.length} rows`);
      }
    });
  } catch (e) { console.error('Moving the local data to Postgres failed, nothing was changed:', (e as Error).message); throw e; }
  finally { await src.close(); }
}

const g = globalThis as unknown as { __db?: Promise<Db> };
const get = () => (g.__db ??= open().catch(e => { g.__db = undefined; throw e; }));
export const q: Q = async (s, a) => (await get()).q(s, a);
export const one = async <T = Row>(s: string, a?: unknown[]) => (await q<T>(s, a))[0] as T | undefined;
export const tx = async <T>(fn: (q: Q) => Promise<T>) => (await get()).tx(fn);
