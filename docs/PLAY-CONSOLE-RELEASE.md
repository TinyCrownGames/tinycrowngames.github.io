# Pocket Flippers on Google Play: what to do, in order

Written 2026-12-29, about 06:30, for the owner. Nothing in Play Console was changed by anyone but you. Every declaration, upload and "send for review" is your own step.

Marks: **NOT CHECKED** means nobody confirmed it on the real screen or in Google's text; answer by meaning if the wording differs. Menu names in Play Console change now and then.

Long texts (full description, content rating reasons, product texts) are in the game repo, branch `release/play-internal-63`: `docs/store/console-paste-sheet.md` and `docs/store/listing.md`. This page gives the order and the answers that changed since those were written.

## State on 2026-12-31 (read this first; the sections below were written for build 37 and are partly history)

As reported by the game session and seen in the owner's screenshots; this session changed nothing in Play Console.

- The closed test (track "Closed testing - Alpha") is PUBLISHED since about 03:20 on 2026-12-31, with testers managed by the Google Group `pocket-flippers-testers`. Build in the closed test: 0.1.1 (41); 0.1.2 (42) was in Google's review. The game is not public: no store page yet.
- Join link for testers: `https://play.google.com/apps/testing/com.tinycrown.pocketflippers` (copied from Play Console by the owner). It works only for members of the group, signed in with the same Google account.
- Testers are sent to the website's join page, `https://tinycrowngames.github.io/games/ball-drop/join.html`, and to the same steps in Discord (#join-the-test). The owner approves each request in the Google Group. The invite email in section 8 is no longer needed.
- The 14 days for production access count from when 12 testers are opted in to the closed test. Nobody had confirmed the join path as a new group member when this was written.
- Play Games sign-in and cloud save are in the builds but were not confirmed on a phone; the coin shop was not serving products; all ads in test builds are Google's test ads.
- AdMob: `https://tinycrowngames.github.io/app-ads.txt` is live since 2026-12-31 02:15. AdMob reads it 24 hours or more later (up to 7 days); the owner checks the status in AdMob.
- Data safety, Sign in details and the other declarations were finished by the owner with the game session for the sign-in build; the answers in section 5 are for build 37 and are superseded where they differ.

## Progress (owner, 2026-12-30 evening)

App entry confirmed: **Pocket Flippers**. Set-up tasks: 5 of 12 done.

| Task | State |
|---|---|
| Privacy policy | Done |
| Sign in details | Done: **No**. "Yes" opens a form with a mandatory tick ("details provide full access to all features and content, including premium or paid content"), which is untrue for this build. "No" lists "no account sign in required in any country / region", which is true. Risk: a reviewer may see the paid items as restricted; the fix would be a reviewer unlock in the game. |
| Ads | Done: Yes |
| Content rating | Done. All No, except purchases of digital goods: Yes (no random items, no trading). Ratings: Everyone / 3 / 3+ / USK 0 / G, and one "14" (believed to be Brazil, not confirmed). |
| Target audience | Done: 13-15, 16-17, 18 and over. The other steps were skipped by the form. |
| Data safety | Left open on purpose until the sign-in build is final. Step 5 below describes build 37 (no sign-in). |
| Government, Financial features, Health, Trader status, category and contact, store listing | Open |

Changed plan (owner, 2026-12-30): the build for testers must have Google Play Games sign-in with cloud save. The game session ("ball drop master") is joining its existing branch; it needs the **Play Games Services project ID** from Play Console before it can build. Build 37 stays an optional first check on the owner's phone. Before the sign-in build goes to testers: privacy page text for sign-in and cloud save (drafted, needs the owner's yes), Data safety rows, and the account creation answer.

## Short version

1. Open the right app entry: **Pocket Flippers**, not "Ball Drop" (step 1).
2. Back up the upload key, then upload `C:\Dev\play-out\PocketFlippers_37.aab` to **Internal testing** and install it on your phone (steps 2 and 3).
3. Fill in the app set-up tasks: privacy policy, ads, app access, content rating, target audience, Data safety, advertising ID, store listing (steps 4 to 6).
4. Create the closed test with the testers group, add build 37, send it for review (step 7).
5. When Google approves: copy the join link and send it to the website session. It finishes the invite email and the Discord post for your yes (step 8).
6. 12 testers must stay opted in for 14 days in a row. Then apply for production (step 9).

## Where things stand

