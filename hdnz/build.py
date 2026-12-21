#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Bundle src/* into dist/index.html (single shareable file) + PWA assets."""
import os, re, json, time

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
DIST = os.path.join(ROOT, "dist")
os.makedirs(DIST, exist_ok=True)

def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()

css = read(os.path.join(SRC, "style.css"))
_data_files = ["data_meridians.js", "data_regions_head.js", "data_regions_body.js", "data_tongqi.js", "data_diseases.js", "data_acu361.js", "data_acu361_models.js", "data_acupoint_info.js"]
for _opt in ["data_dongshi.js", "data_dongshi3d.js"]:
    if os.path.exists(os.path.join(SRC, _opt)):
        _data_files.append(_opt)
data = "\n".join(read(os.path.join(SRC, f)) for f in _data_files)
app = read(os.path.join(SRC, "app.js"))
viewer = read(os.path.join(SRC, "viewer.bundle.js")) if os.path.exists(os.path.join(SRC, "viewer.bundle.js")) else ""
tpl = read(os.path.join(SRC, "template.html"))

html = tpl.replace("/*__CSS__*/", css).replace("/*__DATA__*/", data).replace("/*__APP__*/", app).replace("/*__VIEWER__*/", viewer)
out = os.path.join(DIST, "index.html")
with open(out, "w", encoding="utf-8") as f:
    f.write(html)
print("wrote", out, len(html), "chars")

# standalone single file (no external manifest/icons -> clean when opened via file://)
standalone = html
for tag in [
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="apple-touch-icon" href="icon-180.png">',
    '<link rel="icon" href="icon.svg" type="image/svg+xml">',
]:
    standalone = standalone.replace(tag + "\n", "").replace(tag, "")
standalone_path = os.path.join(ROOT, "内针寻经.html")
with open(standalone_path, "w", encoding="utf-8") as f:
    f.write(standalone)
print("wrote", standalone_path, len(standalone), "chars")

manifest = {
    "name": "内针寻经 · 3D 经络与董氏奇穴",
    "short_name": "内针寻经",
    "description": "写实 3D 人体经络（Acu361 专家共识定位）、点穴识经，黄帝内针 63210 辨证，独立董氏奇穴分区。",
    "lang": "zh-CN",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "background_color": "#F5F0E6",
    "theme_color": "#F5F0E6",
    "orientation": "portrait",
    "icons": [
        {"src": "icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any"},
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}
    ]
}
with open(os.path.join(DIST, "manifest.webmanifest"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

sw = """const CACHE='nzx-__TS__';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
function put(req,resp){const copy=resp.clone();caches.open(CACHE).then(c=>c.put(req,copy));return resp;}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>put(e.request,r)).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>put(e.request,resp)).catch(()=>caches.match('./index.html'))));
});
"""
with open(os.path.join(DIST, "sw.js"), "w", encoding="utf-8") as f:
    f.write(sw.replace("__TS__", str(int(time.time()))))

# ---- icons (Pillow) ----
try:
    from PIL import Image, ImageDraw
    def icon(size):
        img = Image.new("RGB", (size, size), "#9C2B22")
        d = ImageDraw.Draw(img)
        s = size
        # cream rounded square inset
        pad = int(s * 0.12)
        d.rounded_rectangle([pad, pad, s - pad, s - pad], radius=int(s * 0.18), fill="#F5F0E6")
        # meridian: vertical line + 3 dots
        cx = s // 2
        d.line([(cx, int(s * 0.24)), (cx, int(s * 0.76))], fill="#9C2B22", width=max(2, s // 40))
        for i, y in enumerate([0.30, 0.50, 0.70]):
            r = s * (0.045 if i != 1 else 0.06)
            d.ellipse([cx - r, s * y - r, cx + r, s * y + r], fill="#9C2B22")
        # small gold dot
        r = s * 0.035
        d.ellipse([cx - r, s * 0.14 - r, cx + r, s * 0.14 + r], fill="#B8893B")
        img.save(os.path.join(DIST, f"icon-{size}.png"))
    icon(192); icon(512); icon(180)
except Exception as e:
    print("icon skipped:", e)

svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" rx="96" fill="#9C2B22"/>
<rect x="62" y="62" width="388" height="388" rx="72" fill="#F5F0E6"/>
<line x1="256" y1="128" x2="256" y2="384" stroke="#9C2B22" stroke-width="14" stroke-linecap="round"/>
<circle cx="256" cy="158" r="22" fill="#9C2B22"/>
<circle cx="256" cy="256" r="30" fill="#9C2B22"/>
<circle cx="256" cy="356" r="22" fill="#9C2B22"/>
<circle cx="256" cy="92" r="15" fill="#B8893B"/>
</svg>'''
with open(os.path.join(DIST, "icon.svg"), "w", encoding="utf-8") as f:
    f.write(svg)

with open(os.path.join(DIST, "robots.txt"), "w", encoding="utf-8") as f:
    f.write("User-agent: *\nDisallow: /\n")
print("dist ready:", os.listdir(DIST))
