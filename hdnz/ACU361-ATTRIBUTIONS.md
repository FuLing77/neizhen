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
