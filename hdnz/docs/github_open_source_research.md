# GitHub 中医开源资源调研（面向「内针寻经」）

> 调研日期：2026-12-20（Asia/Shanghai）。工作目录：`hdnz`。
> 范围：为纯静态、可离线单文件的针灸学习 PWA 寻找（1）董氏奇穴开源定位图片，最好真人手部/实拍；（2）可引用/接入的中医开源学习资源（针灸、经络、穴位、中医经典、自测、图谱）。
> 方法：GitHub 仓库搜索 API + web 检索；对候选逐仓读取 README、LICENSE、文件树、原始数据/图片并抽样目视；未使用需登录的 GitHub Code Search。star、最近推送时间均为调研时读数，会继续变化。
> 说明：本报告不是法律意见。**公开仓库不等于开源授权**；仓库没有 LICENSE 时，默认保留所有权利，不应直接复制进本站。图片版权比代码许可更容易被忽略，本文把“代码许可”和“图片/数据许可”分开判断。

## 0. 结论先行

### 0.1 董氏奇穴图片结论

**没有找到“许可清楚、可以合法再分发、真人手部/实拍、可直接照着找穴”的董氏奇穴开源定位图。**

- 目前唯一带成套董氏定位图的项目是 [`adishalev28/acupoints-app`](https://github.com/adishalev28/acupoints-app)：有 **332 张**点定位图（329 JPG + 3 PNG），但其图片是**黑白线描示意图，不是真人实拍**；抽查 4 张（手指掌面、头顶、前臂、足部）均为线描图。仓库**没有 LICENSE**，图片没有独立授权或署名；源码/提交记录还把它与 Goodman、McCann Atlas、Tung study 等资料关联，图片许可链不清。**不建议引用、下载或二次分发。**
- [`bengdex/acu-cards`](https://github.com/bengdex/acu-cards) 是最贴近本站的**文字**自测项目（1061 张卡、其中董氏 488 张、11 个董氏牌组），但**没有图片、没有 LICENSE**，且定位来源是传承网站、1968 原书、林正泰图集等。**不宜直接复制上线**，可联系作者补授权。
- 其余董氏仓库或是纯文字笔记、或没有定位、或数据不在仓库中，均**没有可用图片**。
- 另有一个真实手部数据集 [`fly199123/hand_acupuncture_points_dataset`](https://github.com/fly199123/hand_acupuncture_points_dataset)：确有真人手部照片（1717 张原图、8585 张增强图，COCO/LabelMe 标注），但只有 **5 个标准经穴**（中渚 TE3、合谷 LI4、阳溪 LI5、鱼际 LU10、神门 HT7），**不是董氏奇穴**，而且**没有 LICENSE**。可作“真人手部图长什么样”的线索，不能当董氏图，也不能直接再分发。

**对本站的建议：董氏奇穴继续只用本站自有的 70 条文字；不要把任何候选仓库的图片接入。若确实需要真人实拍定位，优先自行拍摄/委托拍摄并签授权，或联系 `bengdex/acu-cards`、`adishalev28/acupoints-app` 作者确认图片/文字许可后再谈。**

### 0.2 最值得接入的 3–5 个项目（不重复推荐已接入的 Acu361 / 观穴）

| 优先级 | 项目 | 许可 | 怎么用 | 主要风险 / 为什么这样排 |
|---|---|---|---|---|
| **1（立即做）** | [Kanripo 漢籍リポジトリ](https://www.kanripo.org/)（醫家類例子：[KR3e0005 鍼灸甲乙經](https://github.com/kanripo/KR3e0005)、[KR3e0001 黃帝內經素問](https://github.com/kanripo/KR3e0001)、[KR3e0002 靈樞經](https://github.com/kanripo/KR3e0002)、[KR3e0072 針灸問對](https://github.com/kanripo/KR3e0072) 等） | **CC BY-SA 4.0**（官网统一声明；单仓无 LICENSE 文件） | 新增“经典原文”模块，选 5–8 部医家类，离线清洗成 JSON，按卷/页挂原文与出处；只做阅读/检索，不做诊断。 | 文本是带 `¶`、`<pb:...>`、夹注和双行小字的校勘体，需要解析清洗；CC BY-SA 要求署名 + 衍生同许可；单仓 GitHub 自动识别不出 license。 |
| **2（立即做）** | [LeeeChenn/ShangHangLun](https://github.com/LeeeChenn/ShangHangLun) | **MIT**（仓库 LICENSE 明确，含公开文本/方剂 JSON） | 把 `public/article.json`（1087 条）与 `public/formula.json`（338 首）转成静态 JSON，加“伤寒论”搜索/方剂查询；可做离线全文检索。 | 版本是**桂林古本**，不是通行宋本，学界真伪/版本有争议，必须显眼标注版本；方剂仅供学习，不做剂量处方建议；MIT 不能覆盖第三方版权，但古文本身已进入公有领域。 |
| **3（可选扩展）** | [JICio/tcm-3d](https://github.com/JICio/tcm-3d) | **代码 MIT；BodyParts3D 模型 CC BY 4.0**；GitHub 自动识别为 `NOASSERTION`（因拆分许可） | 作为**独立可选模块**或深链，借它的 362 穴、15 个解剖系统、6 种工具、痛点头痛/腰痛等教学示例；或只挑教学关联数据。 | 很重（2234 个网格），不适合塞进单文件离线 PWA；与 Acu361 3D 重叠；362 穴 `reviewed: false`，不能当临床定位。若只求轻量，**暂不做**。 |
| **4（有前提）** | [galaxy-hzy/meridian-atlas](https://github.com/galaxy-hzy/meridian-atlas) | **AGPL-3.0-only**（代码及原创文档/表达）；古籍原文、标准事实、第三方来源不归 AGPL；MakeHuman 人体资产 CC0 | 它的**歌诀、逐字注音、十二时辰、五输/原/络、配穴研习**非常适合学习；若本站愿意整体按 AGPL 开源并履行源码提供义务，可复用代码/内容，否则只当功能参考。 | 强 copyleft：分发衍生版本、网络交互都触发源码提供；与当前“只维护一个静态 HTML”的开发方式不一定兼容。**未接受 AGPL 前不要复制其代码或原创整理文字。** |
| **5（先要授权）** | [bengdex/acu-cards](https://github.com/bengdex/acu-cards) | **无 LICENSE（版权未授权）** | 功能最契合自测：1061 卡、37 牌组、董氏 488 卡/11 牌组、三态 SRS、五型四选一题库。若作者书面同意（MIT/CC BY-SA 或至少允许非商业转载），可接它的卡片/排程逻辑。 | 目前不能合法直接接入；且其董氏定位/主治参考了传承网站、原书、图集，作者是否有权再许可部分内容也需确认。**未获许可前只读、不复制。** |

> 若只做“最少改动、最快上线”的两件事：**先加 `LeeeChenn/ShangHangLun` 的伤寒论 + 方剂查询，再加 Kanripo 的《灵枢》《鍼灸甲乙經》《針灸問對》等针灸经典原文**。二者都适合静态 JSON，不引入运行时依赖，且不与现有 3D 图谱重复。

### 0.3 已接入（本次不重复推荐）

| 项目 | 记录到的许可 | 在本站的状态 |
|---|---|---|
| [Elwyn921/Acu361](https://github.com/Elwyn921/Acu361) | 数据 **CC BY-SA 4.0**；代码 **MIT**（上游项目页/数据集声明） | 已接入 Z-Anatomy 写实人体 + 361 WHO 标准经穴 + 14 条体表经线。注意保持署名与 ShareAlike。 |
| [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas)（观穴 GuanXue） | 代码/仓库 **MIT**；人体网格 **CC0**；其 `data/acupoint-atlas.json` 含 363 条目录、152 个 3D 模型穴、《人纪》取穴法文字 | 已接入取穴法文字。继续保留 MIT 许可与 `licenses/` 中的 CC0 来源；其中《人纪》文字属于第三方表达，若扩大再分发范围，建议只保留已确认可用的部分或改写为标准定位。 |

---

## 1. 董氏奇穴候选逐项判断（A/B）

### 1.1 候选总表

| 仓库 | star / 最近推送 | LICENSE | 内容结构、图片与来源 | 结论 |
|---|---:|---|---|---|
| [adishalev28/acupoints-app](https://github.com/adishalev28/acupoints-app) | 0 / 2026-12-11 | **无** | React/Vite 董氏穴位参考 PWA，约 316 穴、28 个 zone 文件；`public/images/` 有 **332 张**点图（329 JPG + 3 PNG）；另有 499 张社媒视频缩略图。README 是 Vite 模板，无版权说明；`CLAUDE.md` 的 `SourceInfo` 明确列出 `tung-study`、`sean-goodman`、`mccann-atlas`、`other`；提交记录含 “add … Goodman data + images”“crop phone nav bar”“Add zone 77 point images”。抽查 11.01、1010.01、33.11、66.01 均为黑白线描图，**不是真人实拍**。 | **不建议用。** 不是真人图；没有 LICENSE；图片无独立署名/许可，来源链不清（疑似书籍/App 截图再加工）。代码、文字、图片均不应直接搬。 |
| [bengdex/acu-cards](https://github.com/bengdex/acu-cards) | 0 / 2026-12-20 | **无** | 纯静态针灸记忆卡：1061 张卡、37 牌组；十四经特定穴 435 张，**董氏 488 张 / 11 牌组**，经外奇穴 80 张，针方 53 张；`site/data/cards.json`、`decks.json`；三态 SRS、抽卡、五型四选一。**无图片**。README 称董氏定位主源为 `tungs-acupuncture.com`，与 1968 原书互校，部分依林正泰图集；有大量待校卡。 | **最有价值的自测参照，但不能直接复制。** 无 LICENSE；文本/定位来源涉及第三方。可联系作者：①补明确许可；②确认其是否有权再许可这些整理内容。自测题库可自建。 |
| [chenhongyu114/dongshi-acupoint-notes](https://github.com/chenhongyu114/dongshi-acupoint-notes) | 0 / 2026-09-27 | **无** | 4 个文件，主体是单个 77 KB `index.html`；描述为“刘红云董氏奇穴·传统针灸70穴 字幕知识库（学习笔记）”；仅 `icon.svg` 一张图，无定位图。 | **不建议用。** 纯文字、无图、无许可，且是课程字幕整理，原文权利不清。 |
| [zejunzhou69-ux/zhiyuan-wenbing](https://github.com/zejunzhou69-ux/zhiyuan-wenbing) | 1 / 2026-10-10 | **无** | 中医辨证问诊静态站；35 病/125 证、170 药、120 经穴等；董氏独立通道 `data/dongshi.json` 只有“理论 5 · 穴名层 28”，README 明说**定位与针刺深度留空，等原书 PDF**；无图片。 | **不可作图片源；不宜复制。** 无图片、无许可；董氏定位自己都未录。可参考“经穴/董氏物理隔离”的产品设计。 |
| [mujusang/dongssi](https://github.com/mujusang/dongssi) | 0 / 2026-12-10 | **无** | 韩文董氏针灸处方工具：94 方、207 穴；README 明确“穴位原文与处方数据不放入仓库，仅在首尔服务器函数中”。仓库只有 13 个文件；5 张图均为图标/OG 分享图。 | **不可用。** 无图片、无数据、无许可。 |
| [guot-beep/acuting-os](https://github.com/guot-beep/acuting-os) | 0 / 2026-12-18 | **无** | 大型本地针灸资料库；README 在“資料庫更新進度”明确说董氏奇穴**尚未找到可直接批量整理的完整专业数据库**；已停止内嵌图片，当前用外部链接。 | **不作董氏图片源。** 无许可；作者自己也判断董氏资料难找。 |

> 搜索中还出现 `ianlee9999/Acupuncture`、`suevian/tung-pain-android` 等命中，但其仓库树在 `main`/`master` 均返回 404，没有可核验内容，未纳入结论。

### 1.2 为什么不能把 `adishalev28/acupoints-app` 的图当“开源图”

1. **没有授权**：无根 LICENSE、无图片目录 LICENSE、README 未提许可。GitHub 公开可见只是可读，不是可复制/再分发。
2. **不是真人实拍**：抽查 4 张均为线描示意图，定位信息由线条、骨性标志与英文名/编号组成；只能算“图”，不属于用户希望的“真人手部/实拍”。
3. **来源不干净**：源码的资料来源标签和提交信息都表明其内容与 Goodman、McCann Atlas 等资料强相关；其自身也没有附这些图/文字的授权书。即使作者口头说“可以做”，再分发也有第三方风险。
4. **图片与实际文字可能不同步**：README 未提供图片校验；项目本身仍在快速迭代，且以“约 316 穴”动态变化。用于医疗学习定位，未审校的图片还会带来错误取穴风险。

### 1.3 真人手部图线索（非董氏）

- [`fly199123/hand_acupuncture_points_dataset`](https://github.com/fly199123/hand_acupuncture_points_dataset)：
  - README 称：招募不同年龄志愿者拍手部视频，抽帧筛得 **1717 张原始手图**，亮度/颜色/对比度增强后 **8585 张**；三位 5 年以上临床医师独立标注、分歧讨论达成共识；手背 3 穴（中渚 TE3、合谷 LI4、阳溪 LI5），手掌 2 穴（鱼际 LU10、神门 HT7）；7:3 划分。
  - 仓库确实包含 `dorsum_coco/images`、`palm_coco/images`、COCO 的 train/val JSON 与 LabelMe JSON（仓库树约 3450 个条目）；抽样 `dorsum_coco/images/y9037.jpg` 在屏幕上确认真人右手背照片（1600×1200）。
  - **限制：①只有 5 个标准经穴，不是董氏；②没有 LICENSE，README 未声明许可；③真人照片可识别的个人形象/肖像权还需另行考虑，不能因为公开仓库就商用/再分发。** 因此它既不能解决董氏图缺口，也不能直接接入本站。
- [`Zichuana/Hand-Acupoint-Recognition-System`](https://github.com/Zichuana/Hand-Acupoint-Recognition-System)：MediaPipe 手部穴位识别课设，作者自己说“识别的有错”“只能识别右手”，无 LICENSE；不是董氏，不建议引用。

### 1.4 董氏奇穴图片结论（给产品决策）

- **没有可直接用的“开源真人手部/实拍董氏定位图”。**
- **不建议用任何候选的图片**。尤其不要用 `adishalev28/acupoints-app` 的 332 张线描图；不要用其 499 张社媒视频缩略图。
- **文字定位的下一步**：`bengdex/acu-cards` 的董氏卡片（488 张）是最系统的公开整理，但没有许可，须先取得作者授权；即使拿到授权，也建议请有资质的针灸师逐穴校对，尤其是作者标注为“待校”的 304 张董氏卡。本站已有自有 70 条，维持现状最稳。
- **自测功能**：可以借鉴 `bengdex/acu-cards` 的“抽卡 + 三态 SRS + 五型四选一”交互，但**自行实现、使用本站已有数据**；在其未授权前，不复制其题目/定位/主治文字。

---

## 2. 其他中医开源资源（8–15 个，已逐个核验可访问）

> 许可列中，“无”表示仓库无 LICENSE 且 API 未识别到许可；“README 称 MIT”但无 LICENSE 文件，与真正 MIT 授权分开标注。以下均于 2026-12-20 可访问。

| 项目 | star / 最近推送 | 许可（代码 / 数据或素材） | 内容、体量与核验结果 | 与本站的相关性 / 结论 |
|---|---:|---|---|---|
| [Kanripo 漢籍リポジトリ](https://www.kanripo.org/)（GitHub：[kanripo](https://github.com/kanripo)） | 各单仓 0–2 / 2016–2018 | **CC BY-SA 4.0**（[官网](https://www.kanripo.org/)明确；单仓无 LICENSE，API 显示 null） | 子部医家类为纯文本校勘本，按卷分 `KR3eXXXX_001.txt`；已核实：`KR3e0001` 黃帝內經素問、`KR3e0002` 靈樞經、`KR3e0005` 鍼灸甲乙經、`KR3e0008` 傷寒論注釋、`KR3e0009` 新刊王氏脈經、`KR3e0072` 針灸問對、`KR3e0079` 本草綱目。带 `¶`、`<pb:...>`、夹注等。 | **强相关（经典/针灸）。最推荐接入。** 静态文本、体量按需挑选；需清洗、标注版本/卷页，并遵守署名 + 同许可。 |
| [LeeeChenn/ShangHangLun](https://github.com/LeeeChenn/ShangHangLun) | 7 / 2026-05-10 | **MIT**（根 LICENSE） | 桂林古本《伤寒杂病论》Vue 静态站；`article.json` 1087 条（含序、卷、条文），`formula.json` 338 首（药味/剂量/煎服法），另有搜索、Obsidian Markdown 导出。 | **强相关（经典/方剂/检索）。推荐快速接入。** 注意版本争议；只是学习检索，不提供诊疗/剂量建议。 |
| [JICio/tcm-3d](https://github.com/JICio/tcm-3d) | 23 / 2026-09-23 | **代码 MIT；BodyParts3D 模型 CC BY 4.0**（API 自动识别 NOASSERTION） | 3D 人体 + 362 经穴（含印堂，GB/T 12346-2021）、14 经体表线、15 个显示系统/2234 网格、6 种工具、痛点头痛/颈痛/腰痛/膝痛教学示例；全部 362 穴 `reviewed: false`；有 MIT LICENSE 与 BodyParts3D 署名。 | **相关且有特色，但重。** 代码与模型许可清楚；可作为可选独立模块/深链，不建议塞进单文件离线 PWA；与 Acu361 功能重叠。 |
| [galaxy-hzy/meridian-atlas](https://github.com/galaxy-hzy/meridian-atlas) | 9 / 2026-09-12 | **AGPL-3.0-only**（原创代码/文档/整理表达）；MakeHuman 资产 CC0；古籍原文/标准事实/第三方不归 AGPL | 419 条学习记录（362 经穴 + 51 国标奇穴 + 6 补充）、十四经/奇经八脉/十五络、五输·原·络、歌诀逐字注音、十二时辰、配穴研习；来源页区分标准/古籍/现代信息。 | **学习功能很强，但 AGPL 是硬门槛。** 若愿意整体开源并履行 AGPL 可接；否则仅参考功能，不复制代码/原创整理文字。 |
| [spacejohnlf/tcm-acupoints](https://github.com/spacejohnlf/tcm-acupoints) | 7 / 2026-08-09 | **代码 MIT；Z-Anatomy 衍生模型 CC BY-SA 4.0** | 361 穴 3D 图；穴位文案“整理自医学百科类公开条目”，三维坐标为教学示意、非国家标准；`ATTRIBUTION.md` 保留模型署名。 | **与现有 Acu361 高度重复。** 文案来源没有逐条许可，坐标也不是标准定位；不建议替换/叠加数据；可借鉴界面。 |
| [ChiryuhLii/my-TCM-textbook-website](https://github.com/ChiryuhLii/my-TCM-textbook-website) | 91 / 2026-08-19 | **代码 MIT；教材内容不在许可范围**（版权归中国中医药出版社） | Obsidian 风格的中医教材互联网站；README 明确“不存储教材扫描件/PDF”“内容版权不归本项目”，欢迎代码 PR、谢绝内容 PR。 | **只可参考 UI/工程，不可复制教材文本。** 对“经典原文”项目最相关的教训：区分代码与内容授权。 |
| [tyang816/Awesome-TCM-LLM](https://github.com/tyang816/Awesome-TCM-LLM) | 160 / 2026-12-19 | **MIT**（索引本身；链接资源各自许可） | 开源 AI 中医大模型、数据、新闻、专利、导师、学习资料聚合；README 持续更新。 | **有用的是“发现入口”，不是可嵌入内容。** 可用来继续挖数据集，但每个外链要重新核验许可，MIT 不覆盖被链接资源。 |
| [keviness/Open-source-data-for-Traditional-Chinese-medicine](https://github.com/keviness/Open-source-data-for-Traditional-Chinese-medicine) | 7 / 2026-01-06 | README **称 MIT**；但仓库无标准 LICENSE 文件、API 显示 null；内含多来源数据/PDF | 实际含：ETCM 中药、TCMSP 502 味药、阿里开源 800 例中医诊断、中医证候/病症术语、中国药典 `drug.json`（14 MB）、药监局数据（21 MB）、500 种中药现代研究、经方数据，以及《国医大师验案良方》等 PDF。 | **不可整体当 MIT 数据包使用。** 体量大、来源/条款混杂，TCMSP 等有各自条款，PDF 有版权；MIT 声明不能覆盖第三方。若只用某一表，须回溯原来源。 |
| [xiaopangxia/TCM-Ancient-Books](https://github.com/xiaopangxia/TCM-Ancient-Books) | 1620 / 2023-09-27 | **无** | 中医药古籍文本近 700 项（README 为中文简介；仓库体量较大，含《神农本草经》等 txt，命名如 `000-神农本草经.txt`）。 | **有价值但不能直接搬。** 无 LICENSE；古文本身公有领域，但该仓库的录入/校注/整理表达是否可再分发不清。可作查找线索，优先选 Kanripo 这类许可清楚者。 |
| [OpenTCM01/OpenTCM](https://github.com/OpenTCM01/OpenTCM) | 50 / 2026-10-08 | **无** | 可溯源中医问答 GraphRAG：古籍、现代文献、多模态；Python 项目。 | **不建议直接复用。** 无许可；且为服务端 RAG，不适合纯静态离线单元。 |
| [ai-tcm/AcupointProject](https://github.com/ai-tcm/AcupointProject) | 2 / 2025-08-29 | README **称 MIT**，但无 LICENSE 文件、API 无许可字段 | .NET 9 Android“穴位测验大师”；`data/` 有 14 经 + 经外奇穴 + `16_盲医考必背.txt`（约 86 KB）共 16 个 txt；含定位/取穴/特定穴/主治，问答与 AI 测评。数据来源未注明。 | **功能最贴“自测”，但授权与来源不完整。** 只能当交互参考；如要复制题库，先让作者补 LICENSE 并说明数据来源/校核人。 |
| [fly199123/hand_acupuncture_points_dataset](https://github.com/fly199123/hand_acupuncture_points_dataset) | 3 / 2026-02-09 | **无** | 真人手部图 1717 原图/8585 增强图（README）；手背 3 穴 + 手掌 2 穴；COCO + LabelMe；无 LICENSE。 | **不是董氏；无许可，不能直接接入。** 唯一真实手图线索；若要做“真人手部”需另找授权/自制。 |
| [Elwyn921/Acu361](https://github.com/Elwyn921/Acu361) | 44 / 2026-11-26 | 数据 **CC BY-SA 4.0**；代码 MIT | 361 WHO 标准的 3D 坐标/图谱；本站已接入。 | **已接入，不重复推荐。** 保持署名与 ShareAlike。 |
| [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) | 32 / 2026-12-09 | **MIT**；人体网格 CC0 | 363 条目录、152 个 3D 穴、取穴法/骨度标尺/寻穴测验；本站已接入取穴文字。 | **已接入，不重复推荐。** 注意 MIT 许可与 CC0 署名；《人纪》文字为第三方表达，扩围再分发时需复核。 |

### 2.1 许可类型小结（避免混用）

- **直接可静态复用的宽松许可**：`LeeeChenn/ShangHangLun`（MIT）；`JICio/tcm-3d` 代码 MIT（模型另守 CC BY 4.0）；`spacejohnlf` 代码 MIT（模型 CC BY-SA 4.0）；`ChiryuhLii` 仅代码 MIT；`Awesome-TCM-LLM` 仅索引 MIT；`aicuc` MIT（已接入）。
- **必须相同方式共享/署名**：Kanripo（CC BY-SA 4.0）、Acu361（数据 CC BY-SA 4.0）、spacejohnlf 模型（CC BY-SA 4.0）、JICio 模型（CC BY 4.0）。对静态站而言，BY/BY-SA 可做；需要保留版权声明、许可链接、改动说明；BY-SA 的衍生数据/文字必须同许可。
- **强 copyleft**：`galaxy-hzy/meridian-atlas`（AGPL-3.0-only）。若只做内部使用/不向外提供修改版，义务不同；一旦本站分发或通过网络提供派生作品，需按 AGPL 提供对应源码。拿不准就别复制。
- **无许可 = 不可直接复制**：`adishalev28/acupoints-app`、`bengdex/acu-cards`、`chenhongyu114/dongshi-acupoint-notes`、`zejunzhou69-ux/zhiyuan-wenbing`、`mujusang/dongssi`、`guot-beep/acuting-os`、`fly199123`、`xiaopangxia/TCM-Ancient-Books`、`OpenTCM`。GitHub 上“可见/可克隆”不等于许可。
- **许可声明不完整/自相矛盾**：`keviness`（README MIT，无 LICENSE，内嵌多来源数据/PDF）；`ai-tcm/AcupointProject`（README MIT，无 LICENSE 文件）；`WORMYOUNG/fangge-study`（README 同时写 MIT 与“禁止商业用途”，并称方歌内容版权归授课老师，不应当作纯 MIT 数据）——一律不建议整包复制。

---

## 3. 推荐接入方案（按落地顺序）

### 3.1 第一优先：`LeeeChenn/ShangHangLun`（MIT）——最低成本增加“伤寒论 + 方剂”学习

- **接入物**：`public/article.json`、`public/formula.json`；仓库已有静态构建产物，可参考其搜索/章节结构。
- **预计做法**：
  1. 只取 JSON，转成站点内部索引（条号、章节、正文、方名、组成、煎服法），用 Fuse/自写子串检索即可离线搜。
  2. 在站点增加“经典 · 伤寒论（桂林古本）”入口，显著标注版本与来源，附 MIT 版权声明与仓库链接。
  3. 方剂仅做查询与学习；页面提示“不作为处方、剂量须执业医师核定”。
- **为什么不用 Kanripo 的《傷寒論注釋》替代**：Kanripo 是更通行的宋本系统/注本，但文本更原始、需解析；`LeeeChenn` 直接给结构化 JSON，最省工。二者不必同时上；若同时上，明确标“桂林古本 / 宋本注本”两个版本，别混在一起。
- **风险**：桂林古本的版本可靠性争议；不能把其条文当作唯一标准教材；MIT 只覆盖该仓库作者有权许可的部分，古文本身无版权但现代校点/注释若有他人贡献需核查来源（该仓库 README 未列底本页码，建议接入前要求作者补一句底本说明，或与 Kanripo 版本互校）。

### 3.2 第二优先：Kanripo 醫家類（CC BY-SA 4.0）——经典原文底仓

- **选目建议（均已验证存在）**：
  - [KR3e0001 黃帝內經素問](https://github.com/kanripo/KR3e0001)
  - [KR3e0002 靈樞經](https://github.com/kanripo/KR3e0002)
  - [KR3e0005 鍼灸甲乙經](https://github.com/kanripo/KR3e0005)
  - [KR3e0072 針灸問對](https://github.com/kanripo/KR3e0072)
  - [KR3e0008 傷寒論注釋](https://github.com/kanripo/KR3e0008)
  - [KR3e0009 新刊王氏脈經](https://github.com/kanripo/KR3e0009)
  - [KR3e0079 本草綱目](https://github.com/kanripo/KR3e0079)（体量大，建议后置）
- **预计做法**：
  1. 以卷为最小单元下载 `.txt`，去掉 `¶`、页标 `<pb:...>`、双行夹注/校注（保留正文；如要保留注文，单独字段），输出 `{book, edition, juan, page, paragraphs}` JSON。
  2. 只收录与针灸/经络/穴位学习最相关的篇章亦可；保留书目卡、版本（文淵閣四庫全書/宋本等）、卷页定位与原文链接。
  3. 页面加“古籍原文仅供学习，非诊疗依据”；保留 Kanripo 署名、CC BY-SA 4.0 链接，标注“已清洗/节选/转换为 JSON”等改动。
- **风险**：单仓没有 LICENSE 文件（依赖官网声明）；文本含异体字、夹注、脱文标记；CC BY-SA 的 ShareAlike 适用；部分文本可能不是现代通行标点本。建议先做 3 部小体量（靈樞經、鍼灸甲乙經、針灸問對）试水。
- **许可证据**：[kanripo.org](https://www.kanripo.org/) 首页明确 "All content created by us is licensed under a CC BY SA license"（CC BY-SA 4.0）。

### 3.3 可选/有前提：JICio/tcm-3d、galaxy-hzy/meridian-atlas、bengdex/acu-cards

- **JICio/tcm-3d**：若未来想把本站从“看穴位”升级为“看针刺/灸/罐/刮痧在 3D 人体上的演示”，它的 6 种工具、疼痛教学示例、15 个解剖系统最合适。**不要直接合并进单文件**；作为独立路由/按需下载 PWA 子应用，或只借教学关联；保留 MIT + BodyParts3D CC BY 4.0 两套声明。当前阶段优先级低。
- **galaxy-hzy/meridian-atlas**：歌诀注音、十二时辰、配穴研习的完成度很高。若本站愿意整体开源（AGPL 兼容），它是很有价值的底座；否则不要复制代码或原创整理文字。可以先把它列入“友情链接/学习推荐”，不嵌入。
- **bengdex/acu-cards**：最强的自测和董氏文字整理，但无许可。**行动项**：给作者提 issue/邮件，说明本站免费公益、请求给卡片数据加明确许可（MIT 或 CC BY-SA），并确认定位内容来源授权。拿到书面许可前，只能参考交互设计，不能复制。
- **自测缺口**：本次没有找到“license 清楚 + 题库完整 + 可静态接入”的针灸自测仓库。`ai-tcm/AcupointProject` 的 README 声明的 MIT 不完整（无 LICENSE 文件），且数据来源未注明；不建议直接搬。现实方案是：用本站已有 70 条 + 361 穴数据自建抽卡/选择题，算法参考 `bengdex/acu-cards` 的 SRS 形态（自行实现）。

### 3.4 不建议采用的路径

- 不用 `adishalev28/acupoints-app` 的点图或社媒缩略图；不用 `fly199123` 的真人图（无许可、非董氏）。
- 不因“MIT 代码”就把 `ChiryuhLii` 的教材内容一并抄走；不因“README 写了 MIT”就整包复制 `keviness`、`ai-tcm`、`WORMYOUNG`。
- 不整包搬运 `xiaopangxia/TCM-Ancient-Books`；无 LICENSE，无法确认录入/整理表达的授权。
- 不把 `galaxy-hzy` 的代码并入未开源站点，除非明确接受 AGPL 并履行义务。
- 不把任何候选材料当作临床取穴/针刺依据；所有古籍、3D、图谱只作学习辅助。

---

## 4. 检索记录与核验边界

### 4.1 检索词（GitHub 仓库搜索 + web）

- 董氏方向：`董氏奇穴`、`董氏针灸`、`董氏 针灸 奇穴`、`董氏奇穴 in:readme`、`董氏奇穴 图片/定位/真人/图/手`、`Tung acupuncture`、`Tung's acupuncture`、`Dong's acupuncture`、`Tung extra points`、`Tung acupuncture points`、`Master Tung acupuncture`、`dong acupuncture points`、`동씨침`。
- 其他中医方向：`acupuncture`、`acupoints`、`acupoint`、`meridian acupuncture`、`中医 开源`、`针灸 开源`、`中医 学习`、`TCM open source`、`Chinese medicine dataset`、`Traditional Chinese Medicine`、`中医古籍`、`伤寒论`、`黄帝内经`、`穴位 数据集`、`经络 数据集`、`方剂 数据集`、`acupoint quiz`、`acupuncture flashcards`、`穴位 测验/记忆`、`针灸 学习`。
- 直接核验：`api.github.com/repos/...`、`git/trees?recursive=1`、`raw.githubusercontent.com` 读取 README/LICENSE/数据/图片；Kanripo 官网目录与 `kanripo.org/catalog?coll=KR3` 检索医家类；`grep.app` 不可用（被安全校验拦截），未依赖。

### 4.2 关键核验记录

- **`adishalev28/acupoints-app`**：树 1050 条（1028 blob）；`public/images` 332 个图像；`public/reel-thumbs` 499 个；无 LICENSE；抽查 `11.01.jpg`（手）、`1010.01.jpg`（头）、`33.11.png`（前臂）、`66.01.jpg`（足）目视均为线描图。提交 API 返回含 “Goodman data + images”“crop phone nav bar”等提交信息。
- **`bengdex/acu-cards`**：README 数据表（1061 张/37 牌组/董氏 488 张/11 牌组）；根树无 LICENSE；`site/data/cards.json` 与 `decks.json` 非图片。
- **`fly199123/hand_acupuncture_points_dataset`**：README 的 1717/8585/5 穴说明；树中含 `dorsum_coco/images`、`palm_coco/images`、`train_coco.json`/`val_coco.json`、LabelMe JSON；下载目视 `dorsum_coco/images/y9037.jpg` 为真人手背；根树无 LICENSE。
- **Kanripo**：官网目录确认 `KR3e0001/0002/0005/0008/0009/0072/0079` 标题与存在；API 查 default_branch=master、pushed；读取 `KR3e0005_001.txt` 确认文本格式；官网许可声明为 CC BY-SA 4.0。`KR3e0102` 在目录中可见但 GitHub API 404，**未纳入推荐**。
- **`LeeeChenn/ShangHangLun`**：根 LICENSE 为 MIT；`article.json` 1087 条、`formula.json` 338 首；README 标题“桂林古本伤寒杂病论”。
- **`JICio/tcm-3d`**：README 的代码 MIT + BodyParts3D CC BY 4.0 分列；LICENSE 正文 MIT 尾部明确说明 `public/models/**` 非 MIT；README 声明 362 穴 `reviewed:false`。
- **`galaxy-hzy/meridian-atlas`**：根 LICENSE AGPL-3.0；README 的许可与致谢段落明确 AGPL 范围、MakeHuman CC0、古籍原文例外。
- **`ChiryuhLii/my-TCM-textbook-website`**：README 版权归属段明确教材原文版权归中国中医药出版社、不属于 MIT；代码 MIT。
- **`keviness/...`**：README 写 MIT；API license null；树中实际含多来源数据和 PDF，无根 LICENSE 文件；因此不能把整个仓库视作统一 MIT。

### 4.3 未覆盖/不可保证

- 未穷尽 GitHub 全站；未登录做 code search；可能存在未被关键词命中的私有/小仓；star 与更新时间在变化。
- 没有对全部 332 张董氏图逐张做版权追踪，只做了抽样与项目级来源核验；仅凭抽样不能证明 332 张全部来自同一来源，但足以证明其**没有清楚的许可**且**非真人实拍**。
- 没有对 Kanripo 全部医家类文本做质量校勘；旧仓库 2016–2018 年推送，文本中存在异体字、夹注等，接入前需逐卷抽检。
- 所有项目均为学习用途，不构成医疗建议或法律意见；正式上线前，建议项目维护者保留许可页面快照、在 About/致谢中列明来源与改动，并对涉及医疗的内容加免责声明。

---

## 5. 给 lead 的一句话结论

**董氏奇穴：没有可用的开源真人定位图；`adishalev28/acupoints-app` 的图是无许可线描图且来源链不清，`bengdex/acu-cards` 是优秀的无许可文字自测库，均不应直接引用。新资源优先接 `LeeeChenn/ShangHangLun`（MIT，伤寒论 JSON + 338 方）和 Kanripo 醫家類（CC BY-SA 4.0，内经/灵枢/甲乙经/针灸问对）；JICio 可作为后续可选 3D 扩展（MIT 代码 + CC BY 4.0 模型），galaxy-hzy 仅在接受 AGPL 时考虑，bengdex 需先获作者授权。**
