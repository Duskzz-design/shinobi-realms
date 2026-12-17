# Shinobi Realms: decision record

Major decisions, newest last, with the reason. Dates are 2026. Plain English; "CEO" is the owner.

| Date | Decision | Why |
|---|---|---|
| Early Nov | Browser game, pixel art, original ninja world with four fighting styles | Free to reach, nostalgic look; own names avoid copying anyone's work |
| Early Nov | GitHub for hosting and the public link; Supabase for data and Google login, Row Level Security on | Cheap, simple, each player sees only their own data |
| 12 Nov | **Test first, live only on the CEO's "ship it"**, asked every time | Protects real players from untested changes |
| 19 Nov | Version numbers (0.MINOR.PATCH); bundle changes and list them before shipping | CEO wants one clear "what's in it" decision, not many small ones |
| 10 Dec | Nightly build task works the backlog on test while the CEO is away; Claude makes design choices and lists them as "Decisions to review" | Keeps progress going without waiting; CEO can overrule before live |
| 10 Dec | Test migrations and battle server updates run by GitHub robots, not by the Supabase connector | Connector approval pop-ups stalled when the CEO was away |
| 11 Dec | Allowed the cloud workspace to reach the test site so Claude can really play it | Online testing found bugs offline checks missed |
| 11 Dec | Netlify no longer used; GitHub Pages is the home (old site later redirects to the real one, 15 Dec) | One place to ship from; no confusion for players |
| 12 Dec | Launch for Christmas now; keep village and rank names; nostalgia pitch ("the free browser ninja RPG we always wanted") | Seasonal window; marketing target is gamers who miss classic browser games |
| 12 Dec | No raid-night promise; Double XP weekends instead | CEO cannot host raid nights; raids need Chunin rank anyway |
| 12 Dec | Every public post needs the CEO's approval; drafts are fine; no outside game names or hashtags | Brand safety and legal safety |
| 12 Dec | No YouTuber outreach yet; focus on owned channels, Reddit by the CEO, Discord | Keep early effort cheap and controllable |
| 13 Dec | Christmas quest became a personal message from the Kage; homes only speed up energy refill while asleep; started early (13 Dec) | CEO feedback: clearer story, fairer homes, start immediately |
| 13 Dec | **No-pop-up live release route**: pushing a `ship-live/` branch runs a robot with a stored key | CEO asked that releases not need approval pop-ups; still gated by "ship it" |
| 15 Dec | Fixed the original element cycle (reversed version rejected); Hospital also heals plain lost health | Balance testing and player confusion |
| 15 Dec | Bundle several backlog items per version before asking to ship | CEO: fewer, bigger decisions |
| 16 Dec | Safety check added to live release (branch name, version and code must match test) | Prevents shipping something never tested |
| 16 Dec | Removed the CEO's personal email from the repo history (all commit ids changed; backups kept privately) | Privacy of a public repo |
| 16 Dec | Dedicated live tester ninja "Bennny" for post-release play checks; CEO OK'd boosting him on live for tests | Real check that live works without touching real players |
| 17 Dec | After every live ship: play-test on PC and phone, save proof screenshots, report plainly | Catch live problems straight away |
| 17 Dec | Privacy page and terms added | Needed for a public game with accounts |

## Standing rules to keep
- Nothing live without "ship it". Never carry an old approval over.
- No secrets, tester links or personal emails in the repo.
- Never delete `release/*` branches (they are the rollback).
- Don't copy real player data into test.
