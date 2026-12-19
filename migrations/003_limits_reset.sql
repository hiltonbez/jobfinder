-- Per-person monthly AI allowance (null = the default from AI_MONTHLY_TOKENS, 0 = AI off for this person).
alter table users add column if not exists token_limit bigint;
-- One-time password reset links. Only a hash of the token is kept.
create table if not exists password_resets (
  hash text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz
);