| Thing | State |
|---|---|
| Game privacy page | Live since 2026-12-29 04:05: `https://tinycrowngames.github.io/games/ball-drop/privacy.html` |
| Build | AAB 37, package `com.tinycrown.pocketflippers`, version 0.1.0, built 03:57. Not uploaded. Not run on a phone. The game session's full tests were still running at 04:10: ask it for the result before step 3. |
| Privacy policy address in Play Console | Set by you at about 03:40, but your screenshots showed the **Ball Drop** entry. Set it again in the Pocket Flippers entry (step 4). |
| Testers group | `https://groups.google.com/g/pocket-flippers-testers` exists. Address should be `pocket-flippers-testers@googlegroups.com`: confirm on the group's About page. |
| Firebase and Analytics settings | Read on 2026-12-29, nothing changed. Data Processing Terms: you said done, not rechecked. |
| Discord | Server renamed, /jointest reply set, member bug reports private. The join post waits for the join link. |
| Ads in build 37 | Google's TEST ad units. Fine for testers. A public release needs a later build with real ad units. |

## 1. Pick the app entry

The package name and the upload key become permanent with the first upload, so this comes first.

1. Play Console, **Home**. Look at the list of apps.
2. The game session's notes say there is a draft named **Pocket Flippers**, separate from the old **Ball Drop** draft. **NOT CHECKED** by the website session.
3. If "Pocket Flippers" is there: open it, go to **Test and release > Testing > Internal testing** and confirm it lists no release. Use this entry for everything below.
4. If only "Ball Drop" is there and it never had an upload: use it. It takes the package name from the first upload. Rename it in step 6.
5. If the only entry already had an upload with the old package name: create a new app (name Pocket Flippers, English (United States), Game, Free). Creating it accepts Google's developer policies and the Play App Signing terms: your decision.

Leave the unused "Ball Drop" draft alone. A draft that never had an upload can be deleted later, there is no hurry.

## 2. Back up the upload key

Before the first upload, copy the upload keystore file and its passwords to a safe place outside the laptop. The game session knows where the file is. If the key is lost after the first upload, only Google support can reset it.

## 3. Upload to Internal testing (tonight's goal)

Internal testing needs no review and none of the forms below.

1. **Test and release > Testing > Internal testing > Create new release**.
2. If it offers **Play App Signing**: accept (Google keeps the app signing key, you keep the upload key). Your decision, and the normal choice.
3. Upload:

```text
C:\Dev\play-out\PocketFlippers_37.aab
```

4. Release name: leave what it suggests, `37 (0.1.0)`.
5. Release notes (or take "What's new" from `docs/store/listing.md` in the game repo):

```text
<en-US>
First Google Play test build of Pocket Flippers. New icon and logo. Send feedback from Settings.
</en-US>
```

6. **Next**, read the warnings, then **Save and publish** (it may say **Start rollout to Internal testing**).
7. **Testers** tab: create an email list with the Google accounts of the phones you test on (yours first). Internal testing takes email lists, not Google Groups. **NOT CHECKED**.
8. **Copy link**, open it on the phone with that Google account, accept, install from Google Play.
9. On the phone, check: the game starts, the new icon, the consent question at first start, "Privacy options" and "Usage data" in Settings, SEND FEEDBACK in Settings (send one real report and look for it in Discord), the version line at the bottom of Settings: `v0.1.0 (37)`.

If the game session reports a rebuild, the new file has version code 38 or higher. Never upload 37 twice.

## 4. App set-up tasks: the short answers

On the app's **Dashboard**, open **View tasks** under the set-up section. The same pages are under **Monitor and improve > Policy and programs > App content** once that menu is unlocked.

| Task | Answer | Why |
|---|---|---|
| Privacy policy | `https://tinycrowngames.github.io/games/ball-drop/privacy.html` | The live page. |
| Sign in details (was App access) | **No** (see Progress above) | No sign-in in build 37. |
| Ads | Yes, my app contains ads | Banner and rewarded ads. |
| Content rating | Category Game. No to violence, blood, fear, sexual content, bad language, drugs, gambling, loot boxes, user interaction, sharing location. Yes to buying digital goods. | Full table: paste sheet section 6. Two are your call: cartoon violence (proposal No) and simulated gambling (proposal No). The email it asks for is the studio support address. |
| Target audience | 13-15, 16-17, 18 and over only | Matches "13 and over" on the privacy page. |
| Appeals to children? | Your call. Proposal in the paste sheet: No. | If Yes, Google adds a "not designed for children" label. The game links to Discord (13+). |
| News app | No | |
| Government, financial, health | No, none, none | |
| Advertising ID | Yes. Purposes: Advertising or marketing; Analytics; Fraud prevention, security, and compliance | Ads and Analytics read it. |
| Data safety | Step 5 | |

