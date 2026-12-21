#!/usr/bin/env node
/* ============================================================
   validate_dongshi.js
   校验 src/data_dongshi.js：
   1) 语法（new Function 解析 + vm 执行）
   2) 结构、点数、分区覆盖、必填字段、pair 引用、禁忌措辞
   用法：node validate_dongshi.js
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FILE = path.join(__dirname, 'src', 'data_dongshi.js');
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

let src;
try {
  src = fs.readFileSync(FILE, 'utf8');
} catch (e) {
  console.error('✗ 无法读取 ' + FILE + '：' + e.message);
  process.exit(1);
}

// 1) 语法检查：先 parse（不执行），再在带 window 的沙箱执行
let DONGSHI = null;
try {
  // new Function 只编译不调用，用来确认整份 JS 语法合法（window 未定义也不影响解析）
  new Function('window', src);
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: 'data_dongshi.js' });
  DONGSHI = sandbox.window.DONGSHI;
} catch (e) {
  console.error('✗ 语法/执行错误：' + (e && e.stack ? e.stack : e));
  process.exit(1);
}
if (!DONGSHI || typeof DONGSHI !== 'object') {
  console.error('✗ window.DONGSHI 未定义或不是对象');
  process.exit(1);
}

// 2) 顶层字段
if (typeof DONGSHI.intro !== 'string' || DONGSHI.intro.length < 40) err('intro 缺失或过短');
if (!Array.isArray(DONGSHI.groups) || !DONGSHI.groups.length) err('groups 缺失或为空');
if (!Array.isArray(DONGSHI.points) || !DONGSHI.points.length) err('points 缺失或为空');
if (!Array.isArray(DONGSHI.sources) || !DONGSHI.sources.length) warn('sources 缺失或为空');

const REQUIRED_GROUPS = ['11', '22', '33', '44', '55', '66', '77', '88', '99', '1010', 'back', 'chest'];
const NAMES = {
  '11': '一一部位（手指）', '22': '二二部位（手掌/手背）', '33': '三三部位（小臂）',
  '44': '四四部位（上臂）', '55': '五五部位（足趾/足底）', '66': '六六部位（足掌/足背）',
  '77': '七七部位（小腿）', '88': '八八部位（大腿）', '99': '九九部位（耳）',
  '1010': '十十部位（头面）', 'back': '后背部位', 'chest': '前胸部位'
};
const REQUIRED_FIELDS = ['id', 'name', 'alias', 'group', 'area', 'side', 'location',
  'indications', 'technique', 'pair', 'note', 'source'];

if (typeof DONGSHI.intro === 'string') {
  if (!DONGSHI.intro.includes('黄帝内针')) warn('intro 未说明与黄帝内针的区别');
  if (!DONGSHI.intro.includes('执业医师')) err('intro 未提示须由执业医师操作');
  if (DONGSHI.intro.includes('63210')) err('intro 出现 63210（应属误混）');
}
if (DONGSHI.intro && DONGSHI.intro.includes('董景昌') === false) warn('intro 未提董景昌');

// 3) groups
const groupIds = [];
if (Array.isArray(DONGSHI.groups)) {
  DONGSHI.groups.forEach((g, i) => {
    if (!g || typeof g !== 'object') return err('groups[' + i + '] 不是对象');
    ['id', 'name', 'area', 'desc'].forEach((k) => {
      if (typeof g[k] !== 'string' || !g[k].trim()) err('groups[' + i + '] 缺字段 ' + k);
    });
    if (groupIds.includes(g.id)) err('group id 重复：' + g.id);
    groupIds.push(g.id);
  });
}
REQUIRED_GROUPS.forEach((id) => {
  if (!groupIds.includes(id)) err('缺少分区 group=' + id + '（' + (NAMES[id] || id) + '）');
});
groupIds.forEach((id) => {
  if (!REQUIRED_GROUPS.includes(id)) warn('出现额外分区 group=' + id);
});

// 4) points
const ids = new Set();
const perGroup = {};
const allText = [];
if (Array.isArray(DONGSHI.points)) {
  DONGSHI.points.forEach((p, i) => {
    const tag = 'points[' + i + ']' + (p && p.id ? '(' + p.id + ')' : '');
    if (!p || typeof p !== 'object') { err(tag + ' 不是对象'); return; }
    REQUIRED_FIELDS.forEach((k) => {
      if (!(k in p)) err(tag + ' 缺字段 ' + k);
    });
    if (typeof p.id !== 'string' || !/^[a-z0-9]+$/.test(p.id || '')) err(tag + ' id 应为小写字母/数字');
    if (ids.has(p.id)) err(tag + ' id 重复');
    ids.add(p.id);
    if (typeof p.name !== 'string' || !p.name.trim()) err(tag + ' name 为空');
    if (!Array.isArray(p.alias) || p.alias.some((a) => typeof a !== 'string' || !a.trim())) err(tag + ' alias 应为字符串数组');
    if (!groupIds.includes(p.group)) err(tag + ' group 不存在：' + p.group);
    if (typeof p.area !== 'string' || !p.area.trim()) err(tag + ' area 为空');
    if (typeof p.side !== 'string' || !p.side.trim()) err(tag + ' side 为空');
    if (typeof p.location !== 'string' || p.location.length < 8) err(tag + ' location 过短');
    else if (!p.location.includes('近似定位')) err(tag + ' location 未注明“近似定位”');
    if (!Array.isArray(p.indications) || !p.indications.length) err(tag + ' indications 应为非空数组');
    else if (p.indications.some((x) => typeof x !== 'string' || !x.trim())) err(tag + ' indications 含空项');
    if (typeof p.technique !== 'string' || !p.technique.trim()) err(tag + ' technique 为空');
    if (!Array.isArray(p.pair)) err(tag + ' pair 应为数组');
    if (typeof p.note !== 'string' || !p.note.trim()) err(tag + ' note 为空');
    if (typeof p.source !== 'string' || p.source.length < 8) err(tag + ' source 缺失或过短');
    else if (!/杨维杰|董氏奇穴/.test(p.source)) err(tag + ' source 未包含书名/来源线索');
    perGroup[p.group] = (perGroup[p.group] || 0) + 1;
    allText.push([p.location, p.technique, p.note, ...(p.indications || []), p.source, ...(p.alias || [])].join(' '));
  });
}

// 5) pair 引用 + 措辞
if (Array.isArray(DONGSHI.points)) {
  DONGSHI.points.forEach((p) => {
    if (!Array.isArray(p.pair)) return;
    p.pair.forEach((q) => {
      if (!ids.has(q)) err('points(' + p.id + ').pair 引用了不存在的 id：' + q);
      if (q === p.id) warn('points(' + p.id + ').pair 引用了自身');
    });
  });
}

const FORBIDDEN = ['63210', '治愈率', '根治', '包治', '保证治愈', '治愈', '有效率', '特效', '疗效承诺'];
const joined = allText.join('\n');
const hits = FORBIDDEN.filter((w) => joined.includes(w));
// “疗效承诺”仅可能作为否定表述出现，单独检查
if (joined.includes('63210')) err('points 中出现 63210');
['治愈率', '根治', '包治', '保证治愈', '特效', '有效率'].forEach((w) => {
  if (joined.includes(w)) err('points 中出现疗效承诺类措辞：「' + w + '」');
});
if (joined.includes('黄帝内针')) err('points 中混入“黄帝内针”');

// 6) 点数
const n = Array.isArray(DONGSHI.points) ? DONGSHI.points.length : 0;
if (n < 50 || n > 70) err('点数 ' + n + ' 不在 50–70 范围');
REQUIRED_GROUPS.forEach((id) => {
  if (!perGroup[id]) err('分区 ' + id + ' 没有穴位');
});

// 7) 输出报告
console.log('文件：' + FILE);
console.log('语法：通过（new Function 解析 + vm 执行）');
console.log('点数：' + n + '（要求 50–70）');
console.log('分区覆盖：' + REQUIRED_GROUPS.filter((id) => perGroup[id]).length + '/' + REQUIRED_GROUPS.length);
console.log('--- 每区点数 ---');
REQUIRED_GROUPS.forEach((id) => {
  console.log('  ' + String(id).padEnd(4) + ' ' + NAMES[id] + '：' + (perGroup[id] || 0));
});
console.log('来源条目：' + (Array.isArray(DONGSHI.sources) ? DONGSHI.sources.length : 0));
if (DONGSHI.sources && DONGSHI.sources.length) {
  DONGSHI.sources.forEach((s) => console.log('  - ' + s.title + ' | ' + s.url));
}
const areaSet = [...new Set((DONGSHI.points || []).map((p) => p.area).filter(Boolean))];
console.log('area 标签（' + areaSet.length + '）：' + areaSet.join('、'));
console.log('pair 引用：全部存在于 points' + (errors.some((e) => e.includes('pair')) ? '（有错误）' : '（OK）'));
console.log('禁忌措辞扫描：' + (hits.length ? hits.join('、') : '未命中 “63210 / 治愈率 / 根治 / 特效 / 有效率” 等'));

if (warnings.length) {
  console.log('--- 提示 ---');
  warnings.forEach((w) => console.log('  ! ' + w));
}
if (errors.length) {
  console.error('--- 校验失败（' + errors.length + ' 项）---');
  errors.forEach((e) => console.error('  ✗ ' + e));
  process.exit(1);
}
console.log('✓ 校验全部通过');
