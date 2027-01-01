#!/usr/bin/env python3
"""Pack the 62-bone SkinnedMesh edition into one HTML.

Inputs : index62.html, data256.js, organic/swim62.glb, bundle62.js
         (bundle62.js built by: npx esbuild app62.js --alias:three=
          ./vendor/three.module.js --bundle --format=iife --minify
          --outfile=bundle62.js)
Output : ~/workspace/your_files/swim-3d-strokes.html
The GLB is gzip+base64 embedded (window.SWIM_MODEL62); the page needs
DecompressionStream (Chrome / Safari 16.4+), same as the organic edition.
"""
import base64, gzip, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
glb_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "organic", "swim-full.glb")
out_path = sys.argv[2] if len(sys.argv) > 2 else os.path.expanduser(
    "~/workspace/your_files/swim-3d-strokes.html")

glb = open(glb_path, "rb").read()
b64 = base64.b64encode(gzip.compress(glb, 9)).decode()
model_js = 'window.SWIM_MODEL62="' + b64 + '";\n'
print(f"GLB {len(glb)} bytes -> gzip+b64 {len(b64)} chars")

html = open(os.path.join(ROOT, "index-full.html"), encoding="utf-8").read()
import base64 as _b64
_sdf = open(os.path.join(ROOT, "textures/out/sdf-jammer-cap.webp"), "rb").read()
model_js += 'window.SWIM_SDF="data:image/webp;base64,' + _b64.b64encode(_sdf).decode() + '";\n'
print("SDF webp", len(_sdf), "bytes")
for _var, _fn in (("SWIM_IMG_MUSCLE", "scripts/biomech-audit/img/muscle.webp"),
                  ("SWIM_IMG_WAVE", "scripts/biomech-audit/img/wave.webp")):
    _img = open(os.path.join(ROOT, _fn), "rb").read()
    model_js += f'window.{_var}="data:image/webp;base64,' + _b64.b64encode(_img).decode() + '";\n'
    print(_var, len(_img), "bytes")
for src, code in (
    ("data256.js", open(os.path.join(ROOT, "data256.js"), encoding="utf-8").read()),
    ("model62.js", model_js),
    ("bundle62.js", open(os.path.join(ROOT, "bundle62.js"), encoding="utf-8").read()),
):
    assert "</script" not in code.lower(), src
    tag = f'<script src="./{src}"></script>'
    assert tag in html, tag
    html = html.replace(tag, "<script>\n" + code + "\n</script>")

os.makedirs(os.path.dirname(out_path), exist_ok=True)
with open(out_path, "w", encoding="utf-8") as f:
    f.write(html)
print(out_path, os.path.getsize(out_path), "bytes")
