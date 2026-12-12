-- p50 (v0.24.0, 12 Dec 2026): the double XP countdown looks 40 days ahead instead of 14, so it still shows an end time
-- while the winter festival runs into a weekend (found testing p49 on the test server). Safe to run twice.

create or replace function public.events_now() returns jsonb
 language plpgsql stable security definer set search_path to ''
as $f$
declare d date := public.london_day(now()); on_now boolean := public.double_xp_day(d); i int := 0; x date := d;
  edge timestamptz; reason text;
begin
  -- the next change: when double XP ends (if on) or starts (if off); look up to 40 days ahead
  loop
    x := x + 1; i := i + 1;
    exit when i > 40 or public.double_xp_day(x) <> on_now;
  end loop;
  edge := case when i > 40 then null else (x::timestamp at time zone 'Europe/London') end;
  reason := case when public.event_on('winter_double_xp', d) then 'winter' when on_now then 'weekend' else null end;
  return jsonb_build_object(
    'now', now(), 'double_xp', on_now, 'reason', reason,
    'ends', case when on_now then edge end, 'next', case when not on_now then edge end,
    'ranks', jsonb_build_array('Academy Student', 'Genin'),
    'snow', public.event_on('winter_snow', d), 'gifts', public.event_on('winter_gifts', d),
    'gift_days', (select (e.ends - e.starts) + 1 from public.game_events e where e.id = 'winter_gifts'),
    'gifts_end', (select ((e.ends + 1)::timestamp at time zone 'Europe/London') from public.game_events e where e.id = 'winter_gifts'));
end $f$;
