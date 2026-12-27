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

## 4. Pocket Flippers privacy policy: what changed, and the CHECK list

Not legal advice. Facts come from the game repo (`docs/store/data-safety.md`, `privacy-policy-review.md`, `logs/CHANGELOG.md` up to 2026-12-23). Have the finished text checked by someone qualified before release.

### Update 2026-12-23 (first pass, history)

Changed: effective date; section 1 (no login, no analytics or crash reporting of our own); "what stays on your phone" (save file not in Android backup); section 4 rewritten (banner on menu screens and the pause menu, optional ads, nothing between levels; Google's consent tool before any ad request; Support the Devs removes the banner); new 4c Purchases; section 6 no longer says "analytics"; section 8 adds the reminder switch; removed the TODO comment from the page source. Sections 2, 3, 4a, 4b, 5, 7, 9 to 13 unchanged.

### Update 2026-12-24 (Firebase analytics, banner places, tablets)

This is a draft for the owner to confirm. Source: the owner's own list of facts for this pass, not the game's code. General statements about Google Analytics for Firebase come from general knowledge: Google's pages could not be opened during this pass, so open both links in the policy once and compare. Unknowns are worded with "may" and carry an HTML comment `<!-- CHECK F1: ... -->` in the page source, directly before the sentence. The comments are not visible on the page but anyone can read them in the source, so remove them once answered and before merging.

- Date: December 24, 2026.
- Section 1: the sentence saying we run no analytics or crash reporting is gone. It now says the game uses an analytics service from Google.
- Section 2: added the app-instance ID and "How the game is used"; the analytics service is added to the advertising ID, IP address, purchase and diagnostics items. "What stays on your device" now says the save file is not sent to us, but analytics events may mention some of the same things.
- Section 3: added "To understand how the game is played". The diagnostics line covers all services in the game.
- Section 4: the banner is on menu screens, the pause screen, and the win and lose pages. No forced ads. Support the Devs is a one-time purchase that removes the banner ads and gives coins.
- New section 4d Analytics. It is lettered so that no other section number moves.
- Section 5: new table row for Google Analytics for Firebase. Section 6: sharing now includes analytics.
- Section 7: analytics data kept up to 14 months. Section 8: what a player can do about analytics; "Uninstalling the game stops it from collecting anything more from your device."
- "Your phone" became "your device" throughout, because the game supports tablets.
- `/privacy.html` (studio page) was read again and not changed. It is about the website, which still has no analytics, cookies or trackers.

### Update 2026-12-25 (owner's answers on analytics)

The owner confirmed four facts. Final sentences are quoted under each item in the CHECK list below.

- F1: analytics is on in the public release build. Wording kept, comments removed from the page source.
- F6: analytics data can be used to personalise ads. Now said plainly in sections 3, 4, 4d, 5 (table) and 6, always limited to players who have allowed personalised ads. Comment removed.
- F7: in the EEA, the UK and Switzerland, analytics waits for the player's answer to the consent message. F8: the game's Settings gets an analytics off switch. **Neither is built yet.** Both are written into the policy (sections 4d and 8) with a CHECK comment before the sentence. The page must not go live until both are confirmed in the build.
- F7, added later on 2026-12-25: where the consent message is required (EEA, UK, Switzerland), analytics stays off if the player says no. New sentence in section 4d: "If you answer no, analytics stays off." Decided, not built; confirm it is in the build before go-live.
- F9: analytics data is kept for 14 months (section 7). BigQuery export was not asked, so a CHECK comment for that part stays.
- F2, F3, F4, F5, F10, F11 and the open numbered items are unchanged.

### Update 2026-12-25 (game findings)

Later the same day, and newer than the update above. Source: findings relayed from the game's integration branch (ba3db47), not read from the game repo in this pass. Its unit tests pass, but it has **never run in an APK or on a phone**. Everything here is built in code, not confirmed on a device.

- a. F7: where the consent message is required, analytics collects nothing until the player answers, and stays off if they say no.
- b. F8: Settings has a switch labelled "USAGE DATA", on by default. It turns analytics off everywhere, and the choice survives restarts.
- c. Where no consent message is required, analytics runs without asking. A US opt-out turns ad personalisation off; analytics stays on.
- d. Firebase's ad signals follow the player's consent answer.
- e. Analytics reads the advertising ID (F3: yes). This also changes the Data safety answers.
- f. Store builds: analytics is on; crash reporting and Remote Config are off (F5: no crash reporting of our own through Firebase).
- g. Every fresh install touches the Firebase library once before consent. Collection is off at that point, so nothing should be sent. Test note only; the policy says nothing about it.

**To do, device test (g):** on a phone, fresh install, record network traffic from the first start until the consent message is answered, and confirm nothing is sent to Firebase or Google Analytics. Repeat with the answer "no" (nothing may be sent afterwards either) and with the Usage data switch off, including after a restart.

What changed in the policy:

- Section 2: analytics "reads" the advertising ID (was "may receive"). "Google's Firebase services may also collect crash logs and performance data." is replaced by "The game does not use Firebase for crash reports." Diagnostics from the advertising and purchase services stay.
- Section 4d: new paragraph for places without the consent message: analytics is on from the start, opting out of personalised ads does not turn it off, the Usage data switch does.
- Section 8: names the "Usage data" switch, on by default, works in every country, choice kept after a restart; analytics still waits for the consent answer where that is required; opting out of personalised ads does not turn analytics off.
- Personalisation sentences (sections 3, 4, 4d, 5, 6) are unchanged: "where you have allowed" fits finding d where the consent message is shown.
- **DECIDED by the owner later on 2026-12-25, see A1 and A2 in "Update 2026-12-25 (ads consent everywhere)" below.** The question was: a US opt-out suggests ads can be personalised by default where no consent message is shown. "Where you have allowed personalised ads" reads like a yes was given. (a) Personalisation default: **DECIDED, A1.** Players everywhere are asked, so "where you have allowed" stays. (b) Where US players find the opt-out: **DECIDED, A2.** They use the "Privacy options" button in Settings.

### Update 2026-12-25 (ads consent everywhere)

**History: the "not built" status and some sentences quoted here are replaced by "Update 2026-12-26 (ads consent, game findings)" below.**

Newer than the updates above. The owner's words: "Ads outside consent regions needs to be asked still. US opt-out US players should be asked still and have the option in the privacy option too."

This is about ads only. The analytics behaviour (F7, F8) is unchanged. **Status of A1 and A2: decided by the owner, not built, confirm in the build and on a phone before go-live.** As relayed in the task for this pass (game repo not read here), today's code shows the consent message and "Privacy options" only where the message is required, and has a US opt-out. Each sentence below has its own CHECK A1 or A2 comment directly before it in the page source.

- **A1.** Players everywhere are asked about personalised ads before they are shown.
  - Section 4: "In all other places, including the United States, the game also asks you about personalised ads before it shows them."
  - Section 4d: "In other places, analytics is on from the start, and the game does not ask about analytics first." (was "does not ask first", which would now read as if the game asks nothing) and "Saying no to personalised ads there turns ad personalisation off, but it does not turn analytics off."
  - Section 6: "Wherever you play, including California, the game asks you about personalised ads before it shows them."
  - Section 8: "In other places, saying no to personalised ads does not turn analytics off, so use the switch for that."
- **A2.** "Privacy options" in Settings is available to players outside the required regions too, including the US.
  - Section 4: "You can change your choice later in the game's Settings with the "Privacy options" button." and "The button is there for every player who was asked, including players in the United States."
  - Section 6: "You can say no then, or change your choice later with the "Privacy options" button in the game's Settings, as described in section 4."
  - Section 8: "Change your choice about personalised ads with the "Privacy options" button in the game's Settings, or reset or delete your advertising ID on your device."
- Unchanged, because they already fit: "where you have allowed personalised ads" (sections 3, 4, 4d, 6) and "where you allow that" (section 5 table).
- CHECK 3 and CHECK 4 now depend on this build work. The AdMob consent message setup must cover the regions where players are asked. How the game asks outside the required regions, and the wording of the question, are not decided here; the policy only says "the game asks you".

### Update 2026-12-26 (ads consent, game findings)

Newer than the updates above. Source: the game session's report, relayed 2026-12-26 by another session (not typed by the owner; it implements the owner's decisions A1 and A2 of 2026-12-25). Finished code at da7969c, being joined to the game's integration branch. The game repo was not read in this pass. **NOT yet run in an APK or on a phone.**

