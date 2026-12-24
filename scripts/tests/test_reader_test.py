#!/usr/bin/env python3
"""Tests for scripts/reader-test.py. Recorded answers only; no model is called."""

import contextlib
import importlib.util
import io
import json
import shlex
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("reader_test", ROOT / "scripts" / "reader-test.py")
rt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rt)

QUESTIONS = [{"question": f"Q{n}?", "choices": {"A": "a", "B": "b"}, "answer": "A"} for n in range(5)]
FIVE = "1: A\n2: A\n3: A\n4: A\n5: A\n"
FOUR = "1: A\n2: A\n3: A\n4: A\n5: B\n"
THREE = "1: A\n2: A\n3: A\n4: B\n5: B\n"
BLIND = [THREE] * 3  # guesses that would not pass, so the article runs follow

# A stand-in runner: replies with the next recorded answer on each call.
FAKE = """
import json, pathlib, sys
store = pathlib.Path(sys.argv[1])
replies = json.loads(store.read_text())
sys.stdin.read()
reply = replies.pop(0)
store.write_text(json.dumps(replies))
if reply is None:
    sys.exit(7)
print(json.dumps({"model": "recorded-model", "text": reply}))
"""


class MainLine(unittest.TestCase):
    def test_strips_everything_that_is_not_main_line(self):
        source = "\n".join([
            "+++", "title = 'HIDDEN'", "+++",
            "Kept one.",
            "```bash", "HIDDEN", "```",
            "~~~~", "~~~", "HIDDEN", "~~~~",
            "![HIDDEN [x]](/a_(1).png)",
            "<img src='HIDDEN.png' alt='HIDDEN'>",
            '{{< motion-figure alt="HIDDEN" >}}',
            "<!-- HIDDEN", "HIDDEN -->",
            "<details><summary>HIDDEN</summary>", "<details>HIDDEN</details>", "HIDDEN</details>",
            "{{< deeper >}}", "HIDDEN", "{{< /deeper >}}",
            '{{% deeper title="HIDDEN" %}}HIDDEN{{% /deeper %}}',
            '{{< define "x" >}}Kept two.{{< /define >}}',
            "A [link](/x) stays.",
        ])
        text = rt.main_line(source)
        self.assertNotIn("HIDDEN", text)
        for kept in ("Kept one.", "Kept two.", "A [link](/x) stays."):
            self.assertIn(kept, text)

    def test_yaml_front_matter(self):
        self.assertEqual(rt.main_line("---\ntitle: x\n---\nBody.\n"), "Body.\n")

    def test_unclosed_blocks_are_refused(self):
        for source in ("a\n```\nb", "a <details> b", "a {{< deeper >}} b", "a {{< /deeper >}}", "a <!-- b", ""):
            with self.subTest(source=source), self.assertRaises(rt.BadInput):
                rt.main_line(source)

    def test_lock_post_code_box_is_stripped(self):
        post = ROOT / "content" / "posts" / "the-lock-that-outlived-its-owner.md"
        text = rt.main_line(post.read_text(encoding="utf-8"))
        self.assertNotIn("take_lock", text)
        self.assertNotIn("motion-figure", text)
        self.assertIn("Put a name on the sign", text)


