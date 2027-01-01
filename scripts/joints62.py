#!/usr/bin/env python3
"""Extract 62-bone joint tracks from pose-meta256.json part transforms.

Bones (62): trunk/head 6 (pelvis, spine, chest, neck, head, jaw)
+ per side arm 20 (clavicle, upperarm, upperarm_twist, forearm,
  forearm_twist, hand, thumb x2, index/middle/ring/pinky x3)
+ per side leg 8 (thigh, shin, foot, toe_big x2, toe_second,
  toes_mid, toes_out).  6 + 40 + 16 = 62.
Output: organic/joints62.json (GLB Y-up coords: x swim, y up, z side;
converted from Sculta (x, y_left, z_up) via (x, z, -y)).
Joint positions are derived from part centroids / knuckle spheres;
finger/toe segment endpoints are extrapolated from segment midpoints.
"""
import json, os
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def C(parts, name):
    tr = parts[name]
    c = tr.get("c") or tr.get("mid")
    x, y, z = c
    return np.array([x, z, -y])  # Sculta -> GLB Y-up


def joints_of(parts):
    J = {}
    J["pelvis"] = C(parts, "pelvis")
    J["spine"] = C(parts, "abdomen")
    J["chest"] = C(parts, "chest")
    J["neckbase"] = (C(parts, "chest") + C(parts, "neck")) / 2
    J["head"] = C(parts, "head")
    # head local frame columns (side, up, face) in Sculta coords (gen256 hf)
    u = np.array(parts["head"]["frame"][1])
    u_glb = np.array([u[0], u[2], -u[1]])
    J["headtop"] = J["head"] + u_glb / max(np.linalg.norm(u_glb), 1e-9) * 0.11
    J["jaw"] = C(parts, "jaw")
    J["chin"] = C(parts, "chin")
    for s in ("L", "R"):
        sh = C(parts, f"deltoid_{s}")
        J[f"clav_{s}"] = J["chest"] + (sh - J["chest"]) * 0.30
        J[f"shoulder_{s}"] = sh
        J[f"elbow_{s}"] = C(parts, f"elbow_{s}")
        J[f"ua_mid_{s}"] = (sh + J[f"elbow_{s}"]) / 2
        J[f"wrist_{s}"] = C(parts, f"wrist_{s}")
        J[f"fa_mid_{s}"] = (J[f"elbow_{s}"] + J[f"wrist_{s}"]) / 2
        J[f"palm_{s}"] = C(parts, f"palm_{s}")
        # thumb: base ~ thenar, joint = knuckle, tip extrapolated
        kn = C(parts, f"knuckle_{s}_thumb")
        J[f"thumb_base_{s}"] = C(parts, f"thenar_{s}")
        J[f"thumb_mid_{s}"] = kn
        J[f"thumb_tip_{s}"] = 2 * C(parts, f"finger_{s}_thumb2") - kn
        for f in ("index", "middle", "ring", "pinky"):
            k1 = C(parts, f"knuckle_{s}_{f}1")
            k2 = C(parts, f"knuckle_{s}_{f}2")
            J[f"{f}_base_{s}"] = 2 * C(parts, f"finger_{s}_{f}1") - k1
            J[f"{f}_pip_{s}"] = k1
            J[f"{f}_dip_{s}"] = k2
            J[f"{f}_tip_{s}"] = 2 * C(parts, f"finger_{s}_{f}3") - k2
        J[f"knee_{s}"] = C(parts, f"knee_{s}")
        # hip joint: extrapolate from thigh capsule axis, thigh length 0.42 m
        _dir = J[f"knee_{s}"] - C(parts, f"thigh_{s}")
        J[f"hip_{s}"] = J[f"knee_{s}"] - _dir / max(np.linalg.norm(_dir), 1e-9) * 0.42
        J[f"ankle_{s}"] = C(parts, f"ankle_{s}")
        J[f"foot_{s}"] = C(parts, f"foot_{s}")
        for toe, tag in (("big", "big"), ("second", "second")):
            m1 = C(parts, f"toe_{s}_{toe}1")
            m2 = C(parts, f"toe_{s}_{toe}2")
            mid = (m1 + m2) / 2
            J[f"toe_{tag}_base_{s}"] = 2 * m1 - mid
            J[f"toe_{tag}_mid_{s}"] = mid
            J[f"toe_{tag}_tip_{s}"] = 2 * m2 - mid
        for tag, toes in (("mid", ("third", "fourth")), ("out", ("little",))):
            bases, tips = [], []
            for toe in toes:
                m1 = C(parts, f"toe_{s}_{toe}1")
                m2 = C(parts, f"toe_{s}_{toe}2")
                mid = (m1 + m2) / 2
                bases.append(2 * m1 - mid)
                tips.append(2 * m2 - mid)
            J[f"toes_{tag}_base_{s}"] = np.mean(bases, axis=0)
            J[f"toes_{tag}_tip_{s}"] = np.mean(tips, axis=0)
        # fixfoot (2027-01-01): source toe row is mirrored in foot-local
        # space (gen256 dorsal sign: big toe generated LATERAL, little toe
        # medial, all strokes/phases). Reflect every toe joint across the
        # foot sagittal plane (through toe-base centre, normal = toe-row
        # axis) so big toe is medial; lengths/curl preserved, splay mirrored.
        _bases = [J[f"{t}_base_{s}"] for t in
                  ("toe_big", "toe_second", "toes_mid", "toes_out")]
        _c = np.mean(_bases, axis=0)
        _n = _bases[3] - _bases[0]
        _n = _n / max(np.linalg.norm(_n), 1e-9)
        for _k in list(J):
            if _k.startswith(("toe_", "toes_")) and _k.endswith(f"_{s}"):
                J[_k] = J[_k] - 2.0 * float((J[_k] - _c) @ _n) * _n
        J[f"toe_center_{s}"] = _c
    return J


