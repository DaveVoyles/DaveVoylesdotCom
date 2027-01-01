#!/usr/bin/env python3
"""Checks the Stories page, Earlier work and the post foot on a fixture site.

The site's own layouts, data and config build made-up content. Needs hugo and
the PaperMod submodule, like the site build itself.
"""
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def page(front, body="Some words.\n"):
    return "+++\n" + front + "\n+++\n\n" + body


def post(title, date, extra="", body="Some words.\n"):
    return page(f'title = "{title}"\ndate = "{date}"\ntopics = ["Tech"]\n{extra}', body)


def agent(title, date, stop, kind, extra=""):
    return post(title, date, f'stop = "{stop}"\npost_kind = "{kind}"\n{extra}')


FIXTURE = {
    "posts/old-one.md": post("Old one", "2014-05-01", 'tags = ["UDK"]', "Uses [[Unity]] here.\n"),
    "posts/old-two.md": post("Old two", "2024-05-01"),
    "posts/the-guide.md": agent("The guide", "2026-02-01", "brief", "guide"),
    "posts/a-story.md": agent("A story", "2026-03-01", "check", "story",
                              'tags = ["CI", "Obscure"]\nseries = ["S"]'),
    "posts/later.md": agent("Later", "2099-01-01", "check", "story"),
    "stories.md": page('title = "Stories"\nlayout = "stories"\nurl = "/stories/"'),
    "earlier-work.md": page('title = "Earlier work"\nlayout = "earlier-work"\nurl = "/earlier-work/"'),
    "archives.md": page('title = "Archives"\nlayout = "archives"\nurl = "/archives/"'),
}


class WayfindingTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        site = Path(cls.tmp.name)
        for name in ("layouts", "assets", "data", "themes/PaperMod"):
            shutil.copytree(ROOT / name, site / name)
        shutil.copy(ROOT / "hugo.toml", site)
        for name, text in FIXTURE.items():
            path = site / "content" / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        cls.out = site / "public"
        subprocess.run(["hugo", "--quiet", "--source", str(site), "--destination", str(cls.out)], check=True)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def read(self, address):
        return (self.out / address / "index.html").read_text(encoding="utf-8")

    def main(self, address):
        html = self.read(address)
        return html[html.index('<main class="main"'):html.index("</main>")]

    def test_menu(self):
        html = self.read("stories")
        menu = html[html.index('<ul id="menu"'):]
        menu = menu[:menu.index("</ul>")]
        words = ("The Guide", "Stories", "About", "Earlier work", "Search")
        places = [menu.index(f">{word}</a>") for word in words]
        self.assertEqual(places, sorted(places))
        self.assertEqual(menu.count("<a "), len(words))

    def test_stories_groups_by_stop_and_says_when_a_stop_has_none(self):
        html = self.main("stories")
        self.assertEqual(html.count('class="stop-group"'), 8)
        groups = dict(zip(("meet", "brief", "remember", "equip", "delegate", "check", "control", "run"),
                          html.split('class="stop-group"')[1:]))
        empty = "Stories land here as they are written."
        self.assertIn("The instruction file that stops it guessing", groups["brief"])
        self.assertIn(">Guide</span> <span>The guide</span>", groups["brief"])
        self.assertIn(empty, groups["brief"])
        self.assertIn(">Story</span> <span>A story</span>", groups["check"])
        self.assertNotIn(empty, groups["check"])
        self.assertNotIn("Later", html)
        self.assertNotIn("Old one", html)

    def test_older_posts_are_listed_only_under_earlier_work(self):
        earlier = self.main("earlier-work")
        for title in ("Old one", "Old two"):
            self.assertIn(title, earlier)
        self.assertNotIn("A story", earlier)
        for address in ("", "stories", "archives", "posts"):
            with self.subTest(address):
                self.assertNotIn("Old one", self.read(address))
                self.assertNotIn("Old two", self.read(address))
        self.assertIn("<b>2</b>", self.main(""))  # the topic chip counts the two agent posts

    def test_banner_and_links_stay_on_one_side_of_2026(self):
        old, new = self.read("posts/old-one"), self.read("posts/a-story")
        self.assertIn('<p class="earlier-banner"><span>Earlier work</span> <time datetime="2014">2014</time> '
                      '<a href="/start-here/">See the whole map</a></p>', old)
        self.assertNotIn("earlier-banner", new)
        self.assertNotIn("A story", old)
        self.assertNotIn("Old two", new)
        self.assertIn("Uses Unity here.", old)

    def test_agent_post_shows_listed_tags_and_its_stop(self):
        new = self.read("posts/a-story")
        self.assertIn('href="https://davevoyles.com/tags/ci/"', new)
        self.assertNotIn('href="https://davevoyles.com/tags/obscure/"', new)
        self.assertTrue((self.out / "tags/obscure/index.html").is_file())
        self.assertNotIn('class="stop-link"', new)
        self.assertNotIn('class="related-posts"', new)
        self.assertIn('href="https://davevoyles.com/tags/udk/"', self.read("posts/old-one"))
        self.assertIn('class="related-posts"', self.read("posts/old-one"))


if __name__ == "__main__":
    unittest.main()
