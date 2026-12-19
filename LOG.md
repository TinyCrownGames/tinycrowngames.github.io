# Site log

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
