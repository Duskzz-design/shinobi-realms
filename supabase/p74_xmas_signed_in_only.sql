-- Christmas quest actions: only signed-in players may call them (signed-out visitors could reach them before).
-- Safe to run twice.
revoke execute on function public.xmas_info() from public, anon;
revoke execute on function public.start_xmas(text) from public, anon;
revoke execute on function public.xmas_gather(text) from public, anon;
revoke execute on function public.xmas_offer() from public, anon;
revoke execute on function public.xmas_use_cane(text) from public, anon;
grant execute on function public.xmas_info() to authenticated;
grant execute on function public.start_xmas(text) to authenticated;
grant execute on function public.xmas_gather(text) to authenticated;
grant execute on function public.xmas_offer() to authenticated;
grant execute on function public.xmas_use_cane(text) to authenticated;
