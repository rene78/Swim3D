# Contributing
Lots of work to be done on the Blender side:
- New animations (flip turn, breast stroke, backstroke, butterfly, ...)
- Improve weight painting at shoulder
- Texture painting of swimmer
- ...

# 3D Model
["Free Base Mesh"](https://skfb.ly/YZ9Z) by angelaxiotis is licensed under [Creative Commons Attribution](http://creativecommons.org/licenses/by/4.0/).

# Blender animations
## Reference video for freestyle stroke
[Is This The Easiest 1:10/100m Freestyle Ever?](https://www.youtube.com/watch?v=b-aG10Hv-NM) - by Dan Smith and 'Effortless Swimming'

# Four-Strokes Extension (this fork)

Added alongside the upstream files (upstream `Swimmer.blend` and `swimmer.glb` are untouched):

- `Swimmer-four-strokes.blend` — modified Blender source (LGPL-2.1 corresponding source): 918-bone Rigify rig, 171 DEF deform joints, 41 corrective morphs, 4 actions × 257 keys @ 64 fps, packed textures.
- `swimmer-four-strokes.glb` — runtime export: 4 clips (`breast`, `back`, `fly`, `free`), 4.00 s each, 256-frame loops.

Strokes added: breaststroke, backstroke, butterfly; freestyle reworked. Changes and technique audits are listed in [`../NOTICE.md`](../NOTICE.md).

Base mesh attribution (unchanged): ["Free Base Mesh"](https://skfb.ly/YZ9Z) by **angelaxiotis**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The four-strokes animations are modifications of this base mesh and remain under the same CC BY 4.0 attribution; the rigged asset as distributed here is licensed LGPL-2.1 (see `../LICENSE` and `../NOTICE.md`).