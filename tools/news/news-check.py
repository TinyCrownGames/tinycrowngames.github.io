# Checks games/ball-drop/news.json against the game's rules before it is published.
# The game drops a message that breaks a rule without any error on the phone, so this check is the only warning.
# Rules from the game project's docs/news.md (branch feature/in-game-news), as sent on 2027-01-01.
# Run:  python news-check.py <path to news.json> [yyyy-MM-dd for "today", default today in UTC]
# Exit code 0 = no problems (warnings may be printed), 1 = problems.
import sys, json, re, datetime

path = sys.argv[1]
today = datetime.date.fromisoformat(sys.argv[2]) if len(sys.argv) > 2 else datetime.datetime.now(datetime.timezone.utc).date()
raw = open(path, 'rb').read()
bad, warn = [], []

if raw.startswith(b'\xef\xbb\xbf'): bad.append('the file starts with a byte-order mark')
if len(raw) > 8192: bad.append('the file is %d bytes, over the 8 KB limit (8192)' % len(raw))
try:
    data = json.loads(raw.decode('utf-8'))
except Exception as e:
    print('PROBLEM: not valid JSON, the game would show nothing:', e); sys.exit(1)

msgs = data.get('messages') if isinstance(data, dict) else None
if not isinstance(msgs, list):
    print('PROBLEM: the file must be an object with a "messages" list'); sys.exit(1)
if isinstance(data, dict) and set(data) - {'messages'}: warn.append('unknown top-level fields: %s' % sorted(set(data) - {'messages'}))
if len(msgs) > 5: warn.append('%d messages: the game reads only the first 5' % len(msgs))

KNOWN = {'id', 'title', 'body', 'minBuild', 'maxBuild', 'until', 'button'}
seen = set()

def text(m, key, top, name, one_line):
    v = m.get(key)
    if not isinstance(v, str) or not (1 <= len(v) <= top): bad.append('%s: %s must be text of 1 to %d characters (it has %s)' % (name, key, top, len(v) if isinstance(v, str) else 'no text')); return
    if one_line and ('\n' in v or '\r' in v): bad.append('%s: %s must be one line' % (name, key))
    odd = sorted({c for c in v if ord(c) > 126 or (ord(c) < 32 and c != '\n')})
    if odd: bad.append('%s: %s has characters that may not be in the game\'s fonts (emoji, dashes, curly quotes): %s' % (name, key, ' '.join('U+%04X' % ord(c) for c in odd)))
    if re.search(r'<[a-zA-Z/]', v): warn.append('%s: %s has a tag; the game shows tags as typed' % (name, key))
    if re.search(r'https?://|www\.', v): warn.append('%s: %s has an address; players cannot tap it' % (name, key))

for i, m in enumerate(msgs):
    name = 'message %d' % (i + 1)
    if not isinstance(m, dict): bad.append(name + ': must be an object'); continue
    mid = m.get('id')
    if not isinstance(mid, str) or not re.fullmatch(r'[a-z0-9-]{1,40}', mid): bad.append(name + ': id must be 1 to 40 lowercase letters, digits and hyphens')
    else:
        name = 'message %d (%s)' % (i + 1, mid)
        if mid in seen: bad.append(name + ': the id is used twice')
        seen.add(mid)
    text(m, 'title', 40, name, True)
    text(m, 'body', 400, name, False)
    for k in ('minBuild', 'maxBuild'):
        if k in m and (isinstance(m[k], bool) or not isinstance(m[k], int) or m[k] < 0): bad.append('%s: %s must be a whole number, 0 or more' % (name, k))
    lo, hi = m.get('minBuild', 0), m.get('maxBuild', 0)
    if isinstance(lo, int) and isinstance(hi, int) and lo and hi and lo > hi: bad.append(name + ': minBuild is above maxBuild, so no build would show it')
    if 'until' in m:
        try:
            if not isinstance(m['until'], str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', m['until']): raise ValueError
            if datetime.date.fromisoformat(m['until']) < today: warn.append('%s: until %s is already past, the game will not show it' % (name, m['until']))
        except ValueError: bad.append(name + ': until must be a real date written yyyy-MM-dd')
    if 'button' in m and m['button'] not in ('none', 'store', 'discord'): bad.append(name + ': button must be none, store or discord')
    if set(m) - KNOWN: warn.append('%s: unknown fields %s' % (name, sorted(set(m) - KNOWN)))
    if i >= 5: warn.append(name + ': beyond the first 5, the game will not read it')

for w in warn: print('warning:', w)
for b in bad: print('PROBLEM:', b)
print('%d bytes, %d messages, %d problems, %d warnings' % (len(raw), len(msgs), len(bad), len(warn)))
sys.exit(1 if bad else 0)
