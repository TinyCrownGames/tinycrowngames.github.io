# The picture light and the phone tilt: tools (written 2026-12-31)

These belong to the home page's card light. `docs/test-map.md` on branch `site/crown-deck` says when to run which.
This branch must never be merged to main.

## What the picture light is

The home page used to work out the light on every card for every frame (`assets/light.js`, a small renderer).
Now three small pictures do it:

| File | What it is | Made by |
| --- | --- | --- |
| `assets/foil.webp` | One large flat sheet of the cards' gold, lit by the studio. Every card is a window on to it. | `mkplate.mjs` |
| `assets/glare.webp` | The studio lights alone, see-through, for the varnish over the game picture. | `mkplate.mjs` |
| `assets/brush.webp` | A small repeating tile of faint hairlines: the brushing of the foil, which stays put on the card. | `mkplate.mjs` |

`mkplate.mjs` loads the real `assets/light.js`, switches off what belongs to a single card (grain, bend, rounded edge),
and has it draw one sheet 5.6 by 3.6 card heights. So the gold looks as it did, and if the studio in `light.js` is ever
changed, running `mkplate.mjs` again brings the pictures up to date.

```
node mkplate.mjs <siteRoot> <outDir>
copy <outDir>\foil.webp, glare.webp, brush.webp to <siteRoot>\assets\
```

Keep in step, or the reflections land in the wrong place:
- `PLATE` in `mkplate.mjs` and `FOIL.w`, `FOIL.h` in `assets/home.js` (size of the sheet, in card heights).
- `FOIL.lean` and `FOIL.shift` in `assets/home.js` come from `EYE`, `ROOM` and `SHIFT` in `assets/light.js`.
- `mkplate.mjs` patches `light.js` by exact text. If `light.js` changes, it stops with "patch not found" instead of drawing something wrong.

## The scripts

| Script | What it does |
| --- | --- |
| `mkplate.mjs <siteRoot> <outDir>` | Makes the three pictures (plus PNG copies to look at). Needs Chrome; a graphics card only makes it quicker. |
| `look.mjs <siteRoot> <tag> [query]` | Pictures of the hand at 1280 and 390: at rest, pointer left, right and low, game card open, an empty card turned over. Run once with `"?light=old"` and tag `old`, once plain with tag `foil`. Output folder: `SHOTS` (environment), default `../shots`. |
| `side.py <shots> <name> <x> <y> <w> <h> [zoom]` | Puts the `old-` and `foil-` picture of the same name side by side. Compare the pointer pictures (`1280-left`, `1280-right`): at rest the cards breathe, so two runs are never in the same pose. Needs Pillow (`python`, not `python -I`). |
| `tilt-check.mjs <siteRoot>` | Feeds the page the events a tilted phone sends and reads how the cards lean. Covers: off until a real reading, right way round, settles back, no jump when upright, the hand and the open card, off with reduced motion. |
| `light-gpu.mjs <siteRoot> [runs] [width] [height]` | The number that shows the saving: how busy the graphics card is (read with `nvidia-smi`) with the hand up, picture light against the old one, against an idle page. Also the main thread's work per second. Needs an NVIDIA card. Run it alone. |
| `light-start.mjs <siteRoot> [runs]` | How soon the cards shine after the page opens, and how much work the page does in its first 14 seconds, on three stand-in machines (as it is, processor 4 times slower, no graphics card). |
| `light-cost.mjs <siteRoot> [runs]` | Frame rate and main thread work per second on the same three stand-in machines. About 6 minutes for 3 runs. Its two columns "shines after" and "work until lit" do not compare like with like: do not quote them, use `light-start.mjs`. |
| `light-exp.mjs`, `bench-move.mjs` | The experiments that found where the main thread's time went (see "What moving a picture costs" below). Kept to repeat them, not part of any check. |
| `live-check.py <worktree> <file> ...` | After a publish: are the live files the pushed ones (text compared without line endings, pictures byte for byte), and do the main pages answer. |
| `live-look.mjs [address]` | After a publish: the live home page in Chrome at 1280 and as a stand-in phone. Which light is on, sheet loaded and moving, console, and whether a tilt arrives before any tap. |
| `engines.mjs <siteRoot>` | The picture light in Firefox and in WebKit, at 1280 and 390: sheet loaded and moving, names cut from the sheet, console clean. Needs the browsers once: `npx playwright install firefox webkit`. |

`homecard-lib.mjs` (file server, opening the hand) is the one from `tools/qa/2026-12-31/`; a copy sits here so the folder runs on its own.
`npm install` first (Playwright only; Chrome must be installed).

## What moving a picture costs

Sliding a picture is cheap for the graphics card, but every changed `style.transform` makes the browser work out styles
again, and on this page (long stylesheet) that is about 50 to 60 millionths of a second per moved picture per frame,
against about 20 in an empty page. With 7 pictures at 165 frames a second that came to more than the old light's own
script. Two things brought it down, both in `foilShine()` in `assets/home.js`: the corner tab of the game card has no
sheet of its own (the picture is cut away there with `clip-path`), and a sheet is only moved once it would move by more
than about half a pixel. Add a moving picture per card and the main thread pays for it: measure with `light-gpu.mjs`.

## What these cannot tell you

- A real phone. The tilt needs a real sensor, a secure address and, on an iPhone, the visitor's yes.
- A phone's graphics chip. `light-cost.mjs` slows the processor, not the graphics.
- Safari. Playwright's WebKit on Windows is close, not the same.
