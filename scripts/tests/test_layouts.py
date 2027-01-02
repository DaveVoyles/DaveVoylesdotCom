#!/usr/bin/env python3
"""Checks what the post and list layouts promise, on a small fixture site.

The site's own layouts, assets and config build made-up content, so nothing an
author writes in a real post can fail this. Needs hugo and the PaperMod
submodule, like the site build itself.
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

FOLLOW = (
    '<p class="follow">New guides land here first. Follow along on '
    '<a href="https://www.linkedin.com/in/davevoyles/">LinkedIn</a> or '
    '<a href="https://x.com/DaveVoyles">X</a>.</p>'
)

# Prose that says the things the checks below look for.
AWKWARD = """Write `<p>` or `<a href>` in a post. New guides land here first.
Follow along. The site-sidebar class and cdn.jsdelivr.net are [just words](/about/).
"""


def page(front, body="Some words.\n"):
    return "+++\n" + front + "\n+++\n\n" + body


FIXTURE = {
    "posts/first.md": page('title = "First"\ndate = "2020-01-01"', AWKWARD),
    "posts/second.md": page('title = "Second"\ndate = "2020-01-02"\ntags = ["One"]', "## A heading\n\nWords.\n"),
    "posts/third.md": page('title = "Third"\ndate = "2020-01-03"\nShowPostNavLinks = false'),
    "vault/note.md": page('title = "Note"'),
    "start-here.md": page('title = "Start"\nurl = "/start-here/"'),
    "search.md": page('title = "Search"\nlayout = "search"'),
    "graph.md": page('title = "Graph"\nlayout = "graph"'),
}


class LayoutTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        site = Path(cls.tmp.name)
        for name in ("layouts", "assets", "themes/PaperMod", "static/vendor"):
            shutil.copytree(ROOT / name, site / name)
        (site / "static/images/posts").mkdir(parents=True)
        shutil.copy(ROOT / "hugo.toml", site)
        for name, text in FIXTURE.items():
            path = site / "content" / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        cls.out = site / "public"
        # These pages are the site with the guide's map off; HomeSwitchTest has both.
        subprocess.run(
            ["hugo", "--quiet", "--source", str(site), "--destination", str(cls.out)],
            check=True, env={**os.environ, "HUGO_PARAMS_GUIDEMAP": "false"},
        )
        cls.pages = {
            p.relative_to(cls.out).as_posix(): p.read_text(encoding="utf-8")
            for p in cls.out.rglob("*.html")
        }
        cls.posts = [f"posts/{n}/index.html" for n in ("first", "second", "third")]

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_search_offers_ways_on_before_anything_is_typed(self):
        nav = re.search(r'<nav id="?searchNone"?[^>]*>', self.pages["search/index.html"])
        self.assertIsNotNone(nav)
        self.assertNotIn("hidden", nav.group(0))

    def test_every_post_ends_with_the_follow_line_above_older_and_newer(self):
        for name in self.posts:
            with self.subTest(post=name):
                html = self.pages[name]
                self.assertEqual(html.count(FOLLOW), 1)
                if 'class="paginav"' in html:
                    self.assertLess(html.index(FOLLOW), html.index('class="paginav"'))
        self.assertIn('class="paginav"', self.pages[self.posts[1]])

    def test_follow_line_is_only_on_posts(self):
        for name, html in self.pages.items():
            if name not in self.posts:
                self.assertNotIn('class="follow"', html, name)

    def test_home_leads_to_the_map_and_shows_start_and_end(self):
        html = self.pages["index.html"]
        self.assertIn('<a class="home-btn" href="/start-here/">See the whole map</a>', html)
        link = '<a class="ribbon-link" href="/start-here/" tabindex="-1" aria-hidden="true"></a>'
        self.assertEqual(html.count(link), 1)
        ribbon = html[html.index(link) + len(link):]
        ribbon = ribbon[:ribbon.index('class="ledger"')]
        self.assertEqual(ribbon.count("<a "), 0)
        self.assertRegex(ribbon, r'>Start</span>')
        self.assertRegex(ribbon, r'>End</span>')

    def test_no_bio_rail(self):
        for name, html in self.pages.items():
            self.assertNotIn('<aside class="site-sidebar"', html, name)

    def test_pages_load_no_script_or_style_from_another_host(self):
        remote = re.compile(
            r"""<(?:script\b[^>]*\bsrc|link\b[^>]*\brel=["']?(?:stylesheet|preload|preconnect)\b[^>]*\bhref)"""
            r"""=["']?(?:https?:)?//(?!davevoyles\.com)[^"' >]+""",
        )
        self.assertIn("graph/index.html", self.pages)
        for name, html in self.pages.items():
            self.assertIsNone(remote.search(html), name)

    def test_table_of_contents_is_one_closed_fold_out_above_the_article(self):
        html = self.pages["posts/second/index.html"]
        self.assertEqual(html.count('<details class="toc"'), 1)
        self.assertNotRegex(html, r'<details class="toc"[^>]*\bopen\b')
        # One element for every width: under the title, and CSS moves it aside.
        self.assertLess(html.index("</header>\n<aside"), html.index('<details class="toc"'))
        self.assertLess(html.index('<details class="toc"'), html.index('<article class="post-single">'))

    def test_head_icons_exist(self):
        icons = re.findall(
            r"""<link rel=["']?(?:icon|apple-touch-icon|mask-icon)\b[^>]*\bhref=["']?https://davevoyles\.com/([^"' >]+)""",
            self.pages["posts/first/index.html"],
        )
        self.assertEqual(len(icons), 5)
        for icon in icons:
            self.assertTrue((ROOT / "static" / icon).is_file(), icon)

    def test_search_summaries_are_plain_text(self):
        index = json.loads((self.out / "index.json").read_text(encoding="utf-8"))
        summary = next(e["summary"] for e in index if e["title"] == "First")
        # The words in backticks stay; the paragraph and link markup do not.
        self.assertTrue(summary.startswith("Write <p> or <a href> in a post."), summary)
        self.assertNotIn('<a href="/about/">', summary)
        self.assertNotIn("</p>", summary)


class HomeSwitchTest(unittest.TestCase):
    """The home page with the guide's map off and on (plan 0009 D16)."""

    def home(self, value, guide_extra=""):
        with tempfile.TemporaryDirectory() as tmp:
            site = Path(tmp)
            for name in ("layouts", "assets", "data", "themes/PaperMod", "content/stops"):
                shutil.copytree(ROOT / name, site / name)
            shutil.copy(ROOT / "hugo.toml", site)
            (site / "content/posts").mkdir()
            (site / "content/posts/hello.md").write_text(page(
                'title = "Hello"\ndate = "2026-01-02"\nstop = "meet"\npost_kind = "guide"\n' + guide_extra),
                encoding="utf-8")
            out = site / "public"
            subprocess.run(["hugo", "--quiet", "--source", str(site), "--destination", str(out)],
                           check=True, env={**os.environ, "HUGO_PARAMS_GUIDEMAP": value})
            return (out / "index.html").read_text(encoding="utf-8")

    def test_off_keeps_the_one_button_to_the_map_page(self):
        html = self.home("false")
        self.assertIn('<a class="home-btn" href="/start-here/">See the whole map</a>', html)
        self.assertNotIn("Start at stop 1", html)
        self.assertEqual(html.count('class="ribbon-link"'), 1)

    def test_on_starts_at_the_stop_1_guide_with_the_map_second(self):
        html = self.home("true")
        self.assertIn('<a class="home-btn" href="/posts/hello/">Start at stop 1</a>', html)
        self.assertIn('<a class="home-more" href="/start-here/">See the whole map</a>', html)
        self.assertNotIn('class="ribbon-link"', html)

    def test_on_never_starts_at_a_draft_or_future_guide(self):
        for extra in ("draft = true\n", 'publishDate = "2099-01-01"\n'):
            with self.subTest(extra):
                self.assertIn('<a class="home-btn" href="/stops/meet/">Start at stop 1</a>',
                              self.home("true", extra))


class ScenePagerTest(unittest.TestCase):
    """A paginated list renders one page object several times (plan 0009 D6)."""

    def test_every_pager_page_loads_the_scene_loader(self):
        with tempfile.TemporaryDirectory() as tmp:
            site = Path(tmp)
            for name in ("layouts", "assets", "themes/PaperMod"):
                shutil.copytree(ROOT / name, site / name)
            shutil.copy(ROOT / "hugo.toml", site)
            files = {
                "layouts/paged/list.html": '{{ define "main" }}{{ range (.Paginate .Pages 1).Pages }}{{ .Title }}{{ end }}'
                '{{ partial "scene.html" (dict "name" "backdrop") }}{{ end }}',
                "content/paged/_index.md": page('title = "Paged"'),
                "content/paged/one.md": page('title = "One"'),
                "content/paged/two.md": page('title = "Two"'),
            }
            for name, text in files.items():
                path = site / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(text, encoding="utf-8")
            out = site / "public"
            subprocess.run(["hugo", "--quiet", "--source", str(site), "--destination", str(out)], check=True)
            for name in ("paged/index.html", "paged/page/2/index.html"):
                with self.subTest(page=name):
                    self.assertIn("/js/scene-loader", (out / name).read_text(encoding="utf-8"))


GUIDE = page(
    'title = "Guide"\nlayout = "guide"\nstop = "check"',
    """Main line.

{{< deeper title="The real file" >}}
Inside **the fold**, zebrafish.

```text {class="copy"}
copy me
```
{{< /deeper >}}

{{< in-your-tool claude="one" codex="two" cursor="three" >}}

{{< try-it >}}
Try this.
{{< /try-it >}}

{{< toggle title="T" ask="Which?" >}}
{{< step label="A1" >}}Toggle one.{{< /step >}}
{{< step label="B1" >}}Toggle two.{{< /step >}}
{{< /toggle >}}

{{< stepper title="S" >}}
{{< step label="A2" >}}Step one.{{< /step >}}
{{< step label="B2" >}}Step two.{{< /step >}}
{{< /stepper >}}

{{< scrubber title="R" >}}
{{< step label="A3" >}}Scrub one.{{< /step >}}
{{< step label="B3" >}}Scrub two.{{< /step >}}
{{< /scrubber >}}

{{< pinned >}}
{{< step label="A4" still="Still one" >}}Pin one.{{< /step >}}
{{< step label="B4" still="Still two" >}}Pin two.{{< /step >}}
{{< /pinned >}}

{{< once title="O" >}}
- Once one
{{< /once >}}
""",
)


def build(tmp, files):
    """Build the site's layouts over made-up content; return the output folder."""
    site = Path(tmp)
    for name in ("layouts", "assets", "themes/PaperMod"):
        shutil.copytree(ROOT / name, site / name)
    shutil.copy(ROOT / "hugo.toml", site)
    for name, text in files.items():
        path = site / "content" / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    out = site / "public"
    result = subprocess.run(
        ["hugo", "--source", str(site), "--destination", str(out)],
        capture_output=True, text=True,
    )
    return result, out


class GuideTest(unittest.TestCase):
    """The guide page and its shortcodes (plan 0009 D12)."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        result, out = build(cls.tmp.name, {
            "posts/guide.md": GUIDE,
            "posts/plain.md": page('title = "Plain"\npost_kind = "guide"\nstop = "check"'),
            "posts/filmed.md": page('title = "Filmed"\nlayout = "guide"\nvideo = "abc123"'),
            "posts/soon.md": page('title = "Soon"\nlayout = "guide"\nvideo_coming = true'),
        })
        assert result.returncode == 0, result.stderr
        cls.pages = {n: (out / f"posts/{n}/index.html").read_text(encoding="utf-8")
                     for n in ("guide", "plain", "filmed", "soon")}
        cls.index = json.loads((out / "index.json").read_text(encoding="utf-8"))
        cls.html = cls.pages["guide"]

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_only_a_page_that_asks_is_a_guide(self):
        self.assertIn('<article class="post-single guide stop-6">', self.html)
        self.assertIn("Stop 6 · Guide", self.html)
        self.assertIn(FOLLOW, self.html)
        self.assertIn("data-next-stop", self.html)
        self.assertNotIn("guide-kicker", self.pages["plain"])
        self.assertNotIn("data-next-stop", self.pages["plain"])

    def test_fold_out_is_native_closed_and_has_an_address(self):
        self.assertRegex(self.html, r'<details class="deeper">\s*<summary><span class="deeper-label">Go deeper</span> <span>The real file</span></summary>')
        self.assertIn('<div class="deeper-body" id="deeper-the-real-file">', self.html)
        self.assertIn("<strong>the fold</strong>", self.html)
        self.assertIn('<div class="highlight copy">', self.html)

    def test_fold_out_starts_open_only_when_asked(self):
        body = ('{{< deeper title="Shown" open="true" >}}\nokapi\n{{< /deeper >}}\n'
                '{{< deeper title="Hidden" >}}\nx\n{{< /deeper >}}\n')
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/open.md": page('title = "Open"\nlayout = "guide"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/open/index.html").read_text(encoding="utf-8")
            index = json.loads((out / "index.json").read_text(encoding="utf-8"))
        self.assertRegex(html, r'<details class="deeper" open>\s*<summary>.*?<span>Shown</span></summary>\s*'
                               r'<div class="deeper-body" id="deeper-shown">')
        self.assertRegex(html, r'<details class="deeper">\s*<summary>.*?<span>Hidden</span></summary>')
        self.assertIn("okapi", index[0]["content"])

    def test_a_lone_word_in_the_title_stays_with_the_next(self):
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/lone.md": page('title = "A desk I run on a shelf"\nlayout = "guide"')})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/lone/index.html").read_text(encoding="utf-8")
        self.assertIn('<h1 class="post-title">A\u00a0desk I\u00a0run on a\u00a0shelf</h1>', html)

    def test_search_index_holds_the_fold_out_text(self):
        entry = next(e for e in self.index if e["title"] == "Guide")
        self.assertIn("zebrafish", entry["content"])

    def test_side_boxes(self):
        for words in ("<h2>In your tool</h2>", "<dt>Claude Code</dt>", "<dt>Codex</dt>", "<dt>Grok Build (formerly Cursor)</dt>",
                      "<h2>Try it today</h2>", "<p>Try this.</p>"):
            self.assertIn(words, self.html)

    def test_every_figure_state_is_in_the_page_without_script(self):
        for words in ("Toggle one.", "Toggle two.", "Step one.", "Step two.", "Scrub one.", "Scrub two.",
                      "Still one", "Still two", "Pin one.", "Pin two.", "Once one"):
            self.assertIn(words, self.html)
        self.assertEqual(self.html.count('class="fig-panel is-current"'), 3)
        self.assertEqual(self.html.count('class="fig-panel"'), 3)
        self.assertEqual(self.html.count('class="pin-step"'), 2)

    def test_figure_controls_are_native_and_labelled(self):
        self.assertIn('role="group" aria-label="Which?"', self.html)
        self.assertIn('<button type="button" data-show="0" aria-pressed="true">A1</button>', self.html)
        self.assertIn('<button type="button" data-move="1">Next</button>', self.html)
        self.assertIn('<input type="range" min="0" max="1" step="1" value="0" aria-label="R" aria-valuetext="A3">', self.html)

    def test_video_slot_only_when_asked(self):
        self.assertNotIn('class="guide-video', self.html)
        self.assertIn('src="https://www.youtube-nocookie.com/embed/abc123"', self.pages["filmed"])
        self.assertNotIn("Video for this stop", self.pages["filmed"])
        self.assertIn("Video for this stop: coming", self.pages["soon"])
        self.assertNotIn("<iframe", self.pages["soon"])

    def test_video_renders_above_guide_body(self):
        filmed = self.pages["filmed"]
        header_end = filmed.index("</header>")
        video_pos = filmed.index('<div class="guide-video">')
        body_pos = filmed.index('class="post-content md-content guide-body"')
        self.assertLess(header_end, video_pos)
        self.assertLess(video_pos, body_pos)

    def test_ids_never_repeat_and_state_rows_and_once_work_on_any_post(self):
        fold = '{{< deeper title="Same" >}}\nx\n{{< /deeper >}}\n'
        body = (
            "## Same\n\n" + fold + fold
            + '{{< toggle title="T" >}}{{< step label="a" >}}\n- Global: Overridden\n- Project: Wins\n'
            '- Nested: Does not apply\n- Other words\n{{< /step >}}{{< step label="b" >}}x{{< /step >}}{{< /toggle >}}\n'
        )
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {
                "posts/ids.md": page('title = "Ids"\nlayout = "guide"', body),
                "posts/story.md": page('title = "Story"', "{{< once >}}\n- One\n{{< /once >}}\n"),
                "posts/none.md": page('title = "None"'),
            })
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/ids/index.html").read_text(encoding="utf-8")
            story = (out / "posts/story/index.html").read_text(encoding="utf-8")
            none = (out / "posts/none/index.html").read_text(encoding="utf-8")
        ids = re.findall(r'\sid="?([^" >]+)', html)
        self.assertEqual(sorted({i for i in ids if ids.count(i) > 1}), [])
        self.assertIn('id="deeper-same"', html)
        for kind, name, word in (("over", "Global", "Overridden"), ("win", "Project", "Wins"),
                                 ("off", "Nested", "Does not apply")):
            self.assertIn(f'<li class="state state--{kind}"><span class="state-name">{name}</span> '
                          f'<span class="state-chip">{word}</span></li>', html)
        self.assertIn("<li>Other words</li>", html)
        self.assertIn("/js/once.", story)
        self.assertIn('class="fig fig--once"', story)
        self.assertNotIn("/js/once.", none)

    def test_the_once_script_never_holds_up_the_page(self):
        """A parser-blocking script kept a story's headline off a slow phone."""
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/story.md": page('title = "Story"', "{{< once >}}\n- One\n{{< /once >}}\n")})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/story/index.html").read_text(encoding="utf-8")
        tags = re.findall(r"<script[^>]*/js/once\.[^>]*>", html)
        self.assertTrue(tags)
        for tag in tags:
            self.assertRegex(tag, r"\sdefer\b")

    def test_story_figure_keeps_nested_lists_and_takes_only_the_rows_tint(self):
        body = ('{{< once title="T" tint="rows" >}}\n1. **First**\n    - Nested row\n\n'
                '> Result line.\n{{< /once >}}\n')
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/story.md": page('title = "Story"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/story/index.html").read_text(encoding="utf-8")
        self.assertIn('class="fig fig--once fig--rows"', html)
        self.assertRegex(html, r"<li><strong>First</strong>\s*<ul>\s*<li>Nested row</li>")
        self.assertRegex(html, r"<blockquote>\s*<p>Result line.</p>")
        with tempfile.TemporaryDirectory() as tmp:
            result, _ = build(tmp, {"posts/bad.md": page('title = "Bad"', body.replace('"rows"', '"red"'))})
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("tint can only be", result.stdout + result.stderr)

    def test_story_figure_takes_the_fix_tint(self):
        body = '{{< once title="T" tint="fix" >}}\n1. - Fault\n   - Fix\n{{< /once >}}\n'
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/story.md": page('title = "Story"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/story/index.html").read_text(encoding="utf-8")
        self.assertIn('class="fig fig--once fig--fix"', html)

    def test_story_figure_takes_role_and_bar_tints_and_a_side_by_side_row(self):
        body = ('{{< once title="R" tint="roles" >}}\n- One\n{{< /once >}}\n\n'
                '{{< once title="B" tint="bars" >}}\n- Two\n{{< /once >}}\n\n'
                '{{< once title="A" across="true" >}}\n- Three\n{{< /once >}}\n')
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/story.md": page('title = "Story"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/story/index.html").read_text(encoding="utf-8")
        self.assertIn('class="fig fig--once fig--roles"', html)
        self.assertIn('class="fig fig--once fig--bars"', html)
        self.assertIn('class="fig fig--once fig--across"', html)

    def test_story_figure_takes_arrow_and_score_tints(self):
        body = ('{{< once title="A" tint="arrows" >}}\n- One\n{{< /once >}}\n\n'
                '{{< once title="S" tint="score" >}}\n- Two\n{{< /once >}}\n')
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/story.md": page('title = "Story"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/story/index.html").read_text(encoding="utf-8")
        self.assertIn('class="fig fig--once fig--arrows"', html)
        self.assertIn('class="fig fig--once fig--score"', html)

    def test_story_figure_takes_the_meter_tint_and_marks_low_and_empty_rows(self):
        body = ('{{< once title="M" tint="meter" >}}\n- **Card**\n    - Full\n    - *Low*\n'
                '    - ***Empty***\n{{< /once >}}\n')
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/story.md": page('title = "Story"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/story/index.html").read_text(encoding="utf-8")
        self.assertIn('class="fig fig--once fig--meter"', html)
        # The stylesheet reads the level off this markup: italic is low, bold italic is empty.
        self.assertRegex(html, r"<li><em>Low</em></li>")
        self.assertRegex(html, r"<li><em><strong>Empty</strong></em></li>")

    def test_folder_list_layer_rule_result_bar_and_step_labels(self):
        state = ("- **project/**\n  - src/\n\n* Project\\\n  indent with 4 spaces: Wins\n\n> Result.\n")
        body = ('{{< stepper title="S" >}}{{< step label="a" >}}\n' + state
                + '{{< /step >}}{{< step label="b" >}}x{{< /step >}}{{< /stepper >}}\n')
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/rows.md": page('title = "Rows"\nlayout = "guide"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/rows/index.html").read_text(encoding="utf-8")
        self.assertIn('<li class="folder is-current" aria-current="true"><span class="folder-name">project/</span>', html)
        self.assertIn('<li class="folder"><span class="folder-name">src/</span></li>', html)
        self.assertIn('<span class="state-name">Project</span><span class="state-rule">indent with 4 spaces</span>', html)
        self.assertRegex(html, r"<blockquote>\s*<p>Result.</p>")
        self.assertIn('<button type="button" data-show="1" aria-pressed="false">b</button>', html)

    def test_mistakes_stop_the_build(self):
        step = '{{< step label="a" >}}x{{< /step >}}'
        pin = '{{< step label="a" still="s" >}}x{{< /step >}}'
        for name, body, said in (
            ("nested", '{{< deeper >}}\n{{< try-it >}}x{{< /try-it >}}\n{{< /deeper >}}', "would be dropped"),
            ("one-step", '{{< toggle title="T" >}}' + step + '{{< /toggle >}}', "at least two steps"),
            ("no-tool", '{{< in-your-tool claude="x" >}}', "are required"),
            ("name-in-try-it", '{{< try-it >}}Open <name> now.{{< /try-it >}}', "would be dropped"),
            ("shortcode-in-try-it", '{{< try-it >}}{{< in-your-tool claude="a" codex="b" cursor="c" >}}{{< /try-it >}}', "would be dropped"),
            ("name-in-tool", '{{< in-your-tool claude="run <name>" codex="b" cursor="c" >}}', "would be dropped"),
            ("name-in-still", '{{< pinned >}}{{< step label="a" still="<name>" >}}x{{< /step >}}' + pin + '{{< /pinned >}}', "would be dropped"),
            ("prose-in-stepper", '{{< stepper title="T" >}}' + step + ' lost words ' + step + '{{< /stepper >}}', "only steps go inside"),
            ("prose-in-toggle", '{{< toggle title="T" >}}lost words' + step + step + '{{< /toggle >}}', "only steps go inside"),
            ("prose-in-scrubber", '{{< scrubber title="T" >}}' + step + step + 'lost words{{< /scrubber >}}', "only steps go inside"),
            ("prose-in-pinned", '{{< pinned >}}' + pin + 'lost words' + pin + '{{< /pinned >}}', "only steps go inside"),
            ("step-in-deeper", '{{< deeper >}}' + step + '{{< /deeper >}}', "can hold it"),
            ("step-in-once", '{{< once >}}' + step + '{{< /once >}}', "can hold it"),
            ("step-in-try-it", '{{< try-it >}}' + step + '{{< /try-it >}}', "can hold it"),
            ("still-on-toggle", '{{< toggle title="T" >}}' + pin + step + '{{< /toggle >}}', "still is only for pinned"),
            ("still-on-stepper", '{{< stepper title="T" >}}' + pin + step + '{{< /stepper >}}', "still is only for pinned"),
            ("still-on-scrubber", '{{< scrubber title="T" >}}' + pin + step + '{{< /scrubber >}}', "still is only for pinned"),
            ("unknown-tool", '{{< in-your-tool claude="a" codex="b" cursor="c" copilot="d" >}}', "would be dropped"),
            ("open-false", '{{< deeper open="false" >}}x{{< /deeper >}}', 'open takes only "true"'),
            ("open-bare-false", '{{< deeper open=false >}}x{{< /deeper >}}', 'open takes only "true"'),
            ("open-empty", '{{< deeper open="" >}}x{{< /deeper >}}', 'open takes only "true"'),
            ("open-word", '{{< deeper open="yes" >}}x{{< /deeper >}}', 'open takes only "true"'),
        ):
            with self.subTest(name), tempfile.TemporaryDirectory() as tmp:
                result, _ = build(tmp, {"posts/bad.md": page('title = "Bad"\nlayout = "guide"', body)})
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(said, result.stdout + result.stderr)


