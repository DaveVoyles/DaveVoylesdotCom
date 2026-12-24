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
# Cover: set stop and cover_object, run the next line, paste the [cover] lines it prints below them.
# node scripts/render-covers.mjs {{ .File.ContentBaseName }}
+++

This is **part N** of the [Agent production system](/posts/agent-production-system/) series.

<!-- Prefer scripts/new-series-post.sh for correct weight + date. -->
<!-- Series prev/next is automatic from series + series_weight. -->
