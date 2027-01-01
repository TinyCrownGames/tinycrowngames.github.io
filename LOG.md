# Site log

## 2027-01-01 (18:20): file for the game's update check and a privacy page line. DRAFT, NOT PUBLISHED

- Asked for by the game session ("ball drop master 12/31/2026") as a relayed request; it reports the owner's decision in its session: "rebuild 43 with the update check using the version file". A relayed message is not the owner's yes, so this is a draft: branch `site/required-build` (`bb18224`, one commit on top of `main` `10fdcd1`, pushed). `main` was not touched. The owner is asked in the website session.
- New file `games/ball-drop/required-build.json`, content exactly `{"requiredBuild": 0}` (20 bytes, no byte-order mark, no line ending). To be served at `https://tinycrowngames.github.io/games/ball-drop/required-build.json`. From bundle 43 on the game reads it at start; a number above the installed build number shows "UPDATE NEEDED" with a button to Google Play and the game cannot be played until updated. 0 forces nothing. A missing or unreadable file counts as 0 (game session's statement), so nothing breaks before it is published; today the address returns the site's 404 page.
- RULE for later: raise the number only after the new build is available to every tester in Google Play, or players are sent to a store page with no update. GitHub Pages lets files be cached for 10 minutes (`Cache-Control: max-age=600`), so a change reaches phones up to 10 minutes late. Builds 42 and older never read the file.
- `games/ball-drop/privacy.html`: section 4e is now "The date, the update check and links" with one new paragraph (newer versions fetch one small file from our website at start; no ID, no cookie, no account; the IP address is seen by GitHub, the website's host; the game keeps nothing; a button opens Google Play), and a GitHub row in the table of services in section 5 with a link to GitHub's privacy statement (returns 200). The effective date is still December 31, 2026: set it to the day of publishing.
- Checked: `privshot.mjs` at 390 and 1280: no sideways scroll, 0 console errors; the changed section looked at at 390; the services table still fits its box at 390 (358 of 358 px); the file parses as JSON and is served as `application/json` by the test server; page: 188 CRLF, bare LF 0, tags balanced, no long dashes, no email address.
- Not checked: the game itself (no bundle 43 here), how GitHub Pages labels the file (expected `application/json`; confirm after publishing), a real phone, legal review of the wording.

## 2026-12-31 (15:53): Pocket Flippers has a page on LevelPort

- The owner asked in the website session for an entry on LevelPort (levelport.dev, a showcase site for games) through "Add game", in his signed-in Chrome. It is up and shows "Live": `https://levelport.dev/games/pocket-flippers-894258be90`. Account: the owner's own (Charles Orlanda, @Chxck); manage it under `https://levelport.dev/dashboard/games`, "Edit game". Nothing on our website changed.
- What the entry says: title Pocket Flippers; genres Pinball, Arcade, Casual; platform Android; engine Unity; status "In development"; availability Free; single player; developer type "Small team" (the owner's answer: he and Sy worked on it); the AI box is ticked (the owner's answer); release date left empty (shows "To be announced"); system requirements "Android 7.1 or newer, phone or tablet"; button "Join the Android playtest" to `https://tinycrowngames.github.io/games/ball-drop/join.html`. The short text and the long text are the game page's facts for build 42 (closed testing, 75 levels, 3 worlds, 3 bosses, 4 boosters, what it costs), with links to the home page, `/discord/` and the game privacy page.
- Pictures: cover `C:\Dev\play-out\website-pictures\preview-1200x630.png`, page header `C:\Dev\play-out\store-listing\feature-b.png` (both uploaded with the owner's yes), and six screenshots given as addresses of the live site: `games/ball-drop/img/shot-1.webp` to `shot-6.webp`. LevelPort shows them from our site, so if those files are renamed or removed the entry loses its screenshots.
- Checked: the game page opens, cover, header and the screenshot strip show, the text and the join button are there. Not checked: the page signed out, on a phone, and what LevelPort's review does ("Games may be reviewed before they appear publicly").
- Not done: no trailer, no support link, no post in the LevelPort feed beyond the one the site made itself ("Updates (1)").

## 2026-12-31 (15:39): join page list and the tilt fix are LIVE

- The owner wrote in the website session: "Yes publish the join page and the tilt fix". `main` is `10fdcd1` (fast-forward from `3b5ee30`, pushed 15:39): `2863347` (the join page list, the game session's draft, see the next entry) and `10fdcd1` (the tilt fix; the same change as `6c18495` on branch `site/tilt-no-tap`, moved on top of the join commit; `assets/home.js` is byte for byte the file that was checked).
- Join page, checked before the push: diff read in full (text only, one file); `joinshot.mjs` at 390 and 1280: no sideways scroll, 0 console errors, phone-width picture looked at; file: 82 CRLF, bare LF 0, tags balanced, no long dashes, no email address, both Google links unchanged. Not checked by this session: whether the statements about 32-bit phones and shop charges are right (they come from the game session's read of Play Console and Google's help), a real phone, other browsers.
- Tilt fix, checked before the push (on `6c18495`, same file): `tilt-check.mjs` 17 steps all passed, including "tilt is on before any tap"; `homecard-check.mjs` 0 problems at 390 and 1280.
- Checked live at 15:40: `live-check.py`: `games/ball-drop/join.html`, `assets/home.js`, `assets/home.css`, `index.html` and `assets/foil.webp` are the pushed files; home, game page, join page, site privacy and contact return 200; the live join page has the new heading and the shop line. `live-look.mjs`: picture light on at 1280 and on the 390 stand-in phone, console clean, and the stand-in phone now gets the tilt before any tap.
- The picture light and the tilt are still on trial. To take them back when the owner says so: in a worktree on `origin/main`, `git revert 10fdcd1 81f286d` (the tilt fix first, then the light), check the home page, `git push origin HEAD:refs/heads/main`. The join page commits (`3b5ee30`, `2863347`) touch another file and stay.
- The game session published `3b5ee30` to `main` itself at 14:57 (its own entry below). Its request to publish `2863347` reached this session as a relayed message; this session waited for the owner's own yes, as the rule says.
- Not done: the Discord post in #join-the-test still has the three steps only, without the new list. Still not checked: a real phone, an iPhone, real Safari, Opera GX.

## 2026-12-31 (15:17): join page, "If something does not work". Draft; LIVE since 15:39, see the entry above

- Branch `site/join-edge-cases` (`2863347`, one commit on top of `main` `3b5ee30`, pushed). `main` was not touched. Needs the owner's yes. (Given at 15:39 in the website session; published as written here.)
- Why: the owner asked for a check of what else can trip up a new tester. Google's help says a test link "can take several hours", so the live note's "about 15 minutes" and "after an hour" are too tight.
- What it changes in `games/ball-drop/join.html`: the note becomes a list "If something does not work" (Google's wait, the Play Store app's account, links opened inside Messenger or Discord, search does not find a closed test, an earlier copy from a file, 32-bit phones, work or school accounts). Good to know: do not leave the test or the group, and a plain "do not buy anything in the shop yet" (testers who are not licence testers are charged). Intro says "personal Google account"; step 1 says Google emails you when you are in.
- Checked: tags balance (`p` 4/4, `li` 17/17, `ul` 2/2, `a` 15/15). NOT checked by the game session: a look in a browser or on a phone. (The website session looked at it in Chrome at 390 and 1280 before publishing, see above.)

## 2026-12-31 (14:57): join page says that Google Play can be slow after joining. LIVE

- Why: new testers saw "You are a tester" on the test page, but on one phone the Play Store did not show the game and on another the download did not start. It cleared by itself after about 15 minutes. The Play Console and the testers group were checked (read only) and nothing was wrong there: release 42 live on the closed test, right group attached, the Philippines and the UAE in the country list, no pending members.
- Asked for by the owner: "Make website do this changes and publish asap".
- What changed: `games/ball-drop/join.html` only. A note under the three steps says that the wait is normal, that it took about 15 minutes for the first testers and can take longer, to open the test page link again, and after an hour to check the Play Store app's account and write to us. Step 3 now points to the note instead of "wait a few minutes". The 15 minutes is an estimate from the owner's chat and the group's join times.
- Published: `main` is `3b5ee30` (fast-forward from `81f286d`, pushed 14:57). Made in a worktree on `origin/main`; this branch was not touched.
- Checked: the live page serves the new text (third try, about 30 s after the push); the page's `p`, `li` and `a` tags balance. NOT checked: a look in a browser, a phone.
- For the trial of the picture light: `3b5ee30` sits on top of `81f286d` but touches another file, so `git revert 81f286d` still works as written in the entry below. Do not revert `3b5ee30` with it.

## 2026-12-31 (12:46): picture light and phone tilt are LIVE, on trial

- The owner could not reach the test site from his phone and wrote: "can you just publish it and revert when I tell you to?". Published under that: `main` is `81f286d` (fast-forward from `23f2f71`, pushed 12:46). It is on trial: the owner looks at it on his phone and may ask for it to be taken back.
- To take it back when the owner says so: in a worktree on `origin/main`, `git revert 81f286d` (and any commit made on top of it for the tilt), check the home page, then `git push origin HEAD:refs/heads/main`. A revert is a new commit, never a forced push.
- Checked live at 12:47 (`live-check.py`): `assets/home.js`, `assets/home.css`, `assets/foil.webp`, `assets/glare.webp`, `assets/brush.webp`, `index.html` and `assets/light.js` are the pushed files; home, game page, join page, site privacy and contact return 200. `live-look.mjs` (Chrome, 1280 and a 390 stand-in phone): picture light on, sheet loaded and moving, old light not loaded, console clean. Before the push: `homecard-check.mjs` on the exact commit, 0 problems at 390 and 1280.
- FOUND AFTER PUBLISHING: on the live version the tilt only starts after the first tap on a card, in Chrome as well. Cause: Chrome 159 has `DeviceOrientationEvent.requestPermission` too (it answers "granted" by itself, even without a tap), so the page took the iPhone path and waited for a tap before listening. The earlier tilt check tapped a card before its first tilt and so did not see it. This session's mistake: the check never tried a tilt before a tap.
- Fix DRAFTED, NOT published: branch `site/tilt-no-tap` (`6c18495`, one commit on top of `81f286d`, pushed). The page listens from the start and asks from the first tap only where the tilt has not arrived yet. `tilt-check.mjs` has a new step "tilt is on before any tap" and passes (17 steps, all passed); Chrome's own sensor stand-in now reaches the page too. `homecard-check.mjs`: 0 problems. Needs the owner's yes.
- Still not checked: a real phone (that is what the trial is for), an iPhone, a phone on its side, real Safari, Opera GX.
- The test site on this computer: the owner's phone could not open `http://192.168.0.193:8000/`. From this laptop that address answered and the firewall rule for Python was there, so the cause is on the network or phone side (for example the router keeping devices apart, or the phone on mobile data). Not looked into further.

## 2026-12-31 (05:50): picture light and phone tilt on the home page cards. TEST BRANCH, NOT PUBLISHED

Asked for by the owner: a cheaper way to do the reflection on the home page cards (his idea: a picture of lit metal on the cards that gives the illusion of a reflection), and the tilt of the phone moving the cards. Both are built on branch `site/cheap-reflection` (`81f286d`, one commit on top of `main` `23f2f71`, pushed). `main` was not touched. To look at it: `TODO.md`, START HERE.

What was built
- The light is now three pictures the browser slides, not a renderer. `assets/foil.webp` (30 KB) is one flat sheet of the cards' gold as the studio lights it, 5.6 by 3.6 card heights. It lies under the ink of every card and each card is a window on to it; when a card moves or leans, its piece of the sheet slides, the way a reflection does. `assets/glare.webp` (28 KB) is the same for the varnish over the game picture. `assets/brush.webp` (10 KB) is a tile of faint hairlines that stays put on the card. The card names are letters cut out of the same sheet. The lit edge of a card is now a fixed thin line.
- The pictures are made from the old renderer itself (`tools/foil/mkplate.mjs`), so the gold has the same colour and the same lights as before. `assets/light.js` stays in the repo for that, and for the switch below.
- `?light=old` at the end of the address brings the calculated light back, to compare side by side.
- Tilt: on a device with a touch screen the hand leans up to 14 degrees across and 9 up and down as the device is tilted, an open card 6 and 4, and the reflection slides with it. Any way of holding the phone is the rest position; a held tilt settles back in about 4 seconds. Off with reduced motion. On an iPhone the first tap on the hand makes Safari ask for permission (Apple's rule, see below).
- Only `assets/home.js`, `assets/home.css` and the three pictures changed. `index.html` is byte for byte the same, so its script hash in the CSP still holds.

Measured (this laptop, RTX 3060, headless Chrome, hand of cards up and breathing; scripts in `tools/foil/`)
- Graphics card, how busy (`light-gpu.mjs`, 1280 x 800, 3 runs): idle page 36.2 % and 20.6 W; picture light 39.2 % and 27.5 W; calculated light 53.1 % and 38.1 W. So about 3 points over idle instead of 17, and 7 W instead of 17.5 W. At 1920 x 945 (2 runs): 40.7 % and 29.9 W against 54.4 % and 41 W, idle 36.0 % and 20.6 W.
- How soon the cards shine after the page starts loading (`light-start.mjs`, median of 3): 0.13 s against 3.07 s; with the processor slowed 4 times 0.49 s against 10.3 s; without a graphics card 0.13 s against 4.6 s. Without a graphics card the page's work in its first 14 seconds is 1.2 s against 8.1 s.
- NOT better: the main thread's work per second while the hand is up is about the same (398 against 416 ms per second at 1280, 406 against 405 at 1920). Frame rate was 165 in both on this laptop, so frame rate here shows no difference either way. With the processor slowed 4 times both drop to about 125 to 130 frames a second: the rest of the page (the card physics) is what fills the thread, not the light.
- NOT better: download. The three pictures are 68,602 bytes; `light.js` is 26,855 bytes before the server compresses it. So about 40 to 60 KB more to fetch, once.
- Honest summary: the saving is on the graphics chip and at start-up, which is where a phone or an office laptop is weak. Whether a real phone runs smoother was NOT measured: no phone was attached.

Checks run (focused on the home page, which is the only page that loads these files; no full run)
- `look.mjs`, old and new, 1280 and 390: pictures looked at for rest, pointer left and right, game card open, empty card turned, About view. The lights sit in nearly the same places as with the old light. Console clean.
- Old light behind `?light=old` after the change: picture differs from before the change by 0.05 % of the card area or less.
- `tilt-check.mjs`: all passed (off until a real reading, right way round, settles back, no jump near upright, hand and open card, off with reduced motion). It feeds the page made-up tilt events; it is not a phone.
- `homecard-check.mjs` at 390 and 1280: deck, opened card, About view with 6 pictures, no-JavaScript card, 0 console or request problems.
- `aboutrow.mjs`: every picture in the About row reachable at 1920 x 903, 1280 x 800, 1000 x 700, 915 x 412 and 390 x 844, 0 problems.
- `homepanel.mjs`: playtest links and the panel right, 0 errors. `homejoin.mjs`: its "mega click" step fails, and fails the same way on the live files: the script is older than the 04:00 correction (see traps in the test map).
- `homecard-static.py`: `index.html` inline script unchanged, hash in the CSP; `home.js` 1283 CRLF, `home.css` 390 CRLF, bare LF 0, dashes 0.
- `engines.mjs`: Firefox and WebKit (Safari's engine) at 1280 and 390: sheet loaded and moving, names cut from the sheet, console clean; pictures looked at, same look as Chrome. Tilt worked in Firefox with made-up events; WebKit on Windows cannot make such events, so tilt was not tried there.

Not checked
- A real phone: the tilt with a real sensor, which way feels right, and the speed. An iPhone's permission question. A phone lying on its side. Real Safari, Opera GX, a screen reader.
- The card turning and the About view opening, frame by frame.

Facts looked up for the tilt (2026-12-31)
- Chrome only gives tilt events to pages on a secure address (https, or localhost): https://groups.google.com/a/chromium.org/g/blink-dev/c/5yqfAXibz1I and https://developer.mozilla.org/docs/Web/API/Device_orientation_events . GitHub Pages is https, so the live site is fine; a test address like `http://192.168.0.193:8000` is not.
- Safari on iPhone and iPad gives them only after `DeviceOrientationEvent.requestPermission()` is called from a tap and the visitor allows it: https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static
- Firefox writes "Use of the orientation sensor is deprecated" into its console for every page that listens. To keep that out of desktop Firefox the page only listens where there is a touch screen.

## 2026-12-30: Play Console set-up with the owner, sign-in now wanted

- The owner filled in 5 of 12 set-up tasks in the Pocket Flippers entry with this session's answers: privacy policy, sign in details (No), ads, content rating, target audience. Details and reasons: `docs/PLAY-CONSOLE-RELEASE.md`, section Progress.
- Owner's decision: the release needs Google Play Games sign-in with cloud save, so that coins and progress stay. Passed to the game session, which needs the Play Games Services project ID from Play Console. Data safety is left open until that build is final.
- Nothing uploaded yet as far as this session knows. The file is still `C:\Dev\play-out\PocketFlippers_37.aab` (confirmed as the only signed Play bundle).
- Later the same day: the owner filled in Data safety with the game session for build 39 (sign-in): the nine rows plus Other actions, Name (gamertag), Account management on User IDs, feedback text marked shared, deletion No. Google's page on what Play Games collects: `https://developer.android.com/games/pgs/data-collection`.
- Privacy page for sign-in and cloud save: DRAFT on local branch `site/game-privacy-signin` (`82d4834`, on top of `875fe55`), rendered in Chrome at 390 and 1280 without sideways scroll or errors. NOT published. The owner said yes (2026-12-30) to publishing it once the game session confirms that the finished build 39 matches it; corrected after the game session's code check (now `76207b9`). To publish: fast-forward `main` to that branch, set the effective date to the day, check the live page, tell the game session and the owner.
- Terms of Service: none exists on the site. The Play Console field is optional and stays empty; a draft is offered for before the public release.
- Owed by this session: privacy page text for sign-in and cloud save fitted to the final build and shown to the owner; Data safety rows for it; the Play Games Services walk-through when the owner asks.

- 21:39: the game session sent its final check of the finished bundle 39 (built from 6c26e41): the eight privacy claims match, 12 permissions identical to build 37. Under the owner's yes the sign-in wording was pushed to `main` (`76207b9`, fast-forward from `875fe55`, only `games/ball-drop/privacy.html`; branch `site/game-privacy-signin` pushed too). File checks before the push: tags balanced, 186 CRLF, no bare LF.
- NOT LIVE as of 22:41: GitHub's "pages build and deployment" job waits for a runner and never starts (first run 16 minutes, cancelled; second run queued since 21:55, no error text). GitHub's status page shows no fault and other public repositories get their jobs run, so the cause looks specific to the TinyCrownGames organization (billing or Actions settings; this session cannot read them). The live page still serves the 2026-12-29 text. Nothing else on the site is affected. The game session is told to hold the upload of 39; a three-hour watch on the live page runs in this session.
- 2026-12-31 01:20: the owner gave this session the AdMob `app-ads.txt` line. File prepared at the site root on branch `site/app-ads` (`d719579`, on top of `76207b9`; one line, UTF-8 without a byte-order mark, the repo has `.nojekyll` so it is served untouched). NOT on `main` yet. The Pages deployment job from 2026-12-30 is still queued without a runner, so nothing new can go live until the owner sorts that out in the organization's settings.
- 2026-12-31 01:30: CAUSE FOUND, and it is not the organization. GitHub's status page lists the incident "Run start delays for Actions runners" (opened 2026-12-30 20:05 UTC, cause identified, fix rolling out); it was not published when this session checked earlier, so the note above that it looked specific to the organization was wrong. The owner went through the organization's billing, budgets and Actions settings: all fine, nothing changed, no payment method needed (the $0 budgets marked "Usage blocked" are GitHub's default for a free organization). With the owner's permission `app-ads.txt` was pushed to `main` (`d719579`). One deployment job is queued for it and carries the privacy page too. An eight-hour watch on the live site runs in this session.
- 2026-12-31 02:15: LIVE. GitHub's deployment ran (success, `d719579`). Checked on the live site: `app-ads.txt` returns 200 as text/plain, 59 bytes, the owner's line only, no byte-order mark; the game privacy page is byte-identical to `main` and shows the sign-in section; home, game page, game privacy, site privacy and contact return 200. Not checked: a phone, other browsers for this step, legal review. Game session told. The game session says the Play bundle will be build 40 (boss content and wording only, same sign-in, cloud save and permissions by its report). Open: the page says "Effective date: December 30, 2026" but went live on 2026-12-31; owner asked.
- 2026-12-31 02:42: with the owner's yes the effective date on the game privacy page was changed to December 31, 2026 (`0fc8f48` on `main`, one line). Live after about 30 seconds (GitHub's deployments run normally again); the live page is identical to the pushed file; home, game page, game privacy, site privacy, contact and `app-ads.txt` return 200.
- 2026-12-31 03:20: "Join the test" page DRAFT (asked for by the owner through the game session): branch `site/join-test` (`5a9a029`, on top of `0fc8f48`), one new file `games/ball-drop/join.html`, to be served at `https://tinycrowngames.github.io/games/ball-drop/join.html`. NOT published. Built by a cheaper agent, checked by this session. Three steps (Google Group, join link, install) and six notes; no email address on the page (contact form instead); step 2 holds a placeholder sentence after the comment `JOIN-LINK`; `noindex` until the link is in; not in the sitemap or the nav. Checks: tags balanced, 70 CRLF and 0 bare LF, no dashes, all local links resolve, Chrome at 390 and 1280 without sideways scroll or console errors, 390 screenshot looked at. Not checked: a phone, the Playtest and Help panels from this page, the Google Group link. Expected join link (unconfirmed, from the game session): `https://play.google.com/apps/testing/com.tinycrown.pocketflippers`.
- 2026-12-31 03:25: "Join the test" page LIVE with the owner's yes (`8c37ea4` on `main`: `games/ball-drop/join.html` and one line in `sitemap.xml`). Before publishing, step 2 got the closed test's join link (`https://play.google.com/apps/testing/com.tinycrown.pocketflippers`, copied from Play Console by the owner, relayed by the game session) and `noindex` was removed. Checked live after about 30 seconds: page returns 200 and is identical to the pushed file, both outside links present, in the sitemap, every page and file it links to returns 200, the Google Group answers 200 signed out. Not checked: a phone, the join link as a real group member. Per the game session the join link lets group members in only after the closed test's tester list is switched to the Google Group in Play Console and that change is published.
- 2026-12-31 03:41: Playtest panel now leads to the join page, LIVE (`66a2076` on `main`, branch `site/playtest-to-join`; the owner asked for it and said he would check it live). The sign-up form is gone from `playtest.html`; the panel explains the three steps in game-neutral words and lists "Games in testing now" with one entry per game (Pocket Flippers, button "How to join" to `games/ball-drop/join.html`; a comment in the file says how to add a game). The two "Join the playtest" buttons on the Pocket Flippers page go straight to its join page; the nav link and the home page buttons open the general panel. Help answer and one line of the site `privacy.html` reworded (testers join the game's Google Group; "Last updated" now December 31, 2026). Built by a cheaper agent. Focused checks before publishing (not a full run): bytes and tag balance of the four files, Chrome through Playwright at 390 and 1280 (panel from home and game page, Help panel, both game page buttons, privacy, contact and help forms still initialise, nothing submitted), no CSP violations or errors from the site's own files. Live: the four files are identical to the pushed ones, ten pages and files return 200. Not checked: a phone, Firefox and Safari, a screen reader. Known rough edges: the "How to join" button borrows form and chip classes (`send` inside `chips`); a small rule of its own in `assets/panel.css` would be cleaner. Leftovers that still mention the sign-up form: unused playtest branch in `assets/contact.js`, comments in `assets/panel.js`, `panel.css`, `style.css`, and `README.md`. Per the game session (03:37) the closed test's switch to the Google Group is published and the test carries build 41; the join path has not been tried yet by a new group member.
- 2026-12-31 03:48: join page edit LIVE with the owner's yes (`150176e` on `main`): intro says "Players aged 13 and over only."; step 1 links to the group's About page (`https://groups.google.com/g/pocket-flippers-testers/about`) and says to sign in first, then press "Ask to join group". Reason: the owner opened the group's main address signed out and got Google's "You don't have permission to access this content". Looked at both group pages signed out in a test browser: the main page shows that message to anyone not signed in (conversations are for owners and managers only); the About page shows the description and "Anyone on the web can ask to join group", with a Sign in button and no join button. Checks: bytes, tag balance, Chrome at 390 and 1280 without sideways scroll or errors; live page identical to the pushed file. NOT verified: what a signed-in person who is not a member sees, including the exact button label. Discord session told, since its post carries the old group link.
- 2026-12-31 03:56: home page "Join the playtest" goes straight to the Pocket Flippers join page, LIVE at the owner's request (`6637c95` on `main`): the button on the game card, the big link in the playtest section and the button in the "About the game" view (`index.html` and `GAME.test` in `assets/home.js`); the nav link "Playtest" still opens the general panel with the list of games in testing. The inline script of `index.html` was not touched and its hash is still in the CSP. Checks: `home.js` parses; Chrome at 390 and 1280: all three links point to `games/ball-drop/join.html` without the panel marker, clicking the big link opens the join page, no errors besides the known ViewTransition notice; live `index.html` and `home.js` identical to the pushed files. Not checked: clicking the button on an opened card and in the "About the game" view (only their addresses were read), a phone. Game page update (pictures, facts): asked the game session for pictures from the current build and a check of the page's statements; branch `site/game-page-art` is prepared, nothing built yet.
- 2026-12-31 04:00: owner's correction, LIVE (`b41ee79` on `main`): on the home page the big "Join the playtest" link in the playtest section opens the general panel again, which now asks "Which game do you want to test?" above the list of games (future-proofing for more games). The buttons that belong to one game (on the Pocket Flippers card, in its "About the game" view and on its own page) still go straight to that game's join page. Checks: Chrome at 390 and 1280: the big link opens the panel on the home page, the panel has no form and lists Pocket Flippers, "How to join" opens the join page in a new tab, no console errors; inline script hash still in the CSP; live `index.html` and `playtest.html` identical to the pushed files.
- 2026-12-31 04:03: Pocket Flippers page updated, LIVE (`adec5e5` on `main`, branch `site/game-page-art`; the owner said to publish once it passes and that he checks it live). New: the red app icon and feature graphic B from the Play listing, a row of six screenshots (`games/ball-drop/img/shot-1.webp` to `shot-6.webp`, 720 x 1280, made from `C:\Dev\play-out\store-listing\build42\`; to swap one, overwrite the file and rewrite its alt text), and facts from the game session's code check of build 42: three boss fights (levels 25, 50, 75), hearts, what coins buy, 7-day daily reward and Royal Chest every 5 new levels, the connection line without "only", Android 7.1 or newer, status "In closed testing" with a link to the join page, optional Google Play Games sign-in, ads only after level 3 and sample ads in the test version, shop not open yet in the test. Old images stay in the repo (514 KB added). Built by a cheaper agent. Focused checks before publishing (this page and its images, not a full run): bytes and tag balance, 32 local references resolve, Chrome through Playwright at 390 and 1280 (no sideways scroll of the page, all 8 images load, screenshot row swipes at 390 and shows six in a row at 1280, join button works, no errors besides the known ViewTransition notice). Live: page and all nine new images identical to the pushed files, seven pages return 200. Not checked: a phone, Firefox and Safari. Open points: the tagline still says "smash the grey balls" while the screenshots show shield targets (ask the game session which is right); `share.jpg`, the page's social description and the home page card still carry the earlier art and "coming to Google Play"; cloud save is not confirmed on a phone, so the page only says sign-in is optional.
- 2026-12-31 04:08: Pocket Flippers page wording, LIVE with the owner's yes (`ba4900f` on `main`): tagline and boss line now use the store listing's sentences word for word ("smash the targets"; "a dragon, the Toad King and a griffin, each fought in stages"). The game shows "FINAL BOSS" on screen for level 75; the owner chose to match the store.
- 2026-12-31 04:16: home page card shows real screenshots, LIVE at the owner's request (`16ae136` on `main`): `GAME.shots` in `assets/home.js` lists `shot-1.webp` to `shot-6.webp` (first one is on the card, all six in "About the game"), `crop` .09, three jewels (ball, dragon, winning star); the static card in `index.html` uses `shot-1.webp`. Inline script hash still in the CSP. Built by a cheaper agent. Focused checks (home page only): Chrome at 390 and 1280: deck, opened card, About view and jewels work, no console errors, all pictures load, no-JavaScript card shows the picture; frame rate at 1280 in headless Chrome, three runs each against the unchanged files: deck 163 against 161 fps on average, scrolling 143 against 135, with more spread between runs than between versions, so no clear slowdown and a small one not ruled out. Live `index.html` and `home.js` identical to the pushed files. Not checked: a phone, Firefox and Safari, reduced motion. Rough edges: on the card the crown badge covers the ball counter and the close button sits over the pause icon; without JavaScript the picture is cut tightly (needs `assets/home.css`). The game session (cleared by the owner at about 04:15) left an agent making dedicated pictures in `C:\Dev\play-out\website-pictures\` with a `pictures.md` (link preview 1200 x 630, home card, four close-ups, and whether the level 75 boss is drawn as a griffin); nobody has reviewed them: look at each and show the owner before use.
- 2026-12-31 04:29: the game's dedicated website pictures are LIVE at the owner's request ("Yes publish it once it passes I'll check it live"), `3bf80c1` on `main`. New link preview `games/ball-drop/img/share.jpg` (1200 x 630, same address as before, new alt text on the game page, join page and game privacy page); new home card picture `img/card.webp` as `GAME.shots[0]` with `crop: .125` and re-picked jewels, static card in `index.html` changed with it; four close-ups in the game page's screenshot row (`shot-dragon`, `shot-toad`, `shot-win`, `shot-shop`; row order: play, dragon, The Crossing, Toad King, win, shop). `shot-2/4/5/6.webp` stay because the home page's About view still lists them. Checked before: bytes (CRLF, tags, inline script hash in the CSP), `node --check`, game page and home page in Chrome at 390 and 1280 with and without JavaScript, 0 console faults, frame rate 6 runs before and after (deck 163.5 against 162.5, scroll 144.9 against 149.7: inside the spread). Checked after: live in about 30 seconds; five pages and six pictures byte-identical to the push; nine addresses 200. Known and told to the owner: on the opened home card the text panel covers the lower half, so the ball (67% down the picture) is not seen there; a crop cannot fix it without cutting the bell. Not checked: a real phone, Firefox, Safari, Opera GX, and what a link preview shows in Discord or a chat app (the address did not change, so caches may show the old picture for a while).
- 2026-12-31 04:35: the owner found a fault on the live home page: in "About the game" on a wide screen the sixth picture is cut off and the row cannot be scrolled. Cause: above 900 px `assets/home.css` laid the row out for exactly four pictures (`width:calc((100% - 60px)/4)`, `overflow:visible`); `16ae136` raised `GAME.shots` from four to six. This session's mistake: the check for that change measured sideways scroll of the page (always 0, the body clips) and used `scrollIntoViewIfNeeded` (passes on a picture that cannot be reached). Measured before the fix: cut off at 1280 x 800 (last picture ends at 1599), 1000 x 700 and 915 x 412; fits by chance at 1920 x 903. Fix `23f2f71` (branch `site/about-row-fit`), CSS only, three rules: the pictures share the row (`flex:1 1 0`, at least 160 px wide, at most the height allows), and when they would get smaller the row scrolls sideways with a thin bar. Measured after: all six reachable at 1920 x 903 (286 px wide), 1280 x 800 (181 px), 1000 x 700 (row scrolls 156 px), 915 x 412 (120 px), 390 x 844 (unchanged, swipes as before); 0 console faults; the opening picture still flies into place. Looked at the 1280 and 1000 screenshots. Not seen: the scroll bar itself (headless Chrome does not draw it), other browsers, a row of four or fewer (worked out from the rules, not run). LIVE on 2026-12-31 04:39 after the owner's "Yes publish it I'll check it live": `main` is `23f2f71`, live `assets/home.css` byte-identical to the push about 30 seconds later, home page, stylesheet, script and game page 200. The owner checks it on the live site.
- 2026-12-31: check scripts of 30 and 31 December saved on branch `design/motion-prototypes` under `tools/qa/2026-12-31/` with a README (`1108c91`, `9812b16`; pushed; that branch is never merged). Session folder paths are replaced by `SCRATCH`. New there: `aboutrow.mjs`, which measures the picture row itself.
- 2026-12-31: owner's idea for a later update, not started: on a phone the cards should react when the phone is tilted, where the phone offers it. Notes in `TODO.md`.
## 2026-12-29 (06:30): Play Console guide for the owner

- New: `docs/PLAY-CONSOLE-RELEASE.md`. The order of work for the Play release (which app entry, upload to internal testing, set-up tasks, final Data safety answers for build 37, store listing, closed test, invite, the 12 testers for 14 days rule, what a public release still needs). Prepared only: nothing was uploaded, submitted or changed in Play Console.
- Sources: the finished file's report (AAB 37), the live privacy page, the game repo's paste sheet (read only), and Google's help page on the testing rule, read today. Unconfirmed points are marked NOT CHECKED in the guide.
- Data safety differs from the game's paste sheet in two rows: "Other user-generated content" added (the feedback form is in build 37), and User IDs "not ephemeral" (Unity's page as read today).
- The studio's support email is left out of this repo on purpose; the guide points to the paste sheet for it.
- This file is not part of the site. Leave `docs/` out of a publish to `main`, or accept that it is readable there (the repo is public either way).

## 2026-12-29 (04:05): game privacy page is live

- Published to `main` with the owner's yes ("publish the privacy page once the build is confirmed"): `875fe55`, three commits on top of `e480a4c`, only `games/ball-drop/privacy.html` changed. To go back: `git revert 875fe55 27a3070 d34487c` and push. This branch still has the older draft of that page: cherry-pick the three commits before the next full publish.
- Confirmed first, from the finished Play file (AAB 37, `com.tinycrown.pocketflippers`, version 0.1.0, internal testing; the game session's report): Crashlytics and Remote Config off, no new permissions, analytics behind the consent step and the Usage data switch, Google's test ad units. The report form is shown in this build and sends only what section 4a lists.
- Kept on purpose: "in some test versions this also includes the software build code of your device" (the first form versions appear to have sent it; build 37 cuts it out).
- Checked: live page serves the new text after about 24 s, old ad network names gone, five pages return 200, tags balanced, CRLF kept. NOT checked: a browser render after the last wording edits, a phone, legal review. The spam protection lines in 4a rest on the project's document, the bot's code was not read tonight.
- Discord (their session's report): member bug reports are private; a private help ticket is deleted 30 days after it is CLOSED (not seen deleting yet). No page here says so yet; if one does, it must say "after the ticket is closed".
- Open: `privacy.html` (site) says playtesters' emails are added to a list in Google Play, but testers join a Google Group themselves. New wording to draft and show the owner.

## 2026-12-29: sign-up wording live, game privacy page drafted

- Playtest sign-up now says the invite comes by email when the test opens on Google Play (sign-up page, answer in Help, message after sending). Published to `main` with the owner's yes: `e480a4c`. To go back: `git revert e480a4c` and push.
- Checked: Chrome with sending faked, at 1280, 390 and 360 wide; after publishing, the three files carry the new words. NOT checked: Firefox, WebKit, a real phone, a real sign-up.
- Game privacy page rewritten to match the game (Google ads and analytics only, consent, usage switch, reminders, purchases). Draft, NOT published, waits for the owner's yes.
- Do not merge `main` into this branch: the two have drifted and nine files conflict. Cherry-pick single commits instead.

## 2026-12-27 (night): opening line

- "We make games for your phone." is now "We make games." (owner), on the full version and, with the owner's yes, on the live site.
- Hosting: Forgejo looked at on the owner's question; advice was to stay on GitHub Pages and get an own web address. Not decided.

## 2026-12-27 (late): the next version is live

- Published to `main` with the owner's yes: merge commit `1f3b713`. To go back to the version before: `git revert -m 1 1f3b713` and push. Live check: 38/38 files match, Help and sign-up open on six pages in Chrome (phone size) and WebKit, the captcha box loads, cards lit without errors.
- Game renamed to Pocket Flippers on every page (owner). Addresses keep `ball-drop`. Privacy policy: name only; the owner does not want a "formerly" line.
- Studio in full, "Tiny Crown Games", in titles, descriptions and search data (owner), because other games are called Tiny Crown.
- Cards share one room of light: position counts, one tilt for the whole hand, no bend per card, pictures per place in the low tier. Step between neighbours: from 13 to 41 degrees down to 2 or less.
- Phones: one card in front, clean edges of the next, dots, title on two lines. Computers unchanged.
- "Write to us" and Discord are buttons, header and footer links always underlined.
- Game page: temporary title picture without lettering, until there is new art.
- Visit counter (Cloudflare Web Analytics): code in, switched off. The privacy text for it waits on `site/visit-counter`.
- Checks: site walk 23/23 in Chrome (phone size), WebKit (phone size) and Firefox on the final merge; 45 page loads without sideways scroll, errors or old name; panels 243/243, forms, robots check, card extras passed. The captcha script failed at times: it waits 9 s while four windows load Cloudflare at once. Timed alone, 8 of 8 messages went out in 3 to 5 s, on live and new code alike.
- Speed at 4x slowdown: computer about equal; phone about 12 ms a frame against 9 ms live, still under 16.7; without a graphics card the finished light comes about 1 s later.
- NOT checked: real phones, real Safari, screen readers.

## 2026-12-26 (late night): early launch version (branch site/early-launch, off site/crown-deck, not merged)
## 2026-12-27 (night): links look like links (branch site/clear-links, not published)

- Owner: "Write to us" did not look clickable, and asked for the other clickable texts to be checked too.
- Cause: the underline only came on hover, so at rest (and on phones always) a link was plain bold text.
- "Write to us" and the Discord link are buttons now. Header, footer and "Look inside" links have a line at all times. "Coming soon" is no longer bold, since it is not a link.
- Checked: a list of every clickable text on the eight pages (home page by picture); 1440, 390 and 320 wide without sideways scrolling; Chrome and WebKit; "Write to us" opens the contact page; Help and sign-up panels open from the home page.
- NOT checked: Firefox, real phones.

## 2026-12-27 (evening): the early version is live

- Published to `main` with the owner's yes: `site/early-launch` as one merge commit, `9c4cee9`. It replaces the old three-page site (`9b32eb8`). To put the old site back: `git revert -m 1 9c4cee9` and push.
- Before: panels, animations, forms, captcha and the walk through the whole site passed on the early version in Chrome, Firefox and WebKit. One panel check in Chrome (phone size) failed once and passed 33 times after; cause not found.
- After: all 35 live files match the published ones; Help and the sign-up open on six live pages in Chrome (phone size) and WebKit; an unknown address shows the 404 page; the captcha box loads at the live address. No form was sent from the live site by a test.
- The owner sent a message with the replaced captcha key from the preview; it went through.
- Phone emulation in Playwright (deviceScaleFactor 2 or 3) draws the captcha box cut off. With a real scale factor it is whole.
- NOT checked: real phones, real Safari, a real message from the live address.

## 2026-12-27: panels for Help and the sign-up, animations, captcha on (branch site/crown-deck, not merged)

- Animations on the rest of the site.
- Help and the playtest sign-up open as panels on every page, from `help.html` and `playtest.html`. Typed text is kept, and Back closes them.
- In the report form, "Where" is now a pair of chips; the topic list on the contact page is styled. Menus and footers are aligned across the pages.
- Captcha switched on for all forms.
- Draft Ball Drop policy: the bug report section (4e) now matches the game and bot code. Reports are still switched off.
- Tests of the full version, before the captcha key went in: panels and animations in Chrome (computer and phone size for the panels), Firefox (computer size) and WebKit (phone size); form sending, banner and human check with stand-ins; the walk through the whole site in Chrome (phone size), Firefox and WebKit (computer size). All passed. Real captcha: the owner sent one sign-up from the early version.
- NOT checked: real phones, real Safari, screen readers.

## 2026-12-26 (late night): gold coins, a sneezing card, Discord connection built and off (branch site/crown-deck, not merged)

- Gold coins (owner's request): three jump out with each click on the empty table, two or three when the ball hits a card hard. The ball is now an orange pinball, so the two are easy to tell apart.
- The ball could get stuck between two cards (owner's report). Now it opens its eyes, looks around and trembles, and the Ball Drop card sneezes it out with "Achoo!" and five coins. The second time is quicker, the third time it drops through. Coins, and any ball that hardly moves for 1.6 s, also drop through. In the phone-size test the ball did not wedge, so the sneeze did not show there.
- Forms can also go to the studio's Discord bot. Built and switched off (`discordForm` in `assets/links.js` is empty). Checked with stand-ins only: a message counts as sent if either Formspree or the bot takes it.
- Checked: walk through the whole site 21 of 21 in Firefox and WebKit (computer size) and Chrome (phone size); 36 quick clicks at phone and computer size in Chrome, no errors, memory steady, table empty afterwards. An earlier run with Chrome and Firefox tests side by side ended with both browsers crashing; the cause was not found, and it did not happen again when each ran alone.
- Opera GX, acceleration off, one run each, other programs running: cards 58 fps, 57 with the mouse. While balls and coins fly it drops to about 35 fps; the version before the coins dropped the same way (38 and 29).
- Privacy pages: the owner's full name is no longer repeated under Contact (owner's request). It stays once at the top of each page, to say who is responsible for the data.
- The owner sent two real problem reports (topics Purchase and Level): both reached the Formspree inbox, not spam, with subjects starting "[Problem] Ball Drop". The playtest sign-up is still to be tried with a real message.
- `privacy.html`: the Discord line now says that Cloudflare sees the IP address and how the hourly limit works (facts from the Discord session).
- Game page, Help and the draft Ball Drop policy corrected from the game code: what needs a connection, which analytics events are sent, crash reporting present but off, connections before the consent answer, no in-game note about policy changes, starter pack, and no more claim that every level was shown to be clearable without paying.
- Human check on every form (owner's request, against robots): Cloudflare Turnstile, loaded when someone starts using a form, one check per message. Off until `captchaKey` in `assets/links.js` is set and the secret key is in Formspree. Tested in Chrome and Firefox with Cloudflare's own test keys and a stand-in for Formspree: pass, fail, blocked, two messages in a row, Send pressed early, phone size. `privacy.html` describes it. Formspree itself refusing a message without a check is NOT tested yet.
- Discord: forwarding page `/discord/` with the invite, "Join" links on the home and game pages, the Royal Supporter role on the game page, a line in `privacy.html` (owner's yes). Real test from the site's three forms to the Discord bot on localhost: all arrived in the right channels; off again since.
- Buttons pop in and out (owner's request): the two on the opened card, one after the other; those on the game, contact and Discord pages as they come into view and leave it (`assets/pop.js`, `.pops` in `style.css`); Help answers unfold and fold away; topic chips react. Nothing moves with reduced motion. Measured in Chrome, Firefox and WebKit.
- A sent form now answers with a black banner, a tick and a burst of coins, scrolled into view; a problem gets a frame and a shake (owner's request).
- NOT checked: Edge again after this change, real Safari, real phones.

## 2026-12-26 (night): shine without a graphics card, contact forms, ball physics, security, all browsers (branch site/crown-deck, not merged)

- Shine everywhere. Browsers without hardware acceleration (the owner's Opera GX has it off) got flat cards. The low tier now draws the real light ahead of time at nine leans, corners included, and blends two of those pictures on every frame as a card moves. Opera GX with acceleration off, 1920 wide, one run: cards 52 fps, 50 with the mouse moving over them, 31 during the first 18 s or so while the pictures are being drawn; shine on after about 6 s.
- Jagged lines: the light is drawn larger than shown and shrunk (2x on computers, 1.5x in the low tier), and the game picture is scaled smoothly.
- Pinballs (click the empty table): rewritten as solid spheres with spin, grip, collisions between balls, a solid headline and moving cards. A ball that is stuck goes after about a second.
- No email address on any page (owner's request). `contact.html` is new; the problem report and the playtest sign-up are forms that send in place through `assets/contact.js` to Formspree. Subjects start with `[Contact]`, `[Problem]` or `[Playtest sign-up]` for Gmail filters. `assets/mail.js` is gone. Both privacy pages now point to the contact page, and the studio page describes the forms. The old address remains in the git history.
- Security review: no way found for outside text to run code. Added a Content-Security-Policy and a referrer rule to every page. Open account items are in `TODO.md`.
- Browsers: a scripted walk through the whole site passed in Chrome, Edge and Firefox (computer size), Chrome and Firefox (phone size), and in Playwright's WebKit, the engine Safari uses. Fixed there: the hidden side of the outer cards showed through as mirrored text. WebKit on Windows is not Safari itself. Opera GX: home page only.
- "Support the Devs" is now "Royal Supporter" on the game page and in the Ball Drop policy, with clear wording on which ads it removes (owner's yes; facts from the game session).
- Contact topics rewritten in two groups (our games, Tiny Crown), each with a line saying what to include. Every message also carries `form` and `topic`, so Discord can sort it. Forms checked again in Chrome (phone size) and Firefox with a stand-in for Formspree.
- The owner sent a real message from the contact page: it reached the Formspree inbox, not spam, with the subject "[Contact] Bug". Formspree is set to email the support address. No Formspree setting was changed.
- NOT checked: the problem report and sign-up forms with a real message, real phones, real Safari, screen readers.

## 2026-12-26 (evening): home page finished, made fast, icons redone (branch site/crown-deck, not merged)

- Speed. The owner saw freezes and 6 fps on the way down and 16 fps on the cards. Causes found: the card light was built in blocks of up to 0.4 s about a second after loading, right when people scroll; it ran even where the browser has no graphics card; the blur of the card shadows was repainted every frame. Now `home.js` starts with flat printed cards, measures frame times and steps up to the middle and full look only when there is room, and steps down when frames come late. The light is built only while the page is still, in small slices. Nothing is stored.
- Measured in a visible Chrome window, 1920 x 945, RTX 3060 laptop, new browser profile each run. First scroll down: 95 and 98 fps before, 136 to 141 after. Cards: 158 before, 146 to 150 after, with the full look. Without a graphics card, one run each: cards 5 fps before, 56 after; first scroll 33 before, 103 after; longest frame 333 ms before, 73 after. The owner's own slow case has not been measured again yet.
- The owner missed the reflections: the card light only came on 3 to 4 s after the cards settled, and two slow moments turned it off for the whole visit. Now a device whose first frames are on time goes straight to its best tier during the opening (lit about 2.5 s after load on the RTX 3060 laptop), and a tier that failed twice is tried again after 15 s, then 30 s and so on. Checked with a forced slowdown; without a graphics card the cards stay flat (71 fps).
- "Move the light. Click a card." is now "Pick a card", formed out of gold dust, with a glint and a twinkle now and then (owner's request).
- Playtest sign-up email: subject tag `[Playtest sign-up]` for a Gmail filter (owner's request). New `assets/mail.js` adds Gmail, Outlook and "Copy the email" for browsers without a mail app, on the sign-up box and in "Report a problem".
- Favicon, apple-touch-icon and both share images in orange and black, without game art. `assets/brand/share.html` renders the share images; the game name is one value there. `README.md` rewritten for this site. `sitemap.xml` dates.
- Fixed: black panel when the game view opens; game view buttons cut off at 360 x 640; email address breaking before its last letter; some clicks on the open card's buttons did nothing on a computer; Back from `/#help` left Help open; dead links when `home.js` fails part way; closing the game view with reduced motion threw an error.
- Checked on the merged page in Chrome: scroll and jewel paths at 360 and 1440 (at five sizes before the merge), cards, game view and captions, four Easter eggs by touch and mouse, address links with Back and Forward, Help and the report email, all links (119 local references, 0 broken), JavaScript off, `home.js` missing or failing, reduced motion. WebGL off and lost context were checked before the last speed commits.
- NOT checked: real phones, Firefox, Safari, screen readers, a real mail app, the Gmail and Outlook pages themselves.

## 2026-12-26: Crown Deck built as the real site (branch site/crown-deck, off claude/keen-sagan-l9eh1d 0b6f162, WORK IN PROGRESS, not merged)

The owner approved the Crown Deck mix (prototype on branch `design/motion-prototypes`, folder `prototypes/crown-deck/`) and asked for it as the real site. Work was stopped part way on his instruction, to move to Claude Code on his laptop. This branch has no `prototypes/` folder, so merging it cannot publish the prototypes.

Done and checked:
- `assets/style.css`, `games/ball-drop/index.html`, `games/ball-drop/privacy.html`, `privacy.html`, `404.html`: restyled in near-black #0D0D0C and yellowish orange #FFB21A with off-white body text #F3EAD6. Header is crown + "Tiny Crown", links Games / Playtest / Help. The `<main>` of both privacy pages is byte-identical to before and all 38 CHECK comments in the Ball Drop policy remain. `shoot.mjs` found 0 faults on these four pages at 360, 390, 768 and 1280.

Half done, NOT verified:
- `index.html`, `assets/home.css`, `assets/home.js`, `assets/light.js`: the new home page (opening, jewels, hand-over, hand of cards, WebGL card light, gold dust, Easter eggs, Help, playtest ending). The builder was stopped before it finished or tested. A smoke test only: the page loads at 390 and 1440 with no console errors and no sideways overflow, and renders with JavaScript off. `id="games"` and `id="help"` exist. Everything else in TODO.md under "Left to do" is unchecked. `home.css` and `home.js` do not depend on `assets/style.css`.
- Game text and image paths for the home page are meant to live in `GAME` at the top of `assets/home.js` plus one commented HTML block in `index.html`; confirm before relying on it.

Tools (kept off this branch so a merge cannot publish them): branch `design/motion-prototypes`, folder `tools/`. `qa/shoot.mjs`, `qa/linkcheck.mjs`, `qa/contact.mjs`, the frame-by-frame video recorders, and the prototype source.

## 2026-12-24: content update to match the game (branch claude/keen-sagan-l9eh1d, off feature/site-redesign f85673d, not merged)
- `index.html`: game entry now says 75 levels in 3 worlds (The Keep, The Crossing, Dawnpeak); the lead says phones and tablets. The game changed; studio copy stays game-agnostic.
- `games/ball-drop/index.html`: 60 levels to 75 (25 per world, world names) in body, meta, OG and Twitter descriptions; ads card says no forced ads, none during play, banners only on menus, pause, win and lose pages, rewarded ads optional; Support the Devs is $2.99 one time, removes banners, 1,500 coins plus 15 every 3rd win; platform is phones and tablets; new "Art style: Blazon by default" row. Owner's facts of 2026-12-24.
- `games/ball-drop/index.html`, `assets/style.css`: screenshot slot (commented out, with fill instructions) and finished `.shots` CSS. No new art until the owner's art verdict.
- `assets/style.css`, `index.html`: the home game entry goes two-column from 960 px instead of 760 px, because at 768 px (tablet) the art was small and the text column wrapped. Image `sizes` matched.
- `README.md`, `sitemap.xml`: point to `TODO.md` and the slot; lastmod 2026-12-24.
- Ball Drop privacy draft and CHECK list (separate agent): eb4d38d.
- 2026-12-25: the owner installed the Claude GitHub App; branch `claude/keen-sagan-l9eh1d` pushed to origin at 28af79f. Not merged, no PR, nothing deployed.
- 2026-12-25: `games/ball-drop/index.html`: the test section now says a small group is testing Ball Drop now (was "not open yet"), and the email line no longer says the invite waits for the test to open; the $2.99 price is gone from Support the Devs, because Google Play shows each player a local price. Why: owner's answers.
- 2026-12-25: `NOTES.md` section 4: CHECK 12 and the email deletion part of CHECK 14 resolved (keep as is); CHECK 11 wording confirmed, the Data safety form answer on deletion still to match. No privacy page changed. `TODO.md`: settled questions removed, unconfirmed relayed answers noted. Why: owner's answers.
- 2026-12-25: `games/ball-drop/privacy.html`: the policy now says plainly that Google may use analytics information to personalise ads where the player has allowed it (sections 3, 4, 4d, 5, 6), and that analytics data is kept 14 months (section 7). F1 and F6 comments removed; the F9 comment now asks only about BigQuery export. Why: owner confirmed F1, F6 and F9 retention.
- 2026-12-25: `games/ball-drop/privacy.html`: sections 4d and 8 now say that analytics waits for the consent answer in the EEA, UK and Switzerland, and that Settings has an analytics off switch. NOT built in the game yet: CHECK F7 and F8 comments stay, and the page must not go live until both are in the build. Why: owner's decision.
- 2026-12-25: `NOTES.md` section 4 (update note, F1 and F6 to F9 statuses, Data safety form) and `TODO.md` (owner list) brought in line. Why: same answers.
- 2026-12-25: `games/ball-drop/privacy.html` section 4d: added "If you answer no, analytics stays off." (EEA, UK and Switzerland), with its own CHECK F7 comment; `NOTES.md` section 4 and `TODO.md` updated to match. NOT built in the game yet: confirm it is in the build before go-live. Why: owner's decision.
- 2026-12-25: `games/ball-drop/privacy.html` matched to findings from the game code (integration branch ba3db47; built in code, never run in an APK or on a phone). Section 2: analytics reads the advertising ID; the game does not use Firebase for crash reports. Section 4d: outside the consent regions analytics is on from the start, and opting out of personalised ads does not turn it off. Sections 4d and 8: the "Usage data" switch is named; section 8 adds that it is on by default, works in every country and keeps the choice. CHECK F3, F5, F7 and F8 comments reworded and kept. Why: the policy must say what the game does. This replaces the "NOT built" notes above.
- 2026-12-25: `NOTES.md` section 4 (new update "game findings", statuses of F3, F5, F7, F8, a device test, a stronger Data safety note) and `TODO.md` (F7/F8 built, confirm on a phone; device test; ad personalisation question) brought in line. Why: same findings.
- 2026-12-25: `games/ball-drop/privacy.html` sections 4, 4d, 6 and 8: the game asks players everywhere about personalised ads before showing them, and the "Privacy options" button is there for every player who was asked, including in the US. Analytics behaviour unchanged. NOT built in the game yet: new CHECK A1 and A2 comments, and the page must not go live until both are confirmed in the build and on a phone. Why: owner's decision.
- 2026-12-25: `NOTES.md` section 4 (new update "ads consent everywhere" with A1 and A2, the two wording questions marked decided, CHECK 3 and 4 now depend on the build) and `TODO.md` brought in line. Why: same decision.
- 2026-12-25: `games/ball-drop/index.html`: "Help us test it" is now its own box before "What it costs" (still `#test`), with one "Sign up by email" button (prefilled email to the support address), what happens next, 13 and over, the address as visible text, and Discord still coming soon. A "Join the playtest" link beside the status pill jumps to it. Why: owner approved the reviewer's fixes.
- 2026-12-25: `index.html`: the Ball Drop entry has a "Join the playtest" button (primary, to `games/ball-drop/#test`) beside "About the game" (secondary), with the privacy link on its own line below. Why: owner approved the reviewer's fixes.
- 2026-12-25: `assets/style.css`: styles for the sign-up box (`.signup`), the privacy link row in a game entry, and a white hover for outline buttons on the pale band. Why: owner approved the reviewer's fixes.
- 2026-12-25: `TODO.md`: added the Blazon screenshots task and the booster name question. Why: owner approved the reviewer's fixes.
- 2026-12-26: `games/ball-drop/index.html`, `assets/style.css`: the screenshot slot is filled with `img/shot-1.webp` to `shot-4.webp` (720 x 1280) from branch `assets/blazon-screenshots` (fe0868c), each with alt text; swipe row on phones now capped at 280 px per shot, one row of 4 from 760 px. Why: owner's go-ahead of 2026-12-25.
- 2026-12-26: `games/ball-drop/index.html`: booster "Extra Ball" is now "Drain Guard". Why: the game session's report of the rename, not separately confirmed by the owner.
- 2026-12-26: `games/ball-drop/privacy.html` sections 4, 4d, 5 and 6 matched to the finished ads consent code (da7969c, per the game session's report; not yet run in an APK or on a phone). Google's message decides where it is required; elsewhere the game asks its own question, which can come after level 1 starts if the check is slow; ads are not personalised until a yes; "Privacy options" is there for every player; a US opt-out wins over a yes. CHECK A1 and A2 comments now say built, confirm on a phone. Analytics wording unchanged. Why: the policy must say what the game does. This replaces the A1 and A2 "NOT built" notes above.
- 2026-12-26: `NOTES.md` section 4 (new update "ads consent, game findings", CHECK 3 and 4 answered in code, three device tests) and `TODO.md` (A1/A2 built, same three tests) brought in line. Why: same findings.

### QA, 2026-12-24
Tools, outside the repo in the session scratchpad `/tmp/claude-0/s/903004795113/scratchpad/qa/` (not durable): `shoot.mjs` (Playwright Chromium; full-page shots at 360, 390, 768, 1280 px, overflow, targets under 44 px, image attributes, console, outside requests), `linkcheck.mjs` (references, dashes, outside hosts, app-ads.txt), `contact.mjs` (before/after sheets). Shots: `../shots/before`, `../shots/after`, `../shots/contact`.

Final results: 5 pages x 4 widths, 0 faults (no overflow, clipping, small targets, image faults, console messages or outside requests). 108 local references, 0 broken, 0 flags, 4 external addresses (not fetched). All 5 pages: `lang`, one h1, no skipped heading level, every img with alt, width and height, tags balanced. Tab through home, game page and Ball Drop privacy: 3 px outline on every stop (navy, gold in the footer), skip link first. Screenshot slot tried with 4 placeholders in a throwaway copy: swipe row on phones, one row of 4 at 768 and 1280, no page overflow.

Fixed during QA:
- Ball Drop privacy table: links under 44 px. Each link is now its own 44 px line (the "and" between the two Firebase row links is gone). Under 560 px each row stacks, because three columns broke addresses mid-word; ARIA table roles added so the structure survives the CSS.
- Footer: the copyright is right-aligned only from 1100 px (at 768 it wrapped to its own line, pushed right).
- Home: non-breaking spaces so "75 short" and "3 worlds" do not split.

NOT verified: real phones or tablets, Safari or iOS, Firefox, screen readers; external links were not fetched; statements about Firebase analytics in the privacy draft come from general knowledge, Google's pages were not read.

## 2026-12-23: studio redesign (branch feature/site-redesign, not merged)

Full notes, verification numbers, owner decisions and the privacy CHECK list: `NOTES.md`.
- Navy and gold look from the crown mark and Ball Drop's art; one family (Archivo). Home is a studio page with Ball Drop as one game entry; new page `/games/ball-drop/` with the store icon and feature graphic. Old-look screenshots removed.
- Root `/privacy.html` (old text naming Firebase, Unity Analytics, LevelPlay, AppLovin, Mintegral) replaced by a studio page that points to each game's policy. Ball Drop policy matches the game as of 2026-12-23 (banner on menu screens, optional ads, nothing between levels, consent tool, purchases, local save); address unchanged.
- Added 404 page, favicon set, 1200x630 share images, robots.txt, sitemap.xml. Removed the sample-only app-ads.txt.
- Discord and Google Play are "Coming soon" text until the addresses go into `assets/links.js`.
- Checked in headless Edge at 360 to 1920 px: no overflow, no target under 44 px, lowest text contrast 6.34:1, no console errors, 0 broken of 103 internal references, no requests to other hosts, home 80 kB. Not checked: real phones, Safari, screen readers.

## 2026-12-19: "Catalogue" redesign (branch feature/site-redesign, not merged)

### What changed
- New look: off-white paper, black text, 1px lines, no shadows, no hand-cut shapes. Colour comes only from the Ball Drop screenshots. Type: Archivo (self-hosted, OFL) plus the system monospace for small labels.
- Home: compact hero (studio name + one line), games first, then the tester section, then About and Contact. Phone first screen shows the name, the line, and the Ball Drop card.
- Game entry is a copyable `<article class="game">` block in `index.html`; a "Next game" row sits under it. Screenshots are in `assets/shots/` (play-1..4.webp, 720 px wide, cropped from real 1080x2392 captures to 1080x1900). Replace the files, keep the names.
- Ball Drop buttons: "Coming soon" (not a link) and "Privacy policy".
- Tester section: one big button, "Opening soon" until a link is set.
- Privacy pages restyled only. The text inside `<main>` was copied verbatim. `/`, `/privacy.html`, `/games/ball-drop/privacy.html`, `/app-ads.txt` keep their paths.
- Removed Bungee font files (no longer used). Archivo + its OFL licence stay.
- No cookies, trackers, third-party scripts or font CDN. One small inline script only swaps placeholder buttons for links.

### Placeholders (owner fills in)
- `index.html`, script at the top of `<head>`: `DISCORD_INVITE_URL` (tester button becomes "Join the test on Discord") and `BALL_DROP_PLAY_URL` (Ball Drop button becomes "Get it on Google Play"). Must start with https://.
- Without JavaScript the buttons stay as "Opening soon"/"Coming soon" even after the links are filled; a noscript line offers the support email.
- Screenshots will be replaced after the UI restyle.
- Safe defaults chosen: tester copy says 12 testers, 13+ only, no data collected on the site; the email shown is the one already on the live site.

### Research (pages loaded 2026-12-19; I only saw text structure, not rendered styling)
- Supercell https://supercell.com : one short studio line, plain text-link calls to action. Borrowed: very short studio line, text-first CTAs.
- Vlambeer https://www.vlambeer.com : no hero, one-sentence intro then plain game lists. Borrowed: restraint, small hero.
- Sokpop https://sokpop.co : almost only a logo and "video game collective". Borrowed: minimal black-and-white identity.
- ustwo games https://www.ustwo.com/games : one game per section, heading, short text, big screenshots; accessibility statement in footer. Borrowed: screenshot-led gallery rhythm.
- Noodlecake https://www.noodlecake.com : vertical stack of games, bold title, one-line tagline, buttons on each. Borrowed: stack-of-entries so more games slot in, and the numbered "Catalogue" idea.
- Halfbrick https://www.halfbrick.com : uppercase genre tag above the title, compact cards. Borrowed: small uppercase tags (Android, Pinball arcade).
- Mediocre https://www.mediocre.se : cover imagery, minimal chrome. Borrowed: let the images carry the page.
- Devolver returned HTTP 429; Dream Games, Voodoo, Kwalee, Rovio not loaded. Not used.
- Nothing was copied (no art, text or code).

### Not checked
- Real phones and browsers other than headless Edge. Phone shots use a 390 px iframe inside a wider window because headless Edge will not lay out below about 500 px.
- No contrast tool run (colours chosen for AA by calculation). No screen reader test.
- Safari/iOS rendering; WebP on very old browsers.
- The Discord and Play links do not exist yet.

## 2026-12-19 second pass (same branch)
- Hero: primary "Become a tester" button (anchor to the tester block, no JavaScript needed) plus a "See the game" link; visible on a 390x844 phone. Hero stays small.
- First-impression move: one large, precisely drawn line-art crown (1.5 px stroke, no fill) beside a bigger headline on desktop (hidden on phone to keep the hero small).
- Facts corrected: tag is "Pinball arcade" (not puzzle); "Play with one hand or two" removed; facts now read: free to play with ads and optional purchases, 60 levels in 3 worlds, two flippers tap left/tap right. About text now says ads are short, the ones between levels can be skipped, rewarded ads are optional, and a purchase removes ads (the last point is from the existing privacy text).
- Ball Drop card: "Coming soon to Google Play" is now a plain status label (turns into a "Get it on Google Play" button when `BALL_DROP_PLAY_URL` is set); "Privacy policy" is a text link.
- Not changed: the dark tester block still shows a dashed "Opening soon" box until the Discord link is set.

Privacy text corrected to match the game (from docs/store/privacy-policy-review.md in the game repo). Not legal advice: the owner must read and approve it before this branch goes live.
- Changed in `games/ball-drop/privacy.html`: effective date (19 Dec 2026), sections 2, 3, 4, 5 table, 7, the second bullet of 8; new sections 4a Reminders and 4b Daily reward and the date (lettered so the other section numbers do not move).
- Left as is: sections 1, 6, 9-13, the intro, first and third bullets of 8. Open points: section 8 bullet 1 still says to change ad consent in settings (review A8: the button shows only where consent is required, and the Settings privacy-policy button needs `GameRoot.PrivacyUrl` set in the game); the intro and section 6 say "service providers above" (fine, not reviewed); the TODO comment under the table was left; the root `/privacy.html` still carries the OLD text (review covered only the Ball Drop page); the owner's full name in the page header and contact block is the owner's choice (review note).

## QA pass 2026-12-19
Checked in headless Edge at 360, 390, 768, 1280, 1920 px (360/390 in an iframe, as before), all three pages (`/`, `/privacy.html`, `/games/ball-drop/privacy.html`). No 404.html exists (GitHub Pages default is used). Local crawl: every internal link and asset resolves, no http:// (mixed) content, no external scripts or fonts.

| Page | Fault | Status |
|---|---|---|
| all | No horizontal overflow at any width; all buttons/nav/footer links at least 44 px high; images keep ratio, width/height set, shots 3-4 lazy | ok, nothing to fix |
| index | Header at 360 px: brand wrapped to two lines, nav touched it | fixed (nowrap + smaller type under 400 px) |
| index | Missing canonical, Open Graph image/type/url, Twitter card | fixed (image: assets/shots/play-1.webp, absolute URLs on https://tinycrowngames.github.io/) |
| both privacy pages | Missing meta description, canonical, OG, Twitter | fixed |
| index | Card link "Privacy policy" and footer link had the same text | fixed (card now "Ball Drop privacy policy") |
| index | Placeholder buttons | ok: both are plain text (not links) until the URLs start with https:// |
| index | Heading order h1, h2, h3; landmarks, skip link, lang, focus ring, alt text, no animation | ok |
| privacy pages | Table links on a phone break mid-URL (overflow-wrap) | left: cosmetic, readable |
| index | Hairlines (#CFCABD on paper) are 1.49:1 | left: decorative separators only, text and outlines pass |
| index | Section labels (Games, About, Contact) are 15 px mono, smaller than the h3 "Ball Drop" | left: taste |
| all | OG image is WebP (some scrapers may not show it); a 1200x630 PNG/JPEG is safer | left: needs new art |
| site | No 404.html | left: owner's choice |
| root /privacy.html | Old text (see below) | left, not rewritten |

### Contrast (WCAG 2.x)
| Pair | Ratio | Need | Result |
|---|---|---|---|
| ink #111 on paper #F6F4EE | 17.17 | 4.5 | pass |
| mute #55524B on paper (labels, hero line, facts, meta, footer) | 7.09 | 4.5 | pass |
| paper on ink (buttons, skip link, dark section) | 17.17 | 4.5 | pass |
| white on ink | 18.88 | 4.5 | pass |
| #D6D2C8 on ink (dark labels, small text) | 12.51 | 4.5 | pass |
| mute dashed outline on paper | 7.09 | 3 | pass |
| #D6D2C8 dashed outline on ink | 12.51 | 3 | pass |
| hairline #CFCABD on paper | 1.49 | 3 | decorative only |

### Root /privacy.html versus /games/ball-drop/privacy.html
The root page (effective 17 Dec 2026) still has the OLD text: it says the games collect gameplay/usage analytics, use Firebase Analytics and Crashlytics, Unity Analytics and LevelPlay mediation with AppLovin and Mintegral, and keep analytics data 14 months. The corrected Ball Drop page (19 Dec 2026) says the game runs no analytics of its own, uses AdMob/UMP, Google Play Billing and Unity IAP, keeps the save on the phone, and adds reminders and the date check. The two contradict each other. Links to the root page: the footer "Privacy policy" on `/` and on the Ball Drop privacy page. Not changed.

### Open questions for the owner
- Replace the root /privacy.html with the Ball Drop text (or a short index pointing to it), and point the footer links at the game page meanwhile?
- A real 1200x630 share image instead of a screenshot?
- A custom 404 page?
- Is https://tinycrowngames.github.io/ the final address (canonical/OG use it; it is the one named in app-ads.txt)?
- Not tested: real phones, Safari, a screen reader (markup audited only).
