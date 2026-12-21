-- Online pinochle tables. Row level security is on with no policies and no grants,
-- so browsers cannot read hands directly; only the "pinochle" edge function can.
create table public.pinochle_rooms (
  code text primary key check (code ~ '^[A-Z]{5}$'),
  version integer not null default 1,
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index pinochle_rooms_updated_at_idx on public.pinochle_rooms (updated_at);
create table public.pinochle_seen (
  code text not null references public.pinochle_rooms(code) on delete cascade,
  seat smallint not null check (seat between 0 and 3),
  seen_at timestamptz not null default now(),
  primary key (code, seat)
);
alter table public.pinochle_rooms enable row level security;
alter table public.pinochle_seen enable row level security;
revoke all on public.pinochle_rooms, public.pinochle_seen from anon, authenticated;
grant all on public.pinochle_rooms, public.pinochle_seen to service_role;

-- One packed record per hand, 30 to 61 bytes (see record.js), for training the bots later.
create table public.pinochle_hands (
  id integer generated always as identity primary key,
  rec bytea not null check (octet_length(rec) between 30 and 61)
);
alter table public.pinochle_hands enable row level security;
revoke all on public.pinochle_hands from anon, authenticated;
grant all on public.pinochle_hands to service_role;
