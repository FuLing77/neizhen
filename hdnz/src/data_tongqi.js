/* ============================================================
   内针寻经 · 数据层 5：同气配穴表
   出处：《黄帝内针 用针指南》五、案例分析（图示）
   每个部位 × 六经 → 手穴 / 足穴一对，左取右、右取左。
   ============================================================ */
window.TONGQI = {
  head: {
    name: '头面', src: '《用针指南》1. 头痛',
    rows: [
      { yy: '太阳', hand: ['SI', '后溪'], foot: ['BL', '昆仑'] },
      { yy: '少阳', hand: ['TE', '中渚'], foot: ['GB', '足临泣'] },
      { yy: '阳明', hand: ['LI', '合谷'], foot: ['ST', '陷谷'] },
      { yy: '厥阴', hand: ['PC', '劳宫'], foot: ['LR', '太冲'] }
    ]
  },
  neck: {
    name: '颈项', src: '《用针指南》2. 颈项不适',
    rows: [
      { yy: '太阳', hand: ['SI', '支正'], foot: ['BL', '跗阳'] },
      { yy: '少阳', hand: ['TE', '阳池'], foot: ['GB', '丘墟'] },
      { yy: '阳明', hand: ['LI', '阳溪'], foot: ['ST', '解溪'] },
      { yy: '任脉', hand: ['LU', '列缺'], foot: ['KI', '照海'] },
      { yy: '督脉', hand: ['SI', '后溪'], foot: ['BL', '申脉'] }
    ]
  },
  throat: {
    name: '咽喉', src: '《用针指南》4. 咽痛、咽痒',
    rows: [
      { yy: '任脉', hand: ['LU', '列缺'], foot: ['KI', '照海'] },
      { yy: '阳明', hand: ['LI', '阳溪'], foot: ['ST', '解溪'] }
    ]
  },
  chest: {
    name: '胸', src: '《用针指南》3. 胸闷',
    rows: [
      { yy: '厥阴', hand: ['PC', '内关'], foot: ['SP', '三阴交'], note: '书中足侧取三阴交' },
      { yy: '少阴', hand: ['HT', '通里'], foot: ['SP', '三阴交'], note: '书中足侧取三阴交' },
      { yy: '任脉', hand: ['LU', '列缺'], foot: ['KI', '照海'] },
      { yy: '阳明', hand: ['LI', '偏历'], foot: ['ST', '下巨虚'] }
    ]
  },
  shoulder: {
    name: '肩', src: '《用针指南》5. 肩膀酸痛',
    rows: [
      { yy: '太阳', hand: ['SI', '支正'], foot: ['BL', '跗阳'] },
      { yy: '少阳', hand: ['TE', '外关'], foot: ['GB', '悬钟'] },
      { yy: '阳明', hand: ['LI', '偏历'], foot: ['ST', '下巨虚'] },
      { yy: '太阴', hand: ['LU', '经渠'], foot: ['SP', '三阴交'], note: '书中足侧取三阴交' },
      { yy: '厥阴', hand: ['PC', '内关'], foot: ['SP', '三阴交'], note: '书中足侧取三阴交' },
      { yy: '少阴', hand: ['HT', '通里'], foot: ['SP', '三阴交'], note: '书中足侧取三阴交' }
    ]
  },
  abdomen: {
    name: '腹胀（鸠尾—神阙）', src: '《用针指南》6. 腹胀',
    rows: [
      { yy: '阳明', hand: ['LI', '曲池'], foot: ['ST', '足三里'] },
      { yy: '少阳', hand: ['TE', '天井'], foot: ['GB', '阳陵泉'] },
      { yy: '太阳', hand: ['SI', '小海'], foot: ['BL', '委中'] },
      { yy: '太阴', hand: ['LU', '尺泽'], foot: ['SP', '阴陵泉'] },
      { yy: '厥阴', hand: ['PC', '曲泽'], foot: ['LR', '曲泉'] },
      { yy: '少阴', hand: ['HT', '少海'], foot: ['KI', '阴谷'] },
      { yy: '任脉', hand: ['LU', '列缺'], foot: ['KI', '照海'] }
    ]
  },
  waist: {
    name: '腰', src: '《用针指南》7. 腰痛',
    rows: [
      { yy: '太阳', hand: ['SI', '小海'], foot: ['BL', '委中'] },
      { yy: '少阳', hand: ['TE', '天井'], foot: ['GB', '阳陵泉'] },
      { yy: '督脉', hand: ['SI', '后溪'], foot: ['BL', '申脉'] }
    ]
  },
  lower_abdomen: {
    name: '小腹', src: '《用针指南》8. 小腹疼痛',
    rows: [
      { yy: '少阴', hand: ['HT', '通里'], foot: ['KI', '太溪'] },
      { yy: '厥阴', hand: ['PC', '大陵'], foot: ['LR', '中封'] },
      { yy: '太阴', hand: ['LU', '太渊'], foot: ['SP', '商丘'] },
      { yy: '阳明', hand: ['LI', '阳溪'], foot: ['ST', '解溪'] },
      { yy: '少阳', hand: ['TE', '阳池'], foot: ['GB', '丘墟'] },
      { yy: '任脉', hand: ['LU', '列缺'], foot: ['KI', '照海'] }
    ]
  },
  elbow: {
    name: '肘', src: '《用针指南》11. 肘关节疼痛',
    rows: [
      { yy: '阳明', hand: ['LI', '曲池'], foot: ['ST', '足三里'] },
      { yy: '少阳', hand: ['TE', '天井'], foot: ['GB', '阳陵泉'] },
      { yy: '太阳', hand: ['SI', '小海'], foot: ['BL', '委中'] },
      { yy: '太阴', hand: ['LU', '尺泽'], foot: ['SP', '阴陵泉'] },
      { yy: '厥阴', hand: ['PC', '曲泽'], foot: ['LR', '曲泉'] },
      { yy: '少阴', hand: ['HT', '少海'], foot: ['KI', '阴谷'] }
    ]
  },
  wrist: {
    name: '腕', src: '《用针指南》12. 腕关节疼痛',
    rows: [
      { yy: '阳明', hand: ['LI', '阳溪'], foot: ['ST', '解溪'] },
      { yy: '少阳', hand: ['TE', '阳池'], foot: ['GB', '丘墟'] },
      { yy: '太阳', hand: ['SI', '阳谷'], foot: ['BL', '昆仑'] },
      { yy: '太阴', hand: ['LU', '太渊'], foot: ['SP', '商丘'] },
      { yy: '厥阴', hand: ['PC', '大陵'], foot: ['LR', '中封'] },
      { yy: '少阴', hand: ['HT', '神门'], foot: ['KI', '太溪'] }
    ]
  },
  knee: {
    name: '膝', src: '《用针指南》9. 膝关节疼痛',
    rows: [
      { yy: '阳明', hand: ['LI', '曲池'], foot: ['ST', '足三里'] },
      { yy: '少阳', hand: ['TE', '天井'], foot: ['GB', '阳陵泉'] },
      { yy: '太阳', hand: ['SI', '小海'], foot: ['BL', '委中'] },
      { yy: '太阴', hand: ['LU', '尺泽'], foot: ['SP', '阴陵泉'] },
      { yy: '厥阴', hand: ['PC', '曲泽'], foot: ['LR', '曲泉'] },
      { yy: '少阴', hand: ['HT', '少海'], foot: ['KI', '阴谷'] }
    ]
  },
  ankle: {
    name: '踝', src: '《用针指南》10. 踝关节疼痛',
    rows: [
      { yy: '阳明', hand: ['LI', '阳溪'], foot: ['ST', '解溪'] },
      { yy: '少阳', hand: ['TE', '阳池'], foot: ['GB', '丘墟'] },
      { yy: '太阳', hand: ['SI', '阳谷'], foot: ['BL', '昆仑'] },
      { yy: '太阴', hand: ['LU', '太渊'], foot: ['SP', '商丘'] },
      { yy: '厥阴', hand: ['PC', '大陵'], foot: ['LR', '中封'] },
      { yy: '少阴', hand: ['HT', '神门'], foot: ['KI', '太溪'] }
    ]
  }
};
window.TQ_ORDER = ['head', 'neck', 'throat', 'chest', 'shoulder', 'abdomen', 'waist', 'lower_abdomen', 'elbow', 'wrist', 'knee', 'ankle'];
