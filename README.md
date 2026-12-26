# Tiny Crown website

Static studio site on GitHub Pages: a home page, one page per game, privacy pages and a 404 page. No build step, no cookies, no trackers, nothing loaded from other sites.

Current state, decisions and the release CHECK list: `NOTES.md`. Done log: `LOG.md`. What is left: `TODO.md`.

## Files
- `index.html` home: the studio in one line, the games, follow and contact
- `games/ball-drop/index.html` the Ball Drop page; its art is in `games/ball-drop/img/`. The page shows four screenshots (`shot-1.webp` to `shot-4.webp`, 720 x 1280) under the feature graphic; replace the files to change them
- `games/ball-drop/privacy.html` Ball Drop privacy policy. **Keep this address**: Play Console and the game link to it.
- `privacy.html` studio privacy page: what the website does, and a link to each game's policy
- `404.html` served by GitHub Pages for any missing address (paths start with `/`)
- `assets/style.css` styles; `assets/fonts/` Archivo with its SIL Open Font License
- `assets/links.js` the Discord and Google Play addresses for the whole site (empty = "Coming soon")
- `assets/brand/` crown mark and the studio share image
- `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `robots.txt`, `sitemap.xml`
- `.nojekyll` tells GitHub Pages to serve files as they are
- `app-ads.txt` is not there on purpose until the AdMob publisher id exists (see `NOTES.md` section 6)

## Adding a game
Copy `games/ball-drop/` to `games/<name>/` and change its text, art and privacy policy. Copy the `<article class="entry">` block in `index.html`. Add the new policy to the list in `privacy.html`, and the new URLs to `sitemap.xml` and the list in `404.html`.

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
