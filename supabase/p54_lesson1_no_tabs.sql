-- v0.26.0: the battle screen no longer has jutsu tabs, so Lesson 1 stops naming them. Safe to run twice.
update public.missions set description = 'Blue hexes show where you can move, 1 AP per step. Palm Strike (👊) needs you right next to your foe; Kunai Throw (🗡️) reaches 3 hexes. Press End turn when you are done.'
 where description like '%Taijutsu tab%';
