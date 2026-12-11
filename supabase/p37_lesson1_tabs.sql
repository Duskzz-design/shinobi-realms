-- v0.23.0 (12 Dec 2026), new-player review: Lesson 1 told players to use Palm Strike and Kunai, but the battle screen
-- opens on the Ninjutsu tab. Say which tab each one is on. Safe to run twice.
update public.missions set description = 'Blue hexes show where you can move, 1 AP per step. Palm Strike (👊 Taijutsu tab) needs you right next to your foe; Kunai Throw (🗡️ Bukijutsu tab) reaches 3 hexes. Press End turn when you are done.'
 where id = 'l1' and kind = 'lesson';
