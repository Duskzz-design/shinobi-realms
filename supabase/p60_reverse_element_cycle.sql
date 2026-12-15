-- p60 (15 Dec 2026, CEO request 14 Dec): the elemental cycle runs the other way round.
-- Now: fire beats water, water beats earth, earth beats lightning, lightning beats wind, wind beats fire.
-- Lessons that give the foe an element weaker/stronger than yours (Lesson 2 "weak", Lesson 5 "strong") follow the new cycle.
-- Safe to run twice: it only rewrites the old text, and does nothing once it is already swapped.
do $$ declare d text; o text; begin
  d := pg_get_functiondef('public.start_lesson(text)'::regprocedure); o := d;
  d := replace(d, $x$when 'weak' then els[(i % 5) + 1] when 'strong' then els[((i + 3) % 5) + 1]$x$,
                  $x$when 'weak' then els[((i + 3) % 5) + 1] when 'strong' then els[(i % 5) + 1]$x$);
  if d = o and position($x$when 'weak' then els[((i + 3) % 5) + 1]$x$ in d) = 0 then raise exception 'start_lesson patch failed'; end if;
  if d <> o then execute d; end if;
end $$;