def story(body):
    """Build one story page holding these figures; return the result and its HTML."""
    with tempfile.TemporaryDirectory() as tmp:
        result, out = build(tmp, {"posts/story.md": page('title = "Story"', body)})
        html = (out / "posts/story/index.html")
        return result, html.read_text(encoding="utf-8") if result.returncode == 0 else ""


class StoryFigureTest(unittest.TestCase):
    """The story figure's pictures (plan 0009 D30, docs/image-playbook.md)."""

    def test_every_picture_tint_is_taken(self):
        tints = ("chain", "fork", "parser", "desk", "wallets", "lanes", "burst", "drain", "timeline", "poster")
        result, html = story("".join(f'{{{{< once tint="{t}" >}}}}\n- One\n{{{{< /once >}}}}\n\n' for t in tints))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        for tint in tints:
            with self.subTest(tint):
                self.assertIn(f'class="fig fig--once fig--{tint}"', html)

    def test_the_split_tint_keeps_the_source_line_and_each_cards_role(self):
        body = ('{{< once title="D" tint="split" >}}\n27 changes\n\n'
                '- **One** {verified}\\\n  *passed*\n- **Two** {review}\\\n  *passed*\n{{< /once >}}\n')
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('class="fig fig--once fig--split"', html)
        # The stylesheet draws the source box, the two lines and the badges off this markup.
        self.assertIn("<p>27 changes</p>", html)
        for role in ("verified", "review"):
            self.assertIn(f'<li class="fig-role" style="--ds-role:var(--ds-{role})">', html)
        self.assertEqual(html.count("<em>passed</em>"), 2)

    def test_a_table_keeps_its_headings_once_as_a_real_table(self):
        body = ('{{< once title="T" tint="table" >}}\n| Situation | Prints |\n| --- | --- |\n'
                '| *Situation:* API error | *Prints:* `unsure` |\n{{< /once >}}\n')
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('class="fig fig--once fig--table"', html)
        self.assertEqual(html.count("<th>Situation</th>"), 1)
        # Each cell's own label, for the stacked phone view.
        self.assertIn("<td><em>Situation:</em> API error</td>", html)

    def test_sides_marks_which_card_is_the_bad_one(self):
        body = '{{< once sides="SIDES" >}}\n- *Old*\\\n  One\n- *New*\\\n  Two\n{{< /once >}}\n'
        for sides in ("bad-good", "good-bad"):
            with self.subTest(sides):
                result, html = story(body.replace("SIDES", sides))
                self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
                self.assertIn(f'class="fig fig--once fig--sides fig--{sides}"', html)
                # The stylesheet reads each card's label off this markup.
                self.assertRegex(html, r"<li><em>Old</em><br>")
        result, _ = story(body.replace("SIDES", "left"))
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("sides can only be", result.stdout + result.stderr)

    def test_a_percentage_in_braces_draws_a_bar_and_leaves_no_braces(self):
        body = ('{{< once >}}\n- **Card**\\\n  16 of 17 {94%}\\\n  passed\n- Track {62-95%}\n'
                '- Cap {1.8+98.1%}\n{{< /once >}}\n')
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('16 of 17<i class="fig-level" style="--ds-to:94%"></i>', html)
        self.assertIn('Track<i class="fig-level fig-level--span" style="--ds-from:62%;--ds-to:95%"></i>', html)
        self.assertIn('Cap<i class="fig-level fig-level--two" style="--ds-a:1.8%;--ds-b:98.1%"></i>', html)
        self.assertNotIn("%}", html)

    def test_at_places_a_list_item_along_its_track(self):
        body = '{{< once >}}\n> Watch\n>\n> - Alert at 50% {at 50%}\n> - Alert at 80% {at 80%}\n{{< /once >}}\n'
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('<li class="fig-at" style="--ds-at:50%">Alert at 50%</li>', html)
        self.assertIn('<li class="fig-at" style="--ds-at:80%">Alert at 80%</li>', html)

    def test_a_role_in_braces_colours_a_card_and_a_plain_first_line_is_its_label(self):
        body = ('{{< once >}}\n- Verified · checks {verified}\\\n  Runs\n- **Too much** {blocked}\\\n  Link\n\n'
                '{{< /once >}}\n\n{{< once >}}\n- Later {review}\\\n  One\n\n  Two\n- Plain\n{{< /once >}}\n')
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        card = '<li class="fig-role" style="--ds-role:var(--ds-{})">'
        self.assertIn(card.format("verified") + '<span class="fig-tag">Verified · checks</span>', html)
        # A bold first line is already a heading: the card only takes the colour.
        self.assertIn(card.format("blocked") + '<strong>Too much</strong><br>', html)
        self.assertRegex(html, re.escape(card.format("review")) + r'\s*<p><span class="fig-tag">Later</span>')
        self.assertNotRegex(html, r"\{(verified|blocked|review)\}")

    def test_a_lone_arrow_is_marked_so_it_can_be_centred(self):
        result, html = story('{{< once >}}\n- One\n\n↓\n\n- Two ↓\n{{< /once >}}\n')
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('<p class="fig-arrow" aria-hidden="true">↓</p>', html)
        self.assertIn("<li>Two ↓</li>", html)

    def test_a_bare_role_marker_borders_a_group_a_card_or_a_paragraph(self):
        body = ('{{< once >}}\n* {review}\n    1. First?\n    2. Second?\n\n'
                '- {blocked}\\\n  Words\n\n'
                '> {verified}\\\n> Reading\n\n'
                'Review {review}\\\n**Holder dies**\n{{< /once >}}\n')
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        style = 'class="fig-role" style="--ds-role:var(--ds-{})"'
        self.assertRegex(html, "<li " + re.escape(style.format("review")) + r">\s*<ol>")
        self.assertRegex(html, "<li " + re.escape(style.format("blocked")) + r">\s*Words</li>")
        self.assertRegex(html, "<p " + re.escape(style.format("verified")) + r">\s*Reading</p>")
        self.assertRegex(html, "<p " + re.escape(style.format("review"))
                         + r'><span class="fig-tag">Review</span>\s*<strong>Holder dies</strong></p>')
        self.assertNotRegex(html, r"\{(verified|blocked|review)\}")

    def test_a_role_after_marked_words_colours_only_those_words(self):
        body = ('{{< once >}}\n- Card\\\n  One\\\n  **Stopped** {blocked}\\\n'
                '  B is *here* {verified}: now\n{{< /once >}}\n')
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertRegex(html, r'<strong class="fig-say" style="--ds-role:var\(--ds-blocked\)">Stopped</strong><br')
        self.assertIn('<em class="fig-say" style="--ds-role:var(--ds-verified)">here</em>: now', html)

    def test_a_named_drawing_and_a_row_of_tokens_are_drawn_and_hidden_from_readers(self):
        body = '{{< once >}}\n- {art sign} Words {3 tokens}\\\n  Under\n{{< /once >}}\n'
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertRegex(html, r'<svg class="fig-art fig-art--sign" viewBox="[^"]+" aria-hidden="true" focusable="false"><')
        self.assertIn('<span class="fig-tokens" aria-hidden="true"><i></i><i></i><i></i></span>', html)
        self.assertNotIn("tokens}", html)
        result, _ = story('{{< once >}}\n- {art unicorn}\n{{< /once >}}\n')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("no drawing called", result.stdout + result.stderr)

    def test_the_tree_tint_and_the_two_card_layouts_are_taken(self):
        body = ('{{< once tint="tree" pair="true" >}}\n- One\n- Two\n{{< /once >}}\n\n'
                '{{< once abreast="true" >}}\n- One\n- Two\n{{< /once >}}\n')
        result, html = story(body)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('class="fig fig--once fig--tree fig--pair"', html)
        self.assertIn('class="fig fig--once fig--abreast"', html)

    def test_three_cards_across_with_pair_say_which_is_which_when_stacked(self):
        result, html = story('{{< once across="true" pair="true" >}}\n- One\n- Two\n- Three\n{{< /once >}}\n')
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('class="fig fig--once fig--across fig--pair"', html)
        css = (ROOT / "assets/css/extended/61-story-figures.css").read_text(encoding="utf-8")
        three = ".fig--across.fig--pair .fig-once-body > ul:has(> li:nth-child(3):last-child) > li"
        for card in ("::before", ":nth-child(2)::before", ":nth-child(3)::before"):
            with self.subTest(card):
                self.assertIn(three + card, css)

    def test_the_drawings_of_a_hatch_a_cubby_and_a_map_entry_are_known(self):
        names = ("lan-hatch", "cubby", "map-before", "map-after")
        result, html = story("{{< once >}}\n" + "".join(f"- {{art {n}}} Words\n" for n in names) + "{{< /once >}}\n")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        for name in names:
            with self.subTest(name):
                self.assertIn(f'class="fig-art fig-art--{name}"', html)


