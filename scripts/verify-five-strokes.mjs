import { chromium } from '/home/hatch/workspace/three-waterworks-trial/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
const out = process.env.HOME + '/workspace/swim-3d-strokes/scripts/fifth-i18n-audit/shots';
const html = process.env.HOME + '/workspace/your_files/swim-3d-strokes.html';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox','--enable-unsafe-swiftshader'] });
const errors = [];
async function load(q, vp={width:1100,height:1000}) {
  const page = await browser.newPage({ viewport: vp });
  page.on('console', m => { if (m.type()==='error') errors.push(m.text().slice(0,300)); });
  page.on('pageerror', e => errors.push('PAGEERROR '+String(e).slice(0,300)));
  await page.goto(`file://${html}?${q}`, { waitUntil:'domcontentloaded', timeout:120000 });
  await page.waitForFunction(() => window.__clips && window.__clips.length===6, null, {timeout:120000});
  await page.waitForTimeout(900);
  return page;
}
// dolphin key frames side view
for (const [frame,name] of [[1,'dolphin-entry'],[32,'dolphin-dive'],[128,'dolphin-whip'],[200,'dolphin-ascent'],[235,'dolphin-breakout']]) {
  const page = await load(`stroke=dolphin&frame=${frame}&paused=1&view=side`);
  console.log(name, await page.evaluate(() => document.getElementById('frameTag').textContent + ' err=' + JSON.stringify(window.__errors) + ' clips=' + window.__clips.join(',') + ' bones=' + window.__boneCount + ' dtracks=' + window.__dolphinTracks));
  await page.screenshot({ path: `${out}/${name}.png` });
  await page.close();
}
// zh residual scan + en residual scan
{
  const page = await load('stroke=dolphin&frame=128&paused=1&view=iso');
  const zh = await page.evaluate(() => {
    const txt = document.body.innerText + document.getElementById('print-area').innerText;
    const bad = txt.match(/唔|嗰|撳|掣|攰|慳|喺|嘅|嚟|咗|冇|點解|呢一格|跟住|落水|耳仔|搵|啱啱|睇/g);
    return { bad: bad ? [...new Set(bad)] : [], lang: document.documentElement.lang,
      title: document.title, records: document.getElementById('recordsBody').innerText.slice(0,200),
      printHas: ['海豚潛泳','世界紀錄','LGPL','麥克沃伊'].map(k=>document.getElementById('print-area').innerText.includes(k)),
      langBtn: document.getElementById('langBtn').textContent,
      btnRect: (()=>{const r=document.getElementById('langBtn').getBoundingClientRect(); return [r.x,r.y,r.width,r.height];})() };
  });
  console.log('ZH', JSON.stringify(zh));
  await page.screenshot({ path: out + '/zh-dolphin-iso.png' });
  // switch to EN by clicking top-right button
  await page.click('#langBtn'); await page.waitForTimeout(600);
  const en = await page.evaluate(() => {
    const txt = document.body.innerText.replace('中文',''); // visible text only
    const cjk = txt.match(/[\u4e00-\u9fff]/g);
    const printTxt = document.getElementById('print-area').innerText;
    const printCjk = printTxt.match(/[\u4e00-\u9fff]/g);
    return { lang: document.documentElement.lang, title: document.title,
      cjkCount: cjk ? cjk.length : 0, cjkSample: cjk ? [...new Set(cjk)].slice(0,30).join('') : '',
      printCjk: printCjk ? printCjk.length : 0,
      tag: document.getElementById('frameTag').textContent,
      recordsHas: ['McEvoy','20.88','Douglass','23.19','Curtis','26.56'].map(k=>document.getElementById('recordsBody').innerText.includes(k)),
      stored: localStorage.getItem('swim3d_lang'), url: location.search };
  });
  console.log('EN-after-click', JSON.stringify(en));
  await page.screenshot({ path: out + '/en-dolphin-iso.png' });
  await page.evaluate(() => document.getElementById('recordsCard').scrollIntoView());
  await page.waitForTimeout(400);
  await page.screenshot({ path: out + '/en-records.png' });
  await page.emulateMedia({ media:'print' });
  await page.pdf({ path: out + '/print-en.pdf', format:'A4', printBackground:true });
  console.log('print-en pdf', fs.statSync(out + '/print-en.pdf').size);
  await page.close();
}
// mobile EN + zh
for (const lang of ['zh','en']) {
  const page = await load(`stroke=dolphin&frame=128&paused=1&lang=${lang}`, {width:375,height:812});
  console.log('mobile', lang, await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    tag: document.getElementById('frameTag').textContent,
    tabs: [...document.querySelectorAll('#strokeTabs button')].map(b=>b.textContent),
    err: window.__errors })));
  await page.screenshot({ path: `${out}/mobile-${lang}.png` });
  await page.close();
}
// other strokes still load
for (const st of ['breast','back','fly','free']) {
  const page = await load(`stroke=${st}&frame=64&paused=1&view=side${st==='free'?'&kick=2':''}`);
  console.log(st, await page.evaluate(() => document.getElementById('frameTag').textContent + ' err=' + JSON.stringify(window.__errors)));
  await page.close();
}
console.log('console/page errors:', errors.length ? errors : 'none');
await browser.close();
