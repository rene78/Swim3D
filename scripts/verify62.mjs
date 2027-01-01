// Headless verification for the 62-bone edition: screenshots of the four
// strokes + skin close-up + mobile, console/pageerror capture, print PDF.
// Real-time waits are required: --virtual-time-budget stalls the
// DecompressionStream model load in chrome-headless-shell. One page load,
// then stroke tabs + scrub slider are driven through the UI (each fresh
// load takes ~30 s under swiftshader).
// Deps: npm i playwright-core (scratch dir); uses the ms-playwright
// chromium_headless_shell already on this machine.
// Usage: node scripts/verify62.mjs [html-path] [out-dir]
import { chromium } from '/home/hatch/workspace/three-waterworks-trial/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import path from 'node:path';

const html = process.argv[2] || path.join(process.env.HOME, 'workspace/your_files/swim-3d-strokes.html');
const out = process.argv[3] || path.join(process.env.HOME, 'workspace/swim-3d-strokes/shots62');
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell';
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
const errors = [];
async function openPage(query, viewport = { width: 1100, height: 900 }) {
  const page = await browser.newPage({ viewport });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => errors.push('PAGEERROR ' + String(e).slice(0, 300)));
  await page.goto('file://' + html + '?' + query, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => window.__clips && window.__clips.length === 4, null, { timeout: 120000 });
  await page.waitForTimeout(800);
  return page;
}
async function info(page, name) {
  const i = await page.evaluate(() => ({
    err: window.__errors, clips: window.__clips, bones: window.__boneCount,
    tag: document.getElementById('frameTag').textContent,
    printBtn: !!document.getElementById('printBtn'),
    ticks: document.querySelectorAll('.tick').length,
  }));
  console.log(name, JSON.stringify(i));
  if (i.err.length) errors.push(name + ': __errors ' + i.err.join(';'));
}
const page = await openPage('stroke=breast&frame=1&paused=1');
for (const [stroke, frame] of [['breast', 1], ['back', 65], ['fly', 129], ['free', 33]]) {
  await page.click(`#strokeTabs button[data-stroke="${stroke}"]`);
  await page.evaluate(f => {
    const s = document.getElementById('scrub');
    s.value = (f - 1) * 100;
    s.dispatchEvent(new Event('input', { bubbles: true }));
  }, frame);
  await page.waitForTimeout(600);
  await info(page, 'web62-' + stroke);
  await page.screenshot({ path: path.join(out, 'web62-' + stroke + '.png') });
}
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: path.join(out, 'print62.pdf'), format: 'A4' });
console.log('print pdf', fs.statSync(path.join(out, 'print62.pdf')).size);
await page.close();

const zoom = await openPage('stroke=free&frame=33&paused=1&zoom=0.35&tx=0.55&ty=-0.1');
await info(zoom, 'zoom-skin');
await zoom.screenshot({ path: path.join(out, 'zoom-skin.png') });
await zoom.close();

const mobile = await openPage('stroke=free&frame=129&paused=1', { width: 390, height: 844 });
await info(mobile, 'web62-mobile');
await mobile.screenshot({ path: path.join(out, 'web62-mobile.png') });
await mobile.close();

console.log('console/page errors:', errors.length ? errors : 'none');
await browser.close();
