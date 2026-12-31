# What is left (handover)

Branch `claude/keen-sagan-l9eh1d`, made from `feature/site-redesign` (f85673d). Not merged, not deployed. `main` is the live site: merging into it publishes within minutes, so it needs the owner's approval. Done work is in `LOG.md`; earlier decisions and the privacy CHECK list are in `NOTES.md`; file map in `README.md`.

GitHub Pages serves every file in the repo, so once merged `LOG.md`, `NOTES.md`, `TODO.md` and `README.md` are public at `/LOG.md`, `/NOTES.md` and so on.

## START HERE (state on 2026-12-31)

This section is newer than everything below it. Where they disagree, this section is right. The first paragraph of this file and the 2026-12-26 handover are history.

What is live: `main` is `10fdcd1` (2026-12-31 15:39): the picture light and the phone tilt on the home page cards, ON TRIAL (see the first open item), with the tilt fix, and the join page with the list "If something does not work". Before that `3b5ee30` (14:57, join page note, published by the game session), `81f286d` (12:46) and `23f2f71` (04:39). Live since 30 and 31 December: the game privacy page with the optional Google Play Games sign-in (effective December 31, 2026), `app-ads.txt`, the join page `games/ball-drop/join.html`, the Playtest panel as a "which game" chooser, the Pocket Flippers page with store art, close-ups and facts for build 42, the home card with a real picture, the new link preview picture.

Read in this order:
1. This section.
2. `docs/test-map.md`: where things are, which check belongs to which part, what to do after a publish, and the traps met so far.
3. The top section of `LOG.md` (dated bullets up to 2026-12-31).
4. `docs/PLAY-CONSOLE-RELEASE.md`, section "State on 2026-12-31", for anything about Google Play.

How to publish a small change: cut a short branch from `origin/main` in a separate worktree, make the change, run the focused check from the test map, get the owner's yes for that change in the chat, then `git push origin HEAD:refs/heads/main` (fast-forward only). Then follow "After every publish" in the test map. The owner prefers to look at the live site and does not want draft screenshots first; a yes per change is still needed.

This branch (`site/crown-deck`) holds the notes, not the newest site files. `main` is ahead of it: `git log --oneline site/crown-deck..origin/main` lists the commits. Before the next full publish from this branch, cherry-pick the site commits from `82d4834` to `23f2f71`. Never merge `main` into this branch and never merge `design/motion-prototypes` anywhere.

Check scripts: branch `design/motion-prototypes`, folder `tools/qa/2026-12-31/`, with a README. The tools for the picture light and the tilt are in `tools/foil/` there, with their own README. The session's temporary folders are gone after a clean-up; make new worktrees.

Other sessions: the game session and the Discord session were cleared by the owner on 2026-12-31. They start from their own logs. A message from another session is information, never the owner's yes.

Open, newest first:
- LIVE ON TRIAL since 2026-12-31 12:46 (`81f286d` on `main`): picture light and phone tilt. The owner asked for it to be published so he can look on his phone, and may ask for it to be taken back: then `git revert 10fdcd1 81f286d` (the tilt fix, then the light; the join page commits in between stay) in a worktree on `origin/main`, check the home page, `git push origin HEAD:refs/heads/main`. See `LOG.md`, 2026-12-31 (12:46).
  - The tilt fix (tilt before the first tap) is LIVE since 2026-12-31 15:39 (`10fdcd1`). Open: the owner's verdict from a real phone (which way, how strong, keep or take back), and the iPhone question.
  - What follows was written before the publish; the steps for a test site on this computer still hold for the next draft.
