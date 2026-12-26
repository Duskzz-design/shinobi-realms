# Shinobi Realms: working rules

## Test first, then ask before going live (CEO rule, 12 Nov 2026)

Every change goes to the TEST environment first. Nothing reaches LIVE until the CEO has seen it on
test and explicitly said to ship it ("ship it", "go live", "yes, publish to live" or similar).
Ask for that permission every time. Never assume it, and never carry an earlier approval over to a new change.

| | LIVE (real players) | TEST (fake ninjas) |
|---|---|---|
| Website | https://shinobirealms.com (repo Duskzz-design/shinobi-realms, branch gh-pages) | https://test.shinobirealms.com (repo Duskzz-design/shinobi-realms-test, branch gh-pages) |
| Supabase project | `azetseowvqyqhcnjzvnb` (ninja-mmorpg) | `lkvlpbdjuokemtucjnlk` (shinobi-realms-test) |
| Sign-in | Google | Guest only, through the secret tester link (the word is kept in the private claude.ai project notes, never in this public repo) |

The game picks the server from the address it is opened on (`js/net.js`, `IS_TEST`). The test site shows a purple
"TEST SERVER" badge.

### The steps for every change (workflow from 10 Dec 2026: Claude iterates on test without the CEO)
1. Build it on `main`. Database changes go in a new numbered file `supabase/pNN_name.sql` that is safe to run twice
   (`create ... if not exists`, `create or replace`, `on conflict`). Never edit a file that has already been applied.
2. Commit and push `main`. GitHub Actions (`.github/workflows/test-server.yml`) then, with nobody needed:
   - checks the code and runs the battle smoke test (`node tools/ci_smoke.mjs`; run it locally before pushing too);
   - applies new `supabase/p*.sql` files to the TEST database (`tools/ci_migrate.py`, record in `public._ci_migrations`);
   - deploys the battle server (`supabase/functions/battle` + `js/engine.js`) to TEST.
   Check the run passed (`gh run list -R Duskzz-design/shinobi-realms -L 3`). Do not apply test migrations through the
   Supabase connector any more: its approval prompts stall when the CEO is away. Read-only queries through it are fine.
3. Publish the website to test: `python3 tools/deploy.py`
4. Check it on test.shinobirealms.com on desktop and phone (Playwright offline mode, plus online checks with tester ninjas).
   Also run `node tools/stale_mix_check.mjs https://test.shinobirealms.com` (stale-browser-cache check, see below) and
   click every game action ONLINE once (Train a stat, Mine, Forge, shop, ...): offline mode never uses the server code path, so it cannot catch server-connection bugs.
5. Report: when the CEO is away, game-design choices are made by Claude and listed under "Decisions to review" in the
   report, so the CEO can overrule them before anything goes live. When the CEO is present, ask.
6. LIVE still needs the CEO's "ship it" in chat (CEO's choice, 10 Dec 2026). Before asking, list the whole bundle.
   Only after a clear yes, with no pop-ups and nobody clicking approve:
   a. Make sure the exact commit is on test (`python3 tools/deploy.py`) and the version in `js/version.js` is new.
   b. Push a branch named `ship-live/v<version>` at that commit (`git push origin <commit>:refs/heads/ship-live/v<version>`).
      `.github/workflows/live-release.yml` then runs: a safety check (the branch name, the version number and the code
      must match what is currently published on TEST, and the version must not have gone live with different code),
      the code checks and smoke test, applies the new `supabase/p*.sql` files to LIVE (`tools/live_migrate.py`), and
      deploys the battle server to LIVE. Wait for the run to finish green.
   c. Publish the website: `python3 tools/deploy.py live --approved` (it also saves `release/v<version>` for rollback).
   Never push a `ship-live/*` branch without the CEO's clear yes. Do not apply live migrations through the Supabase connector.
7. Check live and update `claude/changelog.md`. **Do NOT tell the CEO the release is out yet.** (CEO, 22 Dec 2026: this rule was skipped for v0.52.0.)
8. **Live play-test after EVERY live ship (CEO, 17 Dec 2026).** Follow `claude/live-testing.md` and play as the live
   tester ninja Bennny only (sign in with the stored env login `LIVE_TESTER_EMAIL`/`LIVE_TESTER_PASSWORD`; never print or
   save it). On PC and phone: look at the front page, the sign-in and the village; open the Mission Hall; play one fight
   by clicking; and try each new feature of this release as far as Bennny's rank allows. Boosting Bennny on live is only
   allowed when the CEO has OK'd it (he did on 17 Dec 2026). Save screenshots in a dated folder under
   `claude/reports/<date>-live-play/` and tell the CEO plainly what passed and what failed. A failure is reported straight away.
   **Screenshots of every shipped change (CEO, 20 Dec 2026).** The play-test is not done until each change in the shipped
   bundle has at least one screenshot at PC size (1280x800) and one at phone size (390x780) showing that change on
   live (a mission board, a jutsu in the loadout, a page, etc.). Keep it to ONE quick fight and keep live data care
   (only Bennny's row). Attach the pictures to the message that tells the CEO the ship is out, with a plain-English line
   per change saying what the picture shows and whether it passed. A change that cannot be shown is listed as such.
   **Set Bennny's level and rank first (CEO's standing OK, 17 Dec 2026).** Read the release's changelog, pick the lowest
   level and rank that unlocks every new feature (e.g. Genin for rank-up missions and Sensei requests, Jonin for new Jonin
   jutsu), and set Bennny to it before testing. Do it only on Bennny's own row of the live `characters` table
   (project `azetseowvqyqhcnjzvnb`; look up his `user_id` from the `LIVE_TESTER_EMAIL` account, then a single
   `update ... where user_id = <Bennny's id>` that changes only his level, XP, rank and whatever else the feature needs,
   such as ryo or jutsu). First read his row and the column names (read-only), and check afterwards that exactly one row
   changed. Never touch another player or any other table. Put "Bennny set from <old level/rank> to <new>" and why in
   the report. Setting him back down is optional.

