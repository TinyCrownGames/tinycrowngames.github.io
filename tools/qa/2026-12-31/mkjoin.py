import re, sys
root = sys.argv[1]
src = open(root + '/games/ball-drop/privacy.html', 'rb').read().decode('utf-8').replace('\r\n', '\n')

title = 'Join the Pocket Flippers test | Tiny Crown Games'
desc = 'How to join the closed test of Pocket Flippers on Google Play: three short steps for Android.'
url = 'https://tinycrowngames.github.io/games/ball-drop/join.html'

top = src[:src.index('<h1>')]
foot = src[src.index('</div></main>'):]
def sub(pat, rep):
    global top
    top, n = re.subn(pat, lambda m: rep, top)
    assert n == 1, (pat, n)
sub(r'<title>[^<]*</title>', '<title>%s</title>' % title)
sub(r'<meta name="robots"[^>]*>', '<meta name="robots" content="noindex"><!-- remove when the join link is in place -->')
sub(r'<meta name="description"[^>]*>', '<meta name="description" content="%s">' % desc)
sub(r'<link rel="canonical"[^>]*>', '<link rel="canonical" href="%s">' % url)
for p in ('property="og:title"', 'name="twitter:title"'):
    sub('<meta %s[^>]*>' % p, '<meta %s content="%s">' % (p, title))
for p in ('property="og:description"', 'name="twitter:description"'):
    sub('<meta %s[^>]*>' % p, '<meta %s content="%s">' % (p, desc))
sub(r'<meta property="og:url"[^>]*>', '<meta property="og:url" content="%s">' % url)

body = '''<h1>Join the Pocket Flippers test</h1>
<p>Pocket Flippers is in closed testing on Google Play. Anyone with an Android phone (Android 7.1 or newer) and a Google account can join. It takes three steps.</p>

<h2>Three steps</h2>
<ol>
<li><b>Ask to join the testers group.</b> Open the <a href="https://groups.google.com/g/pocket-flippers-testers" rel="noopener">Pocket Flippers testers group</a> and ask to join. Use the Google account that the Play Store on your phone uses. We approve each request by hand, so there can be a wait.</li>
<li><b>Accept the test invitation.</b> When you are in the group, open the join link on your phone and accept. <!-- JOIN-LINK: replace the next sentence with the link when the owner has it --><span>The join link will be here as soon as Google has approved the test. Please check back in a few days.</span></li>
<li><b>Install the game.</b> That page takes you to Google Play, where you install Pocket Flippers. If Google Play says the game is not available, wait a few minutes and try again.</li>
</ol>

<h2>Good to know</h2>
<ul>
<li><b>Stay for at least 14 days, please.</b> Google asks for 12 testers over 14 days before we may release the game for everyone. Every tester who stays helps.</li>
<li><b>It is a test version.</b> The ads are Google's sample ads marked "Test Ad". Purchases are not meant to be used yet.</li>
<li><b>Were you in the earlier internal test?</b> Leave that test first. Otherwise you will not get this one.</li>
<li><b>Tell us what you find.</b> In the game, SEND FEEDBACK is in Settings and in the pause menu. You can also <a href="../../contact.html">write to us</a>.</li>
<li><b>Your data.</b> The <a href="privacy.html">Pocket Flippers privacy policy</a> says what the test version collects.</li>
<li><b>Talk to other players.</b> <a href="../../discord/">Join our Discord</a>.</li>
</ul>

<p><a href="./">Back to Pocket Flippers</a></p>
'''
open(root + '/games/ball-drop/join.html', 'wb').write((top + body + foot).replace('\n', '\r\n').encode('utf-8'))
