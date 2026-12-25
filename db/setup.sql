create table if not exists public.records (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  list text not null check (length(list) <= 40),
  id text not null check (length(id) <= 80),
  data jsonb check (pg_column_size(data) <= 200000),
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, list, id)
);
create index if not exists records_changed on public.records (user_id, updated_at);

alter table public.records enable row level security;
drop policy if exists "only own records" on public.records;
create policy "only own records" on public.records for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
revoke all on public.records from anon, authenticated;
grant select, insert, update on public.records to authenticated;

create or replace function public.records_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end $$;
drop trigger if exists records_touch on public.records;
create trigger records_touch before insert or update on public.records
  for each row execute function public.records_touch();
