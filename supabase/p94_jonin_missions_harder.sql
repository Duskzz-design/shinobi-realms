-- p94: Jonin missions slightly harder again (Andy, 20 Dec 2026): an average build should win roughly 55-75% (p90 had made them too easy). Sets exact values, safe to run twice.
update public.missions set enemy_hp=2900, enemy_atk=140 where id='a0';
update public.missions set enemy_hp=3282, enemy_atk=160 where id='a1';
update public.missions set enemy_hp=4410, enemy_atk=202 where id='a2';
update public.missions set enemy_hp=4950, enemy_atk=230 where id='a5';
update public.missions set enemy_hp=5544, enemy_atk=264 where id='a3';
update public.missions set enemy_hp=5700, enemy_atk=300 where id='s1';
update public.missions set enemy_hp=6424, enemy_atk=299 where id='a6';
update public.missions set enemy_hp=6552, enemy_atk=335 where id='a4';
update public.missions set enemy_hp=8556, enemy_atk=442 where id='a7';
