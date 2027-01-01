#!/usr/bin/env python3
"""Fine-v2: blend Nano Banana wet-skin micro tile into albedo (35%
high-pass only, tone preserved) and strengthen normal detail."""
import numpy as np
from PIL import Image, ImageFilter
import pathlib
ROOT = pathlib.Path.home()/"workspace/swim-3d-strokes"
new = np.asarray(Image.open(next((ROOT/"textures/fine-v2").glob("*.webp"))).convert("RGB").resize((512,512), Image.LANCZOS)).astype(np.float64)
alb = np.asarray(Image.open(ROOT/"scripts/fine-v2/skin-albedo-before.png").convert("RGB")).astype(np.float64)

def tileable(a, blend=0.25):
    h,w=a.shape[:2]; rolled=np.roll(np.roll(a,h//2,0),w//2,1)
    yy,xx=np.mgrid[0:h,0:w]
    m=np.clip(np.minimum(np.minimum(xx,w-xx)/(blend*w), np.minimum(yy,h-yy)/(blend*h)),0,1)
    m=m*m*(3-2*m)
    if a.ndim==3: m=m[:,:,None]
    return a*m+rolled*(1-m)
def highpass(a, radius=18):
    img=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
    blur=np.asarray(img.filter(ImageFilter.GaussianBlur(radius))).astype(np.float64)
    return a-blur

new_t = tileable(new)
out = np.clip(alb + highpass(new_t)*0.55, 0, 255)
Image.fromarray(out.astype(np.uint8)).save(ROOT/"textures/out/skin-albedo-tile.png")
Image.fromarray(out.astype(np.uint8)).save(ROOT/"textures/out/skin-albedo-tile.webp", quality=82, method=6)
# normal: existing + micro height gradient
nrm = np.asarray(Image.open(ROOT/"scripts/fine-v2/skin-normal-before.png").convert("RGB")).astype(np.float64)/255*2-1
h = tileable(new_t.mean(axis=2))
gx=(np.roll(h,-1,1)-np.roll(h,1,1))/255; gy=(np.roll(h,-1,0)-np.roll(h,1,0))/255
n = nrm.copy(); n[:,:,0]+=-gx*1.1; n[:,:,1]+=gy*1.1
n/=np.linalg.norm(n,axis=2,keepdims=True)
Image.fromarray(((n*0.5+0.5)*255).astype(np.uint8)).save(ROOT/"textures/out/skin-normal.png")
Image.fromarray(((n*0.5+0.5)*255).astype(np.uint8)).save(ROOT/"textures/out/skin-normal.webp", quality=82, method=6)
def seam(a): return float((np.abs(a[:,0]-a[:,-1]).mean()+np.abs(a[0,:]-a[-1,:]).mean())/2)
print("albedo mean before/after", alb.mean(axis=(0,1)).round(1), out.mean(axis=(0,1)).round(1))
print("seam albedo", round(seam(out.mean(axis=2)),3), "normal", round(seam(((n*0.5+0.5)*255).mean(axis=2)),3))
