# Tiny Crown website

Static one-page site: home page, studio privacy policy, a per-game privacy policy for Ball Drop, and an app-ads.txt placeholder. No build step, no trackers, nothing loaded from other sites.

Version 3 (branch feature/site-redesign, Dec 2026): "Catalogue" look, see LOG.md. Placeholders for the Discord and Google Play links are at the top of the script in `index.html`. Screenshots live in `assets/shots/`. Font Archivo is stored in `assets/fonts` under the SIL Open Font License (license files sit next to them). Same file names and links as version 1, so the Play Console privacy link keeps working.

## Files
- `index.html` home page
- `privacy.html` privacy policy for all games
- `games/ball-drop/privacy.html` Ball Drop privacy policy (use this link in Play Console and inside the game)
- `app-ads.txt` placeholder; fill in once AdMob or LevelPlay is set up
- `assets/style.css` styles
- `assets/fonts/` Archivo font files with their licence

## Updating the live site with version 2
Copy everything in this folder over your local repo (C:\Users\Chuck\Desktop\WorkFiles\Website\TinyCrownGames.github.io), keeping its `.git` folder, then commit and push. GitHub Pages updates in a minute or two.
- `.nojekyll` tells GitHub Pages to serve files as they are

## Before publishing: fill in 3 placeholders
- `{{CONTACT_EMAIL}}` the public contact Gmail (same one as on the Play store listing)
- `{{LEGAL_NAME}}` your legal name, as shown on your Play developer account
- `{{EFFECTIVE_DATE}}` the day you publish, e.g. December 19, 2026

From Git Bash in this folder (edit the three values first):

    sed -i 's/{{CONTACT_EMAIL}}/tinycrowngames@gmail.com/g; s/{{LEGAL_NAME}}/Your Legal Name/g; s/{{EFFECTIVE_DATE}}/December 19, 2026/g' index.html privacy.html games/ball-drop/privacy.html

Also check the third-party table in both privacy pages and delete rows for SDKs the game does not use.

## Host free on GitHub Pages
1. On GitHub, create a new public repository named `TinyCrownGames.github.io` (exactly that name).
2. Upload everything in this folder to it (drag the files into "Add file > Upload files", or push with git). `index.html` must sit at the top level.
3. Go to the repo's Settings > Pages. Under "Build and deployment", pick "Deploy from a branch", branch `main`, folder `/ (root)`, and Save.
4. After a minute or two the site is live at https://tinycrowngames.github.io and the privacy policy at https://tinycrowngames.github.io/games/ball-drop/privacy.html
5. In Play Console, use https://tinycrowngames.github.io as the website and the Ball Drop privacy link above as the privacy policy. Ad networks will find https://tinycrowngames.github.io/app-ads.txt there.

That's all you need to launch. No domain required.

## Later: add your own domain (optional)
No site files change. GitHub adds one small `CNAME` file, then you update the website link in Play Console.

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