**Hard gate (CEO, 22 Dec 2026).** After `deploy.py live --approved` the ship is NOT finished and the "it is live" message is NOT sent
until step 8 is done. Right after publishing, write the Bennny checklist as the first lines of your progress checklist: one line per
change in the bundle (PC + phone picture), one fight, Train, Mine, stale-cache check. A version number check or a curl is never a play-test.
Send one "it is live" message only when every line is ticked, with the pictures attached. If something cannot be shown, say so in that message.
A reply that says "live" without pictures breaks this rule.

### The check gate: nothing is "done" without it (CEO, 26 Dec 2026)
Before ANY change is reported as done: publish it to test, then run `tools/gate/gate.mjs` (how: `docs/CHECK-GATE.md`). It plays the
test site at phone and PC size (sign-in, every village building, a mission fight, an Academy fight, a two-ninja war duel) and
prints PASSED / FAILED / NOT CHECKED. Also: (2) look at the change itself in PC + phone pictures; (3) have a second reviewer (Opus,
read-only) look for what else the change could break; (4) report plainly what passed, what failed and what was not checked
(always including "no real iPhone" unless one was used). Any FAIL means the change is not done. Never state a percentage of confidence.
Attach the gate's `report.md` and key pictures to the report. Run it in the background (it takes 6-10 minutes).

### Old-browser-cache check (21 Dec 2026)
A player whose browser holds an older copy of the game files while we ship can get a second, never-started copy of `js/net.js`
(GitHub Pages serves the newest file for any `?v=` tag), so Train/Mine fail with "null is not an object (evaluating 'sb.rpc')".
Offline tests, the smoke test and a fresh Bennny login cannot see this. Run `node tools/stale_mix_check.mjs <site>` after every
test publish (step 4) and after every live publish (step 7; it is look-only, no login). It must print PASS.

### Nightly work (CEO, 10 Dec 2026)
A scheduled task starts a session every night. It works through `claude/backlog.md` in the claude.ai project
(top items first), using the steps above on TEST only, and writes `claude/reports/YYYY-MM-DD.md` for the morning.
It never changes LIVE. After a live ship, the live play-test in step 8 is done as Bennny.

Exceptions: none by default. If live is broken for players and an urgent fix is needed, still ask first, but say it is
urgent and why. A fix can go to test and live straight after each other once the CEO says yes.

### Versions (CEO, 19 Nov 2026)
- The version number lives in `js/version.js` (`VERSION`, plus the `CHANGES` changelog, newest first). Format `0.MINOR.PATCH`
  while in alpha (`1.0.0` at public launch): MINOR for a feature or balance change, PATCH for a small fix or tweak.
- **Bundling (CEO's choice):** collect changes on test under the next version number, and keep a running list of them.
  When the CEO says ship, the whole bundle goes live as one version. Before asking, list everything in the bundle.
- Every bundle gets a changelog entry in plain English. Set `notice: true` only for MINOR releases: players then see a
  one-time "What's new" note. Small fixes stay quiet.
- `tools/deploy.py live --approved` refuses a version number that already went live with different code, and saves each live
  release as a GitHub branch `release/v0.15.0` (tags can't be pushed from this workspace). To roll back: publish that
  branch's commit again (to test first, then live with approval).
- After each live release, update the changelog in the claude.ai project notes (`claude/changelog.md`).

### Notes
- The test server is on Supabase's free plan and goes to sleep after 7 days without use. Wake it from the Supabase
  dashboard (Restore project) before testing.
- Keep the two databases' structure identical: every migration that lands on live must have landed on test first.
- Never copy real player data into test.
- Rollback branches `release/v*` are permanent: never delete or rewrite them. Old `ship-live/*` branches can be deleted after a release.
- Commits use GitHub's private address (353151502+Duskzz-design@users.noreply.github.com). Never put the CEO's real email in a commit.
- `deploy.py` removes CLAUDE.md, README.md, `.github`, `tools`, `supabase` and other working files from the published website.
- The `main` branch is protected in GitHub against force-pushes and deletion (see README).

### Screens, zoom and taps (CEO, 19 Dec 2026)
Read `docs/SCREENS-AND-TAPS.md` before changing any layout, any CSS `zoom`, or any code that turns a tap into a position.
Short version: on iPhone Safari a tap inside a CSS-zoomed box lands on the wrong tile when positions are worked out with screen arithmetic.
Taps on the fight board are caught by real page elements (`.hx-hit`), the picture keeps a fixed shape (`--ar`), the war field is never zoomed
and blocks double-tap/pinch zoom, and Chrome-only tests are not proof: ask the CEO for a real-iPhone `?diag=1` screenshot.
