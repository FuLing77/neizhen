# 3D 人体与经穴数据署名（Acu361）

本站的 **3D 写实人体、361 个经穴的三维位置、14 条体表经线**来自开源项目 **Acu361**。这部分数据不是本站原创，也不是从中医学教材直接抓取的，而是：

> **Acu361: precise, expert-consensus locations of the 361 WHO standard acupoints**
> Yuyue Zhang, Timothy G. Reese, Yang He, Michael Zhu
> Human Motion & Molecular Health Lab, Department of Statistics, Purdue University
> DOI: [10.5281/zenodo.24448101](https://doi.org/10.5281/zenodo.24448101)
> 代码与数据：<https://github.com/Elwyn921/Acu361>
> 在线浏览：<https://elwyn921.github.io/Acu361/>

Acu361 的 361 穴按 WHO《西太平洋地区标准针灸穴位定位》(2008) 的穴名与顺序，由七位针灸师逐穴讨论形成共识；坐标标在 Z-Anatomy 男性人体模型的皮肤上。**这只是这具成年男性模型上的参考位置，不是对每个人的临床定位，也不能替代取穴训练与执业医师判断。**

## 许可

| 部分 | 许可 | 说明 |
|---|---|---|
| Acu361 数据（`data/`、`schema/`；本项目的 `src/data_acu361.js`、`src/data_acu361_models.js`） | **CC BY-SA 4.0** | 可复制、分享、改编；须署名、注明改动、以相同许可发布改编数据 |
| Acu361 代码（`scripts/`、`site/`） | MIT | 本站未直接复用其网页代码，仅参考了数据格式与渲染约定 |
| 人体网格（`skin.glb`）与展示短裤（`garment.glb`） | **CC BY-SA 4.0** | 见下 |
| 本站 3D 查看器代码（`3d/viewer.js` 等，除 Acu361 数据外） | 随本站，可作为代码参考 | 与 Acu361 数据许可分开 |

## 人体网格的上游署名

- **Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0**
  Gauthier Kervyn（设计、3D、解剖）、Marcin Zielinski（Python 脚本）与贡献者
  <https://github.com/Z-Anatomy/Models-of-human-anatomy>
- **BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan**
  原始模型由 Kousaku Okubo 等完成；Database Center for Life Science
  <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html>
- 展示短裤（boxer briefs）：Acu361 的 Human Motion & Molecular Health Lab 在 Z-Anatomy 皮肤上制作，**CC BY-SA 4.0**，仅作展示用，不属于 Acu361 的核心数据。

Acu361 上游的完整署名、筛选和减面说明见 `3d/acu361/ATTRIBUTIONS.md`（原文）；许可全文见 `3d/acu361/LICENSE`（CC BY-SA 4.0）与 `3d/acu361/LICENSE-CODE`（MIT）。

## 本站（内针寻经）所做的改动

1. **坐标**：由 Acu361 的毫米换算为厘米，供 Three.js 场景使用。
2. **重排**：按本站经名/穴位顺序重排为 `window.ACU361_POINTS`；其中 `BL` 的教材顺序与 WHO 编码顺序不同，按**穴名**匹配（`禾髎`↔`口禾髎`、`膏肓俞`↔`膏肓` 做了同名对应），避免错位。
3. **经线**：使用 `data/meridians.json` 的 `L`/`M` 侧体表线，在右侧镜像；未改动曲线几何，仅做单位换算。
4. **嵌入**：把 `skin.glb`、`garment.glb` 用 gzip 压缩后 base64 嵌入 `src/data_acu361_models.js`，使单文件 HTML 可离线使用。
5. **展示处理**：
   - 隐藏被短裤遮住的会阴部皮肤三角形（与 Acu361 官方显示相同的处理，`COVERED` 框）；
   - 短裤材质不写深度缓冲，让穴位/经线可显示在短裤之上（纯展示选择，不改变模型几何）；
   - 用 Three.js 的自绘材质、光照和 `LineSegments2` 线条重新渲染，未使用 Acu361 的网页代码。
6. **新增内容**：`董氏奇穴` 的 70 个示意锚点（`window.DONGSHI3D`）是本站自己的资料整理，**不是 Acu361 的数据**，也不属于 CC BY-SA 4.0 的 Acu361 数据；它们只是把董氏奇穴条目吸附到该人体体表做位置提示。
7. **未改动**：361 个穴位的坐标值、14 条经线的曲线几何、`points.json` / `meridians.json` 的原始内容。

## 再分发提示

如果你复制、改编或再发布本站的 `内针寻经.html` / `dist/index.html` / `src/data_acu361*.js` 中的 3D 数据，请：

- 保留「Acu361（作者、DOI、链接） + Z-Anatomy + BodyParts3D」署名；
- 注明你做了哪些改动；
- 对改编后的 **Acu361 衍生数据**继续使用 **CC BY-SA 4.0**（不要求你把本站其他非 Acu361 内容也改成该许可）。

站内「版权与免责」页也写有同样的说明（`#/legal`）。


---

# 观穴 GuanXue（取穴法 / 传统主治关键词）

3D 穴位信息里展示的「怎么找这个穴」、**人纪取穴法**、姿势/定位/注意事项、**传统主治关键词**、特定穴标签等文字来自：

> **观穴 GuanXue · 3D 东方人体经络穴位图谱**
> aicuc & GuanXue Contributors
> <https://github.com/aicuc/3d-acupoint-atlas> · 在线预览：<https://xuewei.hicuc.com/>
> 数据文件：`data/acupoint-atlas.json`（369 KB，363 个穴名；本站匹配其中 361 个 WHO 经穴）

## 许可

- 仓库代码与数据：**MIT License**，Copyright (c) 2026 aicuc & GuanXue Contributors。
- 许可全文：`GUANXUE-LICENSE.txt`（也附在站内「版权与免责」页的折叠区）。
- 观穴 README 提到的第三方许可：Three.js（MIT）、人体网格（CC0）；**本站没有使用观穴的人体模型/坐标**，只用其文字字段。

## 本站改动

1. 只截取与本站 361 穴对应的字段：`location`、`symptoms`、`specialTag`、`locating`（含 posture / locate / renji / caution / guideFormula），未改文字。
2. 用 `src/data_acupoint_info.js` 以「经:穴名」为键压缩存储；在 3D 点穴的详情卡里显示。
3. 150 个有详细 `locating` 的穴显示完整取穴法；其余 211 个显示区域 `location`。
4. 未使用观穴的 3D 人体、`pos` 坐标、关联区域动画、子午流注罗盘等。

## 注意

- 「人纪取穴法」原样转自观穴项目（其内容参考《人纪》教学），仅作学习线索；如原权利人有异议，请联系删除。
- 这些文字**不是医疗建议**，也不能替代教材、骨度分寸与执业医师的取穴训练。
