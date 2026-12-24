+++
date = '{{ .Date }}'
draft = true
title = '{{ replace .File.ContentBaseName "-" " " | title }}'
stop = ""
post_kind = "story"
cover_object = ""
# Cover: set stop and cover_object, run the next line, paste the [cover] lines it prints below them.
# node scripts/render-covers.mjs {{ .File.ContentBaseName }}
+++
