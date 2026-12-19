-- Questions people ask JobFinder in their own words, with the AI's answer and the results it found.
create table if not exists asks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  question text not null,
  plan jsonb not null default '{}',
  answer text not null default '',
  tips jsonb not null default '[]',
  results jsonb not null default '[]',
  by text not null default 'rules',
  created_at timestamptz not null default now()
);
create index if not exists asks_user on asks(user_id, created_at desc);
