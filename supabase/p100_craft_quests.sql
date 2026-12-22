-- v0.52.0 crafting stage 3: Today's Quests on the Forge. Three daily quests (craft / hand in) picked from item recipes the ninja can already make.
-- Progress lives in characters.quest_data = {day, made:{item:n}, claimed:[idx]}. Mirror of js/crafting.js dailyQuests(). Safe to run twice.
alter table public.characters add column if not exists quest_data jsonb not null default '{}'::jsonb;

create or replace function public.daily_quests(p_rank int, p_lv int, p_day int) returns jsonb
 language plpgsql stable set search_path to ''
as $f$
declare r public.craft_recipes[]; n int; k int; rec public.craft_recipes; res jsonb := '[]'::jsonb; b int; base int;
begin
  select array_agg(x order by x.craft_level, x.id collate "C") into r from public.craft_recipes x where x.kind = 'item' and x.min_rank <= p_rank and x.craft_level <= p_lv;
  n := coalesce(array_length(r, 1), 0);
  if n = 0 then return res; end if;
  for k in 0 .. least(3, n) - 1 loop
    rec := r[1 + ((p_day * 7 + k) % n)];
    base := 120 + 30 * rec.craft_level;
    if k = 2 then
      res := res || jsonb_build_array(jsonb_build_object('kind', 'deliver', 'item', rec.out_id, 'need', 2, 'ryo', round(base * 1.5)::int, 'xp', 12));
    else
      b := case when k = 1 and rec.qty <= 2 then 2 else 1 end;
      res := res || jsonb_build_array(jsonb_build_object('kind', 'craft', 'item', rec.out_id, 'need', rec.qty * b, 'ryo', round(base * 1.5 * b)::int, 'xp', 12 * b));
    end if;
  end loop;
  return res;
end $f$;

create or replace function public.quest_note(p_data jsonb, p_item text, p_n int, p_day int) returns jsonb
 language plpgsql stable set search_path to ''
as $f$
declare d jsonb := coalesce(p_data, '{}'::jsonb);
begin
  if (d->>'day')::int is distinct from p_day then d := jsonb_build_object('day', p_day, 'made', '{}'::jsonb, 'claimed', '[]'::jsonb); end if;
  return jsonb_set(d, array['made', p_item], to_jsonb(coalesce((d->'made'->>p_item)::int, 0) + p_n), true);
end $f$;

create or replace function public.craft_quest_claim(p_idx int) returns jsonb
 language plpgsql security definer set search_path to ''
as $f$
declare c public.characters; d int := public.smith_order_day(); qs jsonb; q jsonb; data jsonb; have int; need int; made int; ryo_gain int; xp_gain int; up boolean;
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'Create a ninja first.'; end if;
  qs := public.daily_quests(public.rank_index(c.rank), public.craft_level(c.craft_xp), d);
  if p_idx is null or p_idx < 0 or p_idx >= jsonb_array_length(qs) then raise exception 'No such quest.'; end if;
  q := qs -> p_idx; need := (q->>'need')::int;
  data := coalesce(c.quest_data, '{}'::jsonb);
  if (data->>'day')::int is distinct from d then data := jsonb_build_object('day', d, 'made', '{}'::jsonb, 'claimed', '[]'::jsonb); end if;
  if (data->'claimed') @> to_jsonb(p_idx) then raise exception 'You already claimed that quest today.'; end if;
  if q->>'kind' = 'craft' then
    made := coalesce((data->'made'->>(q->>'item'))::int, 0);
    if made < need then raise exception 'Not finished yet: % of %.', made, need; end if;
  else
    have := coalesce((c.items->>(q->>'item'))::int, 0);
    if have < need then raise exception 'You need % of that item in your pouch (you have %).', need, have; end if;
    c.items := c.items || jsonb_build_object(q->>'item', have - need);
  end if;
  ryo_gain := round((q->>'ryo')::int * public.ryo_mult())::int; xp_gain := round((q->>'xp')::int * public.ryo_mult())::int;
  up := public.craft_level(c.craft_xp + xp_gain) > public.craft_level(c.craft_xp);
  update public.characters set items = c.items, ryo = ryo + ryo_gain, craft_xp = craft_xp + xp_gain,
    quest_data = jsonb_set(data, '{claimed}', (data->'claimed') || to_jsonb(p_idx)) where user_id = c.user_id;
  return public.get_me() || jsonb_build_object('quest_done', jsonb_build_object('idx', p_idx, 'item', q->>'item', 'ryo', ryo_gain), 'craft_xp', xp_gain, 'craft_up', up);
end $f$;
revoke all on function public.craft_quest_claim(int) from public, anon;
grant execute on function public.craft_quest_claim(int) to authenticated;

-- crafting an item now counts toward today's quests
do $$
declare d text; o text;
begin
  d := pg_get_functiondef('public.craft_item'::regproc);
  if d not like '%quest_note%' then
    o := d;
    d := replace(d, 'craft_xp = craft_xp + x where user_id = c.user_id;', 'craft_xp = craft_xp + x, quest_data = public.quest_note(quest_data, r.out_id, r.qty * t, public.smith_order_day()) where user_id = c.user_id;');
    if d = o then raise exception 'p100: craft_item did not match'; end if;
    execute d;
  end if;
end $$;
