# Site notes: studio redesign, 2026-12-23 (branch feature/site-redesign)

Nothing here is deployed. `main` (the live site) was not touched. Earlier history is in `LOG.md`.

## 1. Assessment before this pass

Shots of the site before the change (headless Edge, device emulation at 360, 390, 768, 1280, 1920 px; the 360/390 shots are real narrow viewports, not an iframe):
`../site-shots/2026-12-23/before/` (the folder next to this repo, outside it, so they are never published).

Reference sites looked at on 2026-12-23 (rendered in headless Edge at 390 and 1280, structure and tone only; no text, art or code copied):

| Site | What it does well |
|---|---|
| NimbleBit (nimblebit.com), small mobile studio | Every game is a card with its own art, one line and store buttons; a short specific studio line ("since 2008"); player support is one click away. |
| Witch Beam (witchbeam.com.au) | Studio line in one sentence (who, where); the home page is only the mark, that line and the way to games, team, contact. |
| Dinosaur Polo Club (dinopoloclub.com) | Games lead with their own art in colour; the studio's mark and colour carry the brand; the playtesting route is in the main nav. |
| inkle (inklestudios.com) | Each game is one full-width art tile with its title; the art does the work, the chrome stays quiet. |
| Finji (finji.co), Kitfox Games (kitfoxgames.com) | Games as a grid of cover-art tiles, each with title, one short description and small text links; a new game is one more tile. Contact and support addresses sit in the footer. |
| Holedown (holedown.com), single game | Big title art, one paragraph about the game, platform badges, then screenshots, then credits. Nothing else. |
| A Short Hike (ashorthike.com), single game | The game's own illustration is the page; "available now on" as plain text links. |
| Unpacking (unpackinggame.com), single game | Art first, then a one-line genre statement and one paragraph, with an "available on" platform list beside it. |

Page weight of those home pages: 0.75 MB to 13.5 MB. This site was 0.33 MB before and is 0.08 MB now.

What this site did worse than they do:
1. **No colour and no real art from the game.** The page was black on paper; the only colour was four screenshots that show the game's OLD look (cream paper, red frame). The game and its store art have since moved to sky blue, navy and gold. Every reference site leads with current art.
2. **No page for the game.** Ball Drop was only a card on the home page. Every single-game site has a page that says what it is, shows it, and says where to get it.
3. **The studio said its name twice and its purpose vaguely.** A giant "Tiny Crown" h1 under a "Tiny Crown" header, with a generic line. The references say who they are in one specific line.
4. **The main button led to a dead end.** "Become a tester" went to an "Opening soon" box with nothing to do (the email option was only in a `noscript`).
5. **Template look.** Monospace "Catalogue 01 / No. 01" labels and a "Next game is in the works" filler row read as a template, not a studio.
6. **Wrong facts.** The About text said you can skip the ads between levels and a purchase removes ads; the game now has no ads between levels, and Support the Devs removes the banner only. The root `/privacy.html` described Firebase, Unity Analytics, LevelPlay, AppLovin and Mintegral, none of which are in the game.
7. **Loose ends.** No 404 page, no share image (OG used a WebP screenshot), favicon only as a data URI, no robots.txt or sitemap, an app-ads.txt holding only a commented sample id.

## 2. What changed

| Page | Change |
|---|---|
| all | New look from the studio mark and the game: navy `#14224F` (the outline colour of the game art), gold `#FFC928` (the crown), pale sky `#E3EEFF` band, off-white page. One family, Archivo (already self-hosted, OFL), on a 1.25 type scale. No shadows, no gradients, no decorative shapes, no icons. Crown mark redrawn as an SVG (`assets/brand/crown.svg`) in the style of the game's crown (gold fill, navy outline, ball tips). |
| `/` | One studio line, two actions (See Ball Drop, Help test it). Games band: Ball Drop entry with the store feature graphic, status pill, one sentence, "About the game" and its privacy link. "Follow and contact": email (link), Discord and Google Play as plain "Coming soon" text. Removed: old screenshots, tester block, About text with wrong ad facts, "Catalogue" labels, "Next game" filler. |
| `/games/ball-drop/` (new) | Icon, title, one-line pitch, "Coming to Google Play" status, feature graphic, how it plays, details (platform, status, price, age, account, privacy link), what it costs (free; banner on menu screens, optional ads; Support the Devs and coin packs through Google Play), closed test note with the email route. Facts from the game repo's `docs/store/listing.md`, `data-safety.md` and `logs/CHANGELOG.md` (branch `fix/lose-sound`). |
| `/privacy.html` | Was wrong (old text, see 1.6). Now a short studio page: what this website does, and a list of each game's own policy. |
| `/games/ball-drop/privacy.html` | Same address. Text brought in line with the game, see section 4. |
| `/404.html` (new) | GitHub Pages serves it for any missing address; all paths start at the root so it works at any depth. |
| site files | `favicon.ico` (16/32/48), `favicon.svg`, `apple-touch-icon.png` (180); share images 1200x630 JPEG: `assets/brand/share-studio.jpg` (home, studio privacy) and `games/ball-drop/img/share.jpg` (Ball Drop pages); OG and Twitter tags per page with width, height and alt; `robots.txt`; `sitemap.xml`. |
| `app-ads.txt` | Removed (it held only comments and a sample `pub-0000000000000000` line). See section 6. |
| `assets/links.js` | The only place for outside links. While `discord` or `ballDropPlay` is empty, the pages show "Coming soon" text, never a link. Tested with sample values in a throwaway copy: the texts became links ("Get it on Google Play" as a 48 px button, "Join the Tiny Crown Discord"). |

