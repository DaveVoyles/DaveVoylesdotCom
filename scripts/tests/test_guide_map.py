#!/usr/bin/env python3
"""The guide's map behind its switch (plan 0009 D16): the pages and the gate.

The site's own layouts, data and config build made-up content, once with the
setting off and once with it on. Needs hugo and the PaperMod submodule.
"""
import importlib.util
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("gate", ROOT / "scripts/check-guide-map.py")
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)

STOPS = ("meet", "brief", "remember", "equip", "delegate", "check", "control", "run")
NOW = datetime(2026, 6, 1, tzinfo=timezone.utc)


def env(value=None):
    """This process's environment with the switch set or removed."""
    out = {k: v for k, v in os.environ.items() if k.upper() != "HUGO_PARAMS_GUIDEMAP"}
    if value is not None:
        out["HUGO_PARAMS_GUIDEMAP"] = value
    return out


def post(title, stop, kind, date="2026-01-02", extra=""):
    return (f'+++\ntitle = "{title}"\ndate = "{date}"\nstop = "{stop}"\n'
            f'post_kind = "{kind}"\n{extra}+++\n\nSome words.\n')


FIXTURE = {
    "posts/the-guide.md": post("The guide", "brief", "guide"),
    "posts/a-story.md": post("A story", "check", "story"),
    "posts/draft-guide.md": post("Draft guide", "meet", "guide", extra="draft = true\n"),
    "posts/future-guide.md": post("Future guide", "equip", "guide", date="2099-01-01"),
    "posts/future-story.md": post("Future story", "check", "story", date="2099-01-01"),
    "start-here.md": '+++\ntitle = "Old title"\ndescription = "Old description."\nurl = "/start-here/"\n'
                     'guide_map = true\n+++\n\nThe old words.\n',
}


def build(site, out, value, *flags):
    subprocess.run(["hugo", "--quiet", "--source", str(site), "--destination", str(out), *flags],
                   check=True, env=env(value))
    return out


