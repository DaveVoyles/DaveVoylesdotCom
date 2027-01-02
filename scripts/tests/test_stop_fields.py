#!/usr/bin/env python3
"""The stop, post_kind and cover_object gate (plan 0009 D8).

Most cases call check-stop-fields.py directly. A few run check-content.sh end
to end, including the claim-safety scan. Fixtures live in temporary folders;
tracked content is not touched.
"""

import importlib.util
import os
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("gate", ROOT / "scripts/check-stop-fields.py")
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)

FIELDS = 'stop = "check"\npost_kind = "story"\ncover_object = "padlock"\n'


def toml_post(date='"2026-05-01T09:00:00-04:00"', stop="check", kind="story",
              obj="padlock", table="", body="Body."):
    fields = {"stop": stop, "post_kind": kind, "cover_object": obj}
    lines = [f'{k} = "{v}"' for k, v in fields.items() if v is not None]
    head = "\n".join(['title = "T"', f"date = {date}", *lines])
    return f"+++\n{head}\n{table}+++\n\n{body}\n"


def write_posts(folder, posts):
    for i, text in enumerate(posts):
        Path(folder, f"p{i}.md").write_text(text, encoding="utf-8")


class Gate(unittest.TestCase):
    def errors(self, *posts):
        with tempfile.TemporaryDirectory() as tmp:
            write_posts(tmp, posts)
            return "\n".join(gate.check(tmp)[0])

    def assert_passes(self, *posts):
        self.assertEqual(self.errors(*posts), "")

    def assert_fails(self, message, *posts):
        self.assertIn(message, self.errors(*posts))

    def test_good_posts_pass(self):
        self.assert_passes(toml_post(kind="guide"), toml_post(obj="key"))

    def test_every_date_form_is_an_agent_post(self):
        base = toml_post(stop=None, date='"2026-05-01"')
        forms = {
            "double quoted": base,
            "single quoted": toml_post(stop=None, date="'2026-05-01T09:00:00-04:00'"),
            "bare": toml_post(stop=None, date="2026-05-01T09:00:00-04:00"),
            "after 2029": toml_post(stop=None, date="2031-01-01"),
            "indented": base.replace("date =", "  date ="),
            "capital key": base.replace("date =", "Date ="),
            "quoted key": base.replace("date =", '"date" ='),
            "publishDate only": base.replace("date =", "publishDate ="),
            "blank line first": "\n" + base,
            "[cover] in a string": base.replace(
                "date =", 'summary = """\n[cover]\n"""\ndate ='),
            "YAML capital": '---\nDate: 2026-05-01\ntitle: T\n---\n',
        }
        for name, post in forms.items():
            with self.subTest(name):
                self.assert_fails("stop is missing", post)

    def test_unreadable_date_fails(self):
        for name, post in {
            "JSON": '{\n"date": "2026-05-01"\n}\n\nBody.\n',
            "no front matter": "Body.\n",
            "unclosed": '+++\ndate = "2026-05-01"\n',
            "no date": '+++\ntitle = "T"\ndraft = false\n+++\n',
            "not a date": toml_post(date='"soon"'),
        }.items():
            with self.subTest(name):
                self.assert_fails("cannot determine the date", post)

    def test_title_only_stub_is_not_a_post(self):
        self.assert_passes('+++\ntitle = "Test"\n+++\n')

    def test_each_missing_field_fails(self):
        for field, arg in (("stop", "stop"), ("post_kind", "kind"), ("cover_object", "obj")):
            with self.subTest(field):
                self.assert_fails(f"{field} is missing", toml_post(**{arg: None}))

    def test_values_outside_the_allowed_set_fail(self):
        self.assert_fails("stop 'ship' is not one of", toml_post(stop="ship"))
        self.assert_fails("post_kind 'essay' is not one of", toml_post(kind="essay"))
        self.assert_fails("cover_object 'Pad Lock' must be", toml_post(obj="Pad Lock"))

    def test_drafts_need_the_fields_too(self):
        draft = toml_post(stop=None).replace('title = "T"', 'title = "T"\ndraft = true')
        self.assert_fails("stop is missing", draft)

    def test_repeated_cover_object_fails(self):
        self.assert_fails("cover_object 'padlock' used twice", toml_post(), toml_post())

    def test_second_guide_at_a_stop_fails(self):
        self.assert_fails("second guide at stop 'check'",
                          toml_post(kind="guide"), toml_post(kind="guide", obj="key"))

    def test_field_outside_the_top_level_does_not_count(self):
        for name, table in {
            "under a table": '[cover]\nimage = ""\nstop = "check"\n',
            "inside a string": 'summary = """\nstop = "check"\n"""\n',
            "inside a literal string": "summary = '''\nstop = \"check\"\n'''\n",
        }.items():
            with self.subTest(name):
                self.assert_fails("stop is missing", toml_post(stop=None, table=table))

    def test_valid_forms_pass(self):
        indented = "".join(f"  {line}\n" for line in FIELDS.splitlines())
        for name, head in {
            "indented": indented,
            "quoted keys": FIELDS.replace("stop", '"stop"'),
            "capital keys": FIELDS.replace("stop", "Stop"),
            "string holding syntax": 'summary = """\n[x]\n+++\nkind = "a"\n"""\n' + FIELDS,
            "hash in a string": 'summary = "a # \\""\n' + FIELDS,
        }.items():
            with self.subTest(name):
                self.assert_passes(f'+++\ndate = "2026-05-01"\n{head}+++\n\nBody.\n')

    def test_yaml_front_matter(self):
        good = ('---\ntitle: "T"\ndate: 2026-05-01T09:00:00-04:00\nstop: "meet"\n'
                'post_kind: story\ncover_object: \'welcome-mat\'\n---\n\nBody.\n')
        self.assert_passes(good)
        self.assert_fails("stop is missing", good.replace('stop: "meet"\n', ""))
        nested = good.replace('stop: "meet"\n', 'cover:\n  stop: "meet"\n')
        self.assert_fails("stop is missing", nested)

    def test_kind_key_fails_because_the_pinned_hugo_rejects_it(self):
        for date, key in (('"2026-05-01"', "kind"), ("'2014-05-01'", "Kind")):
            with self.subTest(key):
                post = toml_post(date=date).replace('title = "T"', f'title = "T"\n{key} = "story"')
                self.assert_fails("'kind' is reserved by Hugo", post)

    def test_post_before_2026_needs_nothing(self):
        self.assert_passes(toml_post(date="'2014-05-01'", stop=None, kind=None, obj=None))


