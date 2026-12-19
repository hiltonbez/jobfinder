create table users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default '',
  pw text not null,
  is_admin boolean not null default false,
  ai_ok_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);
create table sessions (
  hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create table rate_hits (key text not null, at timestamptz not null default now());
create index rate_hits_key on rate_hits(key, at);
create table profiles (
  user_id uuid primary key references users(id) on delete cascade,
  step int not null default 1,
  cv_text text not null default '',
  cv_name text not null default '',
  linkedin_url text not null default '',
  linkedin_text text not null default '',
  extracted jsonb,
  wants jsonb,
  ats jsonb,
  linkedin jsonb,
  linkedin_done jsonb not null default '[]',
  updated_at timestamptz not null default now()
);
create table jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  url text not null,
  title text not null,
  company text not null default '',
  location text not null default '',
  mode text not null default '',
  source text not null default '',
  snippet text not null default '',
  posted text not null default '',
  score int not null default 0,
  why text not null default '',
  status text not null default 'new',
  found_at timestamptz not null default now(),
  unique (user_id, url)
);
create table searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  at timestamptz not null default now(),
  found int not null default 0,
  note text not null default ''
);
create table ai_usage (user_id uuid not null references users(id) on delete cascade, month text not null, tokens bigint not null default 0, primary key (user_id, month))
