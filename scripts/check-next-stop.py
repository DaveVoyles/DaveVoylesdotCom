#!/usr/bin/env python3
"""Gate: with the map on, no agent post or stop page is a dead end.

Run by check-content.sh. Usage: check-next-stop.py <posts-dir> <hugo.toml>
With params.guideMap on (plan 0009 D17) it builds the site beside the config
file, scheduled posts included, and fails when an agent post or a stop page has
no next-stop link. With the setting off it does nothing. Needs hugo and the
PaperMod submodule, like the site build.

It fails closed: an agent post whose page it cannot find is an error.
"""

import importlib.util
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(file))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


stop_fields = load("stop_fields", "check-stop-fields.py")
guide_map = load("guide_map", "check-guide-map.py")

LINK = re.compile(r"""<a\s[^>]*\bdata-next-link\b[^>]*\bhref=["']?[^"' >]""")


def address(path, fields):
    """Where Hugo puts a post: its url, or its slug or file name under posts/."""
    if fields.get("url"):
        return fields["url"].strip("/")
    return "posts/" + (fields.get("slug") or path.stem).lower()


def dead_ends(posts_dir, built):
    """Return (the pages with no next-stop link, the number of pages looked at)."""
    pages = [f"stops/{stop}" for stop in stop_fields.STOPS]
    for path in sorted(Path(posts_dir).rglob("*.md")):
        fields = stop_fields.top_level_fields(path.read_text(encoding="utf-8-sig")) or {}
        date = next((fields[k] for k in stop_fields.DATE_KEYS if fields.get(k)), "")
        # A draft is not built; a post before 2026 is not an agent post.
        if fields.get("draft", "").lower() == "true" or date[:4] < "2026":
            continue
        pages.append(address(path, fields))
    bad = []
    for page in pages:
        html = Path(built, page, "index.html")
        if not html.is_file():
            bad.append(f"{page}: no page was built")
        elif not LINK.search(html.read_text(encoding="utf-8")):
            bad.append(f"{page}: no next-stop link")
    return bad, len(pages)


def main(posts_dir, config):
    if not guide_map.is_on(Path(config).read_text(encoding="utf-8"), os.environ):
        print("OK:    next-stop links not checked, guide map is off")
        return 0
    with tempfile.TemporaryDirectory() as out:
        build = subprocess.run(
            ["hugo", "--quiet", "--source", str(Path(config).resolve().parent),
             "--destination", out, "--buildFuture", "--buildExpired"])
        if build.returncode:
            print("ERROR: the site did not build, so next-stop links were not checked",
                  file=sys.stderr)
            return 1
        bad, count = dead_ends(posts_dir, out)
    for message in bad:
        print(f"ERROR: {message}", file=sys.stderr)
    if not bad:
        print(f"OK:    every agent post and stop page has a next-stop link ({count} pages)")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:3]))
