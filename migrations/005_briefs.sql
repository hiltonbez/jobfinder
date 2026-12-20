-- Saved searches. With daily on, JobFinder runs the search each morning and emails what is new.
create table if not exists briefs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  question text not null,
  email text not null,
  hour int not null default 7,
  daily boolean not null default true,
  token text not null unique,
  last_day text not null default '',
  last_ask_id uuid,
  last_sent_at timestamptz,
  sent jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index if not exists briefs_user on briefs(user_id);
alter table asks add column if not exists brief_id uuid