**Adding a second game:** copy `games/ball-drop/` to `games/<new-game>/`, change its text, art and privacy policy; copy the `<article class="entry">` block in `index.html`; add the new policy to the list in `privacy.html`; add the two URLs to `sitemap.xml` and the 404 list.

## 3. Verification (2026-12-23, local server, headless Edge 159 over the DevTools protocol)

After shots, every page at 360, 390, 768, 1280, 1920: `../site-shots/2026-12-23/after/` (plus `focus_*.png`). I looked at every shot; faults found and fixed in the last commit (nav wrap at 360, cramped columns at 768, email breaking mid-word, 404 alignment).

| Check | How | Result |
|---|---|---|
| Horizontal scroll at 360 | `scrollWidth - clientWidth` on every page and width | 0 everywhere |
| Tap targets at least 44 px | every link and button measured (links inside running text excluded) | none under 44 px |
| Text contrast | WCAG 2 formula on every colour pair | lowest text pair 6.34:1 (`#4A5478` on the `#E3EEFF` band); body ink 14.3:1; footer muted text 10.06:1; ink on gold pill 9.94:1. Hairlines `#D8DDEA` are decorative only (1.27:1). |
| Keyboard focus | Tab through home and Ball Drop page, read `:focus` outline, screenshots | 3 px navy outline on light, 3 px gold on the navy footer; skip link first |
| Images | every `<img>` checked for `alt` and `width`/`height` | all have both; decorative art has `alt=""` and the link next to it has text |
| Console | DevTools log, exceptions, console errors and warnings | none on any page |
| Internal links | script parsing every `href`, `src`, `srcset`, `#fragment`, absolute own-host meta URLs and CSS `url()` | 5 pages, 103 references, 0 broken; `/games/ball-drop/privacy.html` exists at the same address |
| Requests to other hosts | DevTools network log on every load, plus grep of HTML, CSS, JS | none. Outside URLs exist only as plain links in the privacy texts (policies.google.com, unity.com, docs.github.com) |
| Page weight (cache off, 390 px) | DevTools encoded bytes | home 80 kB in 8 requests (was 334 kB); Ball Drop page 87 kB (142 kB at 768 px, which picks the 1024 px art); Ball Drop privacy 63 kB; studio privacy 57 kB; 404 55 kB. About 44 kB of each is the three font files. |

Not verified: real phones, Safari or iOS, Firefox, a screen reader (markup audited only: landmarks, heading order, skip link, `lang`, labels), GitHub Pages actually serving `404.html` (the local server does not), how link previews look in real apps (the tags are standard; no scraper was asked, nothing was sent anywhere).

## 4. Ball Drop privacy policy: what changed, and the CHECK list

Not legal advice. Facts come from the game repo (`docs/store/data-safety.md`, `privacy-policy-review.md`, `logs/CHANGELOG.md` up to 2026-12-23). Have the finished text checked by someone qualified before release.

