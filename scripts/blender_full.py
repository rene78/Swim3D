#!/usr/bin/env python3
"""Full Rigify DEF build on the Swim3D base (LGPL-2.1 + CC BY 4.0 base mesh).

Run headless, autoexec OFF (never pass --enable-autoexec):
  blender -b --disable-autoexec --python scripts/blender62.py -- --inspect
  blender -b --disable-autoexec --python scripts/blender62.py -- --build

Upstream facts (2026-12-31): swimmer.glb (1,612,268 B) is meshopt-compressed
(Blender 4.2.3 importer cannot read EXT_meshopt_compression) and
Swimmer.blend (3,311,640 B) is a Blender 5.0 zstd file (header v0500) that
Blender 4.2.3 cannot open. So the GLB is first decoded losslessly to
swim3d-upstream/swimmer-plain.glb (scripts/decode_meshopt.mjs, gltf-transform)
and imported here. The modified .blend saved by --build (Blender 4.2 format,
textures packed, LICENSE_NOTICE text block) is the LGPL corresponding source.

--build: keep Swimmer+Goggles meshes (drop Water/Trace_Hands/Teeth),
62-bone armature from Rigify DEF bones, conservation weight remap
(DEF segment bones -> twist bones, face bones -> head/jaw, toe split by
lateral position), Nano Banana tileable skin textures on the existing UV,
jammer/cap material slots by rest-position face assignment, four
256-frame actions retargeted from organic/joints62.json by direction FK
(model bone lengths preserved), export organic/swim62.glb.
"""
import json, math, os, sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "organic")
PLAIN_GLB = os.path.join(ROOT, "swim3d-upstream", "swimmer-plain.glb")

LICENSE_NOTICE = """3D swimmer model and freestyle animation based on Swim3D by Rene (rene78),
https://github.com/rene78/Swim3D , licensed under the GNU Lesser General
Public License v2.1 (LGPL-2.1). Full license text: swim3d-upstream/LICENSE
Base mesh: "Free Base Mesh" by angelaxiotis (https://skfb.ly/YZ9Z),
licensed under Creative Commons Attribution 4.0 (CC BY 4.0),
https://creativecommons.org/licenses/by/4.0/
Modifications (2026-12-31): 62-bone rig replacing the Rigify rig, added
breaststroke/backstroke/butterfly and reworked freestyle as 256-frame
animations, Nano Banana skin textures, jammer/cap/goggle materials,
removed Water/Trace_Hands/Teeth meshes. Fix 2026-12-31 (alien hand/foot/
face): corrected offset-bone FK, degenerate retarget reference axes,
twist-bone wrap, jaw hinge, soft toe/jaw/clavicle weights, cap/jammer
boundaries, level-1 subdivision. Fix 2027-01-01 (feet up/down, jammer
notch): signed knee-axis reference (no world-seeded roll flip), mirrored
toe tracks reflected (big toe medial), jammer/cap smooth vertex-color
SDF boundaries. Full edition 2027-01-01: full 918-bone Rigify rig kept
in this .blend, 171 DEF deform joints exported with original weights,
corrective/muscle morphs, curve smoothing. Audit fix 2027-01-01 (trunks/cap
position, agy Neon xhigh review): jammer waistband front-low/back-high
(1.105->1.147), leg hem t=0.73, cap ear-cup edge, goggle strap geometry,
SDF texture orientation fixed (glTF v=0 top, flipY=false, no flipud).
This .blend is the corresponding
source, licensed under LGPL-2.1. No warranty (LGPL-2.1 sections 15-16).
"""


def load_upstream():
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=PLAIN_GLB)


def inspect_report():
    import bpy
    report = {"source_glb": "swim3d-upstream/swimmer.glb (meshopt, decoded to swimmer-plain.glb)",
              "upstream_blend": "Swimmer.blend is Blender 5.0 zstd (v0500); Blender 4.2.3 cannot open it",
              "objects": [], "armatures": {}, "actions": [], "materials": []}
    for ob in bpy.data.objects:
        info = {"name": ob.name, "type": ob.type}
        if ob.type == "MESH":
            info["verts"] = len(ob.data.vertices)
            info["polys"] = len(ob.data.polygons)
            info["uv_layers"] = [uv.name for uv in ob.data.uv_layers]
            if ob.data.uv_layers:
                uvs = [d.uv for d in ob.data.uv_layers.active.data]
                info["uv_range"] = [round(min(u.x for u in uvs), 3), round(max(u.x for u in uvs), 3),
                                    round(min(u.y for u in uvs), 3), round(max(u.y for u in uvs), 3)]
            info["vertex_groups_used"] = len({ob.vertex_groups[g.group].name
                                              for v in ob.data.vertices for g in v.groups})
            info["materials"] = [m.name if m else None for m in ob.data.materials]
            vs = [v.co for v in ob.data.vertices]
            info["local_bbox_min"] = [round(min(v[i] for v in vs), 3) for i in range(3)]
            info["local_bbox_max"] = [round(max(v[i] for v in vs), 3) for i in range(3)]
        report["objects"].append(info)
        if ob.type == "ARMATURE":
            bones = ob.data.bones
            report["armatures"][ob.name] = {
                "bone_count": len(bones),
                "def_bones": [b.name for b in bones if b.name.startswith("DEF-")],
            }
    report["actions"] = [{"name": a.name, "frame_range": list(a.frame_range),
                          "fcurves": len(a.fcurves)} for a in bpy.data.actions]
    report["materials"] = [{"name": m.name} for m in bpy.data.materials]
    return report


def inspect():
    load_upstream()
    report = inspect_report()
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, "upstream-inspect.json")
    with open(path, "w") as f:
        json.dump(report, f, indent=1, ensure_ascii=False)
    for o in report["objects"]:
        if o["type"] == "MESH":
            print("mesh", o["name"], o["verts"], "verts", o["polys"], "polys uv", o.get("uv_layers"),
                  o.get("uv_range"), "mats", o["materials"], "groups_used", o["vertex_groups_used"])
    for name, a in report["armatures"].items():
        print("armature", name, a["bone_count"], "bones,", len(a["def_bones"]), "DEF")
    print("actions", report["actions"])
    print("INSPECT ->", path)


