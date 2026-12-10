#!/usr/bin/env python3
"""Apply new database changes (supabase/p*.sql) to the TEST database, in order. Run by GitHub Actions.

  TEST_DB_URL=postgresql://... python3 tools/ci_migrate.py [--dry-run]

- Keeps a record of applied files in public._ci_migrations, so each file runs once.
- Each file runs in one transaction: if anything in it fails, nothing from it is kept and the run stops.
- Refuses to run against the LIVE project. LIVE changes are applied only after the CEO says "ship it" (see CLAUDE.md).
"""
import os, re, subprocess, sys

TEST_REF, LIVE_REF = 'lkvlpbdjuokemtucjnlk', 'azetseowvqyqhcnjzvnb'
# files already on TEST when this runner was introduced (10 Dec 2026); they were applied by hand
ALREADY_ON_TEST_AT_START = 'p32_rebalance_moves.sql'

url = os.environ.get('TEST_DB_URL', '')
dry = '--dry-run' in sys.argv
if not url: sys.exit('TEST_DB_URL is not set.')
if LIVE_REF in url: sys.exit('Refusing: this is the LIVE database. Live changes need the CEO\'s "ship it".')
if TEST_REF not in url: sys.exit('Refusing: TEST_DB_URL does not point at the test project (%s).' % TEST_REF)

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sql_dir = os.path.join(root, 'supabase')
def order(name):
    m = re.match(r'p(\d+)', name)
    return (int(m.group(1)) if m else 10**6, name)
files = sorted((f for f in os.listdir(sql_dir) if re.match(r'p\d+.*\.sql$', f)), key=order)

def psql(*args, sql=None):
    r = subprocess.run(['psql', url, '-v', 'ON_ERROR_STOP=1', '-X', '-q', '-t', '-A', *args], input=sql, capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr.strip() or r.stdout.strip())
    return r.stdout.strip()

psql('-c', 'create table if not exists public._ci_migrations (name text primary key, applied_at timestamptz not null default now()); '
           'alter table public._ci_migrations enable row level security;')
done = set(x for x in psql('-c', 'select name from public._ci_migrations').splitlines() if x)
if not done:  # first run: record what was already applied by hand
    seed = [f for f in files if order(f) <= order(ALREADY_ON_TEST_AT_START)]
    psql('-c', 'insert into public._ci_migrations (name) values ' + ', '.join("('%s')" % f for f in seed) + ' on conflict do nothing')
    done = set(seed)
    print(f'Recorded {len(seed)} files that were already on test.')

todo = [f for f in files if f not in done]
summary = []
if not todo: print('Test database is up to date.')
for f in todo:
    if dry: print('would apply', f); continue
    print('applying', f, flush=True)
    try:
        psql('--single-transaction', '-f', os.path.join(sql_dir, f))
    except RuntimeError as e:
        print(f'FAILED: {f}\n{e}')
        summary.append(f'| {f} | ❌ failed |')
        open(os.environ.get('GITHUB_STEP_SUMMARY', os.devnull), 'a').write('### Test database\n| File | Result |\n|---|---|\n' + '\n'.join(summary) + f'\n\n```\n{e}\n```\n')
        sys.exit(1)
    psql('-c', f"insert into public._ci_migrations (name) values ('{f}')")
    summary.append(f'| {f} | ✅ applied |')
open(os.environ.get('GITHUB_STEP_SUMMARY', os.devnull), 'a').write('### Test database\n' + ('| File | Result |\n|---|---|\n' + '\n'.join(summary) if summary else 'Up to date, nothing new.') + '\n')
