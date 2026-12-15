-- v0.34.1 (16 Dec 2026), backlog item 22 (security, second round): a stronger chat word filter. It still masks every listed word
-- that starts a word, and now also catches (a) look-alike characters inside a word ("h3ck", "d@rn") and (b) letters spaced out
-- one by one ("h e c k", "h.e.c.k"). The word list itself (public.chat_words) is unchanged. Safe to run twice.
create or replace function public.chat_clean(p_text text) returns text
 language plpgsql stable security definer set search_path to ''
as $f$
declare t text := p_text; w record; r record; norm text; joined text;
begin
  if t is null or t = '' then return t; end if;
  for w in select pattern from public.chat_words loop
    t := regexp_replace(t, '\m(' || w.pattern || ')', '***', 'gi');
  end loop;
  -- look-alike characters: judge each space-separated piece that contains a digit or symbol after turning 0 1 3 4 5 7 8 @ $ ! into letters
  select string_agg(case when x.tok ~ '[0-9@$!]' and exists (
      select 1 from public.chat_words cw where translate(lower(x.tok), '0134578@$!', 'oieastbasi') ~* ('\m(' || cw.pattern || ')')) then '***' else x.tok end, ' ' order by x.n)
    into joined from regexp_split_to_table(t, ' ') with ordinality as x(tok, n);
  t := coalesce(joined, t);
  -- letters spaced out one at a time
  for r in select m[1] as run from regexp_matches(t, '((?:\m[[:alnum:]][[:space:].\-_*,]+){2,}[[:alnum:]]\M)', 'g') as m loop
    norm := regexp_replace(translate(lower(r.run), '0134578@$!', 'oieastbasi'), '[^a-z]', '', 'g');
    if exists (select 1 from public.chat_words cw where norm ~* ('^[a-z]?(' || cw.pattern || ')')) then t := replace(t, r.run, '***'); end if;
  end loop;
  return t;
end $f$;