Also in the list: **store settings**: Game, category Arcade, tags Pinball, Arcade, Offline, the studio support email (this email is public on the store), website `https://tinycrowngames.github.io/`.

## 5. Data safety: final answers for build 37

Needed before the closed test, not for internal testing. Based on the finished file's report, the live privacy page and Google's and the vendors' pages read on 2026-12-29. Not legal advice.

### Opening questions

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | Yes |
| Is all of the user data encrypted in transit? | Yes |
| Account creation | My app does not allow users to create an account |
| Do you provide a way for users to request that their data is deleted? | **No** (your call, see below) |
| Independent security review | No |

Deletion: the page promises deletion only for a bug report someone asks about, and analytics data cannot be found per person. "No" is the honest answer for the app as a whole.

### Data types: tick these nine and nothing else

Purposes: ADS = Advertising or marketing. AN = Analytics. FRAUD = Fraud prevention, security, and compliance. FUNC = App functionality.

| Type (category) | Collected | Shared | Processed ephemerally | Required or optional | Collected for | Shared for |
|---|---|---|---|---|---|---|
| Approximate location (Location) | Yes | Yes | No | Required | ADS, AN, FRAUD, FUNC | ADS, AN, FRAUD |
| User IDs (Personal info) | Yes | No | No | Required | FUNC, AN | |
| Purchase history (Financial info) | Yes | No | No | Required | FUNC, AN | |
| App interactions (App activity) | Yes | Yes | No | Required | ADS, AN, FRAUD | ADS, AN, FRAUD |
| **Other user-generated content (App activity)** | Yes | No | No | **Optional** | FUNC | |
| Crash logs (App info and performance) | Yes | Yes | No | Required | ADS, AN, FRAUD, FUNC | ADS, AN, FRAUD |
| Diagnostics (App info and performance) | Yes | Yes | No | Required | ADS, AN, FRAUD, FUNC | ADS, AN, FRAUD |
| Other app performance data (App info and performance) | Yes | No | No | Required | FUNC, AN | |
| Device or other IDs | Yes | Yes | No | Required | ADS, AN, FRAUD, FUNC | ADS, AN, FRAUD |

Not collected: name, email, address, phone, precise location, payment info, health, messages, photos, videos, audio, files, calendar, contacts, search history, installed apps, web browsing.

### Why these answers

- **Other user-generated content** is new against the paste sheet: build 37 shows SEND FEEDBACK, and the typed text goes to the studio. Optional, because nothing is sent unless the player presses Send.
- **Required, although "Usage data" can be switched off:** "optional" is only for data every user can refuse. The ad and purchase services collect these types regardless.
- **Crash logs stay ticked** although Crashlytics is off in this build: the ad and purchase services report their own crashes.
- **Approximate, not precise, location:** Analytics works out the city from the IP address.

### Unsure points (your call, each has a cautious choice)

1. **User IDs.** Comes only from Unity In-App Purchasing's own list ("personal identifiers"). The game sets no user ID. The paste sheet says ephemeral Yes; Unity's page read on 2026-12-29 says not ephemeral, so this page says No. Cautious choice: as in the table.
2. **Is the feedback text "shared"?** Staff may post it publicly on Discord. The form in the game says so before sending ("We may post your message on our Discord"), and Google does not count a transfer the user starts and expects as sharing. This page says No. Cautious choice: Yes, shared for App functionality.
3. **Analytics rows "not shared"** (purchase history, performance data): rests on Google acting as a service provider for Analytics. Modelling and benchmarks sharing is ON in the Analytics property. Cautious choice: turn that sharing off in Analytics, or mark them shared for Analytics.
4. **Unity engine, Play Billing and the consent library:** no data disclosure page was confirmed for them. **NOT CHECKED**.
5. Re-read the AdMob and Firebase disclosure pages on the day you submit: `https://developers.google.com/admob/android/privacy/play-data-disclosure` and `https://firebase.google.com/docs/android/play-data-disclosure`.

If a later build turns Crashlytics or Remote Config on, or adds sign-in or cloud save, this form and the privacy page change first.

## 6. Store listing

**Grow users > Store presence > Store listings > Default store listing.**

