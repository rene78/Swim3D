# Swim3D Four-Strokes Extension (fork contribution package)

Extension of [rene78/Swim3D](https://github.com/rene78/Swim3D)
(LGPL-2.1; base mesh CC BY 4.0 by angelaxiotis — see `NOTICE.md`)
adding the roadmap strokes: **breaststroke, backstroke, butterfly**
plus a reworked freestyle, each a loopable 256-frame cycle, and a
teaching frontend with per-frame captions and stroke breakdowns.

## Layout (mirrors upstream repo paths)
- `3D_Assets/Swimmer-four-strokes.blend` — corresponding source
  (918-bone Rigify source, 171 DEF deform joints, 41 morphs,
  4 actions × 257 keys @64 fps, packed textures).
- `3D_Assets/swimmer-four-strokes.glb` — runtime asset
  (4 clips: breast/back/fly/free, 4.00 s each).
- `four-strokes.html` — self-contained demo/teaching page
  (model + SDF embedded gzip/base64; needs DecompressionStream,
  Chrome / Safari 16.4+; print button produces teaching sheet
  with licence notice).
- `src/` — frontend source (`app62.js`, `index-full.html`,
  `data256.js` captions). Three.js r160 (MIT) via esbuild alias.
- `scripts/` — build pipeline: `joints62.py` (joint tracks +
  technique-standard fixes), `blender_full.py` (Blender 4.2
  headless build), `fixfoot/bake_sdf.py` (jammer/cap SDF + gate),
  `pack_full.py` (single-file pack), `verify62.mjs` (headless
  screenshots + error check).
- `textures/` — tileable skin maps + SDF garment texture.
- `LICENSE` — LGPL-2.1 full text (upstream copy, unmodified).
- `NOTICE.md` — dual attribution + modification list.

## Suggested fork integration
1. Fork `rene78/Swim3D`.
2. Add `3D_Assets/Swimmer-four-strokes.blend` and
   `3D_Assets/swimmer-four-strokes.glb` alongside upstream assets
   (do not overwrite upstream `Swimmer.blend`/`swimmer.glb`).
3. Add `four-strokes.html` (+ `src/`, `scripts/`, `textures/`,
   `NOTICE.md`) and link it from the fork README/index.
4. Keep `LICENSE` as-is; keep the CC BY base-mesh attribution in
   `3D_Assets/README.md` and `NOTICE.md`.
5. Optionally open a PR upstream referencing the roadmap items
   (breaststroke/backstroke/butterfly + stroke breakdown).

## Rebuild
```bash
python3 scripts/joints62.py
blender -b --disable-autoexec --python scripts/blender_full.py -- --build
python3 scripts/fixfoot/bake_sdf.py
npx esbuild src/app62.js --alias:three=./vendor/three.module.js \
  --bundle --format=iife --minify --outfile=bundle62.js
python3 scripts/pack_full.py
node scripts/verify62.mjs four-strokes.html shots/
```
(Paths in scripts assume the original workspace layout; adjust
ROOT-relative paths when integrating into the fork tree.)

## Known limitations
- Real-phone performance/appearance not yet verified by maintainer.
- Coach verification of technique details pending.
- Overhead shoulder skin stretch remains (armpit corrective morph
  mitigates; no DQS).
