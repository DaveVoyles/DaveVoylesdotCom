#!/usr/bin/env python3
"""Gate: every agent post (dated 2026 or later) records its place on the line.

Run by check-content.sh.
Usage: check-stop-fields.py <posts-dir> [<static-dir>] [--stops <yaml>] [--tokens <css>]
With a static dir, an agent post must also use its drawn cover and share image.
With --stops, stop_track ids, stop_order uniqueness, story_type, stop_hidden,
and guide <-> layout parity are checked. With both static dir and --tokens,
each drawn cover SVG is checked against its stop's tint token.
Field names and values are documented in docs/authoring-guide.md.

It fails closed: a post whose date it cannot read is an error. Plain Python,
no tomllib or pyyaml, because the runner's Python may be 3.9.
"""

import re
import sys
from pathlib import Path

STOPS = ("meet", "brief", "remember", "equip", "delegate", "check", "control", "run")
KINDS = ("guide", "story")
STORY_TYPES = ("on-ramp", "pattern", "field-note", "deep-dive")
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


def raw_top_level_value(text, key):
    """Return the raw unstripped value (with quotes intact) of a top-level key."""
    fence, _, body = text.lstrip().partition("\n")
    fence = fence.rstrip()
    sep = {"+++": "=", "---": ":"}.get(fence)
    if not sep:
        return None
    if sep == "=":
        body = TOML_TOKEN.sub(lambda m: '""' if m[1] else m[0], body)
    in_table = False
    indent = None
    for line in body.split("\n"):
        if line.strip() == fence:
            break
        if sep == "=":
            in_table = in_table or bool(TOML_TABLE.match(line))
        elif indent is None and line.strip() and not line.lstrip().startswith("#"):
            indent = line[:len(line) - len(line.lstrip())]
        m = re.match(rf"""(\s*)(["']?)([\w-]+)\2\s*{sep}\s*(.*)$""", line)
        if m and not in_table and (sep == "=" or m[1] == indent) and m[3].lower() == key:
            raw = m[4].strip()
            if raw and raw[0] not in ("\"", "'"):
                raw = raw.split("#")[0].strip()
            return raw
    return None


def parse_stop_tracks(stops_yaml):
    """Return {stop_id: set(track_ids)} from data/stops.yaml without pyyaml."""
    tracks = {}
    cur_stop = None
    in_tracks = False
    for raw in Path(stops_yaml).read_text(encoding="utf-8").splitlines():
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip())
        s = raw.strip()
        if indent == 0 and s.startswith("- id:"):
            cur_stop = s.split(":", 1)[1].strip().strip("\"'")
            tracks.setdefault(cur_stop, set())
            in_tracks = False
        elif cur_stop is not None and indent == 2:
            in_tracks = s.startswith("tracks:")
        elif cur_stop is not None and in_tracks and indent == 4 and s.startswith("- id:"):
            tid = s.split(":", 1)[1].strip().strip("\"'")
            tracks[cur_stop].add(tid)
    return tracks


def parse_stop_tints(tokens_css):
    """Return {stop_id: tint_hex_lowercased} from 00-tokens.css."""
    css = Path(tokens_css).read_text(encoding="utf-8")
    tints = {}
    for idx, stop_id in enumerate(STOPS, 1):
        m = re.search(rf"--ds-stop-{idx}-tint:\s*(#[0-9a-fA-F]{{3,8}})\s*;", css)
        if m:
            tints[stop_id] = m[1].lower()
    return tints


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


def cover_errors(path, text, static_dir, stop="", tints=None):
    """An agent post's [cover] names its own matched pair (drawn SVG or editorial raster)."""
    cover = cover_fields(text)
    errors = []
    img = cover.get("image", "")
    soc = cover.get("social", "")
    editorial_imgs = (f"/images/posts/{path.stem}-cover.jpg", f"/images/posts/{path.stem}-cover.webp")
    editorial_socs = (f"/images/posts/{path.stem}-cover-social.jpg", f"/images/posts/{path.stem}-cover-social.png")
    if img in editorial_imgs:
        if not Path(static_dir, img.lstrip("/")).is_file():
            errors.append(f"cover file {img} is missing for {path}")
        if soc not in editorial_socs:
            errors.append(
                f'cover.social must be one of {editorial_socs[0]} or {editorial_socs[1]} '
                f'to match editorial cover.image in {path}'
            )
        elif not Path(static_dir, soc.lstrip("/")).is_file():
            errors.append(f"cover file {soc} is missing for {path}")
    else:
        for key, suffix in (("image", "-drawn.svg"), ("social", "-drawn-social.png")):
            want = f"/images/posts/{path.stem}{suffix}"
            if cover.get(key) != want:
                errors.append(
                    f'cover.{key} must be "{want}" (or editorial -cover.jpg/-cover.webp pair) '
                    f"in {path}: node scripts/render-covers.mjs {path.stem}"
                )
            elif not Path(static_dir, want.lstrip("/")).is_file():
                errors.append(f"cover file {want} is missing for {path}")
            elif key == "image" and tints and stop in tints:
                svg_text = Path(static_dir, want.lstrip("/")).read_text(encoding="utf-8", errors="ignore").lower()
                expected = tints[stop]
                if f'fill="{expected}"' not in svg_text:
                    errors.append(
                        f"cover SVG tint for stop '{stop}' (expected {expected}) missing in {want} for {path}: "
                        f"re-run node scripts/render-covers.mjs {path.stem}"
                    )
    errors += [f"cover.{key} would show another picture than the post cover, in {path}"
               for key in ("mobile", "still", "mobile_still") if key in cover]
    return errors