Changed: effective date; section 1 (no login, no analytics or crash reporting of our own); "what stays on your phone" (save file not in Android backup); section 4 rewritten (banner on menu screens and the pause menu, optional ads, nothing between levels; Google's consent tool before any ad request; Support the Devs removes the banner); new 4c Purchases; section 6 no longer says "analytics"; section 8 adds the reminder switch; removed the TODO comment from the page source. Sections 2, 3, 4a, 4b, 5, 7, 9 to 13 unchanged.

**CHECK before release (the owner confirms each sentence):**
1. "Effective date: December 23, 2026": set it to the day the page goes live.
2. Section 4: "A banner ad at the bottom of menu screens and the pause menu." The changelog of 2026-12-20 also lists the win and lose pages. Are they "menu screens" to a reader, or should they be named?
3. Section 4: "Before any ad is requested, the game uses Google's consent tool ... Where the law requires consent, for example in the EEA, the UK and Switzerland, it shows Google's consent message first." Matches `data-safety.md` ("Consent is asked before any ad request"). Confirm which regions the AdMob consent message is set up for (US state messages too?).
4. Section 4: the "Privacy options" button in Settings, "shown where the consent message is required". From the review (A8); confirm on a device.
5. Section 4 and the game page: "Support the Devs ... removes the banner ad" and "adds coins". Product name and what it gives are open decisions in the GDD.
6. Section 4c and the game page: purchases named as "Support the Devs and coin packs". The code also has a `starter_pack` product. If the Starter Pack ships, add it.
7. Section 4c: "After you reinstall, use Restore Purchases in the game's Settings." Coin packs are consumable and are not restored; is that worth saying?
8. "The game does not use Android's app backup for this file, so uninstalling the game deletes it." From `android:allowBackup="false"`; confirm in the release build.
9. Section 1: "We do not run analytics or crash reporting services of our own." True today (local analytics only, no sink, no Firebase). If Firebase or any analytics is added, this and the table change (data-safety CHECK-9).
10. Section 2: the lists of data collected by AdMob and Unity IAP follow the vendors' pages read on 2026-12-19 (GMA page covers SDK 25.6.0; the game ships 25.5.0, data-safety CHECK-0).
11. Section 8: "we reply within 30 days" and offering access/deletion by email: must agree with the Data safety form answer on deletion (data-safety CHECK-1).
12. The operator's full name in the intro and contact blocks (was already on the site; the owner's choice).
13. Game page: "All 60 levels can be played and cleared without paying." Based on the current rules (hearts no longer block play, boosters optional); confirm.
14. Studio privacy page: "When you open a page, GitHub logs your IP address for security purposes" (from GitHub's Pages docs, read 2026-12-23), and "If you email us ... we delete it when you ask."

## 5. Owner decisions and things to supply

- **Discord and Google Play addresses:** paste them into `assets/links.js` (two lines). Until then the site says "Coming soon" and links nowhere.
- **Canonical host:** every canonical, OG URL, `robots.txt` and `sitemap.xml` use `https://tinycrowngames.github.io` (the host already chosen). If a custom domain comes later, replace that host in all `.html` files, `robots.txt` and `sitemap.xml`, and change the Play Console links.
- **Icon:** the game page uses store icon option A (the one wired into Unity). Swap `games/ball-drop/img/icon-256.webp` if another is chosen.
- **Screenshots:** the old-look screenshots were removed. When the store screenshots are taken (`docs/store/listing.md` section 4), a row of 3 or 4 of them under the feature graphic on the Ball Drop page would help (720 px wide WebP, `width`/`height` set, `loading="lazy"` after the first).
- **Studio name:** "Tiny Crown Games" is a working name; the site says "Tiny Crown" as before.
- **Merging:** this branch is not merged; nothing is deployed. Merging into `main` publishes it.

## 6. app-ads.txt (to do once the AdMob account exists)

- **Where:** a plain text file named `app-ads.txt` at the root of the developer website given in the Google Play listing: `https://tinycrowngames.github.io/app-ads.txt` (or the custom domain later). The website must be entered in the store listing's contact details, or AdMob cannot link the app to the file.
- **What:** one line per ad network that sells your inventory. For AdMob alone it is exactly the line AdMob shows under Apps, View all apps, app-ads.txt, in the IAB format `google.com, pub-<your 16-digit publisher id>, DIRECT, f08c47fec0942fa0` (the last field is Google's certification authority id; copy the whole line from AdMob rather than typing it). If a mediation network is added later, add its lines too.
- **How Google checks it:** AdMob's crawler requests `https://<host>/app-ads.txt` (and `http://`) for the host of the developer website in the store listing, up to one subdomain level. It can take up to 24 hours to crawl and verify, and up to 24 hours to notice a changed store URL; AdMob shows the status under Apps, app-ads.txt, with a "Check for updates" button. Source: AdMob Help, "Set up an app-ads.txt file for your app" (support.google.com/admob/answer/9363762, read 2026-12-23).
- Do not publish the file with a sample or made-up id.

## 7. Tools used (kept outside the repo)

`shoot.mjs` (shots, overflow, tap targets, image attributes, console and network log), `probe.mjs` (keyboard focus), `linkcheck.py` (links), in the session scratchpad. Share images were laid out in HTML with the site font and the store feature graphic and rendered with headless Edge, then saved as JPEG with ImageMagick.

Note: GitHub Pages serves every file in the repo, including `README.md`, `LOG.md` and this file (`.nojekyll` turns off Jekyll's exclusions). Once merged, these notes are readable at `/NOTES.md`. Nothing private is in them, but move them elsewhere if that is not wanted.
