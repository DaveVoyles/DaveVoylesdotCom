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

    def test_fence_opened_on_a_list_or_quote_line(self):
        for source in ("- ```bash\n  HIDDEN\n  ```\nKept.\n- ```\n  HIDDEN\n  ```",
                       "1. ~~~\n   HIDDEN\n   ~~~\nKept.", "> ```\n> HIDDEN\n> ```\nKept."):
            with self.subTest(source=source):
                text = rt.main_line(source)
                self.assertIn("Kept.", text)
                self.assertNotIn("HIDDEN", text)
        self.assertIn("Kept", rt.main_line("```Kept``` inline."))

    def test_inline_comment_opener_never_eats_text(self):
        text = rt.main_line("Type `<!--` first.\nKept.\n<!--more-->\nAlso `<!--`.\n")
        self.assertIn("Type `<!--` first.\nKept.", text)
        self.assertNotIn("more", text)
        with self.assertRaises(rt.BadInput):
            rt.main_line("Type <!-- first.\nKept.\n<!--more-->\n")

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
        self.assertIn("Put the pid in the lock", text)


class Scoring(unittest.TestCase):
    def test_recorded_answers(self):
        for reply, expected in ((FIVE, 5), (THREE, 3), ("**1:** a\n2) (A)\n3. A.\n4 - A\n**5: A**", 5)):
            self.assertEqual(rt.score(rt.read_answers(reply, QUESTIONS), QUESTIONS), expected)

    def test_unreadable_replies_are_not_run(self):
        for reply in ("", "I cannot help with that.", "API Error: 529", "1: X\n2: X\n3: X\n4: X\n5: X",
                      "1: A) a\n2: A) a\n3: A) a\n4: A) a\n5: A) a", "1: A 2: A 3: A 4: A 5: A",
                      "1: A\n2: A\n3: A\n4: A", FIVE + "1: B", FIVE.replace("5: A", "5: E")):
            with self.subTest(reply=reply), self.assertRaises(rt.NotRun):
                rt.read_answers(reply, QUESTIONS)

    def test_article_reader_may_say_it_is_not_told(self):
        letters = rt.read_answers("1: X\n2: X\n3: X\n4: X\n5: A", QUESTIONS, unsure="X")
        self.assertEqual(rt.score(letters, QUESTIONS), 1)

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

    def test_question_files_are_valid(self):
        with tempfile.TemporaryDirectory() as folder:
            fixture = Path(folder) / "q.json"
            fixture.write_text(json.dumps({"questions": QUESTIONS}))
            self.assertEqual(rt.load_questions(fixture), QUESTIONS)
        # Every question file in the repository, once there is one.
        for path in sorted((ROOT / "data" / "reader-tests").glob("*.json")):
            with self.subTest(path=path.name):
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
        code, out = self.run_script(BLIND + [FIVE, THREE, THREE])
        self.assertEqual(code, rt.EXIT_FAIL)
        self.assertNotIn("SECRETWORD", out)

    def test_unreadable_reply_is_never_a_validation_or_a_score(self):
        for name, replies in {"blind": ["no idea, SECRETWORD"] * 3 + [FIVE] * 3,
                              "article": BLIND + [FIVE, FIVE, "SECRETWORD"]}.items():
            with self.subTest(name):
                code, out = self.run_script(replies)
                self.assertEqual(code, rt.EXIT_NOT_RUN)
                self.assertIn("unreadable reply", out)
                self.assertNotIn("result: pass", out)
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
        shapes = [[]] + [[dict(q, choices=bad) for q in QUESTIONS] for bad in (["A", "B"], "AB", {"A": 1, "B": 2})]
        for questions in shapes + [dict(zip("12345", QUESTIONS))]:
            with self.subTest(questions=str(questions)[:60]):
                (self.dir / "q.json").write_text(json.dumps({"questions": questions}))
                code, out = self.run_script()
                self.assertEqual(code, rt.EXIT_BAD_INPUT)
                self.assertIn("invalid question file", out)

    def test_answers_are_never_written_inside_a_git_work_tree(self):
        (self.dir / "repo" / ".git").mkdir(parents=True)
        (self.dir / "linked").mkdir()
        (self.dir / "linked" / ".git").write_text("gitdir: elsewhere\n")  # a worktree
        targets = [self.dir / "repo", self.dir / "repo" / "a" / "b", self.dir / "linked" / "a",
                   ROOT / "scratch-answers"]
        if (self.dir / "REPO").exists():  # a disk that ignores case, as on macOS
            targets.append(self.dir / "REPO" / "c")
        for target in targets:
            with self.subTest(target=str(target)):
                code, out = self.run_script([FIVE] * 6, extra=["--debug-dir", str(target)])
                self.assertEqual(code, rt.EXIT_BAD_INPUT)
                self.assertFalse(list(target.glob("*.txt")))
        code, _ = self.run_script(BLIND + [FIVE] * 3, extra=["--debug-dir", str(self.dir / "answers")])
        self.assertEqual(code, rt.EXIT_PASS)
        self.assertEqual(len(list((self.dir / "answers").glob("*.txt"))), 6)


if __name__ == "__main__":
    unittest.main()