class DrawnCoverTest(unittest.TestCase):
    """A drawn cover has no dark plate, however its picture is addressed."""

    def test_only_a_drawn_cover_is_marked_and_the_styles_key_on_the_mark(self):
        def post(title, image):
            return page(f'title = "{title}"\n[cover]\nimage = "{image}"')

        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {
                "posts/drawn.md": post("Drawn", "/images/posts/x-drawn.svg"),
                "posts/editorial.md": post("Editorial", "/images/posts/x-cover.jpg"),
                "posts/dark.md": post("Dark", "/images/posts/x.svg"),
            })
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            drawn = (out / "posts/drawn/index.html").read_text(encoding="utf-8")
            editorial = (out / "posts/editorial/index.html").read_text(encoding="utf-8")
            dark = (out / "posts/dark/index.html").read_text(encoding="utf-8")
        self.assertIn('<figure class="entry-cover entry-cover--drawn">', drawn)
        self.assertIn('<figure class="entry-cover entry-cover--drawn">', editorial)
        self.assertIn('<figure class="entry-cover">', dark)
        css = (ROOT / "assets/css/extended/custom.css").read_text(encoding="utf-8")
        self.assertIn(".entry-cover.entry-cover--drawn", css)
        self.assertNotIn('src$="-drawn.svg"', css)


