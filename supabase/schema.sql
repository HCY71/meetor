-- The structure of Meetor's database, read from the live project on 2026-12-30
-- (Postgres 15.1). It was only ever written in Supabase's SQL editor, so this file is
-- the one copy outside the database. To rebuild, run this file first and
-- save_event_answer.sql after it.

-- The website makes the id of each event itself, which is why id has no default.
create table public.events (
  created_at timestamp with time zone default now(),
  name text,
  type text default '"dates"'::text,
  dates timestamp with time zone[],
  days text[],
  range real[],
  id text not null,
  users jsonb[],
  "allDay" boolean default false,
  timezone text default 'Asia/Taipei'::text,
  constraint events_pkey primary key (id)
);

create table public.site_statistics (
  id text not null,
  events_created bigint not null default 0,
  constraint site_statistics_pkey primary key (id)
);

-- The homepage counter reads this one row, and the trigger below only updates it,
-- so the row has to exist before the first event is created.
insert into public.site_statistics (id, events_created)
values ('global', 0)
on conflict (id) do nothing;

grant all on table public.events to anon, authenticated, service_role;
grant all on table public.site_statistics to anon, authenticated, service_role;

alter table public.events enable row level security;

create policy "Enable read access for all users"
on public.events
for all
to public
using (true);

alter table public.site_statistics enable row level security;

create policy "Allow public statistics reads"
on public.site_statistics
for select
to anon, authenticated
using (true);

-- Counts created events in a row of its own, because counting the events table
-- on every visit is too heavy for the database.
create or replace function public.increment_events_created()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  update public.site_statistics
  set events_created = events_created + 1
  where id = 'global';

  return new;
end;
$function$;

create trigger increment_events_created_after_insert
after insert on public.events
for each row execute function public.increment_events_created();

create or replace function public.delete_old_events_18m()
returns void
language sql
as $function$
  delete from events
  where created_at < now() - interval '18 months';
$function$;

-- The time table listens for changes to events, which only tables in this
-- publication send out.
alter publication supabase_realtime add table public.events;

create extension if not exists pg_cron with schema pg_catalog;

-- Runs at 03:00 UTC on the first day of every third month.
select cron.schedule(
  'delete_old_events_18m',
  '0 3 1 */3 *',
  $$ select public.delete_old_events_18m(); $$
);
