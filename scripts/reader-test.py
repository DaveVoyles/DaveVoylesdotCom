#!/usr/bin/env python3
"""Reader test: can a fresh, cheap model understand a guide's plain main line?

    python3 scripts/reader-test.py POST.md QUESTIONS.json

The reader gets only the main line and five multiple-choice questions, three
times. A guide passes when at least two of the three runs score 4 or more.

First comes a blind control: three readers get the questions with no article
and are told to guess. If those guesses would pass, the question file is
invalid and the guide cannot pass. See docs/reader-test.md.

Main line = the post body without front matter, fenced code, images, HTML
comments, shortcodes, and fold-outs. A fold-out is a <details> block or a
{{< deeper >}}...{{< /deeper >}} pair ({{% deeper %}} too). An optional code box
must be a fenced block or sit inside a fold-out to be left out.

A reply without one readable letter for every question is "not run".

Question file: {"questions": [five of {"question": str,
"choices": {"A": str, ...}, "answer": "A"}]}. The reader never sees "answer".

Runner (--runner, or READER_TEST_RUNNER): "claude" (default) or a command. A
command gets the prompt on stdin, runs in an empty directory, and must print
{"model": "<name>", "text": "<reply>"} and exit 0. It is responsible for giving
the model no memory, tools or instructions of its own.

Exit codes: 0 pass, 1 fail, 2 bad input, 3 not run (never a pass), 4 invalid
question file (answerable without the article).
"""

import argparse
import json
import os
import re
import shlex
import signal
import subprocess
import sys
import tempfile
from pathlib import Path

RUNS = 3
QUESTIONS = 5
PASS_SCORE = 4
PASS_RUNS = 2
EXIT_PASS, EXIT_FAIL, EXIT_BAD_INPUT, EXIT_NOT_RUN, EXIT_INVALID = 0, 1, 2, 3, 4

# Set from the calibration in docs/reader-test.md. While True, a result is
# advice and gates nothing.
ADVISORY = True

CLAUDE_COMMAND = [
    "claude", "-p",
    "--model", "haiku",
    "--safe-mode",  # no CLAUDE.md, memory, skills, plugins, hooks or MCP
    "--tools", "",
    "--strict-mcp-config",
    "--setting-sources", "",
    "--no-session-persistence",
    "--system-prompt", "You are a reader. You know only what the message gives you.",
    "--output-format", "json",
]


class BadInput(Exception):
    pass


class NotRun(Exception):
    pass


def main_line(source):
    """Return the text a reader of the plain main line sees."""
    text = source.replace("\r\n", "\n")
    front = re.match(r"(\+\+\+|---)\n.*?\n\1[ \t]*(\n|$)", text, re.S)
    if front:
        text = text[front.end():]

    kept, fence, quoted = [], None, False
    for line in text.split("\n"):
        if fence:
            end = re.match(r"([ \t>]*)(`{3,}|~{3,})[ \t]*$", line)
            if end and end[2].startswith(fence) and (quoted or ">" not in end[1]):
                fence = None
            continue
        # A fence may open on a list-item or quote line, such as "- ```bash".
        mark = re.match(r"((?:[ \t]|>|(?:[-*+]|\d{1,9}[.)])[ \t])*)(`{3,}|~{3,})(.*)", line)
        if mark and not (mark[2][0] == "`" and "`" in mark[3]):
            fence, quoted = mark[2], ">" in mark[1]
        else:
            kept.append(line)
    if fence:
        raise BadInput("a code fence is never closed")
    text = "\n".join(kept)

    # Comments go; "<!--" written as inline code is text, not the start of one.
    code = r"(?<!`)(`+)(?!`)(?:(?!\n[ \t]*\n).)+?(?<!`)\1(?!`)"

    def drop(found):
        if found[1]:
            return found[0]
        if "<!--" in found[2]:
            raise BadInput('a "<!--" comes before another comment opens: it would hide text')
        return ""

    text = re.sub(f"{code}|<!--(.*?)-->", drop, text, flags=re.S)
    folds = (
        (r"<details\b", r"</details\s*>"),
        (r"\{\{[<%]\s*deeper\b", r"\{\{[<%]\s*/\s*deeper\s*[%>]\}\}"),
    )
    for opening, closing in folds:
        # Innermost first, so nested fold-outs come out whole.
        inner = re.compile(f"{opening}(?:(?!{opening}).)*?{closing}", re.S | re.I)
        found = 1
        while found:
            text, found = inner.subn("", text)
        if re.search(f"{opening}|{closing}", text, re.I):
            raise BadInput("a fold-out is not opened and closed in pairs")
    if "<!--" in re.sub(code, "", text, flags=re.S):
        raise BadInput("an HTML comment is never closed")

    text = re.sub(r"!\[(?:[^\[\]]|\[[^\]]*\])*\](\((?:[^()]|\([^()]*\))*\)|\[[^\]]*\])", "", text)
    text = re.sub(r"<(figure|picture|svg)\b.*?</\1\s*>", "", text, flags=re.S | re.I)
    text = re.sub(r"<img\b[^>]*>", "", text, flags=re.I)
    # Any other shortcode tag goes; the words between a pair of tags stay.
    text = re.sub(r"\{\{([<%]).*?[%>]\}\}", "", text, flags=re.S)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if not text:
        raise BadInput("the post has no main-line text")
    return text + "\n"


