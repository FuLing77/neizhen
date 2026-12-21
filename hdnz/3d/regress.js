const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path'); const { serve } = require('./serve.js');
(async () => {
  const out = 'C:/Users/Administrator/Documents/deepseek-harness/default-workspace/hdnz/shots3d';
  const s = await serve('C:/Users/Administrator/Documents/deepseek-harness/default-workspace/hdnz/dist');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--ignore-gpu-blocklist', '--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + (e.stack || e.message)));
  page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text()); });
  const go = async (hash, wait = 500) => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(wait); };
  const check = (label, ok) => console.log((ok ? 'PASS ' : 'FAIL ') + label);
  await page.goto('http://127.0.0.1:' + s.port + '/', { waitUntil: 'load' });
  await page.waitForTimeout(8000);
  check('home 3D canvas', await page.locator('.m3d-canvas').count() === 1);
  console.log('body loading class:', await page.locator('#m3d-loading').getAttribute('class'));
  check('body loading finished', (await page.locator('#m3d-loading').getAttribute('class') || '').includes('hide'));
  check('home has dong banner', (await page.locator('.dong-banner').innerText()).includes('独立分区'));
  console.log('home 3D info:', (await page.locator('#m3d-info').innerText()).replace(/\s+/g,' ').slice(0,100));

  // touch tap on ST 足三里 after filtering 胃经
  await page.locator('#m3d-filters button').filter({ hasText: '胃经' }).first().click();
  await page.waitForTimeout(500);
  const p1 = await page.evaluate(() => window.NZ3D.active.projectPoint('ST', '足三里', 1));
  console.log('ST 足三里 screen', p1);
  if (p1) { await page.touchscreen.tap(p1.x, p1.y); await page.waitForTimeout(700); }
  const info1 = (await page.locator('#m3d-info').innerText()).replace(/\s+/g, ' ');
  console.log('after touch tap:', info1.slice(0, 160));
  check('touch tap selects 足三里', info1.includes('足三里') && info1.includes('足阳明胃经') && info1.includes('怎么找这个穴'));
  await page.locator('.m3d-stage').screenshot({ path: path.join(out, 'regress_st_single.png') });
  await page.locator('#m3d-filters button').filter({ hasText: '全部' }).first().click();
  await page.waitForTimeout(400);

  // drag rotates
  await page.evaluate(() => document.querySelector('.m3d-stage').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  const before = await page.evaluate(() => window.NZ3D.active.projectPoint('LU', '尺泽', 1));
  const camBefore = await page.evaluate(() => window.NZ3D.active.getState().cam);
  const box = await page.locator('.m3d-canvas').boundingBox();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5 + 90, box.y + box.height * 0.5 + 10, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(700);
  const after = await page.evaluate(() => window.NZ3D.active.projectPoint('LU', '尺泽', 1));
  const camAfter = await page.evaluate(() => window.NZ3D.active.getState().cam);
  console.log('camera before/after drag', camBefore, camAfter);
  check('drag rotates model', camBefore && camAfter && Math.hypot(camBefore[0]-camAfter[0], camBefore[2]-camAfter[2]) > 20);
  check('drag does not select a point', (await page.evaluate(() => window.NZ3D.active.getState().selected)) === null);
  await page.locator('.m3d-stage').screenshot({ path: path.join(out, 'regress_rotated.png') });
  await page.locator('.m3d-viewbtns button[data-view="front"]').click();
  await page.waitForTimeout(500);

  // back view screenshot
  await page.locator('.m3d-viewbtns button[data-view="back"]').click();
  await page.waitForTimeout(700);
  await page.locator('.m3d-stage').screenshot({ path: path.join(out, 'regress_back.png') });
  await page.locator('.m3d-viewbtns button[data-view="front"]').click();

  // Dongshi tab + group filter + click visible point 镇静
  await page.locator('.m3d-tab[data-mode="dongshi"]').click();
  await page.waitForTimeout(700);
  await page.locator('#m3d-filters button').filter({ hasText: '十十部位' }).first().click();
  await page.waitForTimeout(600);
  console.log('dong group count:', await page.locator('#m3d-count').innerText());
  const dp = await page.evaluate(() => window.NZ3D.active.projectDong('zhenjing'));
  if (dp) { await page.mouse.click(dp.x, dp.y); await page.waitForTimeout(600); }
  const info2 = (await page.locator('#m3d-info').innerText()).replace(/\s+/g, ' ');
  console.log('dong clicked:', info2.slice(0, 150));
  check('dongshi point click', info2.includes('镇静') && info2.includes('定位'));
  await page.locator('.m3d-stage').screenshot({ path: path.join(out, 'regress_dongshi_group.png') });

  // Full 3D route
  await go('#/3d', 1500);
  check('#/3d mounts full viewer', await page.locator('#nz3d-page .m3d-canvas').count() === 1);
  await page.screenshot({ path: path.join(out, 'regress_3d_page.png'), fullPage: false });

  // Routes
  const routes = [
    ['#/diseases', '病'], ['#/d/yanhou-yiwugan', '咽喉异物感'], ['#/d/zuoce-toutong', '左侧头痛'],
    ['#/d/shenshe-buli', '伸舌不利'], ['#/m/LI', '手阳明大肠经'], ['#/m/CV', '任脉'],
    ['#/points', '经验穴'], ['#/tongqi', '同气'], ['#/63210', '63210'], ['#/quiz', '自测'],
    ['#/search/' + encodeURIComponent('灵骨'), '灵骨'], ['#/about', '关于'], ['#/legal', '版权与免责'], ['#/resources', '开源资源'],
    ['#/feedback', '联系作者'], ['#/dongshi', '董氏奇穴'], ['#/dongshi/linggu', '灵骨'], ['#/map', '2D'], ['#/fav', '收藏']
  ];
  for (const [hash, needle] of routes) {
    await go(hash, 350);
    const txt = await page.locator('#app').innerText();
    check(hash + ' → ' + needle, txt.includes(needle));
  }
  // all 97 diseases render with generalized surgery region
  const ids = await page.evaluate(() => window.DISEASES.map(d => d.id));
  let bad = [];
  for (const id of ids) {
    await page.evaluate(i => { location.hash = '#/d/' + i; }, id);
    await page.waitForTimeout(45);
    const n = await page.locator('.rx-text').count();
    if (!n) bad.push(id);
  }
  check('all 97 disease pages show .rx-text', bad.length === 0);
  if (bad.length) console.log('bad:', bad);

  // 2D map still works
  await go('#/map', 500);
  check('2D map has zones', await page.locator('#mapStage svg').count() > 0);

  // file:// standalone
  await page.goto('file:///C:/Users/Administrator/Documents/deepseek-harness/default-workspace/hdnz/%E5%86%85%E9%92%88%E5%AF%BB%E7%BB%8F.html', { waitUntil: 'load' });
  await page.waitForTimeout(7000);
  console.log('file:// 3D canvas', await page.locator('.m3d-canvas').count(), '| info', (await page.locator('#m3d-info').innerText()).slice(0,40));
  check('standalone file 3D works', await page.locator('.m3d-canvas').count() === 1);

  console.log('ERRORS:', errors.length);
  errors.slice(0, 15).forEach(x => console.log(x));
  await browser.close(); s.srv.close();
})();
