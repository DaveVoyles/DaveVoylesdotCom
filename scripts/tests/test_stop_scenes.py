#!/usr/bin/env python3
"""The stop scenes (plan 0009 D18): which pages get one, and what stays.

The site's own layouts, assets and config build made-up content, with the
guide's map off and on. Needs hugo and the PaperMod submodule.
"""
import os
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def post(title, stop, kind, extra="", cover=""):
    return (f'+++\ntitle = "{title}"\ndate = "2026-01-02"\nstop = "{stop}"\n'
            f'post_kind = "{kind}"\nlayout = "guide"\n{extra}'
            f'[cover]\nimage = "/images/posts/{title}-drawn.svg"\n{cover}+++\n\nSome words.\n')


FIXTURE = {
    "brief-guide": post("brief-guide", "brief", "guide"),
    "captioned": post("captioned", "meet", "guide", cover='caption = "Mine"\n'),
    "control-guide": post("control-guide", "control", "guide"),
    "run-guide": post("run-guide", "run", "guide"),
    # every real stop has a scene: the guide without one names no stop, and the
    # stop page without one is a made-up ninth stop (setUpClass), whose guide
    # has no layout = "guide", which takes the eight real stops only
    "bare-guide": post("bare-guide", "", "guide"),
    "bare-stop-guide": post("bare-stop-guide", "bare", "guide").replace('layout = "guide"\n', ""),
    "delegate-guide": post("delegate-guide", "delegate", "guide"),
    "check-guide": post("check-guide", "check", "guide"),
    "brief-story": post("brief-story", "brief", "story"),
    "remember-guide": post("remember-guide", "remember", "guide", cover='caption = "Mine"\n'),
    "photo": post("photo", "remember", "guide", cover='caption = "Mine"\n').replace("-drawn.svg", ".png"),
}


