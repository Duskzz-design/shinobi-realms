-- v0.27.2 (13 Dec 2026): saved jutsu loadouts belong to the account, not the device.
-- They live inside characters.loadout under "presets" ({"1": {"j": [...], "i": [...]}, ...}); only the owner can read or change them.
-- set_loadout now keeps the presets when it saves the current pick. Safe to run twice.
create or replace function public.set_loadout(p_jutsu text[], p_items text[]) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare c public.characters; mv public.moves; v_id text; v_j text[] := '{}'; v_i text[] := '{}';
begin
  select * into c from public.characters where user_id = auth.uid() for update;
  if not found then raise exception 'No ninja.'; end if;
  foreach v_id in array coalesce(p_jutsu, '{}') loop
    select * into mv from public.moves where id = v_id and style <> 'none';
    if found and public.knows_move(c, mv) and not (v_id = any(v_j)) then v_j := v_j || v_id; end if;
  end loop;
  if cardinality(v_j) > c.jutsu_slots then raise exception 'You can take % jutsu into a fight.', c.jutsu_slots; end if;
  foreach v_id in array coalesce(p_items, '{}') loop
    if public.item_price(v_id) is not null and not (v_id = any(v_i)) then v_i := v_i || v_id; end if;
  end loop;
  if cardinality(v_i) > 3 then raise exception 'You can pack 3 kinds of item.'; end if;
  update public.characters set loadout = coalesce(loadout, '{}'::jsonb) || jsonb_build_object('jutsu', to_jsonb(v_j), 'items', to_jsonb(v_i)) where user_id = c.user_id;
  return public.get_me();
end $$;

create or replace function public.set_loadout_presets(p_presets jsonb) returns jsonb
language plpgsql security definer set search_path to '' as $$
declare k text; v jsonb; out jsonb := '{}'::jsonb; j jsonb; i jsonb; x text;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if p_presets is null or jsonb_typeof(p_presets) <> 'object' then raise exception 'Bad loadouts.'; end if;
  for k, v in select * from jsonb_each(p_presets) loop
    if k not in ('1', '2', '3') or jsonb_typeof(v) <> 'object' then continue; end if;
    j := coalesce(v->'j', '[]'::jsonb); i := coalesce(v->'i', '[]'::jsonb);
    if jsonb_typeof(j) <> 'array' or jsonb_typeof(i) <> 'array' or jsonb_array_length(j) > 8 or jsonb_array_length(i) > 3 then raise exception 'Bad loadout.'; end if;
    for x in select jsonb_array_elements_text(j) loop if length(x) > 40 then raise exception 'Bad loadout.'; end if; end loop;
    for x in select jsonb_array_elements_text(i) loop if length(x) > 40 then raise exception 'Bad loadout.'; end if; end loop;
    out := out || jsonb_build_object(k, jsonb_build_object('j', j, 'i', i));
  end loop;
  update public.characters set loadout = coalesce(loadout, '{}'::jsonb) || jsonb_build_object('presets', out) where user_id = auth.uid();
  if not found then raise exception 'No ninja.'; end if;
  return public.get_me();
end $$;
revoke all on function public.set_loadout_presets(jsonb) from public, anon;
grant execute on function public.set_loadout_presets(jsonb) to authenticated;
