const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { serve } = require('./serve.js');
(async () => {
  const outDir = 'C:/Users/Administrator/Documents/deepseek-harness/default-workspace/hdnz/shots3d';
  fs.mkdirSync(outDir, { recursive: true });
  const s = await serve('C:/Users/Administrator/Documents/deepseek-harness/default-workspace/hdnz/dist');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', m => logs.push('CONSOLE ' + m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('PAGEERROR: ' + (e.stack || e.message)));
  await page.goto('http://127.0.0.1:' + s.port + '/', { waitUntil: 'load', timeout: 30000 });
  await page.waitForTimeout(3500);
  const info = await page.evaluate(() => ({ title: document.title, h: document.body.scrollHeight, canvas: !!document.querySelector('.m3d-canvas'), canvasSize: document.querySelector('.m3d-canvas') ? [document.querySelector('.m3d-canvas').width, document.querySelector('.m3d-canvas').height] : null, info: (document.querySelector('#m3d-info') || {}).textContent, count: (document.querySelector('#m3d-count') || {}).textContent }));
  console.log(JSON.stringify(info, null, 2));
  await page.screenshot({ path: path.join(outDir, 'home.png'), fullPage: false });
  await page.screenshot({ path: path.join(outDir, 'home_full.png'), fullPage: true });
  await page.evaluate(() => document.querySelector('.m3d-stage').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, 'stage.png') });
  console.log('LOGS', logs.length); logs.slice(0, 25).forEach(x => console.log(x));
  await browser.close(); s.srv.close();
})();

