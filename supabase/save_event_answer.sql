-- Saves one person's answer without touching anyone else's. The website used to read
-- the whole list, change it and write it back, so two people saving at the same moment
-- could erase each other. A single update makes the second one wait for the first and
-- then start from the list it left behind.
create or replace function public.save_event_answer(event_id text, answer jsonb)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.events
  set users = case
    when exists (
      select from unnest(users) as saved
      where saved ->> 'user' = answer ->> 'user'
    )
    then array(
      select case when saved ->> 'user' = answer ->> 'user' then answer else saved end
      from unnest(users) with ordinality as list (saved, place)
      order by place
    )
    else array_append(users, answer)
  end
  where id = event_id;

  if not found then
    raise exception 'Event % does not exist', event_id;
  end if;
end;
$$;

grant execute on function public.save_event_answer(text, jsonb) to anon, authenticated;
