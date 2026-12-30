-- Direito de eliminação (LGPD, art. 18, VI): a própria pessoa exclui a conta e todos os dados vinculados.
-- Todas as tabelas do app referenciam auth.users com "on delete cascade".
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'não autenticado';
  end if;
  delete from auth.users where id = (select auth.uid());
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
