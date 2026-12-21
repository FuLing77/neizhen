# 内针寻经

黄帝内针学习工具 · 写实 3D 人体（Acu361）· 361 穴 / 14 经 · 董氏奇穴 · 按部位查经络（63210）· 97 个病种。

- 线上版：<https://fuling77.github.io/neizhen/>
- 使用说明：[hdnz/README.md](hdnz/README.md)
- 手机安装：浏览器打开线上版 →「添加到主屏幕」；旧版更新后建议把 App 完全关掉再开两次。

> **仓库结构**：根目录的 `index.html`、`sw.js`、`manifest.json`、`icon-*.png` 是**线上部署产物**，由 `hdnz/` 的源码构建后同步而来；请不要直接手改这些文件。**真正要改的是 `hdnz/src/`、`hdnz/3d/viewer.js`、`hdnz/books/` 等源码。**

## 仓库结构

```text
/ (根目录)                 线上 PWA 部署产物（由 hdnz/dist 同步；不要直接改）
hdnz/
├── README.md              使用说明（功能、操作、许可、更新记录）
├── build.py               把 src/ 打包成 dist/index.html、PWA 资源和单文件 内针寻经.html
├── sync_pwa.py            dist/ → pwa/，并把 manifest 改成 GitHub Pages 友好的名字
├── deploy_github.py       通过 GitHub API 把 pwa/ 上传到本仓库根目录并触发 Pages
├── merge_diseases.py      books/diseases_*.json → src/data_diseases.js
├── make_acu361.py         Acu361 原始数据 → src/data_acu361.js、data_acu361_models.js、data_dongshi3d.js
├── make_acupoint_info.py  观穴 GuanXue 数据 → src/data_acupoint_info.js（取穴法/症状关键词）
├── make_dongshi3d.py      董氏奇穴示意锚点 → src/data_dongshi3d.js
├── dump_dongshi.js        src/data_dongshi.js → tmp/dongshi.json
├── dump_meridians.js      src/data_meridians.js → tmp/meridians.json
├── src/                   前端源码与运行时数据
│   ├── app.js             页面、路由、交互（约 100KB，主要改这里）
│   ├── style.css          样式
│   ├── template.html      HTML 骨架
│   ├── data_meridians.js  经络与穴位（按部位/经络查）
│   ├── data_regions_*.js  头/身体部位分区
│   ├── data_diseases.js   97 个病种（由 books 合并生成）
│   ├── data_acu361.js     Acu361 361 穴坐标/经线（由 make_acu361.py 生成）
│   ├── data_acu361_models.js  内嵌的 skin.glb / garment.glb（gzip+base64）
│   ├── data_acupoint_info.js  观穴取穴法/主治关键词（由 make_acupoint_info.py 生成）
│   ├── data_dongshi*.js   董氏奇穴资料与 3D 示意锚点
│   └── viewer.bundle.js   3D viewer 打包产物（由 hdnz/3d/viewer.js 构建）
├── 3d/
│   ├── viewer.js          3D 查看器源码（Three.js；旋转/移动、全屏、点穴等）
│   ├── serve.js           本地预览静态服务器
│   ├── regress.js         Playwright 回归测试
│   ├── shot.js / 截图脚本
│   ├── package.json / pnpm-lock.yaml   3D 开发依赖（three / esbuild / playwright）
│   ├── acu361/            Acu361 原始数据（skin.glb、garment.glb、points/meridians、许可与署名）
│   └── guanxue/           观穴 GuanXue 原始数据（取穴法/症状，MIT；许可与 README）
├── books/                 病案/病种/讲义的原始 JSON（数据来源与可追溯材料）
├── docs/                  老师课程笔记、GitHub 开源调研报告、研究笔记
├── tmp/                   少量推导中间文件（meridians.json、dongshi.json，供 make_* 脚本用）
├── ATTRIBUTIONS.md        数据来源与改动说明
├── ACU361-* / GUANXUE-*   第三方许可与署名（必须保留）
└── research_notes.md      早期研究笔记
```

`node_modules/`、`pw-browsers/`、`pwa/`、`dist/`、`shots*/`、`pdfenv/`、`hf-cache/` 等生成物/依赖/缓存**不进仓库**，需要时在本机重新生成。首次克隆后需要装依赖（见下）。

## 怎么改、怎么构建

环境：Python 3（只用标准库）+ Node.js（只在改 3D 或跑回归时需要）。Windows 上已安装 Git。

### 1. 改普通页面/数据

```powershell
cd hdnz
python build.py          # 生成 hdnz/dist/index.html、PWA 资源、hdnz/内针寻经.html
python sync_pwa.py       # 生成 hdnz/pwa/（GitHub Pages 用）
```

