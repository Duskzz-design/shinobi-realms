-- v0.23.1 (12 Dec 2026): where new players came from. Marketing links carry ?src=<channel> (tiktok, ig, fb, yt,
-- reddit-..., discord, ...). The website keeps the first one seen in the browser, and the game saves it once on the
-- player's account when their ninja starts playing, so we can count new ninjas per channel.
-- Each player can read only their own row (Row Level Security); writes go through record_source() only.
-- Safe to run twice.

create table if not exists public.player_sources (
  user_id uuid primary key references auth.users (id) on delete cascade,
  src text not null,
  ref text,
  first_seen timestamptz,
  created_at timestamptz not null default now()
);
alter table public.player_sources enable row level security;
drop policy if exists player_sources_own on public.player_sources;
create policy player_sources_own on public.player_sources for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.player_sources from anon;
revoke insert, update, delete on public.player_sources from authenticated;
grant select on public.player_sources to authenticated;

-- save the channel once per account (the first one wins). Only for players who have a ninja.
create or replace function public.record_source(p_src text, p_ref text default null, p_first_seen timestamptz default null)
 returns jsonb language plpgsql security definer set search_path to ''
as $f$
declare s text := lower(trim(coalesce(p_src, '')));
        r text := nullif(left(lower(trim(coalesce(p_ref, ''))), 100), '');
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'why', 'signed_out'); end if;
  if not exists (select 1 from public.characters where user_id = auth.uid()) then return jsonb_build_object('ok', false, 'why', 'no_ninja'); end if;
  if s !~ '^[a-z0-9_-]{1,32}$' then s := 'other'; end if;
  if r is not null and r !~ '^[a-z0-9.-]+$' then r := null; end if;
  insert into public.player_sources (user_id, src, ref, first_seen)
  values (auth.uid(), s, r, least(coalesce(p_first_seen, now()), now()))
  on conflict (user_id) do nothing;
  return jsonb_build_object('ok', true);
end $f$;
revoke all on function public.record_source(text, text, timestamptz) from public, anon;
grant execute on function public.record_source(text, text, timestamptz) to authenticated;
