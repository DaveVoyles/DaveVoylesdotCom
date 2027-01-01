# davevoyles.com — common agent/human tasks
.PHONY: submodules preview build check check-voice test perf list-future list-tags list-stops help series-schedule video-draft video-render video-upload video-embed video video-publish

help:
	@echo "make submodules      - init PaperMod theme"
	@echo "make preview         - hugo server -D -F (drafts + future)"
	@echo "make build           - production hugo --minify"
	@echo "make check           - content gates + --ds-* token checker"
	@echo "make check-voice     - voice check on posts dated 2026-11-01+, banned words on other pages (exits 1 on a finding; PR job only)"
	@echo "make series-schedule - regenerate data/series/*.yaml from post front matter"
	@echo "make test            - regression suites for check-content.sh, topics_mapping.py, triage_stale_content.py, reader-test.py, the built layouts, the guide map and its gate, the stop scenes, the scene level rules, render-covers.mjs and reading progress"
	@echo "                       (live reader test, advisory: docs/reader-test.md)"
	@echo "make perf            - phone speed gate, needs a global Playwright (docs/scenes.md); not run by CI"
	@echo "make list-future     - posts waiting on publish date"
	@echo "make list-tags       - unique tags in content/posts"
	@echo "make list-stops      - 8-stop Field Guide coverage, tracks, order, and guide links"
	@echo "make video           - preview: draft -> render, stops there (POST=<slug>)"
	@echo "make video-publish   - after you've watched the render: upload -> embed (POST=<slug> MP4=<path>)"
	@echo "make video-draft     - draft video narrative from source post"
	@echo "make video-render    - render video from scenes.json (SCENES=<path>)"
	@echo "make video-upload    - upload rendered video to destination"
	@echo "make video-embed     - insert {{< youtube ID >}} into a post (POST=<slug> VIDEO_ID=<id>)"

submodules:
	git submodule update --init --recursive

preview: submodules
	hugo server -D -F --bind 127.0.0.1 --port 1313

build: submodules
	hugo --minify

check:
	./scripts/check-content.sh
	./scripts/check-ds-tokens.sh --token-file assets/css/extended/00-tokens.css assets/css/extended/
	./scripts/check-ds-tokens.sh assets/css/guide-map.css
	./scripts/check-ds-tokens.sh assets/css/scenes/

check-voice:
	./scripts/check-voice.sh
	node tools/voice/check-pages.mjs

series-schedule:
	python3 scripts/sync-series-schedule.py

test:
	./scripts/tests/test-check-content-narration.sh
	./scripts/tests/test-check-voice.sh
	./scripts/tests/test-check-content-images.sh
	./scripts/tests/test-sync-series-schedule.sh
	python3 scripts/tests/test_topics_mapping.py
	python3 scripts/tests/test_triage_stale_content.py
	python3 scripts/tests/test_reader_test.py
	python3 scripts/tests/test_stop_fields.py
	python3 scripts/tests/test_layouts.py
	python3 scripts/tests/test_wayfinding.py
	python3 scripts/tests/test_guide_map.py
	python3 scripts/tests/test_stop_scenes.py
	python3 scripts/tests/test_scene_width.py
	node --test scripts/tests/scene-level.test.mjs
	node --test scripts/tests/stop-scenes.test.mjs
	node --test scripts/tests/render-covers.test.mjs
	node --test scripts/tests/guide-progress.test.mjs

perf: submodules
	NODE_PATH="$$(npm root -g)" node scripts/perf-check.mjs
	NODE_PATH="$$(npm root -g)" node scripts/perf-check.mjs --path /guide-demo/

list-future: submodules
	hugo list future

list-tags:
	./scripts/list-tags.sh

list-stops:
	python3 scripts/stop-map.py

video-draft:
	@if [ -z "$(POST)" ]; then echo "error: POST=<slug> required" >&2; exit 1; fi
	@python3 tools/video/draft_scenes.py --post "$(POST)" $(if $(FORCE),--force,)

video-render:
	@if [ -z "$(SCENES)" ]; then echo "error: SCENES=<path> required" >&2; exit 1; fi
	@if [ "$$(realpath $(SCENES))" != "$$(realpath tools/video/scenes.json)" ]; then cp "$(SCENES)" tools/video/scenes.json; fi
	@cd tools/video && bash build_video.sh all
	@cd tools/video && .venv/bin/python probe.py final
	@echo "Video rendered to tools/video/out/ (mechanical acceptance probe passed)"

video-upload:
	@if [ -z "$(MP4)" ]; then echo "error: MP4=<path> required" >&2; exit 1; fi
	@cd tools/video && .venv/bin/python upload_video.py "$(MP4)"

video-embed:
	@if [ -z "$(POST)" ] || [ -z "$(VIDEO_ID)" ]; then echo "error: POST=<slug> VIDEO_ID=<id> required" >&2; exit 1; fi
	@python3 tools/video/embed_video.py --post "$(POST)" --video-id "$(VIDEO_ID)"

video:
	@if [ -z "$(POST)" ]; then echo "error: POST=<slug> required" >&2; exit 1; fi
	@./tools/video/run_pipeline.sh "$(POST)"

video-publish:
	@if [ -z "$(POST)" ] || [ -z "$(MP4)" ]; then echo "error: POST=<slug> MP4=<path> required" >&2; exit 1; fi
	@./tools/video/publish_video.sh "$(POST)" "$(MP4)"
