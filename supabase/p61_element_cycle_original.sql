-- p61 (15 Dec 2026): the CEO confirmed the original element cycle (fire > wind > lightning > earth > water > fire).
-- Undoes p60 for lessons 2 and 5. Safe to run twice: it only rewrites the p60 text.
do $$ declare d text; o text; begin
  d := pg_get_functiondef('public.start_lesson(text)'::regprocedure); o := d;
  d := replace(d, $x$when 'weak' then els[((i + 3) % 5) + 1] when 'strong' then els[(i % 5) + 1]$x$,
                  $x$when 'weak' then els[(i % 5) + 1] when 'strong' then els[((i + 3) % 5) + 1]$x$);
  if d = o and position($x$when 'weak' then els[(i % 5) + 1]$x$ in d) = 0 then raise exception 'start_lesson patch failed'; end if;
  if d <> o then execute d; end if;
end $$;
