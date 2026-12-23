#!/usr/bin/env python3
"""Lists the files the app needs offline and stamps a new version in sw.js. Run before every push."""
import hashlib, json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
pats = ["index.html", "manifest.webmanifest", "css/*", "js/*", "data/*", "fonts/*", "icons/*", "img/t*"]
files = [p for pat in pats for p in sorted(root.glob(pat))]
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(root).as_posix().encode() + p.read_bytes())
core = ["./"] + [p.relative_to(root).as_posix() for p in files if p.name != "index.html"]
sw = root / "sw.js"
s = sw.read_text()
s = re.sub(r"const VERSION='.*?';", f"const VERSION='{h.hexdigest()[:10]}';", s, count=1)
s = re.sub(r"const CORE=\[.*?\];", lambda m: "const CORE=" + json.dumps(core, separators=(",", ":")) + ";", s, count=1, flags=re.S)
sw.write_text(s)
print(h.hexdigest()[:10], len(core), "files")
