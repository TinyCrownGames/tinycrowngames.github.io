# Tiny Crown website

Static studio site on GitHub Pages: a home page, one page per game, Help and playtest sign-up pages, privacy pages and a 404 page. No build step, no cookies, no trackers, nothing loaded from other sites.

Current state, decisions and the release CHECK list: `NOTES.md`. Done log: `LOG.md`. What is left: `TODO.md`.

## Files
- `index.html` home page: the studio opening, the game cards, playtest invitation, contact. It is a complete page without JavaScript
- `assets/home.css` and `assets/home.js` styles and behaviour of the home page only. What the cards say about the game is in `GAME` at the top of `home.js`
- `assets/light.js` the WebGL card lighting. `home.js` loads it only on devices that prove fast enough (`data-tier` on `<html>`: 0 pictures of the light drawn ahead, 1 middle, 2 full); without WebGL the cards stay flat
- `contact.html` and `assets/contact.js` the contact page, and the sending of all three forms (contact, problem report, playtest sign-up) through Formspree. No email address is stored in the site
- `help.html` and `playtest.html` the only source of the help answers, the report form and the playtest sign-up. They work on their own, and `assets/panel.js` shows their `data-panel` element as a panel over any other page
- `assets/panel.js` and `assets/panel.css` the panel and the look of its content. A link opens it when it is marked `data-panel-open` and its `href` is the real page. The page needs `panel.css` and then `links.js`, `contact.js`, `panel.js`, and `connect-src 'self'` in its policy. `panel.js` also makes Back close the panel and the home page's game view
- Every page starts with a Content-Security-Policy: a new outside address or inline script must be added there or the browser blocks it
- `assets/style.css` styles of every other page
- `discord/index.html` forwards to the Discord invite, which stands only there. The game's Discord button opens this page too, so its address must stay
- `assets/links.js` the Discord, Google Play and contact form addresses for the whole site (empty = "Coming soon")
- `assets/fonts/` Archivo with its SIL Open Font License
- `games/ball-drop/index.html` the game page; its art is in `games/ball-drop/img/`
- `games/ball-drop/privacy.html` the game's privacy policy. **Keep this address**: Play Console and the game link to it.
- `privacy.html` studio privacy page: what the website does, and a link to each game's policy
- `404.html` served by GitHub Pages for any missing address (paths start with `/`)
- `assets/brand/` `share-studio.jpg` (share image of the home and studio privacy pages), `share.html` (renders both share images) and `crown.svg` (the earlier crown drawing, not used by any page)
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` icons
- `robots.txt`, `sitemap.xml`
- `.nojekyll` tells GitHub Pages to serve files as they are
- `app-ads.txt` is not there on purpose until the AdMob publisher id exists (see `NOTES.md` section 6)

Colours: near-black `#0D0D0C`, orange `#FFB21A`, off-white `#F3EAD6`. The crown is `<symbol id="crown">` in `index.html`; other pages carry a copy of the same paths.

## Renaming the game
The folder `games/ball-drop/` keeps its name, because Google Play links to it. Change the visible name in:

1. `assets/home.js`: `name` in `GAME`.
2. `index.html`: the descriptions in `<head>` and the plain game card.
3. `help.html`: the description in `<head>`, the answers and the "Where" choice in the report form. `playtest.html`: the hidden `game` field of the sign-up form.
4. `games/ball-drop/index.html`: title, meta tags, image `alt` and `aria-label` texts, headings, body text, and footer. Keep the `[Playtest sign-up]` tag in `assets/contact.js`: the owner's Gmail filter uses it.
5. `games/ball-drop/privacy.html`: title, meta tags and the policy text.
6. `privacy.html`, `404.html` and every footer: the links to the game.
7. `assets/brand/share.html`: `GAME`, then render the game share image again (below).

Then search for what is left: `git grep -nE "Pocket Flippers" -- "*.html" "*.js"`. The `ballDropPlay` key in `links.js` is internal and can stay.

## Changing the game art
All of it is in `games/ball-drop/img/`. Overwrite files under the same names and sizes.

| File | Used by |
|---|---|
| `art.webp` (720 x 1280) | a drawing, not a screenshot: home card, jewels, full game view (`GAME.shots`) and the plain game card in `index.html`. Real screenshots return once the store art is chosen |
| `feature-plain-640.webp`, `feature-plain-1024.webp` | game page, the wide picture. Temporary: the drum cut from the old feature art, without lettering. When new art exists, add it and point the game page at it |
| `feature-640.webp`, `feature-1024.webp` | not used: they have the old name in large letters |
| `icon-256.webp` | game page, next to the title |
| `share.jpg` (1200 x 630) | share image of the game page and its privacy page; type only, rendered from `share.html` |

After changing screenshots, update their `alt` texts in `home.js`, `index.html` and the game page, and `world`, `crop` and `jewels` in `GAME`. `assets/style.css` sets the colour behind the wide picture (`.hero-art`).

## Share images and icons
The words are at the top of the script in `assets/brand/share.html` (`STUDIO`, `GAME`, `GAME_TAGLINE`). Serve the repo root (`python -m http.server 8000`), then render with Playwright and Chrome:

```
npx playwright screenshot --channel=chrome --viewport-size=1200,630 --wait-for-selector="html[data-ready]" "http://localhost:8000/assets/brand/share.html?card=studio" assets/brand/share-studio.jpg
npx playwright screenshot --channel=chrome --viewport-size=1200,630 --wait-for-selector="html[data-ready]" "http://localhost:8000/assets/brand/share.html?card=game" games/ball-drop/img/share.jpg
```

If the words change, update `og:image:alt` and `twitter:image:alt` in the pages that use the image.

`favicon.svg` is the source icon: a black crown on a rounded orange square. `favicon.ico` holds 16, 32 and 48 px versions of it (the 16 px one with a slightly larger crown and dots). `apple-touch-icon.png` is 180 x 180 with square corners and no transparency.

## Adding a game
Copy `games/ball-drop/` to `games/<name>/` and change its text, art and privacy policy. The home page is built for one game (`GAME` in `home.js`, the plain card in `index.html`, the two "Coming soon" cards), so showing a second one there needs code changes. Add the new policy to the list in `privacy.html`, and the new URLs to `sitemap.xml` and the list in `404.html`.

## Publishing
`main` is the live site. GitHub Pages deploys `main`, folder `/ (root)`. Merging a branch into `main` publishes it within a minute or two.

## Later: add your own domain (optional)
No site files need to change for GitHub, which adds a small `CNAME` file, but the canonical and share URLs in every `.html` file, `robots.txt` and `sitemap.xml` name `https://tinycrowngames.github.io` and should be changed to the new host.

1. Verify the domain first: GitHub > your profile Settings > Pages > "Add a domain", and add the TXT record it shows at your registrar. This stops anyone else from claiming it.
2. In the repo's Settings > Pages > Custom domain, type the domain (e.g. tinycrown.gg) and Save. This adds a `CNAME` file to the repo.
3. At your registrar's DNS page, delete any default parking records, then add:
   - A records for the bare domain (host `@`): 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - AAAA records (optional, host `@`): 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153
   - CNAME record for `www` pointing to `tinycrowngames.github.io`
   - No wildcard (`*`) records.
4. Wait for DNS (minutes to a few hours), then tick "Enforce HTTPS" in Settings > Pages. It can take up to 24 hours to appear.
5. In Play Console, change the website to https://YOURDOMAIN and the privacy policy to https://YOURDOMAIN/games/ball-drop/privacy.html.

Source for the DNS values: GitHub Docs, "Managing a custom domain for your GitHub Pages site".
