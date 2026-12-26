# The check gate (automatic play-through)

Added 26 Dec 2026 at the CEO's request: before any change is reported as done, an automatic play-through must run on the
TEST site at phone and PC size and say plainly what passed, what failed and what was not checked. Test site only; it refuses
to run against shinobirealms.com.

## Run it

```
cd /opt/node-tools
node /home/user/shinobi-realms/tools/gate/gate.mjs --out /mnt/project-files/claude/reports/<date>-gate
```

- Takes about 6 to 10 minutes for both sizes. Run it in the background and poll (`nohup ... &`), tool calls time out at 10 minutes.
- Options: `--sizes pc,phone`, `--only front,village,buildings,walk,train,fight,war`, `--site`, `--reuse` (keep the same test ninjas between runs; default is brand-new ninjas every run so every run starts the same).
- Needs the private tester word: env `SR_TESTER_LINK`, or the one-line file `/mnt/project-files/claude/test-gate/tester-link.txt` (never put it in this repo).
- Output: `report.md` / `report.json` plus a picture of every step (PC and phone) in the `--out` folder. Exit code 0 = nothing failed.
- Publish the change to test first (`python3 tools/deploy.py`) and wait about a minute for the site to update, then run it.

## What it checks (each at 1280x800 and 390x780)

| Stage | What it does |
|---|---|
| front | Front page loads, nothing sticks out sideways, no errors |
| village | Guest sign-in, new ninja, enter village; village screen has its picture and buttons |
| buildings | Opens Academy, Mission Hall, Tool Shop, Arena, Forge, Library, Hospital, Ramen, Auction House, Kage Tower, World Map, Mine, Hunting Grounds, Herb Garden; each must open with content, fit the phone screen, close again and raise no errors |
| walk / train | Click-walk across the village; Train window opens |
| fight | Plays a real Mission fight and an Academy lesson fight to the end through the real server |
| war | Two ninjas (Pine and Ember) meet on a war field, one ambushes the other, both play the duel to the end |

Every page error, console error and failed server call (HTTP 400 or worse) during a stage makes that stage FAIL, with the call's name in the note.

## What it can NOT check (always say so in the report)
- A real iPhone / Safari. This is Chrome with a phone-sized screen. See "iPhone" below.
- Sound, music, and how it feels (pictures must still be looked at by a person or by the reviewer).
- Anything on the live site.
- Parts it does not walk: clans, Sensei, homes, Endless Tower climbing, Wanted Poster fights, crafting, stealth. Add a stage when a change touches one.
- The war duel is SKIPPED (reported "not checked") if no war is active on the test site. Add one (test database only, lkvlpbdjuokemtucjnlk):
  `insert into public.wars (territory, attacker, defender, ends_at) values ('watchtower','pine','dune', now() + interval '60 days');`
  (a 60-day one was added on 26 Dec 2026).

## Test-only helper in the TEST database
`public.gate_boost(rank, level)` raises the caller's own ninja to Genin level 10, but only for ninjas whose name starts with `Gate`.
It exists ONLY on the test database (created through the connector, not in a `supabase/p*.sql` file, so the live release can never copy it).
Do not add it to a migration file. If the test database is rebuilt, re-create it from the bottom of this file.

```sql
create or replace function public.gate_boost(p_rank text default 'Genin', p_level int default 10)
returns void language plpgsql security definer set search_path to '' as $$
begin
  update public.characters set rank = p_rank, level = greatest(level, p_level), strength = greatest(strength, 20), agility = greatest(agility, 20),
    intelligence = greatest(intelligence, 20), willpower = greatest(willpower, 20), energy = greatest(energy, 20)
  where user_id = auth.uid() and name like 'Gate%';
end $$;
revoke all on function public.gate_boost(text, int) from public;
grant execute on function public.gate_boost(text, int) to anon, authenticated;
```

Test hooks in the game used by the gate (only active on the test site with `&netdebug` in the address): `window.__game` (opens each building, `duels`) and `window.__hx` (drives a fight).

## Using it as the "done" gate (CEO rule, 26 Dec 2026)
A change is not done until, on the test site: (1) the gate has run at phone and PC size; (2) the change itself has been looked at in pictures
(add a stage or take screenshots for it); (3) a second reviewer (Opus, read-only) has looked for what else the change could break;
(4) the report says plainly what PASSED, FAILED and was NOT CHECKED (including "no real iPhone"). Any FAIL means not done.
Never claim a percentage of confidence.

## iPhone (planned)
Goal: all iPhone testing done by Claude, not by the CEO's taps.
1. **Self-check link (no cable, no Mac):** a private test-site address (the tester word plus `&selfcheck`) that, when opened on the iPhone, runs the same
   building / fight checks inside the phone's own Safari, and sends the results and a few screenshots back to the test database for Claude to read.
   Not built yet. The CEO only has to open the link once per release and leave the screen on.
2. **Remote control (needs a Mac):** a Mac with Safari's Web Inspector / `safaridriver` and the iPhone plugged in lets the same `gate.mjs` drive the real phone.
   A Windows PC can attempt this with `ios-webkit-debug-proxy` plus the Playwright/WebKit-on-iOS route, but it is unproven.
The gate is written so a run can later be pointed at a real phone by swapping the browser launcher.
