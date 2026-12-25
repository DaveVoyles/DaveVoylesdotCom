#!/usr/bin/env python3
"""Gate: the map is not switched on while a stop lacks a published guide.

Run by check-content.sh. Usage: check-guide-map.py <posts-dir> [<hugo.toml>]
The setting is params.guideMap, in the config file or in the environment as
HUGO_PARAMS_GUIDEMAP (plan 0009 D16). The deploy runs this gate, so a live
build cannot switch the map on with a hole in it. The pull-request job builds
the hidden pages with the environment variable on that one build step only,
after the gate has run, so it needs no way round this.

It fails closed: any value but "false" counts as on, a guide it cannot date
counts as unpublished, and a config/ folder beside the config file is refused,
because Hugo would read settings from it that this gate does not.
"""

import importlib.util
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "stop_fields", Path(__file__).with_name("check-stop-fields.py"))
stop_fields = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stop_fields)

SETTING = re.compile(r"""\bguidemap["']?\s*=\s*["']?([\w-]*)""", re.I)


def is_on(config_text, env):
    values = [m for line in config_text.split("\n")
              if not line.lstrip().startswith("#") for m in SETTING.findall(line)]
    values += [v for k, v in env.items() if k.upper() == "HUGO_PARAMS_GUIDEMAP" and v]
    return any(v.lower() != "false" for v in values)


def when(value):
    try:
        date = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    except ValueError:
        return None
    return date if date.tzinfo else date.replace(tzinfo=timezone.utc)


def published(fields, now):
    """Would the live build list this post today?"""
    if fields.get("draft", "").lower() not in ("", "false"):
        return False
    if fields.get("hiddeninhomelist", "").lower() == "true":
        return False
    first = next((fields[k] for k in ("publishdate", "pubdate", "published", "date")
                  if fields.get(k)), "")
    date = when(first)
    dated = when(fields.get("date", "") or first)
    expiry = fields.get("expirydate") or fields.get("unpublishdate")
    if not date or not dated or dated.year < 2026 or date > now:
        return False
    return not expiry or (when(expiry) is not None and when(expiry) > now)


def stops_without_a_guide(posts_dir, now):
    found = set()
    for path in Path(posts_dir).rglob("*.md"):
        fields = stop_fields.top_level_fields(path.read_text(encoding="utf-8-sig")) or {}
        if fields.get("post_kind") == "guide" and published(fields, now):
            found.add(fields.get("stop"))
    return [stop for stop in stop_fields.STOPS if stop not in found]


def main(posts_dir, config=None):
    if config and Path(config).parent.joinpath("config").is_dir():
        print("ERROR: a config/ folder exists and this gate reads only hugo.toml; "
              "keep the settings in hugo.toml", file=sys.stderr)
        return 1
    text = Path(config).read_text(encoding="utf-8") if config else ""
    if not is_on(text, os.environ):
        print("OK:    guide map is off")
        return 0
    missing = stops_without_a_guide(posts_dir, datetime.now(timezone.utc))
    if missing:
        print("ERROR: params.guideMap is on, but no published guide at stop "
              f"{', '.join(missing)}", file=sys.stderr)
        return 1
    print("OK:    guide map is on and every stop has a published guide")
    return 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:3]))
