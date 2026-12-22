-- Cartões, compras, parcelas e pagamentos de fatura.
-- Compra, parcela, fatura e pagamento são eventos separados; a fatura é calculada a partir das parcelas.
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) <= 60),
  closing_day int not null check (closing_day between 1 and 28),
  due_day int not null check (due_day between 1 and 28),
  created_at timestamptz not null default now()
);

create table public.card_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  description text not null check (char_length(description) <= 200),
  category text not null check (char_length(category) <= 60),
  total numeric(12,2) not null check (total > 0),
  installments int not null check (installments between 1 and 48),
  purchase_date date not null,
  created_at timestamptz not null default now()
);

create table public.card_installments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  purchase_id uuid not null references public.card_purchases(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  number int not null check (number >= 1),
  amount numeric(12,2) not null check (amount > 0),
  invoice_month text not null check (invoice_month ~ '^[0-9]{4}-[0-9]{2}$'),
  unique (purchase_id, number)
);

create table public.card_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  invoice_month text not null check (invoice_month ~ '^[0-9]{4}-[0-9]{2}$'),
  amount numeric(12,2) not null check (amount > 0),
  paid_at date not null,
  created_at timestamptz not null default now()
);

create index card_installments_card_month_idx on public.card_installments (card_id, invoice_month);
create index card_payments_card_month_idx on public.card_payments (card_id, invoice_month);

alter table public.cards enable row level security;
alter table public.card_purchases enable row level security;
alter table public.card_installments enable row level security;
alter table public.card_payments enable row level security;

create policy "cards: dono" on public.cards for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "card_purchases: dono" on public.card_purchases for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "card_installments: dono" on public.card_installments for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "card_payments: dono" on public.card_payments for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
