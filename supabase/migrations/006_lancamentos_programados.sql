-- Modelo único: lançamentos realizados (paid) e programados (pending) na mesma tabela
alter table public.transactions
  add column if not exists status text not null default 'paid' check (status in ('paid', 'pending')),
  add column if not exists due_date date,
  add column if not exists paid_at date,
  add column if not exists recurring_id uuid references public.recurring(id) on delete set null;

update public.transactions set paid_at = date where status = 'paid' and paid_at is null;

-- uma recorrência nunca gera o mesmo vencimento duas vezes
create unique index if not exists transactions_recurring_due_uidx on public.transactions (recurring_id, due_date);
create index if not exists transactions_status_date_idx on public.transactions (user_id, status, date);

-- vencimentos ainda não pagos viram lançamentos pendentes (marca os antigos como migrados, então é seguro repetir)
with moved as (
  update public.bills set paid = true where paid = false
  returning user_id, description, amount, type, category, due_date
)
insert into public.transactions (user_id, description, amount, type, category, date, status, due_date)
select user_id, description, amount, type, category, due_date, 'pending', due_date from moved;

-- limites de tamanho no servidor (valem para novos registros)
alter table public.transactions add constraint transactions_description_len check (char_length(description) <= 200) not valid;
alter table public.transactions add constraint transactions_category_len check (char_length(category) <= 60) not valid;
alter table public.budgets add constraint budgets_category_len check (char_length(category) <= 60) not valid;
alter table public.goals add constraint goals_name_len check (char_length(name) <= 100) not valid;
alter table public.recurring add constraint recurring_description_len check (char_length(description) <= 200) not valid;
