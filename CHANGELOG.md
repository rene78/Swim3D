# Changelog

All notable changes to this fork are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow [Semantic Versioning](https://semver.org/).

## [2.0.0] — 2027-01-01

Five-stroke release: adds the underwater dolphin kick, a bilingual (English / written Traditional Chinese) interface, world-record tables and professional bilingual documentation.

### Added

- `five-strokes.html` — single-file bilingual teaching page: five-stroke switcher (breaststroke / backstroke / butterfly / freestyle 2-beat & 6-beat / underwater dolphin kick), 256-frame scrub, 8 phase ticks, 32 sub-event captions per stroke, measured joint angles, stroke breakdowns, workout, biomechanics, world-record tables and printable teaching sheet.
- Underwater dolphin kick (fifth stroke) clip derived at runtime from the butterfly traveling wave and breaststroke streamline pose (256 frames, depth profile cruising at -0.65 m, breakout ascent); labelled in-page as derived, not motion capture.
- Top-right **EN / 中文** switch for the whole page (captions, breakdowns, workout, biomechanics, records, print sheet, ARIA labels, document title); language persists via `localStorage` and `?lang=en|zh`.
- Long-course 50 m world-record top-3 tables (men / women, four strokes), verified 2027-01-01.
- `src/i18n62.js` — bilingual string tables, plus updated frontend sources (`src/app62.js`, `src/index-full.html`, `src/data256.js`).
- `README.md` (English) and `README.zh-Hant.md` (Traditional Chinese) — cross-linked bilingual documentation.
- `screenshots/` — four UI screenshots (dolphin kick, breakout, English UI, mobile).
- `docs/DEVLOG.md` — development log (four-stroke era archived); `docs/README-FOUR-STROKES.md` — previous integration notes.
- `scripts/verify-five-strokes.mjs` — headless verification script for the five-stroke page.

### Changed

- `3D_Assets/swimmer-four-strokes.glb` — re-exported with five actions (freestyle 2-beat included).
- `NOTICE.md` — modification list extended with the fifth stroke, bilingual UI and world-record tables.
- GitHub Pages demo leader is now `five-strokes.html`.

### Removed

- `four-strokes.html`, `PROJECT-README.md`, `README-FOUR-STROKES.md` (archived under `docs/`), `docs/screenshots/`.

## [1.0.0] — 2027-01-01

First fork release: four-strokes extension on top of upstream Swim3D (`rene78/Swim3D`).

### Added

- `four-strokes.html` — self-contained teaching/demo frontend (four-stroke switcher, 256-frame scrub, 8 phase ticks, 32 sub-event captions per stroke, stroke breakdowns, force/roll guides, skeleton view, error ghost, wet-skin/water/foam shaders, printable teaching sheet with licence notice).
- `3D_Assets/Swimmer-four-strokes.blend` — modified Blender source (LGPL-2.1 corresponding source).
- `3D_Assets/swimmer-four-strokes.glb` — runtime asset with four clips (`breast` / `back` / `fly` / `free`), 4.00 s each.
- Breaststroke, backstroke and butterfly animations; each a loopable 256-frame cycle (64 fps sampling).
- Reworked freestyle animation.
- 41 corrective / muscle morph targets driven by per-frame activation and joint-deviation curves.
- Texture set: tileable skin albedo/normal/roughness, SDF jammer/cap garment layer, goggle strap.
- Build pipeline under `scripts/` (joint tracks, Blender headless build, SDF bake, single-file pack, headless verification) and frontend source under `src/`.
- `NOTICE.md` — dual attribution (LGPL-2.1 upstream + CC BY 4.0 base mesh) and full modification list.
- `PROJECT-README.md`, `README-FOUR-STROKES.md` — project notes and integration/rebuild instructions.
- Repository files: `.gitignore`, `SECURITY.md`, `CHANGELOG.md`.

### Changed

- Technique audits: backstroke knee-bend polarity fix (supine flutter); breaststroke frog-kick catch geometry (knees narrower than ankles, dorsiflexion ≈ 83°); butterfly outsweep width ≈ 1.5× shoulder width; feet waterline caps.
- `README.md` — added a Four-Strokes Extension section and linked `four-strokes.html`.

### Unchanged

- `LICENSE` (LGPL-2.1, upstream copy).
- Upstream assets `3D_Assets/Swimmer.blend`, `3D_Assets/swimmer.glb`, and the upstream freestyle viewer (`index.html`, `js/`, `css/`, `img/`).

[2.0.0]: https://github.com/forumdata-collab/Swim3D/releases/tag/v2.0.0
[1.0.0]: https://github.com/forumdata-collab/Swim3D/releases/tag/v1.0.0