class SorterTest(unittest.TestCase):
    """The "safe or not yet" sorter (plan 0009 D13)."""

    SAFE = '{{< job label="Job A" verdict="safe" >}}Because **one**.{{< /job >}}'
    WAIT = '{{< job label="Job B" verdict="not-yet" >}}Because two.{{< /job >}}'

    def test_each_job_is_a_closed_native_fold_out_with_its_verdict_in_words(self):
        body = '{{< sorter title="T" ask="Which?" >}}\n' + self.SAFE + "\n" + self.WAIT + "\n{{< /sorter >}}\n"
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/sort.md": page('title = "Sort"\nlayout = "guide"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/sort/index.html").read_text(encoding="utf-8")
        self.assertIn('class="fig fig--sorter"', html)
        self.assertIn('<p class="fig-ask">Which?</p>', html)
        for kind, label, verdict, why in (("safe", "Job A", "Safe", "Because <strong>one</strong>."),
                                          ("not-yet", "Job B", "Not yet", "Because two.")):
            self.assertRegex(html, rf'<details class="sort-job sort-job--{kind}">\s*<summary>{label}</summary>\s*'
                                   rf'<div class="sort-answer">\s*<p class="state-chip">{verdict}</p>\s*<p>{re.escape(why)}</p>')

    def test_mistakes_stop_the_build(self):
        wrap = '{{< sorter title="T" >}}%s{{< /sorter >}}'
        for name, body, said in (
            ("one-job", wrap % self.SAFE, "at least two jobs"),
            ("no-title", "{{< sorter >}}" + self.SAFE + self.WAIT + "{{< /sorter >}}", "needs a title"),
            ("prose", wrap % (self.SAFE + " lost words " + self.WAIT), "only jobs go inside"),
            ("bad-verdict", wrap % (self.SAFE + '{{< job label="x" verdict="maybe" >}}y{{< /job >}}'), "safe or not-yet"),
            ("no-reason", wrap % (self.SAFE + '{{< job label="x" verdict="safe" >}} {{< /job >}}'), "needs a label and a reason"),
            ("html", wrap % (self.SAFE + '{{< job label="x" verdict="safe" >}}<name>{{< /job >}}'), "would be dropped"),
            ("job-alone", self.SAFE, "only a sorter can hold it"),
            ("step-in-sorter", wrap % ('{{< step label="a" >}}x{{< /step >}}'), "can hold it"),
        ):
            with self.subTest(name), tempfile.TemporaryDirectory() as tmp:
                result, _ = build(tmp, {"posts/bad.md": page('title = "Bad"\nlayout = "guide"', body)})
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(said, result.stdout + result.stderr)


