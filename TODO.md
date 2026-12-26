# What is left (handover)

Branch `claude/keen-sagan-l9eh1d`, made from `feature/site-redesign` (f85673d). Not merged, not deployed. `main` is the live site: merging into it publishes within minutes, so it needs the owner's approval. Done work is in `LOG.md`; earlier decisions and the privacy CHECK list are in `NOTES.md`; file map in `README.md`.

GitHub Pages serves every file in the repo, so once merged `LOG.md`, `NOTES.md`, `TODO.md` and `README.md` are public at `/LOG.md`, `/NOTES.md` and so on.

## HANDOVER 2026-12-26: read this first

Branch `site/crown-deck` is the real-site build of the approved Crown Deck design. It is unfinished. `main` is the live site: no PR and no merge without the owner's separate yes.

Run it: `python3 -m http.server 8000` in the repo root, open http://localhost:8000/. On a real phone on the same Wi-Fi: open http://<computer's local IP>:8000/ (this is how to check speed; the card lighting has only ever run in a software renderer).

Left to do on the home page (`index.html`, `assets/home.css`, `assets/home.js`, `assets/light.js`), none of it verified yet:
- Walk the scroll-only path and the tap path (three jewels) to the hand and the playtest ending, at 360x640, 390x844, 768x1024, 1280x800, 1440x900.
- Card open, full game view with the four screenshots, close. Captions: red/blue castle = The Keep, green with ship = The Crossing, purple/gold peaks = Dawnpeak, also mid-transition.
- `/#help` must open Help and `/#games` must land on the hand (the other pages link to both).
- Help: quick answers only from facts on the site; "Report a problem" builds a prefilled mailto, sends nothing, stores nothing.
- The four Easter eggs: tap empty black space (pinball), flick a card hard (spin), tap the header crown five times (crown rain), hold the header crown or type crown (dust crown). None may cover the playtest button.
- Links are root-correct for GitHub Pages: playtest -> /games/ball-drop/#test, game page, both privacy pages, email. Discord and Google Play stay "Coming soon" through `assets/links.js` (values empty).
- Fallbacks: JavaScript off (complete readable page), WebGL off or context lost (flat cards), slow device (smaller, then flat), prefers-reduced-motion.
- Cheap fixes asked for, status unknown: grey flash when a card is edge-on in a fast spin; flat look as cards leave the crown; brief black panel when the full game view opens.
- Head: title, description, canonical, Open Graph, favicons, theme-color in the new palette.
- Then run `shoot.mjs` and `linkcheck.mjs` (see "Tools"). linkcheck currently reports one false flag: `assets/home.js` contains the SVG namespace string http://www.w3.org/2000/svg, which is not a request.
- Update `README.md` (it still describes the navy site) and `sitemap.xml` lastmod.

Open decisions (do not settle; keep easy to swap):
- Which art style the store release ships. The four screenshots are Blazon editor renders; they should not go live before this is decided. The feature graphic and store icon are still sky blue.
- The game's final name.
- Favicon, apple-touch-icon and share images are still navy and gold.
- The header crown is the prototype's rounded shape, not `assets/brand/crown.svg`.
- Everything under "Waiting on the owner" below, and the privacy CHECK list in NOTES.md section 4, still stands.

Tools: `git fetch origin design/motion-prototypes`, then `git show origin/design/motion-prototypes:tools/README.md`. Check that branch out in a second folder (git worktree) to run them against this one.

## In progress
Nothing.

## Left to do
- Check on real phones and a real tablet, in Safari and with a screen reader (none done yet).
- If pages change again, re-run the checks under "How to verify". Results of the 2026-12-24 pass are in `LOG.md`.

## Waiting on the owner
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
- Before merging: once the CHECK items are answered, remove the remaining `<!-- CHECK ... -->` comments from `games/ball-drop/privacy.html` (anyone can read them in the page source).
- Firebase ships in the release: update the Google Play Data safety form and the Advertising ID declaration before release. Analytics reads the advertising ID, so both must show analytics and advertising purposes (`NOTES.md` section 4).
- Do the feature graphic, store icon and share images match the Blazon style?
- Keep the "Art style: Blazon by default" row on the game page?
- The game page says "Plays offline. Only the daily reward needs a connection", and the policy says much the same. Optional ads and purchases also need a connection, as far as we know: reword?
- The game page says Google Play asks for a closed test before "a new game" can be released. As far as we know the rule is tied to newer personal developer accounts: confirm the wording.
- Final art verdict.
- The Ball Drop privacy page is a draft (eb4d38d) with CHECK comments in its source. Confirm every item before merge.
- Privacy CHECK list: `NOTES.md` section 4 ("the single current list": open numbered items and F1 to F11, plus the Data safety form).
- `NOTES.md` CHECK 13: the game page says all 75 levels can be played and cleared without paying. CHECK 6: does the Starter Pack ship? If so, add it to the game page.
- Support the Devs: the page says it is a one-time purchase. Confirm that "15 coins every 3rd win" is as shipped.
- Discord and Google Play addresses, for `assets/links.js`. Until then both read "Coming soon".
- `app-ads.txt`, once the AdMob account exists (`NOTES.md` section 6). Never publish a sample file.
- Merge approval.

## How to verify
- Serve the repo root: `python3 -m http.server 8000`, then open `/`, `/games/ball-drop/`, `/games/ball-drop/privacy.html`, `/privacy.html`, `/404.html`.
- At 360, 390, 768 and 1280 px: no horizontal scroll (`document.documentElement.scrollWidth - clientWidth` is 0), tap targets at least 44 px.
- Every `href`, `src`, `srcset` and `#fragment` resolves; no requests to other hosts.
- `grep -rnE "60 |60-" --include=*.html .` should find no level counts; no em or en dashes in page copy.
- Screenshot row on the game page: swipe row below 760 px, one row of 4 from there up.
