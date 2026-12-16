-- Contas, carteiras e transferências
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  kind text not null,
  initial_balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);

create table public.transfers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  from_account uuid not null references public.accounts(id) on delete cascade,
  to_account uuid not null references public.accounts(id) on delete cascade,
  amount numeric(12,2) not null check (amount > 0),
  date date not null,
  note text,
  created_at timestamptz not null default now(),
  check (from_account <> to_account)
);

alter table public.transactions add column account_id uuid references public.accounts(id) on delete set null;
create index transactions_account_idx on public.transactions (account_id);

alter table public.accounts enable row level security;
alter table public.transfers enable row level security;

create policy "accounts: dono" on public.accounts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "transfers: dono" on public.transfers
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
