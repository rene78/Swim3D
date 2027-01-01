import * as THREE from 'three';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { STR, STROKE_LABEL, TEMPO_EN, ANKLE_EN, DATA_EN, TIPS_EN, DOLPHIN,
  BREAKDOWN_EXTRA, workoutHTMLEn, biomechHTMLEn, compareHTMLEn, fifthHTMLEn,
  injuryHTMLEn, recordsHTML } from './i18n62.js';

// Language: ?lang=en|zh > localStorage > zh (written Traditional Chinese).
const _params0 = new URLSearchParams(location.search);
let LANG = _params0.get('lang') || '';
if (LANG !== 'en' && LANG !== 'zh') {
  try { LANG = localStorage.getItem('swim3d_lang') || 'zh'; } catch (e) { LANG = 'zh'; }
}
if (LANG !== 'en') LANG = 'zh';
const T = () => STR[LANG];

window.__errors = [];
window.addEventListener('error', (e) => {
  window.__errors.push(String(e.message || e.error || e));
  const el = document.getElementById('err');
  el.style.display = 'block';
  el.textContent = T().errorPrefix + window.__errors.join('\n');
});

const DATA = window.SWIM_DATA;
DATA.strokes.dolphin = DOLPHIN.zh; // 5th stroke data injected at app layer
const NFRAMES = 256, FPS = 64; // 1x = 4 s per cycle (back slowed, below)
// Back-arm audit (2027-01-01, user: hand weird + too fast): backstroke
// plays at 0.80x the other strokes, so 1x = 5.0 s/cycle and the
// default 0.5x slow-motion = 10.0 s/cycle. Frame count/scrub/captions
// unchanged (still 256 frames); only wall-clock rate differs.
const STROKE_RATE = { breast: 1, back: 0.80, fly: 1, free: 1, dolphin: 1 };
const params = new URLSearchParams(location.search);
const state = {
  stroke: params.get('stroke') || 'breast',
  t: Math.max(0, Math.min(255.99, parseFloat(params.get('frame') || '1') - 1)),
  playing: params.get('paused') !== '1',
  speed: 0.5,
  view: params.get('view') || 'iso',
  kick: params.get('kick') === '2' ? '2' : '6', // freestyle 2-beat/6-beat
};
const opt = {
  wet: params.get('wet') !== '0',
  particles: params.get('particles') !== '0',
  guides: params.get('guides') === '1',
  skeleton: params.get('skeleton') === '1',
  ghost: params.get('ghost') === '1',
};
if (!DATA.strokes[state.stroke]) state.stroke = 'breast';

// ---------- renderer / scene ----------
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0; // agy fine-v2: was 1.05/1.08 chalky
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1.6, 0.05, 50);
scene.add(new THREE.HemisphereLight(0xdff3ff, 0x267494, 0.62));
const sun = new THREE.DirectionalLight(0xfff7ea, 1.75);
sun.position.set(2.4, 4.6, 2.8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -2.2; sun.shadow.camera.right = 2.2;
sun.shadow.camera.top = 1.6; sun.shadow.camera.bottom = -1.6;
sun.shadow.camera.near = 1.5; sun.shadow.camera.far = 9.5;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2.8;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x78d1ee, 0.45);
fill.position.set(-2.5, -1.8, -2.0); // cyan pool-floor bounce
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffe4c4, 0.55); // warm SSS-ish rim
rim.position.set(-2.2, 1.4, 2.6);
scene.add(rim);
// procedural pool-hall IBL (0 KB): skylight strips + cyan water bounce
{
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#eaf6ff'); grad.addColorStop(0.45, '#bfe0f2');
  grad.addColorStop(0.55, '#5fb6d9'); grad.addColorStop(1, '#1d6f96');
  g.fillStyle = grad; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#ffffff';
  for (const x of [40, 150, 260, 370]) g.fillRect(x, 18, 70, 26);
  g.fillStyle = 'rgba(255,240,210,0.85)'; g.fillRect(0, 96, 512, 10);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(tex).texture;
  tex.dispose(); pmrem.dispose();
}

const controls = new OrbitControls(camera, canvas);
controls.target.set(0.1, -0.12, 0);
controls.enableDamping = true;
controls.minDistance = 0.3;
controls.maxDistance = 9;
const VIEWS = { iso: [2.3, 1.5, 2.7], side: [0.1, 0.05, 3.9], front: [3.9, 0.05, 0], top: [0.1, 3.9, 0.85] };
function setView(name) {
  state.view = name;
  const dy = state.stroke === 'dolphin' ? -0.26 : 0; // frame -0.65m cruise depth
  const p = (VIEWS[name] || VIEWS.iso).slice(); p[1] += dy;
  const zoom = parseFloat(params.get('zoom') || '1');
  const tg = [parseFloat(params.get('tx') || '0.1'), parseFloat(params.get('ty') || String(-0.12 + dy)),
              parseFloat(params.get('tz') || '0')];
  for (let i = 0; i < 3; i++) p[i] = tg[i] + (p[i] - tg[i]) * zoom;
  camera.position.set(p[0], p[1], p[2]);
  controls.target.set(tg[0], tg[1], tg[2]);
  controls.update();
  document.querySelectorAll('#viewBtns button[data-view]').forEach(b =>
    b.classList.toggle('on', b.dataset.view === name));
}
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---------- pool environment (own procedural geometry) ----------
function buildPool() {
  const g = new THREE.Group();
  // fine-v2 water surface: vertex ripple + fresnel/glint/foam shader
  const waterMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: sharedUniforms.uTime, uWet: sharedUniforms.uWet },
    vertexShader: `
      varying vec3 vW; uniform float uTime;
      void main(){
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += 0.006*sin(wp.x*9.0 + uTime*2.2) * sin(wp.z*11.0 - uTime*1.7)
              + 0.003*sin(wp.x*23.0 - uTime*3.1 + wp.z*17.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      varying vec3 vW; uniform float uTime; uniform float uWet;
      void main(){
        vec3 V = normalize(cameraPosition - vW);
        float fres = pow(1.0 - abs(V.y), 2.0);
        float rip = sin(vW.x*42.0 + uTime*2.6 + sin(vW.z*36.0))
                  * sin(vW.z*48.0 - uTime*2.1 + sin(vW.x*30.0));
        float glint = pow(max(rip, 0.0), 6.0);
        // foam collar around the swimmer lane (body axis z=0)
        float lane = exp(-pow(vW.z*3.2, 2.0)) * smoothstep(1.35, 0.55, abs(vW.x-0.05));
        float foamN = sin(vW.x*55.0 - uTime*3.4)*sin(vW.z*70.0 + uTime*2.3);
        float foam = lane * smoothstep(0.55, 0.95, foamN) * 0.35;
        vec3 col = mix(vec3(0.16,0.48,0.66), vec3(0.62,0.85,0.95), fres*0.75);
        col += glint * vec3(0.35,0.42,0.45);
        col = mix(col, vec3(0.96,0.99,1.0), foam);
        float a = (0.20 + fres*0.30 + glint*0.25 + foam*0.55) * (0.35 + 0.65*uWet);
        gl_FragColor = vec4(col, clamp(a, 0.0, 0.82));
      }`,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.2, 92, 44), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.name = 'water';
  water.renderOrder = 4;
  g.add(water);
  // tiled pool floor with lane line + T (procedural canvas, 0 KB asset)
  const fc = document.createElement('canvas'); fc.width = 1024; fc.height = 512;
  const fg = fc.getContext('2d');
  fg.fillStyle = '#cfe9f4'; fg.fillRect(0, 0, 1024, 512);
  fg.strokeStyle = 'rgba(90,150,180,0.45)'; fg.lineWidth = 2;
  for (let x = 0; x <= 1024; x += 64) { fg.beginPath(); fg.moveTo(x, 0); fg.lineTo(x, 512); fg.stroke(); }
  for (let y = 0; y <= 512; y += 64) { fg.beginPath(); fg.moveTo(0, y); fg.lineTo(1024, y); fg.stroke(); }
  fg.fillStyle = 'rgba(18,70,110,0.85)';
  fg.fillRect(60, 246, 904, 20); fg.fillRect(60, 186, 20, 140); fg.fillRect(944, 186, 20, 140);
  const floorTex = new THREE.CanvasTexture(fc);
  floorTex.colorSpace = THREE.SRGBColorSpace;
  floorTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 2.2),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.70; // deepened for dolphin -0.65m cruise (agy P0)
  floor.receiveShadow = true;
  g.add(floor);
  // soft contact shadow under swimmer (cheap, no shadow map)
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 128;
  const sg = sc.getContext('2d');
  const grad = sg.createRadialGradient(128, 64, 8, 128, 64, 120);
  grad.addColorStop(0, 'rgba(10,45,70,0.42)'); grad.addColorStop(1, 'rgba(10,45,70,0)');
  sg.fillStyle = grad; sg.save(); sg.scale(1, 0.5); sg.fillRect(0, 0, 256, 256); sg.restore();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.05, -1.69, 0);
  g.add(shadow);
  // lane ropes: segmented floats (instanced, alternating colours)
  const floatGeo = new THREE.SphereGeometry(0.038, 10, 8);
  const floatMat = new THREE.MeshStandardMaterial({ roughness: 0.45 });
  const per = 46, floats = new THREE.InstancedMesh(floatGeo, floatMat, per * 2);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  const palette = [0xe8730c, 0xf4f7f8, 0x0b6fa4, 0xf4f7f8];
  let fi = 0;
  for (const z of [-0.85, 0.85]) {
    for (let i = 0; i < per; i++) {
      const x = -2.25 + i * (4.5 / (per - 1));
      m4.makeScale(1.25, 0.82, 1);
      m4.setPosition(x, 0.012 + Math.sin(i * 1.7 + z) * 0.004, z);
      floats.setMatrixAt(fi, m4);
      floats.setColorAt(fi, col.setHex(palette[i % 4]));
      fi++;
    }
  }
  floats.instanceMatrix.needsUpdate = true;
  if (floats.instanceColor) floats.instanceColor.needsUpdate = true;
  g.add(floats);
  scene.add(g);
}

// ---------- wet skin shader (SSS wrap, caustics, underwater fog) ----------
const sharedUniforms = { uTime: { value: 0 }, uWet: { value: opt.wet ? 1 : 0 }, uMuscle: { value: 0.3 },
  uSdf: { value: new THREE.DataTexture(new Uint8Array([255,255,0,255]), 1, 1) } };
sharedUniforms.uSdf.value.needsUpdate = true;
// SDF orientation contract (audit 2027-01-01): bake_sdf.py writes the
// image in glTF UV orientation (row 0 = v=0, top), sampled here with
// flipY=false against raw TEXCOORD_0. The old build flipud'ed in the
// bake AND used flipY=false, sampling (u,1-v): jammer displaced onto
// the abdomen, cap reduced to a forehead patch. Do not change one
// side without the other; bake_sdf.py gates sign agreement >=99.5%.
window.__sdfReady = window.SWIM_SDF
  ? new THREE.TextureLoader().loadAsync(window.SWIM_SDF).then((t) => {
      t.colorSpace = THREE.NoColorSpace; t.flipY = false;
      // SDF data texture (agy notch audit): keep mipmaps (no-mip
      // sampling sparkles at phone zoom-out, ~12 texels/px breaks
      // fwidth AA on the 4mm hem band); high anisotropy instead
      // protects the zero crossing at grazing hip/cap angles.
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      t.needsUpdate = true;
      sharedUniforms.uSdf.value = t;
      window.__sdfSize = [t.image.width, t.image.height];
      return true;
    }).catch(() => false)
  : Promise.resolve(false);