# ---------------------------------------------------------------- build ----
def build():
    import bpy
    from mathutils import Vector, Matrix

    load_upstream()
    report = inspect_report()
    with open(os.path.join(OUT, "upstream-inspect.json"), "w") as f:
        json.dump(report, f, indent=1, ensure_ascii=False)

    old_rig = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
    DEF = {b.name: (Vector(b.head_local), Vector(b.tail_local)) for b in old_rig.data.bones}

    def dh(name):  # DEF head
        return DEF[name][0].copy()

    def dt(name):  # DEF tail
        return DEF[name][1].copy()

    # ---- 62 bone rest definitions (name, parent, head, tail) ----
    bones = []
    bones.append(("pelvis", None, dh("DEF-spine"), dh("DEF-spine.001")))
    bones.append(("spine", "pelvis", dh("DEF-spine.001"), dh("DEF-spine.003")))
    bones.append(("chest", "spine", dh("DEF-spine.003"), dh("DEF-spine.004")))
    bones.append(("neck", "chest", dh("DEF-spine.004"), dh("DEF-spine.006")))
    head_dir = (dt("DEF-spine.006") - dh("DEF-spine.006")).normalized()
    bones.append(("head", "neck", dh("DEF-spine.006"), dh("DEF-spine.006") + head_dir * 0.16))
    bones.append(("jaw", "head", dh("DEF-jaw"), dt("DEF-jaw")))
    for s in ("L", "R"):
        sh, el, wr = dh(f"DEF-upper_arm.{s}"), dh(f"DEF-forearm.{s}"), dh(f"DEF-hand.{s}")
        bones.append((f"clavicle_{s}", "chest", dh(f"DEF-shoulder.{s}"), sh))
        bones.append((f"upperarm_{s}", f"clavicle_{s}", sh, el))
        bones.append((f"upperarm_twist_{s}", f"upperarm_{s}", (sh + el) / 2, el))
        bones.append((f"forearm_{s}", f"upperarm_{s}", el, wr))
        bones.append((f"forearm_twist_{s}", f"forearm_{s}", (el + wr) / 2, wr))
        bones.append((f"hand_{s}", f"forearm_{s}", wr, dh(f"DEF-f_middle.01.{s}")))
        bones.append((f"thumb1_{s}", f"hand_{s}", dh(f"DEF-thumb.01.{s}"), dh(f"DEF-thumb.02.{s}")))
        bones.append((f"thumb2_{s}", f"thumb1_{s}", dh(f"DEF-thumb.02.{s}"), dt(f"DEF-thumb.03.{s}")))
        for f in ("index", "middle", "ring", "pinky"):
            bones.append((f"{f}1_{s}", f"hand_{s}", dh(f"DEF-f_{f}.01.{s}"), dh(f"DEF-f_{f}.02.{s}")))
            bones.append((f"{f}2_{s}", f"{f}1_{s}", dh(f"DEF-f_{f}.02.{s}"), dh(f"DEF-f_{f}.03.{s}")))
            bones.append((f"{f}3_{s}", f"{f}2_{s}", dh(f"DEF-f_{f}.03.{s}"), dt(f"DEF-f_{f}.03.{s}")))
        hip, knee, ank = dh(f"DEF-thigh.{s}"), dh(f"DEF-shin.{s}"), dh(f"DEF-foot.{s}")
        toe_h, toe_t = dh(f"DEF-toe.{s}"), dt(f"DEF-toe.{s}")
        toe_dir = (toe_t - toe_h).normalized()
        sign = 1.0 if s == "L" else -1.0  # L is +x in rest; medial = toward midline
        bones.append((f"thigh_{s}", "pelvis", hip, knee))
        bones.append((f"shin_{s}", f"thigh_{s}", knee, ank))
        bones.append((f"foot_{s}", f"shin_{s}", ank, toe_h))
        toe_defs = [("toe_big1", -0.035, 0.0, 0.055), ("toe_second", -0.012, 0.0, 0.095),
                    ("toes_mid", 0.012, 0.0, 0.085), ("toes_out", 0.035, 0.0, 0.070)]
        for tname, dx, _dy, ln in toe_defs:
            h = toe_h + Vector((sign * dx, 0, 0))
            bones.append((f"{tname}_{s}", f"foot_{s}", h, h + toe_dir * ln))
        big1_h = toe_h + Vector((sign * -0.035, 0, 0)) + toe_dir * 0.055
        bones.append((f"toe_big2_{s}", f"toe_big1_{s}", big1_h, big1_h + toe_dir * 0.050))
    assert len(bones) == 62, len(bones)
    bone_names = [b[0] for b in bones]
    rest_head = {b[0]: b[2] for b in bones}
    rest_tail = {b[0]: b[3] for b in bones}
    rest_len = {b[0]: (b[3] - b[2]).length for b in bones}

    # ---- keep meshes + full 918-bone Rigify rig (source), drop rest ----
    # Full edition (2027-01-01 user ruling): no 62-bone compression.
    # The .blend keeps the complete Rigify rig (918 bones) and original
    # Freestyle action; the web export carries all 171 DEF deform joints
    # with the ORIGINAL Rigify weights (166 groups used on Swimmer).
    def clamp01(x):
        return max(0.0, min(1.0, x))

    def smoothstep(x):
        x = clamp01(x)
        return x * x * (3.0 - 2.0 * x)

    keep = {}
    for name in ("Swimmer", "Goggles"):
        keep[name] = (bpy.data.objects[name], None)
    old_rig.name = "Rigify918"
    old_rig.hide_viewport = True
    old_rig.hide_render = True
    for ob in list(bpy.data.objects):
        if ob.name not in keep and ob is not old_rig:
            bpy.data.objects.remove(ob, do_unlink=True)
    for ob, _ in keep.values():
        ob.parent = None
        ob.matrix_world = Matrix.Identity(4)
        ob.modifiers.clear()

    # semantic 62-frame armature (retarget math reference only, hidden)
    sem_data = bpy.data.armatures.new("semantic62")
    sem_arm = bpy.data.objects.new("semantic62", sem_data)
    bpy.context.scene.collection.objects.link(sem_arm)
    bpy.context.view_layer.objects.active = sem_arm
    bpy.ops.object.mode_set(mode="EDIT")
    for name, parent, head, tail in bones:
        eb = sem_data.edit_bones.new(name)
        eb.head, eb.tail = head, tail
        eb.use_deform = False
        if parent:
            eb.parent = sem_data.edit_bones[parent]
            eb.use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    sem_arm.hide_viewport = True
    sem_arm.hide_render = True
    rest_matrix = {b.name: b.matrix_local.copy() for b in sem_data.bones}

    # DEF armature: all 171 deform bones, rest matrices (roll) preserved,
    # parent = nearest DEF ancestor (ORG-spine* maps to its DEF twin)
    def_names = [b.name for b in old_rig.data.bones if b.name.startswith("DEF-")]
    def_parent = {}
    for n in def_names:
        par, found = old_rig.data.bones[n].parent, None
        while par is not None:
            if par.name.startswith("DEF-"):
                found = par.name
                break
            if par.name.startswith("ORG-spine"):
                cand = "DEF-" + par.name[4:]
                if cand in def_names:
                    found = cand
                    break
            par = par.parent
        def_parent[n] = found if n != "DEF-spine" else None
    # topological order (parents first)
    def_order, seen = [], set()
    def visit(n):
        if n in seen:
            return
        if def_parent[n]:
            visit(def_parent[n])
        seen.add(n)
        def_order.append(n)
    for n in def_names:
        visit(n)
    def_rest_head = {n: Vector(old_rig.data.bones[n].head_local) for n in def_names}
    def_rest_matrix = {n: old_rig.data.bones[n].matrix_local.copy() for n in def_names}
    arm_data = bpy.data.armatures.new("swimDEF171_rig")
    arm = bpy.data.objects.new("swimDEF171_rig", arm_data)
    bpy.context.scene.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    for n in def_order:
        eb = arm_data.edit_bones.new(n)
        eb.head = def_rest_head[n]
        eb.tail = Vector(old_rig.data.bones[n].tail_local)
        if (eb.tail - eb.head).length < 1e-4:
            eb.tail = eb.head + Vector((0, 0, 0.01))
        eb.matrix = def_rest_matrix[n]  # roll (length set above)
        eb.use_deform = True
        if def_parent[n]:
            eb.parent = arm_data.edit_bones[def_parent[n]]
            eb.use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    print("DEF bones", len(def_order), "roots",
          [n for n in def_order if not def_parent[n]])

    # original weights untouched; armature modifier -> DEF rig
    weight_stats = {}
    for name, (ob, _) in keep.items():
        used = {ob.vertex_groups[g.group].name
                for v in ob.data.vertices for g in v.groups}
        weight_stats[name] = {"verts": len(ob.data.vertices),
                              "groups_used": len(used),
                              "non_def_groups": sorted(
                                  g for g in used if not g.startswith("DEF-"))}
        mod = ob.modifiers.new("Armature", "ARMATURE")
        mod.object = arm
        ob.parent = arm
        for p in ob.data.polygons:
            p.use_smooth = True
    print("weights (original Rigify)", weight_stats)

    # ---- materials ----
    def principled(mat):
        mat.use_nodes = True
        return mat.node_tree.nodes["Principled BSDF"]

    def tex_node(mat, path, colorspace, repeat=7.0):
        nt = mat.node_tree
        img = bpy.data.images.load(path)
        img.colorspace_settings.name = colorspace
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        node.extension = "REPEAT"
        uv = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = (repeat, repeat, repeat)
        nt.links.new(uv.outputs["UV"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], node.inputs["Vector"])
        img.pack()
        return node

    skin = bpy.data.materials.new("mat_skin")
    bsdf = principled(skin)
    texdir = os.path.join(ROOT, "textures", "out")
    albedo = tex_node(skin, os.path.join(texdir, "skin-albedo-tile.png"), "sRGB")
    skin.node_tree.links.new(albedo.outputs["Color"], bsdf.inputs["Base Color"])
    normal_tex = tex_node(skin, os.path.join(texdir, "skin-normal.png"), "Non-Color")
    nmap = skin.node_tree.nodes.new("ShaderNodeNormalMap")
    nmap.inputs["Strength"].default_value = 0.45
    skin.node_tree.links.new(normal_tex.outputs["Color"], nmap.inputs["Color"])
    skin.node_tree.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    rough_tex = tex_node(skin, os.path.join(texdir, "skin-roughness.png"), "Non-Color")
    skin.node_tree.links.new(rough_tex.outputs["Color"], bsdf.inputs["Roughness"])
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.6

    def plain_mat(name, rgb, rough, metallic=0.0):
        m = bpy.data.materials.new(name)
        b = principled(m)
        b.inputs["Base Color"].default_value = (*rgb, 1.0)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metallic
        return m

    jammer = plain_mat("mat_jammer", (0.015, 0.05, 0.16), 0.42)
    cap = plain_mat("mat_cap", (0.55, 0.15, 0.012), 0.35)
    goggle_mat = plain_mat("mat_goggle", (0.015, 0.045, 0.07), 0.22, metallic=0.0)

    swimmer = keep["Swimmer"][0]
    # Level-1 subdivision (weights/UV interpolated by Blender) before
    # cap/jammer face assignment: 4x finer material boundary (was a
    # visible zigzag across the forehead) and smoother fingers/toes.
    bpy.context.view_layer.objects.active = swimmer
    sub = swimmer.modifiers.new("SubdivFix62", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.ops.object.modifier_apply(modifier=sub.name)
    print("subdivided swimmer verts", len(swimmer.data.vertices),
          "polys", len(swimmer.data.polygons))
    # Shoulder weight smoothing (notch audit 2027-01-01): hard weight
    # transition pec/spine <-> upper_arm at the deltoid junction folds
    # into a groove when the arm circles overhead (shoulder triangle
    # stretch p95 2.3-2.5 all strokes). Laplacian-smooth only the
    # shoulder-region groups, same-side neighbours, then prune to
    # top-4 influences and renormalise.
    _sgroups = [g.name for g in swimmer.vertex_groups
                if any(k in g.name for k in
                       ("DEF-shoulder", "DEF-upper_arm", "DEF-breast",
                        "DEF-spine.003", "DEF-spine.004", "DEF-spine.005"))]
    _gidx = {swimmer.vertex_groups[n].index: n for n in _sgroups}
    _adj = defaultdict(set)
    for e in swimmer.data.edges:
        a, b = e.vertices
        _adj[a].add(b)
        _adj[b].add(a)
    _region = [v.index for v in swimmer.data.vertices
               if abs(v.co.x) > 0.07 and 1.28 < v.co.z < 1.70]
    _w = {}
    for vi in _region:
        _w[vi] = {g.group: g.weight for g in swimmer.data.vertices[vi].groups
                  if g.group in _gidx}
    for _it in range(2):  # agy: bounded, 2 passes factor 0.25
        _new = {}
        for vi in _region:
            sx = 1 if swimmer.data.vertices[vi].co.x > 0 else -1
            nb = [n for n in _adj[vi] if n in _w
                  and (1 if swimmer.data.vertices[n].co.x > 0 else -1) == sx]
            if not nb:
                _new[vi] = _w[vi]
                continue
            keys = set(_w[vi])
            for n in nb:
                keys |= set(_w[n])
            _new[vi] = {k: 0.75 * _w[vi].get(k, 0.0)
                        + 0.25 * sum(_w[n].get(k, 0.0) for n in nb) / len(nb)
                        for k in keys}
        _w = _new
    for vi in _region:
        v = swimmer.data.vertices[vi]
        other = {g.group: g.weight for g in v.groups if g.group not in _gidx}
        merged = dict(other)
        for k, val in _w[vi].items():
            if val > 0.02:
                merged[k] = val
        top = sorted(merged.items(), key=lambda kv: -kv[1])[:4]
        total = sum(val for _k, val in top) or 1.0
        for g in list(v.groups):
            swimmer.vertex_groups[g.group].remove([vi])
        for k, val in top:
            swimmer.vertex_groups[k].add([vi], val / total, "REPLACE")
    print("shoulder weight smoothing verts", len(_region), "groups", _sgroups)

    # Sacral midline weight smoothing (notch audit): x=0 waistband verts
    # had 0% DEF-thigh vs 12-38% at |x|=2-11cm, lagging 1.6cm into a
    # V-notch at breast hip flexion. Blend spine/pelvis/thigh groups
    # symmetrically across the midline.
    _sgroups2 = [g.name for g in swimmer.vertex_groups
                 if g.name in ("DEF-spine", "DEF-spine.001")
                 or g.name.startswith(("DEF-pelvis.", "DEF-thigh."))]
    _gidx2 = {swimmer.vertex_groups[n].index: n for n in _sgroups2}
    _region2 = [v.index for v in swimmer.data.vertices
                if abs(v.co.x) < 0.05 and v.co.y > 0.02
                and 1.02 < v.co.z < 1.19]
    _w2 = {vi: {g.group: g.weight
                for g in swimmer.data.vertices[vi].groups
                if g.group in _gidx2} for vi in _region2}
    for _it in range(3):
        _new2 = {}
        for vi in _region2:
            nb = [n for n in _adj[vi] if n in _w2]
            if not nb:
                _new2[vi] = _w2[vi]
                continue
            keys = set(_w2[vi])
            for n in nb:
                keys |= set(_w2[n])
            _new2[vi] = {k: 0.7 * _w2[vi].get(k, 0.0)
                         + 0.3 * sum(_w2[n].get(k, 0.0) for n in nb) / len(nb)
                         for k in keys}
        _w2 = _new2
    for vi in _region2:
        v = swimmer.data.vertices[vi]
        merged = {g.group: g.weight for g in v.groups
                  if g.group not in _gidx2}
        for k, val in _w2[vi].items():
            if val > 0.015:
                merged[k] = val
        top = sorted(merged.items(), key=lambda kv: -kv[1])[:4]
        total = sum(val for _k, val in top) or 1.0
        for g in list(v.groups):
            swimmer.vertex_groups[g.group].remove([vi])
        for k, val in top:
            swimmer.vertex_groups[k].add([vi], val / total, "REPLACE")
    print("sacral weight smoothing verts", len(_region2), "groups", _sgroups2)
    swimmer.data.materials.clear()
    for m in (skin, jammer, cap):
        swimmer.data.materials.append(m)
    face_counts = defaultdict(int)
    head_c = Vector((0.0, -0.055, 1.90))
    # fixfoot (2027-01-01): jammer/cap as smooth vertex-color SDF fields
    # instead of per-face material slots. Face-slot boundaries followed
    # 14.7 mm median mesh edges = sawtooth hem top+bottom, sleeve spikes
    # to z=1.157 above the waistband (hip step/notch), sacrum oval patch.
    # Signed distance (negative inside), smooth-union waist+sleeves fills
    # the hip wedge; color interpolates across triangles, no teeth.
    # Vertex colors are pre-divided by the skin albedo mean (linear
    # ~(0.60,0.34,0.21)) so jammer/cap keep their slot colours after the
    # texture multiply in three.js (diffuse = map x vertexColor).
    JAMMER_VC = (0.025, 0.147, 0.755)
    CAP_VC = (0.91, 0.44, 0.057)

    def smin(a, b, k=0.028):
        h = clamp01(0.5 + 0.5 * (b - a) / k)
        return b * (1.0 - h) + a * h - k * h * (1.0 - h)

    def jammer_d(c):
        # Racing jammer (audit 2027-01-01, agy Neon xhigh): front rise
        # LOW z1.105, back rise HIGH z1.147 (covers buttocks at peak
        # breaststroke hip flexion; previous front1.128/back1.098 was
        # inverted and read as trunks pulled up in backstroke), hem
        # t=0.73 hip->knee (z~0.733; previous 0.42 = briefs length).
        # Elliptical radial limit keeps hands at waist height uncoloured.
        # MUST match scripts/fixfoot/bake_sdf.py.
        top = (1.105 + 0.050 * smoothstep((c.y + 0.13) / 0.21)
               + 0.004 * math.exp(-((c.x / 0.04) ** 2))
               * (1.0 if c.y > 0 else 0.0))  # sacral lift, notch audit
        r = math.sqrt((c.x / 0.185) ** 2 + ((c.y + 0.01) / 0.145) ** 2)
        d_waist = max(c.z - top, 0.90 - c.z, (r - 1.28) * 0.15)
        d_sleeve = 1e9
        for sd in ("L", "R"):
            a, b = rest_head[f"thigh_{sd}"], rest_tail[f"thigh_{sd}"]
            ab = b - a
            t = (c - a).dot(ab) / ab.length_squared
            radial = (c - (a + ab * clamp01(t))).length
            d_sleeve = min(d_sleeve, max(radial - 0.115,
                                         (t - 0.73) * ab.length,
                                         (0.02 - t) * ab.length))
        return smin(d_waist, d_sleeve)

    def cap_d(c):
        # Swim cap with lateral ear-cup dip (audit 2027-01-01):
        # forehead z~1.916 clear of brows/goggles, ear edge z~1.837
        # (~65% ear coverage), nape z~1.831. MUST match bake_sdf.py.
        cap_z = (1.872 - 0.44 * (c.y - head_c.y)
                 - 0.038 * math.exp(-(((c.y + 0.025) / 0.036) ** 2))
                 * smoothstep((abs(c.x) - 0.060) / 0.020))
        return max(cap_z - c.z, (c - head_c).length - 0.175)

    if swimmer.data.color_attributes:
        swimmer.data.color_attributes.remove(swimmer.data.color_attributes.active)
    col_attr = swimmer.data.color_attributes.new(
        name="Col", type="FLOAT_COLOR", domain="POINT")
    mix_j = []
    for i, v in enumerate(swimmer.data.vertices):
        mj = smoothstep(-jammer_d(v.co) / 0.016 + 0.5)
        mc = smoothstep(-cap_d(v.co) / 0.012 + 0.5)
        mix_j.append(mj)
        col = tuple((1.0 - mj) * (1.0 - mc) + JAMMER_VC[k] * mj * (1.0 - mc)
                    + CAP_VC[k] * mc for k in range(3))
        col_attr.data[i].color = (*col, 1.0)
    swimmer.data.color_attributes.active_color = col_attr
    swimmer.data.color_attributes.render_color_index = \
        list(swimmer.data.color_attributes).index(col_attr)
    # skin material: albedo x vertex color (correct in .blend render;
    # glTF exporter emits COLOR_0 and three.js multiplies the same way)
    vcol = skin.node_tree.nodes.new("ShaderNodeVertexColor")
    vcol.layer_name = "Col"
    mixrgb = skin.node_tree.nodes.new("ShaderNodeMixRGB")
    mixrgb.blend_type = "MULTIPLY"
    mixrgb.inputs["Fac"].default_value = 1.0
    skin.node_tree.links.new(albedo.outputs["Color"], mixrgb.inputs["Color1"])
    skin.node_tree.links.new(vcol.outputs["Color"], mixrgb.inputs["Color2"])
    skin.node_tree.links.new(mixrgb.outputs["Color"], bsdf.inputs["Base Color"])
    for p in swimmer.data.polygons:
        p.material_index = 0
        mj = sum(mix_j[vi] for vi in p.vertices) / len(p.vertices)
        face_counts["jammer" if mj > 0.5 else "skin"] += 1
    goggles = keep["Goggles"][0]
    goggles.data.materials.clear()
    goggles.data.materials.append(goggle_mat)
    print("face material counts", dict(face_counts))

    # ---- goggle strap (audit 2027-01-01, agy Neon xhigh spec) ----
    # Upstream Goggles mesh is lenses only; from side/back it floated.
    # Tilted ribbon arc inside the Goggles object: anchors inside the
    # outer frame, rises over the temples/upper ear helix (ears protrude
    # to |x|0.095 at lens height, so a flat torus would slice them),
    # wraps the occiput with ~5mm clearance (absorbs DEF-spine.005
    # posterior skin lag). Rigid DEF-spine.006 weight like the lenses.
    # Own mat_strap slot: app forces /goggle/i materials metallic.
    strap_mat = plain_mat("mat_strap", (0.02, 0.03, 0.04), 0.38)
    goggles.data.materials.append(strap_mat)
    strap_slot = len(goggles.data.materials) - 1
    # centreline control points (x,y,z), right anchor -> occiput -> left
    ctrl = [(0.060, -0.145, 1.863), (0.084, -0.095, 1.878),
            (0.088, -0.040, 1.888), (0.082, 0.010, 1.886),
            (0.058, 0.045, 1.880), (0.000, 0.0595, 1.876),
            (-0.058, 0.045, 1.880), (-0.082, 0.010, 1.886),
            (-0.088, -0.040, 1.888), (-0.084, -0.095, 1.878),
            (-0.060, -0.145, 1.863)]
    # Catmull-Rom sample the centreline
    def catmull(p0, p1, p2, p3, t):
        t2, t3 = t * t, t * t * t
        return tuple(0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t
                            + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2
                            + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)
                     for i in range(3))
    centre = []
    ext = [ctrl[0]] + ctrl + [ctrl[-1]]
    for i in range(len(ext) - 3):
        for j in range(4):
            centre.append(catmull(ext[i], ext[i+1], ext[i+2], ext[i+3], j / 4.0))
    centre.append(ctrl[-1])
    # ribbon cross-section: 10mm tall (z), 2.5mm thick (radial, away
    # from head centre axis x=0,y=-0.055)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(goggles.data)
    head_axis = Vector((0.0, -0.055, 0.0))
    rings = []
    for cx, cy, cz in centre:
        radial = Vector((cx, cy, 0.0)) - head_axis
        radial.normalize()
        ring = []
        for dz, dr in ((0.005, 0.00125), (0.005, -0.00125),
                       (-0.005, -0.00125), (-0.005, 0.00125)):
            p = Vector((cx, cy, cz)) + radial * dr + Vector((0, 0, dz))
            ring.append(bm.verts.new(p))
        rings.append(ring)
    bm.verts.ensure_lookup_table()
    strap_faces = []
    for i in range(len(rings) - 1):
        for k in range(4):
            f = bm.faces.new((rings[i][k], rings[i][(k+1) % 4],
                              rings[i+1][(k+1) % 4], rings[i+1][k]))
            f.material_index = strap_slot
            f.smooth = True
            strap_faces.append(f)
    for ring in (rings[0], rings[-1]):  # end caps (hidden in frame)
        f = bm.faces.new(tuple(ring))
        f.material_index = strap_slot
    bm.to_mesh(goggles.data)
    bm.free()
    # rigid head weight for strap verts (appended after original verts)
    if "DEF-spine.006" not in goggles.vertex_groups:
        goggles.vertex_groups.new(name="DEF-spine.006")
    n_orig = len(goggles.data.vertices) - len(centre) * 4
    goggles.vertex_groups["DEF-spine.006"].add(
        list(range(n_orig, len(goggles.data.vertices))), 1.0, "REPLACE")
    print("goggle strap verts", len(centre) * 4, "faces", len(strap_faces) + 2)

    # ---- corrective + muscle morphs (shape keys) ----
    # Procedural displacement fields on the subdivided mesh: gaussian
    # region x vertex normal. Muscle morphs driven by design256 agy
    # activation curves; correctives driven by joint deviation angles
    # (glute/hip dent, shoulder armpit, ankle point). Weights baked per
    # frame into shape-key actions (glTF morph weight animation).
    swimmer.shape_key_add(name="Basis")
    MORPHS = []  # (name, centre, radius, amplitude)
    for sd, sgn in (("L", 1.0), ("R", -1.0)):
        MORPHS += [
            (f"delt_{sd}", (sgn * 0.20, -0.02, 1.55), 0.11, 0.007),
            (f"biceps_{sd}", (sgn * 0.24, -0.06, 1.38), 0.09, 0.006),
            (f"triceps_{sd}", (sgn * 0.24, 0.03, 1.38), 0.09, 0.006),
            (f"pec_{sd}", (sgn * 0.09, -0.11, 1.52), 0.10, 0.005),
            (f"lat_{sd}", (sgn * 0.15, 0.07, 1.42), 0.12, 0.006),
            (f"quad_{sd}", (sgn * 0.13, -0.07, 0.78), 0.13, 0.008),
            (f"calf_{sd}", (sgn * 0.18, 0.03, 0.38), 0.10, 0.007),
            (f"glute_{sd}", (sgn * 0.09, 0.08, 1.02), 0.11, 0.011),
            # notch audit 2027-01-01: shoulder_corr alone (8mm, centre
            # mid-deltoid) left a visible groove at the pec/deltoid and
            # lat/deltoid junctions (free229 R weight already 1.0).
            # Stronger centre + front/rear junction correctives, elbow
            # crease and front hip-crease (jammer waistband fold).
            (f"shoulder_corr_{sd}", (sgn * 0.175, -0.005, 1.495), 0.085, 0.009),
            (f"shoulder_front_{sd}", (sgn * 0.165, -0.085, 1.515), 0.080, 0.008),
            (f"shoulder_back_{sd}", (sgn * 0.175, 0.065, 1.525), 0.080, 0.008),
            (f"elbow_corr_{sd}", (sgn * 0.335, -0.01, 1.33), 0.065, 0.006),
            (f"hip_crease_{sd}", (sgn * 0.10, -0.10, 1.08), 0.08, 0.008),
            (f"ankle_corr_{sd}", (sgn * 0.21, -0.08, 0.06), 0.07, 0.004),
            # fine-v2 2027-01-01: extra muscle bellies + joint
            # correctives (forearm grip, trap, oblique, hamstring,
            # overhead armpit fill, knee front) driven below from
            # existing activation curves / joint deviation angles.
            (f"forearm_{sd}", (sgn * 0.43, -0.01, 1.22), 0.07, 0.005),
            (f"trap_{sd}", (sgn * 0.10, 0.05, 1.60), 0.09, 0.005),
            (f"oblique_{sd}", (sgn * 0.13, -0.06, 1.22), 0.09, 0.004),
            (f"hamstring_{sd}", (sgn * 0.14, 0.06, 0.72), 0.11, 0.006),
            (f"armpit_corr_{sd}", (sgn * 0.16, 0.0, 1.46), 0.07, 0.007),
            (f"knee_corr_{sd}", (sgn * 0.16, -0.06, 0.52), 0.07, 0.005),
        ]
    MORPHS.append(("abs", (0.0, -0.11, 1.28), 0.13, 0.004))
    swimmer.data.update()
    for mname, centre, radius, amp in MORPHS:
        sk = swimmer.shape_key_add(name=mname)
        cvec = Vector(centre)
        for i, v in enumerate(swimmer.data.vertices):
            d = (v.co - cvec).length
            if d < radius * 1.8:
                fall = math.exp(-((d / radius) ** 2))
                if amp * fall < 0.00015:
                    sk.data[i].co = v.co.copy()
                else:
                    sk.data[i].co = v.co + v.normal * (amp * fall)
            else:
                sk.data[i].co = v.co.copy()
    morph_names = [m[0] for m in MORPHS]
    print("morphs", len(morph_names), morph_names)
    design256 = json.load(open(os.path.join(ROOT, "design256.json"),
                               encoding="utf-8"))["strokes"]

    def activation(stroke, muscle, phase):
        pts = sorted((float(a) / 100.0, float(b))
                     for a, b in design256[stroke]["muscle_bulge"][muscle])
        # cyclic cosine interpolation between anchors
        ph = phase % 1.0
        ext = [(a - 1.0, b) for a, b in pts] + pts + [(a + 1.0, b) for a, b in pts]
        for (a0, b0), (a1, b1) in zip(ext, ext[1:]):
            if a0 <= ph < a1:
                u = (ph - a0) / max(a1 - a0, 1e-9)
                return b0 + (b1 - b0) * (0.5 - 0.5 * math.cos(math.pi * u))
        return pts[0][1]

    # ---- retarget four 256-frame actions ----
    joints = json.load(open(os.path.join(OUT, "joints62.json")))
    bone_defs = joints["bones"]  # name/parent/head-joint/tail-joint

    # rest joint positions (same joint names as joints62 tracks)
    RJ = {"pelvis": rest_head["pelvis"], "spine": rest_head["spine"],
          "chest": rest_head["chest"], "neckbase": rest_head["neck"],
          "head": rest_head["head"], "headtop": rest_tail["head"],
          "jaw": rest_head["jaw"], "chin": rest_tail["jaw"] + Vector((0, -0.02, -0.035))}
    for s in ("L", "R"):
        RJ[f"clav_{s}"] = rest_head[f"clavicle_{s}"]
        RJ[f"shoulder_{s}"] = rest_head[f"upperarm_{s}"]
        RJ[f"elbow_{s}"] = rest_head[f"forearm_{s}"]
        RJ[f"ua_mid_{s}"] = rest_head[f"upperarm_twist_{s}"]
        RJ[f"wrist_{s}"] = rest_head[f"hand_{s}"]
        RJ[f"fa_mid_{s}"] = rest_head[f"forearm_twist_{s}"]
        RJ[f"palm_{s}"] = (rest_head[f"hand_{s}"] + rest_tail[f"hand_{s}"]) / 2
        RJ[f"thumb_base_{s}"] = rest_head[f"thumb1_{s}"]
        RJ[f"thumb_mid_{s}"] = rest_head[f"thumb2_{s}"]
        RJ[f"thumb_tip_{s}"] = rest_tail[f"thumb2_{s}"]
        for f in ("index", "middle", "ring", "pinky"):
            RJ[f"{f}_base_{s}"] = rest_head[f"{f}1_{s}"]
            RJ[f"{f}_pip_{s}"] = rest_head[f"{f}2_{s}"]
            RJ[f"{f}_dip_{s}"] = rest_head[f"{f}3_{s}"]
            RJ[f"{f}_tip_{s}"] = rest_tail[f"{f}3_{s}"]
        RJ[f"hip_{s}"] = rest_head[f"thigh_{s}"]
        RJ[f"knee_{s}"] = rest_head[f"shin_{s}"]
        RJ[f"ankle_{s}"] = rest_head[f"foot_{s}"]
        RJ[f"foot_{s}"] = rest_tail[f"foot_{s}"]
        RJ[f"toe_center_{s}"] = rest_tail[f"foot_{s}"]
        RJ[f"toe_big_base_{s}"] = rest_head[f"toe_big1_{s}"]
        RJ[f"toe_big_mid_{s}"] = rest_head[f"toe_big2_{s}"]
        RJ[f"toe_big_tip_{s}"] = rest_tail[f"toe_big2_{s}"]
        for t in ("toe_second", "toes_mid", "toes_out"):
            RJ[f"{t}_base_{s}"] = rest_head[f"{t}_{s}"]
            RJ[f"{t}_tip_{s}"] = rest_tail[f"{t}_{s}"]

    def frame_matrix(d, r, prev_x=None, allow_flip=False):
        # fix62: temporal continuity. If the semantic ref degenerates
        # (near-parallel to dir) or flips sign, fall back to / align with
        # the previous frame's x axis instead of an arbitrary world axis
        # (old fallback flipped jaw/toes by up to 180 deg in one frame).
        y = d.normalized()
        x = r - y * r.dot(y)
        if x.length < 0.08 * max(r.length, 1e-9) and prev_x is not None:
            x = prev_x - y * prev_x.dot(y)
        if x.length < 1e-6:
            x = y.cross(Vector((0, 0, 1)))
            if x.length < 1e-6:
                x = y.cross(Vector((1, 0, 0)))
        x.normalize()
        # Sign-flip alignment ONLY for plane-normal refs (elbow/knee),
        # whose cross product legitimately reverses at full extension.
        # Signed semantic refs (facing, palm, chin-head) must never flip:
        # doing so twisted head/chest 180 deg in breast/fly (after1).
        if allow_flip and prev_x is not None:
            px = prev_x - y * prev_x.dot(y)
            if px.length > 1e-6 and x.dot(px.normalized()) < 0:
                x = -x
        z = x.cross(y)
        m = Matrix.Identity(3)
        m.col[0], m.col[1], m.col[2] = x, y, z
        return m

    def references(J, facing):
        """semantic reference vector per bone from a joint dict J."""
        refs = {}
        for bn in ("pelvis", "spine", "chest", "neck"):
            refs[bn] = facing
        refs["head"] = J["chin"] - J["head"]
        # jaw ref must NOT be chin-jaw: that is parallel to the jaw bone
        # direction itself, so the frame x axis was pure fallback noise
        # (180 deg single-frame flips, face stretch max 58x).
        refs["jaw"] = J["chin"] - J["head"]
        for s in ("L", "R"):
            refs[f"clavicle_{s}"] = facing
            ua = J[f"elbow_{s}"] - J[f"shoulder_{s}"]
            fa = J[f"wrist_{s}"] - J[f"elbow_{s}"]
            n = ua.cross(fa)
            if n.length < 0.02 * ua.length * fa.length:
                n = facing
            for bn in (f"upperarm_{s}", f"upperarm_twist_{s}", f"forearm_{s}", f"forearm_twist_{s}"):
                refs[bn] = n
            palm_n = (J[f"index_base_{s}"] - J[f"pinky_base_{s}"]).cross(
                J[f"middle_tip_{s}"] - J[f"wrist_{s}"])
            if palm_n.length < 1e-6:
                palm_n = facing
            refs[f"hand_{s}"] = palm_n
            refs[f"thumb1_{s}"] = palm_n
            refs[f"thumb2_{s}"] = palm_n
            for f in ("index", "middle", "ring", "pinky"):
                for i in (1, 2, 3):
                    refs[f"{f}{i}_{s}"] = palm_n
            th = J[f"knee_{s}"] - J[f"hip_{s}"]
            sn = J[f"ankle_{s}"] - J[f"knee_{s}"]
            kn = th.cross(sn)
            # fixfoot (2027-01-01): kn is a SIGNED anatomical axis (knee
            # flexion axis pointing to body-left for both legs, rest and
            # animated). Sign-normalize it to the body-left axis and fall
            # back to that axis (not facing, 90 deg off) when the knee is
            # straight. Unsigned kn + allow_flip seeded from the rest
            # world x locked a 180 deg roll per bone/stroke/side (one foot
            # sole-up, the other sole-down; toe groups twisted opposite).
            body_left = J["hip_L"] - J["hip_R"]
            if kn.dot(body_left) < 0:
                kn = -kn
            # smooth blend to pelvis-left as knee straightens (no pop)
            sin_k = kn.length / max(th.length * sn.length, 1e-9)
            w_k = smoothstep((sin_k - 0.087) / 0.222)
            kn = (kn.normalized() * w_k +
                  body_left.normalized() * (1.0 - w_k)) if kn.length > 1e-9 \
                else body_left
            refs[f"thigh_{s}"] = kn
            refs[f"shin_{s}"] = kn
            # foot/toe ref = knee-plane normal (lateral axis). Old ref
            # -shin_dir is parallel to the toe direction when the foot is
            # plantarflexed (streamline/kick), flipping toes_mid by 176 deg.
            for bn in (f"foot_{s}", f"toe_big1_{s}", f"toe_big2_{s}", f"toe_second_{s}",
                       f"toes_mid_{s}", f"toes_out_{s}"):
                refs[bn] = kn
        return refs

    rest_refs = references(RJ, Vector((0, -1, 0)))
    rest_frames = {}
    for bd in bone_defs:
        d = RJ[bd["tail"]] - RJ[bd["head"]]
        rest_frames[bd["name"]] = frame_matrix(d, rest_refs[bd["name"]])

    def axis_angle(axis, ang):
        return Matrix.Rotation(ang, 3, axis.normalized())

    def signed_angle(a, b, axis):
        a = a - axis * a.dot(axis)
        b = b - axis * b.dot(axis)
        if a.length < 1e-6 or b.length < 1e-6:
            return 0.0
        a.normalize(); b.normalize()
        return math.atan2(a.cross(b).dot(axis.normalized()),
                          max(-1.0, min(1.0, a.dot(b))))

    scene = bpy.context.scene
    scene.render.fps = 64
    scene.frame_start, scene.frame_end = 1, 257
    for ob, _ in keep.values():
        ob.hide_viewport = True  # speed up pose updates during bake

    parent_of = {bd["name"]: bd["parent"] for bd in bone_defs}
    order = [bd["name"] for bd in bone_defs]  # parents precede children
    # branch bones whose head is a rest offset from the parent head
    offset_bones = {"jaw": "head"}
    for s in ("L", "R"):
        offset_bones[f"clavicle_{s}"] = "chest"
        offset_bones[f"thigh_{s}"] = "pelvis"
        offset_bones[f"thumb1_{s}"] = f"hand_{s}"
        for f in ("index", "middle", "ring", "pinky"):
            offset_bones[f"{f}1_{s}"] = f"hand_{s}"
        for t in ("toe_big1", "toe_second", "toes_mid", "toes_out"):
            offset_bones[f"{t}_{s}"] = f"foot_{s}"

    # rest twist offsets (raw signed angles at rest; target deltas are
    # measured against these so pronation/shoulder-roll start from zero)
    def rest_twist_raw():
        out = {}
        rj_refs = references(RJ, Vector((0, -1, 0)))
        for s in ("L", "R"):
            fa_d = (RJ[f"wrist_{s}"] - RJ[f"elbow_{s}"]).normalized()
            ua_d = (RJ[f"elbow_{s}"] - RJ[f"shoulder_{s}"]).normalized()
            fa_x = frame_matrix(fa_d, rj_refs[f"forearm_{s}"]).col[0].copy()
            hand_d = (RJ[f"middle_base_{s}"] - RJ[f"wrist_{s}"]).normalized()
            hand_x = frame_matrix(hand_d, rj_refs[f"hand_{s}"]).col[0].copy()
            ua_x = frame_matrix(ua_d, rj_refs[f"upperarm_{s}"]).col[0].copy()
            face_x = frame_matrix(ua_d, Vector((0, -1, 0))).col[0].copy()
            out[f"fa_{s}"] = signed_angle(fa_x, hand_x, fa_d)
            out[f"ua_{s}"] = signed_angle(face_x, ua_x, ua_d)
        return out

    twist_rest = rest_twist_raw()

    def wrap_pi(a):
        return (a + math.pi) % (2.0 * math.pi) - math.pi

    def smooth_circular(vals, weights=(1, 2, 3, 2, 1)):
        n = len(vals)
        half = len(weights) // 2
        return [sum(w * vals[(i + k - half) % n]
                    for k, w in enumerate(weights)) / sum(weights)
                for i in range(n)]

    def unwrap_clamp_smooth(raw, rest0, clamp_deg):
        # Twist delta vs rest. The delta legitimately WINDS through
        # +-180 deg as the arm circles overhead, so any clamped-unwrap
        # form jumps at the loop closure (back upperarm step 24 deg).
        # Smooth the delta on the circle and return sin(delta): periodic
        # and continuous by construction; callers scale by amplitude.
        deltas = [wrap_pi(a - rest0) for a in raw]
        sins = smooth_circular([math.sin(d) for d in deltas])
        coss = smooth_circular([math.cos(d) for d in deltas])
        return [math.sin(math.atan2(sn, cs)) for sn, cs in zip(sins, coss)]

    # ---- DEF171 mapping from semantic deltas ----
    def def_semantic(n):
        """DEF bone -> (semantic_a, semantic_b, slerp_t) delta source."""
        if n == "DEF-spine":
            return ("pelvis", "pelvis", 0.0)
        if n == "DEF-spine.001":
            return ("spine", "spine", 0.0)
        if n == "DEF-spine.002":
            return ("spine", "chest", 0.5)
        if n == "DEF-spine.003":
            return ("chest", "chest", 0.0)
        if n == "DEF-spine.004":
            # distribute breathing yaw (was 0% here, ~85deg at .005/.006)
            return ("neck", "head", 0.25)
        if n == "DEF-spine.005":
            return ("neck", "head", 0.6)
        if n == "DEF-spine.006":
            return ("head", "head", 0.0)
        if n.startswith("DEF-pelvis."):
            # follow 15% of thigh swing (crotch stretch p95 3.34 breast)
            sd = n.rsplit(".", 1)[-1]
            return ("pelvis", f"thigh_{sd}", 0.15)
        if n.startswith("DEF-breast."):
            # pec/axillary fold follows clavicle elevation (was rigid
            # chest, tearing against upper_arm overhead)
            sd = n.rsplit(".", 1)[-1]
            return ("chest", f"clavicle_{sd}", 0.45)
        for sd in ("L", "R"):
            m = {
                f"DEF-shoulder.{sd}": (f"clavicle_{sd}",) * 2 + (0.0,),
                f"DEF-upper_arm.{sd}": (f"upperarm_{sd}",) * 2 + (0.0,),
                f"DEF-upper_arm.{sd}.001": (f"upperarm_twist_{sd}",) * 2 + (0.0,),
                f"DEF-forearm.{sd}": (f"forearm_{sd}",) * 2 + (0.0,),
                f"DEF-forearm.{sd}.001": (f"forearm_twist_{sd}",) * 2 + (0.0,),
                f"DEF-hand.{sd}": (f"hand_{sd}",) * 2 + (0.0,),
                f"DEF-thigh.{sd}": (f"thigh_{sd}",) * 2 + (0.0,),
                f"DEF-thigh.{sd}.001": (f"thigh_{sd}", f"thigh_{sd}", 0.0),  # was slerp to shin 0.35: mid-femur bend 41.8deg, ankle +18.8cm
                f"DEF-shin.{sd}": (f"shin_{sd}",) * 2 + (0.0,),
                f"DEF-shin.{sd}.001": (f"shin_{sd}", f"shin_{sd}", 0.0),  # was slerp to foot 0.30: mid-tibia bend
                f"DEF-foot.{sd}": (f"foot_{sd}",) * 2 + (0.0,),
                f"DEF-toe.{sd}": (f"foot_{sd}", f"toe_big1_{sd}", 0.7),
            }
            if n in m:
                return m[n]
            for f in ("index", "middle", "ring", "pinky"):
                for i in (1, 2, 3):
                    if n == f"DEF-f_{f}.0{i}.{sd}":
                        return (f"{f}{i}_{sd}",) * 2 + (0.0,)
            for i, sem in ((1, "thumb1"), (2, "thumb2"), (3, "thumb2")):
                if n == f"DEF-thumb.0{i}.{sd}":
                    return (f"{sem}_{sd}",) * 2 + (0.0,)
            if n.startswith("DEF-palm.") and n.endswith(f".{sd}"):
                return (f"hand_{sd}",) * 2 + (0.0,)
        jaw_like = ("DEF-jaw", "DEF-chin", "DEF-lip.B", "DEF-teeth.B",
                    "DEF-tongue")
        if any(n.startswith(pfx) for pfx in jaw_like):
            return ("jaw", "jaw", 0.0)
        return ("head", "head", 0.0)  # face/ear/eye/brow/lip.T rigid head

    def_map = {n: def_semantic(n) for n in def_order}

    def morph_weights(stroke, src, J, dirs):
        phase = src / 256.0
        alt = stroke in ("back", "free")
        w = {}
        muscle_of = {"delt": "deltoid", "biceps": "biceps",
                     "triceps": "triceps", "pec": "pectoral", "lat": "lat",
                     "quad": "quad", "calf": "calf"}
        for sd in ("L", "R"):
            ph = phase - 0.5 if (alt and sd == "R") else phase
            for mk, muscle in muscle_of.items():
                w[f"{mk}_{sd}"] = 0.9 * clamp01(
                    activation(stroke, muscle, ph))
            # notch audit sign fix: dirs["pelvis"] points headward,
            # thigh/resting upperarm point footward. Old trunk.dot()
            # pinned glute at 1.0 every frame and fired shoulder_corr
            # max with arm DOWN, off overhead. Deviation is measured
            # from the footward axis (-trunk): 0 streamline/arm-down,
            # ~63 breast hip flexion, ~175 arm overhead.
            trunk = dirs["pelvis"]
            hip_dev = math.degrees(math.acos(max(-1.0, min(1.0,
                (-trunk).dot(dirs[f"thigh_{sd}"])))))
            w[f"glute_{sd}"] = smoothstep((hip_dev - 20.0) / 45.0)
            w[f"hip_crease_{sd}"] = smoothstep((hip_dev - 25.0) / 40.0)
            sh_elev = math.degrees(math.acos(max(-1.0, min(1.0,
                (-trunk).dot(dirs[f"upperarm_{sd}"])))))
            _td = (J["neckbase"] - J["pelvis"]).normalized()
            _side = J["shoulder_R"] - J["shoulder_L"]
            _facing = _td.cross(_side)
            _facing = (_facing.normalized() if _facing.length > 1e-6
                       else Vector((0, 0, -1)))
            sh_ant = dirs[f"upperarm_{sd}"].dot(_facing)
            w[f"shoulder_corr_{sd}"] = smoothstep((sh_elev - 75.0) / 75.0)
            w[f"shoulder_front_{sd}"] = (smoothstep((sh_elev - 60.0) / 70.0)
                * smoothstep((sh_ant + 0.2) / 0.8))
            w[f"shoulder_back_{sd}"] = (smoothstep((sh_elev - 60.0) / 70.0)
                * smoothstep((-sh_ant + 0.2) / 0.8))
            el_ang = math.degrees(math.acos(max(-1.0, min(1.0,
                dirs[f"upperarm_{sd}"].dot(dirs[f"forearm_{sd}"])))))
            w[f"elbow_corr_{sd}"] = smoothstep((el_ang - 75.0) / 55.0)
            ank = math.degrees(math.acos(max(-1.0, min(1.0,
                dirs[f"shin_{sd}"].dot(dirs[f"foot_{sd}"])))))
            w[f"ankle_corr_{sd}"] = smoothstep((35.0 - ank) / 30.0)
            # fine-v2 weights: forearm grip follows biceps/triceps
            # co-contraction, trap follows deltoid, oblique follows
            # abs, hamstring opposes quad (knee flexion), armpit
            # fill only near overhead, knee front on flexion.
            w[f"forearm_{sd}"] = 0.85 * clamp01(0.5 * (
                activation(stroke, "biceps", ph) +
                activation(stroke, "triceps", ph)))
            w[f"trap_{sd}"] = 0.8 * clamp01(
                activation(stroke, "deltoid", ph))
            w[f"oblique_{sd}"] = 0.8 * clamp01(
                activation(stroke, "abs", phase))
            knee_ang = math.degrees(math.acos(max(-1.0, min(1.0,
                dirs[f"thigh_{sd}"].dot(dirs[f"shin_{sd}"])))))
            w[f"hamstring_{sd}"] = smoothstep((knee_ang - 25.0) / 55.0)
            w[f"knee_corr_{sd}"] = smoothstep((knee_ang - 30.0) / 60.0)
            w[f"armpit_corr_{sd}"] = smoothstep((sh_elev - 110.0) / 55.0)
        w["abs"] = 0.9 * clamp01(activation(stroke, "abs", phase))
        return [w[n] for n in morph_names]

    for stroke in ("breast", "back", "fly", "free"):
        track = joints["tracks"][stroke]
        # ---- pass 1: joints, refs (circular-smoothed), dirs, frames ----
        frames_J, frames_facing, frames_refs_raw = [], [], []
        for fi in range(256):
            J = {}
            for jname, frames in track.items():
                x, y, z = frames[fi]  # GLB: x swim, y up, z side (L negative)
                J[jname] = Vector((x, -z, y))  # -> Blender prone space
            trunk_d = (J["neckbase"] - J["pelvis"]).normalized()
            side = J["shoulder_R"] - J["shoulder_L"]
            facing = trunk_d.cross(side)
            if facing.length < 1e-6:
                facing = Vector((0, 0, -1))
            facing.normalize()
            frames_J.append(J)
            frames_facing.append(facing)
            frames_refs_raw.append(references(J, facing))
        # circular smoothing of noisy semantic refs (palm normal steps up
        # to 33 deg/frame in free; elbow/knee/head refs similar)
        smooth_bones = {"head", "jaw", "pelvis", "spine", "chest", "neck"}
        for s in ("L", "R"):
            smooth_bones |= {f"clavicle_{s}", f"upperarm_{s}", f"upperarm_twist_{s}",
                             f"forearm_{s}", f"forearm_twist_{s}", f"hand_{s}",
                             f"thumb1_{s}", f"thumb2_{s}", f"thigh_{s}", f"shin_{s}",
                             f"foot_{s}", f"toe_big1_{s}", f"toe_big2_{s}",
                             f"toe_second_{s}", f"toes_mid_{s}", f"toes_out_{s}"}
            for f in ("index", "middle", "ring", "pinky"):
                smooth_bones |= {f"{f}{i}_{s}" for i in (1, 2, 3)}
        frames_refs = []
        for fi in range(256):
            refs = {}
            for bn in order:
                if bn not in smooth_bones:
                    refs[bn] = frames_refs_raw[fi][bn]
                    continue
                center = frames_refs_raw[fi][bn].normalized()
                acc = Vector((0, 0, 0))
                palm = any(k in bn for k in ("hand", "thumb", "index",
                                             "middle", "ring", "pinky"))
                win = (1, 3, 6, 7, 6, 3, 1) if palm else (1, 2, 3, 2, 1)
                half = len(win) // 2
                for k, w in enumerate(win):
                    r = frames_refs_raw[(fi + k - half) % 256][bn].normalized()
                    if r.dot(center) < 0:
                        r = -r
                    acc += r * w
                refs[bn] = acc.normalized() if acc.length > 1e-9 else center
            frames_refs.append(refs)
        # dirs + frames with temporal continuity (two cycles so the loop
        # closure frame inherits the correct prev_x)
        frames_dirs, frames_ft = [None] * 256, [None] * 256
        prev_x = {bn: rest_frames[bn].col[0].copy() for bn in order}
        for cycle in range(2):
            for fi in range(256):
                J, refs = frames_J[fi], frames_refs[fi]
                trunk_d = (J["neckbase"] - J["pelvis"]).normalized()
                side = (J["shoulder_R"] - J["shoulder_L"]).normalized()
                dirs, fts = {}, {}
                for bd in bone_defs:
                    bn = bd["name"]
                    d = J[bd["tail"]] - J[bd["head"]]
                    dirs[bn] = d.normalized() if d.length > 1e-9 else Vector((1, 0, 0))
                for s in ("L", "R"):
                    # clavicle target dir (chest->deltoid centroid) sits a
                    # constant ~27 deg off the rest lateral direction;
                    # blend toward the trunk lateral axis
                    lat = -side if s == "L" else side
                    lat = (lat - trunk_d * lat.dot(trunk_d)).normalized()
                    dirs[f"clavicle_{s}"] = (lat * 0.8 + dirs[f"clavicle_{s}"] * 0.2).normalized()
                # ---- feet waterline constraint (notch audit 2027-01-01)
                # Source kick curves + DEF bone-length amplification
                # (thigh .474/shin .504 vs source .42/.42) put whole feet
                # above water: fly mesh +44cm, breast +20cm, free +28cm.
                # Predict GLB knee/ankle/toe bone heights (Blender z =
                # waterline 0) from dirs x DEF lengths and rotate the
                # leg chain down (distal joint angles preserved) to soft
                # caps: knee/ankle bones submerged, toe bone breast
                # -6cm (feet fully under), fly -2cm (light touch),
                # free -1cm, back -2cm. Mesh extends ~4-5cm above toe/
                # ankle bones. Downbeat depth and timing untouched.
                toe_cap = {"breast": -0.11, "fly": -0.04,
                           "free": -0.03, "back": -0.04}[stroke]
                def soft_target(pred, cap, s=0.02):
                    return cap - s * math.log1p(math.exp(
                        max(-30.0, min(30.0, (cap - pred) / s))))
                def lower_chain(chain, primary, delta, length):
                    """Lower primary dir.z to drop its endpoint by delta;
                    same dir.z shift on distal chain (angles preserved).
                    Returns actual drop achieved."""
                    if delta <= 0:
                        return 0.0
                    d0 = dirs[primary].z
                    d1 = max(d0 - delta / length, -0.98)
                    shift = d1 - d0
                    for bn in chain:
                        v = dirs[bn].copy()
                        v.z = max(v.z + shift, -0.99)
                        xy = math.sqrt(max(1.0 - v.z * v.z, 1e-6))
                        cur = math.sqrt(max(v.x * v.x + v.y * v.y, 1e-9))
                        v.x *= xy / cur
                        v.y *= xy / cur
                        dirs[bn] = v.normalized()
                    return length * (d0 - d1)
                for s in ("L", "R"):
                    toes = [f"toe_big1_{s}", f"toe_big2_{s}",
                            f"toe_second_{s}", f"toes_mid_{s}",
                            f"toes_out_{s}"]
                    lt = rest_len[f"thigh_{s}"]
                    ls = rest_len[f"shin_{s}"]
                    lf = rest_len[f"foot_{s}"]
                    for _pass in range(4):
                        hip_z = J[f"hip_{s}"].z
                        knee_z = hip_z + lt * dirs[f"thigh_{s}"].z
                        ankle_z = knee_z + ls * dirs[f"shin_{s}"].z
                        toe_z = ankle_z + lf * dirs[f"foot_{s}"].z
                        # knee cap via thigh (whole leg follows)
                        drop = knee_z - soft_target(knee_z, -0.10)
                        if knee_z > -0.11 and drop > 0.001:
                            lower_chain([f"thigh_{s}", f"shin_{s}",
                                         f"foot_{s}"] + toes,
                                        f"thigh_{s}", drop, lt)
                            continue
                        # ankle cap via shin, then thigh
                        drop = ankle_z - soft_target(ankle_z, -0.055)
                        if ankle_z > -0.065 and drop > 0.001:
                            got = lower_chain([f"shin_{s}", f"foot_{s}"]
                                              + toes, f"shin_{s}", drop, ls)
                            if drop - got > 0.001:
                                lower_chain([f"thigh_{s}", f"shin_{s}",
                                             f"foot_{s}"] + toes,
                                            f"thigh_{s}", drop - got, lt)
                            continue
                        # toe cap via foot, then shin, then thigh
                        drop = toe_z - soft_target(toe_z, toe_cap)
                        if toe_z > toe_cap - 0.01 and drop > 0.001:
                            got = lower_chain([f"foot_{s}"] + toes,
                                              f"foot_{s}", drop, lf)
                            if drop - got > 0.001:
                                got += lower_chain(
                                    [f"shin_{s}", f"foot_{s}"] + toes,
                                    f"shin_{s}", drop - got, ls)
                            if drop - got > 0.001:
                                lower_chain([f"thigh_{s}", f"shin_{s}",
                                             f"foot_{s}"] + toes,
                                            f"thigh_{s}", drop - got, lt)
                            continue
                        break
                for bn in order:
                    # fixfoot: leg/foot/toe refs are signed anatomical
                    # axes now; flipping x to match prev_x (seeded from
                    # rest world axes) was the 180 deg roll lock-in.
                    # notch audit: allow_flip on arms seeded from rest
                    # locked a 180 deg roll (free R twist +149 deg at
                    # f229, back +141 deg) - ua x fa is already a
                    # continuous signed axis (step <=7.2 deg/frame).
                    allow_flip = False
                    fts[bn] = frame_matrix(dirs[bn], refs[bn], prev_x[bn],
                                           allow_flip=allow_flip)
                    prev_x[bn] = fts[bn].col[0].copy()
                if cycle == 1:
                    frames_dirs[fi], frames_ft[fi] = dirs, fts
        # twist deltas + jaw opening, unwrapped/clamped/smoothed
        twist_fa, twist_ua = {}, {}
        for s in ("L", "R"):
            raw_fa, raw_ua = [], []
            for fi in range(256):
                dirs, fts = frames_dirs[fi], frames_ft[fi]
                raw_fa.append(signed_angle(fts[f"forearm_{s}"].col[0].copy(),
                                           fts[f"hand_{s}"].col[0].copy(),
                                           dirs[f"forearm_{s}"]))
                face_x = frame_matrix(dirs[f"upperarm_{s}"],
                                      frames_facing[fi]).col[0].copy()
                raw_ua.append(signed_angle(face_x,
                                           fts[f"upperarm_{s}"].col[0].copy(),
                                           dirs[f"upperarm_{s}"]))
            twist_fa[s] = unwrap_clamp_smooth(raw_fa, twist_rest[f"fa_{s}"], 80)
            twist_ua[s] = unwrap_clamp_smooth(raw_ua, twist_rest[f"ua_{s}"], 80)
            print(stroke, s, "twist sin fa",
                  round(min(twist_fa[s]), 2), round(max(twist_fa[s]), 2),
                  "ua", round(min(twist_ua[s]), 2), round(max(twist_ua[s]), 2))
        jaw_open_raw = []
        for fi in range(256):
            hd = frames_dirs[fi]["head"]
            jd = frames_dirs[fi]["jaw"]
            ang = math.degrees(math.acos(max(-1.0, min(1.0, hd.dot(jd)))))
            # target head-jaw angle sits ~137 deg (definition offset vs
            # rest 83 deg); only its variation is mouth opening
            jaw_open_raw.append(math.radians(max(0.0, min(12.0, (ang - 136.5) * 2.2))))
        jaw_open = smooth_circular(jaw_open_raw)
        # ---- pass 2: rotations, FK heads, basis ----
        basis = {bn: [] for bn in order}
        def_basis = {bn: [] for bn in def_order}
        morph_w = []
        for fi in range(257):
            src = fi % 256
            J, dirs, fts = frames_J[src], frames_dirs[src], frames_ft[src]
            rots = {bn: fts[bn] @ rest_frames[bn].transposed()
                    @ rest_matrix[bn].to_3x3() for bn in order}
            for s in ("L", "R"):
                # twist distribution along the segment: proximal skin
                # follows the parent joint less, distal skin more (agy
                # review: counter-rotating only the distal twist bone
                # inverts the distribution)
                rots[f"forearm_{s}"] = axis_angle(
                    dirs[f"forearm_{s}"], math.radians(12) * twist_fa[s][src]) @ rots[f"forearm_{s}"]
                rots[f"forearm_twist_{s}"] = axis_angle(
                    dirs[f"forearm_{s}"], math.radians(44) * twist_fa[s][src]) @ rots[f"forearm_twist_{s}"]
                rots[f"upperarm_{s}"] = axis_angle(
                    dirs[f"upperarm_{s}"], -math.radians(32) * twist_ua[s][src]) @ rots[f"upperarm_{s}"]
                rots[f"upperarm_twist_{s}"] = axis_angle(
                    dirs[f"upperarm_{s}"], -math.radians(9) * twist_ua[s][src]) @ rots[f"upperarm_twist_{s}"]
            # jaw follows the head rigidly + small opening rotation; the
            # absolute jaw direction target is definitionally offset by
            # ~54 deg from the rest jaw bone and must not be FK'd directly
            delta_head = rots["head"] @ rest_matrix["head"].to_3x3().transposed()
            jaw_axis = fts["head"].col[2].copy()
            rots["jaw"] = axis_angle(jaw_axis, -jaw_open[src]) @ delta_head \
                @ rest_matrix["jaw"].to_3x3()
            # FK head positions (model bone lengths preserved). Offset
            # bones: rotate the rest offset by the parent DELTA rotation
            # (rots[p] alone re-applies the parent rest orientation and
            # displaced finger bases by 17 cm, toe bases by 28 cm).
            heads = {}
            for bn in order:
                if bn == "pelvis":
                    heads[bn] = J["pelvis"].copy()
                elif bn in offset_bones:
                    p = offset_bones[bn]
                    delta_p = rots[p] @ rest_matrix[p].to_3x3().transposed()
                    heads[bn] = heads[p] + delta_p @ (rest_head[bn] - rest_head[p])
                elif bn.endswith("_twist_L") or bn.endswith("_twist_R"):
                    p = parent_of[bn]
                    heads[bn] = heads[p] + dirs[p] * (rest_len[p] * 0.5)
                else:
                    p = parent_of[bn]
                    heads[bn] = heads[p] + dirs[p] * rest_len[p]
            # matrix_basis mathematically (setting pb.matrix bone-by-bone
            # reads stale parent pose matrices and corrupts the basis):
            # pose = parent_pose @ (parent_rest^-1 @ rest) @ basis
            pose_m = {bn: Matrix.Translation(heads[bn]) @ rots[bn].to_4x4() for bn in order}
            for bn in order:
                p = parent_of[bn]
                if p:
                    basis_m = (rest_matrix[p].inverted() @ rest_matrix[bn]).inverted() \
                        @ pose_m[p].inverted() @ pose_m[bn]
                else:
                    basis_m = rest_matrix[bn].inverted() @ pose_m[bn]
                loc, quat, _scale = basis_m.decompose()
                if basis[bn] and sum(a * b for a, b in zip(quat, basis[bn][-1][1])) < 0:
                    quat = -quat
                basis[bn].append((tuple(loc), tuple(quat)))
            # DEF171 pose from semantic deltas (segment slerp distribution)
            deltas = {bn: rots[bn] @ rest_matrix[bn].to_3x3().transposed()
                      for bn in order}
            def_delta, def_heads, def_rots = {}, {}, {}
            for bn in def_order:
                sa, sb, tt = def_map[bn]
                if tt == 0.0:
                    def_delta[bn] = deltas[sa]
                else:
                    qa = deltas[sa].to_quaternion()
                    qb = deltas[sb].to_quaternion()
                    def_delta[bn] = qa.slerp(qb, tt).to_matrix()
                par = def_parent[bn]
                if par is None:
                    def_heads[bn] = J["pelvis"].copy()
                else:
                    def_heads[bn] = def_heads[par] + def_delta[par] @ \
                        (def_rest_head[bn] - def_rest_head[par])
                def_rots[bn] = def_delta[bn] @ def_rest_matrix[bn].to_3x3()
            def_pose = {bn: Matrix.Translation(def_heads[bn]) @
                        def_rots[bn].to_4x4() for bn in def_order}
            for bn in def_order:
                par = def_parent[bn]
                if par:
                    bm = (def_rest_matrix[par].inverted() @
                          def_rest_matrix[bn]).inverted() @ \
                        def_pose[par].inverted() @ def_pose[bn]
                else:
                    bm = def_rest_matrix[bn].inverted() @ def_pose[bn]
                loc, quat, _sc = bm.decompose()
                if def_basis[bn] and sum(
                        a * b for a, b in zip(quat, def_basis[bn][-1][1])) < 0:
                    quat = -quat
                def_basis[bn].append((tuple(loc), tuple(quat)))
            morph_w.append(morph_weights(stroke, src, J, dirs))
        # curve-quality pass (Swim3D original freestyle reference):
        # circular quaternion smoothing of DEF basis + morph weights,
        # rhythm/phase unchanged, jerk reduced. Closure frame = frame 0.
        from mathutils import Quaternion
        for bn in def_order:
            quats = [Quaternion(def_basis[bn][i][1]) for i in range(256)]
            sm = []
            for i in range(256):
                acc = Quaternion((0.0, 0.0, 0.0, 0.0))
                for k, wt in ((-2, 1), (-1, 2), (0, 3), (1, 2), (2, 1)):
                    q = quats[(i + k) % 256].copy()
                    if q.dot(quats[i]) < 0:
                        q = -q
                    acc = Quaternion(tuple(a + wt * b for a, b in zip(acc, q)))
                acc.normalize()
                sm.append(acc)
            for i in range(256):
                def_basis[bn][i] = (def_basis[bn][i][0], tuple(sm[i]))
            def_basis[bn][256] = def_basis[bn][0]
        for mi in range(len(morph_names)):
            vals = smooth_circular([morph_w[i][mi] for i in range(256)])
            for i in range(256):
                morph_w[i][mi] = vals[i]
            morph_w[256][mi] = morph_w[0][mi]
        action = bpy.data.actions.new(stroke)
        for bn in def_order:
            for idx in range(3):
                fc = action.fcurves.new(f'pose.bones["{bn}"].location', index=idx)
                fc.keyframe_points.add(257)
                co = []
                for fi in range(257):
                    co += [fi + 1, def_basis[bn][fi][0][idx]]
                fc.keyframe_points.foreach_set("co", co)
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
            for idx in range(4):
                fc = action.fcurves.new(f'pose.bones["{bn}"].rotation_quaternion', index=idx)
                fc.keyframe_points.add(257)
                co = []
                for fi in range(257):
                    co += [fi + 1, def_basis[bn][fi][1][idx]]
                fc.keyframe_points.foreach_set("co", co)
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
        action.use_fake_user = True
        # shape-key action, same name (exporter merges morph weights)
        sk_action = bpy.data.actions.new(stroke)
        for mi, mname in enumerate(morph_names):
            fc = sk_action.fcurves.new(f'key_blocks["{mname}"].value')
            fc.keyframe_points.add(257)
            co = []
            for fi in range(257):
                co += [fi + 1, morph_w[fi][mi]]
            fc.keyframe_points.foreach_set("co", co)
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
        sk_action.use_fake_user = True
        print("action", stroke, "DEF fcurves", len(action.fcurves),
              "morph fcurves", len(sk_action.fcurves))
    for ob, _ in keep.values():
        ob.hide_viewport = False
    if not arm.animation_data:
        arm.animation_data_create()
    # NLA tracks so the glTF exporter emits all four actions as clips.
    # Two actions share each stroke name (DEF pose + shape keys);
    # pick them apart by fcurve data paths.
    pose_actions, sk_actions = {}, {}
    for act in bpy.data.actions:
        base = act.name.split(".")[0]
        if base in ("breast", "back", "fly", "free"):
            if any(fc.data_path.startswith("key_blocks") for fc in act.fcurves):
                sk_actions[base] = act
            else:
                pose_actions[base] = act
    for stroke in ("breast", "back", "fly", "free"):
        track = arm.animation_data.nla_tracks.new()
        track.name = stroke
        strip = track.strips.new(stroke, 1, pose_actions[stroke])
        strip.frame_start, strip.frame_end = 1, 257
    arm.animation_data.action = None
    sk = swimmer.data.shape_keys
    if not sk.animation_data:
        sk.animation_data_create()
    for stroke in ("breast", "back", "fly", "free"):
        track = sk.animation_data.nla_tracks.new()
        track.name = stroke
        strip = track.strips.new(stroke, 1, sk_actions[stroke])
        strip.frame_start, strip.frame_end = 1, 257
    sk.animation_data.action = None

    # ---- license notice + save corresponding source ----
    txt = bpy.data.texts.new("LICENSE_NOTICE")
    txt.write(LICENSE_NOTICE)
    arm["license"] = "LGPL-2.1 (Swim3D by Rene/rene78); base mesh CC BY 4.0 (angelaxiotis)"
    bpy.ops.outliner.orphans_purge(do_local_ids=True, do_linked_ids=True, do_recursive=True)
    blend_path = os.path.join(OUT, "Swimmer-fullDEF.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path, compress=True)
    print("saved", blend_path, os.path.getsize(blend_path))

    # ---- export GLB ----
    glb_path = os.path.join(OUT, "swim-full.glb")
    for ob in bpy.data.objects:
        ob.select_set(ob.name in ("Swimmer", "Goggles") or ob is arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(
        filepath=glb_path, export_format="GLB", use_selection=True,
        export_animations=True, export_animation_mode="NLA_TRACKS", export_anim_slide_to_zero=True,
        export_anim_single_armature=True, export_optimize_animation_size=True, export_optimize_animation_keep_anim_armature=False,
        export_yup=True, export_skins=True, export_all_influences=False,
        export_vertex_color="ACTIVE", export_morph_normal=False,
        export_image_format="WEBP", export_image_quality=82,
        export_copyright="Swim3D by Rene (rene78), LGPL-2.1; base mesh by angelaxiotis, CC BY 4.0. Modified 2026-12-31/2027-01-01: full Rigify DEF rig (171 deform joints), four 256-frame stroke animations, corrective/muscle morphs, skin textures, jammer/cap SDF audit fix, goggle strap.",
    )
    print("exported", glb_path, os.path.getsize(glb_path))

    build_report = {
        "bones": len(def_order), "bone_names": def_order,
        "rigify_total_bones": len(old_rig.data.bones),
        "morphs": morph_names,
        "meshes": {n: {"verts": len(o.data.vertices), "polys": len(o.data.polygons)}
                   for n, (o, _) in keep.items()},
        "weights": weight_stats, "face_material_counts": dict(face_counts),
        "actions": {s: {"frames": 257, "fps": 64, "duration_s": 4.0}
                    for s in ("breast", "back", "fly", "free")},
        "glb_bytes": os.path.getsize(glb_path),
        "blend_bytes": os.path.getsize(blend_path),
    }
    with open(os.path.join(OUT, "swim-full-report.json"), "w") as f:
        json.dump(build_report, f, indent=1, ensure_ascii=False)
    print("BUILD OK", json.dumps({k: build_report[k] for k in ("bones", "glb_bytes", "blend_bytes")}))


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if "--build" in argv:
        build()
    else:
        inspect()
