-- p90: easier missions (track one, 20 Dec 2026). Safe to run twice: sets exact values.
-- Weaker foes (health and attack) so a modest build wins most missions.
update public.missions set enemy_hp=162, enemy_atk=29 where id='c0';
update public.missions set enemy_hp=247, enemy_atk=41 where id='c3';
update public.missions set enemy_hp=270, enemy_atk=34 where id='c8';
update public.missions set enemy_hp=340, enemy_atk=39 where id='c4';
update public.missions set enemy_hp=361, enemy_atk=50 where id='c5';
update public.missions set enemy_hp=2175, enemy_atk=105 where id='a0';
update public.missions set enemy_hp=2297, enemy_atk=112 where id='a1';
update public.missions set enemy_hp=3185, enemy_atk=146 where id='a2';
update public.missions set enemy_hp=3575, enemy_atk=166 where id='a5';
update public.missions set enemy_hp=3780, enemy_atk=180 where id='a3';
update public.missions set enemy_hp=4560, enemy_atk=240 where id='s1';
update public.missions set enemy_hp=4745, enemy_atk=221 where id='a6';
update public.missions set enemy_hp=5040, enemy_atk=258 where id='a4';
update public.missions set enemy_hp=5580, enemy_atk=288 where id='a7';
update public.missions set enemy_hp=117, enemy_atk=22 where id='d3';
update public.missions set enemy_hp=202, enemy_atk=31 where id='c6';
update public.missions set enemy_hp=251, enemy_atk=32 where id='c2';
update public.missions set enemy_hp=256, enemy_atk=38 where id='c7';
