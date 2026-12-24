#!/usr/bin/env python3
"""Gate: every agent post (dated 2026 or later) records its place on the line.

Run by check-content.sh. Usage: check-stop-fields.py <posts-dir>
Field names and values are documented in docs/authoring-guide.md.
"""

import re
import sys
from pathlib import Path

STOPS = ("meet", "brief", "remember", "equip", "delegate", "check", "control", "run")
KINDS = ("guide", "story")
OBJECT = re.compile(r"[a-z]+(-[a-z]+)?")


def top_level_fields(text):
    """Top-level scalar keys of TOML (+++) or YAML (---) front matter.

    Keys under a TOML [table] or indented under a YAML parent are not top level.
    """
    lines = text.splitlines()
    fence = lines[0].strip() if lines else ""
    sep = {"+++": "=", "---": ":"}.get(fence)
    fields = {}
    if not sep:
        return fields
    for line in lines[1:]:
        if line.strip() == fence:
            break
        if sep == "=" and re.match(r"\s*\[\[?[\w.\"' -]+\]\]?\s*(#.*)?$", line):
            break
        m = re.match(rf"([A-Za-z_]+)\s*{sep}\s*(.*)$", line)
        if m:
            value = m[2].strip()
            quoted = re.match(r"""(["'])(.*?)\1""", value)
            fields[m[1]] = quoted[2] if quoted else value.split("#")[0].strip()
    return fields


def main(posts_dir):
    errors = []
    objects, guides = {}, {}
    count = 0
    for path in sorted(Path(posts_dir).rglob("*.md")):
        fields = top_level_fields(path.read_text(encoding="utf-8-sig"))
        # The pinned Hugo stops the build on this key, whatever the post's date.
        if "kind" in fields:
            errors.append(f"'kind' is reserved by Hugo, use post_kind, in {path}")
        if fields.get("date", "")[:4] < "2026":
            continue
        count += 1
        stop, kind, obj = (fields.get(k, "") for k in ("stop", "post_kind", "cover_object"))
        for name, value in (("stop", stop), ("post_kind", kind), ("cover_object", obj)):
            if not value:
                errors.append(f"{name} is missing in {path}")
        if stop and stop not in STOPS:
            errors.append(f"stop '{stop}' is not one of {', '.join(STOPS)} in {path}")
        if kind and kind not in KINDS:
            errors.append(f"post_kind '{kind}' is not one of {', '.join(KINDS)} in {path}")
        if obj:
            if not OBJECT.fullmatch(obj):
                errors.append(f"cover_object '{obj}' must be lowercase, one word "
                              f"or two joined by a hyphen, in {path}")
            if obj in objects:
                errors.append(f"cover_object '{obj}' used twice: {objects[obj]} and {path}")
            objects.setdefault(obj, path)
        if kind == "guide" and stop in STOPS:
            if stop in guides:
                errors.append(f"second guide at stop '{stop}': {guides[stop]} and {path}")
            guides.setdefault(stop, path)

    for message in errors:
        print(f"ERROR: {message}", file=sys.stderr)
    if not errors:
        print(f"OK:    stop, post_kind and cover_object ({count} agent posts)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
