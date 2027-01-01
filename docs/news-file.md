# In-game news file for Pocket Flippers

Copied on 2027-01-01 from the game session's format notes (`docs/news.md` in the game project, branch `feature/in-game-news`). If the two differ, the game project is right: ask the game session and update this file.

- File in this repo: `games/ball-drop/news.json`. Live address: `https://tinycrowngames.github.io/games/ball-drop/news.json`.
- Empty form, exactly: `{"messages":[]}`
- Example: `{"messages":[{"id":"2027-01-levels","title":"NEW LEVELS","body":"Ten new levels are on the map.","minBuild":0,"maxBuild":0,"until":"2027-02-01","button":"none"}]}`
- The first message in the list is the newest.

## Fields

| Field | Needed | Rule |
| --- | --- | --- |
| `id` | yes | Lowercase letters, digits and hyphens, 1 to 40. A new message needs a new id: a phone pops each id once |
| `title` | yes | 1 to 40 characters, one line |
| `body` | yes | 1 to 400 characters; `\n` starts a new line |
| `minBuild`, `maxBuild` | no | Whole numbers (version codes); 0 or left out means no limit |
| `until` | no | `yyyy-MM-dd`, UTC. Shown through that day, gone after it |
| `button` | no | `none` (default), `store` (the game's Play Store page) or `discord` (the invite address built into the game) |

## Rules

- At most 8 KB, and only the first 5 messages are read.
- A message that breaks a rule is left out whole, with no error on the phone. A file that is not valid JSON, or is missing, shows nothing. So a mistake is silent: run the checker.
- Plain text only. Tags such as `<b>` are shown as typed. No emoji: they are not in the game's fonts.
- A message cannot carry an address, give a reward or change the game.
- Builds 43 and older never show news.

## What the player sees

- A pop-up on HOME with the newest message, once per id, at most once per app start, never during a level, and never on a visit to HOME that already showed another pop-up. Older messages are read in Settings, NEWS.
- The phone keeps the ids of the last 30 shown messages in local settings, not in the save, so the Google cloud copy does not carry them (the game session says a test covers this). Nothing else from the file is stored.
- Timing: a change reaches phones within about 10 minutes (the site's cache); an open game asks again when the player returns to it and its last request is over an hour old, otherwise at the next start.

## Before every change to the file

1. The owner's yes for the exact text, typed by him in the website session. Every player on a new enough build sees it.
2. Run `tools/news/news-check.py <path to news.json>` from branch `design/motion-prototypes`: 0 problems. It also flags characters outside plain ASCII (dashes, curly quotes, emoji), tags and addresses.
3. Publish like any site change, then `curl` the live address: 200, `application/json`, the same bytes.
4. A published message cannot be taken back from a phone that already showed it. To correct one, change the text under the same id (phones that have not shown it get the new text) or publish a new id.