function wetShader(mat, kind) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = sharedUniforms.uTime;
    shader.uniforms.uWet = sharedUniforms.uWet;
    shader.uniforms.uMuscle = sharedUniforms.uMuscle;
    shader.uniforms.uSdf = sharedUniforms.uSdf;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNormal; varying vec2 vRawUv;')
      .replace('#include <worldpos_vertex>',
        '#include <worldpos_vertex>\n' +
        'vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n' +
        'vWNormal = inverseTransformDirection(transformedNormal, viewMatrix);\nvRawUv = uv;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>',
        '#include <common>\nvarying vec3 vWPos; varying vec3 vWNormal; varying vec2 vRawUv;\nuniform float uTime; uniform float uWet; uniform float uMuscle; uniform sampler2D uSdf;')
      .replace('#include <color_fragment>',
        '#include <color_fragment>\n' + (kind === 'skin' ? `
        vec3 Vv = normalize(cameraPosition - vWPos);
        float ndv = abs(dot(normalize(vWNormal), Vv));
        // jammer/cap from UV-baked SDF (per-fragment smooth hem, fwidth AA)
        vec4 sdf = texture2D(uSdf, vRawUv);
        float dJam = (sdf.r - 0.5) * 0.10;
        float dCap = (sdf.g - 0.5) * 0.10;
        float mJam = 1.0 - smoothstep(-max(fwidth(dJam)*0.5,0.0004), max(fwidth(dJam)*0.5,0.0004), dJam);
        float mCap = 1.0 - smoothstep(-max(fwidth(dCap)*0.5,0.0004), max(fwidth(dCap)*0.5,0.0004), dCap);
        float mGear = clamp(mJam + mCap, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012,0.045,0.15), mJam);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50,0.13,0.010), mCap);
        diffuseColor.rgb *= 1.0 - sdf.b * 0.18 * mGear;
        float sss = pow(1.0 - ndv, 2.2);
        vec3 sunDir = normalize(vec3(0.45, 0.75, 0.55));
        float backlit = pow(clamp(dot(-sunDir, Vv), 0.0, 1.0), 3.0);
        diffuseColor.rgb += (sss * vec3(0.13,0.045,0.024) +
          backlit * vec3(0.10,0.035,0.018)) * (0.55 + 0.45*uWet) * (1.0 - mGear);
        float fres = pow(1.0 - ndv, 3.0);
        // matte Lycra: additive fresnel bleached the navy jammer pastel
        diffuseColor.rgb += fres * vec3(0.09,0.12,0.14) * (0.4 + 0.9*uWet)
          * (1.0 - 0.75*mJam - 0.35*mCap);
        float wetBand = smoothstep(0.15, 0.0, abs(vWPos.y));
        diffuseColor.rgb *= 1.0 - wetBand*0.06*uWet;
        diffuseColor.rgb += wetBand * fres * vec3(0.10,0.13,0.15) * uWet;
        float drop = sin(vWPos.x*620.0)*sin(vWPos.y*590.0+2.1)*sin(vWPos.z*640.0+0.4);
        diffuseColor.rgb += smoothstep(0.985, 1.0, drop) * 0.35 * uWet * smoothstep(-0.02, 0.12, vWPos.y);
        // fine-v2: beaded droplets (cell hash, sun-side sparkle only
        // above waterline) + exertion flush tied to morph activation
        vec3 cell = floor(vWPos * 180.0);
        float bead = fract(sin(dot(cell, vec3(12.9898,78.233,37.719))) * 43758.5453);
        float beadMask = smoothstep(0.965, 0.995, bead) * uWet
          * smoothstep(-0.01, 0.10, vWPos.y) * (1.0 - mGear);
        diffuseColor.rgb += beadMask * (0.18 + 0.30 * fres) * vec3(0.85,0.95,1.0);
        diffuseColor.rgb *= 1.0 + uMuscle * 0.05 * (1.0 - mGear);
        diffuseColor.rgb += uMuscle * vec3(0.030,0.006,0.004) * (1.0 - mGear);
        // anisotropic wet sheen band (grazing, above water)
        float sheen = pow(1.0 - ndv, 5.0) * smoothstep(-0.02, 0.14, vWPos.y);
        diffuseColor.rgb += sheen * vec3(0.10,0.13,0.15) * uWet * (1.0 - 0.7*mGear);
        float ca = sin(vWPos.x*38.0 + uTime*1.4 + sin(vWPos.z*33.0 + uTime*0.7))
                 * sin(vWPos.z*44.0 - uTime*1.1 + sin(vWPos.y*30.0));
        float caust = pow(max(ca, 0.0), 3.0) * smoothstep(0.03, -0.18, vWPos.y);
        diffuseColor.rgb += caust * vec3(0.10,0.16,0.18) * uWet * clamp(vWNormal.y, 0.0, 1.0);
        float fogF = smoothstep(0.0, -1.15, vWPos.y) * 0.24 * uWet;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10,0.34,0.44), fogF);
        ` : `
        vec3 Vv = normalize(cameraPosition - vWPos);
        float ndv = abs(dot(normalize(vWNormal), Vv));
        float fres = pow(1.0 - ndv, 3.0);
        diffuseColor.rgb *= 1.0 - 0.22*uWet*smoothstep(0.15, -0.05, vWPos.y);
        diffuseColor.rgb += fres * vec3(0.07,0.10,0.12) * uWet;
        float ca = sin(vWPos.x*38.0 + uTime*1.4 + sin(vWPos.z*33.0 + uTime*0.7))
                 * sin(vWPos.z*44.0 - uTime*1.1 + sin(vWPos.y*30.0));
        diffuseColor.rgb += pow(max(ca,0.0),3.0) * smoothstep(0.03,-0.18,vWPos.y) * vec3(0.08,0.13,0.15) * uWet;
        float fogF = smoothstep(0.0, -1.15, vWPos.y) * 0.42 * uWet;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10,0.34,0.44), fogF);
        `))
      .replace('#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n' + (kind === 'skin'
          // zone roughness first (same fwidth AA as colour), then a
          // softer wet multiplier on gear than on skin
          ? 'vec4 sdfR = texture2D(uSdf, vRawUv);' +
            'float dJR = (sdfR.r-0.5)*0.10; float dCR = (sdfR.g-0.5)*0.10;' +
            'float mJR = 1.0 - smoothstep(-max(fwidth(dJR)*0.5,0.0004), max(fwidth(dJR)*0.5,0.0004), dJR);' +
            'float mCR = 1.0 - smoothstep(-max(fwidth(dCR)*0.5,0.0004), max(fwidth(dCR)*0.5,0.0004), dCR);' +
            'roughnessFactor = mix(roughnessFactor, 0.62, mJR);' +
            'roughnessFactor = mix(roughnessFactor, 0.28, mCR);' +
            'float wetK = mix(0.45, 0.22, mJR); wetK = mix(wetK, 0.40, mCR);' +
            'roughnessFactor = clamp(roughnessFactor * (1.0 - wetK*uWet*smoothstep(0.18,-0.05,vWPos.y)), 0.06, 1.0);'
          : 'roughnessFactor = clamp(roughnessFactor * (1.0 - 0.45*uWet*smoothstep(0.18,-0.05,vWPos.y)), 0.06, 1.0);'))
      // skin pore normal map must not leak onto jammer/cap fabric
      .replace('#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\n' + (kind === 'skin'
          ? 'vec4 sdfN = texture2D(uSdf, vRawUv);' +
            'float mJN = 1.0 - smoothstep(-0.002, 0.002, (sdfN.r-0.5)*0.10);' +
            'float mCN = 1.0 - smoothstep(-0.002, 0.002, (sdfN.g-0.5)*0.10);' +
            'normal = normalize(mix(normal, normalize(vNormal), clamp(0.85*mJN + mCN, 0.0, 1.0)));'
          : ''));
  };
  mat.customProgramCacheKey = () => 'wet62-' + kind;
  return mat;
}
const SKIN_RE = /skin|body|head|face|arm|leg|torso|muscle|hand|foot|neck|chest|back|thigh|calf|shoulder/i;
const GEAR_RE = /cap|goggle|jammer|brief|suit|trunk|waist|strap/i;
function classifyMaterials(root) {
  const seen = new Set();
  root.traverse(o => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (!m || seen.has(m)) continue;
      seen.add(m);
      const tag = (o.name || '') + ' ' + (m.name || '');
      if (/water|pool|lane/i.test(tag)) continue;
      // strap shares the Goggles object: classify by material name so
      // the silicone band does not inherit the metallic lens finish
      if (/strap/i.test(m.name || '')) {
        m.roughness = 0.38; m.metalness = 0.0; wetShader(m, 'fabric');
      } else if (/goggle/i.test(tag)) {
        m.roughness = 0.07; m.metalness = 0.35; m.envMapIntensity = 1.8;
        wetShader(m, 'fabric');
      } else if (GEAR_RE.test(tag)) { m.roughness = Math.min(m.roughness ?? 0.5, 0.42); wetShader(m, 'fabric'); }
      else if (SKIN_RE.test(tag) || m.map) {
        m.roughness = Math.min(m.roughness ?? 0.4, 0.38);
        // COLOR_0 jammer/cap vertex colours are the fallback until the
        // SDF texture is confirmed loaded (then SDF takes over)
        m.vertexColors = !window.__sdfLoaded; m.envMapIntensity = 0.55;
        wetShader(m, 'skin');
      }
    }
  });
}

// ---------- model loading ----------
function b64ToBuffer(b64) {
  const bin = atob(b64);
  const buf = new ArrayBuffer(bin.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < bin.length; i++) view[i] = bin.charCodeAt(i);
  return buf;
}
async function gunzipToBuffer(b64) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(T().noDecomp);
  }
  const stream = new Blob([b64ToBuffer(b64)]).stream()
    .pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).arrayBuffer();
}

let model = null, mixer = null, actions = {}, boneByName = {};
let ghostModel = null, ghostMixer = null, ghostActions = {};
let skeletonHelper = null;
const STROKE_KEYS = ['breast', 'back', 'fly', 'free', 'dolphin'];
function pickActions(gltf, mx) {
  const out = {};
  for (const clip of gltf.animations) {
    const nm = clip.name.toLowerCase();
    const key = nm.includes('free2') ? 'free2'
      : STROKE_KEYS.find(k => nm.includes(k));
    if (key && !out[key]) {
      const a = mx.clipAction(clip);
      a.setLoop(THREE.LoopRepeat, Infinity);
      a.enabled = true;
      out[key] = a;
    }
  }
  return out;
}

