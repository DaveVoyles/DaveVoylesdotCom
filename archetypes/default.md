+++
date = '{{ .Date }}'
draft = true
title = '{{ replace .File.ContentBaseName "-" " " | title }}'
stop = ""
post_kind = "story"
cover_object = ""
[cover]
# Drawn from stop and cover_object: node scripts/render-covers.mjs {{ .File.ContentBaseName }}
image = "/images/posts/{{ .File.ContentBaseName }}-drawn.svg"
social = "/images/posts/{{ .File.ContentBaseName }}-drawn-social.png"
alt = ""
+++
