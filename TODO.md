# What is left (handover)

Branch `claude/keen-sagan-l9eh1d`, made from `feature/site-redesign` (f85673d). Not merged, not deployed. `main` is the live site: merging into it publishes within minutes, so it needs the owner's approval. Done work is in `LOG.md`; earlier decisions and the privacy CHECK list are in `NOTES.md`; file map in `README.md`.

GitHub Pages serves every file in the repo, so once merged `LOG.md`, `NOTES.md`, `TODO.md` and `README.md` are public at `/LOG.md`, `/NOTES.md` and so on.

## In progress
- QA scripts (`shoot.mjs`, `linkcheck.mjs`, `contact.mjs`), kept outside the repo: a separate agent.

## Left to do
- Fill in the QA results (orchestrator), then commit and push the branch.
- Run the link check and the 360, 390, 768 and 1280 px screenshot pass once more after all edits.
- Check on real phones and a real tablet, in Safari and with a screen reader (none done yet).

## Waiting on the owner
- Final art verdict. Then add 3 or 4 screenshots to the commented-out slot in `games/ball-drop/index.html` (instructions are beside it).
- Is the current feature graphic, store icon and share image art still right for the Blazon default style? They were kept unchanged.
- The Ball Drop privacy page is a draft (eb4d38d) with CHECK comments in its source. Confirm every item before merge.
- Privacy CHECK list: `NOTES.md` section 4 ("the single current list": open numbered items and F1 to F11, plus the Data safety form).
- `NOTES.md` CHECK 13: the game page says all 75 levels can be played and cleared without paying. CHECK 6: does the Starter Pack ship? If so, add it to the game page.
- Support the Devs: the page says $2.99, one time. Confirm that is the price to show (Google Play shows local prices) and that "15 coins every 3rd win" is as shipped.
- Discord and Google Play addresses, for `assets/links.js`. Until then both read "Coming soon".
- `app-ads.txt`, once the AdMob account exists (`NOTES.md` section 6). Never publish a sample file.
- Merge approval.

## How to verify
- Serve the repo root: `python3 -m http.server 8000`, then open `/`, `/games/ball-drop/`, `/games/ball-drop/privacy.html`, `/privacy.html`, `/404.html`.
- At 360, 390, 768 and 1280 px: no horizontal scroll (`document.documentElement.scrollWidth - clientWidth` is 0), tap targets at least 44 px.
- Every `href`, `src`, `srcset` and `#fragment` resolves; no requests to other hosts.
- `grep -rnE "60 |60-" --include=*.html .` should find no level counts; no em or en dashes in page copy.
- To test the screenshot slot, uncomment it with placeholder images in a throwaway copy of the repo.
