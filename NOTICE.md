# Attribution & Modification Notice

## Upstream
- **Swim3D** by René (rene78) — https://github.com/rene78/Swim3D
  Licensed under the **GNU Lesser General Public License v2.1 (LGPL-2.1)**.
  Full text in `LICENSE` (unmodified upstream copy).
- **Base mesh**: "Free Base Mesh" by **angelaxiotis**
  (https://skfb.ly/YZ9Z), licensed under
  **Creative Commons Attribution 4.0 International (CC BY 4.0)** —
  https://creativecommons.org/licenses/by/4.0/

## Modifications in this extension (2026-12-31 / 2027-01-01)
This is a modified version of the Swim3D swimmer asset and a new
teaching frontend. Changes relative to upstream (which ships
freestyle only; breaststroke/backstroke/butterfly are upstream
roadmap items):

1. Added **breaststroke, backstroke and butterfly** animations and
   reworked freestyle; each stroke is a 256-frame cycle (4.00 s at
   1x, 64 fps sampling), loopable.
2. Full Rigify deformation rig retained: 918-bone source rig,
   171 DEF deform joints exported to glTF with original weights.
3. 41 corrective/muscle morph targets (shape keys) driven by
   per-frame activation / joint-deviation curves.
4. Skin/muscle textures (AI-generated, tileable albedo/normal/
   roughness), jammer/cap UV-SDF garment layer, goggle strap.
5. Technique audits applied: backstroke knee-bend polarity fix
   (supine flutter), breaststroke frog-kick catch geometry
   (knees narrower than ankles, dorsiflexion ~83 deg), butterfly
   outsweep width ~1.5x shoulder width, feet waterline caps.
6. Teaching frontend: five-stroke switcher, 256-frame scrub,
   8 phase ticks, 32 sub-event captions per stroke, detailed
   stroke breakdowns, force/roll guides, skeleton view, error
   ghost, wet-skin/water/foam shaders, printable teaching sheet.
7. Underwater dolphin kick (fifth stroke) clip derived at runtime
   in the frontend from the butterfly traveling wave and the
   breaststroke streamline pose (streamline-locked arms/head,
   amplitude envelope, depth/pitch profiles, breakout ascent);
   not independent motion capture and labelled as such in-page.
8. Bilingual interface: written Traditional Chinese and English
   with a top-right EN / Chinese switch covering captions,
   breakdowns, workout, biomechanics, records and print sheet.
9. Long-course 50 m world-record top-3 tables (men/women, four
   strokes) with sources and verification date (2027-01-01).

## Corresponding source (LGPL-2.1)
- `3D_Assets/Swimmer-four-strokes.blend` — modified Blender source
  (rig, shape keys, five actions incl. freestyle 2-beat, packed
  textures, LICENSE_NOTICE
  text block). This is the preferred form for modifying the model.
- `src/` + `scripts/` — frontend source and the full build pipeline
  (joint-track extraction, Blender build, SDF bake, packing).
- `3D_Assets/swimmer-four-strokes.glb` — exported runtime asset
  (asset.copyright carries the dual attribution).

No warranty, to the extent permitted by LGPL-2.1 §§15–16.
Third-party: Three.js (MIT) is used by the frontend; it is not
included in this package (see build notes in README).