| Item | State | Where |
|---|---|---|
| App name | Ready: `Pocket Flippers` | |
| Short description | Ready: `Flip, smash and escape the drum: 75 pinball levels across three worlds.` | Check "75 levels" is still true for build 37. **NOT CHECKED** |
| Full description | Ready | Paste sheet section 12, or `listing.md` |
| Icon 512 x 512 | Ready | `art/store/icon_a_512_blazon.png` (game repo, branch `release/play-internal-63`; not in the work copy at 06:30, so ask the game session to export it) |
| Feature graphic 1024 x 500 | Exists, pick one | `art/store/blazon/feature_a_1024x500.png` or `feature_b_1024x500.png`. **NOT CHECKED** by opening them. |
| Phone screenshots (at least 2, up to 8) | A Blazon set exists | `art/store/blazon/captioned/` (8 files) and `art/store/blazon/screens/`. The older `art/store/screens/` set is out of date. **NOT CHECKED** against build 37. |
| Tablet screenshots | Missing, a later job | Optional for the test. |

The art files are on branch `release/play-internal-63` of the game repo. If the folder is not in the work copy, ask the game session to export them.

A closed test shows the listing to testers only, but Google still reviews it.

## 7. Closed test (for the 12 testers)

1. **Test and release > Testing > Closed testing**. Open the track (it may be called **Closed testing - Alpha**) with **Manage track**.
2. **Countries / regions**: add the countries your testers live in. A tester outside them cannot install.
3. **Testers** tab: choose **Google Groups**, add `pocket-flippers-testers@googlegroups.com`. Feedback address: the studio support email or the contact page, `https://tinycrowngames.github.io/contact.html`.
4. **Create new release > Add from library**, pick build 37 (or the newest build). Same release notes as step 3.
5. **Next > Save**, then **Publishing overview > Send changes for review**. Google reviews the app before testers can install. This can take from hours to several days, so send it early.
6. The dashboard shows errors for any unfinished task from steps 4 to 6. Fix them and send again.

## 8. When Google approves: invite the testers

1. On the closed track's **Testers** tab, copy **Join on the web**. Expected form, confirm it in Play Console: `https://play.google.com/apps/testing/com.tinycrown.pocketflippers`.
2. Send that link to the website session. It puts it into the invite email and the Discord join post and shows you both. Nothing is sent or posted without your yes.
3. A tester does two things with the same Google account: joins the testers group, then opens the join link and installs from Google Play.
4. Check the group's **Join group** button once with a second Google account. **NOT CHECKED** so far.
5. The live site's main privacy page still says playtesters' emails are added to a list in Google Play. Testers now join the group themselves; new wording is being drafted for your yes.

## 9. From the test to a public release

Google's rule, read on its help page on 2026-12-29 (`https://support.google.com/googleplay/android-developer/answer/14151465`):

- It applies to personal developer accounts created after 13 November 2023. Your dashboard text ("complete a closed test, and apply for production access") says it applies to you.
- At least **12 testers** must be opted in to the **closed** test **continuously for at least 14 days**. A tester who leaves before 14 days does not count. Internal testing does not count. Invite more than 12.
- Then **Dashboard > Apply for production**. Google asks about the closed test (how you found testers, how they used the game, what feedback you got), about the game (audience, what makes it worth playing, expected installs) and about readiness (what you changed after testing). Keep notes during the test so these answers are easy.
- Review usually takes seven days or less.
- Open testing is available only after production access.

Before the public release, also needed:

| Thing | State |
|---|---|
| Real AdMob app id and ad units in a new build | Not done. Build 37 has test units. |
| In-app products created under **Monetize with Play > Products** | After the first upload. Ids are permanent: `remove_ads`, `starter_pack`, `coins_s`, `coins_m`, `coins_l`. Titles and prices: paste sheet. Needs a payments profile. |
| Licence testers (**Settings > License testing** on the account) | So that test purchases cost nothing. |
| Trader status and public contact details | Selling in the EU and UK normally makes your legal name and address public. Your decision; not settled. |
| Android developer verification (green box on the account page) | **NOT CHECKED**. Open it and see whether it asks to register `com.tinycrown.pocketflippers`. |
| Consent message in AdMob with both consent mode boxes | Without it, no analytics from the EEA, UK and Switzerland. |
| Privacy page | Legal review before a public release in Europe is still advised. Update it before any build that changes what is collected. |
| `app-ads.txt` on the website | Placeholder today; needs the real AdMob publisher line. |
| Phone checks | Nothing has run on a phone yet from build 37. |

## If something goes wrong

- **"Version code 37 has already been used":** the file was uploaded before. Ask the game session for a build with a higher code.
- **"Your app bundle is signed with the wrong key":** stop and ask the game session. Do not create a new key.
- **A task on the dashboard is not in this page:** take a screenshot and ask the website session before answering.
- **The privacy page must come down:** in the website repo, `git revert 875fe55 27a3070 d34487c` and push `main` (needs your yes).
