// Validate data integrity
const fs = require('fs');
const path = 'C:/Users/Administrator/Documents/deepseek-harness/default-workspace/hdnz/src/';
global.window = {};
for (const f of ['data_meridians.js', 'data_regions_head.js', 'data_regions_body.js']) {
  eval(fs.readFileSync(path + f, 'utf8'));
}
const { REGIONS, MERIDIANS, MERIDIAN_MAP } = global.window;
const RMAP = {}; REGIONS.forEach(r => RMAP[r.id] = r);
let errs = [];
const seen = new Set();
for (const r of REGIONS) {
  if (seen.has(r.id)) errs.push(`duplicate region id ${r.id}`);
  seen.add(r.id);
  if (r.parent && !RMAP[r.parent]) errs.push(`region ${r.id}: missing parent ${r.parent}`);
  if (!['上焦','中焦','下焦','—'].includes(r.sj)) errs.push(`region ${r.id}: bad sj ${r.sj}`);
  const ms = new Set();
  for (const x of r.m) {
    if (!MERIDIAN_MAP[x.m]) { errs.push(`region ${r.id}: unknown meridian ${x.m}`); continue; }
    if (ms.has(x.m)) errs.push(`region ${r.id}: duplicate meridian ${x.m}`);
    ms.add(x.m);
    const pts = MERIDIAN_MAP[x.m].points;
    for (const p of (x.pts || [])) {
      if (!pts.includes(p)) errs.push(`region ${r.id}: point ${p} not in ${x.m}`);
    }
  }
}
// 每个穴位的归属部位数量
const ptCount = {};
for (const r of REGIONS) for (const x of r.m) for (const p of (x.pts||[])) {
  const k = x.m + ':' + p; ptCount[k] = (ptCount[k]||0)+1;
}
const multi = Object.entries(ptCount).filter(([k,v])=>v>1);
console.log('regions:', REGIONS.length, 'meridians:', MERIDIANS.length);
console.log('errors:', errs.length);
errs.slice(0, 80).forEach(e => console.log(' -', e));
console.log('points mapped to multiple regions:', multi.length);
multi.slice(0,40).forEach(([k,v])=>console.log('  *', k, v));
