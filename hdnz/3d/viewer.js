import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

/* ============================================================
   内针寻经 · 3D 人体经络 / 董氏奇穴 查看器
   - 写实解剖人体：Acu361 / Z-Anatomy / BodyParts3D（CC BY-SA 4.0）
   - 361 穴：Acu361 专家共识（WHO 标准）；14 条体表经线
   - 董氏奇穴独立图层（示意锚点，运行时吸附到体表）
   ============================================================ */

const MI = window.MERIDIANS || [];
const MMAP = Object.fromEntries(MI.map(m => [m.id, m]));
const MAIN_IDS = ['LU', 'LI', 'ST', 'SP', 'HT', 'SI', 'BL', 'KI', 'PC', 'TE', 'GB', 'LR', 'CV', 'GV'];
const MAIN = MI.filter(m => MAIN_IDS.includes(m.id));

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let active = null;

export function mount(root) {
  if (active) { try { active.dispose(); } catch (e) {} active = null; }
  if (!root) return;
  try { active = createViewer(root); window.NZ3D.active = active; }
  catch (e) {
    console.error('[nz3d]', e);
    root.innerHTML = `<div class="m3d-fallback"><b>3D 模型未能启动</b><br>你的浏览器可能未启用 WebGL。可以先使用下方的“按部位”列表和搜索；或在系统浏览器里打开本页。<br><span class="muted">${esc(e && e.message || e)}</span></div>`;
  }
}
export function unmount() { if (active) { try { active.dispose(); } catch (e) {} active = null; if (window.NZ3D) window.NZ3D.active = null; } }

window.NZ3D = { mount, unmount };