def check(posts_dir, static_dir=None, stops_yaml=None, tokens_css=None):
    """Return (error messages, number of agent posts)."""
    errors = []
    objects, guides, order_owners = {}, {}, {}
    stop_tracks = parse_stop_tracks(stops_yaml) if stops_yaml else None
    tints = parse_stop_tints(tokens_css) if tokens_css else None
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
        stop, kind, obj = (fields.get(k, "") for k in ("stop", "post_kind", "cover_object"))
        if static_dir is not None:
            errors += cover_errors(path, text, static_dir, stop=stop, tints=tints)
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

        # Optional sub-story metadata (D3, D10)
        track = fields.get("stop_track", "")
        stype = fields.get("story_type", "")
        hidden = fields.get("stop_hidden", "")
        order_raw = raw_top_level_value(text, "stop_order")
        is_hidden = hidden == "true"

        if "stop_hidden" in fields and hidden not in ("true", "false"):
            errors.append(f"stop_hidden '{hidden}' must be true or false in {path}")
        if "story_type" in fields and stype not in STORY_TYPES:
            errors.append(
                f"story_type '{stype}' is not one of {', '.join(STORY_TYPES)} in {path}"
            )
        if track and stop_tracks is not None and stop in stop_tracks:
            if track not in stop_tracks[stop]:
                errors.append(f"stop_track '{track}' is not valid for stop '{stop}' in {path}")
        if order_raw is not None:
            if not re.fullmatch(r"\d+", order_raw):
                errors.append(f"stop_order must be a non-negative integer (got {order_raw}) in {path}")
            elif not is_hidden and stop in STOPS and track:
                key = (stop, track, int(order_raw))
                if key in order_owners:
                    errors.append(
                        f"stop_order {order_raw} used twice in {stop}/{track}: "
                        f"{order_owners[key]} and {path}"
                    )
                order_owners.setdefault(key, path)

        # Guide <-> layout parity on full-site runs
        if stop_tracks is not None:
            layout = fields.get("layout", "")
            if kind == "guide" and layout != "guide":
                errors.append(f"post_kind 'guide' requires layout = \"guide\" in {path}")
            elif kind != "guide" and layout == "guide":
                errors.append(f"layout = \"guide\" requires post_kind = \"guide\" in {path}")
    return errors, count


def parse_args(argv):
    pos = []
    stops_yaml = None
    tokens_css = None
    i = 0
    while i < len(argv):
        arg = argv[i]
        if arg == "--stops" and i + 1 < len(argv):
            stops_yaml = argv[i + 1]
            i += 2
        elif arg == "--tokens" and i + 1 < len(argv):
            tokens_css = argv[i + 1]
            i += 2
        else:
            pos.append(arg)
            i += 1
    if not pos or len(pos) > 2:
        raise SystemExit("usage: check-stop-fields.py <posts-dir> [<static-dir>] [--stops <yaml>] [--tokens <css>]")
    posts_dir = pos[0]
    static_dir = pos[1] if len(pos) == 2 else None
    return posts_dir, static_dir, stops_yaml, tokens_css


def main(argv):
    posts_dir, static_dir, stops_yaml, tokens_css = parse_args(argv)
    errors, count = check(posts_dir, static_dir, stops_yaml, tokens_css)
    for message in errors:
        print(f"ERROR: {message}", file=sys.stderr)
    if not errors:
        parts = ["stop, post_kind and cover_object"]
        if static_dir:
            parts.append("drawn covers")
        if stops_yaml:
            parts.append("tracks & guide layout")
        if static_dir and tokens_css:
            parts.append("cover tints")
        print(f"OK:    {', '.join(parts)} ({count} agent posts)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