def load_questions(path):
    try:
        questions = json.loads(Path(path).read_text(encoding="utf-8"))["questions"]
        if not isinstance(questions, list) or len(questions) != QUESTIONS:
            raise BadInput(f"invalid question file: it needs a list of exactly {QUESTIONS} questions")
        for q in questions:
            choices = q["choices"]
            if not (isinstance(q["question"], str) and isinstance(choices, dict)
                    and 2 <= len(choices) <= 4 and list(choices) == list("ABCD"[:len(choices)])
                    and all(isinstance(c, str) for c in choices.values())
                    and isinstance(q["answer"], str) and q["answer"] in choices):
                raise BadInput('invalid question file: each question needs text, "choices" as an object '
                               "keyed A, B, ... (up to D) and an answer among them")
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise BadInput(f"invalid question file: cannot read it ({type(error).__name__})")
    return questions


def build_prompt(text, questions):
    """The reader's prompt. With text=None, the blind control: no article, guess."""
    if text is None:
        lines = [
            "Answer the questions. There is no article: give your best guess for each one.",
        ]
    else:
        lines = [
            "Read the article, then answer the questions using only what the article says.",
            "Do not use anything you know from elsewhere. If the article does not tell you, answer X.",
        ]
    lines += [
        f"Reply with exactly {QUESTIONS} lines and nothing else, each a question number, a colon",
        "and one letter, such as 1: " + ("A" if text is None else "X"),
    ]
    if text is not None:
        lines += ["", "<article>", text, "</article>"]
    for number, q in enumerate(questions, 1):
        lines += ["", f"{number}. {q['question']}"]
        lines += [f"   {letter}) {choice}" for letter, choice in q["choices"].items()]
    return "\n".join(lines) + "\n"


def read_answers(reply, questions, unsure=""):
    """One letter per question, or NotRun if any has none. unsure: letters also allowed."""
    given = {}
    for line in reply.splitlines():
        found = re.fullmatch(r"[\s*]*([1-9])\s*[:.)\-][\s*]*\(?([A-Za-z])\b[).*\s]*", line)
        if found:
            given.setdefault(int(found[1]), set()).add(found[2].upper())
    letters = []
    for number, q in enumerate(questions, 1):
        found = given.get(number, set())
        if len(found) != 1 or not found <= set(q["choices"]) | set(unsure):
            raise NotRun("unreadable reply: not one readable letter for each question")
        letters += found
    return letters


def score(letters, questions):
    return sum(letter == q["answer"] for letter, q in zip(letters, questions))


def passes(scores):
    return len(scores) == RUNS and sum(s >= PASS_SCORE for s in scores) >= PASS_RUNS