- a. In Europe (where Google's consent message is required), Google's message decides. Ads are not personalised until the player has answered.
- b. Everywhere else the game asks its own question (titled "PERSONAL ADS?") before play. Ads are not personalised until the player says yes.
- c. If Google's consent check takes over 4 seconds, level 1 can start before the question is shown. Ads are still not personalised until a yes.
- d. "Privacy options" shows for every player.
- e. A US opt-out keeps ads non-personalised even after a yes.
- f. Analytics collection is unchanged: EEA, UK and Switzerland wait for the answer and stay off on a no; elsewhere on from the start; "Usage data" switch.

**Status of A1 and A2: BUILT in code (da7969c), not confirmed in an APK or on a phone.** Confirm before go-live. The comments in the page source say the same.

What changed in the policy (A1 is asking and personalisation, A2 is the button and the US opt-out):

- Section 4, A1: "Before any ad is requested, the game uses Google's consent tool" is now "When the game starts, it uses Google's consent tool (the User Messaging Platform) to check whether Google's consent message is required where you are." The findings do not say that no ad at all is requested before the check ends, so the policy no longer says it.
- Section 4, A1: "Where it is required, for example in the European Economic Area, the UK and Switzerland, Google's consent message asks you, and your answer decides whether ads are personalised. Until you have answered it, ads are not personalised."
- Section 4, A1: "In all other places, including the United States, the game asks its own question about personalised ads, normally before you play. If the check takes more than a few seconds, the first level can start before you see the question. In these places, ads are not personalised until you say yes."
- Section 4, A2: "The button is there for every player, wherever you play. If you have opted out in the United States, ads stay non-personalised even if you say yes to the question."
- Section 4d, A1: "Saying no to personalised ads there means ads are not personalised, but it does not turn analytics off." (was "turns ad personalisation off", which read as if it is on before the answer)
- Section 5 table, A1: Google's row is now "Ads, and Google's consent message where it is required".
- Section 6, A1: "Wherever you play, including California, you are asked about personalised ads, and ads are not personalised until you allow it." A2, new last sentence: "If you have opted out in the United States, ads stay non-personalised even if you say yes."
- Section 3, section 8 and all analytics wording: unchanged, they already fit.

**To do, device tests:**

- c: make Google's consent check slow (over 4 seconds) on a fresh install, start level 1 before the question shows, and confirm no personalised ad can show before a yes. Try it inside and outside the required regions.
- d: "Privacy options" is visible and works for every player, inside and outside the required regions, including the US.
- e: with a US opt-out set, say yes to the game's question and confirm ads stay non-personalised.

Not covered by the findings: how a player makes the US opt-out, and what happens if the consent check fails completely (for example offline). The policy says nothing about either.

### CHECK list (the single current list, updated 2026-12-26)

**The first 14 items**

1. **STILL OPEN.** "Effective date: December 24, 2026". What day does the page go live? Set the date to that day.
2. **RESOLVED** by the owner (banners only on menus, the pause screen, and the win and lose pages). The policy names all of them.
3. **ANSWERED in code (da7969c, 2026-12-26), needs the device check.** Section 4: where Google's consent message is required, for example in the EEA, the UK and Switzerland, it decides; everywhere else the game asks its own question (A1). On a phone, confirm which of the two shows inside and outside the required regions, and the 4 second case. The message must also be set up in AdMob for the required regions.
4. **ANSWERED in code (da7969c, 2026-12-26), needs the device check.** Section 4: the "Privacy options" button in Settings "is there for every player, wherever you play" (A2). Confirm that it appears and works on a real device, inside and outside the required regions, including the US.
5. **RESOLVED** by the owner (Support the Devs removes banner ads and gives 1,500 coins, plus 15 coins every 3rd win). The policy only says it removes the banner ads and gives coins.
6. **STILL OPEN.** The game page names Support the Devs and says "Coin packs are also on sale." The code also has a `starter_pack` product. Does the Starter Pack ship? If yes, add it to the game page. (Policy section 4c names no products.)
7. **STILL OPEN.** Section 4c: "After you reinstall, use "Restore Purchases" in the game's Settings." Does it restore Support the Devs, and should the policy say that used coin packs are not restored?
8. **STILL OPEN.** Section 2: "The game does not use Android's app backup for this file, so uninstalling the game deletes it." Is `android:allowBackup="false"` in the release build?
9. **CHANGED.** The old sentence "We do not run analytics or crash reporting services of our own" was wrong once Firebase was on (tester build 31) and is removed. Replaced by F1 to F11 below.
10. **STILL OPEN.** Section 2: do the lists of data collected by AdMob and Unity IAP match the SDK versions in the release build? They follow the vendors' pages read on 2026-12-19 (the AdMob page covers SDK 25.6.0; the game had 25.5.0, data-safety CHECK-0).
11. **Wording confirmed** by the owner 2026-12-25. Section 8: "we reply within 30 days". Still to do: the Play Data safety form answer on deletion must say the same (data-safety CHECK-1). See also F10.
12. **RESOLVED** (owner confirmed 2026-12-25, keep as is). The operator's full name is in the intro and the contact block of both privacy pages.
13. **CHANGED**, still to confirm. The game page now says "All 75 levels can be played and cleared without paying." Is that true for all 75?
14. Studio privacy page: "If you email us ... we delete it when you ask." **RESOLVED** (owner confirmed 2026-12-25, keep as is). The GitHub sentence beside it ("GitHub logs your IP address for security purposes") was read in GitHub's docs on 2026-12-23.

**Firebase items (new)**

- **F1.** **RESOLVED** (owner confirmed 2026-12-25: analytics is on in the public release build). Sections 1 and 4d: "The game does use an analytics service from Google, which is described in sections 2 and 4d." and "The game uses Google Analytics for Firebase, a service from Google, to help us see how the game is played."
- **F2.** Section 2: "Events may also include what happens in the game, such as which levels are played, coins and optional ads watched.", "The analytics service may also record that a purchase was made." and "The analytics events listed above may still mention some of the same things, such as a level you finished." Which events does the game send: only Firebase's automatic ones, or also custom ones (levels, coins, ads, purchases)?
- **F3.** **ANSWERED: yes**, per the game code (ba3db47, 2026-12-25). Confirm in the release build; the comment stays until then. Section 2: "The analytics service reads the advertising ID too."
- **F4.** Section 2: "Google may use your IP address to give us an approximate location in analytics reports." Is location data collection in Google Analytics left on?
- **F5.** **ANSWERED: no**, per the game code (ba3db47, 2026-12-25): crash reporting and Remote Config are off in store builds. Confirm in the release build; the comment stays until then. Section 2: "The game does not use Firebase for crash reports." If crash reporting is ever turned on, name it in sections 2, 4d, 5 and 7 (with its own retention).
- **F6.** **RESOLVED** (owner confirmed 2026-12-25: analytics data can be used to personalise ads). Sections 4 and 4d: "Where you have allowed personalised ads, Google may also use information from analytics to personalise the ads you see." Section 3: "Google may also use information from analytics to personalise ads, where you have allowed personalised ads." Section 5 table: "Analytics: how the game is used. Google may also use it to personalise ads, where you allow that". Section 6: "The shared data includes information from analytics, which Google may use to personalise ads where you have allowed personalised ads." Which Google products are linked is not known, so the policy names none.
- **F7.** **DECIDED by the owner and BUILT in code (ba3db47, 2026-12-25), not confirmed in an APK or on a phone.** The comments stay until it is confirmed; confirm before go-live. Section 4d: "In the European Economic Area, the UK and Switzerland, analytics waits until you have answered the consent message described in section 4." Then: "If you answer no, analytics stays off." Next paragraph: "In other places, analytics is on from the start, and the game does not ask about analytics first. Saying no to personalised ads there means ads are not personalised, but it does not turn analytics off." Section 8: "Where the consent message is required, analytics still waits for your answer, even with the switch on. In other places, saying no to personalised ads does not turn analytics off, so use the switch for that." (The ads part of these sentences is A1, built in code at da7969c, not confirmed on a phone.) The old sentence "The consent message in section 4 is about ads" is removed. Have someone qualified check the consent design; describing it in the policy does not make it allowed.
- **F8.** **DECIDED by the owner and BUILT in code (ba3db47, 2026-12-25), not confirmed in an APK or on a phone.** The comments stay until it is confirmed; confirm before go-live. Section 4d: "To turn analytics off, use the "Usage data" switch in the game's Settings." Section 8: "You can turn analytics off with the "Usage data" switch in the game's Settings. The switch is on by default. It works in every country, and your choice is kept when you restart the game." After the two F7 sentences comes "To limit analytics instead, you can delete your advertising ID on your device. This does not turn analytics off. Uninstalling the game stops analytics too. If you install the game again, it gets a new app-instance ID."
- **F9.** **Retention RESOLVED** (owner confirmed 2026-12-25: 14 months). Section 7: "Analytics data linked to an app-instance ID or advertising ID is kept by Google for 14 months." **BigQuery export STILL OPEN:** is it off? The policy says nothing about it; if it is on, exported data can be kept longer and section 7 must say so.
- **F10.** Sections 4d and 8: "We do not use them to find out who you are." and "Analytics data does not carry your name or email, so we may not be able to tell which records are yours." Does the game set a user ID or any other personal label in analytics, and can you delete one player's analytics data on request?
- **F11.** Section 12: "Big changes will also be noted in the game." Old sentence, but adding analytics is a big change: will the game show a note about it?

**Google Play Data safety form:** Firebase ships in the release (F1), so the Data safety form and the separate Advertising ID declaration in Play Console must be updated to match the policy before release. **Analytics reads the advertising ID (F3), so both the Data safety form (Device or other IDs) and the Advertising ID declaration must show analytics as well as advertising purposes.** Answers written for ads only are no longer right. Expect to review at least these data types: App interactions, Device or other IDs, and Approximate location; Purchase history if purchase events are logged (F2); Crash logs and Diagnostics for the advertising and purchase services (Firebase crash reporting is off, F5). The purposes are Analytics and, because of F6, Advertising or marketing; also check whether Personalization applies. Also check the answers on sharing, on optional collection (F8: the switch is built in code, confirm it on a phone first) and on deletion (F10).

## 5. Owner decisions and things to supply

- **Discord and Google Play addresses:** paste them into `assets/links.js` (two lines). Until then the site says "Coming soon" and links nowhere.
- **Canonical host:** every canonical, OG URL, `robots.txt` and `sitemap.xml` use `https://tinycrowngames.github.io` (the host already chosen). If a custom domain comes later, replace that host in all `.html` files, `robots.txt` and `sitemap.xml`, and change the Play Console links.
- **Icon:** the game page uses store icon option A (the one wired into Unity). Swap `games/ball-drop/img/icon-256.webp` if another is chosen.
- **Screenshots:** the old-look screenshots were removed. When the store screenshots are taken (`docs/store/listing.md` section 4), a row of 3 or 4 of them under the feature graphic on the Pocket Flippers page would help (720 px wide WebP, `width`/`height` set, `loading="lazy"` after the first).
- **Studio name:** "Tiny Crown Games" in page titles, descriptions and search data (owner, 2026-12-27), because other games are called Tiny Crown. The logo, the big name and the running text stay "Tiny Crown".
- **Merging:** this branch is not merged; nothing is deployed. Merging into `main` publishes it.

## 6. app-ads.txt (to do once the AdMob account exists)

- **Where:** a plain text file named `app-ads.txt` at the root of the developer website given in the Google Play listing: `https://tinycrowngames.github.io/app-ads.txt` (or the custom domain later). The website must be entered in the store listing's contact details, or AdMob cannot link the app to the file.
- **What:** one line per ad network that sells your inventory. For AdMob alone it is exactly the line AdMob shows under Apps, View all apps, app-ads.txt, in the IAB format `google.com, pub-<your 16-digit publisher id>, DIRECT, f08c47fec0942fa0` (the last field is Google's certification authority id; copy the whole line from AdMob rather than typing it). If a mediation network is added later, add its lines too.
- **How Google checks it:** AdMob's crawler requests `https://<host>/app-ads.txt` (and `http://`) for the host of the developer website in the store listing, up to one subdomain level. It can take up to 24 hours to crawl and verify, and up to 24 hours to notice a changed store URL; AdMob shows the status under Apps, app-ads.txt, with a "Check for updates" button. Source: AdMob Help, "Set up an app-ads.txt file for your app" (support.google.com/admob/answer/9363762, read 2026-12-23).
- Do not publish the file with a sample or made-up id.

## 7. Tools used (kept outside the repo)

`shoot.mjs` (shots, overflow, tap targets, image attributes, console and network log), `probe.mjs` (keyboard focus), `linkcheck.py` (links), in the session scratchpad. Share images were laid out in HTML with the site font and the store feature graphic and rendered with headless Edge, then saved as JPEG with ImageMagick.

Note: GitHub Pages serves every file in the repo, including `README.md`, `LOG.md` and this file (`.nojekyll` turns off Jekyll's exclusions). Once merged, these notes are readable at `/NOTES.md`. Nothing private is in them, but move them elsewhere if that is not wanted.
