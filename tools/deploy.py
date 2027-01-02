#!/usr/bin/env python3
"""Publish the game.

  python3 tools/deploy.py                    -> TEST  (test.shinobirealms.com, test server, fake ninjas)
  python3 tools/deploy.py live --approved    -> LIVE  (shinobirealms.com, real players)

The rule (see CLAUDE.md): every change goes to TEST first. LIVE is only published after the CEO has
seen it on test and said to ship it. To make that hard to get wrong, LIVE refuses any version that is
not already the one running on TEST.

Browsers keep copies of our JavaScript and CSS files for a few minutes. Without care, a player can end up
running a mix of old and new files after an update. So every published file reference gets a version tag
(?v=<commit>) that changes with each release: browsers then always fetch a matching set.
Run from the repository root, with everything committed on main.
"""
import os, re, shutil, subprocess, sys, tempfile

TARGETS = {
    'test': {'remote': 'https://github.com/Duskzz-design/shinobi-realms-test.git', 'domain': 'test.shinobirealms.com', 'hidden': True},
    'live': {'remote': 'origin', 'domain': 'shinobirealms.com', 'hidden': False},
}

def run(*cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    if r.returncode:
        raise subprocess.CalledProcessError(r.returncode, cmd, r.stdout, r.stderr + f'\n[{" ".join(cmd)}] {r.stderr.strip()}')
    return r.stdout.strip()

args = sys.argv[1:]
target = 'live' if 'live' in args else 'test'
cfg = TARGETS[target]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if run('git', 'status', '--porcelain', cwd=root):
    sys.exit('Commit your changes first.')
ver = run('git', 'rev-parse', '--short', 'HEAD', cwd=root)
m = re.search(r"VERSION = '(\d+\.\d+\.\d+)'", open(os.path.join(root, 'js', 'version.js'), encoding='utf-8').read())
if not m: sys.exit('js/version.js has no VERSION.')
version = m.group(1)

def on_test():
    """The version currently published to TEST (from its last 'Publish <ver>' commit)."""
    try:
        run('git', 'fetch', '-q', TARGETS['test']['remote'], 'gh-pages', cwd=root)
        msg = run('git', 'log', '-1', '--format=%s', 'FETCH_HEAD', cwd=root)
        return msg.split()[-1] if msg.startswith('Publish ') else None
    except subprocess.CalledProcessError:
        return None

if target == 'live':
    if '--approved' not in args:
        sys.exit('LIVE needs the CEO\'s go-ahead. Re-run with: live --approved')
    t = on_test()
    if t != ver:
        sys.exit(f'LIVE refused: this version ({ver}) is not what is on TEST ({t}). Publish it to test and get it approved first.')
    # every live release has its own number: refuse to reuse one that already went live with different code
    try:
        found = run('git', 'ls-remote', 'origin', f'refs/heads/release/v{version}', cwd=root).split()
        tagged = found[0][:7] if found else None
    except subprocess.CalledProcessError:
        tagged = None
    if tagged and tagged != ver:
        sys.exit(f'LIVE refused: v{version} already went live (code {tagged}). Raise VERSION in js/version.js and add a changelog entry.')

tmp = tempfile.mkdtemp()
run('git', 'worktree', 'add', '-f', os.path.join(tmp, 'site'), 'HEAD', '--detach', cwd=root)
site = os.path.join(tmp, 'site')
try:
    # pack the sign-in page's ~65 small files into a few (tools/bundle.mjs); this must work, so a failure stops the publish
    print(run('node', os.path.join(root, 'tools', 'bundle.mjs'), site, cwd=root))
    # make the published files smaller (tools/minify.mjs; skipped with a note if esbuild isn't installed)
    try: print(run('node', os.path.join(root, 'tools', 'minify.mjs'), site, cwd=root))
    except Exception as e: print('minify skipped:', str(e)[:200])
    js_import = re.compile(r"""((?:import|export)[\s{*][^'"]*?from\s*|import\s*\(\s*|import\s*)(['"])(\.{1,2}/[^'"?]+\.js)\2""")
    html_ref = re.compile(r"""((?:src|href)=")((?:\.\./|\./)?(?:js/[^"?]+\.js|css/[^"?]+\.css|assets/fonts/[^"?]+\.ttf))(")""")
    css_ref = re.compile(r"""(url\()(\.\./assets/fonts/[^)?]+)(\))""")
    for d, _, files in os.walk(site):
        if '.git' in d or '/.dev' in d or '/tools' in d:
            continue
        for f in files:
            p = os.path.join(d, f)
            if f.endswith('.js'):
                s = open(p, encoding='utf-8').read()
                s2 = js_import.sub(lambda m: f"{m.group(1)}{m.group(2)}{m.group(3)}?v={ver}{m.group(2)}", s)
                if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
            elif f.endswith('.html'):
                s = open(p, encoding='utf-8').read()
                s2 = html_ref.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={ver}{m.group(3)}", s)
                # the test site stays out of search engines
                if cfg['hidden'] and 'name="robots"' not in s2:
                    s2 = s2.replace('<head>', '<head><meta name="robots" content="noindex, nofollow">', 1)
                if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
            elif f.endswith('.css'):
                s = open(p, encoding='utf-8').read()
                s2 = css_ref.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={ver}{m.group(3)}", s)
                if s2 != s: open(p, 'w', encoding='utf-8').write(s2)
    # working files that are not part of the website
    for f in ('CLAUDE.md', 'README.md', 'netlify.toml', '.gitignore'):
        if os.path.exists(os.path.join(site, f)): os.remove(os.path.join(site, f))
    for d in ('tools', 'supabase', '.github', 'docs'):
        shutil.rmtree(os.path.join(site, d), ignore_errors=True)
    open(os.path.join(site, 'CNAME'), 'w').write(cfg['domain'] + '\n')
    if cfg['hidden']:
        open(os.path.join(site, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /\n')
        for f in ('sitemap.xml',):
            if os.path.exists(os.path.join(site, f)): os.remove(os.path.join(site, f))
    run('git', 'add', '-A', cwd=site)
    run('git', '-c', 'user.name=Duskzz-design', '-c', 'user.email=353151502+Duskzz-design@users.noreply.github.com', 'commit', '-q', '-m', f'Publish v{version} {ver}', cwd=site)
    run('git', 'push', '-q', '-f', cfg['remote'], 'HEAD:refs/heads/gh-pages', cwd=site)
    if target == 'live':
        # each live release is saved as a branch release/vX.Y.Z (this workspace can't push git tags)
        run('git', 'tag', '-f', '-a', f'v{version}', '-m', f'Shinobi Realms v{version} (live)', cwd=root)
        run('git', 'push', '-q', 'origin', f'HEAD:refs/heads/release/v{version}', cwd=root)
    print(f'published v{version} ({ver}) to {target.upper()} (https://{cfg["domain"]})')
finally:
    run('git', 'worktree', 'remove', '--force', site, cwd=root)
    shutil.rmtree(tmp, ignore_errors=True)