// ---- Fifth stroke: runtime-derived underwater dolphin kick clip ----
// Synthesized from butterfly traveling wave + breaststroke streamline
// (agy high review): arms/head/face locked streamlined, trunk wave
// damped, legs time-warped x2 (4 kicks/cycle) with amplitude envelope,
// root depth profile to -0.65 m cruise and breakout ascent, seamless
// loop. Morphs split: upper-body locked, lower/core follow the kick.
const DOLPHIN_DEPTH = [[0,-0.18],[12,-0.45],[25,-0.65],[63,-0.62],[78,-0.42],[90,-0.18],[100,-0.18]];
const DOLPHIN_PITCH = [[0,-6],[12,-14],[25,-4],[38,2],[50,-2],[63,1],[78,11],[90,6],[100,-6]];
const DOLPHIN_ENV = [[0,0.30],[12,0.70],[25,1],[63,1],[78,0.95],[90,0.55],[100,0.30]];
function profileAt(pts, p) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, va] = pts[i], [b, vb] = pts[i + 1];
    if (p >= a && p <= b) { const u = (p - a) / (b - a); return va + (vb - va) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }
  }
  return pts[pts.length - 1][1];
}
function sampleTrack(track, frame, itemSize, isQuat, out) {
  // Generic time-based sampling: source tracks may have fewer keys
  // (constant position tracks are exported with 2 keys).
  const f = ((frame % 256) + 256) % 256;
  const time = f / FPS, times = track.times;
  let i0 = 0;
  while (i0 < times.length - 2 && times[i0 + 1] < time) i0++;
  const i1 = Math.min(i0 + 1, times.length - 1);
  const span = times[i1] - times[i0];
  const u = span > 0 ? Math.min(1, Math.max(0, (time - times[i0]) / span)) : 0;
  const v = track.values;
  if (isQuat) {
    const q0 = new THREE.Quaternion(v[i0*4], v[i0*4+1], v[i0*4+2], v[i0*4+3]);
    const q1 = new THREE.Quaternion(v[i1*4], v[i1*4+1], v[i1*4+2], v[i1*4+3]);
    if (q0.dot(q1) < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w); // hemisphere continuity
    q0.slerp(q1, u); out.set(q0.x, q0.y, q0.z, q0.w);
  } else {
    for (let k = 0; k < itemSize; k++) out[k] = v[i0*itemSize+k] + (v[i1*itemSize+k] - v[i0*itemSize+k]) * u;
  }
  return out;
}
const LOCK_RE = /shoulder|upper_arm|forearm|hand|palm|thumb|f_|breast|ear|eye|lid|brow|nose|cheek|lip|jaw|chin|teeth|tongue|forehead|temple|spine00[456]/;
const LEG_RE = /pelvis|thigh|shin|foot|toe/;
const MORPH_WAVE_RE = /quad|calf|glute|hip_crease|ankle|oblique|hamstring|knee|abs/;
const MORPH_NAMES = ['delt_L','biceps_L','triceps_L','pec_L','lat_L','quad_L','calf_L','glute_L','shoulder_corr_L','shoulder_front_L','shoulder_back_L','elbow_corr_L','hip_crease_L','ankle_corr_L','forearm_L','trap_L','oblique_L','hamstring_L','armpit_corr_L','knee_corr_L','delt_R','biceps_R','triceps_R','pec_R','lat_R','quad_R','calf_R','glute_R','shoulder_corr_R','shoulder_front_R','shoulder_back_R','elbow_corr_R','hip_crease_R','ankle_corr_R','forearm_R','trap_R','oblique_R','hamstring_R','armpit_corr_R','knee_corr_R','abs'];
function buildDolphinClip(gltf) {
  const byName = {};
  for (const c of gltf.animations) byName[c.name.toLowerCase()] = c;
  const breast = byName.breast, fly = byName.fly;
  if (!breast || !fly) return null;
  const bMap = {}, fMap = {};
  breast.tracks.forEach(t => bMap[t.name] = t);
  fly.tracks.forEach(t => fMap[t.name] = t);
  const times = new Float32Array(257);
  for (let i = 0; i <= 256; i++) times[i] = i / FPS;
  const tracks = [];
  const _a = new THREE.Quaternion(), _b = new THREE.Quaternion(), _c = new THREE.Quaternion();
  const tmp = new Float32Array(64);
  for (const ft of fly.tracks) {
    const name = ft.name, bt = bMap[name];
    if (!bt) continue;
    const isQuat = name.endsWith('.quaternion');
    const itemSize = ft.getValueSize();
    const values = new Float32Array(257 * itemSize);
    const isMorph = itemSize === 41;
    const bone = name.split('.')[0];
    const isRoot = bone === 'DEF-spine';
    const isLock = !isMorph && LOCK_RE.test(bone);
    const isLeg = !isMorph && LEG_RE.test(bone);
    const isArm = /shoulder|upper_arm|forearm|hand/.test(bone);
    for (let i = 0; i <= 256; i++) {
      const p = i / 256 * 100, env = profileAt(DOLPHIN_ENV, p);
      const dst = values.subarray(i * itemSize, (i + 1) * itemSize);
      if (isMorph) {
        const bv = sampleTrack(bt, 0, itemSize, false, new Float32Array(itemSize));
        const fv = sampleTrack(ft, i * 2, itemSize, false, new Float32Array(itemSize));
        for (let k = 0; k < itemSize; k++)
          dst[k] = MORPH_WAVE_RE.test(MORPH_NAMES[k] || '') ? bv[k] + (fv[k] - bv[k]) * env : bv[k];
      } else if (isRoot && !isQuat) {
        sampleTrack(bt, 0, itemSize, false, tmp);
        dst[0] = tmp[0]; dst[1] = profileAt(DOLPHIN_DEPTH, p); dst[2] = tmp[2];
      } else if (isRoot && isQuat) {
        sampleTrack(bt, 0, 4, true, _a);
        _c.setFromAxisAngle(new THREE.Vector3(0, 0, 1),
          (profileAt(DOLPHIN_PITCH, p) + 4) * Math.PI / 180);
        _c.multiply(_a); dst.set([_c.x, _c.y, _c.z, _c.w]);
      } else if (isQuat) {
        sampleTrack(bt, 0, 4, true, _a); // streamline / straight-leg constant
        if (isLock) {
          _b.copy(_a);
          if (isArm) { // breakout micro-open 88-95%, smooth return by 100%
            const open = p >= 88 && p <= 100 ? Math.sin((p - 88) / 12 * Math.PI) * 0.35 : 0;
            if (open > 0) { sampleTrack(bt, 64, 4, true, _c); _b.slerp(_c, open); }
          }
        } else if (isLeg) {
          sampleTrack(ft, i * 2, 4, true, _b); _a.slerp(_b, env); _b.copy(_a);
        } else { // trunk spine001-003: damped fly wave, breathing removed
          sampleTrack(ft, i * 2, 4, true, _b); _a.slerp(_b, 0.55 * env + 0.2); _b.copy(_a);
        }
        dst.set([_b.x, _b.y, _b.z, _b.w]);
      } else {
        // local position tracks: lock = breast constant, wave = warped fly
        if (isLock) sampleTrack(bt, 0, itemSize, false, dst);
        else sampleTrack(ft, i * 2, itemSize, false, dst);
      }
    }
    const TrackCls = isQuat ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
    tracks.push(new TrackCls(name, times, values));
  }
  const clip = new THREE.AnimationClip('dolphin', 4, tracks);
  window.__dolphinTracks = tracks.length;
  return clip;
}
function findBones(root) {
  const map = {};
  root.traverse(o => { if (o.isBone) map[o.name] = o; });
  return map;
}
function boneMatching(re) {
  for (const n in boneByName) if (re.test(n)) return boneByName[n];
  return null;
}

async function loadModel() {
  window.__sdfLoaded = await window.__sdfReady;
  const buf = await gunzipToBuffer(window.SWIM_MODEL62);
  const loader = new GLTFLoader();
  const gltf = await loader.parseAsync(buf.slice(0), '');
  model = gltf.scene;
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  classifyMaterials(model);
  scene.add(model);
  mixer = new THREE.AnimationMixer(model);
  actions = pickActions(gltf, mixer);
  const dolphinClip = buildDolphinClip(gltf);
  if (dolphinClip) { const a = mixer.clipAction(dolphinClip); a.setLoop(THREE.LoopRepeat, Infinity); actions.dolphin = a; }
  boneByName = findBones(model);
  window.__boneCount = Object.keys(boneByName).length;
  window.__clips = gltf.animations.map(a => a.name + ':' + a.duration.toFixed(2)).concat(['dolphin:4.00']);
  skeletonHelper = new THREE.SkeletonHelper(model);
  skeletonHelper.material.depthTest = false;
  skeletonHelper.renderOrder = 7;
  skeletonHelper.visible = opt.skeleton;
  scene.add(skeletonHelper);
  // ghost: second parse, translucent orange, error-posture offset
  const g2 = await loader.parseAsync(buf.slice(0), '');
  ghostModel = g2.scene;
  const ghostMat = new THREE.MeshBasicMaterial({
    color: 0xe8540c, transparent: true, opacity: 0.13, depthWrite: false });
  ghostModel.traverse(o => {
    if (o.isMesh) {
      if (o.geometry) o.geometry.morphAttributes = {};
      if (o.morphTargetInfluences) o.morphTargetInfluences = o.morphTargetInfluences.map(() => 0);
      o.material = ghostMat;
      o.frustumCulled = false;
      o.renderOrder = 5;
      if (/water|pool|lane/i.test(o.name || '')) o.visible = false;
    }
  });
  ghostModel.visible = opt.ghost;
  scene.add(ghostModel);
  ghostMixer = new THREE.AnimationMixer(ghostModel);
  ghostActions = pickActions(g2, ghostMixer);
  const ghostDolphin = buildDolphinClip(g2);
  if (ghostDolphin) { const a = ghostMixer.clipAction(ghostDolphin); a.setLoop(THREE.LoopRepeat, Infinity); ghostActions.dolphin = a; }
}

const GHOST_ERR = {
  breast: { label: '錯誤對照：抬頭過高、髖下沉', pitch: 0.16, dy: -0.07 },
  back:   { label: '錯誤對照：坐姿屈髖、頭抬高', pitch: -0.14, dy: -0.05 },
  fly:    { label: '錯誤對照：抬頭出水、腰塌髖沉', pitch: 0.15, dy: -0.09 },
  free:   { label: '錯誤對照：抬頭望前、肘下沉', pitch: 0.10, dy: -0.04 },
  dolphin:{ label: '錯誤對照：抬頭過早、深度過淺（受興波阻力）', pitch: 0.18, dy: 0.22 },
};
function actionKey() {
  return state.stroke === 'free' && state.kick === '2' ? 'free2' : state.stroke;
}
function setStrokeAction() {
  for (const k in actions) actions[k].stop();
  for (const k in ghostActions) ghostActions[k].stop();
  const ak = actionKey();
  if (actions[ak]) actions[ak].play();
  if (ghostActions[ak]) ghostActions[ak].play();
  const err = GHOST_ERR[state.stroke];
  if (ghostModel) {
    ghostModel.rotation.z = err.pitch;
    ghostModel.position.y = err.dy;
  }
  const gl = document.getElementById('ghostLabel');
  const GHOST_EN = { breast:'Error ghost: head lifted too high, hips sunk', back:'Error ghost: seated hip flexion, head lifted', fly:'Error ghost: head lifted out, lumbar sag hips sunk', free:'Error ghost: head lifted looking forward, elbow dropped', dolphin:'Error ghost: head lifted too early, too shallow (wave drag)' };
  if (gl) gl.textContent = LANG === 'en' ? GHOST_EN[state.stroke] : err.label;
}
function applyTime() {
  const time = state.t / FPS;
  if (mixer) { mixer.setTime(time); }
  if (ghostMixer) { ghostMixer.setTime(time); }
  // fine-v2: feed mean morph activation to wet-skin flush/normal detail
  if (model) {
    let sum = 0, cnt = 0;
    model.traverse(o => {
      if (o.morphTargetInfluences) for (const v of o.morphTargetInfluences) { sum += v; cnt++; }
    });
    sharedUniforms.uMuscle.value = cnt ? Math.min(1, (sum / cnt) * 2.2) : 0.3;
  }
  if (model) model.updateMatrixWorld(true);
  updateGuides();
}

