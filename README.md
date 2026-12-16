# Shinobi Realms

A pixel-art ninja MMORPG that runs in the browser. Pick a village, train, fight, complete missions and join a clan.
It is an original world inspired by classic ninja stories, with ninjutsu, genjutsu, taijutsu and bukijutsu.

**Play it:** https://shinobirealms.com

## What is in here

- The game itself: the website, the battle rules, the art and the sounds (`index.html`, `play/`, `js/`, `css/`, `assets/`).
- `supabase/`: the database changes (numbered `pNN_name.sql`) and the battle server that decides fight results.
- `tools/`: the scripts that publish the site and check the game works.
- `.github/workflows/`: the automatic jobs described below.

## How changes reach players

There are two copies of the game, so nothing reaches real players untested.

| | Live (real players) | Test (fake ninjas, private) |
|---|---|---|
| Website | shinobirealms.com | a private test address |
| Code home | this repo, `gh-pages` branch | the `shinobi-realms-test` repo, `gh-pages` branch |
| Database | live Supabase project | separate test Supabase project |

1. New work is added to `main`. A job then checks the code, runs a battle test, and updates the **test** database and battle server.
2. The test website is published and checked on desktop and phone.
3. Only when the owner says "ship it" is the same version released to live. A safety check refuses to release
   anything that is not exactly what is on test. Each live release is saved as a branch called `release/vX.Y.Z`,
   which is what we go back to if something goes wrong.

Players sign in with Google. The database uses Row Level Security so each player can only see their own data.

## Secrets

No passwords or private keys live in this repo. The keys the website needs are public "publishable" ones by design.
The real secrets are kept in GitHub's secret store (Settings, Secrets and variables, Actions).

The working rules for the people and AI helpers building the game are in `CLAUDE.md`.