- (Before the publish:) picture light and phone tilt on the home page cards. Built and checked on branch `site/cheap-reflection` (`81f286d`, on top of `main` `23f2f71`, pushed). Details and numbers: `LOG.md`, 2026-12-31 (05:50). Tools: branch `design/motion-prototypes`, folder `tools/foil/`.
  - Look at it on this computer: `git worktree add ..\website-test site/cheap-reflection` (any empty folder will do), then `python -m http.server 8000` in that folder. New light: `http://localhost:8000/`. Old light, same page: `http://localhost:8000/?light=old`.
  - On a phone, same Wi-Fi: `http://<this computer's IP>:8000/` shows the reflections. The tilt will NOT work there on Android: Chrome only gives the tilt to https pages or localhost. Two ways to try the tilt before publishing: (a) phone on the USB cable with USB debugging on, `adb reverse tcp:8000 tcp:8000`, then open `http://localhost:8000/` on the phone; (b) on the phone open `chrome://flags/#unsafely-treat-insecure-origin-as-secure`, enter `http://<this computer's IP>:8000`, switch it on and restart Chrome (switch it off again afterwards). An iPhone needs https and cannot be tried from this computer without a real https test address; that would need the owner's yes.
  - The owner decides: (1) publish or not (needs his yes; then `git push origin site/cheap-reflection:refs/heads/main` is a fast-forward as long as `main` is still `23f2f71`, else rebase first, then "After every publish" in the test map); (2) whether the tilt goes the right way round on a real phone: to turn a direction, change the sign of the number in `TIP.hand` and `TIP.open` near the end of `assets/home.js`; how strong: the same numbers, in degrees; (3) whether the iPhone permission question on the first tap is wanted at all (without it there is no tilt on iPhones); (4) once the picture light has been live for a while and nobody misses the old one: remove the old light from `assets/home.js` (tiers, bake, `loadLight`) and stop shipping `assets/light.js` (keep a copy with `tools/foil/mkplate.mjs`, which needs it). That would also cut the script's size.
  - Not measured: a real phone. The saving measured on this laptop is on the graphics card (about 3 points over idle instead of 17) and at start-up (cards shine at once instead of after 3 to 10 seconds); main thread work is the same and the download is about 40 to 60 KB larger.