class StopScenes(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        site = Path(cls.tmp.name)
        for name in ("layouts", "assets", "data", "themes/PaperMod", "content/stops"):
            shutil.copytree(ROOT / name, site / name)
        shutil.copy(ROOT / "hugo.toml", site)
        with (site / "data/stops.yaml").open("a", encoding="utf-8") as stops:
            stops.write("- id: bare\n  name: Bare\n  subtitle: No drawing yet\n")
        (site / "content/posts").mkdir(parents=True)
        for name, text in FIXTURE.items():
            (site / f"content/posts/{name}.md").write_text(text, encoding="utf-8")
        for value, out in (("false", "off"), ("true", "on")):
            subprocess.run(["hugo", "--quiet", "--source", str(site), "--destination", str(site / out)],
                           check=True, env={**os.environ, "HUGO_PARAMS_GUIDEMAP": value})
        cls.off, cls.on = site / "off", site / "on"

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def main(self, out, address):
        html = (out / address / "index.html").read_text(encoding="utf-8")
        return html[html.index('<main class="main"'):html.index("</main>")]

    def scenes(self, html):
        return re.findall(r'<div class="scene-art scene-art--[a-z]+" data-scene="([a-z]+)" aria-hidden="true"', html)

    def test_a_guide_gets_its_stops_scene_with_the_map_off_in_place_of_the_drawn_cover(self):
        html = self.main(self.off, "posts/brief-guide")
        self.assertEqual(self.scenes(html), ["brief"])
        self.assertRegex(html, r'data-scene-src="/js/scenes/brief\.')
        self.assertIn('class="motion-btn" hidden', html)
        self.assertNotIn("data-phone-passed", html)
        self.assertNotIn("entry-cover", html)

    def test_a_captioned_drawn_cover_gives_way_and_its_words_stay_under_the_scene(self):
        html = self.main(self.off, "posts/captioned")
        self.assertEqual(self.scenes(html), ["meet"])
        self.assertNotIn("entry-cover", html)
        self.assertNotIn("captioned-drawn.svg", html)
        self.assertRegex(html, r'(?s)data-scene="meet".*<figcaption>Mine</figcaption>\s*</figure>')

    def test_a_cover_that_is_not_drawn_stays(self):
        html = self.main(self.off, "posts/photo")
        self.assertEqual(self.scenes(html), ["remember"])
        self.assertIn("entry-cover", html)
        self.assertEqual(html.count("<figcaption>Mine</figcaption>"), 1)

    def test_stop_3s_guide_and_stop_4s_page_get_their_scenes(self):
        html = self.main(self.off, "posts/remember-guide")
        self.assertEqual(self.scenes(html), ["remember"])
        self.assertNotIn("entry-cover", html)
        self.assertIn("<figcaption>Mine</figcaption>", html)
        equip = self.main(self.on, "stops/equip")
        self.assertEqual(self.scenes(equip), ["equip"])
        self.assertIn('data-scene-src="/js/scenes/equip.', equip)
        self.assertIn("stop-guide--alone", equip)

    def test_stories_and_stops_without_a_scene_are_unchanged(self):
        for name in ("bare-guide", "brief-story"):
            with self.subTest(name):
                html = self.main(self.off, f"posts/{name}")
                self.assertEqual(self.scenes(html), [])
                self.assertIn("entry-cover", html)
        bare = self.main(self.on, "stops/bare")
        self.assertEqual(self.scenes(bare), [])
        self.assertIn('class="ledger-thumb', bare)

    def test_stops_7_and_8_get_their_scenes_on_the_guide_and_the_stop_page(self):
        for stop in ("control", "run"):
            with self.subTest(stop):
                guide = self.main(self.off, f"posts/{stop}-guide")
                self.assertEqual(self.scenes(guide), [stop])
                self.assertNotIn("entry-cover", guide)
                page = self.main(self.on, f"stops/{stop}")
                self.assertEqual(self.scenes(page), [stop])
                self.assertIn(f'data-scene-src="/js/scenes/{stop}.', page)

    def test_stops_5_and_6_get_their_scenes_on_the_guide_and_the_stop_page(self):
        for stop in ("delegate", "check"):
            with self.subTest(stop):
                guide = self.main(self.off, f"posts/{stop}-guide")
                self.assertEqual(self.scenes(guide), [stop])
                self.assertNotIn("entry-cover", guide)
                page = self.main(self.on, f"stops/{stop}")
                self.assertEqual(self.scenes(page), [stop])
                self.assertIn(f'data-scene-src="/js/scenes/{stop}.', page)

    def test_the_stop_page_shows_the_scene_instead_of_the_guides_thumbnail(self):
        for stop in ("meet", "brief"):
            with self.subTest(stop):
                html = self.main(self.on, f"stops/{stop}")
                self.assertEqual(self.scenes(html), [stop])
                self.assertIn(f'data-scene-src="/js/scenes/{stop}.', html)
                guide = html[html.index('class="stop-guide'):html.index('class="stop-stories"')]
                self.assertNotIn("ledger-thumb", guide)
                self.assertIn('class="map-guide"', guide)


class StopSceneStyles(unittest.TestCase):
    def rules(self, path):
        css = re.sub(r"/\*.*?\*/", "", (ROOT / path).read_text(encoding="utf-8"), flags=re.S)
        return [(s.strip(), body) for s, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css)]

    def test_the_guide_card_is_ringed_on_keyboard_focus(self):
        # the card clips its overflow, so an outline on the link inside it cannot be seen
        ring = dict(self.rules("assets/css/guide-map.css")).get(".stop-guide:has(.map-guide:focus-visible)", "")
        self.assertIn("outline:", ring)

    def test_the_guide_card_answers_hover_with_its_border_not_a_shadow(self):
        rules = dict(self.rules("assets/css/guide-map.css"))
        hover = rules.get(".stop-guide:has(.map-guide:hover)", "")
        self.assertIn("border-color:", hover)
        self.assertNotIn("box-shadow", hover)

    def test_a_narrow_phone_gets_the_44px_pause_button(self):
        css = (ROOT / "assets/css/extended/51-stop-scenes.css").read_text(encoding="utf-8")
        narrow = css[css.index("@media not all and (min-width: 640px)"):]
        self.assertRegex(narrow, r"\.stop-scene > \.motion-btn \{[^}]*width: 44px")
        self.assertRegex(narrow, r"\.stop-scene > \.motion-btn span \{[^}]*clip-path")

    def test_the_caption_under_a_scene_balances_its_lines(self):
        caption = dict(self.rules("assets/css/extended/51-stop-scenes.css")).get(".guide-scene > figcaption", "")
        self.assertIn("text-wrap: balance", caption)

    def test_every_moving_layer_of_stops_5_to_8_moves_at_lite(self):
        css = (ROOT / "assets/css/extended/51-stop-scenes.css").read_text(encoding="utf-8")
        for stop in ("delegate", "check", "control", "run"):
            markup = (ROOT / f"layouts/partials/scenes/{stop}.html").read_text(encoding="utf-8")
            layers = re.findall(r'<span class="(l-[a-z0-9-]+)"', markup)
            self.assertTrue(layers)
            for layer in layers:
                with self.subTest(f"{stop} {layer}"):
                    self.assertIn(f'.scene-art--{stop}[data-scene-level="lite"] .{layer} {{', css)

    def test_the_drawings_stroke_does_not_reach_the_pause_buttons_icon(self):
        stroked = [s for s, body in self.rules("assets/css/extended/51-stop-scenes.css")
                   if "stroke-width" in body and re.search(r"\bsvg\b", s)]
        self.assertTrue(stroked)
        for selector in stroked:
            self.assertIn(".scene-art", selector)


if __name__ == "__main__":
    unittest.main()
