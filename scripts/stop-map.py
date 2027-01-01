#!/usr/bin/env python3
"""Print the 8-stop Field Guide coverage map, tracks, order, and link audit.

Reads data/stops.yaml and content/posts/*.md (2026+) using only Python stdlib
(Python 3.9+ safe). Usage: python3 scripts/stop-map.py [posts-dir] [stops-yaml]
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATE_KEYS = ("date", "publishdate", "pubdate", "published", "lastmod", "modified")
TOML_TABLE = re.compile(r"""\s*\[\[?[\w."' -]+\]\]?\s*(#.*)?$""")


def parse_stops(path):
    """Return ordered list of {'id', 'name', 'tracks': [{'id', 'title'}]}."""
    stops = []
    cur = None
    in_tracks = False
    cur_track = None
    for raw in Path(path).read_text(encoding="utf-8").splitlines():
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip())
        s = raw.strip()
        if indent == 0 and s.startswith("- id:"):
            cur = {"id": s.split(":", 1)[1].strip().strip("\"'"), "name": "", "tracks": []}
            stops.append(cur)
            in_tracks = False
            cur_track = None
        elif cur is not None and indent == 2:
            if s.startswith("name:"):
                cur["name"] = s.split(":", 1)[1].strip().strip("\"'")
            in_tracks = s.startswith("tracks:")
            cur_track = None
        elif cur is not None and in_tracks:
            if indent == 4 and s.startswith("- id:"):
                cur_track = {"id": s.split(":", 1)[1].strip().strip("\"'"), "title": ""}
                cur["tracks"].append(cur_track)
            elif cur_track is not None and indent >= 6 and s.startswith("title:"):
                cur_track["title"] = s.split(":", 1)[1].strip().strip("\"'")
    return stops


def parse_post(path):
    """Return (fields_dict, body_text) for TOML (+++) or YAML (---) post."""
    text = path.read_text(encoding="utf-8-sig")
    fence, _, rest = text.lstrip().partition("\n")
    fence = fence.rstrip()
    sep = {"+++": "=", "---": ":"}.get(fence)
    if not sep:
        return {}, ""
    lines = rest.split("\n")
    fm_lines, body_lines = [], []
    closed = False
    for idx, line in enumerate(lines):
        if line.strip() == fence:
            body_lines = lines[idx + 1:]
            closed = True
            break
        fm_lines.append(line)
    if not closed:
        return {}, ""
    fields = {}
    in_table = False
    indent = None
    for line in fm_lines:
        if sep == "=":
            in_table = in_table or bool(TOML_TABLE.match(line))
        elif indent is None and line.strip() and not line.lstrip().startswith("#"):
            indent = line[:len(line) - len(line.lstrip())]
        m = re.match(rf"""(\s*)(["']?)([\w-]+)\2\s*{sep}\s*(.*)$""", line)
        if m and not in_table and (sep == "=" or m[1] == indent):
            val = m[4].strip()
            quoted = re.match(r"""(["'])(.*?)\1""", val)
            fields[m[3].lower()] = quoted[2] if quoted else val.split("#")[0].strip()
    return fields, "\n".join(body_lines)


def main(posts_dir=None, stops_yaml=None):
    posts_path = Path(posts_dir or ROOT / "content/posts")
    stops_path = Path(stops_yaml or ROOT / "data/stops.yaml")
    stops = parse_stops(stops_path)

    by_stop = {s["id"]: [] for s in stops}
    total_guides = 0
    total_visible_stories = 0
    total_hidden = 0
    layout_mismatches = 0
    ungrouped_total = 0

    for path in sorted(posts_path.rglob("*.md")):
        fields, body = parse_post(path)
        date = next((fields[k] for k in DATE_KEYS if fields.get(k)), "")
        year = re.match(r"(\d{4})-", date)
        if not year or int(year[1]) < 2026:
            continue
        stop = fields.get("stop", "")
        if stop not in by_stop:
            continue
        order_raw = fields.get("stop_order", "")
        order = int(order_raw) if order_raw.isdigit() else None
        entry = {
            "slug": path.stem,
            "kind": fields.get("post_kind", ""),
            "layout": fields.get("layout", ""),
            "track": fields.get("stop_track", ""),
            "order": order,
            "type": fields.get("story_type", ""),
            "hidden": fields.get("stop_hidden", "").lower() == "true",
            "body": body,
        }
        by_stop[stop].append(entry)

    for idx, stop in enumerate(stops, 1):
        sid = stop["id"]
        entries = by_stop[sid]
        guides = [e for e in entries if e["kind"] == "guide" and not e["hidden"]]
        hidden = [e for e in entries if e["hidden"]]
        stories = [e for e in entries if e["kind"] != "guide" and not e["hidden"]]
        total_guides += len(guides)
        total_visible_stories += len(stories)
        total_hidden += len(hidden)

        print(f"\nStop {idx}: {stop['name']} ({sid}) — {len(guides)}G + {len(stories)}S"
              + (f" (+{len(hidden)} hidden)" if hidden else ""))

        guide_body = guides[0]["body"] if guides else ""
        if guides:
            g = guides[0]
            flag = ""
            if g["layout"] != "guide":
                flag = "  [LAYOUT MISMATCH: expected layout='guide']"
                layout_mismatches += 1
            print(f"  Guide: {g['slug']} (track={g['track'] or '-'}){flag}")
        else:
            print("  Guide: MISSING")

        matched_slugs = set()
        for t in stop["tracks"]:
            items = [e for e in stories if e["track"] == t["id"]]
            items.sort(key=lambda e: (e["order"] is None, e["order"] or 0, e["slug"]))
            label = f"{t['title']} ({t['id']})"
            if not items:
                print(f"  [{label}] — (empty)")
                continue
            print(f"  [{label}]")
            for e in items:
                matched_slugs.add(e["slug"])
                ord_str = str(e["order"]) if e["order"] is not None else "-"
                typ = e["type"] or "-"
                linked = "prose-link" if f"/posts/{e['slug']}/" in guide_body else "auto-only"
                print(f"    {ord_str:>2}. {e['slug']}  [{typ}]  ({linked})")

        ungrouped = [e for e in stories if e["slug"] not in matched_slugs]
        if ungrouped:
            ungrouped_total += len(ungrouped)
            print("  [UNGROUPED!]")
            for e in ungrouped:
                print(f"    - {e['slug']} (stop_track={e['track'] or '-'})")

        if hidden:
            print("  Hidden: " + ", ".join(e["slug"] for e in hidden))

        prose_linked = sum(1 for e in stories if f"/posts/{e['slug']}/" in guide_body)
        print(f"  Guide prose links: {prose_linked}/{len(stories)} stories")

    print(
        f"\nTOTAL: {len(stops)} stops · {total_guides} guides · "
        f"{total_visible_stories} visible stories · {total_hidden} hidden · "
        f"{ungrouped_total} ungrouped · {layout_mismatches} layout mismatches"
    )
    return 1 if (ungrouped_total or layout_mismatches) else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:3]))
