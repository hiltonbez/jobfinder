-- A CV tailored to one job advert: the comparison, the suggestions the person approved and the CV that came out.
create table if not exists tailored (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  title text not null default '',
  company text not null default '',
  url text not null default '',
  jd_text text not null,
  base jsonb not null,
  review jsonb not null,
  approved jsonb not null default '[]',
  cv jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tailored_user on tailored(user_id, created_at desc);