class Pages(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        site = Path(cls.tmp.name)
        for name in ("layouts", "assets", "data", "themes/PaperMod"):
            shutil.copytree(ROOT / name, site / name)
        shutil.copytree(ROOT / "content/stops", site / "content/stops")
        shutil.copy(ROOT / "hugo.toml", site)
        for name, text in FIXTURE.items():
            path = site / "content" / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        cls.off = build(site, site / "off", "false")
        cls.on = build(site, site / "on", "true")
        # A preview build renders drafts and future posts; a stop still lists neither.
        cls.preview = build(site, site / "preview", "true", "--buildDrafts", "--buildFuture")

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def main(self, out, address):
        html = (out / address / "index.html").read_text(encoding="utf-8")
        return html[html.index('<main class="main"'):html.index("</main>")]

    def test_off_has_no_stop_pages_no_map_and_no_map_styles(self):
        self.assertFalse((self.off / "stops").exists())
        self.assertEqual(list(self.off.rglob("guide-map*")), [])
        self.assertIn("The old words.", self.main(self.off, "start-here"))
        home = self.main(self.off, "")
        self.assertNotIn("Start at stop 1", home)
        self.assertNotIn("stops/", home)

    def test_on_has_a_page_for_each_stop_with_its_number_name_and_subtitle(self):
        self.assertEqual(sorted(p.name for p in (self.on / "stops").iterdir()), sorted(STOPS))
        for number, stop in enumerate(STOPS, 1):
            with self.subTest(stop):
                self.assertIn(f"Stop {number} of 8", self.main(self.on, f"stops/{stop}"))
        brief = self.main(self.on, "stops/brief")
        self.assertIn("<h1>Brief</h1>", brief)
        self.assertIn("The instruction file that stops it guessing", brief)

    def test_a_stop_page_lists_its_guide_and_stories(self):
        self.assertIn("<span>The guide</span>", self.main(self.on, "stops/brief"))
        self.assertIn("Stories land here as they are written.", self.main(self.on, "stops/brief"))
        check = self.main(self.on, "stops/check")
        self.assertIn("<span>A story</span>", check)
        self.assertNotIn("Stories land here", check)
        self.assertNotIn('class="stop-guide"', check)

    def test_drafts_and_future_posts_are_never_listed_even_in_a_preview(self):
        for out in (self.on, self.preview):
            for address in ("", "start-here", *(f"stops/{s}" for s in STOPS)):
                with self.subTest(build=out.name, page=address):
                    html = self.main(out, address).split('class="ledger"')[0]
                    for title in ("Draft guide", "Future guide", "Future story"):
                        self.assertNotIn(title, html)

    def test_map_page_is_an_ordered_list_of_eight_links(self):
        html = self.main(self.on, "start-here")
        self.assertNotIn("The old words.", html)
        self.assertIn("Eight stops. Start anywhere, or start at the beginning.", html)
        ol = html[html.index("<ol"):]
        self.assertEqual(re.findall(r'class="map-name" href="/stops/([a-z]+)/"', ol), list(STOPS))
        self.assertIn("<summary>Stories from this stop (1)</summary>", ol)

    def test_home_is_the_map(self):
        html = self.main(self.on, "")
        self.assertIn('<a class="home-btn" href="/stops/meet/">Start at stop 1</a>', html)
        self.assertIn('<a class="home-more" href="/start-here/">See the whole map</a>', html)
        self.assertNotIn("ribbon-link", html)
        # one list per width: tablet and desktop on the ribbon, a phone's in rows
        for pattern in (r'class="ribbon-stop" href="/stops/([a-z]+)/"', r'class="map-row" href="/stops/([a-z]+)/"'):
            found = re.findall(pattern, html)
            self.assertEqual(found[:8], list(STOPS))
            self.assertEqual(len(found) % 8, 0)

    def test_map_page_has_the_approved_title_and_description_only_when_on(self):
        sub = "A field guide in eight stops, from someone who works with agents every day."
        for out, title, description in ((self.off, "Old title", "Old description."),
                                        (self.on, "The Agent Field Guide", sub)):
            with self.subTest(out.name):
                html = (out / "start-here/index.html").read_text(encoding="utf-8")
                self.assertIn(f"<title>{title} | Dave Voyles</title>", html)
                self.assertIn(f'<meta name="description" content="{description}">', html)
                self.assertIn(f'<meta property="og:title" content="{title}">', html)
                self.assertIn(f'<meta name="twitter:title" content="{title}">', html)
                for name in ("index.json", "index.xml"):
                    self.assertIn(title, (out / name).read_text(encoding="utf-8"))
        for name in ("start-here/index.html", "index.json", "index.xml"):
            text = (self.on / name).read_text(encoding="utf-8")
            for old in ("Old title", "Old description", "The old words"):
                self.assertNotIn(old, text, name)

    def test_a_stop_page_marks_the_guide_in_the_menu_and_carries_no_structured_data(self):
        for stop in STOPS:
            with self.subTest(stop):
                html = (self.on / "stops" / stop / "index.html").read_text(encoding="utf-8")
                current = re.findall(r'<a href="[^"]*?/([a-z-]+)/" aria-current="page">', html)
                self.assertEqual(current, ["start-here"])
                self.assertNotIn("application/ld+json", html)
                self.assertNotIn("0001-01-01", html)

    def test_linked_ribbon_tags_sit_beside_the_stop_name(self):
        html = self.main(self.on, "")
        self.assertNotIn("ribbon-tag", html)
        for name, tag in (("Meet", "Start"), ("Let it run", "End")):
            self.assertEqual(len(re.findall(
                rf'<span class="map-name">{name}</span> <span class="map-flag">{tag}</span></span> '
                r'<span class="map-sub">', html)), 2, name)

    def test_stop_pages_stay_out_of_the_feed(self):
        self.assertNotIn("/stops/", (self.on / "index.xml").read_text(encoding="utf-8"))


next_spec = importlib.util.spec_from_file_location("next_gate", ROOT / "scripts/check-next-stop.py")
next_gate = importlib.util.module_from_spec(next_spec)
next_spec.loader.exec_module(next_gate)


class NextStop(unittest.TestCase):
    """The strip, the next-stop button and their gate (plan 0009 D17)."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.site = site = Path(cls.tmp.name)
        for name in ("layouts", "assets", "data", "themes/PaperMod"):
            shutil.copytree(ROOT / name, site / name)
        shutil.copytree(ROOT / "content/stops", site / "content/stops")
        shutil.copy(ROOT / "hugo.toml", site)
        config = site / "hugo.toml"
        config.write_text(config.read_text(encoding="utf-8").replace("guideMap = true", "guideMap = false"), encoding="utf-8")
        files = {
            "brief-guide": post("Brief guide", "brief", "guide", extra='layout = "guide"\n'),
            "plain-guide": post("Plain guide", "delegate", "guide"),
            "check-story": post("Check story", "check", "story"),
            "last-story": post("Last story", "run", "story"),
            "draft-guide": post("Draft guide", "remember", "guide", extra="draft = true\n"),
            "future-story": post("Future story", "meet", "story", date="2099-01-01"),
            "old-post": post("Old post", "meet", "story", date="2014-01-01"),
        }
        (site / "content/posts").mkdir(parents=True)
        (site / "content/start-here.md").write_text(FIXTURE["start-here.md"], encoding="utf-8")
        for name, text in files.items():
            (site / f"content/posts/{name}.md").write_text(text, encoding="utf-8")
        cls.off = build(site, site / "off", "false")
        cls.on = build(site, site / "on", "true", "--buildFuture")

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def page(self, address, out=None):
        return ((out or self.on) / address / "index.html").read_text(encoding="utf-8")

    def next_link(self, address):
        return re.findall(r'data-next-link href="([^"]+)">([^<]+)</a>', self.page(address))

    def test_each_agent_post_names_its_stop_and_the_next(self):
        html = self.page("posts/check-story")
        self.assertIn(">Stop 6 of 8 · Check</a>", html)
        self.assertIn("How to know the work is right", html)
        self.assertEqual(self.next_link("posts/check-story"), [("/stops/control/", "Next stop: 7 · Control")])

    def test_next_stop_goes_to_a_published_guide_and_never_to_a_draft(self):
        self.assertEqual(self.next_link("stops/meet"), [("/posts/brief-guide/", "Next stop: 2 · Brief")])
        self.assertEqual(self.next_link("posts/brief-guide"), [("/stops/remember/", "Next stop: 3 · Remember")])

    def test_under_the_button_a_guide_counts_and_a_story_links_its_stops_guide(self):
        self.assertIn("<span data-count>0</span> of 8 stops read", self.page("posts/brief-guide"))
        story = self.page("posts/check-story")
        self.assertNotIn("data-read-count", story)
        self.assertNotIn('class="next-more"', story)  # stop 6 has no guide yet
        # A copy of the site with two more stories: stop 2 has a published guide, stop 3 only a draft.
        with tempfile.TemporaryDirectory() as tmp:
            site = Path(tmp, "site")
            shutil.copytree(self.site, site, ignore=shutil.ignore_patterns("on", "off"))
            for name, stop in (("brief-story", "brief"), ("remember-story", "remember")):
                (site / f"content/posts/{name}.md").write_text(post(name, stop, "story"), encoding="utf-8")
            out = build(site, site / "on", "true")
            self.assertIn('<p class="next-more"><a href="/posts/brief-guide/"><span class="map-kind">Guide</span> '
                          "<span>Brief guide</span></a></p>", self.page("posts/brief-story", out))
            self.assertNotIn('class="next-more"', self.page("posts/remember-story", out))

    def test_the_last_stop_leads_back_to_the_map(self):
        for address in ("posts/last-story", "stops/run"):
            with self.subTest(address):
                self.assertEqual(self.next_link(address), [("/start-here/", "See the whole map")])

    def test_only_a_guide_marks_its_stop_read_at_its_end(self):
        for address, stop in (("posts/brief-guide", "2"), ("posts/plain-guide", "5")):
            with self.subTest(address):
                html = self.page(address)
                self.assertIn(f'data-guide-end="{stop}"', html)
                self.assertIn("/js/guide-progress", html)
        for address in ("posts/check-story", "stops/brief"):
            with self.subTest(address):
                self.assertNotIn("data-guide-end", self.page(address))
                self.assertNotIn("/js/guide-progress", self.page(address))

    def test_an_older_post_has_neither_strip_nor_button(self):
        html = self.page("posts/old-post")
        self.assertNotIn("here-strip", html)
        self.assertNotIn("data-next-link", html)

    def test_off_has_no_strip_button_panel_or_script(self):
        for path in self.off.rglob("*.html"):
            html = path.read_text(encoding="utf-8")
            for word in ("here-strip", "data-next-link", "data-guide-end", "map-progress", "guide-progress"):
                self.assertNotIn(word, html, f"{word} in {path}")

    def test_the_map_has_the_progress_words(self):
        html = self.page("start-here")
        for words in ("<span data-count>0</span> of 8 stops read", "Clear my progress",
                      "Your place is saved in this browser only."):
            self.assertIn(words, html)

    def test_the_gate_passes_the_real_layouts_and_fails_a_dead_end(self):
        bad, count = next_gate.dead_ends(self.site / "content/posts", self.on)
        self.assertEqual((bad, count), ([], 8 + 5))
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp, "built")
            shutil.copytree(self.on, out)
            for address in ("posts/check-story", "stops/equip"):
                page = out / address / "index.html"
                page.write_text(page.read_text(encoding="utf-8").replace("data-next-link", ""), encoding="utf-8")
            (out / "posts/last-story/index.html").unlink()
            bad, _ = next_gate.dead_ends(self.site / "content/posts", out)
        self.assertEqual(bad, ["stops/equip: no next-stop link", "posts/check-story: no next-stop link",
                               "posts/last-story: no page was built"])

    def run_gate(self, value):
        return subprocess.run(
            ["python3", str(ROOT / "scripts/check-next-stop.py"), str(self.site / "content/posts"),
             str(self.site / "hugo.toml")], env=env(value), capture_output=True, text=True)

    def test_the_gate_runs_only_with_the_setting_on(self):
        template = self.site / "layouts/partials/next-stop.html"
        real = template.read_text(encoding="utf-8")
        template.write_text("", encoding="utf-8")
        try:
            off, on = self.run_gate(None), self.run_gate("true")
        finally:
            template.write_text(real, encoding="utf-8")
        self.assertEqual(off.returncode, 0, off.stdout + off.stderr)
        self.assertEqual(on.returncode, 1, on.stdout + on.stderr)
        self.assertIn("no next-stop link", on.stderr)


class Gate(unittest.TestCase):
    def missing(self, *posts):
        with tempfile.TemporaryDirectory() as tmp:
            for i, text in enumerate(posts):
                Path(tmp, f"p{i}.md").write_text(text, encoding="utf-8")
            return gate.stops_without_a_guide(tmp, NOW)

    def test_a_published_guide_at_every_stop_passes(self):
        self.assertEqual(self.missing(*(post(s, s, "guide") for s in STOPS)), [])

    def test_only_a_published_guide_counts(self):
        for name, text in {
            "story": post("T", "meet", "story"),
            "draft": post("T", "meet", "guide", extra="draft = true\n"),
            "future": post("T", "meet", "guide", date="2099-01-01"),
            "future publishDate": post("T", "meet", "guide", extra='publishDate = "2099-01-01"\n'),
            "expired": post("T", "meet", "guide", extra='expiryDate = "2026-02-01"\n'),
            "unlisted": post("T", "meet", "guide", extra="hiddenInHomeList = true\n"),
            "before 2026": post("T", "meet", "guide", date="2014-01-01"),
            "unreadable date": post("T", "meet", "guide", date="soon"),
        }.items():
            with self.subTest(name):
                self.assertIn("meet", self.missing(text))

    def test_what_switches_it_on(self):
        for config, value, on in (
            ("[params]\nguideMap = false\n", None, False),
            ("[params]\n# guideMap = true\n", None, False),
            ("[params]\nguideMap = false\n", "false", False),
            ("[params]\nguideMap = true\n", None, True),
            ('[params]\nguidemap = "TRUE"\n', None, True),
            ("params.guideMap = true\n", None, True),
            ("[params]\nguideMap = false\n", "true", True),
        ):
            with self.subTest(config=config, env=value):
                self.assertEqual(gate.is_on(config, {} if value is None else {"HUGO_PARAMS_GUIDEMAP": value}), on)

    def test_a_config_folder_fails_the_gate_because_it_is_not_read(self):
        with tempfile.TemporaryDirectory() as tmp:
            config = Path(tmp, "hugo.toml")
            config.write_text("[params]\nguideMap = false\n", encoding="utf-8")
            args = ["python3", str(ROOT / "scripts/check-guide-map.py"), tmp, str(config)]
            ok = subprocess.run(args, env=env(), capture_output=True, text=True)
            self.assertEqual(ok.returncode, 0, ok.stdout + ok.stderr)
            folder = Path(tmp, "config/_default")
            folder.mkdir(parents=True)
            (folder / "params.toml").write_text("guideMap = true\n", encoding="utf-8")
            refused = subprocess.run(args, env=env(), capture_output=True, text=True)
            self.assertEqual(refused.returncode, 1, refused.stdout + refused.stderr)
            self.assertIn("config/", refused.stderr)

    def check_content(self, value, posts):
        with tempfile.TemporaryDirectory() as tmp:
            for i, text in enumerate(posts):
                Path(tmp, f"p{i}.md").write_text(text, encoding="utf-8")
            return subprocess.run([str(ROOT / "scripts/check-content.sh")],
                                  env={**env(value), "POSTS_DIR": tmp}, capture_output=True, text=True)

    def test_the_content_gate_refuses_the_switch_with_a_hole_in_the_line(self):
        posts = [post(s, s, "guide", extra=f'cover_object = "c-{s}"\n') for s in STOPS]
        full = self.check_content("true", posts)
        self.assertEqual(full.returncode, 0, full.stdout + full.stderr)
        hole = self.check_content("true", posts[1:])
        self.assertEqual(hole.returncode, 1, hole.stdout + hole.stderr)
        self.assertIn("no published guide at stop meet", hole.stderr)
        off = self.check_content(None, posts[1:])
        self.assertEqual(off.returncode, 0, off.stdout + off.stderr)


class SubStories(unittest.TestCase):
    """Sub-tracks, stop_order, stop_hidden, guide footer list, and stop-scoped nav."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        site = Path(cls.tmp.name)
        for name in ("layouts", "assets", "data", "themes/PaperMod"):
            shutil.copytree(ROOT / name, site / name)
        shutil.copytree(ROOT / "content/stops", site / "content/stops")
        shutil.copy(ROOT / "hugo.toml", site)
        posts = {
            "posts/meet-guide.md": post(
                "Meet Guide", "meet", "guide", date="2026-01-01",
                extra='layout = "guide"\nstop_track = "first-steps"\nstop_order = 0\n',
            ),
            "posts/second-step.md": post(
                "Second Step", "meet", "story", date="2026-02-01",
                extra='stop_track = "first-steps"\nstop_order = 2\nstory_type = "pattern"\n',
            ),
            "posts/first-step.md": post(
                "First Step", "meet", "story", date="2026-01-10",
                extra='stop_track = "first-steps"\nstop_order = 1\nstory_type = "on-ramp"\n',
            ),
            "posts/hidden-note.md": post(
                "Hidden Note", "meet", "story", date="2026-01-05",
                extra='stop_hidden = true\nstory_type = "field-note"\n',
            ),
            "start-here.md": FIXTURE["start-here.md"],
            "stories.md": '+++\ntitle = "Stories"\nlayout = "stories"\nurl = "/stories/"\n+++\n',
        }
        for name, text in posts.items():
            path = site / "content" / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        cls.out = build(site, site / "public", "true")

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def read(self, address):
        return (self.out / address / "index.html").read_text(encoding="utf-8")

    def test_tracks_sort_by_stop_order_omit_empty_and_hide_hidden_story(self):
        stop_html = self.read("stops/meet")
        self.assertIn("First steps", stop_html)
        self.assertNotIn("When week one breaks", stop_html)
        self.assertNotIn("Hidden Note", stop_html)
        self.assertLess(stop_html.index("First Step"), stop_html.index("Second Step"))
        self.assertIn('<span class="story-type">on ramp</span>', stop_html)
        stories_html = self.read("stories")
        self.assertIn("8 stops &middot; 3 guides and stories", stories_html)
        self.assertNotIn("Hidden Note", stories_html)
        map_html = self.read("start-here")
        self.assertIn("<summary>Stories from this stop (2)</summary>", map_html)

    def test_hidden_post_stays_live_with_next_stop_link_and_no_stop_nav(self):
        html = self.read("posts/hidden-note")
        self.assertIn("Hidden Note", html)
        self.assertIn("data-next-link", html)
        self.assertNotIn('class="paginav"', html)

    def test_guide_footer_lists_grouped_stories_below_read_marker(self):
        html = self.read("posts/meet-guide")
        self.assertLess(html.index('data-guide-end="1"'), html.index('id="guide-stop-stories"'))
        self.assertIn("First Step", html)
        self.assertIn("Second Step", html)
        self.assertNotIn("Hidden Note", html)

    def test_stop_scoped_prev_next_follows_curated_sequence(self):
        first = self.read("posts/first-step")
        self.assertIn("Earlier in Meet", first)
        self.assertIn("Meet Guide", first)
        self.assertIn("Next in Meet", first)
        self.assertIn("Second Step", first)
        second = self.read("posts/second-step")
        self.assertIn("Earlier in Meet", second)
        self.assertIn("First Step", second)
        self.assertNotIn("Next in Meet", second)


if __name__ == "__main__":
    unittest.main()
