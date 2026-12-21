#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Sync dist/ -> pwa/ with manifest.json (GitHub Pages friendly)."""
import io, os, shutil

WS = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(WS, "dist")
PWA = os.path.join(WS, "pwa")

if os.path.exists(PWA):
    shutil.rmtree(PWA)
shutil.copytree(DIST, PWA)

src = os.path.join(PWA, "manifest.webmanifest")
dst = os.path.join(PWA, "manifest.json")
if os.path.exists(src):
    shutil.move(src, dst)

p = os.path.join(PWA, "index.html")
s = io.open(p, encoding="utf-8").read().replace('href="manifest.webmanifest"', 'href="manifest.json"')
io.open(p, "w", encoding="utf-8").write(s)

p = os.path.join(PWA, "sw.js")
s = io.open(p, encoding="utf-8").read().replace("'./manifest.webmanifest'", "'./manifest.json'")
io.open(p, "w", encoding="utf-8").write(s)
print("pwa synced")