// ---------- guides: force arrows + roll axis ----------
let guideGroup, rollAxisLine, rollAxisEnds = [];
const forceArrows = {};
const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3();
function buildGuides() {
  guideGroup = new THREE.Group();
  for (const [tag, color] of [['handL', 0xe8730c], ['handR', 0xe8730c],
                              ['footL', 0x0b8fa4], ['footR', 0x0b8fa4]]) {
    const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.3, color, 0.09, 0.05);
    forceArrows[tag] = arrow;
    guideGroup.add(arrow);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
  rollAxisLine = new THREE.Line(geo,
    new THREE.LineBasicMaterial({ color: 0x7b3fa0, transparent: true, opacity: 0.95, depthTest: false }));
  rollAxisLine.frustumCulled = false;
  rollAxisLine.renderOrder = 7;
  guideGroup.add(rollAxisLine);
  for (let i = 0; i < 2; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0x7b3fa0 }));
    guideGroup.add(s);
    rollAxisEnds.push(s);
  }
  guideGroup.visible = opt.guides;
  scene.add(guideGroup);
}
const prevPos = {}, jointVel = {};
function boneWorld(re, out) {
  const b = boneMatching(re);
  if (!b) return null;
  return b.getWorldPosition(out);
}
function updateGuides() {
  if (!guideGroup || !model) return;
  const specs = {
    handL: /(hand|wrist|palm).*(_?l|left)/i, handR: /(hand|wrist|palm).*(_?r|right)/i,
    footL: /(foot|ankle).*(_?l|left)/i, footR: /(foot|ankle).*(_?r|right)/i,
  };
  // velocity by sampling pose at t-2 and t+2 frames (deterministic, scrub-safe)
  const saved = state.t;
  const poseCache = {};
  const posAt = (tt, re) => {
    const key = ((tt % NFRAMES) + NFRAMES) % NFRAMES;
    if (!poseCache[key]) {
      if (mixer) mixer.setTime(key / FPS);
      model.updateMatrixWorld(true);
      poseCache[key] = {};
      for (const t2 in specs) poseCache[key][t2] = boneWorld(specs[t2], new THREE.Vector3());
    }
    const tag2 = Object.keys(specs).find(k => specs[k] === re);
    return poseCache[key][tag2];
  };
  for (const tag in specs) {
    const arrow = forceArrows[tag];
    const p = posAt(saved, specs[tag]);
    if (!p) { arrow.visible = false; continue; }
    const pa = posAt(saved - 2, specs[tag]);
    const pb = posAt(saved + 2, specs[tag]);
    _v1.copy(pb).sub(pa).multiplyScalar(FPS / 4); // m/s at 1x
    jointVel[tag] = _v1.clone();
    prevPos[tag] = p.clone();
    const speed = _v1.length();
    const dolphinHand = state.stroke === 'dolphin' && tag.startsWith('hand');
    const thresh = state.stroke === 'dolphin' ? 0.75 : 0.45;
    const show = opt.guides && !dolphinHand && p.y < 0.06 && speed > thresh;
    arrow.visible = show;
    if (show) {
      arrow.position.copy(p);
      arrow.setDirection(_v2.copy(_v1).multiplyScalar(-1).normalize());
      arrow.setLength(Math.min(0.95, 0.22 + speed * 0.30), 0.13, 0.075);
    }
  }
  if (mixer) mixer.setTime(saved / FPS);
  model.updateMatrixWorld(true);
  const pelvis = boneWorld(/pelvis|hips|root/i, new THREE.Vector3());
  const head = boneWorld(/^head|head$/i, new THREE.Vector3());
  rollAxisLine.visible = state.stroke !== 'dolphin';
  rollAxisEnds.forEach(s2 => s2.visible = state.stroke !== 'dolphin');
  if (pelvis && head) {
    _v1.copy(head).sub(pelvis).normalize();
    const pos = rollAxisLine.geometry.attributes.position;
    pos.setXYZ(0, pelvis.x - _v1.x * 0.55, pelvis.y - _v1.y * 0.55, pelvis.z - _v1.z * 0.55);
    pos.setXYZ(1, head.x + _v1.x * 0.35, head.y + _v1.y * 0.35, head.z + _v1.z * 0.35);
    pos.needsUpdate = true;
    rollAxisEnds[0].position.set(pos.getX(0), pos.getY(0), pos.getZ(0));
    rollAxisEnds[1].position.set(pos.getX(1), pos.getY(1), pos.getZ(1));
  }
}

