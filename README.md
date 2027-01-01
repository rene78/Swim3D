# Swim3D — Five-Stroke 3D Swimming Coach

**English** | [繁體中文](README.zh-Hant.md)

![License: LGPL-2.1](https://img.shields.io/badge/License-LGPL--2.1-blue.svg)
![Base mesh: CC BY 4.0](https://img.shields.io/badge/Base%20mesh-CC%20BY%204.0-lightgrey.svg)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-black.svg)
![171 DEF joints](https://img.shields.io/badge/Rig-171%20DEF%20joints-orange.svg)
![256 frames](https://img.shields.io/badge/Animation-256%20frames%20%2F%20stroke-teal.svg)
![Bilingual](https://img.shields.io/badge/UI-EN%20%2F%20%E7%B9%81%E9%AB%94%E4%B8%AD%E6%96%87-green.svg)

A single-file, bilingual (English / written Traditional Chinese) 3D
swimming-technique teaching page. Five strokes — **breaststroke,
backstroke, butterfly, freestyle (2-beat & 6-beat kick) and the
underwater dolphin kick** — each a continuous 256-frame cycle on a
full Rigify deform rig, with per-frame captions, measured joint
angles, biomechanics calibration, world-record tables and a
printable teaching sheet. No server, no build step for end users:
open `five-strokes.html` in a browser (works from `file://`).

| Dolphin kick — traveling wave at depth | Dolphin kick — breakout |
|---|---|
| ![Dolphin kick whip phase](screenshots/dolphin-whip.png) | ![Dolphin kick breakout](screenshots/dolphin-breakout.png) |
| English UI | Mobile (375 px) |
| ![English interface](screenshots/en-dolphin-iso.png) | ![Mobile English](screenshots/mobile-en.png) |

## Key features

- **Five strokes, 256 frames each** (4.00 s cycle at 1×, 0.25×–2×
  playback, frame stepping, scrub bar, 8 clickable phase ticks).
- **Underwater dolphin kick (the "fifth stroke")** — streamline-locked
  arms/head, chest-to-toe traveling wave, depth profile cruising at
  −0.65 m, breakout ascent with first-stroke hand preparation.
  Synthesized at runtime from the butterfly wave + breaststroke
  streamline (see *Honesty notes*).
- **Bilingual UI** — top-right **EN / 中文** switch for the whole page:
  captions, breakdowns, workout, biomechanics, records, print sheet,
  ARIA labels and document title. Chinese copy is written Traditional
  Chinese (書面語). Language persists via `localStorage` and
  `?lang=en|zh`.
- **Per-frame teaching captions** — 32 sub-events and 8 key phases per
  stroke, breathing windows, limb positions, plus live measured joint
  angles (shoulder/elbow/hip/knee, trunk pitch, shoulder/hip roll,
  finger spread/flex/palm pitch, chest expansion; hip depth for the
  dolphin kick).
- **Guides** — force arrows (hidden for dolphin-kick hands, which do
  not pull), roll axis, skeleton view, error ghost (e.g. dolphin:
  head lifted too early, too shallow), wet-skin shader, water/foam/
  lane-float particles.
- **Biomechanics & calibration** — muscle groups, propulsive
  mechanics, four-stroke comparison (speed / efficiency / energy /
  propulsion source), fifth-stroke explainer, injury prevention.
- **World-record top 3** — long-course (50 m) 50 m all-time fastest
  three swimmers per stroke, men and women, with times, countries,
  dates and venues (verified 2027-01-01; see below).
- **Printable teaching sheet** — `window.print()` sheet with all five
  strokes' phase tables, breakdowns, workout, records and the full
  LGPL/CC BY attribution, in the current language.

## World-record tables (summary)

Long-course 50 m, all-time fastest three swimmers (best time per
swimmer, ties listed; rank 1 = current world record). Verified
2027-01-01 against the World Aquatics record lists (via
Olympics.com), all-time top-25 lists (to Aug–Sep 2026) and
Swimming World 2026 all-time rankings. Full bilingual tables with
dates/venues are in the page (`#recordsCard`) and print sheet.

| Event | Men #1 | Women #1 |
|---|---|---|
| 50 m freestyle | 20.88 — Cameron McEvoy (AUS, 2026) | 23.19 — Kate Douglass (USA, 2026) |
| 50 m backstroke | 23.55 — Kliment Kolesnikov (RUS, 2023) | 26.56 — Sara Curtis (ITA, 2026) |
| 50 m breaststroke | 25.95 — Adam Peaty (GBR, 2017) | 29.16 — Rūta Meilutytė (LTU, 2023) |
| 50 m butterfly | 22.27 — Andrii Govorov (UKR, 2018) | 24.43 — Sarah Sjöström (SWE, 2014) |

## Quick start

- **Use it:** open `five-strokes.html` (single file, ~6.4 MB).
  Requires a browser with `DecompressionStream` (Chrome / Safari 16.4+).
- **URL parameters:** `?stroke=breast|back|fly|free|dolphin`,
  `&frame=1..256`, `&paused=1`, `&view=iso|side|front|top`,
  `&kick=2|6` (freestyle), `&lang=en|zh`, `&guides=1&ghost=1`.
- **Build from source:** frontend source in `src/`
  (`index-full.html`, `app62.js`, `i18n62.js`, `data256.js`).
  Bundle with esbuild (Three.js vendored at build time, MIT):
  `npx esbuild src/app62.js --alias:three=./vendor/three.module.js --bundle --format=iife --minify --outfile=bundle62.js`,
  then pack the single file with `scripts/pack_full.py`
  (embeds the GLB, SDF garment texture and infographics).
  Headless verification: `scripts/verify-five-strokes.mjs`
  (playwright-core + Chromium).

## Project structure

```
five-strokes.html        Single-file teaching page (open this)
src/                     Frontend source (HTML shell, app, i18n, 256-frame data)
3D_Assets/               Modified Blender source + exported GLB (LGPL corresponding source)
textures/                Skin / garment SDF textures
scripts/                 Build pipeline (Blender, packing, headless verify)
screenshots/             UI screenshots used in this README
docs/DEVLOG.md           Development log (four-stroke era, archived)
LICENSE                  LGPL-2.1 full text (unmodified upstream copy)
NOTICE.md                Attribution & modification notice
```

## Honesty notes

- The dolphin-kick clip is **derived at runtime** from the butterfly
  traveling wave and breaststroke streamline pose (amplitude
  envelope, depth/pitch profiles, breakout hand preparation). It is
  not independent motion capture; captions label its angles/depth as
  derived-skeleton measurements. Playback 1× = 1.0 Hz teaching
  decomposition tempo; 2× = 2.0 Hz enters the elite 2.0–2.5 Hz range.
- Stroke data are design curves calibrated against published
  biomechanics ranges, not athlete motion capture. Have a qualified
  coach verify technique cues before competitive use.
- Safety: never practise long underwater breath-holding alone
  (shallow-water blackout). This page is teaching material, not
  medical advice.

## License & attribution

- **Swim3D** by René (rene78) — https://github.com/rene78/Swim3D —
  GNU Lesser General Public License v2.1 (**LGPL-2.1**), full text in
  [`LICENSE`](LICENSE). This is a modified version; modifications
  (2026-12-31 to 2027-01-01) are listed in [`NOTICE.md`](NOTICE.md)
  and in the page footer/print sheet. Corresponding source
  (modified `.blend` + frontend source) is included in this package.
- **Base mesh** "Free Base Mesh" by angelaxiotis
  (https://skfb.ly/YZ9Z) — Creative Commons Attribution 4.0
  (**CC BY 4.0**).
- Three.js (MIT) is used by the frontend and vendored at build time.
- No warranty, to the extent permitted by LGPL-2.1 §§15–16.

## Citation

```bibtex
@software{swim3d_five_stroke_coach,
  title  = {Swim3D Five-Stroke 3D Swimming Coach},
  year   = {2027},
  url    = {https://github.com/forumdata-collab/Swim3D},
  note   = {Modified from Swim3D by rene78 (LGPL-2.1); base mesh by
            angelaxiotis (CC BY 4.0)}
}
```

Contributions welcome: technique-cue corrections with sources,
additional languages (add a locale to `src/i18n62.js`), and
accessibility improvements.
