#!/usr/bin/env python3
"""Bake jammer/cap signed-distance fields into a 2048 UV texture.
R = jammer d (+-5cm -> 0..1), G = cap d, B = hem relief mask, A = 255.
Rasterizes swimmer triangles in UV space with barycentric rest positions
(Blender coords), then nearest-valid-texel dilation for mip safety.

ORIENTATION (audit 2027-01-01, agy Neon xhigh review): glTF TEXCOORD_0
has v=0 at the TOP. The image is written in glTF orientation (row 0 =
v=0, NO flipud) and the web app must sample with texture.flipY=false.
The previous build flipud'ed here while the app also used flipY=false,
so the shader sampled (u,1-v): jammer displaced onto the abdomen,
cap reduced to a forehead patch. The gate at the end asserts sampled
vs analytic sign agreement so this cannot regress silently.
Formulas must stay in sync with blender_full.py jammer_d/cap_d and
scripts/audit-trunks/audit_glb.py."""
import struct, json, os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
glb = open(os.path.join(ROOT, 'organic/swim-full.glb'), 'rb').read()
ln = struct.unpack('<I', glb[12:16])[0]
g = json.loads(glb[20:20+ln])
bin_off = 20 + ln + 8
def accessor(i):
    a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]
    off = bin_off + bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    comp = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]
    ncomp = {'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    arr = np.frombuffer(glb, dtype=comp, count=a['count']*ncomp, offset=off)
    return arr.reshape(a['count'], ncomp)
mesh = [m for m in g['meshes'] if m['name'].lower() == 'swimmer'][0]
prim = mesh['primitives'][0]
pos_g = accessor(prim['attributes']['POSITION']).astype(np.float64)  # glTF x,yup,z
uv = accessor(prim['attributes']['TEXCOORD_0']).astype(np.float64)
idx = accessor(prim['indices']).reshape(-1, 3).astype(np.int64)
# glTF (x, y_up, z_front) -> Blender (x, y_back=-z, z_up=y)
pos = np.stack([pos_g[:,0], -pos_g[:,2], pos_g[:,1]], axis=1)
print('verts', len(pos), 'tris', len(idx), 'uv range', uv.min(0), uv.max(0))

def smoothstep(x):
    x = np.clip(x, 0, 1); return x*x*(3-2*x)
def smin(a, b, k=0.028):
    h = np.clip(0.5 + 0.5*(b-a)/k, 0, 1)
    return b*(1-h) + a*h - k*h*(1-h)
def jammer_d(c):
    # Racing jammer (audit 2027-01-01): front rise LOW (z1.105), back
    # rise HIGH (z1.147) so the back waistband still covers the buttocks
    # at peak breaststroke hip flexion; hem t=0.73 along hip->knee
    # (z~0.733, ~13cm above knee). Previous: front 1.128/back 1.098
    # (inverted) and hem t=0.42 (briefs length).
    x, y, z = c[:,0], c[:,1], c[:,2]
    top = (1.105 + 0.050*smoothstep((y+0.13)/0.21)
           + 0.004*np.exp(-((x/0.04)**2))*(y > 0))  # sacral lift
    r = np.sqrt((x/0.185)**2 + ((y+0.01)/0.145)**2)
    d_waist = np.maximum(np.maximum(z-top, 0.90-z), (r-1.28)*0.15)
    d_sleeve = np.full(len(c), 1e9)
    for sgn in (1, -1):
        a = np.array([sgn*0.098, -0.026, 1.076]); b = np.array([sgn*0.155, -0.042, 0.605])
        ab = b-a; t = (c-a) @ ab / (ab @ ab)
        radial = np.linalg.norm(c - (a + np.clip(t,0,1)[:,None]*ab), axis=1)
        d = np.maximum(np.maximum(radial-0.115, (t-0.73)*np.linalg.norm(ab)),
                       (0.02-t)*np.linalg.norm(ab))
        d_sleeve = np.minimum(d_sleeve, d)
    return smin(d_waist, d_sleeve)
def cap_d(c):
    # Swim cap with lateral ear-cup dip (audit 2027-01-01): forehead
    # edge z~1.916 (clear of brows/goggles), ear edge z~1.837 (~65%
    # ear coverage), nape z~1.831. Previous plane left ears bare.
    head = np.array([0.0, -0.055, 1.90])
    cap_z = (1.872 - 0.44*(c[:,1]-head[1])
             - 0.038*np.exp(-(((c[:,1]+0.025)/0.036)**2))
             * smoothstep((np.abs(c[:,0])-0.060)/0.020))
    return np.maximum(cap_z-c[:,2], np.linalg.norm(c-head, axis=1)-0.175)

S = 2048
img = np.zeros((S, S, 3), np.float64)  # jammer d, cap d, coverage
img[...,0] = 0.05; img[...,1] = 0.05  # outside islands = outside gear
# rasterize: per-triangle barycentric over bbox; texel centres at
# uv*S-0.5, row = v (glTF orientation, v=0 top, no flip)
for tri in idx:
    p = uv[tri] * S - 0.5
    lo = np.maximum(np.floor(p.min(0)).astype(int), 0)
    hi = np.minimum(np.ceil(p.max(0)).astype(int), S-1)
    if hi[0] < lo[0] or hi[1] < lo[1]:
        continue
    xs, ys = np.meshgrid(np.arange(lo[0], hi[0]+1), np.arange(lo[1], hi[1]+1))
    v0, v1, v2 = p[1]-p[0], p[2]-p[0], np.stack([xs-p[0,0], ys-p[0,1]], -1)
    den = v0[0]*v1[1]-v1[0]*v0[1]
    if abs(den) < 1e-9:
        continue
    u = (v2[...,0]*v1[1]-v1[0]*v2[...,1])/den
    v = (v0[0]*v2[...,1]-v2[...,0]*v0[1])/den
    w = 1-u-v
    m = (u >= -0.01) & (v >= -0.01) & (w >= -0.01)
    if not m.any():
        continue
    rest = (w[...,None]*pos[tri[0]] + u[...,None]*pos[tri[1]] + v[...,None]*pos[tri[2]])
    jd = jammer_d(rest.reshape(-1,3)).reshape(rest.shape[:2])
    cd = cap_d(rest.reshape(-1,3)).reshape(rest.shape[:2])
    sub = img[lo[1]:hi[1]+1, lo[0]:hi[0]+1]
    sub[...,0] = np.where(m, jd, sub[...,0])
    sub[...,1] = np.where(m, cd, sub[...,1])
    sub[...,2] = np.where(m, 1.0, sub[...,2])
    img[lo[1]:hi[1]+1, lo[0]:hi[0]+1] = sub
print('coverage', img[...,2].mean())
# nearest-valid-texel dilation outside islands (mip safety). Gaussian
# blur averaged island edges with the +0.05 background and cut skin
# cracks along the mirrored midline UV border (agy audit P1).
cov = img[...,2] > 0
_, nearest = ndimage.distance_transform_edt(~cov, return_indices=True)
dilated = img[nearest[0], nearest[1]]
img[...,0] = np.where(cov, img[...,0], dilated[...,0])
img[...,1] = np.where(cov, img[...,1], dilated[...,1])
out = np.zeros((S, S, 4), np.uint8)
out[...,0] = np.round(np.clip(img[...,0]/0.10+0.5, 0, 1)*255)
out[...,1] = np.round(np.clip(img[...,1]/0.10+0.5, 0, 1)*255)
hem = np.exp(-((np.minimum(np.abs(img[...,0]), np.abs(img[...,1]))/0.004)**2))
out[...,2] = np.round(np.clip(hem, 0, 1)*255)
out[...,3] = 255
im = Image.fromarray(out, 'RGBA')  # row0 = v0 (glTF); app flipY=false
path = os.path.join(ROOT, 'textures/out/sdf-jammer-cap.png')
im.save(path, optimize=True)
print(path, os.path.getsize(path))
# lossless WebP only: lossy YUV420 shifts SDF zero-crossings
wpath = os.path.join(ROOT, 'textures/out/sdf-jammer-cap.webp')
im.save(wpath, lossless=True, method=6)
print(wpath, os.path.getsize(wpath))
back = np.asarray(Image.open(wpath).convert('RGBA')).astype(int)
assert np.abs(back - out.astype(int)).max() == 0, 'webp not lossless'
print('webp lossless ok')

# ---- gate: sampled (app flipY=false) vs analytic theory at vertices
col = np.clip(np.round(uv[:,0]*S-0.5).astype(int), 0, S-1)
row = np.clip(np.round(uv[:,1]*S-0.5).astype(int), 0, S-1)
samp = out[row, col].astype(float)/255
for name, theory, s in [('jammer', jammer_d(pos), (samp[:,0]-0.5)*0.10),
                        ('cap', cap_d(pos), (samp[:,1]-0.5)*0.10)]:
    near = np.abs(theory) < 0.06
    agree = ((theory[near] < 0) == (s[near] < 0)).mean()
    deep_fn = ((theory < -0.015) & (s >= 0)).sum()
    deep_fp = ((theory > 0.015) & (s < 0)).sum()
    print(f'{name}: theory-in {(theory<0).sum()} sampled-in {(s<0).sum()} '
          f'near-agree {agree:.4f} deep-fn {deep_fn} deep-fp {deep_fp}')
    assert agree >= 0.995, f'{name} sign agreement {agree:.4f} < 0.995 (V-flip?)'
    assert deep_fn == 0 and deep_fp == 0, f'{name} deep sign errors fn={deep_fn} fp={deep_fp}'
print('SDF GATE OK')
