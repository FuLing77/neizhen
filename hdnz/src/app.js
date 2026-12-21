/* ============================================================
   内针寻经 · 应用逻辑（无框架）
   ============================================================ */
(function () {
  'use strict';

  const REGIONS = window.REGIONS || [];
  const MERIDIANS = window.MERIDIANS || [];
  const RMAP = {};
  REGIONS.forEach(r => { RMAP[r.id] = r; });
  const MMAP = {};
  MERIDIANS.forEach(m => { MMAP[m.id] = m; });
  const DISEASES = window.DISEASES || [];
  const DMAP = {};
  DISEASES.forEach(d => { DMAP[d.id] = d; });
  const DONGSHI = window.DONGSHI || { points: [], groups: [], sources: [], intro: '' };
  const D_MAP = Object.fromEntries((DONGSHI.points || []).map(p => [p.id, p]));

  const CHILDREN = {};
  REGIONS.forEach(r => {
    if (r.parent) (CHILDREN[r.parent] = CHILDREN[r.parent] || []).push(r.id);
  });
  const childrenOf = id => (CHILDREN[id] || []).map(x => RMAP[x]).filter(Boolean);

  const ROOTS = ['head', 'neck', 'chest', 'back', 'upper_limb', 'lower_limb', 'perineum'];

  /* 常见说法 → 部位（便于搜索） */
  const EXTRA_ALIAS = {
    temple: ['偏头痛', '太阳穴痛', '头两侧痛'],
    nape: ['落枕', '富贵包', '项强', '脖子僵硬'],
    scapula: ['肩胛缝', '肩胛骨缝', '后背疼'],
    lumbar: ['腰痛', '腰酸', '腰突'],
    knee: ['膝盖痛', '膝关节痛', '膝痛'],
    heel: ['足跟痛', '脚后跟痛'],
    sole: ['足底痛', '脚底痛'],
    eye: ['眼干', '眼涩', '眼疲劳', '飞蚊症', '目赤'],
    nose: ['鼻塞', '鼻炎', '流鼻涕', '鼻出血'],
    ear: ['耳鸣', '耳聋', '耳朵痛'],
    teeth: ['牙痛', '牙疼'],
    tmj: ['挂钩痛', '张嘴痛', '颞颌关节紊乱'],
    ankle: ['脚踝痛', '崴脚'],
    wrist: ['手腕痛', '腱鞘炎'],
    lower_abdomen: ['痛经', '小腹痛', '月经痛'],
    throat: ['咽痛', '嗓子痛', '梅核气'],
    chest: ['胸闷', '心悸', '胸痛'],
    occiput: ['后脑勺痛', '枕大神经痛'],
    forehead: ['前额痛', '眉棱骨痛'],
    vertex: ['头顶痛'],
    shoulder: ['肩周炎', '肩膀痛', '肩痛'],
    elbow: ['网球肘', '高尔夫球肘'],
    calf: ['小腿痛', '小腿抽筋'],
    foot: ['脚痛', '足痛'],
    hand: ['手痛', '手麻'],
    perineum: ['会阴痛', '裆部'],
    genitalia: ['外阴', '阴部'],
    hypochondrium: ['胁痛', '岔气'],
    epigastrium: ['胃痛', '胃胀', '反酸'],
    umbilicus: ['脐周痛', '肚子痛']
  };
  Object.keys(EXTRA_ALIAS).forEach(id => {
    if (RMAP[id]) RMAP[id].alias = (RMAP[id].alias || []).concat(EXTRA_ALIAS[id]);
  });
  REGIONS.forEach(r => { if (r.alias) r.alias = [...new Set(r.alias)]; });

  /* 老师相关视频（案例） */
  const CASES = {
    temple: [['63210 偏头痛详解', 'BV18dpu6KEjA'], ['两种头痛的缓解', 'BV1b5Hv6KEXV']],
    nape: [['落枕的 63210 辨证', 'BV19wxq6oEsD'], ['身体正中（督脉）落枕', 'BV16bxx6zEsK'], ['富贵包', 'BV1tmsS6DERo']],
    scapula: [['肩胛骨缝取穴思路', 'BV1bLC8zdEBG'], ['落枕、肩胛骨缝', 'BV1tH4P6ZET6'], ['肩胛骨缝按揉', 'BV1MT1LzXEmG']],
    lumbar: [['腰部不适 63210 详解', 'BV1siWH6hEjf'], ['腰背委中求', 'BV1bJnh6pENH']],
    knee: [['膝盖疼痛取穴', 'BV1wdx96REu3']],
    heel: [['足底、足跟痛', 'BV12dWo6eEUa'], ['足跟足底及腰痛', 'BV1avyDz4EkT']],
    eye: [['眼干眼涩眼疲劳', 'BV1QWCBzpEA7'], ['飞蚊症', 'BV1Na1xzjE2k']],
    nose: [['鼻子不适 63210', 'BV1QeCMzPEwS'], ['一穴缓解鼻炎', 'BV1WwHp6dEWU']],
    ear: [['耳朵的 63210 辨证', 'BV1Hb1kzpEm9']],
    teeth: [['面口合谷收（牙痛）', 'BV1E2pm6dEbi']],
    tmj: [['颞下颌关节 63210', 'BV1C94z6XE9F']],
    ankle: [['脚踝不适 63210', 'BV1J8yezdEW9']],
    wrist: [['脚踝不适（腕踝同气）', 'BV1J8yezdEW9']],
    lower_abdomen: [['缓解痛经的两个穴位', 'BV1XYpd6qEb9']],
    head: [['63210 总纲（偏头痛例）', 'BV18dpu6KEjA']],
    knee: [['膝盖疼痛取穴', 'BV1wdx96REu3'], ['头两侧、膝盖怕凉', 'BV1Tq1TzcE4T']]
  };

  /* 首页常见症状 */
  const SYMPTOMS = [
    ['偏头痛', 'temple'], ['落枕', 'nape'], ['肩胛缝痛', 'scapula'], ['腰痛', 'lumbar'],
    ['膝盖痛', 'knee'], ['足跟痛', 'heel'], ['眼干眼涩', 'eye'], ['鼻塞鼻炎', 'nose'],
    ['耳鸣', 'ear'], ['牙痛', 'teeth'], ['颞颌关节痛', 'tmj'], ['脚踝痛', 'ankle'],
    ['手腕痛', 'wrist'], ['痛经', 'lower_abdomen'], ['咽痛', 'throat'], ['胸闷', 'chest']
  ];


  /* ---------- 小工具 ---------- */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('nzx.' + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('nzx.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  let favors = store.get('favs', []);
  const isFav = id => favors.includes(id);
  function toggleFav(id) {
    if (isFav(id)) favors = favors.filter(x => x !== id);
    else favors = favors.concat(id);
    store.set('favs', favors);
  }

  const SJ_CLS = { '上焦': 'up', '中焦': 'mid', '下焦': 'down' };
  const sjBadge = sj => sj && SJ_CLS[sj] ? `<span class="badge ${SJ_CLS[sj]}">${sj}</span>` : '';

  const md = id => MMAP[id];
  function merColor(id) { const m = MMAP[id]; return m ? m.color : '#999'; }

  /* ---------- 图标 ---------- */
  const I = {
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    star: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.3 6.5 20.2l1.1-6.2L3 9.6l6.3-.9L12 3Z"/></svg>',
    starOn: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.3 6.5 20.2l1.1-6.2L3 9.6l6.3-.9L12 3Z"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 0 4 23V5.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
  };

  /* ---------- 作者 / 反馈 ---------- */
  const AUTHOR_EMAIL = '1471574590@qq.com';
  const MAIL_TO = 'mailto:' + AUTHOR_EMAIL +
    '?subject=' + encodeURIComponent('内针寻经 · 反馈') +
    '&body=' + encodeURIComponent(
      '反馈类型（数据纠错 / 功能建议 / 使用问题）：\n\n' +
      '相关页面 / 病名 / 穴位：\n\n' +
      '具体描述：\n\n' +
      '手机型号 / 浏览器（可选）：\n'
    );

  /* ---------- 人体图 ---------- */
  const BODY_VIEWS = { front: '正面', back: '背面', face: '头面' };

  function silhouetteFront() {
    return `
    <g class="fig">
      <rect x="76" y="138" width="26" height="108" rx="13" fill="#EFE5D3" transform="rotate(4 89 210)"/>
      <rect x="198" y="138" width="26" height="108" rx="13" fill="#EFE5D3" transform="rotate(-4 211 210)"/>
      <rect x="70" y="242" width="24" height="100" rx="12" fill="#EFE5D3" transform="rotate(4 82 292)"/>
      <rect x="206" y="242" width="24" height="100" rx="12" fill="#EFE5D3" transform="rotate(-4 218 292)"/>
      <rect x="64" y="338" width="22" height="50" rx="11" fill="#EFE5D3" transform="rotate(4 75 363)"/>
      <rect x="214" y="338" width="22" height="50" rx="11" fill="#EFE5D3" transform="rotate(-4 225 363)"/>

      <rect x="106" y="388" width="42" height="122" rx="21" fill="#EFE5D3"/>
      <rect x="152" y="388" width="42" height="122" rx="21" fill="#EFE5D3"/>
      <rect x="112" y="506" width="34" height="116" rx="17" fill="#EFE5D3"/>
      <rect x="154" y="506" width="34" height="116" rx="17" fill="#EFE5D3"/>
      <rect x="106" y="616" width="30" height="40" rx="12" fill="#EFE5D3"/>
      <rect x="164" y="616" width="30" height="40" rx="12" fill="#EFE5D3"/>

      <path d="M134,346 L166,346 C176,346 184,356 186,368 L188,384 C188,398 178,406 164,406 L136,406 C122,406 112,398 112,384 L114,368 C116,356 124,346 134,346 Z" fill="#EFE5D3"/>
      <path d="M150,112 C130,112 116,120 110,136 C104,152 102,170 100,188 L96,244 C94,262 98,278 104,292 L108,320 C110,338 120,348 136,350 L164,350 C180,348 190,338 192,320 L196,292 C202,278 206,262 204,244 L200,188 C198,170 196,152 190,136 C184,120 170,112 150,112 Z" fill="#EFE5D3"/>

      <rect x="136" y="98" width="28" height="20" rx="8" fill="#EFE5D3"/>
      <ellipse cx="150" cy="64" rx="33" ry="40" fill="#EFE5D3"/>
      <ellipse cx="116" cy="68" rx="7" ry="12" fill="#E9DCC6"/>
      <ellipse cx="184" cy="68" rx="7" ry="12" fill="#E9DCC6"/>
    </g>
    <g class="figline">
      <path d="M150,30 L150,96" opacity=".35"/>
      <path d="M112,120 C124,126 136,128 150,128 C164,128 176,126 188,120" opacity=".45"/>
      <path d="M150,130 L150,344" opacity=".22" stroke-dasharray="3 5"/>
      <ellipse cx="150" cy="272" rx="2.2" ry="2.2" fill="#C9B79A" stroke="none"/>
      <path d="M126,198 a4,4 0 1 0 .1,0" fill="#E0D2BB" stroke="none"/>
      <path d="M170,198 a4,4 0 1 0 .1,0" fill="#E0D2BB" stroke="none"/>
    </g>`;
  }

  function zonesFront() {
    const z = (r, shape) => shape.replace(/^<([a-zA-Z]+)/, (m0, tag) =>
      `<${tag} class="zone" data-r="${r}" tabindex="0" role="button" aria-label="${esc(RMAP[r] ? RMAP[r].name : r)}"`);
    return `
      ${z('head', '<ellipse cx="150" cy="64" rx="34" ry="41"/>')}
      ${z('neck', '<rect x="134" y="96" width="32" height="24" rx="9"/>')}
      ${z('shoulder', '<ellipse cx="98" cy="143" rx="20" ry="16"/>')}
      ${z('shoulder', '<ellipse cx="202" cy="143" rx="20" ry="16"/>')}
      ${z('axilla', '<ellipse cx="105" cy="172" rx="9" ry="12"/>')}
      ${z('axilla', '<ellipse cx="195" cy="172" rx="9" ry="12"/>')}
      ${z('upper_arm', '<rect x="76" y="150" width="26" height="92" rx="13" transform="rotate(4 89 196)"/>')}
      ${z('upper_arm', '<rect x="198" y="150" width="26" height="92" rx="13" transform="rotate(-4 211 196)"/>')}
      ${z('elbow', '<ellipse cx="84" cy="248" rx="15" ry="13"/>')}
      ${z('elbow', '<ellipse cx="216" cy="248" rx="15" ry="13"/>')}
      ${z('forearm', '<rect x="70" y="256" width="24" height="82" rx="12" transform="rotate(4 82 297)"/>')}
      ${z('forearm', '<rect x="206" y="256" width="24" height="82" rx="12" transform="rotate(-4 218 297)"/>')}
      ${z('wrist', '<ellipse cx="78" cy="342" rx="13" ry="9"/>')}
      ${z('wrist', '<ellipse cx="222" cy="342" rx="13" ry="9"/>')}
      ${z('hand', '<rect x="64" y="348" width="22" height="40" rx="11" transform="rotate(4 75 368)"/>')}
      ${z('hand', '<rect x="214" y="348" width="22" height="40" rx="11" transform="rotate(-4 225 368)"/>')}
      ${z('chest', '<rect x="90" y="122" width="120" height="96" clip-path="url(#torsoClip)"/>')}
      ${z('epigastrium', '<rect x="90" y="218" width="120" height="50" clip-path="url(#torsoClip)"/>')}
      ${z('umbilicus', '<rect x="90" y="268" width="120" height="34" clip-path="url(#torsoClip)"/>')}
      ${z('lower_abdomen', '<rect x="90" y="302" width="120" height="48" clip-path="url(#torsoClip)"/>')}
      ${z('groin', '<rect x="104" y="346" width="92" height="16" clip-path="url(#pelvisClip)"/>')}
      ${z('perineum', '<ellipse cx="150" cy="406" rx="13" ry="7"/>')}
      ${z('thigh', '<rect x="106" y="390" width="42" height="112" rx="21"/>')}
      ${z('thigh', '<rect x="152" y="390" width="42" height="112" rx="21"/>')}
      ${z('knee', '<ellipse cx="127" cy="508" rx="20" ry="16"/>')}
      ${z('knee', '<ellipse cx="173" cy="508" rx="20" ry="16"/>')}
      ${z('calf', '<rect x="112" y="520" width="34" height="98" rx="17"/>')}
      ${z('calf', '<rect x="154" y="520" width="34" height="98" rx="17"/>')}
      ${z('ankle', '<ellipse cx="129" cy="616" rx="15" ry="10"/>')}
      ${z('ankle', '<ellipse cx="171" cy="616" rx="15" ry="10"/>')}
      ${z('foot', '<rect x="106" y="622" width="30" height="34" rx="12"/>')}
      ${z('foot', '<rect x="164" y="622" width="30" height="34" rx="12"/>')}
    `;
  }

  function silhouetteBack() {
    return `
    <g class="fig">
      <rect x="76" y="138" width="26" height="108" rx="13" fill="#EFE5D3" transform="rotate(4 89 210)"/>
      <rect x="198" y="138" width="26" height="108" rx="13" fill="#EFE5D3" transform="rotate(-4 211 210)"/>
      <rect x="70" y="242" width="24" height="100" rx="12" fill="#EFE5D3" transform="rotate(4 82 292)"/>
      <rect x="206" y="242" width="24" height="100" rx="12" fill="#EFE5D3" transform="rotate(-4 218 292)"/>
      <rect x="64" y="338" width="22" height="50" rx="11" fill="#EFE5D3" transform="rotate(4 75 363)"/>
      <rect x="214" y="338" width="22" height="50" rx="11" fill="#EFE5D3" transform="rotate(-4 225 363)"/>
      <rect x="106" y="388" width="42" height="122" rx="21" fill="#EFE5D3"/>
      <rect x="152" y="388" width="42" height="122" rx="21" fill="#EFE5D3"/>
      <rect x="112" y="506" width="34" height="116" rx="17" fill="#EFE5D3"/>
      <rect x="154" y="506" width="34" height="116" rx="17" fill="#EFE5D3"/>
      <rect x="106" y="616" width="30" height="40" rx="12" fill="#EFE5D3"/>
      <rect x="164" y="616" width="30" height="40" rx="12" fill="#EFE5D3"/>
      <path d="M134,346 L166,346 C176,346 184,356 186,368 L188,384 C188,398 178,406 164,406 L136,406 C122,406 112,398 112,384 L114,368 C116,356 124,346 134,346 Z" fill="#EFE5D3"/>
      <path d="M150,112 C130,112 116,120 110,136 C104,152 102,170 100,188 L96,244 C94,262 98,278 104,292 L108,320 C110,338 120,348 136,350 L164,350 C180,348 190,338 192,320 L196,292 C202,278 206,262 204,244 L200,188 C198,170 196,152 190,136 C184,120 170,112 150,112 Z" fill="#EFE5D3"/>
      <rect x="136" y="98" width="28" height="20" rx="8" fill="#EFE5D3"/>
      <ellipse cx="150" cy="64" rx="33" ry="40" fill="#EFE5D3"/>
    </g>
    <g class="figline">
      <path d="M150,26 L150,96" opacity=".3"/>
      <path d="M150,112 L150,404" opacity=".28" stroke-dasharray="3 4"/>
      <path d="M108,150 C104,200 102,250 104,300" opacity=".25"/>
      <path d="M192,150 C196,200 198,250 196,300" opacity=".25"/>
      <path d="M110,388 a8,8 0 0 0 0,16" opacity=".0"/>
    </g>`;
  }

  function zonesBack() {
    const z = (r, shape) => shape.replace(/^<([a-zA-Z]+)/, (m0, tag) =>
      `<${tag} class="zone" data-r="${r}" tabindex="0" role="button" aria-label="${esc(RMAP[r] ? RMAP[r].name : r)}"`);
    return `
      ${z('occiput', '<ellipse cx="150" cy="70" rx="30" ry="24"/>')}
      ${z('nape', '<rect x="132" y="94" width="36" height="28" rx="9"/>')}
      ${z('shoulder', '<ellipse cx="98" cy="143" rx="20" ry="16"/>')}
      ${z('shoulder', '<ellipse cx="202" cy="143" rx="20" ry="16"/>')}
      ${z('upper_arm', '<rect x="76" y="150" width="26" height="92" rx="13" transform="rotate(4 89 196)"/>')}
      ${z('upper_arm', '<rect x="198" y="150" width="26" height="92" rx="13" transform="rotate(-4 211 196)"/>')}
      ${z('elbow', '<ellipse cx="84" cy="248" rx="15" ry="13"/>')}
      ${z('elbow', '<ellipse cx="216" cy="248" rx="15" ry="13"/>')}
      ${z('forearm', '<rect x="70" y="256" width="24" height="82" rx="12" transform="rotate(4 82 297)"/>')}
      ${z('forearm', '<rect x="206" y="256" width="24" height="82" rx="12" transform="rotate(-4 218 297)"/>')}
      ${z('wrist', '<ellipse cx="78" cy="342" rx="13" ry="9"/>')}
      ${z('wrist', '<ellipse cx="222" cy="342" rx="13" ry="9"/>')}
      ${z('hand', '<rect x="64" y="348" width="22" height="40" rx="11" transform="rotate(4 75 368)"/>')}
      ${z('hand', '<rect x="214" y="348" width="22" height="40" rx="11" transform="rotate(-4 225 368)"/>')}
      ${z('scapula', '<ellipse cx="112" cy="168" rx="22" ry="28"/>')}
      ${z('scapula', '<ellipse cx="188" cy="168" rx="22" ry="28"/>')}
      ${z('interscapular', '<rect x="138" y="150" width="24" height="70" rx="10"/>')}
      ${z('back', '<rect x="96" y="124" width="108" height="112" clip-path="url(#torsoClip)"/>')}
      ${z('lumbar', '<rect x="100" y="252" width="100" height="62" clip-path="url(#torsoClip)"/>')}
      ${z('sacrum', '<rect x="124" y="330" width="52" height="48" rx="14"/>')}
      ${z('buttock', '<ellipse cx="128" cy="372" rx="24" ry="20"/>')}
      ${z('buttock', '<ellipse cx="172" cy="372" rx="24" ry="20"/>')}
      ${z('thigh', '<rect x="106" y="390" width="42" height="112" rx="21"/>')}
      ${z('thigh', '<rect x="152" y="390" width="42" height="112" rx="21"/>')}
      ${z('popliteal', '<ellipse cx="127" cy="508" rx="19" ry="15"/>')}
      ${z('popliteal', '<ellipse cx="173" cy="508" rx="19" ry="15"/>')}
      ${z('calf', '<rect x="112" y="520" width="34" height="98" rx="17"/>')}
      ${z('calf', '<rect x="154" y="520" width="34" height="98" rx="17"/>')}
      ${z('ankle', '<ellipse cx="129" cy="616" rx="15" ry="10"/>')}
      ${z('ankle', '<ellipse cx="171" cy="616" rx="15" ry="10"/>')}
      ${z('heel', '<rect x="108" y="624" width="28" height="26" rx="10"/>')}
      ${z('heel', '<rect x="164" y="624" width="28" height="26" rx="10"/>')}
      ${z('foot', '<rect x="118" y="646" width="46" height="14" rx="7"/>')}
      ${z('foot', '<rect x="136" y="646" width="46" height="14" rx="7"/>')}
    `;
  }

  function faceView() {
    const z = (r, shape, label) => shape.replace(/^<([a-zA-Z]+)/, (m0, tag) =>
      `<${tag} class="zone" data-r="${r}" tabindex="0" role="button" aria-label="${esc(label || r)}"`);
    return `
    <g class="fig">
      <ellipse cx="45" cy="180" rx="17" ry="30" fill="#EFE5D3"/>
      <ellipse cx="255" cy="180" rx="17" ry="30" fill="#EFE5D3"/>
      <ellipse cx="150" cy="180" rx="102" ry="132" fill="#EFE5D3"/>
      <path d="M110,300 C120,330 135,342 150,342 C165,342 180,330 190,300" fill="#EFE5D3"/>
    </g>
    <g class="figline">
      <path d="M150,50 L150,120" opacity=".18" stroke-dasharray="3 5"/>
    </g>
    ${z('forehead', '<rect x="80" y="56" width="140" height="52" rx="24"/>', '前额')}
    ${z('temple', '<ellipse cx="70" cy="138" rx="20" ry="30"/>', '左侧颞部')}
    ${z('temple', '<ellipse cx="230" cy="138" rx="20" ry="30"/>', '右侧颞部')}
    ${z('eyebrow', '<rect x="96" y="136" width="46" height="12" rx="6"/>', '左眉')}
    ${z('eyebrow', '<rect x="158" y="136" width="46" height="12" rx="6"/>', '右眉')}
    ${z('eye', '<ellipse cx="118" cy="160" rx="24" ry="14"/>', '左眼')}
    ${z('eye', '<ellipse cx="182" cy="160" rx="24" ry="14"/>', '右眼')}
    ${z('nose', '<path d="M150,168 L138,216 C144,224 156,224 162,216 Z"/>', '鼻')}
    ${z('cheek', '<ellipse cx="106" cy="216" rx="26" ry="26"/>', '左颊')}
    ${z('cheek', '<ellipse cx="194" cy="216" rx="26" ry="26"/>', '右颊')}
    ${z('mouth', '<ellipse cx="150" cy="252" rx="34" ry="16"/>', '口')}
    ${z('ear', '<ellipse cx="46" cy="180" rx="16" ry="28"/>', '左耳')}
    ${z('ear', '<ellipse cx="254" cy="180" rx="16" ry="28"/>', '右耳')}
    ${z('tmj', '<circle cx="96" cy="206" r="15"/>', '左颞下颌关节')}
    ${z('tmj', '<circle cx="204" cy="206" r="15"/>', '右颞下颌关节')}
    ${z('jaw', '<rect x="112" y="286" width="76" height="42" rx="20"/>', '下颌')}
    ${z('throat', '<rect x="128" y="330" width="44" height="34" rx="14"/>', '咽喉')}
    `;
  }

  function bodyMap(view) {
    const vb = view === 'face' ? '0 0 300 380' : '0 0 300 700';
    const body = view === 'face' ? faceView() : (view === 'back' ? silhouetteBack() + zonesBack() : silhouetteFront() + zonesFront());
    return `<svg viewBox="${vb}" role="img" aria-label="人体部位图">
      <defs>
        <clipPath id="torsoClip"><path d="M150,112 C130,112 116,120 110,136 C104,152 102,170 100,188 L96,244 C94,262 98,278 104,292 L108,320 C110,338 120,348 136,350 L164,350 C180,348 190,338 192,320 L196,292 C202,278 206,262 204,244 L200,188 C198,170 196,152 190,136 C184,120 170,112 150,112 Z"/></clipPath>
        <clipPath id="pelvisClip"><path d="M134,346 L166,346 C176,346 184,356 186,368 L188,384 C188,398 178,406 164,406 L136,406 C122,406 112,398 112,384 L114,368 C116,356 124,346 134,346 Z"/></clipPath>
      </defs>
      ${body}
    </svg>`;
  }

  /* ---------- 首页 ---------- */
  const HOME_GROUPS = [
    { t: '头面 · 五官', ids: ['head', 'eye', 'nose', 'mouth', 'ear', 'tongue', 'teeth', 'throat', 'tmj'] },
    { t: '颈项 · 肩背', ids: ['neck', 'nape', 'occiput', 'shoulder', 'scapula', 'back', 'lumbar'] },
    { t: '胸腹 · 胁肋', ids: ['chest', 'hypochondrium', 'epigastrium', 'umbilicus', 'lower_abdomen', 'groin'] },
    { t: '上肢', ids: ['wrist', 'elbow', 'forearm', 'hand', 'fingers', 'axilla'] },
    { t: '下肢', ids: ['knee', 'ankle', 'calf', 'foot', 'heel', 'thigh', 'hip'] },
    { t: '会阴 · 生殖', ids: ['perineum', 'genitalia', 'anus', 'sacrum', 'buttock'] }
  ];

  let mapView = store.get('mapView', 'front');

  /* ---------- 自测 ---------- */
  let quiz = { mode: 'region', region: null, disease: null, dong: null, sel: new Set(), dsel: null, answered: false, score: store.get('quizScore', { ok: 0, all: 0 }) };
  let focusYY = null, focusRegion = null;
  function pickQuiz() {
    quiz.sel = new Set();
    quiz.dsel = null;
    quiz.answered = false;
    if (quiz.mode === 'dongshi') {
      const pool = DONGSHI.points || [];
      quiz.dong = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      quiz.region = null; quiz.disease = null;
    } else if (quiz.mode === 'disease') {
      const pool = DISEASES.filter(d => (d.meridianIds || []).length >= 1);
      quiz.disease = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
      quiz.region = null;
    } else {
      const pool = REGIONS.filter(r => (r.m || []).length >= 1 && (r.m || []).length <= 6 && r.id !== 'body');
      quiz.region = pool[Math.floor(Math.random() * pool.length)];
      quiz.disease = null;
    }
  }
  function quizRight() {
    if (quiz.mode === 'disease' && quiz.disease) return new Set(quiz.disease.meridianIds || []);
    if (quiz.region) return new Set((quiz.region.m || []).map(x => x.m));
    return new Set();
  }
  function checkQuiz() {
    if (quiz.mode === 'dongshi') {
      if (!quiz.dong || quiz.answered || !quiz.dsel) return;
      const ok = quiz.dsel === quiz.dong.group;
      quiz.answered = true;
      quiz.score.all += 1;
      if (ok) quiz.score.ok += 1;
      store.set('quizScore', quiz.score);
      render();
      return;
    }
    const right = quizRight();
    if (!right.size || quiz.answered) return;
    let ok = right.size === quiz.sel.size;
    right.forEach(id => { if (!quiz.sel.has(id)) ok = false; });
    quiz.answered = true;
    quiz.score.all += 1;
    if (ok) quiz.score.ok += 1;
    store.set('quizScore', quiz.score);
    render();
  }


  function viewHome() {
    const groups = HOME_GROUPS.map(g => {
      const chips = g.ids.map(id => RMAP[id]).filter(Boolean).map(r =>
        `<a class="chip" href="#/r/${r.id}">${esc(r.name)}</a>`).join('');
      return `<div class="group"><div class="gtitle">${g.t}</div><div class="chips">${chips}</div></div>`;
    }).join('');

    return `<div class="view">
      <div class="topbar">
        <div class="logo"><span>内针</span><span>寻经</span></div>
        <div class="brand"><h1>内针寻经</h1><p>按部位查经络 · 63210 辨证</p></div>
        <div class="topbtn">
          <button class="iconbtn" id="fbBtn" aria-label="联系作者">${I.mail}</button>
          <button class="iconbtn" id="favBtn" aria-label="收藏">${I.star}</button>
        </div>
      </div>

      <div class="searchwrap">
        <label class="search">${I.search}
          <input id="q" type="search" placeholder="搜部位 / 病名 / 症状 / 穴位，如：皮肤瘙痒、膝盖" autocomplete="off">
        </label>
      </div>

      <div class="mapcard m3d-card">
        <div class="m3d-homehead"><span>3D 人体 · 可旋转 · 点穴识经</span><a href="#/3d">大图 / 全屏页 →</a></div>
        <div id="nz3d-home" class="nz3d-mount"></div>
        <div class="m3d-backlink"><a href="#/map">不习惯 3D？看 2D 分区图</a></div>
      </div>

      ${ROOTS.length ? '' : ''}
      <div class="sec"><h2>十二正经 · 任督</h2><span>按经络查</span></div>
      <div class="chips" style="margin-bottom:6px">
        ${MERIDIANS.filter(m => m.type === 'zheng').map(m =>
          `<a class="chip" href="#/m/${m.id}" style="border-left:3px solid ${m.color}">${esc(m.short)}</a>`).join('')}
      </div>
      <div class="chips">
        ${MERIDIANS.filter(m => m.type === 'qi' && (m.id === 'CV' || m.id === 'GV')).map(m =>
          `<a class="chip" href="#/m/${m.id}" style="border-left:3px solid ${m.color}">${esc(m.short)}</a>`).join('')}
        <a class="chip" href="#/63210" style="background:var(--accent-soft);border-color:#E4BDB4;color:var(--accent);font-weight:700">63210 助手 →</a>
        <a class="chip" href="#/tongqi" style="background:#EAF1F6;border-color:#C3D5E2;color:#2F5F7A;font-weight:700">同气配穴表 →</a>
        <a class="chip" href="#/quiz" style="background:#EEF3E3;border-color:#CBD8B6;color:#4F6B2F;font-weight:700">自测 →</a>
        <a class="chip" href="#/points" style="background:#F6EEE3;border-color:#E0CBB2;color:#7A4F22;font-weight:700">经验穴 →</a>
      </div>

      <div class="sec"><h2>常见症状</h2><span>点到部位</span></div>
      <div class="chips" style="margin-bottom:4px">
        ${SYMPTOMS.map(([t, id]) => `<a class="chip sm" href="#/r/${id}">${esc(t)}</a>`).join('')}
      </div>

      ${DISEASES.length ? `<div class="sec"><h2>按病名查</h2><span><a href="#/diseases">全部 ${DISEASES.length} 种 →</a></span></div>
      <div class="chips">${DISEASES.slice(0, 12).map(d => `<a class="chip sm" href="#/d/${d.id}">${esc(d.name)}</a>`).join('')}</div>` : ''}

      <a class="card dong-banner" href="#/dongshi" style="display:block;border-left:4px solid #c49a45;margin-top:16px">
        <div style="font-size:15px;font-weight:700;font-family:'Songti SC','Noto Serif SC',serif">董氏奇穴 · 独立分区</div>
        <div class="muted" style="margin-top:2px">董景昌先生所传 · ${(DONGSHI.points || []).length} 个常用穴（组）· 与黄帝内针分列，勿混用 →</div>
      </a>

      ${groups}

      <div class="notice">本工具用于学习与辨证思路梳理，不构成诊疗建议。<br>针刺请由执业医师操作。<br><a href="#/about" style="color:var(--accent);text-decoration:underline">关于 · 使用说明</a> · <a href="#/feedback" style="color:var(--accent);text-decoration:underline">反馈</a> · <a href="#/resources" style="color:var(--accent);text-decoration:underline">开源资源</a> · <a href="#/legal" style="color:var(--accent);text-decoration:underline">版权与免责</a></div>
    </div>`;
  }

  function view3D() {
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>3D 人体</b></div>
      <div class="mapcard m3d-card m3d-fullcard">
        <div id="nz3d-page" class="nz3d-mount"></div>
      </div>
      <div class="notice">3D 人体与经穴定位来自 <b>Acu361</b>（CC BY-SA 4.0；Z-Anatomy / BodyParts3D；WHO 标准 361 穴专家共识）；取穴法/症状关键词来自 <b>观穴 GuanXue</b>（MIT）。仅供学习参考，不构成医疗建议；董氏奇穴 3D 点位为示意。详见<a href="#/legal" style="color:var(--accent);text-decoration:underline">版权与免责</a> · <a href="#/resources" style="color:var(--accent);text-decoration:underline">开源资源</a>。</div>
    </div>`;
  }

  function viewMap2D() {
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>2D 分区图</b></div>
      <div class="mapcard">
        <div class="maphead">
          <b>点身体，查经络</b>
          <div class="seg" id="mapSeg">
            ${Object.keys(BODY_VIEWS).map(v => `<button data-v="${v}" class="${mapView === v ? 'on' : ''}">${BODY_VIEWS[v]}</button>`).join('')}
          </div>
        </div>
        <div class="mapstage" id="mapStage">${bodyMap(mapView)}</div>
      </div>
    </div>`;
  }

  /* ---------- 部位页 ---------- */
  function crumb(r) {
    const chain = [];
    let cur = r;
    while (cur && cur.id !== 'body') { chain.unshift(cur); cur = cur.parent ? RMAP[cur.parent] : null; }
    if (!chain.length) return '<a href="#/">首页</a><span>›</span><b>全身</b>';
    return chain.map((x, i) => i === chain.length - 1
      ? `<b>${esc(x.name)}</b>`
      : `<a href="#/r/${x.id}">${esc(x.name)}</a>`).join('<span>›</span>');
  }

  function meridianCard(m, region) {
    const M_ = md(m.m);
    if (!M_) return '';
    const pts = (m.pts || []).map(p => `<span class="pt">${esc(p)}</span>`).join('');
    return `<div class="mcard">
      <div class="mbar" style="background:${M_.color}"></div>
      <div class="mbody">
        <div class="mhead">
          <a class="mname" href="#/m/${M_.id}">${esc(M_.name)}</a>
          <span class="mtag">${esc(M_.hf)}${esc(M_.yy)}</span>
        </div>
        <div class="mseg">${esc(m.seg)}</div>
        ${pts ? `<div class="pts">${pts}</div>` : ''}
      </div>
    </div>`;
  }

  function tqCard(r) {
    const key = tqFor(r);
    const t = key ? (window.TONGQI || {})[key] : null;
    if (!t) return '';
    const rows = (r.m || []).map(x => {
      const m = md(x.m);
      if (!m) return null;
      const yy = m.id === 'CV' ? '任脉' : m.id === 'GV' ? '督脉' : m.yy;
      const row = t.rows.find(y => y.yy === yy);
      return row ? { m, row } : null;
    }).filter(Boolean).filter((v, i, a) => a.findIndex(z => z.row.yy === v.row.yy) === i);
    if (!rows.length) return '';
    return `<div class="sec"><h2>同气配穴（书）</h2><span>${esc(t.src)}</span></div>
      <div class="card" style="padding:6px 14px;margin-bottom:12px">
        ${rows.map(({ row }) => `<div class="regionrow" style="padding:8px 0;align-items:flex-start">
          <span class="nm" style="min-width:3.6em;font-weight:700">${esc(row.yy)}</span>
          <span class="sg" style="white-space:normal;flex:1">手：<b>${esc(row.hand[1])}</b> · 足：<b>${esc(row.foot[1])}</b></span>
        </div>`).join('')}
      </div>`;
  }

  function viewRegion(id) {
    const r = RMAP[id];
    if (!r) return viewMissing();
    const kids = childrenOf(id);
    const cards = (r.m || []).map(m => meridianCard(m, r)).join('');
    const kidHtml = kids.length ? `<div class="sec"><h2>细分部位</h2><span>${kids.length} 个</span></div>
      <div class="subgrid">${kids.map(k => `<a class="subchip" href="#/r/${k.id}"><i style="background:${(k.m && k.m[0] && md(k.m[0].m)) ? md(k.m[0].m).color : '#D6C8B2'}"></i>${esc(k.name)}</a>`).join('')}</div>` : '';

    return `<div class="view">
      <div class="crumb">${crumb(r)}</div>
      <div class="rhero">
        <div style="flex:1;min-width:0">
          <h1>${esc(r.name)} ${sjBadge(r.sj)}</h1>
          ${(r.alias && r.alias.length) ? `<div class="aliases">又称：${r.alias.map(esc).join(' · ')}</div>` : ''}
        </div>
        <button class="star ${isFav(id) ? 'on' : ''}" data-fav="${id}" aria-label="收藏">${isFav(id) ? I.starOn : I.star}</button>
      </div>

      <div class="sec"><h2>经过此处的经络</h2><span>${(r.m || []).length} 条</span></div>
      ${cards || '<div class="card muted">暂未收录，欢迎补充。</div>'}
      ${tqCard(r)}
      ${r.note ? `<div class="note"><b>提示：</b>${esc(r.note)}</div>` : ''}
      ${(CASES[r.id] || []).length ? `<div class="sec"><h2>老师讲解</h2><span>B 站</span></div>
      <div class="chips" style="margin-bottom:12px">${CASES[r.id].map(([t, bv]) =>
        `<a class="chip sm" target="_blank" rel="noopener" href="https://www.bilibili.com/video/${bv}">▶ ${esc(t)}</a>`).join('')}</div>` : ''}
      ${(() => { const t = treatFor(r); return t ? `<div class="card" style="padding:12px 14px">
        <div class="muted">同气取穴（一律取健侧）</div>
        <div style="font-size:14.5px;font-weight:650;margin-top:3px">${esc(t.up)}${t.dn !== t.up ? '，或 ' + esc(t.dn) : ''}</div>
        <div class="muted" style="margin-top:2px">${esc(t.why)}</div>
      </div>` : ''; })()}

      <a class="chip" style="display:block;text-align:center;background:var(--accent);color:#FBEEDC;border-color:var(--accent);font-weight:700;padding:12px" href="#/63210/${id}">用 63210 分析这个部位 →</a>

      ${kidHtml}
      <div class="notice">穴位仅作定位索引，具体操作请以教材与师承为准。</div>
    </div>`;
  }

  /* ---------- 经络页 ---------- */
  function viewMeridian(id) {
    const m = md(id);
    if (!m) return viewMissing();
    const rows = [];
    REGIONS.forEach(r => {
      (r.m || []).forEach(x => {
        if (x.m === m.id) rows.push({ r, seg: x.seg, pts: x.pts });
      });
    });
    const pts = m.points.map(p => `<span class="pt">${esc(p)}</span>`).join('');
    const anc = (window.ANCHORS || {})[m.id];
    const ancHtml = anc ? `<div class="sec"><h2>三焦定位点</h2><span>三点连线即本经走行</span></div>
      <div class="card" style="padding:6px 14px">
        ${anc.map(a => `<div class="regionrow" style="padding:9px 0">
          <span class="badge ${SJ_CLS[a.k]}">${a.k}</span>
          <span class="nm" style="font-weight:700">${esc(a.p)}</span>
          <span class="sg" style="white-space:normal;flex:1">${esc(a.d)}</span>
        </div>`).join('')}
      </div>` : '';
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>${esc(m.name)}</b></div>
      <div class="mhero">
        <div class="mdot" style="background:${m.color}">${esc(m.short.slice(0, 2))}</div>
        <div>
          <h1>${esc(m.name)}</h1>
          <div class="muted">${esc(m.hf)} · ${esc(m.yy)}${m.organ && m.organ !== '—' ? ' · 属' + esc(m.organ) : ''}${m.pair && MMAP[m.pair] ? ' · 表里：' + esc(MMAP[m.pair].name) : ''}</div>
        </div>
      </div>
      <div class="card"><div class="course">${esc(m.course)}</div>
      ${pts ? `<div class="sec" style="margin:12px 0 6px"><h2 style="font-size:13px">本经穴位</h2><span>${m.points.length} 穴</span></div><div class="pointlist">${pts}</div>` : ''}
      </div>

      ${ancHtml}

      <div class="sec"><h2>经过的部位</h2><span>${rows.length} 处</span></div>
      <div class="card regionlist">
        ${rows.length ? rows.map(x => `<a class="regionrow" href="#/r/${x.r.id}">
          <span class="nm">${esc(x.r.name)}</span>
          <span class="sg">${esc(x.seg)}</span>
          <span style="color:#C9B79A">›</span>
        </a>`).join('') : '<div class="muted">暂无</div>'}
      </div>
      <div class="notice">循行描述为概要，完整循行以《灵枢·经脉》为准。</div>
    </div>`;
  }

  /* ---------- 63210 ---------- */
  function treatFor(r) {
    if (!r) return null;
    let cur = r;
    while (cur.parent && cur.parent !== 'body') cur = RMAP[cur.parent];
    const b = cur.id;
    const T = (up, upIds, dn, dnIds, why) => ({ up, upIds, dn, dnIds, why });

    if (r.id === 'throat' || r.id === 'pharynx' || r.id === 'larynx')
      return T('对侧腕', ['wrist'], '对侧踝', ['ankle'], '脖颈属上焦之中，对腕踝');
    if (b === 'head') return T('对侧手（拳、手尖）', ['hand', 'fingers'], '对侧足', ['foot', 'toes'], '头对手、头对足');
    if (b === 'neck') return T('对侧腕', ['wrist'], '对侧踝', ['ankle'], '脖子对腕踝');
    if (b === 'chest') return T('对侧前臂（内关区）', ['forearm'], '对侧小腿', ['calf'], '胸属上焦之下，对前臂');
    if (b === 'back') return T('对侧肘（小海）', ['elbow', 'forearm'], '对侧腘（委中）', ['knee', 'calf'], '腰背委中求，中焦取肘膝');
    if (b === 'hypochondrium' || b === 'epigastrium' || b === 'umbilicus')
      return T('对侧肘上下 1/2', ['elbow', 'forearm'], '对侧膝上下 1/2', ['knee', 'calf'], '中焦对肘膝');
    if (b === 'lower_abdomen' || b === 'groin' || b === 'perineum' || b === 'genitalia' || b === 'sacrum' || b === 'buttock')
      return T('对侧腕、前臂', ['wrist', 'forearm'], '对侧踝、小腿', ['ankle', 'calf'], '下焦本对肩胯，临床多倒换上焦');
    if (b === 'upper_limb') {
      if (r.id === 'shoulder' || r.id === 'axilla') return T('对侧胯（髋）', [], '对侧胯（髋）', ['hip', 'thigh'], '肩胯同气');
      if (r.id === 'upper_arm') return T('对侧大腿', [], '对侧大腿', ['thigh'], '上臂对大腿');
      if (r.id === 'elbow') return T('对侧膝', [], '对侧膝', ['knee'], '肘膝同气');
      if (r.id === 'forearm') return T('对侧小腿', [], '对侧小腿', ['calf'], '前臂对小腿');
      if (r.id === 'wrist') return T('对侧踝', [], '对侧踝', ['ankle', 'foot'], '腕踝同气');
      return T('对侧足', [], '对侧足', ['foot', 'toes'], '手对足');
    }
    if (b === 'lower_limb') {
      if (r.id === 'hip') return T('对侧肩', ['shoulder', 'upper_arm'], '对侧肩', [], '髋肩同气');
      if (r.id === 'thigh') return T('对侧上臂', ['upper_arm'], '对侧上臂', [], '大腿对上臂');
      if (r.id === 'knee') return T('对侧肘', ['elbow'], '对侧肘', [], '膝肘同气');
      if (r.id === 'calf') return T('对侧前臂', ['forearm'], '对侧前臂', [], '小腿对前臂');
      if (r.id === 'ankle') return T('对侧腕', ['wrist', 'hand'], '对侧腕', [], '踝腕同气');
      return T('对侧手（掌）', ['hand', 'fingers'], '对侧手（掌）', [], '足对手');
    }
    return null;
  }

  /* 同名经互代：手少阳 ↔ 足少阳 */
  function meridianCounterpart(mid, wantHand) {
    const m = md(mid);
    if (!m || m.type !== 'zheng') return null;
    const t = MERIDIANS.find(x => x.type === 'zheng' && x.yy === m.yy && x.hf === (wantHand ? '手' : '足'));
    return t ? t.id : null;
  }

  /* 某经在指定部位集合里的穴位 */
  function pointsInRegions(mid, ids) {
    const out = new Set();
    ids.forEach(id => {
      const reg = RMAP[id];
      if (!reg) return;
      (reg.m || []).forEach(x => {
        if (x.m === mid) (x.pts || []).forEach(p => out.add(p));
      });
    });
    return [...out];
  }

  function segNames(ids) {
    return ids.map(id => RMAP[id] ? RMAP[id].name : id).join('、');
  }

  /* 部位 → 《用针指南》同气配穴表的区域 */
  const TQ_AREAS = [
    ['head', ['head', 'vertex', 'forehead', 'temple', 'occiput', 'eye', 'eyebrow', 'nose', 'cheek', 'zygoma', 'ear', 'mouth', 'teeth', 'tongue', 'jaw', 'tmj', 'parotid']],
    ['throat', ['throat', 'pharynx', 'larynx']],
    ['neck', ['neck', 'nape', 'neck_front', 'supraclavicular']],
    ['chest', ['chest', 'sternum', 'breast', 'upper_chest']],
    ['shoulder', ['shoulder', 'scapula', 'interscapular', 'upper_back', 'back']],
    ['abdomen', ['epigastrium', 'umbilicus']],
    ['waist', ['lumbar']],
    ['lower_abdomen', ['lower_abdomen', 'groin', 'perineum', 'genitalia', 'sacrum', 'buttock']],
    ['elbow', ['elbow']],
    ['wrist', ['wrist']],
    ['knee', ['knee', 'knee_front', 'popliteal', 'knee_lat']],
    ['ankle', ['ankle', 'ankle_med', 'ankle_lat', 'ankle_front', 'heel']]
  ];
  function tqFor(r) {
    let cur = r;
    while (cur) {
      for (const [key, ids] of TQ_AREAS) if (ids.includes(cur.id)) return key;
      cur = cur.parent ? RMAP[cur.parent] : null;
    }
    return null;
  }


  function view63210(rid) {
    const r = rid ? RMAP[rid] : null;
    const ms = r ? (r.m || []) : [];
    if (focusRegion !== rid) { focusYY = null; focusRegion = rid; }
    const yyList = ['太阳', '少阳', '阳明', '太阴', '厥阴', '少阴'];
    const msFocus = focusYY ? ms.filter(x => md(x.m) && md(x.m).yy === focusYY) : ms;
    const treat = treatFor(r);
    const ancMap = window.ANCHORS || {};
    const hints = (r && ms.length) ? ms.map(x => {
      const a = (ancMap[x.m] || []).find(y => y.k === r.sj);
      return a ? `<span class="opt optsm">${esc(md(x.m) ? md(x.m).name : x.m)} · ${esc(a.p)}</span>` : '';
    }).filter(Boolean).join('') : '';

    const tqKey = tqFor(r);
    const tq = tqKey ? (window.TONGQI || {})[tqKey] : null;
    const tqRows = (tq && r) ? ms.map(x => {
      const m = md(x.m);
      if (!m) return null;
      const yy = m.id === 'CV' ? '任脉' : m.id === 'GV' ? '督脉' : m.yy;
      const row = tq.rows.find(y => y.yy === yy);
      return row ? { m, row } : null;
    }).filter(Boolean)
      .filter(v => !focusYY || v.m.yy === focusYY)
      .filter((v, i, a) => a.findIndex(z => z.row.yy === v.row.yy) === i) : [];
    const tqHtml = tqRows.length ? `<div class="muted" style="margin-top:10px">书上配穴（${esc(tq.src)}）——先在这里找阿是：</div>
      ${tqRows.map(({ m, row }) => `<div class="regionrow" style="padding:7px 0;align-items:flex-start">
        <span class="nm" style="min-width:3.6em;font-weight:700">${esc(row.yy)}</span>
        <span class="sg" style="white-space:normal;flex:1">手：<b>${esc(row.hand[1])}</b>（${esc(md(row.hand[0]) ? md(row.hand[0]).name : row.hand[0])}） · 足：<b>${esc(row.foot[1])}</b>（${esc(md(row.foot[0]) ? md(row.foot[0]).name : row.foot[0])}）${row.note ? `<span class="muted">（${esc(row.note)}）</span>` : ''}</span>
      </div>`).join('')}` : '';

    const steps = [];
    steps.push(`<div class="stepline"><div class="stepnum">6</div><div class="stepcard">
      <h4>六经：这个部位有哪几条经？</h4>
      <p>${r ? `「${esc(r.name)}」经过：` + (ms.length ? ms.map(x => `<span class="hl">${esc(md(x.m) ? md(x.m).name : x.m)}</span>`).join('、') : '暂无记录') : '先选一个部位，系统会列出经过它的经络；一条一条试，一针一导引。'}</p>
      <p class="muted" style="margin-top:4px">只辨六经，不入脏腑；同名经可互代（手阳明可代足阳明）。</p>
      ${r && ms.length ? `<div class="optrow">${ms.map(x => `<a class="opt optsm" href="#/m/${x.m}">${esc(md(x.m) ? md(x.m).name : x.m)}</a>`).join('')}</div>` : ''}
    </div></div>`);

    steps.push(`<div class="stepline"><div class="stepnum">3</div><div class="stepcard">
      <h4>三焦：病在哪一焦？</h4>
      <p>${r ? `该部位属 <span class="hl">${esc(r.sj)}</span>。${treat ? '取' + esc(treat.up) + '（' + esc(treat.why) + '）。' : ''}` : '上焦：鸠尾以上（头面、颈项、胸、心肺）；中焦：鸠尾—神阙（上腹、脾胃肝胆）；下焦：神阙以下（下腹、腰骶、生殖、下肢）。背侧以肩胛下角连线（至阳）为界。'}</p>
      ${r && treat ? `<div class="optrow"><span class="opt on">${esc(treat.up)}</span>${treat.dn !== treat.up ? `<span class="opt">${esc(treat.dn)}</span>` : ''}</div>` : ''}
      ${hints ? `<div class="muted" style="margin-top:9px">该焦的经络定位点（从这附近找）：</div><div class="optrow">${hints}</div>` : ''}
      ${r && r.id === 'head' ? '<p class="muted" style="margin-top:6px">上焦还能再三分：头＝上焦之上（对手/足），颈＝上焦之中（对腕/踝），胸＝上焦之下（对前臂）。</p>' : ''}
    </div></div>`);

    steps.push(`<div class="stepline"><div class="stepnum">2</div><div class="stepcard">
      <h4>阴阳：上病下治，左病右治</h4>
      <p>上病下治、下病上治；左病右治、右病左治。病在正中，男取左、女取右；也可上下倒换。</p>
      <div class="optrow" id="sideRow">
        <button class="opt" data-side="left">病在左 → 取右</button>
        <button class="opt" data-side="right">病在右 → 取左</button>
        <button class="opt" data-side="mid">病在正中 → 男左女右</button>
      </div>
    </div></div>`);

    let ams = [];
    if (r) {
      const t = treatFor(r);
      const seen = new Set();
      msFocus.forEach(x => {
        const m = md(x.m);
        if (!m || m.type !== 'zheng' || !t) return;
        if (t.upIds && t.upIds.length) {
          const hid = m.hf === '手' ? m.id : meridianCounterpart(m.id, true);
          if (hid && !seen.has('up' + hid)) {
            const pts = pointsInRegions(hid, t.upIds);
            if (pts.length) { seen.add('up' + hid); ams.push({ label: `对侧上肢 · ${md(hid).name}（${segNames(t.upIds)}）`, pts }); }
          }
        }
        if (t.dnIds && t.dnIds.length) {
          const fid = m.hf === '足' ? m.id : meridianCounterpart(m.id, false);
          if (fid && !seen.has('dn' + fid)) {
            const pts = pointsInRegions(fid, t.dnIds);
            if (pts.length) { seen.add('dn' + fid); ams.push({ label: `对侧下肢 · ${md(fid).name}（${segNames(t.dnIds)}）`, pts }); }
          }
        }
      });
    }
    const amsHtml = ams.map(a => `<div style="margin-top:9px">
      <div class="muted">${esc(a.label)}</div>
      <div class="pts">${a.pts.map(p => `<span class="pt">${esc(p)}</span>`).join('')}</div>
    </div>`).join('');

    steps.push(`<div class="stepline"><div class="stepnum">1</div><div class="stepcard">
      <h4>阿是：在健侧同气区找，不在患处找</h4>
      <p>${r ? `「${esc(r.name)}」属 <span class="hl">${esc(r.sj)}</span>，${treat ? `同气区在对侧（${esc(treat.why)}）——` + esc(treat.up) + (treat.dn !== treat.up ? ' 或 ' + esc(treat.dn) : '') + '。' : ''}` : '在同气区（对侧）的该经循行线上找。'}在该段的经络线上用不轻不重的力点按，找最酸麻胀痛的点；<b>不是</b>在患处附近按，也不必死守穴位、不做补泻。</p>
      ${r ? `<div class="muted" style="margin-top:10px">先选一条经，只看它的施术段：</div>
      <div class="optrow" id="yyRow">
        <button class="opt optsm ${!focusYY ? 'on' : ''}" data-yy="">全部</button>
        ${yyList.map(y => `<button class="opt optsm ${focusYY === y ? 'on' : ''}" data-yy="${y}">${y}</button>`).join('')}
      </div>` : ''}
      ${tqHtml}
      ${amsHtml ? `<div class="muted" style="margin-top:10px">或按三焦段找阿是（对侧同气区，不是患处）：</div>${amsHtml}` : ''}
    </div></div>`);

    steps.push(`<div class="stepline"><div class="stepnum q">0</div><div class="stepcard">
      <h4>导引：意到气到（“零”＝神）</h4>
      <p>进针后让患者活动患处、深呼吸，即刻感受变化；每下一针都导引一次。<b>“63210”的 0 是神、是导引</b>。小导引＝感受患处；大导引＝接诊全程的眼神、语气与信心。</p>
    </div></div>`);

    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>63210 辨证</b></div>
      <div class="rhero"><div style="flex:1">
        <h1>63210</h1>
        <div class="aliases">六经 → 三焦 → 阴阳 → 阿是 → 导引</div>
      </div></div>
      <div class="note" style="margin:6px 0 12px"><b>请先读：</b>本页是按 63210 做的学习推演，不是给你个人的诊疗方案；请勿自行针刺。</div>
      ${r ? `<div class="card" style="display:flex;align-items:center;gap:10px">
        <div style="flex:1"><div class="muted">当前部位</div><div style="font-size:17px;font-weight:700">${esc(r.name)} ${sjBadge(r.sj)}</div></div>
        <a class="chip sm" href="#/r/${r.id}">看经络</a>
      </div>` : `<div class="card muted">从任意部位页点「用 63210 分析」，这里会自动带入该部位的经络与三焦。</div>`}
      ${steps.join('')}
      <div class="sec"><h2>五总穴歌 · 63210 拆解</h2><span>经验穴</span></div>
      <div class="card" style="padding:8px 14px">
        ${[
          ['面口合谷收', '阳明｜上焦（头→拳）｜右痛取左｜合谷附近阿是｜即刻感受牙痛变化'],
          ['肚腹三里留', '阳明｜中焦｜居中男左女右｜曲池上2寸/手三里一带｜感受腹痛变化'],
          ['头项寻列缺', '任脉（列缺通任脉）｜上焦（颈→腕）｜左病右治｜列缺附近｜活动颈椎'],
          ['腰背委中求', '太阳｜中焦｜右病左治｜委中；改良取手太阳中焦“小海”｜轻扭腰'],
          ['心胸内关谋', '厥阴｜上焦之下（前臂）｜居中男左女右｜两筋之间｜深呼吸'],
          ['小腹循通理（扩展）', '少阴｜下焦倒换上焦｜男左女右｜通里一带｜感受小腹变化']
        ].map(([k, v]) => `<div class="regionrow" style="padding:9px 0;align-items:flex-start">
          <span class="nm" style="font-weight:700;min-width:6.2em">${k}</span>
          <span class="sg" style="white-space:normal;flex:1">${v}</span>
        </div>`).join('')}
      </div>
      <div class="sec"><h2>头痛分经 · 一图速查</h2><span>经验</span></div>
      <div class="card" style="padding:8px 14px">
        ${[['前额', '阳明', '合谷'], ['两侧 / 太阳穴', '少阳', '中渚'], ['后脑 / 项', '太阳·督脉', '后溪'], ['头顶 / 头里面', '厥阴', '劳宫']]
          .map(([a,b,c]) => `<div class="regionrow" style="padding:8px 0"><span class="nm" style="min-width:7em">${a}</span><span class="sg" style="flex:1">${b}</span><span class="pt">${c}</span></div>`).join('')}
      </div>
      <div class="note" style="margin-top:14px"><b>同气的三条判据：</b>同名经、同三焦、同部位，三条同时成立才叫“同气”。<br><b>不应时：</b>阴阳倒换——下焦病可倒到上焦扎，中焦不应可倒到上焦。<br><b>记住：</b>63210 是思路，不是穴位表。老师反复强调“走出穴位，随心所欲而不逾矩”。</div>
      <div class="notice">本页为学习辅助，不构成诊疗建议。</div>
    </div>`;
  }

  /* ---------- 搜索 ---------- */
  function searchAll(q) {
    const s = q.trim().toLowerCase();
    if (!s) return { regions: [], meridians: [], points: [], diseases: [], dongshi: [] };
    const regions = REGIONS.filter(r =>
      r.name.toLowerCase().includes(s) ||
      (r.alias || []).some(a => a.toLowerCase().includes(s)) ||
      r.id.includes(s)
    );
    const meridians = MERIDIANS.filter(m =>
      m.name.includes(s) || m.short.includes(s) || m.id.toLowerCase() === s
    );
    const points = [];
    MERIDIANS.forEach(m => m.points.forEach(p => {
      if (p.includes(s)) points.push({ p, m });
    }));
    const diseases = DISEASES.filter(d =>
      d.name.toLowerCase().includes(s) ||
      (d.alias || []).some(a => a.toLowerCase().includes(s)) ||
      (d.symptom || '').toLowerCase().includes(s) ||
      (d.points || []).some(p => p.includes(s))
    );
    const dongshi = (DONGSHI.points || []).filter(p =>
      p.name.toLowerCase().includes(s) ||
      (p.alias || []).some(a => a.toLowerCase().includes(s)) ||
      (p.indications || []).some(a => a.toLowerCase().includes(s)) ||
      (p.location || '').toLowerCase().includes(s)
    );
    return { regions, meridians, points, diseases, dongshi };
  }

  function viewSearch(q) {
    const res = searchAll(q);
    const dc = (res.diseases || []).map(d => `<a class="subchip" href="#/d/${d.id}">${esc(d.name)}<span class="muted">${esc(d.cat || '')}</span></a>`).join('');
    const rc = res.regions.map(r => `<a class="subchip" href="#/r/${r.id}">${esc(r.name)}<span class="muted">${esc(r.sj)}</span></a>`).join('');
    const mc = res.meridians.map(m => `<a class="subchip" href="#/m/${m.id}"><i style="background:${m.color}"></i>${esc(m.name)}</a>`).join('');
    const pc = res.points.slice(0, 40).map(x => {
      const rid = regionOfPoint(x.p, x.m.id);
      return rid ? `<a class="subchip" href="#/r/${rid}">${esc(x.p)}<span class="muted">${esc(x.m.short)}</span></a>`
                 : `<span class="subchip">${esc(x.p)}<span class="muted">${esc(x.m.short)}</span></span>`;
    }).join('');
    const total = res.regions.length + res.meridians.length + res.points.length + (res.diseases || []).length + (res.dongshi || []).length;
    const dc2 = (res.dongshi || []).map(d => `<a class="subchip" href="#/dongshi/${d.id}">${esc(d.name)}<span class="muted">董氏</span></a>`).join('');
    return `<div class="view">
      <div class="searchwrap" style="padding-top:14px">
        <label class="search">${I.search}<input id="q2" type="search" value="${esc(q)}" placeholder="搜部位 / 病名 / 症状 / 穴位"></label>
      </div>
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>搜索「${esc(q)}」</b></div>
      ${total === 0 ? `<div class="empty">没有找到「${esc(q)}」。<br>换个说法试试，如“皮肤瘙痒”“膝盖”“会阴”。</div>` : ''}
      ${res.diseases.length ? `<div class="sec"><h2>病症</h2><span>${res.diseases.length}</span></div><div class="subgrid">${dc}</div>` : ''}
      ${(res.dongshi || []).length ? `<div class="sec"><h2>董氏奇穴</h2><span>${res.dongshi.length} · 独立体系</span></div><div class="subgrid">${dc2}</div>` : ''}
      ${res.regions.length ? `<div class="sec"><h2>部位</h2><span>${res.regions.length}</span></div><div class="subgrid">${rc}</div>` : ''}
      ${res.meridians.length ? `<div class="sec"><h2>经络</h2><span>${res.meridians.length}</span></div><div class="subgrid">${mc}</div>` : ''}
      ${res.points.length ? `<div class="sec"><h2>穴位</h2><span>${res.points.length}</span></div><div class="subgrid">${pc}</div>` : ''}
    </div>`;
  }

  function regionOfPoint(pt, mid) {
    for (const r of REGIONS) {
      for (const x of (r.m || [])) {
        if (x.m === mid && (x.pts || []).includes(pt)) return r.id;
      }
    }
    // 退而求其次：同经第一个部位
    const r2 = REGIONS.find(r => (r.m || []).some(x => x.m === mid));
    return r2 ? r2.id : '';
  }

  /* ---------- 病症库 ---------- */
  function diseaseCats() {
    const m = new Map();
    DISEASES.forEach(d => { const c = d.cat || '其他'; m.set(c, (m.get(c) || 0) + 1); });
    return [...m.entries()];
  }

  function viewDiseases(cat) {
    const cats = diseaseCats();
    const list = DISEASES.filter(d => !cat || d.cat === cat);
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>病症库</b></div>
      <div class="rhero"><div style="flex:1"><h1>病症库</h1>
        <div class="aliases">按病名/症状查取穴 · 共 ${DISEASES.length} 种</div></div></div>
      <div class="chips" style="margin-bottom:12px">
        <a class="chip sm" href="#/diseases" style="${!cat ? 'background:var(--accent);color:#fff;border-color:var(--accent)' : ''}">全部</a>
        ${cats.map(([c, n]) => `<a class="chip sm" href="#/diseases/${encodeURIComponent(c)}" style="${cat === c ? 'background:var(--accent);color:#fff;border-color:var(--accent)' : ''}">${esc(c)} ${n}</a>`).join('')}
      </div>
      ${list.length ? `<div class="card regionlist">
        ${list.map(d => `<a class="regionrow" href="#/d/${d.id}" style="align-items:flex-start">
          <span class="nm" style="font-weight:650;min-width:6.5em">${esc(d.name)}</span>
          <span class="sg" style="white-space:normal;flex:1">${esc((d.meridians || []).join('、') || d.symptom || '')}</span>
          <span style="color:#C9B79A">›</span>
        </a>`).join('')}
      </div>` : '<div class="empty">这个分类下还没有病症。</div>'}
      <div class="notice">病种条目整理自《黄帝内针 践行录》《用针指南》《讲义》等；每条都注明出处，便于回查原文。</div>
    </div>`;
  }

  function viewDisease(id) {
    const d = DMAP[id];
    if (!d) return viewMissing();
    const names = (d.meridians && d.meridians.length) ? d.meridians
      : (d.meridianIds || []).map(x => md(x) ? md(x).name : x);
    const mchips = names.map((n, i) => {
      const mid = (d.meridianIds || [])[i];
      const m = mid ? md(mid) : MERIDIANS.find(x => x.name === n);
      return `<a class="chip sm" href="#/m/${m ? m.id : ''}" ${m ? `style="border-left:3px solid ${m.color}"` : ''}>${esc(n)}</a>`;
    }).join('');
    const pts = (d.points || []).map(p => `<span class="pt">${esc(p)}</span>`).join('');
    const regions = (d.region || []).map(rid => RMAP[rid]).filter(Boolean);
    const sym = (d.symptom || '').replace(/^(?:男|女|未注明)[，,、]\s*(?:约)?\s*\d+\s*岁(?:许|余)?[。.，,]?\s*/, '');
    const sexLabel = d.case_sex && d.case_sex !== '未注明' ? d.case_sex + (d.case_sex_inferred ? '（推断）' : '') : '';
    const caseLabel = [sexLabel, d.case_age || ''].filter(Boolean).join('，');
    const sideTxt = d.case_side && d.case_side !== '未注明' ? `当时取${d.case_side === '双' ? '双侧' : d.case_side + '侧'}` : '原案未注明取侧';
    const general = d.treat_general || d.treat || '';
    const raw = d.treat_raw || d.treat || '';
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><a href="#/diseases">病症库</a><span>›</span><b>${esc(d.name)}</b></div>
      <div class="rhero"><div style="flex:1">
        <h1>${esc(d.name)} ${sjBadge(d.sj)}</h1>
        <div class="aliases">${esc(d.cat || '')}${(d.alias && d.alias.length) ? ' · 又称：' + d.alias.map(esc).join(' · ') : ''}</div>
      </div></div>
      <div class="note" style="margin:6px 0 12px"><b>请先读：</b>以下为医案文献整理，不是针对你个人的处方；针刺有风险，请由执业医师操作，勿自行下针。</div>
      ${sym ? `<div class="card"><h3>症状/辨证</h3><p class="course">${esc(sym)}</p></div>` : ''}
      ${names.length ? `<div class="sec"><h2>六经</h2><span>${names.length} 条</span></div>
      <div class="chips" style="margin-bottom:12px">${mchips}</div>` : ''}
      ${general ? `<div class="card rx-card">
        <div class="rx-head"><div class="muted">通用施术区（不按某位患者的性别写死）</div><span class="side-rule">${esc(d.side_rule || '按病位分侧')}</span></div>
        <div class="rx-text">${esc(general)}</div>
        <div class="muted" style="margin-top:7px">偏一侧的病仍按“左病右治、右病左治”；只有病居中/左右难分时才用“男左女右”。</div>
      </div>` : ''}
      ${pts ? `<div class="sec"><h2>原案用穴 / 经验穴</h2><span>${(d.points || []).length} 个</span></div>
      <div class="card"><div class="pts" style="margin-top:0">${pts}</div></div>` : ''}
      ${regions.length ? `<div class="sec"><h2>相关部位</h2><span>按部位看</span></div>
      <div class="subgrid">${regions.map(r => `<a class="subchip" href="#/r/${r.id}">${esc(r.name)}<span class="muted">${esc(r.sj)}</span></a>`).join('')}</div>` : ''}
      ${regions.length ? `<a class="chip" style="display:block;text-align:center;background:var(--accent);color:#FBEEDC;border-color:var(--accent);font-weight:700;padding:12px;margin-top:14px" href="#/63210/${regions[0].id}">用 63210 分析这个部位 →</a>` : ''}
      <details class="case-fold">
        <summary>查看原案记录（示例：${esc(caseLabel || '未注明性别年龄')}）</summary>
        <div class="case-body">
          <div class="case-meta">原案患者：${esc(caseLabel || '未注明')} · ${esc(sideTxt)}${d.case_sex_inferred ? '（性别由原案取侧推断）' : ''}</div>
          ${raw ? `<div class="case-row"><b>原案当时取穴</b><span>${esc(raw)}</span></div>` : ''}
          ${d.formula ? `<div class="case-row"><b>原案思路</b><span>${esc(d.formula)}</span></div>` : ''}
          ${d.quote ? `<div class="case-row"><b>原文摘录</b><span>“${esc(d.quote)}”</span></div>` : ''}
          <div class="muted" style="margin-top:5px">以上是这位患者当时的取法，尤其“左右”只属于该案，不要照抄。</div>
        </div>
      </details>
      <div class="notice">${d.source ? '出处：' + esc(d.source) : ''}<br>本页为文献整理，不构成诊疗建议。</div>
    </div>`;
  }

  /* ---------- 董氏奇穴（独立体系，勿与十四经/内针混用） ---------- */
  function viewDongshi() {
    const pts = DONGSHI.points || [];
    const groups = DONGSHI.groups || [];
    const by = {};
    pts.forEach(p => { (by[p.group] = by[p.group] || []).push(p); });
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>董氏奇穴</b></div>
      <div class="rhero"><div style="flex:1"><h1>董氏奇穴</h1>
        <div class="aliases">董景昌先生所传 · 独立体系 · 与黄帝内针分列</div></div></div>
      <div class="note"><b>请注意：</b>董氏奇穴的取穴、针法、理论都与黄帝内针不同，二者不要混用，也不要用 63210 去套。这里只作学习索引；针刺、放血、艾灸须由执业医师操作，切勿自行下针。</div>
      <div class="card"><p class="course">${esc(DONGSHI.intro || '')}</p></div>
      <a class="btn-primary" href="#/3d" style="margin-bottom:14px">在 3D 人体上看董氏奇穴 →</a>
      <div class="muted" style="margin:2px 2px 10px">进入 3D 后点上方“董氏奇穴”标签；金色菱形是董氏穴点，点击可看定位、主治与出处。共 ${pts.length} 个常用穴（组）。</div>
      ${groups.map(g => {
        const arr = by[g.id] || [];
        if (!arr.length) return '';
        return `<div class="sec"><h2>${esc(g.name)} · ${esc(g.area || '')}</h2><span>${arr.length} 个</span></div>
        <div class="card" style="padding:6px 14px">
          ${arr.map(p => `<a class="regionrow" href="#/dongshi/${p.id}" style="align-items:flex-start;padding:9px 0">
            <span class="nm" style="font-weight:700;min-width:5.6em">${esc(p.name)}</span>
            <span class="sg" style="white-space:normal;flex:1">${esc((p.indications || []).slice(0, 3).join(' · '))}</span>
            <span style="color:#C9B79A">›</span>
          </a>`).join('')}
          ${g.desc ? `<div class="muted" style="padding:5px 0 8px;border-top:1px dashed var(--line)">${esc(g.desc)}</div>` : ''}
        </div>`;
      }).join('')}
      <details class="case-fold">
        <summary>资料来源与校核说明（${(DONGSHI.sources || []).length} 项）</summary>
        <div class="case-body">
          ${(DONGSHI.sources || []).map((x, i) => typeof x === 'string' ? `<div class="case-row"><b>${i + 1}</b><span>${esc(x)}</span></div>` : `<div class="case-row"><b>${i + 1}</b><span><a href="${esc(x.url || '#')}" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">${esc(x.title || x.name || '')}</a>${x.note ? '<br><span class="muted">' + esc(x.note) + '</span>' : ''}</span></div>`).join('')}
        </div>
      </details>
      <div class="notice">定位为近似描述，主治为传统文献记载，不构成诊疗建议。个体差异、禁忌与操作请遵原书并由执业医师判断。</div>
    </div>`;
  }

  function viewDongshiPoint(id) {
    const p = D_MAP[id];
    if (!p) return viewMissing();
    const g = (DONGSHI.groups || []).find(x => x.id === p.group) || {};
    const pairs = (p.pair || []).map(pid => D_MAP[pid]).filter(Boolean);
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><a href="#/dongshi">董氏奇穴</a><span>›</span><b>${esc(p.name)}</b></div>
      <div class="rhero"><div style="flex:1">
        <h1>${esc(p.name)} <span class="badge" style="color:#7a4f12;background:#FBF0DA;border-color:#EBD3A4">董氏奇穴</span></h1>
        <div class="aliases">${esc(g.name || '')}${p.area ? ' · ' + esc(p.area) : ''} · 独立于十四经</div>
      </div></div>
      <div class="note"><b>注意：</b>董氏奇穴不是十四经穴，不套用 63210；本页只作学习索引，针刺须由执业医师操作。</div>
      <div class="card"><h3>定位</h3><p class="course">${esc(p.location || '（见原书）')}</p>${p.side ? `<div class="muted" style="margin-top:4px">资料中的取侧：${esc(p.side)}</div>` : ''}</div>
      ${(p.indications || []).length ? `<div class="sec"><h2>传统主治（文献记载）</h2><span>${p.indications.length} 项</span></div>
      <div class="card"><div class="m3d-tags" style="margin-top:0">${p.indications.map(x => `<span>${esc(x)}</span>`).join('')}</div></div>` : ''}
      ${p.technique ? `<div class="card"><h3>取穴 / 针法（原书说法）</h3><p class="course">${esc(p.technique)}</p></div>` : ''}
      ${p.note ? `<div class="note"><b>资料备注：</b>${esc(p.note)}</div>` : ''}
      ${pairs.length ? `<div class="sec"><h2>常配伍</h2><span>同库</span></div><div class="subgrid">${pairs.map(x => `<a class="subchip" href="#/dongshi/${x.id}">${esc(x.name)}</a>`).join('')}</div>` : ''}
      <a class="chip" style="display:block;text-align:center;background:#2b3a42;color:#f3d69a;border-color:#2b3a42;font-weight:700;padding:12px;margin-top:14px" href="#/3d">在 3D 里看（切到“董氏奇穴”图层）→</a>
      <div class="notice">${p.source ? '出处：' + esc(p.source) : ''}<br>本页为文献整理，不构成诊疗建议。</div>
    </div>`;
  }

  function viewTongqi() {
    const T = window.TONGQI || {};
    const order = window.TQ_ORDER || Object.keys(T);
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>同气配穴表</b></div>
      <div class="rhero"><div style="flex:1"><h1>同气配穴表</h1>
        <div class="aliases">部位 × 六经 → 手穴 / 足穴一对 · 左取右，右取左</div></div></div>
      ${order.map(k => {
        const t = T[k]; if (!t) return '';
        return `<div class="sec"><h2>${esc(t.name)}</h2><span>${esc(t.src)}</span></div>
        <div class="card" style="padding:6px 14px">
          ${t.rows.map(r => `<div class="regionrow" style="padding:8px 0;align-items:flex-start">
            <span class="nm" style="min-width:3.6em;font-weight:700">${esc(r.yy)}</span>
            <span class="sg" style="white-space:normal;flex:1">手：<b>${esc(r.hand[1])}</b>（${esc(md(r.hand[0]) ? md(r.hand[0]).name : r.hand[0])}） · 足：<b>${esc(r.foot[1])}</b>（${esc(md(r.foot[0]) ? md(r.foot[0]).name : r.foot[0])}）${r.note ? `<span class="muted">（${esc(r.note)}）</span>` : ''}</span>
          </div>`).join('')}
        </div>`;
      }).join('')}
      <div class="note"><b>怎么用：</b>先按部位定六经，再取该经对应的手穴或足穴；病在左取右、病在右取左；在穴位附近循按找阿是，针后导引。</div>
      <div class="notice">表格整理自《黄帝内针 用针指南》五、案例分析（图示）；书中足侧个别取三阴交，已注“书中足侧取三阴交”。</div>
    </div>`;
  }

  function viewPoints() {
    const map = new Map();
    DISEASES.forEach(d => (d.points || []).forEach(p => {
      if (!map.has(p)) map.set(p, []);
      map.get(p).push(d);
    }));
    const list = [...map.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>经验穴</b></div>
      <div class="rhero"><div style="flex:1"><h1>经验穴</h1>
        <div class="aliases">从 ${DISEASES.length} 个病案里出现过的用穴 · 点穴看医案</div></div></div>
      <div class="chips" style="margin-bottom:14px">
        ${list.slice(0, 40).map(([p, ds]) => `<a class="chip sm" href="#/d/${ds[0].id}">${esc(p)} ${ds.length}</a>`).join('')}
      </div>
      ${list.map(([p, ds]) => `<div class="card" style="padding:12px 14px">
        <h3 style="margin-bottom:6px">${esc(p)} <span class="muted" style="font-weight:400">· ${ds.length} 案</span></h3>
        <div class="chips">${ds.map(d => `<a class="chip sm" href="#/d/${d.id}">${esc(d.name)}<span class="case-mini">${esc(d.case_sex || '未注明')}${d.case_sex_inferred ? '*' : ''}</span></a>`).join('')}</div>
      </div>`).join('')}
      <div class="notice">只统计病案中明确写到的用穴；小字是原案患者性别（不代表适用人群）；带 * 是按原案取侧推断的性别。同一穴位在不同病案里的用法，请点进医案看出处与辨证。</div>
    </div>`;
  }

  function viewLegal() {
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>版权与免责</b></div>
      <div class="rhero"><div style="flex:1"><h1>版权与免责声明</h1>
        <div class="aliases">最后更新：2026-12</div></div></div>

      <div class="card"><h3>一、内容来源</h3>
        <p class="course">本站为个人学习整理，主要参考：<br>
        《黄帝内针 践行录（全彩配图版）》<br>
        《黄帝内针 用针指南》<br>
        《黄帝内针 针方针法讲记》<br>
        《黄帝内针讲义》<br>
        《黄帝内针：和平的使者》<br>
        《切脉针灸黄帝内经针法》（仅参考理法，未收录病案）<br>
        以及 B 站「针灸行者李老师」的公开课程。<br>
        董氏奇穴部分另参考杨维杰《董氏奇穴针灸学》等公开资料，详见「董氏奇穴」页的来源说明。<br>
        上述作品的著作权归各原作者、讲述者及出版单位所有。</p>
      </div>

      <div class="card"><h3>二、引用说明</h3>
        <p class="course">病种条目是结构化摘要，不是原文照搬；每条引文不超过 50 字，并注明书名、页码，目的是说明、评论与学习，不替代原书。若权利人认为某处使用不当，请发邮件到 ${AUTHOR_EMAIL}，核实后会删除或改写相关内容。</p>
      </div>

      <div class="card"><h3>三、非医疗建议</h3>
        <p class="course">本站不提供诊断、处方或治疗方案。所有内容仅为文献整理与学习参考，<b>不构成对任何个人的医疗建议</b>。针刺、艾灸、刮痧等操作有风险，请由执业医师进行；身体不适请及时就医。<b>请勿依据本站自行针刺或为他人针刺。</b></p>
      </div>

      <div class="card"><h3>四、使用限制</h3>
        <p class="course">本站免费、非商业。禁止售卖、收费转载、冒充官方或原作者；转载请注明来源并保留本页链接。本站与原作者、出版社、课程老师无隶属或授权关系。</p>
      </div>

      <div class="card"><h3>五、名称与商标</h3>
        <p class="course">「黄帝内针」等课程名、书名、人名归各自权利人所有；本站仅作说明性使用。App 名为「内针寻经」，不代表任何官方版本。</p>
      </div>

      <div class="card"><h3>六、Acu361 与开源许可（3D 人体 / 经穴）</h3>
        <p class="course">3D 写实人体与 361 经穴定位来自 <b>Acu361</b>（Yuyue Zhang, Timothy G. Reese, Yang He, Michael Zhu；Purdue University Human Motion &amp; Molecular Health Lab；DOI <a href="https://doi.org/10.5281/zenodo.24448101" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">10.5281/zenodo.24448101</a>；<a href="https://github.com/Elwyn921/Acu361" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">github.com/Elwyn921/Acu361</a>）。<br>
        • 数据（data/、schema/）为 <b>CC BY-SA 4.0</b>。本站做了：毫米→厘米换算、按本经顺序重排、把皮肤/展示短裤网格压缩并嵌入单文件；穴位与经线本身未改动。<br>
        • 代码（site/、scripts/）为 MIT；本站未直接使用其网页代码，只使用数据与渲染约定。<br>
        • 人体网格：<b>Z-Anatomy</b>（CC BY-SA 4.0），基于 <b>BodyParts3D</b>（The Database Center for Life Science，CC BY-SA 2.1 Japan），经 Acu361 筛选与减面；展示短裤为 Acu361 实验室制作的 CC BY-SA 4.0 展示用 garment。<br>
        • 因此，本站中由 Acu361 衍生的 3D 人体/经穴数据同样以 <b>CC BY-SA 4.0</b> 提供；转发本站单文件或再使用这些数据时，请保留以上署名、许可链接与改动说明。CC BY-SA 只适用于这部分衍生数据，不改变本站其他内容的权利状态。</p>
      </div>

      <div class="card"><h3>七、观穴 GuanXue（取穴法 / 症状关键词，MIT）</h3>
        <p class="course">3D 穴位信息中的「怎么找这个穴」「传统主治关键词」「特定穴标签」等文字来自开源项目 <b>观穴 GuanXue · 3D 东方人体经络穴位图谱</b>（aicuc &amp; GuanXue Contributors；<a href="https://github.com/aicuc/3d-acupoint-atlas" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">github.com/aicuc/3d-acupoint-atlas</a>；<a href="https://xuewei.hicuc.com/" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">xuewei.hicuc.com</a>）。<br>
        • 该项目代码与数据以 <b>MIT License</b> 发布（Copyright (c) 2026 aicuc &amp; GuanXue Contributors）；本站仅截取 361 穴对应的 location / symptoms / specialTag / locating 文本，未改文字。<br>
        • 详细取穴法覆盖 150 个常用穴；其余显示区域定位。部分为「人纪取穴法」，原样转自该项目，仅供学习；如原权利人有异议，请联系删除。<br>
        • 观穴的人体模型与 3D 坐标未用于本站；本站 3D 人体/坐标仍来自 Acu361（见上条）。取穴法/主治关键词不是医疗建议，具体定位与操作请以教材和执业医师为准。</p>
        <details class="case-fold" style="margin:8px 0 0"><summary>查看观穴 MIT License 全文</summary><div class="case-body"><pre style="white-space:pre-wrap;font-family:ui-monospace,Consolas,monospace;font-size:10.5px;line-height:1.65;margin:0">MIT License

Copyright (c) 2026 aicuc &amp; GuanXue Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the &quot;Software&quot;), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED &quot;AS IS&quot;, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.</pre></div></details>
      </div>

      <div class="card"><h3>八、隐私</h3>
        <p class="course">本站不收集个人信息、不埋点、不要求登录。只有你主动发邮件反馈时，作者才会收到你的邮件地址与内容。</p>
      </div>

      <a class="btn-primary" href="#/feedback">${I.mail} 有异议或建议，联系作者</a>
      <div class="notice">本页不构成法律意见；如要商业使用或上架应用商店，请另行咨询专业律师。</div>
    </div>`;
  }

  function viewFeedback() {
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>联系作者</b></div>
      <div class="rhero"><div style="flex:1"><h1>联系作者</h1>
        <div class="aliases">使用问题 · 数据纠错 · 功能建议</div></div></div>
      <div class="card"><h3>这个站还在持续改</h3>
        <p class="course">如果你用的时候发现：穴位/经络写错、病案对不上、某个部位或病名查不到、想要的功能没有——欢迎发邮件。带上页面或病名，我更容易定位。</p>
      </div>
      <a class="btn-primary" href="${MAIL_TO}">${I.mail} 发邮件给作者</a>
      <div class="card" style="margin-top:14px">
        <div class="muted">邮箱</div>
        <div style="font-size:18px;font-weight:700;letter-spacing:.5px;margin:3px 0 10px">${AUTHOR_EMAIL}</div>
        <button class="chip sm" id="copyMail">复制邮箱</button>
      </div>
      <div class="card"><h3>邮件里最好写上</h3>
        <p class="course">① 反馈类型：数据纠错 / 功能建议 / 使用问题<br>② 相关页面、病名或穴位<br>③ 具体描述；能截图更好<br>④ 手机型号 / 浏览器（可选）</p>
      </div>
      <div class="notice">只有你主动发邮件时作者才会收到信息；App 本身不收集任何数据。<br><a href="#/legal" style="color:var(--accent);text-decoration:underline">版权与免责声明</a></div>
    </div>`;
  }

  function viewFav() {
    const list = favors.map(id => RMAP[id]).filter(Boolean);
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>收藏</b></div>
      <div class="rhero"><div><h1>收藏</h1><div class="aliases">常看的部位会留在这里</div></div></div>
      ${list.length ? `<div class="subgrid">${list.map(r => `<a class="subchip" href="#/r/${r.id}">${esc(r.name)}<span class="muted">${esc(r.sj)}</span></a>`).join('')}</div>` : '<div class="empty">还没有收藏。在部位页点右上角的星。</div>'}
    </div>`;
  }

  function viewMissing() {
    return `<div class="view"><div class="empty">没有这个页面。<br><a class="chip" href="#/" style="margin-top:12px;display:inline-block">回首页</a></div></div>`;
  }

  function viewResources() {
    const ext = 'target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline"';
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>开源资源</b></div>
      <div class="rhero"><div style="flex:1"><h1>开源资源与致谢</h1>
        <div class="aliases">已接入本站的开放数据 · 值得关注的中医开源项目 · 许可边界</div></div></div>
      <div class="note">这里只列经过许可核验的项目；<b>列在这里不等于本站已经接入</b>。公开仓库不等于开源授权——没有 LICENSE 的项目只能看、不能直接搬。调研日期：2026-12-20。</div>
      <div class="sec"><h2>已接入本站</h2><span>实际使用</span></div>
      <div class="card">
        <h3>Acu361 <span class="muted" style="font-weight:400;font-size:11px">3D 人体 / 361 穴 / 14 经</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">数据 CC BY-SA 4.0 · 代码 MIT · Z-Anatomy / BodyParts3D</div>
        <p class="course">普渡大学 Human Motion &amp; Molecular Health Lab。Z-Anatomy 写实解剖人体、WHO 标准 361 穴的专家共识三维坐标、14 条体表经线。本站做了 mm→cm、按经名重排、模型压缩内嵌；署名与改动见 <a href="#/legal">版权与免责</a>。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://github.com/Elwyn921/Acu361">github.com/Elwyn921/Acu361</a> · <a ${ext} href="https://doi.org/10.5281/zenodo.24448101">DOI 10.5281/zenodo.24448101</a></div>
      </div>
      <div class="card">
        <h3>观穴 GuanXue <span class="muted" style="font-weight:400;font-size:11px">取穴法 / 症状关键词</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">MIT License · aicuc &amp; GuanXue Contributors</div>
        <p class="course">3D 点穴详情里的“怎么找这个穴”、姿势/定位/人纪取穴法/注意事项、传统主治关键词、特定穴标签等文字。150 个常用穴有详细取穴法，其余显示区域定位。只用了文字字段，没有使用观穴的人体模型/坐标。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://github.com/aicuc/3d-acupoint-atlas">github.com/aicuc/3d-acupoint-atlas</a> · <a ${ext} href="https://xuewei.hicuc.com/">在线预览</a> · 许可全文见 <a href="#/legal">版权与免责</a></div>
      </div>
      <div class="sec"><h2>值得关注（未接入）</h2><span>按相关性与许可</span></div>
      <div class="card">
        <h3>伤寒论 · 桂林古本 <span class="muted" style="font-weight:400;font-size:11px">ShangHangLun</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">MIT License · 1087 条原文 + 338 首方剂</div>
        <p class="course">结构化的《伤寒杂病论》桂林古本与方剂 JSON，适合做经典原文/方剂检索。版本与通行宋本有差异，若接入必须醒目标注“桂林古本”，仅作学习、不做剂量处方建议。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://github.com/LeeeChenn/ShangHangLun">github.com/LeeeChenn/ShangHangLun</a></div>
      </div>
      <div class="card">
        <h3>Kanripo 漢籍リポジトリ <span class="muted" style="font-weight:400;font-size:11px">经典原文底仓</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">CC BY-SA 4.0（官网统一声明）</div>
        <p class="course">《黃帝內經素問》《靈樞經》《鍼灸甲乙經》《針灸問對》《傷寒論注釋》《脈經》等医家类校勘文本，按卷分 txt。适合以后做“经典原文”阅读/检索；需清洗校勘标记、署名并按 CC BY-SA 4.0 共享衍生文本。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://www.kanripo.org/">kanripo.org</a> · <a ${ext} href="https://github.com/kanripo/KR3e0002">KR3e0002 靈樞經</a> · <a ${ext} href="https://github.com/kanripo/KR3e0005">KR3e0005 鍼灸甲乙經</a></div>
      </div>
      <div class="card">
        <h3>tcm-3d <span class="muted" style="font-weight:400;font-size:11px">3D 解剖/针刺教学</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">代码 MIT · BodyParts3D 模型 CC BY 4.0 · 很重</div>
        <p class="course">362 穴、15 个解剖系统、6 种工具和疼痛教学示例。与本站 Acu361 的 3D 功能重叠，体量大（2000+ 网格），不适合塞进单文件离线 PWA；可作为以后“解剖层/针刺演示”的独立模块参考。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://github.com/JICio/tcm-3d">github.com/JICio/tcm-3d</a></div>
      </div>
      <div class="card">
        <h3>meridian-atlas <span class="muted" style="font-weight:400;font-size:11px">歌诀 / 子午流注 / 配穴</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">AGPL-3.0-only · 仅功能参考，未复制</div>
        <p class="course">歌诀、逐字注音、十二时辰、五输原络、配穴研习做得很好。但 AGPL 要求衍生代码/原创整理内容同样开源，与本站现状不匹配；只当功能参考，不复制代码或原创文字。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://github.com/galaxy-hzy/meridian-atlas">github.com/galaxy-hzy/meridian-atlas</a></div>
      </div>
      <div class="card">
        <h3>acu-cards <span class="muted" style="font-weight:400;font-size:11px">卡片自测（无许可）</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">无 LICENSE · 未复制</div>
        <p class="course">1061 张记忆卡、董氏 488 张，三态 SRS 与四选一题型很棒。但没有 LICENSE，定位来源涉及第三方网站/原书/图集，需先获得作者书面许可并确认再许可权；目前只参考交互思路。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://github.com/bengdex/acu-cards">github.com/bengdex/acu-cards</a></div>
      </div>
      <div class="card">
        <h3>my-TCM-textbook-website <span class="muted" style="font-weight:400;font-size:11px">教材型站点（仅代码 MIT）</span></h3>
        <div class="muted" style="font-size:11px;margin-bottom:4px">代码 MIT · 教材原文版权归中国中医药出版社</div>
        <p class="course">Obsidian 风格的中医教材网站，工程与 UI 值得参考；其教材内容明确不在 MIT 范围内，不能复制。提醒我们：代码许可 ≠ 内容许可。</p>
        <div class="muted" style="font-size:11px"><a ${ext} href="https://github.com/ChiryuhLii/my-TCM-textbook-website">github.com/ChiryuhLii/my-TCM-textbook-website</a></div>
      </div>
      <div class="sec"><h2>董氏奇穴定位图：调研结论</h2><span>暂不接图</span></div>
      <div class="note"><b>没有找到“许可清楚 + 真人实拍 + 董氏定位”的开源图。</b>唯一成套的董氏定位图在 <a ${ext} href="https://github.com/adishalev28/acupoints-app">adishalev28/acupoints-app</a>，但它是黑白线描图（不是真人照片），而且没有 LICENSE、来源链不清；真人手部数据集 <a ${ext} href="https://github.com/fly199123/hand_acupuncture_points_dataset">fly199123/hand_acupuncture_points_dataset</a> 只有 5 个标准经穴、不是董氏，也没有 LICENSE。因此本站<b>不接入任何图片来源</b>，董氏奇穴继续用现有的 70 条文字与示意锚点。若以后你愿意自己拍/委托拍，或拿到作者授权，再补真人图最稳。</div>
      <div class="notice">完整调研笔记（含每个仓库的许可、核验记录与风险）已随交付包放在 <span class="kbd">docs/github_open_source_research.md</span>；本次调研不是法律意见。</div>
    </div>`;
  }

  function viewAbout() {
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>关于</b></div>
      <div class="rhero"><div><h1>内针寻经</h1><div class="aliases">v1.4 · 写实 3D 人体 · 自由移动/缩放 · 董氏奇穴</div></div></div>
      <div class="card">
        <h3>为什么做这个</h3>
        <p class="course">学黄帝内针，知道 63210，却常常卡在第一步：这个部位到底有哪几条经？市面上的经络 App 多按“一条经从起点到止点”展示，而临床是先有部位、再找经络。这个工具反过来：<b>先点部位，列出经过它的经络与穴位</b>，再按 63210 走一遍。</p>
      </div>
      <div class="card">
        <h3>怎么用</h3>
        <p class="course">① 首页拖动 3D 人体、点穴位识经，或搜索症状（膝盖、落枕、会阴、耳鸣……）；也可切到“董氏奇穴”图层看另一套体系。3D 里点左上角「⛶ 全屏」可铺满屏幕；左上角「旋转 / 移动」切到「移动」后，可单指拖动把腿或头移到画面中间再放大；放大后点「全身」复位；背面穴位请旋转到背面看。<br>② 部位页看“经过此处的经络”，点经络看循行与三焦定位点。<br>③ 点“用 63210 分析”，按 6→3→2→1→0 走一遍。</p>
      </div>
      <div class="card">
        <h3>收录范围</h3>
        <p class="course">十二正经 ＋ 任督二脉，361 个经穴索引；身体部位 113 个，含五官（眼睑、内外眦、鼻根鼻翼、口唇、舌、齿、耳、咽喉）与会阴、生殖器、肛门等细分区。<br>3D 人体：<b>Acu361 写实解剖人体</b>（Z-Anatomy / BodyParts3D，CC BY-SA 4.0）+ 十四经体表循行 + 361 穴专家共识定位 + 独立“董氏奇穴”图层（${(DONGSHI.points || []).length} 个常用穴/组，示意定位）。<br>病症库：${DISEASES.length} 种（《践行录》《讲义》病案，通用施术区＋原案示例）；同气配穴表：12 个部位 × 六经的手穴/足穴；经验穴索引：从病案里汇总的常用穴。</p>
      </div>
      <div class="card">
        <h3>依据</h3>
        <p class="course">《灵枢·经脉》循行；GB/T 12346《经穴名称与定位》；B 站「针灸行者李老师」63210 课程；《黄帝内针》理法。三焦定位点采用老师“经络位置系列”的口径。<br><b>3D 人体与经穴</b>：Acu361（Zhang, Reese, He, Zhu；Purdue University；DOI 10.5281/zenodo.24448101；data 为 CC BY-SA 4.0）——人体网格来自 Z-Anatomy / BodyParts3D，361 穴与 14 条体表经线为其专家共识数据；本站仅做单位换算、重排与离线嵌入。<br><b>取穴法/症状关键词</b>：观穴 GuanXue（<a href="https://github.com/aicuc/3d-acupoint-atlas" target="_blank" rel="noopener" style="color:var(--accent);text-decoration:underline">aicuc/3d-acupoint-atlas</a>，MIT）——150 穴的详细取穴法与 64 穴的传统主治关键词。<br><b>董氏奇穴</b>为另一体系：主要据杨维杰《董氏奇穴针灸学》等公开资料整理，与黄帝内针分列，取穴、针法、理论均不同，请勿混用；定位为近似描述，以原书为准。</p>
      </div>
      <div class="note"><b>免责声明：</b>本工具仅用于学习与辨证思路梳理，不构成诊断或治疗建议。针刺、艾灸、刮痧等操作请由执业医师进行；身体不适请及时就医。</div>
      <div class="card">
        <h3>分享与安装</h3>
        <p class="course">把 <span class="kbd">index.html</span> 发给朋友，手机浏览器打开即可用；部署到任意静态网站后，可“添加到主屏幕”当作 App 使用。后续可用 Capacitor 打包上架。</p>
      </div>
      <div class="card">
        <h3>联系作者</h3>
        <p class="course">发现数据错误、想加病种/功能，或者用得不顺手，欢迎发邮件：<a href="${MAIL_TO}" style="color:var(--accent);text-decoration:underline">${AUTHOR_EMAIL}</a></p>
      </div>
      <div class="card"><h3>开源资源</h3><p class="course">本站 3D 人体/经穴来自 Acu361，取穴法文字来自观穴 GuanXue；另有调研过的中医开源项目与董氏图片调研结论，见 <a href="#/resources" style="color:var(--accent);text-decoration:underline">开源资源与致谢 →</a></p></div>
      <div class="notice">愿小病顿除不成中病，中病不成大病。</div>
    </div>`;
  }

  function viewQuiz() {
    if (quiz.mode === 'disease' && !quiz.disease) pickQuiz();
    if (quiz.mode === 'region' && !quiz.region) pickQuiz();
    if (quiz.mode === 'dongshi' && !quiz.dong) pickQuiz();
    const isDis = quiz.mode === 'disease';
    const isDong = quiz.mode === 'dongshi';
    const right = quizRight();
    let card = '', chips = '', answer = '', link = '#/', okAll = false, prompt = '', sub = '';
    if (isDong) {
      const d = quiz.dong;
      const groups = (DONGSHI.groups || []).filter(g => (DONGSHI.points || []).some(p => p.group === g.id));
      card = `<div class="card" style="text-align:center;padding:22px 14px">
        <div class="muted">董氏奇穴 · 这个穴属于哪个部位？</div>
        <div style="font-size:27px;font-family:'Songti SC','Noto Serif SC',serif;letter-spacing:2px;margin:4px 0 6px">${esc(d ? d.name : '')}</div>
        <div class="aliases">${d && d.alias && d.alias.length ? esc(d.alias[0]) : '独立于十四经'}</div>
      </div>`;
      chips = groups.map(g => {
        const on = quiz.dsel === g.id;
        const good = quiz.answered && d && g.id === d.group;
        const bad = quiz.answered && on && d && g.id !== d.group;
        const style = good ? 'background:#E7F3E4;border-color:#9BC79A' : bad ? 'background:#FBE3DF;border-color:#E0A49B' : on ? 'background:#2b3a42;border-color:#2b3a42;color:#f3d69a' : '';
        return `<button class="chip sm quizchip2" data-g="${esc(g.id)}" style="${style}">${esc(g.name)}</button>`;
      }).join('');
      okAll = quiz.answered && d && quiz.dsel === d.group;
      const g = d ? groups.find(x => x.id === d.group) : null;
      answer = g ? g.name + '（' + (g.area || '') + '）' : '';
      link = d ? `#/dongshi/${d.id}` : '#/dongshi';
      prompt = '这个董氏奇穴属于哪个部位？';
      sub = '选出它所在的「XX 部位」（单选）';
    } else {
      chips = MERIDIANS.filter(m => m.type === 'zheng' || m.id === 'CV' || m.id === 'GV').map(m => {
        const on = quiz.sel.has(m.id);
        const good = quiz.answered && right.has(m.id);
        const bad = quiz.answered && on && !right.has(m.id);
        const style = good ? 'background:#E7F3E4;border-color:#9BC79A' : bad ? 'background:#FBE3DF;border-color:#E0A49B' : on ? 'background:' + m.color + ';border-color:' + m.color + ';color:#fff' : '';
        return `<button class="chip sm quizchip" data-m="${m.id}" style="${style}">${esc(m.short)}</button>`;
      }).join('');
      okAll = quiz.answered && [...right].every(id => quiz.sel.has(id)) && quiz.sel.size === right.size;
      card = isDis && quiz.disease ? `<div class="card" style="text-align:center;padding:22px 14px">
          <div class="muted">病名</div>
          <div style="font-size:27px;font-family:'Songti SC','Noto Serif SC',serif;letter-spacing:2px;margin:4px 0 6px">${esc(quiz.disease.name)}</div>
          <div class="aliases">${esc((quiz.disease.symptom || '').replace(/^(?:男|女|未注明)[，,、]\s*\d+\s*岁[。.]?\s*/, ''))}</div>
        </div>` : `<div class="card" style="text-align:center;padding:22px 14px">
          <div class="muted">部位</div>
          <div style="font-size:30px;font-family:'Songti SC','Noto Serif SC',serif;letter-spacing:3px;margin:4px 0 6px">${esc(quiz.region ? quiz.region.name : '')}</div>
          ${quiz.region ? sjBadge(quiz.region.sj) : ''}
        </div>`;
      answer = isDis
        ? [...right].map(id => esc(md(id) ? md(id).name : id)).join('、')
        : [...right].map(id => esc(md(id) ? md(id).short : id)).join('、');
      link = isDis && quiz.disease ? `#/d/${quiz.disease.id}` : (quiz.region ? `#/r/${quiz.region.id}` : '#/');
      prompt = isDis ? '这个病，主要取哪几条经？' : '这个部位，有哪几条经？';
      sub = '选出' + (isDis ? '主要治疗的' : '经过它的') + '经络（可多选）';
    }
    return `<div class="view">
      <div class="crumb"><a href="#/">首页</a><span>›</span><b>自测</b></div>
      <div class="rhero"><div style="flex:1"><h1>${prompt}</h1>
        <div class="aliases">已答 ${quiz.score.all} 题 · 对 ${quiz.score.ok} 题</div></div></div>
      <div class="seg" id="quizMode" style="margin-bottom:12px">
        <button data-mode="region" class="${quiz.mode === 'region' ? 'on' : ''}">按部位</button>
        <button data-mode="disease" class="${isDis ? 'on' : ''}">按病名</button>
        <button data-mode="dongshi" class="${isDong ? 'on' : ''}">董氏奇穴</button>
      </div>
      ${card}
      <div class="muted" style="margin:2px 2px 8px">${sub}</div>
      <div class="chips">${chips}</div>
      ${quiz.answered ? `<div class="card" style="margin-top:14px;border-color:${okAll ? '#B7D8B4' : '#E5B9B0'};background:${okAll ? '#F1F8EF' : '#FDF3F0'}">
        <h3 style="color:${okAll ? '#3E7B3A' : '#9C2B22'}">${okAll ? '全对' : '再想想'}</h3>
        <div class="course">正确答案：${answer || '无'}</div>
        <a class="chip sm" href="${link}" style="margin-top:8px;display:inline-block">看${isDong ? '这个穴' : isDis ? '这个病' : '这个部位'} →</a>
      </div>` : ''}
      <div style="display:flex;gap:10px;margin-top:16px">
        ${quiz.answered
          ? `<button class="chip" id="quizNext" style="flex:1;text-align:center;background:var(--accent);color:#fff;border-color:var(--accent);font-weight:700;padding:12px">下一题</button>`
          : `<button class="chip" id="quizCheck" style="flex:1;text-align:center;background:var(--accent);color:#fff;border-color:var(--accent);font-weight:700;padding:12px">对答案</button>`}
      </div>
      <div class="notice">题库来自本 App 的部位—经络、病症库与董氏奇穴数据；答完可点进去复习。</div>
    </div>`;
  }

  /* ---------- 路由 ---------- */
  const app = $('#app');
  let lastHash = '';

  function parse() {
    const h = (location.hash || '#/').replace(/^#/, '');
    const parts = h.split('/').filter(Boolean);
    return parts;
  }

  function render() {
    const p = parse();
    const route = p[0] || '';
    let html = '';
    if (!route) html = viewHome();
    else if (route === 'r') html = viewRegion(decodeURIComponent(p[1] || ''));
    else if (route === 'm') html = viewMeridian(decodeURIComponent(p[1] || ''));
    else if (route === '63210') html = view63210(p[1] ? decodeURIComponent(p[1]) : '');
    else if (route === 'search') html = viewSearch(decodeURIComponent(p[1] || ''));
    else if (route === 'fav') html = viewFav();
    else if (route === 'd') html = viewDisease(decodeURIComponent(p[1] || ''));
    else if (route === 'diseases') html = viewDiseases(p[1] ? decodeURIComponent(p[1]) : '');
    else if (route === 'tongqi') html = viewTongqi();
    else if (route === 'points') html = viewPoints();
    else if (route === 'feedback') html = viewFeedback();
    else if (route === 'legal') html = viewLegal();
    else if (route === 'about') html = viewAbout();
    else if (route === 'quiz') html = viewQuiz();
    else if (route === '3d') html = view3D();
    else if (route === 'dongshi') html = p[1] ? viewDongshiPoint(decodeURIComponent(p[1])) : viewDongshi();
    else if (route === 'map') html = viewMap2D();
    else if (route === 'resources') html = viewResources();
    else html = viewMissing();

    const deepFoot = ['r', 'd', 'm', '63210', 'diseases', 'points', 'tongqi', 'quiz', 'search', 'dongshi'].includes(route)
      ? `<div class="notice" style="padding-top:8px"><a href="#/feedback" style="color:var(--accent);text-decoration:underline">发现错误或有建议？点这里反馈 →</a></div>`
      : '';
    app.innerHTML = html + deepFoot;

    if (lastHash !== location.hash) window.scrollTo(0, 0);
    lastHash = location.hash;
    bind();
    if (window.NZ3D) {
      const nzEl = document.getElementById('nz3d-home') || document.getElementById('nz3d-page');
      if (nzEl) window.NZ3D.mount(nzEl); else window.NZ3D.unmount();
    }
  }

  function bind() {
    // 地图切换
    const seg = $('#mapSeg');
    if (seg) {
      seg.addEventListener('click', e => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        mapView = b.dataset.v;
        store.set('mapView', mapView);
        $('#mapStage').innerHTML = bodyMap(mapView);
        seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === mapView));
        bindZones();
      });
    }
    bindZones();

    // 反馈
    const fbk = $('#fbBtn');
    if (fbk) fbk.onclick = () => { location.hash = '#/feedback'; };
    const cm = $('#copyMail');
    if (cm) cm.onclick = () => {
      const done = () => { cm.textContent = '已复制'; setTimeout(() => { cm.textContent = '复制邮箱'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(AUTHOR_EMAIL).then(done).catch(done);
      } else { done(); }
    };

    // 收藏
    const fb = $('#favBtn');
    if (fb) fb.onclick = () => location.hash = '#/fav';
    document.querySelectorAll('[data-fav]').forEach(b => {
      b.onclick = () => { toggleFav(b.dataset.fav); render(); };
    });

    // 搜索
    const q = $('#q');
    if (q) {
      q.addEventListener('keydown', e => {
        if (e.key === 'Enter' && q.value.trim()) location.hash = '#/search/' + encodeURIComponent(q.value.trim());
      });
      q.addEventListener('input', () => {
        if (q.value.trim().length >= 1) {
          // 实时提示交给搜索页太重，这里只在回车时跳转
        }
      });
      // 首页搜索框：回车跳转
    }

    // 自测
    const qm = $('#quizMode');
    if (qm) qm.addEventListener('click', e => {
      const b = e.target.closest('button[data-mode]');
      if (!b) return;
      quiz.mode = b.dataset.mode;
      quiz.region = null;
      quiz.disease = null;
      quiz.dong = null;
      quiz.dsel = null;
      pickQuiz();
      render();
    });
    const qz = document.querySelectorAll('.quizchip');
    qz.forEach(b => {
      b.onclick = () => {
        if (quiz.answered) return;
        const id = b.dataset.m;
        if (quiz.sel.has(id)) quiz.sel.delete(id); else quiz.sel.add(id);
        render();
      };
    });
    const qz2 = document.querySelectorAll('.quizchip2');
    qz2.forEach(b => {
      b.onclick = () => {
        if (quiz.answered) return;
        quiz.dsel = b.dataset.g;
        render();
      };
    });
    const qc = $('#quizCheck');
    if (qc) qc.onclick = checkQuiz;
    const qn = $('#quizNext');
    if (qn) qn.onclick = () => { pickQuiz(); render(); };

    const q2 = $('#q2');
    if (q2) {
      q2.addEventListener('keydown', e => {
        if (e.key === 'Enter' && q2.value.trim()) location.hash = '#/search/' + encodeURIComponent(q2.value.trim());
      });
    }

    const yyRow = $('#yyRow');
    if (yyRow) {
      yyRow.addEventListener('click', e => {
        const b = e.target.closest('button[data-yy]');
        if (!b) return;
        focusYY = b.dataset.yy || null;
        render();
      });
    }

    // 63210 左右选择

    const sideRow = $('#sideRow');
    if (sideRow) {
      sideRow.addEventListener('click', e => {
        const b = e.target.closest('button[data-side]');
        if (!b) return;
        sideRow.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      });
    }
  }

  function bindZones() {
    document.querySelectorAll('.zone').forEach(z => {
      const go = () => { if (z.dataset.r) location.hash = '#/r/' + z.dataset.r; };
      z.addEventListener('click', go);
      z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  window.addEventListener('hashchange', render);
  window.addEventListener('DOMContentLoaded', () => {
    if (!location.hash) location.hash = '#/';
    render();
  });
  if (document.readyState !== 'loading') {
    if (!location.hash) location.hash = '#/';
    render();
  }
})();
