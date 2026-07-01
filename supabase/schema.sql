create table if not exists public.accounts (
  id text primary key,
  account_id text,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id text primary key,
  account_id text,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id text primary key,
  account_id text,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.password_resets (
  id text primary key,
  account_id text,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.items (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_links (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.email_log (
  id text primary key,
  account_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.onboarding_tokens (
  id text primary key,
  account_id text not null,
  user_id text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists accounts_account_id_idx on public.accounts(account_id);
create index if not exists users_account_id_idx on public.users(account_id);
create index if not exists sessions_account_id_idx on public.sessions(account_id);
create index if not exists password_resets_account_id_idx on public.password_resets(account_id);
create index if not exists customers_account_id_idx on public.customers(account_id);
create index if not exists bookings_account_id_idx on public.bookings(account_id);
create index if not exists items_account_id_idx on public.items(account_id);
create index if not exists payments_account_id_idx on public.payments(account_id);
create index if not exists subscriptions_account_id_idx on public.subscriptions(account_id);
create index if not exists payment_links_account_id_idx on public.payment_links(account_id);
create index if not exists notifications_account_id_idx on public.notifications(account_id);
create index if not exists email_log_account_id_idx on public.email_log(account_id);
create index if not exists onboarding_tokens_account_id_idx on public.onboarding_tokens(account_id);
