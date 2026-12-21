-- People without a CV fill in a short form instead; saved searches keep the person's remote / hybrid / office choice and place.
alter table profiles add column if not exists no_cv boolean not null default false;
alter table briefs add column if not exists mode text not null default '';
alter table briefs add column if not exists location text not null default ''
