#!/usr/bin/env python3
"""Build the folder that gets published to GitHub Pages.

Copies the pages plus only the files those pages use, so full-size original
photos stay in the repository without being published. Stops the deployment if
a page uses a file that does not exist, or if the site gets too big.

Style and script links get a version, such as css/site.css?v=1a2b3c4d, so a
browser never shows a new page with an old saved style file.

Usage: python3 .github/build_site.py [output folder, default _site]
"""
import hashlib
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "_site").resolve()
MAX_MB = 500  # GitHub Pages allows 1 GB

ATTR = re.compile(r'\b(?:src|href|poster|data-full)\s*=\s*"([^"]*)"|\b(?:src|href|poster|data-full)\s*=\s*\'([^\']*)\'')
SRCSET = re.compile(r'\bsrcset\s*=\s*"([^"]*)"')
CSS_URL = re.compile(r'url\(\s*["\']?([^"\')]+)["\']?\s*\)')
ASSET = re.compile(r'(\b(?:src|href)=")((?:css|js|lib)/[^"?#]+\.(?:css|js))"')
META = re.compile(r'<meta[^>]+content="(https://blissliving\.uk/[^"]+\.(?:jpe?g|png|webp))"')


def links_in(path):
    text = re.sub(r"<!--.*?-->", "", path.read_text(encoding="utf-8"), flags=re.S)
    if path.suffix == ".html":
        for a, b in ATTR.findall(text):
            yield a or b
        for value in SRCSET.findall(text):
            for part in value.split(","):
                if part.strip():
                    yield part.split()[0]
        for value in META.findall(text):
            yield urlsplit(value).path
    yield from CSS_URL.findall(text)


def find(link, page):
    """Return the file a local link points to, None if external, or raise."""
    parts = urlsplit(link.strip())
    if parts.scheme or parts.netloc or not parts.path or "${" in link:
        return None
    path = unquote(parts.path)
    target = (ROOT / path.lstrip("/")) if path.startswith("/") else (page.parent / path)
    if path == "/":
        target = ROOT / "index.html"
    for option in (target, target.with_name(target.name + ".html")):
        if option.is_file():
            # exact-case check: the live server is case sensitive
            if option.name in {p.name for p in option.parent.iterdir()}:
                return option.resolve()
    raise FileNotFoundError


def with_versions(page):
    """The page's HTML, with a version taken from each file's contents."""
    def stamp(m):
        version = hashlib.sha256((ROOT / m[2]).read_bytes()).hexdigest()[:8]
        return f'{m[1]}{m[2]}?v={version}"'
    return ASSET.sub(stamp, page.read_text(encoding="utf-8"))


def main():
    queue = [p for ext in ("html", "txt", "xml") for p in sorted(ROOT.glob(f"*.{ext}"))]
    queue.append(ROOT / "CNAME")
    publish, missing = set(), []
    while queue:
        item = queue.pop()
        if item in publish:
            continue
        publish.add(item)
        if item.suffix not in (".html", ".css"):
            continue
        for link in links_in(item):
            try:
                target = find(link, item)
            except FileNotFoundError:
                missing.append(f"{item.relative_to(ROOT)} uses {link}")
                continue
            if target:
                queue.append(target)

    if missing:
        sys.exit("Not publishing, these files are missing:\n  " + "\n  ".join(sorted(set(missing))))
    size = sum(p.stat().st_size for p in publish) / 1e6
    if size > MAX_MB:
        big = sorted(publish, key=lambda p: -p.stat().st_size)[:10]
        sys.exit(f"Not publishing, the site is {size:.0f} MB (limit {MAX_MB} MB). Biggest files:\n  "
                 + "\n  ".join(f"{p.stat().st_size / 1e6:.1f} MB {p.relative_to(ROOT)}" for p in big))

    if OUT.exists():
        shutil.rmtree(OUT)
    for source in publish:
        target = OUT / source.relative_to(ROOT)
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix == ".html":
            target.write_text(with_versions(source), encoding="utf-8")
        else:
            shutil.copyfile(source, target)
    print(f"Site ready: {len(publish)} files, {size:.1f} MB")


if __name__ == "__main__":
    main()