def bone_list():
    B = [  # (name, parent, head_joint, tail_joint)
        ("pelvis", None, "pelvis", "spine"),
        ("spine", "pelvis", "spine", "chest"),
        ("chest", "spine", "chest", "neckbase"),
        ("neck", "chest", "neckbase", "head"),
        ("head", "neck", "head", "headtop"),
        ("jaw", "head", "jaw", "chin"),
    ]
    for s in ("L", "R"):
        B += [
            (f"clavicle_{s}", "chest", f"clav_{s}", f"shoulder_{s}"),
            (f"upperarm_{s}", f"clavicle_{s}", f"shoulder_{s}", f"elbow_{s}"),
            (f"upperarm_twist_{s}", f"upperarm_{s}", f"ua_mid_{s}", f"elbow_{s}"),
            (f"forearm_{s}", f"upperarm_{s}", f"elbow_{s}", f"wrist_{s}"),
            (f"forearm_twist_{s}", f"forearm_{s}", f"fa_mid_{s}", f"wrist_{s}"),
            (f"hand_{s}", f"forearm_{s}", f"wrist_{s}", f"middle_base_{s}"),
            (f"thumb1_{s}", f"hand_{s}", f"thumb_base_{s}", f"thumb_mid_{s}"),
            (f"thumb2_{s}", f"thumb1_{s}", f"thumb_mid_{s}", f"thumb_tip_{s}"),
        ]
        for f in ("index", "middle", "ring", "pinky"):
            B += [
                (f"{f}1_{s}", f"hand_{s}", f"{f}_base_{s}", f"{f}_pip_{s}"),
                (f"{f}2_{s}", f"{f}1_{s}", f"{f}_pip_{s}", f"{f}_dip_{s}"),
                (f"{f}3_{s}", f"{f}2_{s}", f"{f}_dip_{s}", f"{f}_tip_{s}"),
            ]
        B += [
            (f"thigh_{s}", "pelvis", f"hip_{s}", f"knee_{s}"),
            (f"shin_{s}", f"thigh_{s}", f"knee_{s}", f"ankle_{s}"),
            (f"foot_{s}", f"shin_{s}", f"ankle_{s}", f"toe_center_{s}"),
            (f"toe_big1_{s}", f"foot_{s}", f"toe_big_base_{s}", f"toe_big_mid_{s}"),
            (f"toe_big2_{s}", f"toe_big1_{s}", f"toe_big_mid_{s}", f"toe_big_tip_{s}"),
            (f"toe_second_{s}", f"foot_{s}", f"toe_second_base_{s}", f"toe_second_tip_{s}"),
            (f"toes_mid_{s}", f"foot_{s}", f"toes_mid_base_{s}", f"toes_mid_tip_{s}"),
            (f"toes_out_{s}", f"foot_{s}", f"toes_out_base_{s}", f"toes_out_tip_{s}"),
        ]
    return B


