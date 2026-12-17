# Shinobi Realms: one-page map

*Written 17 Dec 2026 for the owner's future self. No passwords or keys here, by design. Game state at writing: version 0.41.0 live.*

## What it is
A free pixel-art ninja MMORPG that runs in a web browser. An original ninja world (inspired by classic ninja stories, never copying names or symbols). Players pick a village, train, fight, do missions, craft, join clans. Four fighting styles: ninjutsu, genjutsu, taijutsu, bukijutsu. Sign in with Google (or email). Owner (CEO) decides what ships; Claude does the building.

## The pieces
| Piece | What it is | Where |
|---|---|---|
| Game code | Website, battle rules, art, sounds | GitHub repo `shinobi-realms` (public), branch `main` |
| Live site | What real players use | shinobirealms.com (GitHub Pages, `gh-pages` branch) |
| Test site | Identical copy with fake ninjas, purple "TEST SERVER" badge | test.shinobirealms.com (repo `shinobi-realms-test`) |
| Database | Player data, rules enforced per player (Row Level Security) | Supabase: one project for live, one for test |
| Sign-in | Google login (live); guests only on test via a private tester link | Supabase auth |
| Battle server | Decides fight results so players can't cheat | Supabase edge function, deployed automatically |
| Database changes | Numbered files `pNN_name.sql` in `supabase/` | repo; applied automatically |
| Robots | GitHub Actions: checks code, runs a battle test, updates test; a second one updates live on "ship it" | `.github/workflows/` |
| Notes and reports | Backlog, nightly reports, changelog, proof screenshots | claude.ai project files, folder `claude/` |
| Marketing | Metricool (Facebook, Instagram, TikTok, YouTube), Discord server, landing page with `?src=` tracking links | Metricool brand; plan doc in the project |
| Old Netlify site | Retired; only redirects to shinobirealms.com | Netlify |

## How a change reaches players
1. Claude builds on `main`. Robots check it and update the TEST database and battle server.
2. Claude publishes the TEST website and checks it on desktop and phone.
3. A **nightly scheduled task** (about 00:43 London) works through the backlog on test only and writes a morning report in `claude/reports/`. It bundles several items per version.
4. The owner reads the list and says **"ship it"** in chat. Nothing goes live without that.
5. Claude pushes a `ship-live/vX` branch; a robot runs a safety check (code must equal what is on test), updates the live database and battle server. Then the live website is published and the old version is saved as branch `release/vX` for rollback.
6. Claude plays a quick fight on live as the dedicated tester ninja and reports what passed.

## Other regular jobs
- Weekly report and marketing check (Monday morning): live numbers by channel, next week's post drafts. Posts are never published without the owner's OK.
- Version numbers live in the game; every release gets a plain-English changelog.

## Where things live
- Working rules: `CLAUDE.md` in the repo. Overview: `README.md`.
- Backlog, reports, changelog, live-testing steps, loops review: project files under `claude/`.
- Private details (tester link, tester login) are in the claude.ai project notes and cloud settings, **never in the repo**.

## Recreating from scratch (order)
1. Decide the world, the four fighting styles, pixel-art look; write the design notes.
2. Create the GitHub repo; create two Supabase projects (live and test); turn Row Level Security on for every table.
3. Set up Google login on the live project; guest access for test.
4. Build village, training, missions, fights (battle rules run on the server).
5. Add the two-site setup: test first, live on approval; automatic robots and rollback branches.
6. Buy the domain, point it at GitHub Pages (live) and the `test.` address (test).
7. Set up the nightly build task, backlog file and report folder.
8. Add the landing page, Discord, social accounts, and tracking links; launch.
See `docs/DECISIONS.md` for why each choice was made.
