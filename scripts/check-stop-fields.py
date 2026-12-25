#!/usr/bin/env python3
"""Gate: every agent post (dated 2026 or later) records its place on the line.

Run by check-content.sh. Usage: check-stop-fields.py <posts-dir> [<static-dir>]
With a static dir, an agent post must also use its drawn cover and share image.
Field names and values are documented in docs/authoring-guide.md.

It fails closed: a post whose date it cannot read is an error. Plain Python,
no tomllib, because the runner's Python may be 3.9.
"""

import re
import sys
from pathlib import Path

STOPS = ("meet", "brief", "remember", "equip", "delegate", "check", "control", "run")
KINDS = ("guide", "story")
OBJECT = re.compile(r"[a-z]+(-[a-z]+)?")
# The keys Hugo takes a post's date from, in its order.
DATE_KEYS = ("date", "publishdate", "pubdate", "published", "lastmod", "modified")
# A TOML string or comment. Group 1 is a multi-line string.
TOML_TOKEN = re.compile(
    r'''("""(?:\\[\s\S]|[^\\])*?"""(?!")|\'\'\'[\s\S]*?\'\'\'(?!\'))'''
    r'''|"(?:\\.|[^"\\\n])*"|\'[^\'\n]*\'|#[^\n]*''')
TOML_TABLE = re.compile(r"""\s*\[\[?[\w."' -]+\]\]?\s*(#.*)?$""")


def top_level_fields(text):
    """Top-level keys, lowercased, of TOML (+++) or YAML (---) front matter.

    Returns None when there is no such closed block. Keys under a TOML [table]
    or indented under a YAML parent are not top level.
    """
    fence, _, body = text.lstrip().partition("\n")
    fence = fence.rstrip()
    sep = {"+++": "=", "---": ":"}.get(fence)
    if not sep:
        return None
    if sep == "=":
        body = TOML_TOKEN.sub(lambda m: '""' if m[1] else m[0], body)
    fields = {}
    in_table = False
    indent = None
    for line in body.split("\n"):
        if line.strip() == fence:
            return fields
        if sep == "=":
            in_table = in_table or bool(TOML_TABLE.match(line))
        elif indent is None and line.strip() and not line.lstrip().startswith("#"):
            indent = line[:len(line) - len(line.lstrip())]
        m = re.match(rf"""(\s*)(["']?)([\w-]+)\2\s*{sep}\s*(.*)$""", line)
        if m and not in_table and (sep == "=" or m[1] == indent):
            value = m[4].strip()
            quoted = re.match(r"""(["'])(.*?)\1""", value)
            fields[m[3].lower()] = quoted[2] if quoted else value.split("#")[0].strip()
    return None


def cover_fields(text):
    """The keys of the [cover] table (TOML) or the cover mapping (YAML)."""
    toml = text.lstrip().startswith("+++")
    start = r"\s*\[cover\]\s*(#.*)?$" if toml else r"cover:\s*(#.*)?$"
    fields, inside = {}, False
    for line in text.lstrip().split("\n")[1:]:
        if line.strip() == ("+++" if toml else "---"):
            break
        if re.match(start, line):
            inside = True
        elif inside and (TOML_TABLE.match(line) if toml else re.match(r"\S", line)):
            inside = False
        elif inside:
            m = re.match(r"""\s*([\w-]+)\s*[=:]\s*(["']?)(.*?)\2\s*(?:#.*)?$""", line)
            if m:
                fields[m[1].lower()] = m[3]
    return fields


def cover_errors(path, text, static_dir):
    """An agent post's [cover] names its own two drawn files, and no other picture."""
    cover = cover_fields(text)
    errors = []
    for key, suffix in (("image", "-drawn.svg"), ("social", "-drawn-social.png")):
        want = f"/images/posts/{path.stem}{suffix}"
        if cover.get(key) != want:
            errors.append(f'cover.{key} must be "{want}" in {path}: '
                          f"node scripts/render-covers.mjs {path.stem}")
        elif not Path(static_dir, want.lstrip("/")).is_file():
            errors.append(f"cover file {want} is missing for {path}")
    errors += [f"cover.{key} would show another picture than the drawn cover, in {path}"
               for key in ("mobile", "still", "mobile_still") if key in cover]
    return errors


def check(posts_dir, static_dir=None):
    """Return (error messages, number of agent posts)."""
    errors = []
    objects, guides = {}, {}
    count = 0
    for path in sorted(Path(posts_dir).rglob("*.md")):
        text = path.read_text(encoding="utf-8-sig")
        fields = top_level_fields(text)
        # A bare title is a test stub, not a post: nothing to date or publish.
        if fields is not None and set(fields) <= {"title"}:
            continue
        fields = fields or {}
        # The pinned Hugo stops the build on this key, whatever the post's date.
        if "kind" in fields:
            errors.append(f"'kind' is reserved by Hugo, use post_kind, in {path}")
        date = next((fields[k] for k in DATE_KEYS if fields.get(k)), "")
        year = re.match(r"(\d{4})-", date)
        if not year:
            errors.append(f"cannot determine the date of {path} "
                          "(TOML or YAML front matter with date = YYYY-MM-DD)")
            continue
        if int(year[1]) < 2026:
            continue
        count += 1
        if static_dir is not None:
            errors += cover_errors(path, text, static_dir)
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
    return errors, count


def main(posts_dir, static_dir=None):
    errors, count = check(posts_dir, static_dir)
    for message in errors:
        print(f"ERROR: {message}", file=sys.stderr)
    if not errors:
        what = "stop, post_kind and cover_object" + (", drawn covers" if static_dir else "")
        print(f"OK:    {what} ({count} agent posts)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:3]))
