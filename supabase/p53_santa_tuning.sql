-- p53 (v0.25.0): Santa Claws a little easier after testing: 1.35x health and 1.0x attack/defence of a regular mission enemy (was 1.5/1.05/1.05).
-- Jonin with ordinary gear were losing to him. Same numbers as XMAS_SCALE in js/engine.js. Safe to run twice.
create or replace function public.xmas_foe(p_level int, p_boss boolean) returns jsonb
 language plpgsql immutable set search_path to ''
as $f$
declare c numeric[] := array[[1,75,20,1,105],[2,102,20,2,135],[3,130,24,3,180],[4,143,30,4,225],[6,172,32,6,1639],[8,279,36,8,2186],[10,309,51,10,2732],[13,453,52,13,4098],[15,481,67,15,5508],
  [16,540,70,16,5508],[20,774,72,20,8568],[22,980,76,22,9486],[24,1300,90,24,10404],[26,1480,93,26,11016],[28,1820,112,28,11628],[30,2100,118,29,16607],[33,3282,160,32,20758],
  [38,4900,225,36,24712],[45,6300,300,43,27678],[48,7600,400,46,32620],[54,8400,430,51,31632],[60,10000,520,58,36000]];
  n int := array_length(c, 1); l int := greatest(1, least(60, coalesce(p_level, 1))); i int := 1; t numeric; fh numeric; fa numeric; fd numeric;
begin
  while i < n - 1 and c[i + 1][1] <= l loop i := i + 1; end loop;
  t := greatest(0, least(1, (l - c[i][1]) / (c[i + 1][1] - c[i][1])));
  if p_boss then fh := 1.35; fa := 1.0; fd := 1.0; else fh := 0.7; fa := 0.95; fd := 0.95; end if;
  return jsonb_build_object('hp', round((c[i][2] + (c[i + 1][2] - c[i][2]) * t) * fh)::int, 'atk', round((c[i][3] + (c[i + 1][3] - c[i][3]) * t) * fa)::int,
    'def', round((c[i][4] + (c[i + 1][4] - c[i][4]) * t) * fd)::int, 'level', case when p_boss then l + 1 else l end, 'kit', case when p_boss then 'santaclaws' else 'elf' end,
    'xp', round((c[i][5] + (c[i + 1][5] - c[i][5]) * t) * case when p_boss then 4 else 1 end)::int, 'ryo', (20 + 8 * l) * case when p_boss then 6 else 1 end);
end $f$;
revoke all on function public.xmas_foe(int, boolean) from public, anon, authenticated;
