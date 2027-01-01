# Tools (not part of the site; this branch must never be merged to main)

Saved from the cloud session of 2026-12-26 for handover. Paths inside the scripts point at that session's
scratch folder (/tmp/claude-0/s/.../scratchpad) and at /home/user/TinyCrownGames.github.io: change them before running.
All need Node and Playwright with Chromium; the recorders also need ffmpeg with libx264.

- `qa/shoot.mjs <siteRoot> <outDir>`: full-page shots of the 5 pages at 360, 390, 768, 1280, plus overflow, tap targets
  under 44 px, image attributes, console messages and outside requests. Exit 1 on any fault.
- `qa/linkcheck.mjs <siteRoot>`: local links, anchors, srcset, CSS url(), dashes in copy, outside hosts, app-ads.txt.
- `qa/contact.mjs <beforeDir> <afterDir> <outDir>`: before and after contact sheets per page.
- `qa/2026-12-31/`: the one-off check scripts from 30 and 31 December 2026 (join page, Playtest panel, game page,
  home card pictures). Read its README first.
- `news/news-check.py <path to news.json> [yyyy-MM-dd]`: checks the in-game news file of Pocket Flippers against the
  game's rules (size, ids, lengths, dates, buttons, characters the game's fonts lack). Run it before every change to
  `games/ball-drop/news.json`: the game drops a wrong message without any error. Needs only Python.
- `news/privshot.mjs <siteRoot> <outDir>`: the game privacy page at 390 and 1280, sideways scroll and console errors.
  `news/privlook2.mjs <siteRoot>`: a picture of section 4e at 390; needs `foil/homecard-lib.mjs` beside it and writes
  to `../shots/priv/`.
- `record/<prototype>/`: the scripts that recorded each prototype's videos frame by frame on a stepped clock.
  They show designed motion, not measured speed.

The real-site build is on branch `site/crown-deck`; read the HANDOVER section at the top of its TODO.md.
