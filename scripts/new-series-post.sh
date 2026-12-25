#!/usr/bin/env bash
# Scaffold a series post for "Agent production system".
# Usage: ./scripts/new-series-post.sh <slug> <series_weight> <ISO-date> [<stop> <cover_object>]
# Example: ./scripts/new-series-post.sh my-topic 9 2026-09-25T09:00:00-04:00 check kite
# With a stop and an object drawn in scripts/cover-objects.mjs, the cover is
# drawn too. Otherwise, or if the browser fails, the post gets no [cover] and the
# command to run is printed; `make check` fails until the cover is there.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

slug="${1:-}"
weight="${2:-}"
date_val="${3:-}"
stop="${4:-}"
object="${5:-}"

if [[ -z "$slug" || -z "$weight" || -z "$date_val" ]]; then
  echo "Usage: $0 <slug> <series_weight> <ISO-date> [<stop> <cover_object>]" >&2
  echo "Example: $0 my-topic 9 2026-09-25T09:00:00-04:00" >&2
  exit 1
fi

file="content/posts/${slug}.md"
if [[ -f "$file" ]]; then
  echo "Already exists: $file" >&2
  exit 1
fi

case "$stop" in
  ""|meet|brief|remember|equip|delegate|check|control|run) ;;
  *) echo "Unknown stop '$stop': use meet, brief, remember, equip, delegate, check, control or run" >&2; exit 1 ;;
esac
if [[ -n "$object" ]]; then
  if [[ ! "$object" =~ ^[a-z]+(-[a-z]+)?$ ]]; then
    echo "cover_object '$object' must be lowercase, one word or two joined by a hyphen" >&2
    exit 1
  fi
  if grep -qE "^cover_object *[=:] *[\"']?${object}[\"']? *$" content/posts/*.md; then
    echo "cover_object '$object' is already used by another post" >&2
    exit 1
  fi
fi

title="$(echo "$slug" | tr '-' ' ' | awk '{for(i=1;i<=NF;i++) $i=toupper(substr($i,1,1)) substr($i,2)}1')"

write_post() { # $1: the [cover] block, or nothing
cat > "$file" <<EOF
+++
title = "${title}"
date = "${date_val}"
draft = false
author = "Dave Voyles"
description = "TODO: one-line description (claim-safe)."
categories = ["Programming", "AI"]
tags = ["AI agents", "TPM"]
topics = ["Tech"]
series = ["Agent production system"]
series_weight = ${weight}
stop = "${stop}"
post_kind = "story"
cover_object = "${object}"${1:-}
+++

This is **part ${weight}** of the [Agent production system](/posts/agent-production-system/) series.

<!-- No series navigation: the post links to its stop on /stories/. -->

## TODO

Write the body. Follow \`docs/claim-safe-facts.md\` and \`docs/series/README.md\`.

**Bottom line:** TODO.
EOF
}

write_post
drawn=""
if [[ -n "$stop" && -n "$object" ]] && node -e \
  'import("./scripts/cover-objects.mjs").then((m) => process.exit(Object.hasOwn(m.OBJECTS, process.argv[1]) ? 0 : 1))' \
  "$object" &&
  # Draw first: the post only names the files once they exist. A failed
  # browser skips the block, and the command to run is printed below.
  printed="$(node scripts/render-covers.mjs "$slug")"; then
  alt="$(sed -n 's/^alt = "\(.*\)"$/\1/p' <<<"$printed")"
  write_post "
[cover]
image = \"/images/posts/${slug}-drawn.svg\"
social = \"/images/posts/${slug}-drawn-social.png\"
alt = \"${alt}\""
  drawn=1
fi
python3 scripts/sync-series-schedule.py

echo "Created: $file"
echo "Next:"
echo "  1. Edit title/description/body (claim-safe)."
if [[ -n "$drawn" ]]; then
  echo "  2. Cover drawn: static/images/posts/${slug}-drawn.svg"
else
  echo "  2. No cover yet. Set stop and cover_object (docs/authoring-guide.md), draw a new object in scripts/cover-objects.mjs, then run:"
  echo "       node scripts/render-covers.mjs ${slug}"
  echo "     and paste the [cover] lines it prints at the end of the front matter."
fi
echo "  3. Add a slug/date row to docs/series/agent-production-system.md (no Status column)."
echo "  4. make check && make preview"
echo "  5. Commit when ready (auto-publishes after date via daily rebuild)."
