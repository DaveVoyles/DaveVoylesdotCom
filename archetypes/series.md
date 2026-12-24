+++
title = '{{ replace .File.ContentBaseName "-" " " | title }}'
date = '{{ .Date }}'
draft = false
author = "Dave Voyles"
description = ""
categories = ["Programming", "AI"]
tags = ["AI agents", "TPM"]
topics = ["Tech"]
series = ["Agent production system"]
series_weight = 0
stop = ""
post_kind = "story"
cover_object = ""
[cover]
# Drawn from stop and cover_object: node scripts/render-covers.mjs {{ .File.ContentBaseName }}
image = "/images/posts/{{ .File.ContentBaseName }}-drawn.svg"
social = "/images/posts/{{ .File.ContentBaseName }}-drawn-social.png"
alt = ""
+++

This is **part N** of the [Agent production system](/posts/agent-production-system/) series.

<!-- Prefer scripts/new-series-post.sh for correct weight + date. -->
<!-- Series prev/next is automatic from series + series_weight. -->
