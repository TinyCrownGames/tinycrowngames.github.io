# After a publish: are the live files the pushed ones? python live-check.py <worktree> <file> [<file> ...]
# Text files are compared after turning CRLF into LF on both sides; pictures byte for byte.
import subprocess, sys, time, urllib.request
base = 'https://tinycrowngames.github.io/'
root, files = sys.argv[1], sys.argv[2:]
bad = 0
for f in files:
    want = subprocess.run(['git', '-C', root, 'show', 'HEAD:' + f], capture_output=True).stdout
    req = urllib.request.Request(base + f + '?t=' + str(int(time.time())), headers={'User-Agent': 'site-check', 'Cache-Control': 'no-cache'})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            got, code = r.read(), r.status
    except Exception as e:
        got, code = b'', str(e)[:60]
    text = not f.endswith(('.webp', '.jpg', '.png'))
    same = (got.replace(b'\r\n', b'\n') == want.replace(b'\r\n', b'\n')) if text else got == want
    bad += not same
    print('same ' if same else 'DIFF ', code, len(got), f)
for p in ['', 'games/ball-drop/', 'games/ball-drop/join.html', 'privacy.html', 'contact.html']:
    try:
        with urllib.request.urlopen(urllib.request.Request(base + p, headers={'User-Agent': 'site-check'}), timeout=20) as r:
            print(r.status, '/' + p)
    except Exception as e:
        bad += 1; print('FAIL', '/' + p, str(e)[:60])
sys.exit(1 if bad else 0)
