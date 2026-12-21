#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build compact runtime data for Acu361:
  - src/data_acu361.js          points (cm) + meridian surface lines (cm) + meta
  - src/data_acu361_models.js   gzip+base64 skin.glb and garment.glb (embedded for offline single-file)
Source: https://github.com/Elwyn921/Acu361 (CC BY-SA 4.0 data; code MIT)
Body: Z-Anatomy (CC BY-SA 4.0) based on BodyParts3D (CC BY-SA 2.1 Japan)
"""
import json, os, gzip, base64, collections

BASE = os.path.dirname(os.path.abspath(__file__))
ACU = os.path.join(BASE, "3d", "acu361")
SRC = os.path.join(BASE, "src")

pts_doc = json.load(open(os.path.join(ACU, "points.json"), encoding="utf-8"))
mer_doc = json.load(open(os.path.join(ACU, "meridians.json"), encoding="utf-8"))
our = json.load(open(os.path.join(BASE, "tmp", "meridians.json"), encoding="utf-8"))
MAIN = ['LU','LI','ST','SP','HT','SI','BL','KI','PC','TE','GB','LR','CV','GV']
ours = {m['id']: m for m in our if m['id'] in MAIN}

# Acu361 uses WHO names. Our BL list order differs from WHO numbering, so match by name.
ALIAS = {("LI", "禾髎"): "口禾髎", ("BL", "膏肓俞"): "膏肓"}
by_name = collections.defaultdict(dict)
for p in pts_doc['points']:
    by_name[(p['meridian'], p['name_zh'])][p['side']] = p

points_out = {}
lines_out = {}
mismatch = []
for mid in MAIN:
    names = ours[mid]['points']
    pts = []
    for i, name in enumerate(names):
        target = ALIAS.get((mid, name), name)
        rec = by_name.get((mid, target))
        if not rec:
            mismatch.append((mid, name, 'missing'))
            pts.append([0, 0, 0]); continue
        side = 'M' if mid in ('CV', 'GV') else 'L'
        r = rec.get(side) or rec.get('L') or rec.get('M') or next(iter(rec.values()))
        pos = [round(v / 10.0, 4) for v in r['pos']]   # mm -> cm
        pts.append(pos)
    points_out[mid] = pts

    md = mer_doc['meridians'][mid]
    lk = 'M' if mid in ('CV', 'GV') else 'L'
    segs = []
    for seg in md['lines'][lk]:
        # drop the duplicate last point of each consecutive segment if any (keep all; harmless)
        segs.append([[round(c / 10.0, 4) for c in p] for p in seg['points']])
    lines_out[mid] = {"mirror": mid not in ('CV', 'GV'), "segs": segs}

meta = {
    "dataset": "Acu361", "version": pts_doc.get("version"), "title": "Acu361: precise, expert-consensus locations of the 361 WHO standard acupoints",
    "authors": ["Yuyue Zhang", "Timothy G. Reese", "Yang He", "Michael Zhu"],
    "lab": "Human Motion & Molecular Health Lab, Department of Statistics, Purdue University",
    "doi": "10.5281/zenodo.24448101", "url": "https://github.com/Elwyn921/Acu361", "site": "https://elwyn921.github.io/Acu361/",
    "license_data": "CC BY-SA 4.0", "license_code": "MIT",
    "body": "Z-Anatomy - The libre 3D atlas of anatomy (CC BY-SA 4.0), based on BodyParts3D - The Database Center for Life Science (CC BY-SA 2.1 Japan)",
    "changes": "本站把坐标由毫米换算为厘米，按本站经名顺序重排，并嵌入 skin/garment 用于离线 3D 展示；穴位与经线本身未改动。",
    "coords": "mm x toward body's left, y up, z anterior; converted to cm for the viewer"
}

js = "/* Acu361 data (CC BY-SA 4.0) — compact runtime copy for 内针寻经.\n"
js += "   Source: https://github.com/Elwyn921/Acu361 (DOI 10.5281/zenodo.24448101).\n"
js += "   Body: Z-Anatomy / BodyParts3D. Changes: mm->cm, reindexed to local meridian order. */\n"
js += "window.ACU361_META = " + json.dumps(meta, ensure_ascii=False) + ";\n"
js += "window.ACU361_POINTS = " + json.dumps(points_out, ensure_ascii=False, separators=(",", ":")) + ";\n"
js += "window.ACU361_LINES = " + json.dumps(lines_out, ensure_ascii=False, separators=(",", ":")) + ";\n"
open(os.path.join(SRC, "data_acu361.js"), "w", encoding="utf-8").write(js)

# models: gzip + base64
parts = []
for var, fname in [("ACU361_SKIN_GZ", "skin.glb"), ("ACU361_GARMENT_GZ", "garment.glb")]:
    raw = open(os.path.join(ACU, fname), "rb").read()
    gz = gzip.compress(raw, 9)
    parts.append(f"window.{var} = '{base64.b64encode(gz).decode('ascii')}';")
models_js = "/* Acu361 display meshes (skin.glb, garment.glb) gzip+base64 for offline embedding.\n"
models_js += "   Geometry: Z-Anatomy (CC BY-SA 4.0), based on BodyParts3D (CC BY-SA 2.1 Japan); modified for Acu361.\n"
models_js += "   Garment: display garment made by Acu361 lab, CC BY-SA 4.0. */\n" + "\n".join(parts) + "\n"
open(os.path.join(SRC, "data_acu361_models.js"), "w", encoding="utf-8").write(models_js)

print("points:", sum(len(v) for v in points_out.values()), "| meridians:", len(lines_out), "| line samples:", sum(len(s) for v in lines_out.values() for s in v['segs']))
print("mismatches:", len(mismatch))
for x in mismatch[:20]: print('  ', x)
print("data_acu361.js bytes", os.path.getsize(os.path.join(SRC, "data_acu361.js")), "| models bytes", os.path.getsize(os.path.join(SRC, "data_acu361_models.js")))
