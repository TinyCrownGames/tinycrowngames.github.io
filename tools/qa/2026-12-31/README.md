# Check scripts from 30 and 31 December 2026

Saved from that session's temporary folder so they are not lost. This branch must never be merged to main.

These are one-off scripts written for single changes. They are kept as working examples, not as a test suite:
copy the one nearest to your change and adjust it. `docs/test-map.md` on branch `site/crown-deck` says which
check belongs to which part of the site.

## To run

1. `npm install` in this folder (Playwright only). The scripts start Google Chrome with `channel: 'chrome'`,
   so Chrome must be installed; no browser download is needed.
2. Paths were rewritten when saving: `SCRATCH` stands for the session's temporary folder. Replace it with a folder
   of your own. `SCRATCH\gp`, `SCRATCH/join`, `SCRATCH/pt` and so on were git worktrees of the site, one per
   branch; point them at your checkout of the branch you are checking.
3. Each `.mjs` script starts its own small file server on a free port of 127.0.0.1 and closes it at the end.
   Nothing is left running. Screenshots go to `SCRATCH/shots`.

## Rules these scripts keep

- No script submits a form. Never add a step that does: a real send reaches the owner's inbox.
- Wait for the pop-in to finish before clicking (about 2.5 to 3.5 s after load), or the click times out.
- The only console message expected is Chrome's notice about a skipped view transition. Anything else is a fault.
- Frame rate numbers from headless Chrome only compare before with after on the same machine in the same run.
  Run both several times; a difference smaller than the spread between runs means nothing.

## What each one does

| Script | Checks |
| --- | --- |
| `privshot.mjs` | Game privacy page at 390 and 1280: renders, no sideways scroll, no console errors, screenshot. |
| `joinshot.mjs` | Join page at 390 and 1280: same checks, screenshot. |
| `joincheck.py` | Join page as bytes: CRLF only, tags balance, no dashes, no email address, local links exist. |
| `mkjoin.py` | How the join page was first generated. Kept for reference only; edit the page itself now. |
| `ptcheck.mjs` | Playtest panel: opens from home and game page, leads to the join page, Help panel and contact form still start, no CSP faults. The fullest example. |
| `homejoin.mjs` | Home page: card button and footer link go straight to the join page. |
| `homepanel.mjs` | Home page: the big link opens the "which game" panel, and "How to join" opens the join page in a new tab. |
| `gpcheck.mjs`, `gp2check.mjs` | Game page at 390 and 1280: all pictures load (lazy ones after a swipe), no sideways scroll, join button works. |
| `homecard-lib.mjs` | Shared helpers for the home card scripts: file server, open the deck, open a card. |
| `homecard-check.mjs`, `home2-check.mjs` | Home card with a new picture: deck, opened card, About view, jewels, and the card without JavaScript. |
| `aboutrow.mjs <siteRoot> <tag>` | Home page, About the game, at five screen sizes: is every picture in the row on screen or reachable by scrolling the row? Measures the row, because the page itself never scrolls sideways (the body clips), so a page-level overflow check and `scrollIntoViewIfNeeded` both pass on a cut-off row. |
| `homecard-crop.mjs` | Screenshots of the opened card for choosing the `crop` value in `assets/home.js`. |
| `homecard-fps.mjs` | Frame rate on the deck and while scrolling, for before and after comparison. |
| `homecard-static.py`, `art-static.py` | Byte checks after a picture change: CRLF, tag balance, the inline script hash is in the CSP. |
| `homecard-edit.py`, `art-edit.py` | The byte-level edits that were made (Python binary mode keeps CRLF). Examples of how to edit safely. |
| `art-convert.py` | Turns the game's PNG pictures into WebP and the link preview into a progressive JPEG (needs Pillow). |
| `groupprobe.mjs` | Opens the testers group's pages signed out, to see what a visitor sees. Reads only. |
