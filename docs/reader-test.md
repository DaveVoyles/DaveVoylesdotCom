# Reader test

Can a fresh, cheap model understand a guide from its plain main line alone? (Plan 0009, card D3.)

**Status: advisory. Nothing is gated on this test.** Calibration on 2026-12-24 could not tell the plain lock post from its technical version, and the first question set passed with no article and is withdrawn.

## Run it

```bash
python3 scripts/reader-test.py content/posts/<slug>.md data/reader-tests/<slug>.json
```

It first runs a blind control: three fresh readers get the five questions with no article and are told to guess. If those guesses would pass, the result is "invalid question file" and the guide is not tested. Otherwise it sends the main line and the questions to a fresh model three times. A guide passes when at least two runs score four or more out of five. It prints scores, the model's name and pass or fail, never the answers.

| Exit code | Meaning |
|-----------|---------|
| 0 | pass |
| 1 | fail |
| 2 | bad post, malformed question file or bad option |
| 3 | not run: the model could not be reached, or a reply could not be read. Never a pass |
| 4 | invalid question file: the questions are answerable without the article |

A reply is read only if it has one letter for each of the five questions, one per line. The blind control takes choice letters only; a reader with the article may also answer X ("the article does not say"), which counts as wrong.

`make test` covers the stripping and scoring with recorded answers and needs no model. A live run needs a model login.

## Question files

`data/reader-tests/<slug>.json` holds exactly five multiple-choice questions, each with two to four choices keyed from A and the right answer. There is none in the repository yet. The shape, with one question of the five shown:

```json
{"questions": [
  {"question": "...", "choices": {"A": "...", "B": "...", "C": "...", "D": "..."}, "answer": "B"}
]}
```

- Someone other than the guide's drafter writes it, and it is never shown to the drafter.
- Ask what a non-engineer should take away, in plain words.
- A good question is answerable only from the article: it turns on what this guide says (a choice it made, an example it gave), and every wrong choice is just as believable to someone who has not read it.
- Do not change the questions after seeing a score in order to change the result.

## The main line

The reader does not get front matter, fenced code, images, HTML comments, shortcodes or fold-outs. A fold-out is a `<details>` block, or a `{{< deeper >}}` ... `{{< /deeper >}}` pair (the "Go deeper" shortcode that card D12 builds). The lock post's optional code box is a plain fenced block, so it is left out; the sentence introducing it stays.

## Another model runner

The default runs the `claude` command at its Haiku tier in an empty temporary directory, with customizations (instruction files, memory, skills, hooks, connectors) and tools switched off. To use something else, pass `--runner '<command>'` or set `READER_TEST_RUNNER`. The command reads the prompt on standard input, prints `{"model": "<name>", "text": "<reply>"}` and exits 0. It runs in an empty directory, so give absolute paths, and it must give the model no memory, tools or instructions of its own.

`--debug-dir <folder outside any git work tree>` saves the model's answers for a local look. Do not paste them into a pull request.

To check the default runner is still fresh after a `claude` update, ask it something only your own instruction files contain; it should say it does not know.

## Calibration, 2026-12-24

Calibration could not tell the plain lock post from its technical version. Model reported by the runner: `claude-haiku-5-5`. Post: `the-lock-that-outlived-its-owner`.

| What the reader got | Run 1 | Run 2 | Run 3 | Would pass |
|---------------------|-------|-------|-------|------------|
| No article, told to guess (blind control) | 5 | 5 | 5 | yes |
| Plain version (current) | 5 | 5 | 5 | yes |
| Technical version (`dba1ae8~1`) | 5 | 5 | 5 | yes |
| An unrelated one-line article, not told to guess | 0 | 0 | 0 | no |

The first question set passed with no article: a model picked the right choices from general knowledge, so the 5s on both versions prove nothing about either text. It is withdrawn and was not rewritten to force a result. A new set has to pass the blind control and then tell the two versions apart before the test can gate anything. Until then a guide's plain reading rests on an independent human-style read.