- `build.py` 把 `src/` 拼成两个成品：`dist/index.html`（PWA）和 `内针寻经.html`（单文件，可离线双击打开）。
- 注意：`dist/`、`pwa/`、`内针寻经.html` 是生成文件，通常无需手工编辑；仓库不跟踪，重新构建即可。
- 如果只改了 `books/` 里的病种 JSON，先运行 `python merge_diseases.py`，再 `build.py`。

### 2. 改 3D 查看器

```powershell
cd hdnz\3d
npm install              # 或 pnpm install；安装 three、esbuild、playwright
npx esbuild viewer.js --bundle --format=iife --minify --outfile=..\src\viewer.bundle.js
cd ..
python build.py
```

- 3D 交互主要在 `hdnz/3d/viewer.js`：视角、旋转/移动、选中细环、深度遮挡、全屏、点穴信息卡。
- `src/viewer.bundle.js` 是构建产物，但**被仓库跟踪**，这样 `build.py` 不需要 Node 也能出成品。
- 跑回归（需要 Chromium，首次先 `npx playwright install chromium`）：
  ```powershell
  cd hdnz\3d
  $env:NODE_PATH="node_modules\.pnpm\node_modules"   # 或用 npm 安装时直接 node regress.js
  node regress.js
  ```
  `regress.js` 会打开本地 `dist/`（自动起服务），检查首页、3D 点穴、董氏、全部路由、97 个病种页、离线单文件等。

### 3. 改穴位/经络/病种数据

- 经络穴位：`src/data_meridians.js`（再跑 build）。
- 病种：`books/diseases_*.json`；`merge_diseases.py` 合并去重写到 `src/data_diseases.js`。
- 病案：`books/cases_*.json` 等，需按各自生成脚本/讲义流程处理后进入数据（详见脚本）。
- 3D 穴位坐标/经线：`3d/acu361/` 原始数据 → `make_acu361.py` → `src/data_acu361*.js`；**不要手改坐标**。
- 观穴取穴法：`3d/guanxue/acupoint-atlas.json` → `make_acupoint_info.py` → `src/data_acupoint_info.js`。
- 董氏 3D 锚点：`src/data_dongshi.js` →（`node dump_dongshi.js`）→ `tmp/dongshi.json` → `make_dongshi3d.py`。
- 经名/经穴顺序：`src/data_meridians.js` →（`node dump_meridians.js`）→ `tmp/meridians.json`，供 `make_acu361.py` / `make_acupoint_info.py` 使用。

## 怎么发布到线上

```powershell
# 1) 重新构建并生成 pwa/
cd hdnz
python build.py
python sync_pwa.py

# 2) 准备一个带 repo 权限的 GitHub PAT（classic），只在当前终端临时使用，不要写进文件
$env:GH_TOKEN = "ghp_…"        # 建议每次临时生成；用完可在 GitHub → Settings → Developer settings → Personal access tokens 删除

# 3) 上传并触发 GitHub Pages
python deploy_github.py
```

- 上传后 GitHub Pages 首次常显示 `errored`，等 15–60 秒刷新 `https://fuling77.github.io/neizhen/` 即可；也可以在 GitHub 仓库的 **Actions / Pages** 里看构建。`deploy_github.py` 上传的是 `hdnz/pwa/` 到**本仓库根目录**，所以根目录的部署文件会被覆盖更新。
- **不要**把根目录的 `index.html` 当成源码改；改完源码后一定要 `build.py` + `sync_pwa.py` 再部署。
- 首次把源码推到 GitHub 后，日常也可以用普通 Git 操作：
  ```powershell
  git status
  git add -A
  git commit -m "说明这次改了什么"
  git push
  ```
  但 **`git push` 只更新仓库里的源码，不会自动更新线上站点**；线上要按上面的 `build.py` → `sync_pwa.py` → `deploy_github.py` 走一遍（或者以后另加 CI 自动部署）。

## 许可与数据来源（必须保留）

- **Acu361**：3D 人体/361 穴/14 经数据，**CC BY-SA 4.0**；代码 MIT；Z-Anatomy / BodyParts3D。详见 `hdnz/3d/acu361/LICENSE`、`hdnz/ACU361-LICENSE.txt`、`hdnz/ACU361-ATTRIBUTIONS.md`。站点改动用 `hdnz/ATTRIBUTIONS.md` 记录；再分发需保留署名与相同方式共享。
- **观穴 GuanXue**：取穴法/主治关键词文字，**MIT**；`hdnz/3d/guanxue/GUANXUE-LICENSE.txt`；站内「版权与免责」有 MIT 全文。
- **董氏奇穴**：本站 70 条文字整理与示意锚点；**未接入任何第三方图片**（GitHub 上没有许可清楚的真人实拍定位图，调研见 `hdnz/docs/github_open_source_research.md`）。
- 其余参考项目与许可边界见 `hdnz/docs/github_open_source_research.md` 和站内 `#/resources`。

## 免责声明

本工具仅用于学习与辨证思路梳理，不构成诊断或治疗建议。针刺、艾灸、刮痧等操作请由执业医师进行；身体不适请及时就医。
