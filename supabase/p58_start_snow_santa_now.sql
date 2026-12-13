-- 13 Dec 2026 (CEO): the snow and the Santa Claws quest start now instead of 20 December. End dates stay (6 Jan).
-- Gifts and double XP every day stay on 24 Dec to 1 Jan. Safe to run twice.
update public.game_events set starts = least(starts, '2026-12-13'::date) where id in ('winter_snow', 'xmas_quest');