// ---------- splash + bubble particles ----------
const PMAX = 1500;
const pPos = new Float32Array(PMAX * 3), pVel = new Float32Array(PMAX * 3);
const pLife = new Float32Array(PMAX), pKind = new Float32Array(PMAX), pSize = new Float32Array(PMAX);
let pCursor = 0, particlePoints = null;
function buildParticles() {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aKind', new THREE.BufferAttribute(pKind, 1).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('aLife', new THREE.BufferAttribute(pLife, 1).setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      attribute float aSize; attribute float aKind; attribute float aLife;
      varying float vKind; varying float vFade;
      void main(){
        vKind = aKind;
        vFade = clamp(aLife * 2.0, 0.0, 1.0);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * 720.0 / max(0.4, -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vKind; varying float vFade;
      void main(){
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float ring = smoothstep(0.5, 0.42, d) - smoothstep(0.34, 0.10, d) * 0.55;
        vec3 col = vKind > 1.5 ? vec3(0.97,0.99,1.0)
          : mix(vec3(0.75,0.92,1.0), vec3(0.95,0.99,1.0), vKind);
        float a = (vKind > 1.5 ? smoothstep(0.5,0.05,d) * 0.38
          : vKind < 0.5 ? ring * 0.85 : smoothstep(0.5,0.15,d) * 0.8) * vFade;
        gl_FragColor = vec4(col, a);
      }`,
  });
  particlePoints = new THREE.Points(geo, mat);
  particlePoints.frustumCulled = false;
  particlePoints.renderOrder = 6;
  for (let i = 0; i < PMAX; i++) pPos[i * 3 + 1] = -10;
  particlePoints.visible = opt.particles;
  scene.add(particlePoints);
}
function emitParticles(seedOnly) {
  if (!opt.particles) return;
  for (const tag of ['handL', 'handR', 'footL', 'footR']) {
    const p = prevPos[tag], v = jointVel[tag];
    if (!p || !v) continue;
    const speed = v.length();
    const underwater = p.y < -0.02, nearSurface = Math.abs(p.y) < 0.16;
    let rate = 0;
    if (underwater && speed > 0.7) rate = (speed - 0.7) * 55;
    if (nearSurface && speed > 1.1) rate = Math.max(rate, (speed - 1.1) * 70);
    if (seedOnly) rate = Math.max(rate, underwater ? 26 : 10);
    let n = rate * (seedOnly ? 3.0 : 0.05);
    while (n > 0) {
      if (n < 1 && Math.random() > n) break;
      n -= 1;
      const k = pCursor; pCursor = (pCursor + 1) % PMAX;
      pPos.set([p.x + (Math.random() - 0.5) * 0.09,
                Math.max(p.y, underwater ? p.y : 0) + (Math.random() - 0.5) * 0.05,
                p.z + (Math.random() - 0.5) * 0.09], k * 3);
      pVel.set([v.x * 0.3, underwater ? 0.25 + Math.random() * 0.35 : 0.7 + Math.random() * 1.1,
                v.z * 0.3], k * 3);
      const foam = !underwater && nearSurface && Math.random() < 0.45;
      pKind[k] = underwater ? 0 : (foam ? 2 : 1);
      if (foam) { pPos[k*3+1] = 0.004; pVel[k*3+1] = 0; }
      pLife[k] = underwater ? 0.9 + Math.random() * 1.1
        : foam ? 0.9 + Math.random() * 0.9 : 0.45 + Math.random() * 0.5;
      pSize[k] = foam ? 0.035 + Math.random() * 0.05
        : 0.012 + Math.random() * 0.024;
    }
  }
  // Freestyle roll-breathing exhale bubbles (Gemini standard +
  // agy high audit 2027-01-01): underwater exhale ~75% of cycle
  // (f82-f17 = 192/256f) as a steady stream of SMALL bubbles from
  // mouth/nose, accelerating to a finish burst as R pushes/exits
  // (f236-f8), tapering to zero before the mouth clears (f33-53
  // inhale, one goggle under); no bubbles while inhaling/returning.
  if (state.stroke === 'free' && model) {
    const f = ((state.t % NFRAMES) + NFRAMES) % NFRAMES;
    let rate = 0;
    if (f >= 82 && f <= 235) rate = 9;                    // steady trickle
    else if (f > 235) rate = 9 + (f - 235) / 20 * 8;      // ramp up
    else if (f <= 8) rate = 20;                           // finish burst
    else if (f <= 17) rate = 20 * (1 - (f - 8) / 9);      // taper, stop
    if (rate > 0) {
      const jaw = boneWorld(/jaw/i, new THREE.Vector3());
      if (jaw && jaw.y < -0.01) {
        let n = rate * (seedOnly ? 3.0 : 0.05);
        while (n > 0) {
          if (n < 1 && Math.random() > n) break;
          n -= 1;
          const k = pCursor; pCursor = (pCursor + 1) % PMAX;
          pPos.set([jaw.x - 0.03 + (Math.random() - 0.5) * 0.03,
                    jaw.y - 0.04 + (Math.random() - 0.5) * 0.03,
                    jaw.z + 0.02 + (Math.random() - 0.5) * 0.03], k * 3);
          pVel.set([-0.18 - Math.random() * 0.12,
                    0.22 + Math.random() * 0.22,
                    (Math.random() - 0.5) * 0.06], k * 3);
          pKind[k] = 0;
          pLife[k] = 0.8 + Math.random() * 0.9;
          pSize[k] = 0.008 + Math.random() * 0.012;  // small bubbles
        }
      }
    }
  }
}
function updateParticles(dt) {
  if (!particlePoints) return;
  for (let i = 0; i < PMAX; i++) {
    if (pLife[i] <= 0) continue;
    pLife[i] -= dt;
    const k = i * 3;
    if (pKind[i] > 1.5) { // surface foam: drift + expand + fade
      pPos[k] += (pVel[k] * 0.4 - 0.05) * dt;
      pPos[k + 2] += pVel[k + 2] * 0.4 * dt;
      pSize[i] += dt * 0.045;
      if (pLife[i] <= 0) pPos[k + 1] = -10;
      continue;
    }
    if (pKind[i] < 0.5) {
      pVel[k + 1] += 1.6 * dt;
      pPos[k] += Math.sin((i % 17) + pLife[i] * 9.0) * 0.10 * dt; // bubble wobble
      pPos[k] += pVel[k] * dt; pPos[k + 1] += pVel[k + 1] * dt; pPos[k + 2] += pVel[k + 2] * dt;
      if (pPos[k + 1] > -0.01) pLife[i] = Math.min(pLife[i], 0.05);
    } else {
      pVel[k + 1] -= 5.5 * dt;
      pPos[k] += pVel[k] * dt; pPos[k + 1] += pVel[k + 1] * dt; pPos[k + 2] += pVel[k + 2] * dt;
      if (pPos[k + 1] < -0.03) pLife[i] = 0;
    }
    if (pLife[i] <= 0) pPos[k + 1] = -10;
  }
  for (const a of ['position', 'aLife', 'aSize', 'aKind']) {
    particlePoints.geometry.attributes[a].needsUpdate = true;
  }
}

// ---------- captions / UI (data256) ----------
const $ = (id) => document.getElementById(id);
const BREATH = {
  breast: { win: [0.44, 0.59], amp: 0.055 }, back: { win: [0.58, 0.82], amp: 0.045 },
  fly: { win: [0.44, 0.63], amp: 0.060 }, free: { win: [0.09, 0.25], amp: 0.050 },
  dolphin: { win: [0.90, 1.0], amp: 0.020 },
};
function breathAmount() {
  const b = BREATH[state.stroke];
  const p = ((state.t % NFRAMES) + NFRAMES) % NFRAMES / NFRAMES;
  const [a, c] = b.win;
  if (p >= a && p <= c) return Math.sin((p - a) / (c - a) * Math.PI);
  const d = p < a ? (a - p) : (p - c);
  return Math.max(0, 0.35 - d * 1.4);
}
let lastFrameShown = -1;
function strokeData(key) {
  if (key === 'dolphin') return DOLPHIN[LANG];
  const base = DATA.strokes[key];
  if (LANG !== 'en') return base;
  const en = DATA_EN[key];
  return { ...base, label: STROKE_LABEL.en[key],
    frames: base.frames.map((f, i) => ({ ...f, name: en.frames[i][0], tick: en.frames[i][1],
      breath: en.frames[i][2], pos: en.frames[i][3], tip: en.frames[i][4] })),
    events: base.events.map((e, i) => [e[0], en.events[i], TEMPO_EN[e[2]] || e[2]]),
    errors: en.errors, velocityNotes: en.velocityNotes };
}
function eventAt(stroke, pct) {
  let ev = stroke.events[stroke.events.length - 1];
  for (const e of stroke.events) if (pct >= e[0]) ev = e;
  return ev;
}
function updateCaption(force) {
  const stroke = strokeData(state.stroke);
  const idx = Math.floor(state.t) % NFRAMES;
  if (!force && idx === lastFrameShown) return;
  lastFrameShown = idx;
  const m = stroke.frames256[idx];
  const fr = stroke.frames[m.anchor];
  const pct = idx / NFRAMES * 100;
  const ev = eventAt(stroke, pct);
  $('frameTag').textContent = T().frameTag(STROKE_LABEL[LANG][state.stroke], idx, fr.name);
  $('capTitle').textContent = T().capTitle(STROKE_LABEL[LANG][state.stroke], idx, pct, ev[1], ev[2]);
  $('capTip').textContent = T().capTip(fr.name, fr.tip);
  $('capMeta').textContent = T().capMeta(fr.breath, fr.pos, fr.pitch, fr.roll, fr.hip);
  const a = m.angles, fg = m.fingers;
  const en = LANG === 'en';
  const chips = en ? [
    `L shoulder ${a.L.shoulder}° / L elbow ${a.L.elbow}°`,
    `R shoulder ${a.R.shoulder}° / R elbow ${a.R.elbow}°`,
    `L hip ${a.L.hip}° / L knee ${a.L.knee}°`,
    `R hip ${a.R.hip}° / R knee ${a.R.knee}°`,
    `Trunk pitch ${m.pitch}°`,
    `Shoulder roll ${Math.abs(m.rollUp)}° / Hip roll ${Math.abs(m.rollLo)}°`,
    state.stroke === 'dolphin' ? `Hip depth ${m.hipCm} cm` : `Hip height ${m.hipCm} cm`,
    `L fingers spread ${fg.L.spread}° flex ${fg.L.curl}° palm ${fg.L.palm_pitch}°`,
    `R fingers spread ${fg.R.spread}° flex ${fg.R.curl}° palm ${fg.R.palm_pitch}°`,
    `Chest expansion ${(breathAmount() * BREATH[state.stroke].amp * 100).toFixed(1)}%`,
  ] : [
    `左肩 ${a.L.shoulder}° / 左肘 ${a.L.elbow}°`,
    `右肩 ${a.R.shoulder}° / 右肘 ${a.R.elbow}°`,
    `左髖 ${a.L.hip}° / 左膝 ${a.L.knee}°`,
    `右髖 ${a.R.hip}° / 右膝 ${a.R.knee}°`,
    `軀幹俯仰 ${m.pitch}°`,
    `肩滾轉 ${Math.abs(m.rollUp)}° / 髖滾轉 ${Math.abs(m.rollLo)}°`,
    state.stroke === 'dolphin' ? `髖部深度 ${m.hipCm}cm` : `髖高 ${m.hipCm}cm`,
    `左手指張開 ${fg.L.spread}° 屈曲 ${fg.L.curl}° 掌面 ${fg.L.palm_pitch}°`,
    `右手指張開 ${fg.R.spread}° 屈曲 ${fg.R.curl}° 掌面 ${fg.R.palm_pitch}°`,
    `胸廓擴張 ${(breathAmount() * BREATH[state.stroke].amp * 100).toFixed(1)}%`,
  ];
  if (m.headYaw) chips.push(LANG === 'en' ? `Head turn ${m.headYaw}°` : `頭側轉 ${m.headYaw}°`);
  if (state.stroke === 'free') chips.push(kickBeatLabel(idx));
  $('capChips').innerHTML = chips.map(c => `<span class="chip">${c}</span>`).join('');
}
function buildTicks() {
  const stroke = strokeData(state.stroke);
  $('ticks').innerHTML = stroke.anchorPhasePct.map((pct, i) =>
    `<button class="tick" style="left:${pct}%" data-pct="${pct}" ` +
    `title="${stroke.frames[i].name}" aria-label="${stroke.frames[i].name}">${i + 1}<span>${stroke.frames[i].tick || stroke.frames[i].name.split('／')[0]}</span></button>`
  ).join('');
  document.querySelectorAll('#ticks .tick').forEach(b =>
    b.addEventListener('click', () => {
      setPlaying(false);
      state.t = parseFloat(b.dataset.pct) / 100 * NFRAMES;
    }));
}

// Freestyle kick beat indicator (agy Neon-high grid 2027-01-01):
// 6-beat troughs L f109(beat1 heavy)/193(3)/23(5), R f237(4 heavy)/
// 65(6)/151(2); downbeat velocity peaks at entries f98/f226.
// 2-beat: only diagonal beats L f109 / R f237, streamline between.
function kickBeatLabel(f) {
  if (LANG === 'en') {
    if (state.kick === '2') {
      if (f >= 72 && f <= 119) return '2-beat: beat 1 left heavy ↔ right hand entry';
      if (f >= 200 && f <= 247) return '2-beat: beat 2 right heavy ↔ left hand entry';
      return '2-beat: streamline glide (no stopping/scissoring while breathing)';
    }
    const beatsEn = [[23, 5, 'left light'], [65, 6, 'right light (kicking while breathing)'],
      [109, 1, 'left heavy ↔ right entry'], [151, 2, 'right light'],
      [193, 3, 'left light'], [237, 4, 'right heavy ↔ left entry']];
    for (const [tr, n, label] of beatsEn) {
      const d = ((f - tr) % 256 + 256) % 256;
      if (d <= 10 || d >= 234) return `6-beat: beat ${n} ${label}`;
    }
    return '6-beat: 1-2-3 / 4-5-6, beats 1 & 4 heavy diagonal';
  }
  if (state.kick === '2') {
    if (f >= 72 && f <= 119) return '二拍打腿：第1拍 左腳重拍 ↔ 右手入水';
    if (f >= 200 && f <= 247) return '二拍打腿：第2拍 右腳重拍 ↔ 左手入水';
    return '二拍打腿：流線滑行（換氣不停腳、不剪刀）';
  }
  const beats = [[23, 5, '左腳輕拍'], [65, 6, '右腳輕拍（換氣中維持打腿）'],
    [109, 1, '左腳重拍 ↔ 右手入水'], [151, 2, '右腳輕拍'],
    [193, 3, '左腳輕拍'], [237, 4, '右腳重拍 ↔ 左手入水']];
  for (const [tr, n, label] of beats) {
    const d = ((f - tr) % 256 + 256) % 256;
    if (d <= 10 || d >= 234) return `六拍打腿：第${n}拍 ${label}`;
  }
  return '六拍打腿：1-2-3／4-5-6，第1、4拍重拍對角';
}

// ---------- variable-pace workout (Gemini shares + agy high audit) ----------
// 1800m standard; 1200m condensed / 2400m advanced keep proportions,
// alternating sets stay even-count. RPE = subjective effort 1-10.
const WORKOUT = {
  intro: '目標：練二拍（長距離省力）↔六拍（加速衝刺）變速切換。對角原則全程不變——右手入水左腳重拍、左手入水右腳重拍；換氣時腳不停、不剪刀。距離按25m池，RPE 為主觀用力（1最輕、10全力）。',
  rows1800: [
    ['熱身 300m', '200m自由輕鬆二拍＋100m仰泳／蛙泳交替', '3–4', '連續，或每100m休15–20秒', '長划、穩吐氣，喚醒對角節奏'],
    ['分解 400m（8×50m）', '四式分解各2×50m（25m分解＋25m游）：①前交叉對角拍 ②單臂自由 ③六踢切換 ④2轉6變速', '4–5', '每50m休15–20秒', '入水該瞬間對側腳先重拍；雙腳窄幅不剪刀'],
    ['主項A 4×100m', '每100m：前75m二拍巡航＋後25m六拍加速', '5–6 → 8', '每100m休25–30秒', '75m轉牆即換六拍，切勿縮短划幅'],
    ['主項B 8×50m', '奇數50m二拍輕鬆、偶數50m六拍快游，交替', '4–5／8–8.5', '奇數後休15–20秒、偶數後休25–30秒', '拉開省力與加速的對比，換氣維持打腿'],
    ['瞬時速度 6×25m', '六拍全速', '8.5–9', '每25m休30–40秒', '第1、4拍錨定入水，切勿亂踢搶頻'],
    ['緩和 150m', '輕鬆二拍＋仰泳開肩', '2–3', '連續', '放鬆肩頸、排走乳酸'],
  ],
  variants: [
    ['熱身', '200m', '300m', '400m', '3–4'],
    ['分解（對角／單臂／六踢切換／2轉6）', '4×50m＝200m', '8×50m＝400m', '10×50m＝500m', '4–5'],
    ['主項A（前75二拍＋後25六拍）', '3×100m＝300m', '4×100m＝400m', '6×100m＝600m', '5–6→8'],
    ['主項B（奇二拍輕／偶六拍快）', '6×50m＝300m', '8×50m＝400m', '10×50m＝500m', '4–5／8–8.5'],
    ['瞬時速度（六拍全速）', '4×25m＝100m', '6×25m＝150m', '8×25m＝200m', '8.5–9'],
    ['緩和', '100m', '150m', '200m', '2–3'],
    ['總距離', '1200m', '1800m', '2400m', '—'],
  ],
  drills: [
    '前交叉對角拍：前手伸直等候，移臂手入水該瞬間先用對側腳打一下重拍（右手入水→左腳、左手入水→右腳），滑行時雙腳流線不胡亂踢。',
    '單臂自由（25m右／25m左）：非划水手前伸，孤立感受單側對角反扭力，何處換氣剪刀一試便知。',
    '六踢切換：側身窄幅打六拍（檢查雙腳於身體寬度之內、呼吸放鬆），一划轉去另一側，轉身該划用重拍錨定。',
    '2轉6變速：25m二拍＋25m六拍交替，預演主項A／B的換檔，換氣全程不停腳。',
  ],
  safety: [
    '肩部：前肩有夾痛即降速；入水保持肩寬軌道不越過中線，靠髖滾轉30–40°減壓。',
    '切勿憋氣：25m衝刺都切勿全程憋氣或過度限制呼吸，水下連續吐氣、每2–3划正常吸氣，防淺水昏厥，獨自游尤其要小心。',
    '腳抽筋／腰：踝放鬆鞭打切勿鎖死，核心輕收不塌腰；小腿抽筋即轉二拍輕鬆或休息補水。',
    '有痛即停：課表為教學示範，下水請在教練指導及安全水域進行。',
  ],
};
function workoutHTML(printMode) {
  const tbl = (head, rows) => '<div class="tblwrap"><table><tr>' +
    head.map(h => `<th>${h}</th>`).join('') + '</tr>' +
    rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') +
    '</table></div>';
  return `<p>${WORKOUT.intro}</p>` +
    '<h4>標準版 1800m</h4>' +
    tbl(['階段', '內容', 'RPE', '休息', '重點'], WORKOUT.rows1800) +
    '<h4>精簡 1200m／標準 1800m／進階 2400m 對照</h4>' +
    tbl(['階段', '精簡1200m', '標準1800m', '進階2400m', 'RPE'], WORKOUT.variants) +
    '<h4>分解練習要點</h4><ol>' + WORKOUT.drills.map(e => `<li>${e}</li>`).join('') + '</ol>' +
    '<h4>安全提示</h4><ol>' + WORKOUT.safety.map(e => `<li>${e}</li>`).join('') + '</ol>';
}

// ---------- detailed breakdown (Gemini standards + leg audit 2027-01-01) ----------
const BREAKDOWN = {
  breast: { title: '蛙腳四步拆分：收・翻・蹬・夾（＋滑行）', items: [
    '節奏總綱：外划時雙腿不動保持流線；內划抱水時開始收腿；雙手前伸過半才翻腳；手臂伸直鎖定後才爆發蹬夾。',
    '① 收腿（約53–70%）：慢收，腳跟向臀部收（不是膝向胸頂），大腿軀幹夾角實測最小約139°，膝距最大0.33m≈0.8倍肩寬（窄膝校準），忌膝外張、忌大腿前頂增阻、腳跟切勿出水。',
    '② 翻腳（約62–72%）：手前伸過半先開始勾腳外翻，切勿收腿時就撇開腳趾（實測腳趾外翻角由收腿12°漸增至翻腳完成75°，踝內角最小78°）；膝窄於踝（膝距0.33m、踝距0.69m），腳掌轉到向後向外成蹬面（大腳趾該側低約3cm），手伸直鎖定該時剛好翻好；翻得太早鬆腳為常見錯誤。',
    '③ 蹬夾（約71–83%）：手伸直鎖定先爆發，腳掌保持向後蹬面弧形向外向後蹬，再轉向內（腳掌由向後向外轉為向後向內）鞭夾，雙腳加速靠攏，末端伸直併攏繃腳尖；全程腳趾水下（實測最高約-11cm），蹬夾快於收腿，切勿拖。',
    '④ 滑行（約83%起）：手臂前伸、頭低、腿併直滑行，速度跌至接近划速才開始外划；節奏為划手→呼吸→蹬腳→滑行，手腳切勿同時發力。',
  ]},
  fly: { title: '蝶泳五階段＋海豚腿拆分', items: [
    '① 入水：雙手肩寬入水，掌面45°向外下，指尖先切水，同步第一次打腿下打，頭早於手入水。',
    '② 外掃抓水：雙手外掃至約1.5倍肩寬（實測腕距峰值約1.58倍肩寬），高肘EVF——肘高於手0.27m、前臂傾角收至13–16°近垂直對水（校準後）。',
    '③ 內掃：高肘抱水向內向後，肘屈約90°，雙掌在腹下靠攏成鎖匙孔，忌肘下沉、忌手過中線。',
    '④ 推水出水：推至大腿旁，小指先出水，同步第二次打腿（更大更深）；吸氣早——推水時下巴貼水快吸，頭早回水，忌抬頭過高沉髖。',
    '⑤ 低空移臂：雙臂貼水面低空前移（實測腕高最高+13cm），放鬆肩頸，頭先入水帶動壓胸波浪。',
    '海豚腿：髖→膝→踝波浪傳遞；下打前屈髖屈膝60–70°再爆發伸膝鞭打；上抬腳跟貼近水面不出水；每週期兩次打腿，第二次（推水出水時）更大更深。',
  ]},
  back: { title: '背泳手六階段＋打腿（Gemini指南＋YouTube學習，2027-01-01放慢重做）', items: [
    '節奏放慢：背式1×＝5.0秒/週期（其他三式4.0秒），預設0.5×慢動作＝10秒/週期；手部相位重分配——水下57%／移臂43%（舊版65%／35%移臂太趕），一手推完另一手入水，無停頓風車式交替。舊版划水段手腕曾停滯後瞬移（實測29.8m/s），已重建S形軌跡，腕速全程平滑加速（峰值1.45m/s@1×）。',
    '身體：肩髖長軸一體滾轉40–45°（實測肩±44°、髖±41°，校準後），頭靜止、耳浸水、面出水，切勿跟手左右擺頭。',
    '① 入水：直臂（肘內角實測170°）11/1點尾指先入水（實測尾指低於拇指約7cm，掌向外），於肩線不越過中線、切勿拍水。',
    '② 抓水：入水即下沉抓水15–30cm（實測下壓段腕深約22–31cm），屈肘至約90°（實測最小91°），掌向前（向腳方向）錨定，切勿滑行等、切勿直臂向下掃。',
    '③ 拉水：貼身側近水面S形向後拉，掌同前臂向腳推水，速度逐漸加快（實測腕速平均由0.64升至1.06m/s@1×）；手保持自己一側，忌過中線、忌向深處掃。模型中段實測腕最深約47cm（滾轉時肩下沉的幾何），下水以貼身側感覺為準。',
    '④ 推水：過腰伸直推過髖到大腿外側（實測腕過髖約5–6cm），掌向下壓水完成推進。⑤ 出水：拇指先出水（實測拇指高於尾指約7cm，掌向大腿），忌尾指先出扭肩。手腕全程保持堅挺微屈（實測屈腕≤26°，舊版抓水曾折腕122°已修）。',
    '⑥ 移臂：直臂放鬆（實測肘167–173°，不鎖死）沿垂直弧線過肩前移；出水後先保持拇指先，過最高點前後平滑轉腕約180°（最高點掌向腳），入水前已轉定尾指先，切勿臨入水先翻腕；忌屈肘移臂、忌手過面、忌拍水入水。',
    '打腿：六拍打腿配左右臂交替；上打是推進段——髖部發力大腿帶小腿向上鞭打，腳背推水，腳尖在水面「沸水」不出水；下打放鬆伸直回落。膝蓋朝上、膝保持水下（實測膝最高-0.7至-4.4cm），忌屈髖坐姿打腿（膝出水）、忌腳掌踢出水花。',
  ]},
  free: { title: '自由式轉體呼吸＋肩膀滾轉＋二拍／六拍打腿', items: [
    '肩膀滾轉：核心帶動長軸滾轉35–45°（實測肩±42°、髖±28°同步，肩髖扭轉約15°），向划水該側沉肩、移臂該側肩膀抬出水面；滾轉峰值於移臂最高點之前少少，入水該時身體接近水平但即刻滾向入水該側，切勿全程平直游，亦切勿滾過45°。非呼吸該側頭保持穩定望池底，不跟身體一同滾轉；呼吸該時頭先隨滾轉側轉。',
    '轉體呼吸總綱：頭隨肩滾轉向移臂該側側轉吸氣，不抬頭望前（實測頭俯仰全程約10–13°不變、側轉峰值約90°）；耳部與面頰貼水，口於頭側 bow wave 氣穴之內出水，一側鏡片水下、一哪一側水上（實測吸氣峰值左鏡約-2cm、右鏡約+5cm、口約+1cm）。示範右側每2划吸一次；練習可每3划左右交替（雙側呼吸）練對稱。',
    '呼吸時機（與移臂同步）：右手推水、左手入水前伸（週期約88–94%）啟動轉頭；右手出水提肘移臂時吸氣（口出水約13–21%，第33–53幀）；吸完即刻回頭，移臂過頭肩之前搶先回正（約32%前頭已朝池底，右手約38%先入水）。前交叉節奏：一手前伸支撐、另一手划推，呼吸切勿打亂交替，忌轉頭太遲、忌吸完仍注視側方。',
    '吐氣時機：水下吐氣佔約75%週期，細氣泡由口鼻連續慢慢吐（見畫面氣泡），右手推水末段加速吐淨，才轉頭快吸；忌憋氣到最後一刻先一次過噴、忌出水吸氣該時先吐氣。',
    '入水配合：滾轉時機正確，入水手才可以於肩線附近伸直入水（實測入水肘約100°、手距中線約0.34m），移臂手有足夠淨空（腕高約+0.31m）；滾轉太早會浸低移臂手、入水變寬變屈。',
    '打腿總綱（對角線原則）：右手入水→左腳主導打、左手入水→右腳主導打。重拍下打速度峰值正中入水該瞬間（實測第98／226幀、約1.08m/s@1×），拍底於入水後約10幀；髖部發力、大腿帶小腿向下鞭打，膝蓋朝下、屈膝時小腿向上滯後，踝放鬆繃腳尖。頁面可切換二拍／六拍對照（切換不跳幀）。',
    '六拍打腿（衝刺加速，預設）：每完整週期1-2-3／4-5-6共六拍，每划三拍；第1、4拍為重拍對角（幅度約0.32m），第2、3、5、6拍輕拍（約0.23m、速度約0.65m/s）保持連續推進。拍距均勻（實測拍底間隔42–46幀），忌忽快忽慢、忌重拍打錯側。',
    '二拍打腿（長距離省力）：每划只打一下對角重拍（幅度與六拍重拍相若），其餘時間雙腳流線拖行、只輕微浮動平衡，切勿偷偷加拍變四拍；靠長划與滾轉推進，節省氧氣但加速慢，適合巡航與熱身緩和。',
    '換氣不停腳不剪刀：轉頭吸氣該時打腿節奏照舊，雙腳保持窄幅（實測踝距約0.15m、於髖寬之內），切勿雙腳左右撐開或上下大幅分開來平衡——剪刀腳是換氣沉髖、身體蛇行的主因。六拍換氣窗雙腳於中位交錯通過；二拍換氣時雙腳接近齊平流線。',
    '與背泳對照：同一條腿，俯臥膝點在髖–踝連線之下、仰臥在之上——方向弄反就會變成膝反鉸。幅度細密連續，配合長軸滾轉（實測肩±42°、髖±28°），腳尖恰好沸水切勿踢出水花。',
  ]},
};
function buildBreakdown() {
  const b = LANG === 'en' ? BREAKDOWN_EXTRA.en[state.stroke]
    : (BREAKDOWN[state.stroke] || BREAKDOWN_EXTRA.zh[state.stroke]);
  $('breakTitle').textContent = b.title;
  let items = b.items;
  if (state.stroke === 'free') {
    items = [LANG === 'en'
      ? `Now showing: ${state.kick === '2' ? '2-beat kick (distance economy) — note streamlined foot trail between heavy beats, feet level without scissoring while breathing' : '6-beat kick (sprint) — note beats 1 and 4 heavy diagonal, other light beats propelling continuously, kicking maintained while breathing'}. Use the Freestyle Kick buttons above to switch instantly without jumping frames.`
      : `目前展示：${state.kick === '2' ? '二拍打腿（長距離省力）——留意重拍之間雙腳流線拖行、換氣時雙腳齊平不剪刀' : '六拍打腿（衝刺加速）——留意第1、4拍重拍對角、其餘輕拍連續推進、換氣維持打腿'}。點擊上方「自由式打腿」按鈕可即時切換對照，幀數不跳。`].concat(items);
  }
  $('breakList').innerHTML = items.map(e => `<li>${e}</li>`).join('');
  const kb = $('kickBtns');
  if (kb) {
    kb.style.display = state.stroke === 'free' ? 'flex' : 'none';
    document.querySelectorAll('#kickBtns button').forEach(x =>
      x.classList.toggle('on', x.dataset.kick === state.kick));
    $('kickLabel').textContent = LANG === 'en'
      ? (state.kick === '2' ? 'One diagonal heavy beat per stroke, streamlined glide otherwise' : '1-2-3 / 4-5-6, beats 1 & 4 heavy diagonal')
      : (state.kick === '2' ? '每划一下對角重拍，其餘流線滑行' : '1-2-3／4-5-6，第1、4拍重拍對角');
  }
}
document.querySelectorAll('#kickBtns button').forEach(b =>
  b.addEventListener('click', () => {
    state.kick = b.dataset.kick;
    buildBreakdown(); updateCaption(true);
    setStrokeAction(); applyTime();
  }));
function renderContent() {
  $('workoutBody').innerHTML = LANG === 'en' ? workoutHTMLEn(tbl) : workoutHTML(false);
}

// ---------- biomechanics enrichment (Gemini shares + agy high audit) ----------
// Original infographic artwork generated for this page (no text in image;
// captions/data are HTML). Numbers are ranges: WR speeds solid, efficiency/
// energy/arm-leg splits approximate teaching values (agy fact-check).
const tbl = (head, rows) => '<div class="tblwrap"><table><tr>' +
  head.map(h => `<th>${h}</th>`).join('') + '</tr>' +
  rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') +
  '</table></div>';
function biomechHTML() {
  return `<figure><img class="info" alt="四式肌群資訊圖：自由式、背式、蛙式、蝶式主要肌群高亮" src="${window.SWIM_IMG_MUSCLE || ''}">
  <figcaption>原創資訊圖（上至下：自由式／背式／蛙式／蝶式），橙色＝主要發力肌群示意，不是精確百分比——肌電強度隨相位同技術大幅變化，坊間「闊背佔45%」一類數字無統一實測依據。下表用★★★主動肌／★★協同穩定分級。</figcaption></figure>` +
  tbl(['泳式', '★★★ 主動推進肌', '★★ 協同／穩定', '推進力學要點'], [
    ['自由式', '闊背肌、胸大肌、肱三頭肌（推水）、前／中三角肌', '旋轉肌袖、前鋸肌、腹斜肌（滾轉傳導）、臀肌／股四頭', 'EVF高肘抱水：前臂早垂直對水，整個前臂＋手掌做槳面；長軸滾轉35–45°借核心力量'],
    ['背式', '闊背肌、後三角肌、大圓肌、胸大肌、肱二／三頭肌', '菱形肌、中下斜方、腹斜肌、膕繩肌（上踢推進）', '仰姿「等效EVF」為側向屈肘抓水：前臂垂直於前進方向、肘屈約90°；肩髖一體滾轉40–45°'],
    ['蛙式', '髖內收肌群、臀大／中肌、股四頭（鞭蹬）、胸大肌＋闊背（內掃）', '脛前／腓骨肌（翻腳）、核心抗伸展、上背伸肌', '窄膝鞭夾：膝窄於肩、踝外翻寬於膝，腳掌內側向後向內鞭夾；高肘內掃切勿壓到垂直向下'],
    ['蝶式', '闊背肌、胸大肌、三角肌、肱三頭、腹直肌＋豎脊肌、臀大肌＋股四頭＋膕繩', '旋轉肌袖、中下斜方、髂腰肌、小腿三頭', '行進波：壓胸→髖→膝→踝逐節延遲傳遞，振幅向腳遞增；每週期兩踢，推水出水那一踢更大'],
  ]) +
  '<p>本頁3D已按要點校準（實測）：自由／蝶EVF前臂傾角由32–34°收至10–16°（肘高於腕0.27–0.28m，腕軌跡不變）；背式肩滾轉±44°、髖±41°一體滾轉、頭部穩定；蛙膝距最大0.33m（0.8×肩寬）鞭夾收速2.59m/s；蝶行進波胸→脊→髖→膝→踝H2相位逐節延遲、兩踢拍底入水後＋推水出水（第二踢更深）。</p>';
}
function compareHTML() {
  const bar = (arm, leg) => `<div class="bar"><i style="width:${arm}%;background:#0b6fa4"></i><i style="width:${leg}%;background:#e8730c"></i></div>`;
  return tbl(['指標', '自由式', '蝶式', '背式', '蛙式'], [
    ['男子 50 米世界紀錄均速（含跳水）', '2.40 m/s（20.88s，麥克沃伊 2026）', '2.25 m/s（22.27s，戈沃羅夫 2018）', '2.12 m/s（23.55s，科列斯尼科夫 2023）', '1.93 m/s（25.95s，皮蒂 2017）'],
    ['水中巡航速度（約，自由式=100%）', '2.15–2.25 m/s（100%）', '1.95–2.10（約93%）', '1.85–1.95（約88%）', '1.65–1.80（約80%）'],
    ['推進效率（Froude，約）', '50–65%', '40–55%', '45–60%', '35–50%'],
    ['單位距離能量成本（中速約）', '最低 0.8–1.1 kJ/m', '高 1.2–1.6', '次低 1.0–1.3', '高 1.3–1.7'],
    ['手:腳推進（菁英約）', '85–90 : 10–15', '70–80 : 20–30', '80–85 : 15–20', '45–55 : 45–55'],
  ]) +
  '<h4>手（藍）:腳（橙）推進比例</h4>' +
  [['自由式', 87, 13], ['蝶式', 75, 25], ['背式', 82, 18], ['蛙式', 50, 50]]
    .map(([n, a, l]) => `${n} ${a}:${l}${bar(a, l)}`).join('') +
  '<ol>' +
  '<li>50m紀錄含跳水＋水下潛泳，中段純游速低約8–12%；蛙式週期內速度起伏最大（滑行慢、蹬夾爆發）。</li>' +
  '<li>推進效率切勿同總代謝效率混淆：後者只有約5–10%（遠低於單車20–25%），網上「自由式效率80–90%」為誇大。</li>' +
  '<li>同距離蝶／蛙耗能約自由式1.3–1.7倍（高速先接近2倍），「蝶式燃脂兩倍」為簡化講法。</li>' +
  '<li>現代波浪式蛙泳手臂貢獻達40–50%，不是舊教科書講的「手20%腳80%」；初學者才多數靠腳（約30:70）。自由式衝刺六拍腳可達15–20%，長距離二拍約5–10%主要穩定身體。</li></ol>';
}
function fifthHTML() {
  return `<figure><img class="info" alt="水下海豚潛泳與蝶式行進波資訊圖" src="${window.SWIM_IMG_WAVE || ''}">
  <figcaption>原創資訊圖：上＝水下海豚潛泳（流線型、推進箭頭向後）；下＝蝶式行進波（胸→髖→膝→踝）同兩踢。</figcaption></figure>` +
  '<ol>' +
  '<li><b>為何最快</b>（上方「海豚潛泳」分頁可觀看 3D 示範：流線型、行進波、深度與破水銜接）：水面高速游興波阻力佔總阻力約30–50%；潛入水下幾乎消除興波阻力，流線型又細迎水面，可以延續出發／轉身2.5–3.0m/s初速，快於水面游。</li>' +
  '<li><b>15米規則</b>：自由、背、蝶出發同每次轉身後，頭必須於15m線前破水。蛙式無15m規則——水下只准一次長划臂＋一次海豚踢＋一次蛙腿，第二次划臂收手前頭要出水。</li>' +
  '<li><b>最佳深度</b>約0.5–1.0m（理想0.6–0.8m）；潛過1.2m只會多游斜距浪費時間。</li>' +
  '<li><b>節奏</b>：菁英踢頻2.0–2.5Hz（每分鐘120–150下），腳尖振幅0.45–0.65m；波由胸腹傳到腳尖，切勿僅屈膝踢。</li>' +
  '<li><b>破水銜接</b>：速度跌到接近水面游速該時即刻接第一划，頭保持低、最後一踢同時水下起划，切勿滑到停先出水。</li>' +
  '<li><b>切勿盲目踢滿15m</b>：水下踢慢於水面游（大眾泳者／長距離疲勞時常見）硬撐只會更慢兼缺氧；練到踢速確實快於游速先加距離。切勿憋氣硬撐，防淺水昏厥，切勿獨自練長潛。</li></ol>';
}
function injuryHTML() {
  return tbl(['常見問題', '高風險泳式', '主要成因', '陸上預防練習'], [
    ['游泳肩（肩夾擠／旋轉肌腱）', '自由、蝶、背', '掉肘、拇指先入水過度內旋、手過中線、肩胛控制差、划手板過量', '彈力帶肩外旋2–3組×12–15（慢放3秒）每週3次；Prone Y-T-W／靠牆滑牆2–3×10–15；胸椎Open-book 2×8–10/側'],
    ['蛙泳膝（內側副韌帶／髕股）', '蛙', '膝外張過肩寬、髖內旋不足令膝外翻扭力、蛙腿量驟增', '蚌殼式／怪獸走2–3×12–15/側；Copenhagen plank 2–3×15–30秒/側；髖90-90活動度2×8–10/側'],
    ['下背痛（腰過伸）', '蝶、蛙', '胸椎硬令腰代償過伸、抬頭換氣太高、核心抗伸展弱', 'Dead bug／Hollow hold 2–3×8–12或20–40秒；Pallof press／側棒2–3×10–12/側，每週3次'],
    ['頸緊／拉傷', '全部', '抬頭換氣不隨滾轉、蛙蝶仰頭望前、背式低頭望腳', '收下巴（chin tuck）2×10–12（停5秒）每週3次；頭脊中立技術修正'],
  ]) +
  '<ol>' +
  '<li>負荷管理：週泳量增幅約≤10–15%；划手板≤單次量15–20%，肩疲勞即停；四式交替分散局部負荷。</li>' +
  '<li>紅旗：痛楚&gt;3/10、夜晚痛醒、熱身後越游越痛或痛超過24小時——停誘發動作，尋求運動物理治療評估。</li>' +
  '<li>技術本身即是預防：EVF切勿掉肘、入水不越過中線、蛙膝窄於肩、蝶蛙切勿靠腰過伸抬頭。本頁練習屬教學示範，有傷患請先諮詢專業人士。</li></ol>';
}
function renderInfo() {
  $('biomechBody').innerHTML = LANG === 'en' ? biomechHTMLEn(tbl, window.SWIM_IMG_MUSCLE) : biomechHTML();
  $('compareBody').innerHTML = LANG === 'en' ? compareHTMLEn(tbl) : compareHTML();
  $('fifthBody').innerHTML = LANG === 'en' ? fifthHTMLEn(window.SWIM_IMG_WAVE) : fifthHTML();
  $('injuryBody').innerHTML = LANG === 'en' ? injuryHTMLEn(tbl) : injuryHTML();
  $('recordsBody').innerHTML = recordsHTML(LANG, tbl);
}

function buildErrors() {
  const stroke = strokeData(state.stroke);
  $('errTitle').textContent = T().errTitle(STROKE_LABEL[LANG][state.stroke]);
  $('errList').innerHTML = stroke.errors.map(e => `<li>${e}</li>`).join('') +
    stroke.velocityNotes.map(e => `<li>${T().rhythm}${e}</li>`).join('');
}
function renderTips() {
  $('tipList').innerHTML = (LANG === 'en' ? TIPS_EN : DATA.tips).map(e => `<li>${e}</li>`).join('');
}

function showStroke(key) {
  state.stroke = key;
  document.querySelectorAll('#strokeTabs button').forEach(b =>
    b.classList.toggle('on', b.dataset.stroke === key));
  buildTicks(); buildErrors(); buildBreakdown(); updateCaption(true);
  const cl = document.getElementById('chipsLabel');
  if (cl) cl.textContent = state.stroke === 'dolphin' ? T().chipsLabelDolphin : T().chipsLabel;
  setView(state.view);
  setStrokeAction();
  applyTime();
  emitParticles(true);
  updateParticles(0.001);
  window.__ready = true;
}
document.querySelectorAll('#strokeTabs button').forEach(b =>
  b.addEventListener('click', () => { state.t = 0; showStroke(b.dataset.stroke); }));
document.querySelectorAll('#speedBtns button').forEach(b =>
  b.addEventListener('click', () => {
    state.speed = parseFloat(b.dataset.speed);
    document.querySelectorAll('#speedBtns button').forEach(x =>
      x.classList.toggle('on', x === b));
  }));
document.querySelectorAll('#viewBtns button[data-view]').forEach(b =>
  b.addEventListener('click', () => setView(b.dataset.view)));
document.querySelectorAll('#organicBtns button[data-opt]').forEach(b => {
  const k = b.dataset.opt;
  b.classList.toggle('on', !!opt[k]);
  b.addEventListener('click', () => {
    opt[k] = !opt[k];
    b.classList.toggle('on', opt[k]);
    if (k === 'wet') sharedUniforms.uWet.value = opt.wet ? 1 : 0;
    if (k === 'guides' && guideGroup) guideGroup.visible = opt.guides;
    if (k === 'skeleton' && skeletonHelper) skeletonHelper.visible = opt.skeleton;
    if (k === 'ghost' && ghostModel) ghostModel.visible = opt.ghost;
    if (k === 'particles' && particlePoints) {
      particlePoints.visible = opt.particles;
      if (opt.particles) { applyTime(); emitParticles(true); }
    }
  });
});
const playBtn = $('playBtn');
function setPlaying(p) {
  state.playing = p;
  playBtn.textContent = p ? T().pause : T().play;
}
playBtn.addEventListener('click', () => setPlaying(!state.playing));
$('prevBtn').addEventListener('click', () => {
  setPlaying(false);
  state.t = (Math.floor(state.t) + NFRAMES - 1) % NFRAMES;
});
$('nextBtn').addEventListener('click', () => {
  setPlaying(false);
  state.t = (Math.floor(state.t) + 1) % NFRAMES;
});
$('scrub').addEventListener('input', (e) => { state.t = parseInt(e.target.value, 10) / 100; });
$('printBtn').addEventListener('click', () => window.print());

// ---------- print sheet (incl. LGPL notice), rebuilt per language ----------
const LICENSE_PRINT =
  '<p>3D swimmer model and freestyle animation based on Swim3D by René (rene78), ' +
  'https://github.com/rene78/Swim3D , licensed under the GNU Lesser General Public ' +
  'License v2.1 (LGPL-2.1). Full license text: ' +
  'https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html<br>' +
  'Base mesh: &quot;Free Base Mesh&quot; by angelaxiotis (https://skfb.ly/YZ9Z), ' +
  'licensed under Creative Commons Attribution 4.0 (CC BY 4.0), ' +
  'https://creativecommons.org/licenses/by/4.0/<br>' +
  'Modifications (2026-12-31 to 2027-01-01): added breaststroke/backstroke/butterfly, reworked ' +
  'freestyle as 256-frame animations, full Rigify rig (918-bone source, 171 DEF deform joints), ' +
  'corrective/muscle morphs (41), muscle/skin textures, jammer/cap SDF audit fix, goggle strap, ' +
  'wet-skin beading/muscle flush, shader water/foam/lane floats, teaching interface with captions ' +
  'and guides, backstroke arm rebuild and slowed playback, freestyle roll-breathing, 6-beat kick ' +
  'recalibrated to diagonal-entry grid plus 2-beat kick clip, biomechanics calibration and original ' +
  'infographics, runtime-derived underwater dolphin kick clip (streamline-locked arms, traveling-wave ' +
  'trunk/legs, depth profile, breakout), bilingual written Traditional Chinese/English interface, ' +
  'and long-course 50 m world-record top-3 tables. Corresponding source (modified Swimmer.blend and ' +
  'frontend source) is provided with this file\'s distribution under LGPL-2.1. No warranty (LGPL-2.1 §§15–16).</p>';
function ankleLocal(v) {
  if (LANG !== 'en') return v;
  return v.replace(/蹠屈/g, ANKLE_EN['蹠屈']).replace(/背屈\(勾腳\)/g, ANKLE_EN['背屈(勾腳)'])
          .replace(/放鬆/g, ANKLE_EN['放鬆']);
}
function buildPrint() {
  const en = LANG === 'en';
  let html = en
    ? '<h1>Five-Stroke Swimming Technique Sheet</h1>' +
      '<p>Each stroke is a continuous 256-frame cycle (full Rigify 918-bone source, 171 DEF deform-joint SkinnedMesh); tables list the 8 key phases and cycle positions. Angles: shoulder 0° = arm by side pointing to feet, 180° = extended overhead; elbow/knee/hip 180° = fully straight. Fingers: together fingertips-first on entry, slightly spread on catch, relaxed slight flex in recovery. The underwater dolphin kick is synthesized at runtime from the butterfly traveling wave and breaststroke streamline; its labels are measured from the derived skeleton.</p>'
    : '<h1>五式游泳動作教學表</h1>' +
      '<p>每式 256 幀連續動作（全 Rigify 918 骨源檔、171 DEF 變形骨 SkinnedMesh），下表列 8 個關鍵相位及其週期位置。角度定義：肩角 0°＝手臂貼身指向腳、180°＝伸直指向頭前方；肘／膝／髖角 180°＝完全伸直。手指：入水併攏指尖先、抓水微張、移臂放鬆微屈。水下海豚潛泳於前端執行期由蝶式行進波與蛙式流線姿勢衍生合成，標籤為衍生骨架實測值。</p>';
  html += LICENSE_PRINT;
  for (const key of STROKE_KEYS) {
    const sd = strokeData(key);
    const kickTxt = key === 'free'
      ? (en ? '6-beat / 2-beat switchable, diagonal heavy beats' : '六拍／二拍可切換，對角重拍')
      : (en ? sd.kick.beats + ' beats/cycle' : sd.kick.beats + ' 拍／週期');
    html += `<h2>${STROKE_LABEL[LANG][key]}${en ? ' (kick: ' : '（打腿 '}${kickTxt}${en ? ')' : '）'}</h2>` +
      (en
        ? '<table><tr><th>Phase</th><th>Cycle %</th><th>Stage</th><th>Pitch°</th><th>Roll</th><th>Hip cm</th><th>Head & Breathing</th><th>L Shoulder/Elbow</th><th>R Shoulder/Elbow</th><th>L Hip/Knee/Ankle</th><th>R Hip/Knee/Ankle</th><th>Limb Position</th><th>Teaching Cue</th></tr>'
        : '<table><tr><th>相位</th><th>週期%</th><th>階段</th><th>俯仰°</th><th>滾轉</th><th>髖部cm</th><th>頭部與呼吸</th><th>左肩/肘</th><th>右肩/肘</th><th>左髖/膝/踝</th><th>右髖/膝/踝</th><th>手腳位置</th><th>教學要點</th></tr>');
    sd.frames.forEach((f, i) => {
      html += `<tr><td>${f.n}</td><td>${sd.anchorPhasePct[i]}</td><td>${f.name}</td><td>${f.pitch}</td>` +
        `<td>${en ? String(f.roll).replace(/左/g,'L ').replace(/右/g,'R ') : f.roll}</td><td>${f.hip}</td><td>${f.breath}</td><td>${f.armL}</td><td>${f.armR}</td>` +
        `<td>${ankleLocal(f.legL)}</td><td>${ankleLocal(f.legR)}</td><td>${f.pos}</td><td>${f.tip}</td></tr>`;
    });
    const bd = en ? BREAKDOWN_EXTRA.en[key] : (BREAKDOWN[key] || BREAKDOWN_EXTRA.zh[key]);
    html += '</table><p><b>' + bd.title + '</b></p><ol>' + bd.items.map(e => `<li>${e}</li>`).join('') +
      '</ol><p><b>' + (en ? '256-frame rhythm' : '256 幀節奏') + '</b>' + (en ? ': ' : '：') + sd.velocityNotes.join(' ') + '</p>' +
      '<p><b>' + (en ? 'Sub-events' : '子事件') + '</b>' + (en ? ': ' : '：') + sd.events.map(e => `${e[0]}% ${e[1]}`).join(' → ') + '</p>' +
      '<p><b>' + (en ? 'Common errors' : '常見錯誤') + '</b></p><ol>' + sd.errors.map(e => `<li>${e}</li>`).join('') + '</ol>';
  }
  html += '<h2>' + T().tipTitle + '</h2><ol>' + (en ? TIPS_EN : DATA.tips).map(e => `<li>${e}</li>`).join('') + '</ol>';
  html += '<h2>' + T().workoutTitle + '</h2>' + (en ? workoutHTMLEn(tbl) : workoutHTML(true));
  html += '<h2>' + T().biomechTitle + '</h2>' + (en ? biomechHTMLEn(tbl, window.SWIM_IMG_MUSCLE) : biomechHTML());
  html += '<h2>' + T().compareTitle + '</h2>' + (en ? compareHTMLEn(tbl) : compareHTML());
  html += '<h2>' + T().fifthTitle + '</h2>' + (en ? fifthHTMLEn(window.SWIM_IMG_WAVE) : fifthHTML());
  html += '<h2>' + T().recordsTitle + '</h2>' + recordsHTML(LANG, tbl);
  html += '<h2>' + T().injuryTitle + '</h2>' + (en ? injuryHTMLEn(tbl) : injuryHTML());
  $('print-area').innerHTML = html;
}
window.addEventListener('beforeprint', buildPrint);

// ---------- language switching (top-right EN / 中文) ----------
function applyStaticLang() {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'zh-Hant';
  document.title = T().title;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = T()[el.dataset.i18n]; if (typeof v === 'string') el.textContent = v;
  });
  document.querySelectorAll('[data-i18n-html]').forEach(el => {
    const v = T()[el.dataset.i18nHtml]; if (typeof v === 'string') el.innerHTML = v;
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const v = T()[el.dataset.i18nAria]; if (typeof v === 'string') el.setAttribute('aria-label', v);
  });
  document.querySelectorAll('#strokeTabs button').forEach(b => {
    b.textContent = STROKE_LABEL[LANG][b.dataset.stroke];
  });
  const spec = document.getElementById('specBody'); if (spec) spec.textContent = T().specBody;
  const fi = document.getElementById('footerIntro'); if (fi) fi.textContent = T().footerIntro;
  const lb = document.getElementById('langBtn');
  if (lb) { lb.textContent = T().langBtn; lb.setAttribute('aria-label', T().langAria); }
}
function setLang(lang, push) {
  LANG = lang === 'en' ? 'en' : 'zh';
  try { localStorage.setItem('swim3d_lang', LANG); } catch (e) {}
  if (push) {
    const u = new URL(location.href); u.searchParams.set('lang', LANG);
    history.replaceState(null, '', u);
  }
  applyStaticLang();
  renderContent(); renderInfo(); renderTips();
  buildTicks(); buildErrors(); buildBreakdown();
  lastFrameShown = -1; updateCaption(true);
  setPlaying(state.playing); setStrokeAction(); buildPrint();
  const cl = document.getElementById('chipsLabel');
  if (cl) cl.textContent = state.stroke === 'dolphin' ? T().chipsLabelDolphin : T().chipsLabel;
  window.__lang = LANG;
}
document.getElementById('langBtn').addEventListener('click', () =>
  setLang(LANG === 'en' ? 'zh' : 'en', true));

// ---------- main loop ----------
let last = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  sharedUniforms.uTime.value += dt;
  if (state.playing) state.t = (state.t + dt * FPS * state.speed * STROKE_RATE[state.stroke]) % NFRAMES;
  if (document.activeElement !== $('scrub')) $('scrub').value = Math.floor(state.t * 100);
  document.body.dataset.t = state.t.toFixed(2);
  applyTime();
  if (state.playing) emitParticles(false);
  updateParticles(state.playing ? dt : dt * 0.25);
  updateCaption(false);
  controls.update();
  renderer.render(scene, camera);
}

resize();
setView(state.view);
setPlaying(state.playing);
setLang(LANG, false);
buildPool();
buildGuides();
buildParticles();
loadModel()
  .then(() => { showStroke(state.stroke); resize(); requestAnimationFrame(loop); })
  .catch((e) => {
    window.__errors.push(String(e && e.message || e));
    $('err').style.display = 'block';
    $('err').textContent = T().loadFail + window.__errors.join('\n');
  });
window.__state = state;
window.__getActions = () => actions;
window.__strokeRate = STROKE_RATE;
window.__opt = opt;
