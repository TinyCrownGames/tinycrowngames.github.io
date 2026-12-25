# What is left (handover)

Branch `claude/keen-sagan-l9eh1d`, made from `feature/site-redesign` (f85673d). Not merged, not deployed. `main` is the live site: merging into it publishes within minutes, so it needs the owner's approval. Done work is in `LOG.md`; earlier decisions and the privacy CHECK list are in `NOTES.md`; file map in `README.md`.

GitHub Pages serves every file in the repo, so once merged `LOG.md`, `NOTES.md`, `TODO.md` and `README.md` are public at `/LOG.md`, `/NOTES.md` and so on.

## In progress
Nothing.

## Left to do
- Check on real phones and a real tablet, in Safari and with a screen reader (none done yet).
- If pages change again, re-run the checks under "How to verify". Results of the 2026-12-24 pass are in `LOG.md`.
- Add real Blazon screenshots to the existing slot in `games/ball-drop/index.html` once the branch `assets/blazon-screenshots` exists in this repo (it did not exist at the time of this work, 2026-12-25). Look at each image before adding it. For these Blazon screenshots only, the owner's go-ahead of 2026-12-25 supersedes the earlier instruction not to add screenshots.

## Waiting on the owner
- Booster name: the game page lists "Extra Ball". Another session says build 31 renamed it "Drain Guard" (blocks 3 drains); not confirmed. Is that right? The page is unchanged until then.
- F7 and F8 are built in the game code (ba3db47): confirm on a phone before the policy goes live. F7: analytics waits for the consent answer in the EEA, UK and Switzerland and stays off if the answer is no. F8: the "Usage data" switch in Settings, on by default, turns analytics off and stays off after a restart.
- A1 and A2 are decided by the owner but NOT built in the game yet: build them, then confirm in the build and on a phone before the policy goes live. A1: players everywhere are asked about personalised ads before they are shown. A2: "Privacy options" in Settings is there for every player who was asked, including in the US. The AdMob consent message setup must cover the regions where players are asked (CHECK 3 and 4; `NOTES.md` section 4, "ads consent everywhere").
- Device test: every fresh install touches the Firebase library once before consent. On a phone, record network traffic from the first start and confirm nothing is sent before the consent answer (details in `NOTES.md` section 4, "game findings").
- Is BigQuery export off for analytics (F9)? Retention is settled at 14 months.
- Privacy items that depend on the game's code, still open: F2, F4, F10, F11 and CHECK 3, 4, 7, 8, 10, 13. F3 (analytics reads the advertising ID) and F5 (no Firebase crash reporting) are answered from the code: confirm both in the release build. CHECK 1 (effective date): set it to the day the page goes live.
- Before merging: once the CHECK items are answered, remove the remaining `<!-- CHECK ... -->` comments from `games/ball-drop/privacy.html` (anyone can read them in the page source).
- Firebase ships in the release: update the Google Play Data safety form and the Advertising ID declaration before release. Analytics reads the advertising ID, so both must show analytics and advertising purposes (`NOTES.md` section 4).
- Do the feature graphic, store icon and share images match the Blazon style?
- Keep the "Art style: Blazon by default" row on the game page?
- The game page says "Plays offline. Only the daily reward needs a connection", and the policy says much the same. Optional ads and purchases also need a connection, as far as we know: reword?
- The game page says Google Play asks for a closed test before "a new game" can be released. As far as we know the rule is tied to newer personal developer accounts: confirm the wording.
- Final art verdict. Then add 3 or 4 screenshots to the commented-out slot in `games/ball-drop/index.html` (instructions are beside it).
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
- To test the screenshot slot, uncomment it with placeholder images in a throwaway copy of the repo.
