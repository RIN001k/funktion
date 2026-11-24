-- Run ONCE in Supabase → SQL Editor → New query → paste → Run.
-- Needed for the two buttons in /admin ("Close presale" / "Close all sales").
-- Until you run it the site keeps working; the buttons just show an error.

create table if not exists site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

-- Only the server (service role key) can read/write.
alter table site_settings enable row level security;