def call(command, prompt, timeout):
    """Run one reader in a new empty directory and return its standard output."""
    env = dict(os.environ, CLAUDE_CODE_DISABLE_AUTO_MEMORY="1")
    env.pop("CLAUDECODE", None)
    with tempfile.TemporaryDirectory(prefix="reader-test-") as empty:
        try:
            child = subprocess.Popen(
                command, cwd=empty, env=env, text=True, encoding="utf-8", errors="replace",
                stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                start_new_session=True)
        except OSError as error:
            raise NotRun(f"the runner could not start ({type(error).__name__})")
        try:
            output, _ = child.communicate(prompt, timeout=timeout)
        except subprocess.TimeoutExpired:
            raise NotRun(f"no reply within {timeout:g} seconds")
        finally:
            if child.poll() is None:
                os.killpg(child.pid, signal.SIGKILL)
                child.communicate()
    if child.returncode != 0:
        raise NotRun(f"the runner exited with code {child.returncode}")
    return output


def ask(runner, prompt, timeout):
    """Return (model name, reply) from one fresh reader."""
    claude = runner == "claude"
    try:
        command = CLAUDE_COMMAND if claude else shlex.split(runner)
    except ValueError:
        raise NotRun("the runner command cannot be parsed")
    if not command:
        raise NotRun("the runner command is empty")
    output = call(command, prompt, timeout)
    try:
        result = json.loads(output)
        if claude:
            if result["is_error"]:
                raise NotRun("claude reported an error")
            model = ", ".join(sorted(result["modelUsage"]))
            reply = result["result"]
        else:
            model, reply = result["model"], result["text"]
    except (ValueError, KeyError, TypeError):
        raise NotRun("the runner's output was not the expected JSON")
    if not (isinstance(model, str) and model.strip() and isinstance(reply, str)):
        raise NotRun("the runner did not report a model name and a reply")
    return " ".join(model.split()), reply


def run(args):
    questions = load_questions(args.questions)
    try:
        source = Path(args.post).read_text(encoding="utf-8")
    except (OSError, UnicodeError) as error:
        raise BadInput(f"cannot read the post ({type(error).__name__})")
    text = main_line(source)

    debug = Path(args.debug_dir).resolve() if args.debug_dir else None
    if debug:
        # Ask the disk, not the spelling: macOS ignores case, and any checkout counts.
        if any((folder / ".git").exists() for folder in (debug, *debug.parents)):
            raise BadInput("--debug-dir must be outside every git work tree: it holds model answers")
        debug.mkdir(parents=True, exist_ok=True)

    models = set()

    def three_runs(label, prompt, unsure=""):
        scores = []
        for number in range(1, RUNS + 1):
            model, reply = ask(args.runner, prompt, args.timeout)
            if debug:
                name = f"{Path(args.post).stem}-{label.replace(' ', '-')}{number}.txt"
                (debug / name).write_text(reply, encoding="utf-8")
            scores.append(score(read_answers(reply, questions, unsure), questions))
            models.add(model)
            print(f"{label} {number}: {scores[-1]}/{QUESTIONS}  model: {model}", flush=True)
        return scores

    note = " (advisory: gates nothing)" if ADVISORY else ""
    if passes(three_runs("blind run", build_prompt(None, questions))):
        print(f"result: invalid question file: questions answerable without the article{note}"
              f"  model: {', '.join(sorted(models))}")
        return EXIT_INVALID

    passed = passes(three_runs("run", build_prompt(text, questions), unsure="X"))
    print(f"result: {'pass' if passed else 'fail'}{note}  model: {', '.join(sorted(models))}")
    return EXIT_PASS if passed else EXIT_FAIL


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("post")
    parser.add_argument("questions")
    parser.add_argument("--runner", default=os.environ.get("READER_TEST_RUNNER") or "claude",
                        help='"claude" or a command (default: %(default)s)')
    parser.add_argument("--timeout", type=float, default=180, help="seconds per run")
    parser.add_argument("--debug-dir", help="write the model's answers here, outside the repository")
    args = parser.parse_args(argv)
    try:
        return run(args)
    except BadInput as error:
        print(f"error: {error}", file=sys.stderr)
        return EXIT_BAD_INPUT
    except NotRun as error:
        print(f"result: not run ({error})")
        return EXIT_NOT_RUN


if __name__ == "__main__":
    sys.exit(main())