def covered(slug, extra="", social=True, image=None, yaml=False):
    """A good post named `slug` with the [cover] lines of a drawn cover."""
    cover = {"image": image or f"/images/posts/{slug}-drawn.svg"}
    if social:
        cover["social"] = f"/images/posts/{slug}-drawn-social.png"
    if yaml:
        lines = "".join(f'  {k}: "{v}"\n' for k, v in cover.items())
        return ('---\ndate: 2026-05-01\nstop: check\npost_kind: story\n'
                f'cover_object: key\ncover:\n{lines}{extra}---\n\nBody.\n')
    lines = "".join(f'{k} = "{v}"\n' for k, v in cover.items())
    return toml_post(table=f"[cover]\n{lines}{extra}")


class Covers(unittest.TestCase):
    def errors(self, post, files=("drawn.svg", "drawn-social.png")):
        with tempfile.TemporaryDirectory() as tmp:
            posts, static = Path(tmp, "posts"), Path(tmp, "static")
            posts.mkdir()
            (static / "images/posts").mkdir(parents=True)
            Path(posts, "a.md").write_text(post, encoding="utf-8")
            for name in files:
                (static / "images/posts" / f"a-{name}").write_text("x")
            return "\n".join(gate.check(posts, static)[0])

    def test_a_drawn_cover_passes_in_toml_and_yaml(self):
        self.assertEqual(self.errors(covered("a")), "")
        self.assertEqual(self.errors(covered("a", yaml=True)), "")

    def test_lacking_the_drawing_or_the_share_image_fails(self):
        for name, post, files in (
            ("no cover block", toml_post(), ("drawn.svg", "drawn-social.png")),
            ("old picture", covered("a", image="/images/posts/old.png"), ("drawn.svg", "drawn-social.png")),
            ("another post's drawing", covered("b"), ("drawn.svg", "drawn-social.png")),
            ("no social line", covered("a", social=False), ("drawn.svg", "drawn-social.png")),
            ("no drawing file", covered("a"), ("drawn-social.png",)),
            ("no share file", covered("a"), ("drawn.svg",)),
        ):
            with self.subTest(name):
                self.assertIn("cover", self.errors(post, files))

    def test_a_trailing_comment_on_a_cover_line_is_not_part_of_the_value(self):
        for yaml in (False, True):
            with self.subTest(yaml=yaml):
                post = covered("a", yaml=yaml).replace('drawn.svg"', 'drawn.svg"  # the drawing')
                self.assertEqual(self.errors(post), "")

    def test_a_second_picture_in_the_cover_block_fails(self):
        for key in ("mobile", "still", "mobile_still"):
            with self.subTest(key):
                post = covered("a", extra=f'{key} = "/images/posts/old.gif"\n')
                self.assertIn(f"cover.{key}", self.errors(post))

    def test_editorial_cover_pair_passes_and_rejects_mismatches(self):
        def editorial(slug, social_path, image_ext="jpg", yaml=False):
            img = f"/images/posts/{slug}-cover.{image_ext}"
            if yaml:
                return (
                    '---\ndate: 2026-05-01\nstop: check\npost_kind: story\n'
                    f'cover_object: key\ncover:\n  image: "{img}"\n  social: "{social_path}"\n---\n\nBody.\n'
                )
            return toml_post(table=f'[cover]\nimage = "{img}"\nsocial = "{social_path}"\n')

        self.assertEqual(
            self.errors(editorial("a", "/images/posts/a-cover-social.jpg"), ("cover.jpg", "cover-social.jpg")),
            "",
        )
        self.assertEqual(
            self.errors(editorial("a", "/images/posts/a-cover-social.png", image_ext="webp", yaml=True), ("cover.webp", "cover-social.png")),
            "",
        )
        for name, post, files in (
            ("mixed with drawn social", editorial("a", "/images/posts/a-drawn-social.png"), ("cover.jpg", "drawn-social.png")),
            ("drawn image with editorial social", toml_post(table='[cover]\nimage = "/images/posts/a-drawn.svg"\nsocial = "/images/posts/a-cover-social.jpg"\n'), ("drawn.svg", "cover-social.jpg")),
            ("missing image file", editorial("a", "/images/posts/a-cover-social.jpg"), ("cover-social.jpg",)),
            ("missing social file", editorial("a", "/images/posts/a-cover-social.jpg"), ("cover.jpg",)),
            ("wrong slug", editorial("b", "/images/posts/b-cover-social.jpg"), ("cover.jpg", "cover-social.jpg")),
        ):
            with self.subTest(name):
                self.assertIn("cover", self.errors(post, files))


