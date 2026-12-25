# What is left (handover)

Branch `claude/keen-sagan-l9eh1d`, made from `feature/site-redesign` (f85673d). Not merged, not deployed. `main` is the live site: merging into it publishes within minutes, so it needs the owner's approval. Done work is in `LOG.md`; earlier decisions and the privacy CHECK list are in `NOTES.md`; file map in `README.md`.

GitHub Pages serves every file in the repo, so once merged `LOG.md`, `NOTES.md`, `TODO.md` and `README.md` are public at `/LOG.md`, `/NOTES.md` and so on.

## In progress
Nothing.

## Left to do
- Check on real phones and a real tablet, in Safari and with a screen reader (none done yet).
- If pages change again, re-run the checks under "How to verify". Results of the 2026-12-24 pass are in `LOG.md`.

## Waiting on the owner
- F7 and F8 must be built and confirmed in the game before the policy goes live: analytics waits for the consent answer in the EEA, UK and Switzerland and stays off if the answer is no (F7; the "no" case is decided, confirm it in the build), and an analytics off switch in Settings (F8). The policy already describes both.
- Is BigQuery export off for analytics (F9)? Retention is settled at 14 months.
- Privacy items that depend on the game's code, still open: F2, F3, F4, F5, F10, F11 and CHECK 3, 4, 7, 8, 10, 13. CHECK 1 (effective date): set it to the day the page goes live.
- Before merging: once the CHECK items are answered, remove the remaining `<!-- CHECK ... -->` comments from `games/ball-drop/privacy.html` (anyone can read them in the page source).
- Firebase ships in the release: update the Google Play Data safety form and the Advertising ID declaration before release (`NOTES.md` section 4).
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
