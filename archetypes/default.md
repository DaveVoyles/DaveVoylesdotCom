+++
date = '{{ .Date }}'
draft = true
title = '{{ replace .File.ContentBaseName "-" " " | title }}'
stop = ""
post_kind = "story"
# layout = "guide"   # required when post_kind = "guide"
cover_object = ""
# stop_track = ""    # see data/stops.yaml
# stop_order = 1     # integer: 0 for guide, 1+ per track
# story_type = "field-note"  # on-ramp | pattern | field-note | deep-dive
# Cover: set stop and cover_object, run the next line, paste the [cover] lines it prints below them.
# node scripts/render-covers.mjs {{ .File.ContentBaseName }}
+++