def pose_standard_fix(stroke, jt):
    """Pose-standard corrections (user's Gemini checklist, 2027-01-01 audit
    scripts/audit-notch/). Measured on source tracks before fix:
    - breast outsweep total width 1.76x shoulder (target ~1.5x), knee
      separation 1.83x shoulder (target ~shoulder width): scale arm z
      0.86, knee z 0.70, ankle/toe z 0.85. Timing (pull-legs-still,
      recover-hands-extended, kick, ~0.75s glide), thigh-trunk 117-121
      deg and dorsiflexion ~85-90 deg already conform, untouched.
    - fly entry |z| 0.44 = 2.0x half-shoulder (target shoulder width),
      recovery |z| 0.64 / wrist y +0.22 (target low recovery), second
      dolphin kick trough -0.33 vs first -0.40 (target 2nd strongest):
      arm z scaled 0.62 at/above surface blending to 1.0 deep (keyhole
      pull preserved), wrist y soft-capped +0.13, second downbeat
      deepened. Head-before-hands entry already conforms.
    - back face fully submerged (head mesh max y -0.013..-0.083; target
      ears in water, face out), hip already at surface, roll 44 deg,
      11/1 entry and pull elbow interior median 91-95 deg conform:
      lift head/neck ramp only.
    - free shoulder roll max 48 deg (target 30-45): rotate upper body
      about swim axis by -9% of signed roll (-> ~44 deg max).
    Feet waterline caps live in blender_full.py (DEF-length aware)."""
    J = {j: np.array(v, float) for j, v in jt.items()}
    arm_joints = [j for j in J if any(k in j for k in
                  ("elbow", "ua_mid", "wrist", "fa_mid", "palm", "thumb",
                   "index", "middle", "ring", "pinky"))]
    if stroke == "breast":
        for j in arm_joints:
            J[j][:, 2] *= 0.86
        # Frog-kick breakdown (Gemini standard, 2027-01-01 leg audit):
        # measured knee |z| 0.26 > ankle |z| 0.22 at catch (wrong order:
        # knees must be NARROWER than ankles, feet everted outside the
        # knee line), ankle interior min 103 deg (dorsiflexion shallow).
        # Knee z x0.60 (sep ~0.45 ~ shoulder width), ankle/foot/toe z
        # widened by a catch bell (55-88% cycle) to x1.30, and toe
        # joints rotated toward the shin by up to 38 deg at catch (eversion widening offsets part)
        # (dorsiflex to ~82 deg interior, agy high target 78-85), releasing to pointed toes
        # through the sweep (bell ends before whip finish ~93%).
        phase = np.arange(256) / 256.0
        def bell(c, w):
            d = np.abs((phase - c + 0.5) % 1.0 - 0.5)
            return np.exp(-(d / w) ** 2)
        catch = bell(0.72, 0.11)
        for s in ("L", "R"):
            J[f"knee_{s}"][:, 2] *= 0.53
            for j in J:
                if j.endswith(f"_{s}") and any(k in j for k in
                        ("ankle", "foot", "toe")):
                    J[j][:, 2] *= 0.85 + 0.45 * catch
            ank = J[f"ankle_{s}"]
            shin_dir = J[f"knee_{s}"] - ank
            shin_dir /= np.linalg.norm(shin_dir, axis=1, keepdims=True)
            for j in J:
                if j.endswith(f"_{s}") and ("toe" in j or "foot" in j):
                    off = J[j] - ank
                    # rotate offset toward shin_dir by catch*10deg in
                    # the plane spanned by off and shin_dir (slerp-lite)
                    u = off / np.maximum(
                        np.linalg.norm(off, axis=1, keepdims=True), 1e-9)
                    # slerp u -> shin_dir by th (perp method fails
                    # near antiparallel pointed foot)
                    cosang = np.clip(np.einsum(
                        "ni,ni->n", u, shin_dir), -1, 1)
                    ang = np.arccos(cosang)
                    th = np.minimum(np.radians(38.0) * catch, ang)
                    sinang = np.maximum(np.sin(ang), 1e-6)
                    rot = (u * (np.sin(ang - th) / sinang)[:, None] +
                           shin_dir * (np.sin(th) / sinang)[:, None])
                    J[j] = ank + rot * np.linalg.norm(
                        off, axis=1, keepdims=True)
    elif stroke == "fly":
        for s in ("L", "R"):
            wy = J[f"wrist_{s}"][:, 1]
            # 0.62 at/above surface (entry/recovery width), 1.0 deep pull
            u = np.clip((-wy - 0.02) / 0.28, 0, 1)
            factor = 0.62 + 0.38 * (u * u * (3 - 2 * u))
            for j in arm_joints:
                if j.endswith(f"_{s}"):
                    J[j][:, 2] *= factor
                    cap = 0.16 if "elbow" in j or "ua_mid" in j else 0.13
                    y = J[j][:, 1]
                    J[j][:, 1] = cap - 0.03 * np.logaddexp(0, (cap - y) / 0.03)
            phase = np.arange(256) / 256.0
            def bell(c, w):
                d = np.abs((phase - c + 0.5) % 1.0 - 0.5)
                return np.exp(-(d / w) ** 2)
            # Gemini 5-stage: outsweep measured wrist |z| 0.38-0.39
            # (sep 1.78x shoulder) vs target 1.5x shoulder width:
            # extra x0.88 arm-z bell over outsweep/EVF (8-32%).
            outsweep = 1.0 - 0.12 * bell(0.20, 0.10)
            for j in arm_joints:
                if j.endswith(f"_{s}"):
                    J[j][:, 2] *= outsweep
            kick2 = bell(0.645, 0.075)   # second downbeat, strongest
            lift = bell(0.53, 0.06)
            for j in J:
                if not j.endswith(f"_{s}"):
                    continue
                if any(k in j for k in ("ankle", "foot", "toe")):
                    J[j][:, 1] += -0.085 * kick2 + 0.030 * lift
                elif "knee" in j:
                    J[j][:, 1] += -0.040 * kick2 + 0.015 * lift
    elif stroke == "back":
        # Elbow polarity (agy notch audit): source BACK elbow poles are
        # ventral (apex dot facing +0.29 vs -0.3..-0.54 other strokes),
        # inverting ua x fa. Flip the ventral component of the elbow
        # apex across the shoulder-wrist line; recompute segment mids.
        trunk = J["chest"] - J["pelvis"]
        side = J["shoulder_R"] - J["shoulder_L"]
        facing = np.cross(trunk, side)
        facing /= np.linalg.norm(facing, axis=1, keepdims=True)
        for s in ("L", "R"):
            sh, el, wr = J[f"shoulder_{s}"], J[f"elbow_{s}"], J[f"wrist_{s}"]
            axis = wr - sh
            t = np.einsum("ni,ni->n", el - sh, axis) / np.einsum(
                "ni,ni->n", axis, axis)
            proj = sh + axis * t[:, None]
            apex = el - proj
            J[f"elbow_{s}"] = el - 2.0 * np.einsum(
                "ni,ni->n", apex, facing)[:, None] * facing
            J[f"ua_mid_{s}"] = (sh + J[f"elbow_{s}"]) / 2
            J[f"fa_mid_{s}"] = (J[f"elbow_{s}"] + wr) / 2
        # Leg direction audit (2027-01-01, user query + agy high):
        # knee apex y was ALWAYS negative (mean -0.07), same sign as
        # prone freestyle. Supine flutter: patella/anterior thigh
        # faces UP, knee flexion lets the shin lag DOWNWARD on the
        # upbeat; apex must point up (+facing). Source curve copied
        # prone bend polarity. Reflect the facing component of the
        # knee apex across the hip-ankle line (same construction as
        # elbow flip above; segment lengths preserved exactly).
        for s in ("L", "R"):
            hip, knee, ank = J[f"hip_{s}"], J[f"knee_{s}"], J[f"ankle_{s}"]
            axis = ank - hip
            t = np.einsum("ni,ni->n", knee - hip, axis) / np.einsum(
                "ni,ni->n", axis, axis)
            apex = knee - (hip + axis * t[:, None])
            J[f"knee_{s}"] = knee - 2.0 * np.einsum(
                "ni,ni->n", apex, facing)[:, None] * facing
        lift = {"spine": 0.010, "chest": 0.022, "neckbase": 0.040,
                "head": 0.055, "headtop": 0.055, "jaw": 0.052, "chin": 0.050}
        for j, dy in lift.items():
            J[j][:, 1] += dy
        for j in J:
            if any(k in j for k in ("clav", "shoulder")):
                J[j][:, 1] += 0.030
            elif j in arm_joints:
                J[j][:, 1] += 0.018
    elif stroke == "free":
        sh_l, sh_r = J["shoulder_L"], J["shoulder_R"]
        roll = np.arctan2(sh_r[:, 1] - sh_l[:, 1], sh_r[:, 2] - sh_l[:, 2])
        # signed roll wraps near +-pi when supine-ish; free stays prone,
        # unwrap to the branch nearest 0 deviation from horizontal line
        roll = np.where(roll > np.pi / 2, roll - np.pi,
                        np.where(roll < -np.pi / 2, roll + np.pi, roll))
        theta = 0.09 * roll  # (y,z) rotation subtracts theta from atan2(y,z) roll
        pelvis = J["pelvis"].copy()
        upper = [j for j in J if j not in ("pelvis",) and not any(
            k in j for k in ("hip_", "knee", "ankle", "foot", "toe"))]
        c, sn = np.cos(theta), np.sin(theta)
        for j in upper:
            dy = J[j][:, 1] - pelvis[:, 1]
            dz = J[j][:, 2] - pelvis[:, 2]
            J[j][:, 1] = pelvis[:, 1] + dy * c - dz * sn
            J[j][:, 2] = pelvis[:, 2] + dy * sn + dz * c
    return J


