-- v0.19.0 (8 Dec 2026): tester guests on the TEST server are not free-trial players.
-- The tester button tags its guest account (user metadata tester=true). Anyone can set that tag, so the database only
-- honours it where app_settings.honour_tester_flag is true. Only the TEST project gets that row; on LIVE the table stays empty.
create table if not exists public.app_settings (key text primary key, value jsonb not null);
alter table public.app_settings enable row level security; -- no policies: read only by database functions

create or replace function public.is_trial(p_user uuid) returns boolean
 language sql stable security definer set search_path to ''
as $f$ select coalesce((select u.is_anonymous from auth.users u where u.id = p_user), false)
          and not exists (select 1 from public.trial_exempt e where e.user_id = p_user)
          and not (coalesce((select (s.value)::text = 'true' from public.app_settings s where s.key = 'honour_tester_flag'), false)
                   and coalesce((select u.raw_user_meta_data->>'tester' = 'true' from auth.users u where u.id = p_user), false)) $f$;

-- TEST project only (do NOT run on live):
-- insert into public.app_settings (key, value) values ('honour_tester_flag', 'true') on conflict (key) do update set value = excluded.value;