class SwitchTest(unittest.TestCase):
    """A board of switches, and the one switch under a stepper (plan 0009 D33)."""

    ONE = '{{< switch label="Sw A" >}}Off **a**.{{< /switch >}}'
    TWO = '{{< switch label="Sw B" >}}Off b.{{< /switch >}}'
    ALL = '{{< all-on >}}All fine.{{< /all-on >}}'
    STEPS = '{{< step label="s1" >}}x{{< /step >}}{{< step label="s2" >}}y{{< /step >}}'
    ON = '{{< step label="Mode on" >}}Held.{{< /step >}}'
    OFF = '{{< step label="Mode off" >}}Loose.{{< /step >}}'

    def html(self, body):
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/sw.md": page('title = "Sw"\nlayout = "guide"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            return (out / "posts/sw/index.html").read_text(encoding="utf-8")

    def test_every_line_is_in_the_page_and_every_switch_is_a_native_checkbox(self):
        html = self.html('{{< switches title="T" ask="Which?" >}}' + self.ONE + self.TWO + self.ALL + "{{< /switches >}}\n")
        self.assertIn('role="group" aria-label="Which?"', html)
        for label in ("Sw A", "Sw B"):
            self.assertIn(f'<label class="fig-switch"><input type="checkbox" role="switch" checked><span>{label}</span></label>', html)
        for words in ("Off <strong>a</strong>.", "Off b.", "All fine."):
            self.assertIn(words, html)
        self.assertEqual(html.count('class="fig-line fig-line--off"'), 2)
        self.assertEqual(html.count('class="fig-line fig-line--on is-current"'), 1)

    def test_a_working_figure_names_each_result_without_printing_the_name_twice(self):
        html = self.html('{{< switches title="T" >}}' + self.ONE + self.TWO + self.ALL + "{{< /switches >}}\n")
        # The name stays in each line, so no result is unnamed, script or not.
        for label in ("Sw A", "Sw B"):
            self.assertIn(f'<p class="fig-label">{label}</p>', html)
        css = (ROOT / "assets/css/extended/60-guide.css").read_text(encoding="utf-8")
        # Off the screen only while the switches work, and still read aloud.
        rule = re.search(r"\.fig-mode\.is-live \.fig-line > \.fig-label,\s*"
                         r"\.fig--switches\.is-live \.fig-line > \.fig-label \{([^}]*)\}", css)
        self.assertIsNotNone(rule)
        self.assertIn("clip-path: inset(50%)", rule.group(1))
        self.assertNotIn("display", rule.group(1))
        self.assertNotIn("visibility", rule.group(1))

    def test_a_stepper_takes_one_switch_under_its_steps(self):
        html = self.html('{{< stepper title="S" >}}' + self.STEPS + "{{< mode >}}" + self.ON + self.OFF
                         + "{{< /mode >}}{{< /stepper >}}\n")
        self.assertIn('<input type="checkbox" role="switch" checked><span>Mode on</span>', html)
        self.assertIn("Held.", html)
        self.assertIn("Loose.", html)
        self.assertIn('<span class="fig-count">1 of 2</span>', html)
        self.assertLess(html.index('class="fig-panels"'), html.index('class="fig-mode"'))

    def test_mistakes_stop_the_build(self):
        board = '{{< switches title="T" >}}%s{{< /switches >}}'
        both = self.ONE + self.TWO
        step = '{{< stepper title="S" >}}' + self.STEPS + "%s{{< /stepper >}}"
        mode = "{{< mode >}}" + self.ON + self.OFF + "{{< /mode >}}"
        for name, body, said in (
            ("no-title", "{{< switches >}}" + both + self.ALL + "{{< /switches >}}", "needs a title"),
            ("one-switch", board % (self.ONE + self.ALL), "at least two switches"),
            ("no-all-on", board % both, "exactly one all-on"),
            ("two-all-on", board % (both + self.ALL + self.ALL), "exactly one all-on"),
            ("prose", board % (both + " lost words " + self.ALL), "would be dropped"),
            ("no-label", board % (both + "{{< switch >}}x{{< /switch >}}" + self.ALL), "needs a label"),
            ("empty", board % (both + '{{< switch label="c" >}} {{< /switch >}}' + self.ALL), "needs words inside"),
            ("empty-all-on", board % (both + "{{< all-on >}} {{< /all-on >}}"), "needs words inside"),
            ("html", board % (both + "{{< all-on >}}<name>{{< /all-on >}}"), "would be dropped"),
            ("extra-argument", board % (both + '{{< switch label="c" still="s" >}}x{{< /switch >}}' + self.ALL), "still would be dropped"),
            ("all-on-argument", board % (both + '{{< all-on label="c" >}}x{{< /all-on >}}'), "takes no arguments"),
            ("mode-argument", step % ('{{< mode ask="q" >}}' + self.ON + self.OFF + "{{< /mode >}}"), "takes no arguments"),
            ("switch-alone", self.ONE, "only switches can hold it"),
            ("all-on-alone", self.ALL, "only switches can hold it"),
            ("step-in-switches", board % (both + self.ALL + self.ON), "can hold it"),
            ("mode-alone", mode, "only a stepper can hold it"),
            ("mode-in-toggle", '{{< toggle title="T" >}}' + self.STEPS + mode + "{{< /toggle >}}", "only a stepper can hold it"),
            ("two-modes", step % (mode + mode), "only one mode"),
            ("mode-one-step", step % ("{{< mode >}}" + self.ON + "{{< /mode >}}"), "exactly two steps"),
            ("mode-three-steps", step % ("{{< mode >}}" + self.ON + self.OFF + self.ON + "{{< /mode >}}"), "exactly two steps"),
            ("mode-prose", step % ("{{< mode >}}" + self.ON + " lost " + self.OFF + "{{< /mode >}}"), "would be dropped"),
        ):
            with self.subTest(name), tempfile.TemporaryDirectory() as tmp:
                result, _ = build(tmp, {"posts/bad.md": page('title = "Bad"\nlayout = "guide"', body)})
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(said, result.stdout + result.stderr)


