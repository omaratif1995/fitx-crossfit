# BeAthletic

Phone app for functional athleticism and cross-fitness training: open it, press Start. Installs like a native app and works completely offline.

## What it does
- **Today:** a 7-day full-body program in 30, 45 or 60 minutes. Order: short warm-up, mobility for every joint, muscle
  (two pairs of basic lifts), arms and core (45 and 60 minutes), sweat stations at the end so you can head straight to
  the shower. Thursday and Sunday are lighter recovery days.
- **Default gym profile:** calibrated for a minimal functional rig area (pull-up rig, wooden rings, kettlebells, sandbags,
  wall balls, plyo boxes, 45° back extension bench, rower, air bike, bands), with one-tap switches for Full Gym
  (barbells), Hotel Gym, and Hotel Room.
- **Lower back:** Good / Tight / Hurts adapts the workout automatically. Tight swaps swings, deadlifts, and jumps.
- **Guided workout:** clock, commercial-safe open-source voice lines (all under 4.5s so music/audiobooks aren't stopped
  on Android), "switch sides" cues, remembered weights, swap for busy equipment, and resume after a break.
- **My own:** custom dynamic coach (focus, level, muscle recovery) and 2–6 day static plans. **Timer** and **Me** tabs.

## Where things are
- `js/data/fullbody.js` — the 7 days, rounds per length, starting weights, joints per mobility move
- `js/engine/fullbody.js` — builds each day to the exact length; `js/engine/session.js` — runs the clock
- `js/data/extra.js` — added exercises; `assets/exercises` — one picture per exercise (origins tracked in `tools/pictures/SOURCES.json`)
- `js/ui/app.js` — screens; `assets/audio` — offline coach voice lines (Apache-2.0 Kokoro-82M neural TTS, all < 4.5s)

## Pictures
**Never photos of real people.** Every picture is an original studio illustration (`1080 × 608` `.webp`) matching the Goblet
Squat series. Origins are verified by `tests/test_fullbody.mjs` against `tools/pictures/SOURCES.json` (currently 50 studio
illustrations and 11 3D-figure stand-ins from `tools/pictures/` while the remaining studio cards are completed).

```bash
# Optional stand-in generator (Git Bash + Blender 5.3 with MPFB add-on)
MODE=quick bash tools/pictures/sheet.sh <folder> 3 cat_cow childs_pose    # drafts
MODE= bash tools/pictures/sheet.sh <folder> 3 cat_cow childs_pose         # final .webp files in <folder>/all
```

## Change and publish
```powershell
python serve.py                    # http://localhost:8095
node tests/test_coach.mjs
node tests/test_fullbody.mjs
python tools_make_sw.py            # always last before a push: phones only update when sw.js changes
```
Before each push raise `VERSION` and rewrite `NEWS` in `js/version.js`. Edit `sw.template.js`, never `sw.js`.
After a push the phone shows "New version ready" with an **Update** button on the Today screen (or **Me**, "Check for
updates"). History and weights are kept.

## Screen size
When mobile Chrome has "Desktop site" enabled (ignoring `<meta viewport>` and rendering 980 px wide), the script in
`index.html` auto-zooms the layout and sets `--z`; divide every `vh`/`vw` in CSS by `--z`. Test both `980px` desktop-site
mode on a touch viewport and a standard `360–412px` phone viewport.
