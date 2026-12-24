#!/usr/bin/env python3
"""Builds the site and checks what the post and list layouts promise.

Needs hugo and the PaperMod submodule, like the site build itself.
"""
import json
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]

FOLLOW = (
    "New guides land here first. Follow along on "
    '<a href="https://www.linkedin.com/in/davevoyles/">LinkedIn</a> or '
    '<a href="https://x.com/DaveVoyles">X</a>.'
)


class LayoutTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.out = Path(cls.tmp.name)
        subprocess.run(
            ["hugo", "--quiet", "--destination", str(cls.out)],
            cwd=ROOT,
            check=True,
        )
        cls.pages = {p: p.read_text(encoding="utf-8") for p in cls.out.rglob("*.html")}
        cls.posts = {
            p: html
            for p, html in cls.pages.items()
            if p.is_relative_to(cls.out / "posts") and '<article class="post-single">' in html
        }

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_every_post_ends_with_the_follow_line_above_older_and_newer(self):
        self.assertGreater(len(self.posts), 50)
        for path, html in self.posts.items():
            with self.subTest(post=path.parent.name):
                self.assertEqual(html.count(FOLLOW), 1)
                if 'class="paginav"' in html:
                    self.assertLess(html.index(FOLLOW), html.index('class="paginav"'))

    def test_follow_line_is_only_on_posts(self):
        for path, html in self.pages.items():
            if path not in self.posts:
                self.assertNotIn("New guides land here first", html, str(path))

    def test_no_bio_rail(self):
        for path, html in self.pages.items():
            self.assertNotIn("site-sidebar", html, str(path))

    def test_pages_load_no_script_or_style_from_another_host(self):
        remote = re.compile(
            r"""<(?:script\b[^>]*\bsrc|link\b[^>]*\brel=["']?(?:stylesheet|preload|preconnect)\b[^>]*\bhref)"""
            r"""=["']?(?:https?:)?//(?!davevoyles\.com)[^"' >]+""",
        )
        for path, html in self.pages.items():
            self.assertIsNone(remote.search(html), str(path))
        for js in self.out.rglob("*.js"):
            if "vendor" not in js.parts:
                self.assertNotIn("cdn.jsdelivr.net", js.read_text(encoding="utf-8"), str(js))

    def test_search_summaries_are_plain_text(self):
        index = json.loads((self.out / "index.json").read_text(encoding="utf-8"))
        tag = re.compile(r"</?(?:p|h[1-6]|div|figure|a|em|strong|ul|ol|li)\b[^>]*>")
        bad = [e["permalink"] for e in index if tag.search(e["summary"])]
        self.assertEqual(bad, [])


if __name__ == "__main__":
    unittest.main()