class Scoring(unittest.TestCase):
    def test_recorded_answers(self):
        self.assertEqual(rt.score(FIVE, QUESTIONS), 5)
        self.assertEqual(rt.score(THREE, QUESTIONS), 3)
        self.assertEqual(rt.score("**1:** a\n2) (A)\n3. A.\n4 - A\n**5: A**", QUESTIONS), 5)

    def test_malformed_answers_score_nothing(self):
        for reply in ("", "I think the answer is A.", "AAAAA", "1: A or B\n2: Apple", "9: A"):
            with self.subTest(reply=reply):
                self.assertEqual(rt.score(reply, QUESTIONS), 0)
        self.assertEqual(rt.score("1: A\n1: B\n2: X", QUESTIONS), 0)

    def test_pass_rule(self):
        self.assertTrue(rt.passes([4, 4, 0]))
        self.assertTrue(rt.passes([5, 3, 4]))
        self.assertFalse(rt.passes([5, 3, 3]))
        self.assertFalse(rt.passes([5, 5]))

    def test_reader_never_sees_the_key(self):
        questions = [dict(q, answer="SECRET") for q in QUESTIONS]
        for text in ("text", None):
            self.assertNotIn("SECRET", rt.build_prompt(text, questions))

    def test_blind_control_gets_no_article_and_must_guess(self):
        prompt = rt.build_prompt(None, QUESTIONS)
        self.assertNotIn("<article>", prompt)
        self.assertNotIn("answer X", prompt)
        self.assertIn("best guess", prompt)

    def test_repo_question_files_are_valid(self):
        files = sorted((ROOT / "data" / "reader-tests").glob("*.json"))
        self.assertTrue(files)
        for path in files:
            self.assertEqual(len(rt.load_questions(path)), 5)


class EndToEnd(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.dir = Path(folder.name)
        (self.dir / "post.md").write_text("Body.\n")
        (self.dir / "q.json").write_text(json.dumps({"questions": QUESTIONS}))
        (self.dir / "fake.py").write_text(FAKE)

    def run_script(self, replies=(), runner=None, extra=()):
        (self.dir / "replies.json").write_text(json.dumps(list(replies)))
        if runner is None:
            runner = shlex.join([sys.executable, str(self.dir / "fake.py"), str(self.dir / "replies.json")])
        out = io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            code = rt.main([str(self.dir / "post.md"), str(self.dir / "q.json"), "--runner", runner, *extra])
        return code, out.getvalue()

    def test_pass_and_fail(self):
        code, out = self.run_script(BLIND + [FIVE, THREE, FOUR])
        self.assertEqual(code, rt.EXIT_PASS)
        self.assertIn("run 2: 3/5  model: recorded-model", out)
        self.assertIn("result: pass", out)
        code, out = self.run_script(BLIND + [FIVE, THREE, "no idea, SECRETWORD"])
        self.assertEqual(code, rt.EXIT_FAIL)
        self.assertNotIn("SECRETWORD", out)

    def test_passing_blind_control_invalidates_the_question_file(self):
        # The article runs would all pass; they must not be reached or count.
        code, out = self.run_script([FIVE, THREE, FOUR] + [FIVE] * 3)
        self.assertEqual(code, rt.EXIT_INVALID)
        self.assertIn("blind run 1: 5/5", out)
        self.assertIn("questions answerable without the article", out)
        self.assertNotIn("result: pass", out)
        self.assertEqual(len(json.loads((self.dir / "replies.json").read_text())), 3)

    def test_unreachable_model_is_not_run_never_a_pass(self):
        for name, kwargs in {
            "missing program": {"runner": "no-such-reader-program"},
            "fails in the blind control": {"replies": [THREE, None]},
            "fails after two passes": {"replies": BLIND + [FIVE, FIVE, None]},
            "not json": {"runner": "echo hello"},
            "no model name": {"runner": "echo '{\"text\": \"1: A\"}'"},
            "hangs": {"runner": "sleep 30", "extra": ["--timeout", "0.2"]},
        }.items():
            with self.subTest(name):
                code, out = self.run_script(**kwargs)
                self.assertEqual(code, rt.EXIT_NOT_RUN)
                self.assertIn("result: not run", out)
                self.assertNotIn("result: pass", out)

    def test_bad_question_file(self):
        (self.dir / "q.json").write_text('{"questions": []}')
        self.assertEqual(self.run_script()[0], rt.EXIT_BAD_INPUT)

    def test_answers_are_never_written_inside_the_repo(self):
        code, _ = self.run_script(BLIND + [FIVE] * 3, extra=["--debug-dir", str(ROOT / "scratch-answers")])
        self.assertEqual(code, rt.EXIT_BAD_INPUT)
        self.assertFalse((ROOT / "scratch-answers").exists())


if __name__ == "__main__":
    unittest.main()