class DataChartShortcodeTest(unittest.TestCase):
    """Animated stat and chart shortcodes (layouts/shortcodes/stat.html, chart.html)."""

    def test_stat_and_charts_render_accessible_markup_once(self):
        body = (
            '{{< stat value="8211" label="PRs merged across my repos in 2026" >}}\n\n'
            '{{< chart type="line" title="Monthly merges" subtitle="REST API" unit=" PRs" '
            'data="Jan:1,Feb:22,Mar:1286,Apr:1997" >}}\n\n'
            '{{< chart type="bar" title="Top projects" subtitle="Top 2" unit=" PRs" '
            'data="Project A:2170,Project B:1333" >}}\n'
        )
        with tempfile.TemporaryDirectory() as tmp:
            result, out = build(tmp, {"posts/metrics.md": page('title = "Metrics"\ndate = "2027-01-01"', body)})
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            html = (out / "posts/metrics/index.html").read_text(encoding="utf-8")
        self.assertIn("8,211", html)
        self.assertIn("data-dc-stat", html)
        self.assertIn('class="dc-line-svg"', html)
        self.assertIn('class="dc-bars"', html)
        self.assertEqual(html.count('<div class="sr-only">'), 2)
        self.assertRegex(html, r'<div class="sr-only">\s*<table>')
        self.assertIn("1,997 PRs", html)
        self.assertIn("2,170 PRs", html)
        self.assertEqual(len(re.findall(r"<script[^>]*/js/data-charts\.", html)), 1)
        ids = re.findall(r'\sid="?([^" >]+)', html)
        self.assertEqual(sorted({i for i in ids if ids.count(i) > 1}), [])

    def test_invalid_inputs_fail_the_build(self):
        for name, body, said in (
            ("bad-type", '{{< chart type="pie" title="T" data="A:1" >}}', 'type must be "line" or "bar"'),
            ("missing-title", '{{< chart type="bar" data="A:1" >}}', "title is required"),
            ("bad-pair", '{{< chart type="bar" title="T" data="OnlyLabel" >}}', "malformed data pair"),
            ("non-numeric", '{{< chart type="line" title="T" data="A:nope" >}}', "non-numeric value"),
            ("stat-no-value", '{{< stat label="L" >}}', "value is required"),
            ("stat-no-label", '{{< stat value="10" >}}', "label is required"),
        ):
            with self.subTest(name), tempfile.TemporaryDirectory() as tmp:
                result, _ = build(tmp, {"posts/bad.md": page('title = "Bad"', body)})
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(said, result.stdout + result.stderr)


if __name__ == "__main__":
    unittest.main()
