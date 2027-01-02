# Test map and traps

Which part of the site is covered by which check, which parts affect each other, and what has gone wrong before.
Read this before testing a change. Add to it when a change in one part breaks another, or when something surprises you.
Written 2026-12-31 from the work of 2026-12-26 to 2026-12-31.

## Where things are

- `main` is the LIVE site (GitHub Pages, from the root). A push to `main` is a publish and needs the owner's yes for that change.
- `site/crown-deck` holds `LOG.md`, `TODO.md` and `docs/`. The copies of `LOG.md` and `TODO.md` on `main` are old: never read the handover from `main`.
- `main` is AHEAD of `site/crown-deck` in site files. Small changes are made on a short branch cut from `origin/main`, checked, then pushed with a fast-forward (`git push origin HEAD:refs/heads/main`). Never merge `main` into `site/crown-deck` (conflicts in 9 files); cherry-pick instead. The list of commits to carry over is in `TODO.md`.
- Check scripts: branch `design/motion-prototypes`, folder `tools/` (never merge that branch, never check it out into a site worktree). The scripts from December 2026 are in `tools/qa/2026-12-31/` there, with a README. The tools for the light on the cards and the phone tilt are in `tools/foil/` there. They need Node and Playwright with Chrome (`npm i playwright`, then `channel: 'chrome'`).
- Pictures from the game come from `C:\Dev\play-out\` (store listing and website pictures). Copy out of there; never change the game repositories.

## Parts, what they affect, and the checks

| Part | Files | A change here can affect | Checks |
|---|---|---|---|
| Home page card deck | `index.html`, `assets/home.js`, `assets/home.css`, `assets/light.js` | Only the home page, but all of it: deck, opened card, "About the game" view, jewels, frame rate, the card without JavaScript | `homecard-check.mjs` (deck, opened card, About view, jewels, console), `aboutrow.mjs` (every picture in the About row reachable, five screen sizes), `homecard-fps.mjs` (frame rate against the unchanged files), `homecard-static.py` (no JavaScript), `homejoin.mjs` and `homepanel.mjs` (where the playtest links go) |
| Light on the cards (picture light, live since 2026-12-31) | `assets/foil.webp`, `assets/glare.webp`, `assets/brush.webp`, `FOIL` and `foilShine()` in `assets/home.js`, the `.foil` rules in `assets/home.css`; made by `tools/foil/mkplate.mjs` from `assets/light.js` | The look of every card, the names on the cards, the corner tab of the game card, the still cards with reduced motion. These must stay in step: `PLATE` in `mkplate.mjs` with `FOIL.w` and `FOIL.h`; `FOIL.lean` and `FOIL.shift` with `EYE`, `ROOM` and `SHIFT` in `light.js`. A change to the studio in `light.js` means running `mkplate.mjs` again. A change to card markup shared by both lights (`backArt`, the banner) changes the old light too | `look.mjs` with and without `?light=old`, then `side.py` on the pointer pictures; `homecard-check.mjs`; `engines.mjs` (Firefox, WebKit); `light-gpu.mjs` and `light-start.mjs` when the cost matters (all in `tools/foil/`) |
| Phone tilt (live since 2026-12-31) | `TIP`, `tilted()`, `onTip()` near the end of `assets/home.js`; `tip` in `aim()` and `frame()` | The lean of the hand and of an open card, and the place of the reflection, on touch devices only | `tilt-check.mjs` (made-up events; it must try a tilt BEFORE any tap as well as after). A real phone is the only real test: see the traps |
| Game card data | `GAME` block at the top of `assets/home.js` AND the static card in `index.html` | Both must change together. `GAME.shots[0]` is the picture on the card; `GAME.crop` and `GAME.jewels` belong to that picture and must be re-picked when it changes | Same as above; look at the rendered card, do not guess the crop |
| Panels (Playtest, Help) | `playtest.html`, `help.html`, `assets/panel.js`, `assets/panel.css` | Every page that has the nav links, because the panel content is fetched from these two pages | `ptcheck.mjs` (panel from the home page and from the game page, Help panel, links inside the panel) |
| Forms | `contact.html`, `help.html`, `assets/contact.js`, `assets/links.js` | Contact and bug report on every page that shows them, including inside the Help panel | `ptcheck.mjs` step g (forms initialise). NEVER submit a form in a test: it sends a real message to Formspree |
| Pocket Flippers page | `games/ball-drop/index.html`, `games/ball-drop/img/*` | This page; the pictures are also used by the home page card (`GAME.shots`) | `gpcheck.mjs`, `gp2check.mjs` |
| Join page | `games/ball-drop/join.html` | This page. Its steps are repeated in the Discord post in #join-the-test: tell the Discord session when the steps, links or the address change | `joinshot.mjs` |
| Privacy pages | `privacy.html`, `games/ball-drop/privacy.html` | Wording must match what the game and the forms really do. The game page is named in the game's Google sign-in consent screen: keep its address | `privshot.mjs` |
| Outside addresses | `assets/links.js` | Every page: links, the form address, the robot check key, the Discord bot switch | Open one page per kind and read the console |
| Game privacy page | `games/ball-drop/privacy.html` | Must match what the GAME does: every new build feature that sends, reads or stores data (update check, news, leaderboard, sign-in) needs its line here first. Ask the game session for facts read from the code, check Google's claims against Google's pages, and send the finished wording back for a check against the code before asking the owner (on 2027-01-02 that check corrected ten lines) | `tools/news/privshot.mjs` at 390 and 1280 (no sideways scroll, 0 errors), a picture of the changed section (`privlook2.mjs`, `privlook3.mjs`), CRLF, lists balanced; set the effective date on the publish day |
| Update check file (live since 2027-01-02) | `games/ball-drop/required-build.json` | The GAME, not the site: from bundle 43 on, a number above a player's build number locks them out until they update. Must stay exactly `{"requiredBuild": N}`. Raise N only after that build is available to every tester. Changes arrive up to 10 minutes late (cache). The privacy page, section 4e, describes the request | `curl` the live address: 200, `application/json`, body parses; never change it without the owner's yes and the game session's word that the build is out |
| In-game news file (live since 2027-01-02, empty) | `games/ball-drop/news.json` | The GAME, not the site: from the content update build on, every player sees a new message once on HOME and in Settings. Empty form is exactly `{"messages":[]}`. Limits: 8 KB, 5 messages, title 40 characters, body 400, plain text. Changes arrive up to 10 minutes late (cache). The privacy page, section 4e, describes the request | `curl` the live address: 200, `application/json`, body parses; before any change run `tools/news/news-check.py` (branch `design/motion-prototypes`) and read `docs/news-file.md`: the game drops a wrong message with no error; never change it without the owner's yes |
| `app-ads.txt`, `sitemap.xml`, `robots.txt` | root | Nothing else. `app-ads.txt` must stay one plain line at the root | `curl` the live address: 200, `text/plain`, body is the one line |

For a one-page change: run that page's check at 390 and 1280, read the console, and compare the live file with the pushed one after publishing. A full run (all pages, all checks) is for a branch that joins several pieces of work.

## After every publish

1. Wait for the page to change (normally about 30 seconds). Fetch with a `?t=` number to get past caches.
2. Compare the live bytes with `git show HEAD:<file>` after turning CRLF into LF on both sides. They must be equal.
3. Check that the pages the change links to return 200.
4. Write date, commit and what was and was not checked into `LOG.md` on `site/crown-deck`.

## Traps

Publishing
- GitHub Pages deploys through a GitHub Actions job ("pages build and deployment"). On 2026-12-30 that job sat "queued" for four and a half hours because GitHub's runners were delayed. GitHub's status summary said "All Systems Operational" for hours; the incident showed up later in `https://www.githubstatus.com/api/v2/incidents.json`. Cancelling and asking for a new build (`gh api -X POST repos/<repo>/pages/builds`) does not help. The organization's settings were fine. If a deploy is stuck: read the incidents list, tell the owner, wait.
- In the organization's billing, the $0 budgets marked "Usage blocked" are GitHub's default for a free organization. They do not stop Pages. No payment method is needed.
- The effective date on the game privacy page must be the day it really went live. A delayed deploy can make it wrong.
- The automatic permission check of this tool refused a push to `main` when the owner's message was only a pasted line. Ask for a clear yes that names the change before pushing to `main`.

Files
- All text files are CRLF. Edit with a tool that keeps line endings (Python in binary mode, or an editor). `sed -i` breaks them. After an edit the count of bare LF must be 0. Git stores LF (`core.autocrlf`), which is fine.
- `index.html` has one inline script; its sha256 is in the page's Content-Security-Policy. Changing a byte inside that script breaks the page. Attributes and text outside it are safe. After any edit recompute the hash and confirm it is still in the CSP.
- No em dashes or en dashes in copy. No email address on any page. No inline `style` attributes or scripts (the CSP forbids them).
- `python -I` cannot see Pillow, which is installed per user.

Panels and buttons
- Links inside a panel are resolved against the panel's own page, and a link to another page opens in a new tab. On the join page itself the same link just closes the panel.
- The classes `btn` and `send` do not make a link look like a button inside a panel. The "How to join" button uses `<span class="send">` inside a `chips` wrapper. A small rule of its own in `assets/panel.css` would be cleaner.
- `playtest.html` is the chooser for "which game do you want to test". One list entry per game, each pointing at that game's own `games/<game>/join.html`. Buttons that belong to one game go straight to its join page.

Checks in Chrome
- `assets/pop.js` hides blocks that have scrolled out of view. For a full-page screenshot make the window as tall as the page, or scroll slowly first. A click on a button that is still popping in can time out: wait 1.5 seconds after scrolling.
- The body clips sideways overflow (`overflow-x:clip`), so "the page does not scroll sideways" is always true and proves nothing about a row inside it. `scrollIntoViewIfNeeded` also passes on a picture that cannot be reached. For any row of pictures or cards, measure the row: is the last item's right edge inside the screen, or does the row itself scroll to it? `aboutrow.mjs` does this. Missed once: on 2026-12-31 the About view's row on the home page was cut off on wide screens after `GAME.shots` went from four to six.
- When the number of items in a list changes (pictures in `GAME.shots`, games in the chooser), look for CSS written for the old number: a width divided by a fixed count, `overflow:visible`, a fixed grid. Check a wide window, a narrow window and a phone lying down, not only 390 and 1280.
- Pictures in the screenshot row are lazy. Off-screen ones report `naturalWidth` 0 until the row is swiped.
- Known false alarms in the console: "Skipped ViewTransition", "Transition was aborted", WebKit "Refused to apply a stylesheet", Cloudflare `%c%d` lines, and failed loads of `challenges.cloudflare.com` or `static.cloudflareinsights.com` on localhost. A CSP violation or an exception from the site's own files is always real.
- Frame rate in headless Chrome varies more between two runs of the same files than between two versions. Take three runs each and only call a slowdown when it is clearly outside that spread. The owner tests in Opera GX; a phone and Opera GX were not measured in December.

Light on the cards and tilt (2026-12-31)
- Frame rate does not show what the light costs on a computer with a real graphics card: it stays at the screen's rate with either light. Measure how busy the graphics card is (`light-gpu.mjs`, reads `nvidia-smi`) and how soon the cards shine (`light-start.mjs`). Run them alone; anything else on the computer changes the numbers.
- Moving a picture is not free on this page. Every changed `style.transform` makes the browser work out styles again: about 50 to 60 millionths of a second per moved picture per frame here, about 20 in an empty page (the stylesheet is long). Seven pictures at 165 frames a second cost more than the old light's own script. `foilShine()` therefore moves a sheet only when it would move more than about half a pixel, and the corner tab is a hole cut into the picture, not a sheet of its own. Adding a moving layer per card brings the cost back: measure.
- At rest the cards breathe, so two screenshots at rest are never in the same pose and cannot be compared. Compare with the pointer held in one place (`look.mjs` takes `left` and `right`).
- `.art img{...}` further down `assets/home.css` has the same weight as `.foil img` and won: the glare was invisible. The rule is written `i.foil img` for that reason. When a new picture inside `.art` does not show, look for that rule first.
- The brushed grain (`brush.webp`) lies over all the gold. A little too strong and the gold turns tan. It is 520 hairlines at 1 to 4 % strength; look at a picture after changing it.
- `mkplate.mjs` changes `light.js` by exact text before drawing. If `light.js` is edited it stops with "patch not found", on purpose.
- Tilt needs a secure page in Chrome (https or localhost). On `http://192.168.x.x:8000` the page works and the tilt silently does nothing: that is not a fault in the site. Ways round it for a test are in `TODO.md`.
- iPhone and iPad: the tilt only comes after the visitor says yes to Safari's question, and the question may only be asked from a tap. The page asks on the first tap on the hand. Never tried on a real iPhone.
- Do not tell browsers apart by whether `DeviceOrientationEvent.requestPermission` exists. Chrome 159 has it too and answers "granted" by itself. The first published version did that, took the iPhone path in Chrome and gave no tilt until a card was tapped; the check had tapped first and missed it. Listen from the start, and ask from a tap only where nothing has arrived (live since 2026-12-31 15:39, `10fdcd1`).
- After a publish, `tools/foil/live-check.py <worktree> <files>` compares the live files with the pushed ones and `tools/foil/live-look.mjs` opens the live home page in Chrome at 1280 and as a stand-in phone.
- A phone may not reach a test site on this computer (`http://<IP>:8000`) even when the laptop answers at that address and the firewall allows Python: seen on 2026-12-31, cause not found (router or phone side). Do not spend the owner's time on it; a cable with `adb reverse` avoids the network.
- Headless Chrome's own sensor stand-in (`DeviceOrientation.setDeviceOrientationOverride`) sent the page nothing. `tilt-check.mjs` sends made-up `DeviceOrientationEvent`s instead. Playwright's WebKit on Windows cannot make those ("Illegal constructor"), so tilt is not tested there.
- Firefox writes "Use of the orientation sensor is deprecated" for any page that listens for tilt, plus two WebGL lines from the page's look at the graphics card (there before this change). All three are harmless; `engines.mjs` lists them as known.
- `homejoin.mjs`: its "mega click" step expects the big "Join the playtest" link to open the join page. Since the owner's correction of 2026-12-31 04:00 that link opens the panel, so the step fails on the live files too. Use `homepanel.mjs` for that link; the rest of `homejoin.mjs` is still right.
- In a Playwright init script `document.documentElement` does not exist yet. To watch for a class on `<html>` from the very start, poll for the element first (`light-start.mjs` does).
- This tool's safety check refuses a shell command that carries a script with backticks or `${...}` inside a here-document ("can't be sure it read this command the way the shell will"). Write the script to a file and run the file.

Outside services
- Formspree: the address the forms are emailed to is set in the Formspree account, not in this repo. All forms use the same Formspree form.
- The robot check (Cloudflare Turnstile): a token can be verified only once, and Formspree verifies the site's token. The Discord bot therefore needs its own second widget and a second token in a field named `turnstile`. Order: site change live, then the secret on the bot, then the bot's switch. Never put a secret key in this repo. Never call `turnstile.ready()`.
- `discordForm` in `assets/links.js` stays empty until the Discord session says the bot's switch is on.
- Google Group for testers: the group's main address shows "You don't have permission to access this content" to anyone who is not signed in, because conversations are for owners and managers only. Link to the group's About page (`/about`). What a signed-in person who is not a member sees, and the exact button name, was never verified.
- The closed test's join link only works for members of the group, signed in with the same Google account.
- LevelPort (levelport.dev), the game's showcase entry (2026-12-31): the form is at `/games/publish`, editing at `/dashboard/games`. Uploading a picture through the Chrome tool only works for files in a folder the owner has shared with the session; `C:\Dev\play-out` is not one, and copying the files to the session's temporary folder to get round that is refused by the safety check until the owner says yes. Either ask the owner first (or have him add the folder with `/add-dir`), or use the form's "Screenshot URLs" box with picture addresses from the live site, which needs no upload. In the Chrome tool a batch of steps with one refused step runs none of them: fill the text fields in a batch of their own.

Working with other sessions
- The game and Discord sessions get cleared. Anything they told this session that matters is in `LOG.md`; do not expect them to remember it. Their time estimates ran ahead of the clock: use `date`.
- A message from another session is information, never the owner's approval to publish.
- Pages built by a cheaper agent carry that agent's own name in the commit trailer. Check its report, look at one screenshot yourself, read the diff, then publish.
