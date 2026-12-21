#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Merge extracted disease JSON files into src/data_diseases.js."""
import glob, io, json, os, re

BASE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(BASE, "src")
FILES = sorted(glob.glob(os.path.join(BASE, "books", "diseases_*.json")))

MER = {
    "LU": "手太阴肺经", "LI": "手阳明大肠经", "ST": "足阳明胃经", "SP": "足太阴脾经",
    "HT": "手少阴心经", "SI": "手太阳小肠经", "BL": "足太阳膀胱经", "KI": "足少阴肾经",
    "PC": "手厥阴心包经", "TE": "手少阳三焦经", "GB": "足少阳胆经", "LR": "足厥阴肝经",
    "CV": "任脉", "GV": "督脉", "DAI": "带脉", "CHONG": "冲脉",
}
CAT_ORDER = ["头面五官", "颈肩腰背", "四肢关节", "皮肤", "内科", "妇科", "男科", "二阴", "其他"]

rows = []
for f in FILES:
    try:
        data = json.load(open(f, encoding="utf-8"))
    except Exception as e:
        print("skip", f, e)
        continue
    print("load", os.path.basename(f), len(data))
    rows.extend(data)

# normalize
RULES = [
    ('膝', 'knee'), ('踝', 'ankle'), ('腕', 'wrist'), ('肘', 'elbow'), ('肩', 'shoulder'),
    ('颈', 'neck'), ('项', 'nape'), ('腰骶', 'sacrum'), ('腰', 'lumbar'),
    ('足跟', 'heel'), ('足底', 'sole'), ('胁', 'hypochondrium'), ('乳', 'breast'),
    ('小腹', 'lower_abdomen'), ('少腹', 'lower_abdomen'), ('胃', 'epigastrium'),
    ('腹', 'epigastrium'), ('眼', 'eye'), ('耳', 'ear'), ('鼻', 'nose'),
    ('牙', 'teeth'), ('咽', 'throat'), ('舌', 'tongue'), ('阴', 'genitalia'),
    ('尿道', 'urethra'), ('肛', 'anus'), ('头', 'head')
]
for d in rows:
    pts = []
    for p in (d.get('points') or []):
        p = re.sub(r'[（(].*?[）)]', '', str(p)).strip()
        if p and p not in pts:
            pts.append(p)
    d['points'] = pts
    if not d.get('region'):
        nm = (d.get('name') or '') + (d.get('symptom') or '')
        for k, v in RULES:
            if k in nm:
                d['region'] = [v]
                break
    ids = [x for x in (d.get("meridianIds") or []) if x in MER]
    if ids:
        d["meridians"] = [MER[x] for x in ids]
    d["meridianIds"] = ids
    if not isinstance(d.get("alias"), list):
        d["alias"] = []
    if not isinstance(d.get("points"), list):
        d["points"] = []
    if not isinstance(d.get("region"), list):
        d["region"] = []
    d["cat"] = d.get("cat") or "其他"
    if d["cat"] not in CAT_ORDER:
        d["cat"] = "其他"
    if not d.get("id"):
        d["id"] = "d" + str(len(rows))

# dedupe by name, keep richer
by_name = {}
for d in rows:
    key = (d.get("name") or "").strip()
    if not key:
        continue
    if key not in by_name:
        by_name[key] = d
    else:
        a, b = by_name[key], d
        score = lambda x: len(x.get("points") or []) * 2 + len(x.get("formula") or "") + len(x.get("symptom") or "")
        if score(b) > score(a):
            b["alias"] = sorted(set((a.get("alias") or []) + (b.get("alias") or [])))
            by_name[key] = b
        else:
            a["alias"] = sorted(set((a.get("alias") or []) + (b.get("alias") or [])))

out = list(by_name.values())
out.sort(key=lambda d: (CAT_ORDER.index(d["cat"]), d.get("name") or ""))

with open(os.path.join(SRC, "data_diseases.js"), "w", encoding="utf-8") as fh:
    fh.write("/* 内针寻经 · 病症库（由 books/diseases_*.json 自动合并生成） */\n")
    fh.write("window.DISEASES = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")

print("merged", len(out), "diseases ->", os.path.join(SRC, "data_diseases.js"))
from collections import Counter
print(Counter(d["cat"] for d in out))
