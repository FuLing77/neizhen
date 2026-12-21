#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Deploy the PWA to GitHub Pages via the REST API (urllib, system CA)."""
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request

TOKEN = os.environ.get("GH_TOKEN", "").strip()
if not TOKEN:
    print("ERROR: GH_TOKEN not set", file=sys.stderr)
    sys.exit(2)

API = "https://api.github.com"
UA = "neizhen-deploy/1.0"
REPO = os.environ.get("GH_REPO", "neizhen").strip()
DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "pwa")

H = {
    "Authorization": "Bearer " + TOKEN,
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": UA,
    "Content-Type": "application/json",
}


def call(method, path, body=None):
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method, headers=H)
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            raw = resp.read()
            return resp.status, (json.loads(raw) if raw else {})
    except urllib.error.HTTPError as e:
        raw = e.read()
        try:
            j = json.loads(raw) if raw else {}
        except Exception:
            j = {"raw": raw.decode("utf-8", "replace")[:500]}
        return e.code, j


def must(method, path, body=None):
    st, j = call(method, path, body)
    if st >= 400:
        print(f"ERROR {method} {path}: {st} {json.dumps(j, ensure_ascii=False)[:600]}", file=sys.stderr)
        sys.exit(1)
    return j


me = must("GET", "/user")
login = me["login"]
print("login:", login)
print("name:", me.get("name"), "| email:", me.get("email"))

st, repo = call("GET", f"/repos/{login}/{REPO}")
if st == 404:
    repo = must("POST", "/user/repos", {
        "name": REPO,
        "description": "内针寻经 · 按部位查经络（63210）",
        "homepage": f"https://{login}.github.io/{REPO}/",
        "public": True,
        "auto_init": True,
        "has_issues": False,
        "has_wiki": False,
    })
    print("repo created")
else:
    must("GET", f"/repos/{login}/{REPO}")
    print("repo exists")

info = must("GET", f"/repos/{login}/{REPO}")
branch = info.get("default_branch", "main")

files = []
for root, dirs, fs in os.walk(DIST):
    for f in fs:
        full = os.path.join(root, f)
        rel = os.path.relpath(full, DIST).replace("\\", "/")
        files.append((rel, full))
files.sort()

for rel, full in files:
    data = open(full, "rb").read()
    body = {"message": f"deploy: {rel}", "content": base64.b64encode(data).decode(), "branch": branch}
    st, cur = call("GET", f"/repos/{login}/{REPO}/contents/{rel}?ref={branch}")
    if st == 200 and isinstance(cur, dict) and cur.get("sha"):
        body["sha"] = cur["sha"]
    must("PUT", f"/repos/{login}/{REPO}/contents/{rel}", body)
    print("uploaded", rel, len(data))

src = {"source": {"branch": branch, "path": "/"}}
st, pg = call("POST", f"/repos/{login}/{REPO}/pages", src)
if st == 409:
    st, pg = call("PUT", f"/repos/{login}/{REPO}/pages", src)
if st >= 400:
    print("ERROR pages:", st, json.dumps(pg, ensure_ascii=False)[:600], file=sys.stderr)
    # still print repo URL
else:
    print("pages enabled:", st)

call("POST", f"/repos/{login}/{REPO}/pages/builds")

url = f"https://{login}.github.io/{REPO}/"
for i in range(40):
    time.sleep(6)
    st, p = call("GET", f"/repos/{login}/{REPO}/pages")
    if st != 200:
        continue
    print(f"[{i}] status={p.get('status')} url={p.get('html_url')}")
    if p.get("status") == "built":
        url = p.get("html_url") or url
        break
    if p.get("status") == "errored":
        print("PAGES BUILD ERRORED", json.dumps(p, ensure_ascii=False)[:500], file=sys.stderr)
        break

print("PAGES_URL:", url)