def main():
    meta = json.load(open(os.path.join(ROOT, "pose-meta256.json")))
    bones = bone_list()
    assert len(bones) == 62, len(bones)
    tracks, stats = {}, {}
    for stroke, frames in meta.items():
        assert len(frames) == 256
        jt = {}
        for fr in frames:
            for j, p in joints_of(fr["parts"]).items():
                jt.setdefault(j, []).append(p)
        tracks[stroke] = {j: np.round(pose_standard_fix(stroke, jt)[j], 4).tolist()
                          for j in jt}
        bl = {}
        for name, _par, a, b in bones:
            d = np.linalg.norm(np.array(tracks[stroke][b]) - np.array(tracks[stroke][a]), axis=1)
            bl[name] = {"mean_m": round(float(d.mean()), 4),
                        "std_mm": round(float(d.std() * 1000), 1)}
        stats[stroke] = bl
    out = {
        "coordinate_system": "GLB Y-up, metres, swim +x, waterline y=0",
        "bones": [{"name": n, "parent": p, "head": a, "tail": b} for n, p, a, b in bones],
        "bone_count": len(bones),
        "frames_per_stroke": 256, "fps_at_1x": 64,
        "tracks": tracks, "bone_length_stats": stats,
    }
    path = os.path.join(ROOT, "organic", "joints62.json")
    with open(path, "w") as f:
        json.dump(out, f)
    print(path, os.path.getsize(path), "bytes; bones", len(bones))
    worst = sorted(
        ((stats[s][b]["std_mm"], s, b, stats[s][b]["mean_m"]) for s in stats for b in stats[s]),
        reverse=True)[:8]
    print("least stable bone lengths (std_mm, stroke, bone, mean_m):")
    for w in worst:
        print(" ", w)


if __name__ == "__main__":
    main()
