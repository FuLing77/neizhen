#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Approximate 3D positions for Dongshi points on the Acu361 / Z-Anatomy body.
Anchor each Dongshi point to a nearby standard acupoint on the same model, plus a small offset (cm).
These remain schematic — Dongshi points are a separate system and are NOT part of Acu361.
The viewer will snap every marker to the nearest skin vertex at runtime.
"""
import json, os, collections

BASE = os.path.dirname(os.path.abspath(__file__))
ACU = os.path.join(BASE, "3d", "acu361")

d = json.load(open(os.path.join(BASE, "tmp", "dongshi.json"), encoding="utf-8"))
pts = json.load(open(os.path.join(ACU, "points.json"), encoding="utf-8"))["points"]

# standard point name -> world position in cm (left side or midline)
by_name = {}
for p in pts:
    if p["side"] in ("L", "M"):
        x = abs(p["pos"][0]) / 10.0
        by_name.setdefault(p["name_zh"], (x, p["pos"][1] / 10.0, p["pos"][2] / 10.0))

# id: (anchor standard point, offset cm [dx, dy, dz])
MAP = {
 # 11 手指
 "muxue": ("二间", [-0.5, 0.3, 0.5]),
 "fuke": ("少商", [0.0, 4.5, -1.2]),
 "huanchao": ("关冲", [0.0, 4.0, -1.5]),
 "zhiwu": ("少商", [0.0, 3.2, -1.3]),
 "wuhu": ("少商", [0.0, 2.0, 0.6]),
 "erjiaoming": ("中冲", [0.0, 4.5, -2.0]),
 # 22 手背/手掌
 "linggu": ("合谷", [0.0, 1.2, -0.2]),
 "dabai": ("三间", [0.0, 0.0, 0.0]),
 "zhongzi": ("劳宫", [2.4, 1.0, 0.0]),
 "zhongxian": ("劳宫", [1.8, 2.6, 0.0]),
 "zhongbai": ("中渚", [0.2, 1.5, -0.1]),
 "xiabai": ("中渚", [0.2, 4.2, -0.2]),
 "wanshun1": ("腕骨", [0.0, 0.2, -0.2]),
 "wanshun2": ("后溪", [-0.2, 0.5, -0.2]),
 "shoujie": ("少府", [0.0, 0.0, 0.0]),
 "tushui": ("鱼际", [0.0, 0.0, 0.2]),
 "sancha3": ("液门", [0.0, -0.3, -0.2]),
 # 33 前臂
 "huochuan": ("支沟", [0.0, 0.0, 0.0]),
 "huoling": ("支沟", [0.0, 3.6, -0.4]),
 "huofuhai": ("手三里", [0.0, 0.0, 0.0]),
 "xinmen": ("少海", [2.0, 0.8, -1.0]),
 "ganmen": ("支正", [0.3, 1.8, -0.1]),
 "changmen": ("支正", [0.2, -3.5, 0.5]),
 "shouwujin": ("支正", [0.2, 3.0, -0.2]),
 "shouqianjin": ("支正", [0.3, 6.0, -0.2]),
 # 44 上臂
 "jianzhong": ("肩髃", [2.5, -5.0, 0.0]),
 # 55 足趾/足底
 "huobao": ("厉兑", [0.0, 0.4, -0.5]),
 "shangliu": ("涌泉", [0.0, 0.1, -4.0]),
 # 66 足背
 "huoying": ("行间", [0.0, 1.3, 0.0]),
 "huozhu": ("太冲", [0.0, 0.0, 0.0]),
 "menjin": ("陷谷", [0.0, 0.0, 0.0]),
 "mudou": ("内庭", [1.2, 0.4, 0.2]),
 "muli": ("陷谷", [1.2, 0.8, -0.2]),
 # 77 小腿
 "yichong": ("悬钟", [0.0, 0.0, 2.0]),
 "erchong": ("悬钟", [0.0, 4.0, 2.0]),
 "sanchong": ("悬钟", [0.0, 8.0, 1.8]),
 "sihuashang": ("足三里", [0.0, 0.0, 0.0]),
 "sihuazhong": ("条口", [0.0, 0.0, 0.0]),
 "shenguan": ("阴陵泉", [0.2, -3.2, 2.0]),
 "dihuang": ("漏谷", [0.0, 0.0, 0.0]),
 "renhuang": ("三阴交", [0.0, 0.0, 0.0]),
 "waisanguan": ("阳陵泉", [0.0, -6.5, 0.5]),
 "zujinqian": ("外丘", [0.0, 0.5, 1.0]),
 "zuwujin": ("外丘", [0.0, -3.0, 1.0]),
 "qihu": ("昆仑", [0.0, 5.0, 2.5]),
 # 88 大腿
 "tongguan": ("伏兔", [0.0, 0.0, 0.0]),
 "tongshan": ("伏兔", [0.0, 3.0, 0.5]),
 "tongtian": ("伏兔", [0.0, 6.0, 0.8]),
 "tongshen": ("血海", [0.0, 0.0, 0.0]),
 "tongwei": ("血海", [0.0, 3.5, 0.3]),
 "tongbei": ("血海", [0.0, 7.0, 0.3]),
 "minghuang": ("血海", [0.0, 10.0, 0.0]),
 "tianhuang": ("血海", [0.0, 13.5, 0.0]),
 "qihuang": ("血海", [0.0, 6.5, 0.0]),
 "simashang": ("风市", [-0.5, 4.0, 3.8]),
 "simazhong": ("风市", [-0.5, 0.0, 3.8]),
 "simaxia": ("风市", [-0.5, -4.0, 3.8]),
 "zhongjiuli": ("风市", [0.0, 0.0, 0.0]),
 # 99 耳
 "erhuan": ("听宫", [0.0, 0.0, 0.0]),
 "erbei": ("瘈脉", [0.0, 0.0, 0.0]),
 # 1010 头面
 "zhenghui": ("百会", [0.0, 0.0, 0.0]),
 "zhenjing": ("攒竹", [-0.9, 0.4, 0.3]),
 "shuitong": ("地仓", [0.0, -1.2, 0.0]),
 "shuijin": ("地仓", [-1.0, -1.0, 0.2]),
 "biyi": ("迎香", [0.0, 0.8, 0.0]),
 # back / chest / abdomen
 "wuling": ("肝俞", [0.0, 2.0, -0.2]),
 "sanjin": ("膏肓", [0.0, 0.0, 0.0]),
 "chongxiao": ("腰阳关", [0.0, -1.0, 0.0]),
 "jinwu": ("天突", [0.0, 0.0, 0.0]),
 "weimaoqi": ("鸠尾", [0.0, 0.0, 0.0]),
}

out = {}
missing = []
for p in d["points"]:
    m = MAP.get(p["id"])
    if not m:
        missing.append((p["id"], p["name"])); continue
    anchor, off = m
    a = by_name.get(anchor)
    if not a:
        missing.append((p["id"], p["name"], 'anchor', anchor)); continue
    out[p["id"]] = [round(a[0] + off[0], 3), round(a[1] + off[1], 3), round(a[2] + off[2], 3)]

# special side overrides (only representative marker at midline)
sides = {"weimaoqi": 1}
js = "/* Dongshi schematic 3D anchors (cm) on the Acu361 body; NOT part of Acu361. */\n"
js += "window.DONGSHI3D = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
js += "window.DONGSHI3D_SIDES = " + json.dumps(sides, ensure_ascii=False) + ";\n"
open(os.path.join(BASE, "src", "data_dongshi3d.js"), "w", encoding="utf-8").write(js)
print("mapped", len(out), "of", len(d["points"]), "| missing:", missing)
print("sample:", {k: out[k] for k in list(out)[:5]})
