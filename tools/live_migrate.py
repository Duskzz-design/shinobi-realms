#!/usr/bin/env python3
"""Apply new database changes (supabase/p*.sql) to the LIVE database, in order. Run only by .github/workflows/live-release.yml,
which starts only when the CEO has said "ship it" in chat (see CLAUDE.md). Uses the Supabase Management API with the
SUPABASE_ACCESS_TOKEN repository secret, so nobody has to click approve on a pop-up.

- public._ci_migrations on LIVE records applied files; each file and its record go in one request (one transaction).
- First run seeds the record with everything up to p51 (already applied by hand, v0.24.0).
- Refuses to touch anything but the live project. --dry-run lists what would be applied.
"""
import json, os, re, sys, urllib.request, urllib.error
LIVE = 'azetseowvqyqhcnjzvnb'
SEED_UP_TO = 51
tok = os.environ.get('SUPABASE_ACCESS_TOKEN', '')
dry = '--dry-run' in sys.argv
if not tok: sys.exit('SUPABASE_ACCESS_TOKEN is not set.')

def q(sql):
    req = urllib.request.Request(f'https://api.supabase.com/v1/projects/{LIVE}/database/query', data=json.dumps({'query': sql}).encode(),
        headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json', 'User-Agent': 'shinobi-ci'})
    try:
        return json.load(urllib.request.urlopen(req, timeout=120))
    except urllib.error.HTTPError as e:
        raise RuntimeError(f'HTTP {e.code}: {e.read().decode()[:800]}')

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sql_dir = os.path.join(root, 'supabase')
num = lambda n: int(re.match(r'p(\d+)', n).group(1))
files = sorted((f for f in os.listdir(sql_dir) if re.match(r'p\d+.*\.sql$', f)), key=lambda f: (num(f), f))
q("create table if not exists public._ci_migrations (name text primary key, applied_at timestamptz not null default now()); alter table public._ci_migrations enable row level security;")
done = {r['name'] for r in q('select name from public._ci_migrations')}
if not done:
    seed = [f for f in files if num(f) <= SEED_UP_TO]
    q('insert into public._ci_migrations (name) values ' + ', '.join(f"('{f}')" for f in seed) + ' on conflict do nothing')
    done = set(seed); print(f'Recorded {len(seed)} files already on live.')
todo = [f for f in files if f not in done]
if not todo: print('Live database is up to date.')
for f in todo:
    if dry: print('would apply', f); continue
    print('applying', f, flush=True)
    sql = open(os.path.join(sql_dir, f), encoding='utf-8').read()
    try: q(sql.rstrip().rstrip(';') + ";\ninsert into public._ci_migrations (name) values ('%s');" % f)
    except RuntimeError as e: sys.exit(f'FAILED {f}: {e}')
    print('  ok')
