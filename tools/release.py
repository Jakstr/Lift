#!/usr/bin/env python3
"""Lists the files the app needs offline and stamps a new version in sw.js and js/version.js. Run before every push."""
import datetime, hashlib, json, pathlib, re, zoneinfo
root = pathlib.Path(__file__).resolve().parent.parent
pats = ["index.html", "manifest.webmanifest", "css/*", "js/*", "data/*", "fonts/*", "icons/*", "img/t*"]
files = [p for pat in pats for p in sorted(root.glob(pat))]
ver = root / "js/version.js"
AT = re.compile(r"at:'.*?'")
h = hashlib.sha256()
for p in files:
    b = p.read_bytes()
    if p == ver:  # the time stamp itself is not a change
        b = AT.sub("at:''", b.decode(), count=1).encode()
    h.update(p.relative_to(root).as_posix().encode() + b)
core = ["./"] + [p.relative_to(root).as_posix() for p in files if p.name != "index.html"]
sw = root / "sw.js"
s = sw.read_text()
if f"VERSION='{h.hexdigest()[:10]}'" not in s:
    now = datetime.datetime.now(zoneinfo.ZoneInfo("Europe/Oslo")).isoformat(timespec="minutes")
    ver.write_text(AT.sub(f"at:'{now}'", ver.read_text(), count=1))
s = re.sub(r"const VERSION='.*?';", f"const VERSION='{h.hexdigest()[:10]}';", s, count=1)
s = re.sub(r"const CORE=\[.*?\];", lambda m: "const CORE=" + json.dumps(core, separators=(",", ":")) + ";", s, count=1, flags=re.S)
sw.write_text(s)
print(h.hexdigest()[:10], len(core), "files")
