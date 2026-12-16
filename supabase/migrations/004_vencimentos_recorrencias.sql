-- Vencimentos (contas a pagar e a receber) e recorrências
create table public.bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  description text not null,
  amount numeric(12,2) not null check (amount > 0),
  type text not null check (type in ('in', 'out')),
  category text not null,
  due_date date not null,
  paid boolean not null default false,
  account_id uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.recurring (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  description text not null,
  amount numeric(12,2) not null check (amount > 0),
  type text not null check (type in ('in', 'out')),
  category text not null,
  frequency text not null check (frequency in ('weekly', 'monthly', 'yearly')),
  start_date date not null,
  end_date date,
  last_generated date,
  account_id uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now()
);

create index bills_user_due_idx on public.bills (user_id, due_date);

alter table public.bills enable row level security;
alter table public.recurring enable row level security;

create policy "bills: dono" on public.bills
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "recurring: dono" on public.recurring
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
