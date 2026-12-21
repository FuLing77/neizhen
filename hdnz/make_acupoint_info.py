#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build per-acupoint locating/symptom info from GuanXue (观穴)
   Source: https://github.com/aicuc/3d-acupoint-atlas (MIT License)
   Data: data/acupoint-atlas.json (363 points; 150 of our 361 have detailed locating methods)
   Only the text fields needed by the 3D info card are kept.
"""
import json, os

BASE = os.path.dirname(os.path.abspath(__file__))
g = json.load(open(os.path.join(BASE, "3d", "guanxue", "acupoint-atlas.json"), encoding="utf-8"))
ours = json.load(open(os.path.join(BASE, "tmp", "meridians.json"), encoding="utf-8"))
MAIN = ['LU','LI','ST','SP','HT','SI','BL','KI','PC','TE','GB','LR','CV','GV']
ours = {m['id']: m for m in ours if m['id'] in MAIN}
ALIAS = {"禾髎": "口禾髎", "膏肓俞": "膏肓"}

info = {}
for p in g['acupoints']:
    key_chan = p['channel']
    if key_chan not in ours:
        continue
    name = p['name']
    # reverse alias: GuanXue name -> our name
    our_name = next((k for k, v in ALIAS.items() if v == name and k in ours[key_chan]['points']), name)
    if our_name not in ours[key_chan]['points']:
        continue
    rec = {}
    if p.get('specialTag'):
        rec['specialTag'] = p['specialTag']
    if p.get('location'):
        rec['location'] = p['location']
    if p.get('symptoms'):
        rec['symptoms'] = p['symptoms'].split()
    loc = p.get('locating')
    if isinstance(loc, dict):
        l2 = {k: loc.get(k) for k in ['posture', 'locate', 'renji', 'caution', 'guideFormula'] if loc.get(k)}
        if l2:
            rec['locating'] = l2
    info[key_chan + ':' + our_name] = rec

out = "/* 取穴法 / 传统主治关键词 — 观穴 GuanXue (MIT License)\n"
out += "   Source: https://github.com/aicuc/3d-acupoint-atlas  (data/acupoint-atlas.json)\n"
out += "   Copyright (c) 2026 aicuc & GuanXue Contributors. Licensed under MIT; see GUANXUE-LICENSE.txt.\n"
out += "   仅截取本站 361 穴对应的 location / symptoms / specialTag / locating 文本；未改文字。 */\n"
out += "window.ACUPOINT_INFO = " + json.dumps(info, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(os.path.join(BASE, "src", "data_acupoint_info.js"), "w", encoding="utf-8").write(out)

n_loc = sum(1 for v in info.values() if v.get('locating'))
print("mapped", len(info), "of 361 | with locating", n_loc, "| with symptoms", sum(1 for v in info.values() if v.get('symptoms')))
print("size", os.path.getsize(os.path.join(BASE, "src", "data_acupoint_info.js")))
missing = [k for m in MAIN for k in [m + ':' + n for n in ours[m]['points']] if k not in info]
print("missing", missing)
