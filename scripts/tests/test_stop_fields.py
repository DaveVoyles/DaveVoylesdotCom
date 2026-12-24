#!/usr/bin/env python3
"""The stop, kind and cover_object gate in check-content.sh (plan 0009 D8).

Also covers the claim-safety scan reaching posts whose date is not
double-quoted. Fixtures go through POSTS_DIR; tracked content is not touched.
"""

import os
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def toml_post(date='"2026-05-01T09:00:00-04:00"', stop="check", kind="story",
              obj="padlock", table="", body="Body."):
    fields = {"stop": stop, "post_kind": kind, "cover_object": obj}
    lines = [f'{k} = "{v}"' for k, v in fields.items() if v is not None]
    head = "\n".join(['title = "T"', f"date = {date}", *lines])
    return f"+++\n{head}\n{table}+++\n\n{body}\n"


class StopFields(unittest.TestCase):
    def run_gate(self, *posts):
        with tempfile.TemporaryDirectory() as tmp:
            for i, text in enumerate(posts):
                Path(tmp, f"p{i}.md").write_text(text, encoding="utf-8")
            return subprocess.run(
                [str(ROOT / "scripts/check-content.sh")],
                env={**os.environ, "POSTS_DIR": tmp},
                capture_output=True, text=True,
            )

    def assert_passes(self, *posts):
        r = self.run_gate(*posts)
        self.assertEqual(r.returncode, 0, r.stderr)

    def assert_fails(self, message, *posts):
        r = self.run_gate(*posts)
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn(message, r.stderr)

    def test_good_posts_pass(self):
        self.assert_passes(toml_post(kind="guide"), toml_post(obj="key"))

    def test_every_date_form_is_an_agent_post(self):
        for date in ('"2026-05-01"', "'2026-05-01T09:00:00-04:00'",
                     "2026-05-01T09:00:00-04:00"):
            with self.subTest(date=date):
                self.assert_fails("stop is missing", toml_post(date=date, stop=None))

    def test_each_missing_field_fails(self):
        for field, arg in (("stop", "stop"), ("post_kind", "kind"), ("cover_object", "obj")):
            with self.subTest(field=field):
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

    def test_field_stranded_under_a_table_fails(self):
        post = toml_post(stop=None, table='[cover]\nimage = ""\nstop = "check"\n')
        self.assert_fails("stop is missing", post)

    def test_yaml_front_matter(self):
        good = ('---\ntitle: "T"\ndate: 2026-05-01T09:00:00-04:00\nstop: "meet"\n'
                'post_kind: story\ncover_object: \'welcome-mat\'\n---\n\nBody.\n')
        self.assert_passes(good)
        self.assert_fails("stop is missing", good.replace('stop: "meet"\n', ""))
        nested = good.replace('stop: "meet"\n', 'cover:\n  stop: "meet"\n')
        self.assert_fails("stop is missing", nested)

    def test_kind_key_fails_because_the_pinned_hugo_rejects_it(self):
        for date in ('"2026-05-01"', "'2014-05-01'"):
            with self.subTest(date=date):
                post = toml_post(date=date).replace('title = "T"', 'title = "T"\nkind = "story"')
                self.assert_fails("'kind' is reserved by Hugo", post)

    def test_post_before_2026_needs_nothing(self):
        self.assert_passes(toml_post(date="'2014-05-01'", stop=None, kind=None, obj=None))

    def test_claim_scan_reaches_every_date_form(self):
        for date in ('"2026-05-01"', "'2026-05-01'", "2026-05-01"):
            with self.subTest(date=date):
                self.assert_fails("forbidden authorship claim",
                                  toml_post(date=date, body="I built OpenClaw."))


if __name__ == "__main__":
    unittest.main()
