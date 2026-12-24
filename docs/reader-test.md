# Reader test

Can a fresh, cheap model understand a guide from its plain main line alone? (Plan 0009, card D3.)

**Status: advisory.** It gates nothing: calibration could not tell a plain post from its technical version.

## Run it

```bash
python3 scripts/reader-test.py content/posts/<slug>.md data/reader-tests/<slug>.json
```

It sends the main line and five questions to a fresh model three times. A guide passes when at least two runs score four or more out of five. It prints scores, the model's name and pass or fail, never the answers.

| Exit code | Meaning |
|-----------|---------|
| 0 | pass |
| 1 | fail |
| 2 | bad post, question file or option |
| 3 | not run: the model could not be reached. Never a pass |

`make test` covers the stripping and scoring with recorded answers and needs no model. A live run needs a model login.

## Question files

`data/reader-tests/<slug>.json` holds exactly five multiple-choice questions, each with its right answer. Copy the shape of the lock post's file.

- Someone other than the guide's drafter writes it, and it is never shown to the drafter.
- Ask what a non-engineer should take away, in plain words.
- Make the wrong choices believable. A choice that is silly on its face can be ruled out without reading.
- Do not change the questions after seeing a score in order to change the result.

## The main line

The reader does not get front matter, fenced code, images, HTML comments, shortcodes or fold-outs. A fold-out is a `<details>` block, or a `{{< deeper >}}` ... `{{< /deeper >}}` pair (the "Go deeper" shortcode that card D12 builds). The lock post's optional code box is a plain fenced block, so it is left out; the sentence introducing it stays.

## Another model runner

The default runs the `claude` command at its Haiku tier in an empty temporary directory, with customizations (instruction files, memory, skills, hooks, connectors) and tools switched off. To use something else, pass `--runner '<command>'` or set `READER_TEST_RUNNER`. The command reads the prompt on standard input, prints `{"model": "<name>", "text": "<reply>"}` and exits 0. It runs in an empty directory, so give absolute paths, and it must give the model no memory, tools or instructions of its own.

`--debug-dir <folder outside the repository>` saves the model's answers for a local look. Do not paste them into a pull request.

To check the default runner is still fresh after a `claude` update, ask it something only your own instruction files contain; it should say it does not know.

## Calibration, 2026-12-24

Model reported by the runner: `claude-haiku-5-5`. Post: `the-lock-that-outlived-its-owner`.

| Text given to the reader | Run 1 | Run 2 | Run 3 | Result |
|--------------------------|-------|-------|-------|--------|
| Plain version (current) | 5 | 5 | 5 | pass |
| Technical version (`dba1ae8~1`) | 5 | 5 | 5 | pass |
| An unrelated one-line article | 0 | 0 | 0 | fail |
| No article, told to guess | 5 | 5 | 5 | (diagnostic) |

The test does not tell the two versions apart. The last row shows why it cannot be trusted as a gate: for this topic, a model can pick all five right choices from general knowledge. It catches a text that is about something else, not one that is hard to follow. The guide's plain reading therefore still rests on an independent human-style read.