function createViewer(root) {
  root.classList.add('m3d-root');
  root.innerHTML = `
    <div class="m3d-top">
      <div class="m3d-tabs" role="tablist" aria-label="3D 图层">
        <button class="m3d-tab on" data-mode="meridian" role="tab" aria-selected="true">经络 · 十四经</button>
        <button class="m3d-tab" data-mode="dongshi" role="tab" aria-selected="false">董氏奇穴</button>
      </div>
      <span class="m3d-count" id="m3d-count"></span>
    </div>
    <div class="m3d-stage">
      <canvas class="m3d-canvas" role="img" aria-label="可拖动旋转的三维人体经络模型"></canvas>
      <button class="m3d-fsbtn" id="m3d-fsbtn" type="button" aria-label="切换全屏">⛶ 全屏</button>
      <div class="m3d-modebtns" role="group" aria-label="拖动模式">
        <button type="button" data-nav="rotate" class="on" title="单指拖动旋转模型">旋转</button>
        <button type="button" data-nav="pan" title="单指拖动移动模型">移动</button>
      </div>
      <div class="m3d-viewbtns" aria-label="视角">
        <button data-view="front" class="on">正面</button>
        <button data-view="back">背面</button>
        <button data-view="side">侧面</button>
        <button data-view="fit" title="恢复能看全身的缩放">全身</button>
      </div>
      <div class="m3d-loading" id="m3d-loading"><span class="m3d-spinner"></span>正在加载写实人体…</div>
      <div class="m3d-legend" id="m3d-legend"></div>
      <div class="m3d-corner">拖动旋转 · 双指缩放 · 点亮点看穴</div>
    </div>
    <div class="m3d-filters" id="m3d-filters"></div>
    <div class="m3d-info" id="m3d-info"></div>
    <div class="m3d-note">3D 人体与经穴定位：<a href="#/legal">Acu361 · CC BY-SA 4.0</a>（Z-Anatomy / BodyParts3D，WHO 标准 361 穴专家共识）；取穴法/主治关键词：<a href="#/legal">观穴 GuanXue · MIT</a>。仅供学习参考，不构成医疗建议；董氏奇穴点位为示意。</div>
  `;

  const canvas = root.querySelector('.m3d-canvas');
  const stage = root.querySelector('.m3d-stage');
  const infoEl = root.querySelector('#m3d-info');
  const filterEl = root.querySelector('#m3d-filters');
  const countEl = root.querySelector('#m3d-count');
  const legendEl = root.querySelector('#m3d-legend');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 2000);
  camera.position.set(16, 104, 345);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 88, 0);
  controls.enablePan = true;
  controls.screenSpacePanning = true;
  controls.panSpeed = 0.9;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.62;
  controls.zoomSpeed = 0.72;
  controls.minDistance = 38;
  controls.maxDistance = 520;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = Math.PI - 0.28;
  controls.update();

  /* ---------- 灯光（浅色纸面展台） ---------- */
  scene.add(new THREE.HemisphereLight(0xfffbf2, 0x9a8876, 1.75));
  const key = new THREE.DirectionalLight(0xfff4e4, 2.2);
  key.position.set(70, 170, 160);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfe4ff, 0.9);
  rim.position.set(-120, 120, -90);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffe9d0, 0.55);
  fill.position.set(-30, 30, 130);
  scene.add(fill);

  /* ---------- Acu361 写实人体：皮肤 + 展示用短裤 ---------- */
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6d8c6, roughness: 0.8, metalness: 0,
    sheen: 0.35, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xfff4e6), side: THREE.DoubleSide
  });
  const garmentMat = new THREE.MeshPhysicalMaterial({
    color: 0xa9a39b, roughness: 0.92, metalness: 0,
    sheen: 0.3, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide,
    depthWrite: false
  });
  const body = new THREE.Group();
  body.name = 'body';
  scene.add(body);
  let skinMesh = null, garmentMesh = null, bodyOccluders = [], bodyDisposed = false;
  const gltfLoader = new GLTFLoader();

  async function decodeGz(b64) {
    if (typeof DecompressionStream === 'undefined') throw new Error('浏览器不支持 DecompressionStream');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).arrayBuffer();
  }

  // drop the skin triangles under the garment that belong to the external genitalia (same box as Acu361)
  function hideCovered(mesh) {
    const g = mesh.geometry;
    const P = g.getAttribute('position');
    const idx = g.getIndex();
    if (!P || !idx) return;
    mesh.updateMatrixWorld(true);
    const M = mesh.matrixWorld;
    const v = new THREE.Vector3();
    const inside = new Uint8Array(P.count);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      inside[i] = (v.x > -35 && v.x < 35 && v.y > 720 && v.y < 840 && v.z > -3 && v.z < 115) ? 1 : 0;
    }
    const keep = [];
    for (let t = 0; t < idx.count; t += 3) {
      const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2);
      if (!inside[a] && !inside[b] && !inside[c]) keep.push(a, b, c);
    }
    g.setIndex(keep);
  }

  // snap Dongshi schematic anchors to the nearest skin vertex (mm geometry -> cm scene)
  function snapDongshi() {
    if (!skinMesh || !skinMesh.geometry) return;
    const P = skinMesh.geometry.getAttribute('position');
    const N = skinMesh.geometry.getAttribute('normal');
    if (!P) return;
    const arr = P.array, narr = N ? N.array : null;
    for (const r of dongRecords) {
      const tx = r.pos.x * 10, ty = r.pos.y * 10, tz = r.pos.z * 10;
      let best = 1e30, bi = -1;
      for (let i = 0; i < arr.length; i += 3) {
        const dx = arr[i] - tx, dy = arr[i + 1] - ty, dz = arr[i + 2] - tz;
        const d = dx * dx + dy * dy + dz * dz;
        if (d < best) { best = d; bi = i; }
      }
      if (bi < 0) continue;
      const nx = narr ? narr[bi] : 0, ny = narr ? narr[bi + 1] : 0, nz = narr ? narr[bi + 2] : 0;
      r.pos.set(arr[bi] / 10 + nx * 0.09, arr[bi + 1] / 10 + ny * 0.09, arr[bi + 2] / 10 + nz * 0.09);
    }
    if (state.selected && state.selected.kind === 'd') {
      const rr = dongRecords.find(x => x.key === state.selected.key);
      if (rr) { state.selected = { ...state.selected, pos: rr.pos.clone() }; }
    }
  }

  (async () => {
    try {
      if (!window.ACU361_SKIN_GZ) throw new Error('缺少 Acu361 人体数据');
      const [sbuf, gbuf] = await Promise.all([
        decodeGz(window.ACU361_SKIN_GZ), decodeGz(window.ACU361_GARMENT_GZ)
      ]);
      if (bodyDisposed) return;
      const [sg, gg] = await Promise.all([gltfLoader.parseAsync(sbuf, ''), gltfLoader.parseAsync(gbuf, '')]);
      if (bodyDisposed) return;
      sg.scene.updateMatrixWorld(true);
      sg.scene.traverse(o => { if (o.isMesh) { o.material = skinMat; o.renderOrder = 1; o.frustumCulled = false; skinMesh = o; } });
      if (skinMesh) hideCovered(skinMesh);
      gg.scene.traverse(o => { if (o.isMesh) { o.material = garmentMat; o.renderOrder = 1.5; o.frustumCulled = false; garmentMesh = o; } });
      body.add(sg.scene);
      body.add(gg.scene);
      body.scale.setScalar(0.1);
      body.updateMatrixWorld(true);
      bodyOccluders = skinMesh ? [skinMesh] : [];
      snapDongshi();
      setInstances();
      const ld = root.querySelector('#m3d-loading');
      if (ld) ld.classList.add('hide');
    } catch (e) {
      console.error('[nz3d body]', e);
      const ld = root.querySelector('#m3d-loading');
      if (ld) {
        ld.classList.add('fail');
        ld.innerHTML = '写实人体模型加载失败，可刷新重试，或 <a href="#/map">使用 2D 分区图</a>。';
      }
    }
  })();

  // soft ground shadow
  (function addShadow() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 8, 128, 128, 124);
    grd.addColorStop(0, 'rgba(70,52,32,.36)');
    grd.addColorStop(.45, 'rgba(70,52,32,.16)');
    grd.addColorStop(1, 'rgba(70,52,32,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(115, 70), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(0, 0.02, 3);
    m.renderOrder = 0;
    scene.add(m);
  })();

  /* ---------- 经络穴位点（Acu361 坐标，cm） ---------- */
  const AP = window.ACU361_POINTS || {};
  const AL = window.ACU361_LINES || {};
  const pointRecords = [];
  for (const m of MAIN) {
    const arr = AP[m.id] || [];
    const bilateral = m.id !== 'CV' && m.id !== 'GV';
    (m.points || []).forEach((name, idx) => {
      const c = arr[idx];
      if (!c) return;
      pointRecords.push({ kind: 'm', mid: m.id, name, pos: new THREE.Vector3(c[0], c[1], c[2]), side: bilateral ? 1 : 0, i: idx, key: m.id + ':' + name + ':0' });
      if (bilateral) pointRecords.push({ kind: 'm', mid: m.id, name, pos: new THREE.Vector3(-c[0], c[1], c[2]), side: -1, i: idx, key: m.id + ':' + name + ':-1' });
    });
  }

  /* ---------- 14 条体表经线（Acu361 LineSegments2） ---------- */
  const meridianRoot = new THREE.Group();
  scene.add(meridianRoot);
  const meridianGroups = {};
  const meridianMats = {};
  const lineDpr = renderer.getPixelRatio();
  const lineBase = 0.92 * lineDpr;

  for (const m of MAIN) {
    const L = AL[m.id];
    if (!L || !L.segs || !L.segs.length) continue;
    const flat = [];
    for (const seg of L.segs) {
      for (const side of (L.mirror ? [1, -1] : [1])) {
        for (let k = 0; k + 1 < seg.length; k++) {
          const a = seg[k], b = seg[k + 1];
          flat.push(a[0] * side, a[1], a[2], b[0] * side, b[1], b[2]);
        }
      }
    }
    const geo = new LineSegmentsGeometry();
    geo.setPositions(flat);
    const mat = new LineMaterial({ color: new THREE.Color(m.color), linewidth: lineBase, worldUnits: false });
    mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -6;
    const line = new LineSegments2(geo, mat);
    line.renderOrder = 2; line.frustumCulled = false;
    meridianRoot.add(line);
    meridianGroups[m.id] = line;
    meridianMats[m.id] = mat;
  }

  /* ---------- 经络穴位点 InstancedMesh ---------- */
  const sphereGeo = new THREE.SphereGeometry(0.54, 12, 9);
  const pointMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const pointsMesh = new THREE.InstancedMesh(sphereGeo, pointMat, Math.max(1, pointRecords.length));
  pointsMesh.frustumCulled = false;
  pointsMesh.renderOrder = 4;
  meridianRoot.add(pointsMesh);

  const dummy = new THREE.Object3D();
  const baseCol = [];
  pointRecords.forEach((r, i) => {
    const m = MMAP[r.mid];
    const c = new THREE.Color(m.color).lerp(new THREE.Color(0xffffff), 0.58);
    baseCol[i] = c;
    pointsMesh.setColorAt(i, c);
  });
  if (pointsMesh.instanceColor) pointsMesh.instanceColor.needsUpdate = true;

  /* ---------- 董氏奇穴 ---------- */
  const DS = window.DONGSHI || { points: [], groups: [] };
  const DSP = window.DONGSHI3D || {};
  const dongshiRoot = new THREE.Group();
  scene.add(dongshiRoot);
  const dongRecords = [];
  const dongPointMeta = {};
  const dongGroupList = [];
  const dongGroupsSeen = new Set();
  const DSIDES = window.DONGSHI3D_SIDES || {};
  (DS.points || []).forEach((p, idx) => {
    const gid = String(p.group || p.groupId || '');
    if (!dongGroupsSeen.has(gid)) { dongGroupsSeen.add(gid); dongGroupList.push({ id: gid, name: groupName(gid) }); }
    const base = DSP[p.id];
    if (!Array.isArray(base)) return;
    const sides = DSIDES[p.id] !== undefined ? DSIDES[p.id] : (p.side === '正中' ? 1 : 2);
    const left = new THREE.Vector3(base[0], base[1], base[2]);
    if (sides === 1 || sides === 'center') {
      dongRecords.push({ kind: 'd', point: p, pos: left, side: 0, key: p.id + ':0' });
    } else if (sides === 'left' || sides === 'right') {
      const pos = new THREE.Vector3(sides === 'left' ? left.x : -left.x, left.y, left.z);
      dongRecords.push({ kind: 'd', point: p, pos, side: sides === 'left' ? 1 : -1, key: p.id + ':0' });
    } else {
      dongRecords.push({ kind: 'd', point: p, pos: left, side: 1, key: p.id + ':L' });
      dongRecords.push({ kind: 'd', point: p, pos: new THREE.Vector3(-left.x, left.y, left.z), side: -1, key: p.id + ':R' });
    }
  });

  const dongGeo = new THREE.OctahedronGeometry(0.84, 0);
  const dongMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const dongMesh = new THREE.InstancedMesh(dongGeo, dongMat, Math.max(1, dongRecords.length));
  dongMesh.frustumCulled = false;
  dongMesh.renderOrder = 5;
  dongshiRoot.add(dongMesh);

  const dongGroupColors = ['#ffd36b', '#f7c25a', '#ffe19a', '#eeb44d', '#f8cd72', '#ffd77f', '#e9b855', '#ffcf6e', '#f2bf5f', '#ffe4a3', '#edb84f', '#ffdb88'];
  dongGroupList.forEach((g, i) => g.color = dongGroupColors[i % dongGroupColors.length]);
  function groupName(id) {
    const g = (DS.groups || []).find(x => String(x.id) === String(id));
    return g ? (g.name || g.short || ('第' + id + '部位')) : ('第' + id + '部位');
  }

  dongGroupList.forEach(gg => {
    const gi = dongGroupList.findIndex(x => x.id === gg.id);
    dongRecords.forEach((r, i) => {
      if (String(r.point.group || r.point.groupId || '') !== gg.id) return;
      const c = new THREE.Color(dongGroupColors[gi % dongGroupColors.length]);
      dongMesh.setColorAt(i, c);
      r.color = c;
    });
  });
  if (dongMesh.instanceColor) dongMesh.instanceColor.needsUpdate = true;

  /* ---------- 选中标记：细圆环（不要填满，避免亮成一团） ---------- */
  const hl = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    // dark soft outer edge for contrast on skin
    g.strokeStyle = 'rgba(55,32,8,.35)'; g.lineWidth = 11;
    g.beginPath(); g.arc(64, 64, 45, 0, Math.PI * 2); g.stroke();
    // thin warm ring
    g.strokeStyle = 'rgba(255,128,20,.98)'; g.lineWidth = 5.5;
    g.beginPath(); g.arc(64, 64, 45, 0, Math.PI * 2); g.stroke();
    // small white glint on the ring, not a blob
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.8;
    g.beginPath(); g.arc(64, 64, 45, -Math.PI * 0.82, -Math.PI * 0.58); g.stroke();
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false, toneMapped: false }));
    sp.scale.set(4.4, 4.4, 1); sp.visible = false; sp.renderOrder = 12;
    scene.add(sp);
    return sp;
  })();

  /* ---------- 状态 ---------- */
  const state = { mode: 'meridian', selMeridian: null, selDongGroup: null, selected: null };
  infoEl.addEventListener('click', e => {
    if (e.target.closest('.m3d-info-close')) { state.selected = null; setInstances(); renderInfo(); }
  });

  function setInstances() {
    root.classList.toggle('m3d-has-sel', !!(state.selected && state.selected.pos));
    if (state.selected && state.selected.pos && state.mode === 'meridian' && state.selected.kind === 'm') {
      const vis = !state.selMeridian || state.selMeridian === state.selected.mid;
      hl.visible = vis;
      if (vis) hl.position.copy(state.selected.pos);
    } else if (state.selected && state.selected.pos && state.mode === 'dongshi' && state.selected.kind === 'd') {
      const vis = !state.selDongGroup || String(state.selected.point.group || state.selected.point.groupId || '') === state.selDongGroup;
      hl.visible = vis;
      if (vis) hl.position.copy(state.selected.pos);
    } else {
      hl.visible = false;
    }
    // meridian points
    pointRecords.forEach((r, i) => {
      const visible = state.mode === 'meridian' && (!state.selMeridian || state.selMeridian === r.mid);
      const isSel = state.selected && state.selected.kind === 'm' && state.selected.key === r.key;
      dummy.position.copy(r.pos);
      const s = visible ? (isSel ? 1.65 : 1) : 0.0001;
      dummy.scale.setScalar(s);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pointsMesh.setMatrixAt(i, dummy.matrix);
      pointsMesh.setColorAt(i, isSel ? new THREE.Color(0xffc93c) : baseCol[i]);
    });
    pointsMesh.instanceMatrix.needsUpdate = true;
    if (pointsMesh.instanceColor) pointsMesh.instanceColor.needsUpdate = true;
    pointsMesh.computeBoundingSphere();

    // dongshi points
    dongRecords.forEach((r, i) => {
      const visible = state.mode === 'dongshi' && (!state.selDongGroup || String(r.point.group || r.point.groupId || '') === state.selDongGroup);
      const isSel = state.selected && state.selected.kind === 'd' && state.selected.key === r.key;
      dummy.position.copy(r.pos);
      const s = visible ? (isSel ? 1.9 : 1) : 0.0001;
      dummy.scale.setScalar(s);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      dongMesh.setMatrixAt(i, dummy.matrix);
      dongMesh.setColorAt(i, isSel ? new THREE.Color(0xff5a1f) : (r.color || new THREE.Color(0xffd36b)));
    });
    dongMesh.instanceMatrix.needsUpdate = true;
    if (dongMesh.instanceColor) dongMesh.instanceColor.needsUpdate = true;
    dongMesh.computeBoundingSphere();

    // tube visibility
    for (const id in meridianGroups) meridianGroups[id].visible = state.mode === 'meridian' && (!state.selMeridian || state.selMeridian === id);
    meridianRoot.visible = state.mode === 'meridian';
    dongshiRoot.visible = state.mode === 'dongshi';
    dongMesh.visible = state.mode === 'dongshi';
    // 不再做透视：前面的身体会挡住后面的经络/穴位；需要看背面时请旋转到背面。
    pointMat.depthTest = true;
    pointsMesh.renderOrder = 4;
    dongMat.depthTest = true;
    dongMesh.renderOrder = 6;
    for (const id in meridianMats) {
      meridianMats[id].depthTest = true;
      meridianMats[id].linewidth = lineBase * (state.selMeridian === id ? 1.35 : 1);
    }
  }

  /* ---------- 标签/信息 ---------- */
  function regionFor(mid, name) {
    const regs = (window.REGIONS || []).filter(r => (r.m || []).some(x => x.m === mid && (x.pts || []).includes(name)));
    return regs;
  }

  function renderInfo() {
    if (state.selected && state.selected.kind === 'm') {
      const r = state.selected;
      const m = MMAP[r.mid];
      const regs = regionFor(r.mid, r.name);
      const rr = regs.slice().reverse();
      const regHtml = rr.length ? rr.slice(0, 3).map(x => x.name).join(' · ') : '';
      const linkReg = rr.length ? '#/r/' + rr[0].id : '#/';
      const ai = (window.ACUPOINT_INFO || {})[r.mid + ':' + r.name] || null;
      const loc = ai && ai.locating ? ai.locating : null;
      const locHtml = loc ? `
        <div class="m3d-loc">
          <div class="m3d-loc-head">怎么找这个穴 <span>取穴法文字：观穴 · MIT</span></div>
          ${loc.posture ? `<div class="m3d-loc-row"><b>姿势</b><span>${esc(loc.posture)}</span></div>` : ''}
          ${loc.locate ? `<div class="m3d-loc-row"><b>定位</b><span>${esc(loc.locate)}</span></div>` : ''}
          ${loc.renji ? `<div class="m3d-loc-row m3d-loc-renji"><b>人纪取穴法</b><span>${esc(loc.renji)}</span></div>` : ''}
          ${loc.caution ? `<div class="m3d-loc-warn">注意：${esc(loc.caution)}</div>` : ''}
        </div>` : (ai && ai.location ? `<div class="m3d-loc"><div class="m3d-loc-head">所在区域 <span>取穴法细节暂缺，详见教材</span></div><div class="m3d-loc-row"><span>${esc(ai.location)}</span></div></div>` : '');
      const symHtml = ai && ai.symptoms && ai.symptoms.length ? `<div class="m3d-sym"><b>传统主治关键词</b>${ai.symptoms.slice(0, 14).map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '';
      infoEl.innerHTML = `
        <div class="m3d-sel">
          <button class="m3d-info-close" type="button" aria-label="收起详情">×</button>
          <div class="m3d-sel-top">
            <div><div class="m3d-sel-kicker">${r.side === 1 ? '左侧' : r.side === -1 ? '右侧' : '正中'} · 经穴${ai && ai.specialTag ? ' · ' + esc(ai.specialTag) : ''}</div>
            <div class="m3d-sel-name">${esc(r.name)}</div></div>
            <span class="m3d-sel-dot" style="background:${m.color};box-shadow:0 0 12px ${m.color}88"></span>
          </div>
          <div class="m3d-sel-line"><b>所属经络</b> <span style="color:${m.color};font-weight:700">${esc(m.name)}</span></div>
          ${regHtml ? `<div class="m3d-sel-sub">所在部位：${esc(regHtml)}</div>` : ''}
          <div class="m3d-sel-sub">3D 定位：Acu361 专家共识（WHO 标准 361 穴 · 成年男性模型）</div>
          ${locHtml}
          ${symHtml}
          <div class="m3d-sel-actions">
            <a href="#/m/${m.id}">经络页 →</a>${regs.length ? `<a href="${linkReg}">部位页 →</a>` : ''}
          </div>
        </div>`;
    } else if (state.selected && state.selected.kind === 'd') {
      const r = state.selected;
      const p = r.point;
      const grp = DS.groups ? DS.groups.find(g => String(g.id) === String(p.group || p.groupId)) : null;
      infoEl.innerHTML = `
        <div class="m3d-sel">
          <button class="m3d-info-close" type="button" aria-label="收起详情">×</button>
          <div class="m3d-sel-top">
            <div><div class="m3d-sel-kicker">董氏奇穴 · ${esc((grp && grp.name) || groupName(String(p.group || p.groupId || '')))}${p.area ? ' · ' + esc(p.area) : ''}</div>
            <div class="m3d-sel-name">${esc(p.name)}</div></div>
            <span class="m3d-sel-dot" style="background:#f4c95d;box-shadow:0 0 12px #f4c95d88"></span>
          </div>
          ${p.location ? `<div class="m3d-sel-line"><b>定位</b> ${esc(p.location)}</div>` : ''}
          ${p.indications && p.indications.length ? `<div class="m3d-tags">${p.indications.slice(0, 12).map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
          ${p.technique ? `<div class="m3d-sel-sub">取穴/针法：${esc(p.technique)}</div>` : ''}
          ${p.note ? `<div class="m3d-sel-sub">${esc(p.note)}</div>` : ''}
          <div class="m3d-sel-actions">${p.source ? `<span class="muted">源：${esc(p.source)}</span>` : ''}<a href="#/dongshi">全部董氏奇穴 →</a></div>
        </div>`;
    } else if (state.mode === 'meridian') {
      const m = state.selMeridian ? MMAP[state.selMeridian] : null;
      infoEl.innerHTML = m ? `<div class="m3d-hintbox"><b>${esc(m.name)}</b> <span class="muted">共 ${m.points.length} 穴 · 单独显示</span><div class="m3d-sel-sub">点图上的亮点查看穴位；背侧的穴要转到背面看；点“全部”恢复所有经络。</div></div>`
        : `<div class="m3d-hintbox"><b>点一个穴位</b>，看它属于哪条经络。<span class="muted">拖动旋转、双指缩放；左上角的「旋转 / 移动」可切换单指拖动：切到「移动」后，把腿或头拖到画面中间再放大。点「全身」一键复位；点左上角「全屏」铺满屏幕。背面穴位请转到背面看。</span></div>`;
    } else {
      const g = state.selDongGroup ? dongGroupList.find(x => x.id === state.selDongGroup) : null;
      infoEl.innerHTML = `<div class="m3d-hintbox"><b>${g ? esc(g.name) : '董氏奇穴'}</b> <span class="muted">共 ${(DS.points || []).length} 穴 · 独立体系</span><div class="m3d-sel-sub">点金色穴点，看定位、主治与出处。董氏奇穴与十四经不是一套取穴法，请勿混用；点左上角「全屏」可铺满屏幕。</div></div>`;
    }
  }

  function renderFilters() {
    if (state.mode === 'meridian') {
      filterEl.innerHTML = `<button class="m3d-fbtn ${!state.selMeridian ? 'on' : ''}" data-mid="">全部</button>` +
        MAIN.map(m => `<button class="m3d-fbtn ${state.selMeridian === m.id ? 'on' : ''}" data-mid="${m.id}"><i style="background:${m.color}"></i>${esc(m.short)}</button>`).join('');
    } else {
      const groups = dongGroupList;
      filterEl.innerHTML = `<button class="m3d-fbtn ${!state.selDongGroup ? 'on' : ''}" data-gid="">全部</button>` +
        groups.map(g => `<button class="m3d-fbtn ${state.selDongGroup === g.id ? 'on' : ''}" data-gid="${esc(g.id)}"><i style="background:${g.color}"></i>${esc(g.name)}</button>`).join('');
    }
    filterEl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      if (state.mode === 'meridian') { state.selMeridian = b.dataset.mid || null; }
      else { state.selDongGroup = b.dataset.gid || null; }
      state.selected = null;
      renderFilters(); setInstances(); renderInfo(); updateLegend();
    }));
  }

  function updateLegend() {
    if (state.mode === 'meridian') {
      const m = state.selMeridian ? MMAP[state.selMeridian] : null;
      countEl.textContent = m ? m.points.length + ' 穴' : '14 经 · ' + MAIN.reduce((n, x) => n + x.points.length, 0) + ' 穴';
      legendEl.innerHTML = m ? `<span style="color:${m.color}">●</span> ${esc(m.name)}` : '十四经循行 · 361 穴';
      legendEl.style.color = '';
    } else {
      const gid = state.selDongGroup;
      const n = gid ? (DS.points || []).filter(p => String(p.group || p.groupId || '') === gid).length : (DS.points || []).length;
      countEl.textContent = n + ' 穴';
      const gg = gid ? dongGroupList.find(x => x.id === gid) : null;
      legendEl.innerHTML = `<span style="color:#f4c95d">◆</span> ${gg ? esc(gg.name) + ' · ' : ''}董氏奇穴 · 独立体系`;
    }
  }

  function renderAll() {
    renderFilters(); setInstances(); renderInfo(); updateLegend();
    root.querySelectorAll('.m3d-tab').forEach(b => {
      const on = b.dataset.mode === state.mode;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  /* ---------- 交互 ---------- */
  root.querySelectorAll('.m3d-tab').forEach(b => b.addEventListener('click', () => {
    if (state.mode === b.dataset.mode) return;
    state.mode = b.dataset.mode; state.selMeridian = null; state.selDongGroup = null; state.selected = null;
    renderAll();
  }));

  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  canvas.addEventListener('pointerup', e => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const dt = Date.now() - down.t;
    down = null;
    if (moved > 7 || dt > 650) return;
    try { pickAt(e.clientX, e.clientY); } catch (err) { console.warn(err); }
  }, true);

  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  function pickAt(cx, cy) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    raycaster.far = Infinity;
    let hits = [];
    if (state.mode === 'meridian') hits = raycaster.intersectObject(pointsMesh, false);
    else hits = raycaster.intersectObject(dongMesh, false);
    // 排除被身体挡住的背侧点（单经透视模式除外）
    if (hits.length && bodyOccluders.length) {
      const skinHits = bodyOccluders.length ? raycaster.intersectObjects(bodyOccluders, false) : [];
      const frontDist = skinHits.length ? skinHits[0].distance : Infinity;
      hits = hits.filter(h => h.distance < frontDist + 1.5);
    }
    if (!hits.length) { state.selected = null; setInstances(); renderInfo(); return; }
    const hit = hits[0];
    if (state.mode === 'meridian') {
      const r = pointRecords[hit.instanceId];
      if (!r) return;
      state.selected = { kind: 'm', ...r };
    } else {
      const r = dongRecords[hit.instanceId];
      if (!r) return;
      state.selected = { kind: 'd', ...r };
    }
    setInstances(); renderInfo();
  }

  function stopInertia() {
    // clear OrbitControls damping momentum so "全身"/view buttons reset exactly
    try {
      if (controls._panOffset) controls._panOffset.set(0, 0, 0);
      if (controls._sphericalDelta) controls._sphericalDelta.set(0, 0, 0);
      if (controls._scale !== undefined) controls._scale = 1;
    } catch (e) {}
  }
  function fitFullBody(preserveDirection = true) {
    stopInertia();
    const target = new THREE.Vector3(0, 88, 0);
    const dist = 345;
    if (preserveDirection) {
      const dir = camera.position.clone().sub(controls.target);
      if (dir.lengthSq() < 1) dir.set(16, 16, dist);
      dir.normalize();
      controls.target.copy(target);
      camera.position.copy(target).addScaledVector(dir, dist);
    } else {
      controls.target.copy(target);
      camera.position.set(16, 104, dist);
    }
    controls.update();
  }
  root.querySelectorAll('.m3d-viewbtns button').forEach(b => b.addEventListener('click', () => {
    const kind = b.dataset.view;
    stopInertia();
    if (kind === 'fit') { fitFullBody(true); return; }
    if (kind === 'front') camera.position.set(0, 104, 345);
    else if (kind === 'back') camera.position.set(0, 104, -345);
    else camera.position.set(345, 104, 0);
    controls.target.set(0, 88, 0);
    controls.update();
    root.querySelectorAll('.m3d-viewbtns button').forEach(x => x.classList.toggle('on', x === b));
  }));

  /* ---------- 旋转 / 移动 模式：移动模式下单指拖动平移模型，把腿/头拖到中心再放大 ---------- */
  const navBtns = root.querySelectorAll('.m3d-modebtns button');
  const cornerEl = root.querySelector('.m3d-corner');
  function setNavMode(mode) {
    const pan = mode === 'pan';
    controls.enablePan = true;
    controls.mouseButtons.LEFT = pan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    controls.mouseButtons.RIGHT = THREE.MOUSE.PAN;
    controls.touches.ONE = pan ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
    navBtns.forEach(b => b.classList.toggle('on', b.dataset.nav === mode));
    if (cornerEl) cornerEl.textContent = pan ? '拖动移动 · 双指缩放 · 点亮点看穴' : '拖动旋转 · 双指缩放 · 点亮点看穴';
  }
  navBtns.forEach(b => b.addEventListener('click', () => setNavMode(b.dataset.nav)));
  setNavMode('rotate');

  /* ---------- 全屏（原生优先；iOS 等不支持时用固定层兜底） ---------- */
  const fsBtn = root.querySelector('#m3d-fsbtn');
  function isFs() { return document.fullscreenElement === root || root.classList.contains('m3d-faux-fs'); }
  function syncFsUI() { if (fsBtn) fsBtn.textContent = isFs() ? '✕ 退出全屏' : '⛶ 全屏'; }
  async function toggleFs() {
    if (isFs()) {
      if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch (e) {} }
      root.classList.remove('m3d-faux-fs'); document.body.classList.remove('m3d-fs-lock');
      syncFsUI();
      requestAnimationFrame(() => { resize(); setTimeout(resize, 120); });
      return;
    }
    let ok = false;
    if (root.requestFullscreen) {
      try { await root.requestFullscreen(); ok = document.fullscreenElement === root; } catch (e) { ok = false; }
    }
    if (!ok) { root.classList.add('m3d-faux-fs'); document.body.classList.add('m3d-fs-lock'); }
    syncFsUI();
    requestAnimationFrame(() => { resize(); fitFullBody(true); setTimeout(resize, 150); });
  }
  if (fsBtn) fsBtn.addEventListener('click', toggleFs);
  function onFsChange() {
    if (!document.fullscreenElement) { root.classList.remove('m3d-faux-fs'); document.body.classList.remove('m3d-fs-lock'); }
    syncFsUI();
    requestAnimationFrame(() => { resize(); setTimeout(resize, 120); });
  }
  function onFsKey(e) { if (e.key === 'Escape' && root.classList.contains('m3d-faux-fs')) toggleFs(); }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('keydown', onFsKey);

  /* ---------- 尺寸 ---------- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const dpr2 = renderer.getPixelRatio();
    for (const id in meridianMats) meridianMats[id].resolution.set(w * dpr2, h * dpr2);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage);
  resize();

  const _hlDir = new THREE.Vector3();
  renderer.setAnimationLoop(() => {
    controls.update();
    if (hl.visible && state.selected && state.selected.pos) {
      _hlDir.subVectors(camera.position, state.selected.pos).normalize();
      hl.position.copy(state.selected.pos).addScaledVector(_hlDir, 0.55);
    }
    renderer.render(scene, camera);
  });

  renderAll();

  return {
    debugPoints(mid) { return pointRecords.filter(r => r.mid === mid && r.side === 1).map(r => ({ name: r.name, p: r.pos.toArray().map(x => +x.toFixed(1)) })); },
    debugHit(cx, cy, mode) {
      const rect = canvas.getBoundingClientRect();
      const pv = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pv, camera);
      raycaster.far = Infinity;
      const target = (mode || state.mode) === 'meridian' ? pointsMesh : dongMesh;
      const hits = raycaster.intersectObject(target, false);
      return { n: hits.length, id: hits[0] ? hits[0].instanceId : -1, dist: hits[0] ? hits[0].distance : -1, count: target.count, bs: target.boundingSphere ? target.boundingSphere.radius : null, mat: Array.from(target.instanceMatrix.array.slice(0, 16)).map(x => +x.toFixed(2)) };
    },
    projectDong(id) {
      const r = dongRecords.find(x => x.point.id === id && (x.side === 1 || x.side === 0));
      if (!r) return null;
      const v = r.pos.clone().project(camera);
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + (v.x + 1) / 2 * rect.width, y: rect.top + (1 - v.y) / 2 * rect.height, z: v.z, side: r.side };
    },
    projectPoint(mid, name, side) {
      const r = pointRecords.find(x => x.mid === mid && x.name === name && (side === undefined || x.side === side));
      if (!r) return null;
      const v = r.pos.clone().project(camera);
      const rect = canvas.getBoundingClientRect();
      return { x: rect.left + (v.x + 1) / 2 * rect.width, y: rect.top + (1 - v.y) / 2 * rect.height, z: v.z };
    },
    debugMatrix(mid) { const i = pointRecords.findIndex(r => r.mid === mid && r.side === 1); const m = new THREE.Matrix4(); pointsMesh.getMatrixAt(i, m); return Array.from(m.elements).map(x => +x.toFixed(3)); },
    getState() { return { mode: state.mode, selMeridian: state.selMeridian, selDongGroup: state.selDongGroup, selected: state.selected ? { kind: state.selected.kind, name: state.selected.name || (state.selected.point && state.selected.point.name), mid: state.selected.mid } : null, cam: camera.position.toArray().map(x => +x.toFixed(1)), target: controls.target.toArray().map(x => +x.toFixed(1)), vis: Object.fromEntries(Object.keys(meridianGroups).map(k => [k, meridianGroups[k].visible])), rootVis: meridianRoot.visible, dongVis: dongshiRoot.visible } },
    dispose() {
      bodyDisposed = true;
      try { document.removeEventListener('fullscreenchange', onFsChange); } catch (e) {}
      try { document.removeEventListener('keydown', onFsKey); } catch (e) {}
      try { document.body.classList.remove('m3d-fs-lock'); } catch (e) {}
      try { renderer.setAnimationLoop(null); } catch (e) {}
      ro.disconnect();
      controls.dispose();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); });
        }
      });
      renderer.dispose();
      root.innerHTML = '';
    }
  };
}