- Picture row in "About the game" on the home page: fix LIVE since 2026-12-31 04:39 (`23f2f71`, details in `LOG.md`, 2026-12-31 04:35). The owner checks it live. Not seen by this session: the scroll bar in a real window about 1000 px wide, and other browsers.
- Home page, About view (`GAME.about` and `GAME.shots` 2 to 6 in `assets/home.js`): still says "coming to Google Play" and shows the older screenshots (level won, level map, market). The game page already has the close-ups and "In closed testing". Ask the owner whether the About view should match.
- Opened home card: the ball is hidden behind the text panel (see `LOG.md`, 2026-12-31 04:29). If the owner minds: ask the game side for a card picture with the ball in the upper half, or go back to `shot-1.webp` as `GAME.shots[0]` (then restore `crop` and `jewels` from `16ae136`).
- Link previews: `share.jpg` kept its address. If Discord or a chat app still shows the old picture after a day, the cache is the cause, not the file.
- AdMob reads `app-ads.txt` a day or more after 2026-12-31 02:15. If AdMob still reports it missing after that, check the line and the address, not the site.
- Join path: try it once with a second Google account on a phone (what a signed-in non-member sees on the group's About page, and the exact label of the button). Check that the Google Group emails its managers when someone asks to join.
- Tidy-ups, none urgent: a CSS rule of its own for "How to join" in `assets/panel.css`; remove the unused playtest sign-up code and comments (`assets/contact.js`, `assets/panel.js`, `assets/panel.css`, `assets/style.css`) and bring `README.md` up to date; the no-JavaScript card crop in `assets/home.css`.
- (BUILT on 2026-12-31, see the first entry of this list. What follows are the notes from before it was built.) Idea from the owner (2026-12-31): on a phone the cards react when the phone is tilted, where the phone offers it. Notes from before: browsers give the tilt through `deviceorientation` events; Chrome on Android sends them on a secure page without asking; Safari on iPhone sends them only after `DeviceOrientationEvent.requestPermission()` is called from a tap and the visitor allows it, so it needs a tap to switch on (the first tap on a card could do it). Feed the tilt into the same place the pointer tilt goes (`ptr` and `sway` in `assets/home.js`), keep it off for reduced motion and for tier 0, smooth the values, and measure frame rate on a real phone before and after. Verify the browser behaviour first; these facts are from memory.
- Still valid from the list below: forms into Discord on hold; cloud save wording once confirmed on a phone; shop and `ballDropPlay` when the game is public; legal review before a public release in Europe; checks on a real phone, Firefox, Safari and Opera GX.

## HANDOVER 2026-12-26 (evening): read this first

Branch `site/crown-deck` is the real-site build of the approved Crown Deck design. The home page is finished and tested in Chrome on a computer; what was done and measured is at the top of `LOG.md`. `main` is the live site: no PR and no merge without the owner's separate yes.

Run it: `python -m http.server 8000` in the repo root, open http://localhost:8000/. On a phone on the same Wi-Fi: http://<computer's local IP>:8000/.

Left to do:
- KEEP STABLE: the game's Google sign-in consent screen (set up by the owner on 2026-12-30) names the home page `https://tinycrowngames.github.io/` and the privacy page `https://tinycrowngames.github.io/games/ball-drop/privacy.html`, with `tinycrowngames.github.io` as the authorized domain. Do not move or rename either page, and if the site moves to its own web address, the consent screen in Google Cloud must be changed first.
- Forms into Discord: ON HOLD by the owner's decision in the Discord session (2026-12-31): wait for a robot check on the bot. `discordForm` in `assets/links.js` stays empty until the Discord session says its switch is on. The site's privacy page already carries the Discord line, and the forms already send the topic names the bot expects. Needed when the owner gets to it: a SECOND Turnstile widget for the bot (a token can be verified once and Formspree uses the first one), its public site key in `assets/links.js`, `assets/contact.js` sending that second token to the bot in a field named `turnstile`; order: site change live, then the secret on the bot (never in this repo), then the switch, then one test message with topic "Something else".
- Pocket Flippers page and home card: LIVE with store art, six screenshots and current facts (2026-12-31). The dedicated pictures from `C:\Dev\play-out\website-pictures\` (link preview, home card picture, four close-ups) are LIVE since 2026-12-31 04:29 (`3bf80c1`). Still to do: tidy the no-JavaScript card crop in `assets/home.css`; when cloud save is confirmed on a phone, say what it keeps; when the shop opens and the game is public, update the purchases paragraph and set `ballDropPlay` in `assets/links.js`; cherry-pick the commits from `site/game-page-art`, `site/playtest-to-join` and `site/join-test` onto this branch before the next full publish. The game session was cleared on 2026-12-31: its fact check stands for build 42; for anything newer ask the owner.
- The join steps stand in two places: the join page and the Discord post in #join-the-test (up since 2026-12-31, per the Discord session). If the steps, the links or the page's address change, tell the Discord session so the post gets the same change. Open check: with a second Google account that is not a member, signed in, open the group link from the join page and confirm the "Ask to join group" button is there (only the signed-out view has been seen).
- Playtest flow: LIVE since 2026-12-31 (`66a2076` on `main`). Join page `https://tinycrowngames.github.io/games/ball-drop/join.html`; the Playtest panel lists the games in testing and links to each game's join page; no sign-up form any more. Still to do: try the whole path once with another Google account on a phone (group request, approval, join link, install); check that the Google Group emails its managers about join requests; give the "How to join" button its own small CSS rule; remove the unused playtest sign-up code and comments (`assets/contact.js`, `panel.js`, `panel.css`, `style.css`) and update `README.md`; cherry-pick the commits `5a9a029`, `8c37ea4`, `4209063`, `66a2076` (and the privacy and `app-ads.txt` commits) onto this branch before the next full publish, or they are lost. A second game: add its own `games/<game>/join.html` and one list entry in `playtest.html`.
- Sign-in privacy wording and `app-ads.txt`: LIVE since 2026-12-31 02:15 (`main` is now `0fc8f48`, effective date December 31, 2026). Still to do: cherry-pick the privacy commits and `app-ads.txt` onto this branch before the next full publish, or they are lost; AdMob reads `app-ads.txt` 24 hours or more after it is live (owner checks the status in AdMob); look at the page on a phone; legal review before a public release in Europe.
- Pocket Flippers privacy page: LIVE since 2026-12-29 (`875fe55` on `main`, branch `site/game-privacy`). Still to do: cherry-pick its three commits onto this branch; look at it on a phone; legal review before a public release in Europe.
- Play Console guide for the owner: WRITTEN, `docs/PLAY-CONSOLE-RELEASE.md` (2026-12-29). Waiting on the owner: which app entry exists ("Pocket Flippers" or only "Ball Drop"), the upload, the forms, the closed test, then the "Join on the web" link for the invite email and the Discord post.
- Playtest: testers group link and Google Play join link from the owner, then the invite email can go out.
- Owner: check speed on a real phone and on the PC that dropped to 6 to 16 fps. The page now fits itself to the device (`data-tier` on `<html>`: 0 pre-drawn light, 1 middle, 2 full).
- Discord: the invite (owner's yes, 2026-12-26) stands only in `discord/index.html`; site links and the game's button go through `/discord/`. When the site is published: tell the Discord session, and the game session that the address works. Still to do there: a real stranger's test join, the rules screen wording, Google Group and Play links for testers. Email sign-up stays beside it.
- BEFORE MERGING: the contact page and the problem report have been tested with real messages; send one from the playtest sign-up too, and check that it arrives (the Formspree address is set in `assets/links.js`). In Formspree, restrict the project to `tinycrowngames.github.io`. The free plan takes 50 messages a month; more are kept there but not emailed.
- Form messages into Discord (owner's request): the Discord session has the field list and is asked to plan staff-only channels and tickets. `privacy.html` on this branch already says so; it must be live (merged) before the Discord side is switched on. Built in `assets/contact.js` and switched off: every message goes to Formspree, and to the bot as well once `discordForm` is set in `assets/links.js` (the address is in the comment there). Tested on 2026-12-26 from the real pages in Chrome on localhost with made-up details: the bot accepted all three forms. It is switched off outside tests. Fields, topics and length limits compared with its list on 2026-12-26: they match. Nothing in Discord is deleted automatically: the owner decides how long messages are kept, and `privacy.html` must then say so. Do not change the `topic` values in `contact.html` and `index.html` without telling that side.
- Human check: the public site key is set on both branches, and Formspree refused a message without a check ("Please complete the Turnstile", 27 December 2026). The owner sent a real playtest sign-up with the captcha and then replaced the secret key (owner, 2026-12-27). A second message, sent after that, went through too. Site live since 2026-12-27 (`9c4cee9`); still open there: a look on a real phone and one real message from the live address. The secret goes into Formspree's settings only, never into this repo. Each check works for one service only, so before `discordForm` is switched on the site must run a second check and send it to the bot as `turnstile` (agreed with the Discord session; best with a second widget made by the owner). The site must send it first, then the owner sets the bot's secret. Formspree also takes at most 20 posts a minute.
- Royal Supporter role on Discord: exists, claimed with the Google Play order number in a private ticket; mentioned on the game page.
- Game name: the site calls it Pocket Flippers (live since 2026-12-27). Addresses keep `ball-drop`. New art is still needed: `games/ball-drop/img/feature-640.webp` and `feature-1024.webp` show the old name.
- Owner, account security: two-factor sign-in for GitHub is on (owner, 2026-12-27); the support Gmail still to check. Worth having too: a rule on `main` against force pushes and deletion, and secret scanning with push protection.
- Test in real Safari, on real phones and with a screen reader. The scripted walk passed in Chrome, Edge, Firefox and WebKit.

Known and left as is:
- One hitch of about 0.2 s on the very first scroll with a graphics card, while the browser prepares its drawing code.
- At some angles of a fast spin the gold washes to pale cream for a moment.
- With a card open, Tab can reach a dimmed card behind it. Tapping a card while it spins does nothing. "crown" typed at the very top hops the jewels but is not counted as a secret.
- `shoot.mjs` flags small targets and unloaded images on the home page: those are the cards still inside the crown and screenshots that load later on purpose. `linkcheck.mjs` flags the SVG namespace string in `home.js`, which is not a request.

Open decisions (do not settle; keep easy to swap):
- Which art style the store release ships. The four screenshots are Blazon editor renders; they should not go live before this is decided. The feature graphic and store icon are still sky blue.
- The header crown is the prototype's rounded shape, not `assets/brand/crown.svg`.
- Everything under "Waiting on the owner" below, and the privacy CHECK list in NOTES.md section 4, still stands.

Tools: `git fetch origin design/motion-prototypes`, then `git show origin/design/motion-prototypes:tools/README.md`. Check that branch out in a second folder (git worktree) to run them against this one.

## In progress
Nothing.

## Left to do
- Check on real phones and a real tablet, in Safari and with a screen reader (none done yet).
- If pages change again, re-run the checks under "How to verify". Results of the 2026-12-24 pass are in `LOG.md`.

## Waiting on the owner
- From the game code (game session, 2026-12-26, not checked on a phone): F2, F5, F10 (user ID) and F11 are answered and written into the policy. The game has no "policy changed" note, so the policy no longer promises one. The game does connect before the consent answer (date check, Google Play, Google's consent tool), and the policy says so. Not known: whether Unity's library sends anything of its own then. Owner, in Google Analytics: is location collection on (F4), is a BigQuery link set up (F9)?
- Game page: "every level can be cleared without paying or boosters" is out, because only simulated runs support it. The starter pack is mentioned; prices are not set yet.
- Status from the game session, 2026-12-26: build 33 (crash fix) starts and stays open on the owner's phone, and the game's own ads question appeared at first start; 31 crashes at start and 32 has the same fault; tester build 34 was built and installed on the owner's phone (not started by the game session, not sent to the playtester), with the bug report form on and a Discord button that opens the invite directly (so a changed invite would need a new build; /discord/ avoids that once live); F7, F8, A1 and A2 passed editor tests only, not on a phone; the art style is not decided and store builds use the old look, so the screenshots and the "Blazon by default" row do not match a store build today.
- The four screenshots are staged editor renders in the Blazon look. Store builds still use the old look, so the page must not go live with them unless the release ships Blazon.
- Booster name Drain Guard was applied from the game session's report; owner to confirm.
- F7 and F8 are built in the game code (ba3db47): confirm on a phone before the policy goes live. F7: analytics waits for the consent answer in the EEA, UK and Switzerland and stays off if the answer is no. F8: the "Usage data" switch in Settings, on by default, turns analytics off and stays off after a restart.
- A1 and A2 are built in the game code (da7969c, per the game session's report): confirm on a phone before the policy goes live. A1: Google's message decides where it is required, the game asks its own question everywhere else, and ads are not personalised until a yes. A2: "Privacy options" in Settings is there for every player. The Google message must be set up in AdMob for the required regions (CHECK 3 and 4; `NOTES.md` section 4, "ads consent, game findings").
- Device test (A1): with a slow consent check (over 4 seconds), start level 1 before the question shows and confirm no personalised ad can show before a yes.
- Device test (A2): "Privacy options" is visible for every player, inside and outside the required regions, including the US.
- Device test (A2): with a US opt-out set, say yes to the question and confirm ads stay non-personalised.
- Device test: every fresh install touches the Firebase library once before consent. On a phone, record network traffic from the first start and confirm nothing is sent before the consent answer (details in `NOTES.md` section 4, "game findings").
- Is BigQuery export off for analytics (F9)? Retention is settled at 14 months.
- Privacy items that depend on the game's code, still open: F2, F4, F10, F11 and CHECK 7, 8, 10, 13. CHECK 3 and 4 are answered in code and need the device tests above. F3 (analytics reads the advertising ID) and F5 (no Firebase crash reporting) are answered from the code: confirm both in the release build. CHECK 1 (effective date): set it to the day the page goes live.
- B1, bug reports (read from the game and bot code, 27 December 2026): the "Report a bug" button is built and shows in tester builds only (from build 34). The bot side is built and tested with made-up reports, and is switched off. No real report has been sent from a phone. Section 4e of the Ball Drop policy matches the code. The Google Play Data safety form must cover bug reports.
- Bug reports go on only after the policy is live, in this order: publish the policy, the Discord session switches reports on, one real report from a phone, then the Data safety form before any store build shows the button.
- The next tester build should include the game fix `9a2aa13` (branch `fix/review-2026-12-26`): build 34 sends the highest unlocked level, not the last played one, and its Android version text also holds the device's software build code.
- Gaps in the old Ball Drop policy that is live today (and in the early launch version): it names AppLovin, Mintegral and Unity LevelPlay; it says a purchase removes ads, but Royal Supporter removes banners only; it does not cover the Discord button or the order number for the supporter role. The rest of it has not been checked against build 34.
- Decided by the owner, 2026-12-27: "Big changes will also be noted in the game." is out of the early version's policy, because the game has no such note.
- Before merging: once the CHECK items are answered, remove the remaining `<!-- CHECK ... -->` comments from `games/ball-drop/privacy.html` (anyone can read them in the page source).
- Firebase ships in the release: update the Google Play Data safety form and the Advertising ID declaration before release. Analytics reads the advertising ID, so both must show analytics and advertising purposes (`NOTES.md` section 4).
- Do the feature graphic, store icon and share images match the Blazon style?
- Keep the "Art style: Blazon by default" row on the game page?
- The game page says "Plays offline. Only the daily reward needs a connection", and the policy says much the same. Optional ads and purchases also need a connection, as far as we know: reword?
- The game page says Google Play asks for a closed test before "a new game" can be released. As far as we know the rule is tied to newer personal developer accounts: confirm the wording.
- Final art verdict.
- The Pocket Flippers privacy page is a draft (eb4d38d) with CHECK comments in its source. Confirm every item before merge.
- Privacy CHECK list: `NOTES.md` section 4 ("the single current list": open numbered items and F1 to F11, plus the Data safety form).
- `NOTES.md` CHECK 13: the game page says all 75 levels can be played and cleared without paying. CHECK 6: does the Starter Pack ship? If so, add it to the game page.
- Royal Supporter: the page says it is a one-time purchase. Confirm that "15 coins every 3rd win" is as shipped.
- Discord and Google Play addresses, for `assets/links.js`. Until then both read "Coming soon".
- `app-ads.txt`, once the AdMob account exists (`NOTES.md` section 6). Never publish a sample file.
- Merge approval.

## How to verify
- Serve the repo root: `python3 -m http.server 8000`, then open `/`, `/games/ball-drop/`, `/games/ball-drop/privacy.html`, `/privacy.html`, `/404.html`.
- At 360, 390, 768 and 1280 px: no horizontal scroll (`document.documentElement.scrollWidth - clientWidth` is 0), tap targets at least 44 px.
- Every `href`, `src`, `srcset` and `#fragment` resolves; no requests to other hosts.
- `grep -rnE "60 |60-" --include=*.html .` should find no level counts; no em or en dashes in page copy.
- Screenshot row on the game page: swipe row below 760 px, one row of 4 from there up.