class EndToEnd(unittest.TestCase):
    def run_script(self, *posts):
        with tempfile.TemporaryDirectory() as tmp:
            write_posts(tmp, posts)
            return subprocess.run(
                [str(ROOT / "scripts/check-content.sh")],
                env={**os.environ, "POSTS_DIR": tmp},
                capture_output=True, text=True,
            )

    def test_good_post_passes(self):
        r = self.run_script(toml_post())
        self.assertEqual(r.returncode, 0, r.stderr)

    def test_gate_and_claim_scan_fail_the_run(self):
        dates = ('"2026-05-01"', "'2026-05-01'", "2026-05-01", "2030-05-01")
        claims = [toml_post(date=d, obj=o, body="I built OpenClaw.")
                  for d, o in zip(dates, ("key", "gate", "door", "lamp"))]
        r = self.run_script(*claims, toml_post(stop=None))
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn("stop is missing", r.stderr)
        for i in range(len(claims)):
            self.assertRegex(r.stderr, rf"forbidden authorship claim in \S+/p{i}\.md")


class SubStoryFields(unittest.TestCase):
    """Optional sub-track metadata, guide layout parity, and cover tint checks."""

    def test_sub_story_metadata_validation(self):
        with tempfile.TemporaryDirectory() as tmp:
            stops = Path(tmp, "stops.yaml")
            stops.write_text(
                "- id: check\n  name: Check\n  tracks:\n    - id: proof\n      title: Proof\n",
                encoding="utf-8",
            )
            posts = Path(tmp, "posts")
            posts.mkdir()
            (posts / "good-guide.md").write_text(
                '+++\ntitle = "G"\ndate = "2026-05-01"\nstop = "check"\npost_kind = "guide"\n'
                'layout = "guide"\ncover_object = "gate"\nstop_track = "proof"\nstop_order = 0\n+++\n\nBody.\n',
                encoding="utf-8",
            )
            (posts / "s1.md").write_text(
                '+++\ntitle = "S1"\ndate = "2026-05-02"\nstop = "check"\npost_kind = "story"\n'
                'cover_object = "key"\nstop_track = "proof"\nstop_order = 1\nstory_type = "on-ramp"\n+++\n\nBody.\n',
                encoding="utf-8",
            )
            errs, count = gate.check(posts, stops_yaml=stops)
            self.assertEqual((errs, count), ([], 2))

            (posts / "bad.md").write_text(
                '+++\ntitle = "Bad"\ndate = "2026-05-03"\nstop = "check"\npost_kind = "story"\n'
                'layout = "guide"\ncover_object = "lamp"\nstop_track = "bogus"\n'
                'stop_order = 1\nstory_type = "essay"\nstop_hidden = "maybe"\n+++\n\nBody.\n',
                encoding="utf-8",
            )
            (posts / "dup.md").write_text(
                '+++\ntitle = "Dup"\ndate = "2026-05-04"\nstop = "check"\npost_kind = "story"\n'
                'cover_object = "bell"\nstop_track = "proof"\nstop_order = 1\nstory_type = "pattern"\n+++\n\nBody.\n',
                encoding="utf-8",
            )
            errs_bad = "\n".join(gate.check(posts, stops_yaml=stops)[0])
            for expected in (
                "stop_track 'bogus' is not valid",
                "story_type 'essay' is not one of",
                "stop_hidden 'maybe' must be true or false",
                "stop_order 1 used twice",
                'layout = "guide" requires post_kind = "guide"',
            ):
                self.assertIn(expected, errs_bad)

    def test_quoted_stop_order_and_guide_without_layout_fail(self):
        with tempfile.TemporaryDirectory() as tmp:
            stops = Path(tmp, "stops.yaml")
            stops.write_text("- id: check\n  name: Check\n  tracks:\n    - id: proof\n      title: Proof\n", encoding="utf-8")
            posts = Path(tmp, "posts")
            posts.mkdir()
            (posts / "g.md").write_text(
                '+++\ntitle = "G"\ndate = "2026-05-01"\nstop = "check"\npost_kind = "guide"\n'
                'cover_object = "gate"\nstop_order = "1"\n+++\n\nBody.\n',
                encoding="utf-8",
            )
            errs = "\n".join(gate.check(posts, stops_yaml=stops)[0])
            self.assertIn("stop_order must be a non-negative integer", errs)
            self.assertIn('post_kind \'guide\' requires layout = "guide"', errs)

    def test_cover_tint_mismatch_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            posts, static = Path(tmp, "posts"), Path(tmp, "static")
            posts.mkdir()
            (static / "images/posts").mkdir(parents=True)
            tokens = Path(tmp, "00-tokens.css")
            tokens.write_text(
                ":root {\n  --ds-stop-7-tint: #ffeee8;\n  --ds-stop-8-tint: #fff3dc;\n}\n",
                encoding="utf-8",
            )
            (posts / "a.md").write_text(
                covered("a").replace('stop = "check"', 'stop = "control"'),
                encoding="utf-8",
            )
            (static / "images/posts/a-drawn.svg").write_text('<svg><rect fill="#fff3dc"/></svg>', encoding="utf-8")
            (static / "images/posts/a-drawn-social.png").write_text("x", encoding="utf-8")
            errs = "\n".join(gate.check(posts, static_dir=static, tokens_css=tokens)[0])
            self.assertIn("cover SVG tint for stop 'control'", errs)
            (static / "images/posts/a-drawn.svg").write_text('<svg><rect fill="#ffeee8"/></svg>', encoding="utf-8")
            self.assertEqual(gate.check(posts, static_dir=static, tokens_css=tokens)[0], [])


if __name__ == "__main__":
    unittest.main()
