-- v0.37.0 (16 Dec 2026), backlog item 10 stage 3: the Forge's daily Smith's Order. One item recipe a day (picked from the ones the ninja
-- can make); hand in 1 of it for ryo and a crafting XP bonus, once a day. Safe to run twice.
alter table public.characters add column if not exists order_day int;

create or replace function public.smith_order_day() returns int language sql stable set search_path to ''
as $f$ select ((now() at time zone 'Europe/London')::date - date '1970-01-01')::int $f$;

create or replace function public.smith_order_claim() returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; d int := public.smith_order_day(); r public.craft_recipes; n int; have int; ryo_gain int; xp_gain int := 15; up boolean;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  select count(*) into n from public.craft_recipes where kind = 'item' and min_rank <= public.rank_index(c.rank) and craft_level <= public.craft_level(c.craft_xp);
  if n = 0 then raise exception 'No order today.'; end if;
  select * into r from public.craft_recipes where kind = 'item' and min_rank <= public.rank_index(c.rank) and craft_level <= public.craft_level(c.craft_xp)
    order by craft_level, id collate "C" offset (d % n) limit 1;
  if c.order_day = d then raise exception 'You already filled today''s order.'; end if;
  have := coalesce((c.items->>r.out_id)::int, 0);
  if have < 1 then raise exception 'You need 1 % in your pouch.', r.out_id; end if;
  ryo_gain := 120 + 30 * r.craft_level;
  up := public.craft_level(c.craft_xp + xp_gain) > public.craft_level(c.craft_xp);
  update public.characters set items = items || jsonb_build_object(r.out_id, have - 1), ryo = ryo + ryo_gain, craft_xp = craft_xp + xp_gain, order_day = d where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('order_done', jsonb_build_object('item', r.out_id, 'ryo', ryo_gain), 'craft_xp', xp_gain, 'craft_up', up);
end $f$;
revoke all on function public.smith_order_claim() from public, anon;
grant execute on function public.smith_order_claim() to authenticated;
