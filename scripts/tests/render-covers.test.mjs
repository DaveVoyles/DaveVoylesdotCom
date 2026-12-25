// Covers drawn in code (plan 0009 D10). Node only: no browser, no dependencies.
// Fixtures only: this runs in the daily publish job, so no post can fail it.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { OBJECTS } from "../cover-objects.mjs";
import { STOPS, altText, coverSvg, readFields, writeCover } from "../render-covers.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

test("every object draws at every stop, small, self-contained and wordless", () => {
  for (const object of Object.keys(OBJECTS)) {
    for (const stop of STOPS) {
      for (const social of [false, true]) {
        const svg = coverSvg(stop, object, { social });
        assert.ok(Buffer.byteLength(svg) <= 30_000, `${object} is over 30 kB`);
        assert.doesNotMatch(svg, /undefined|NaN|<text|<image|<script|href=|url\(|@import/, object);
      }
    }
  }
});

test("the stop sets the tint", () => {
  assert.equal(new Set(STOPS.map((stop) => coverSvg(stop, "notebook"))).size, STOPS.length);
  assert.match(coverSvg("meet", "notebook"), /#e3f7fe/);
});

test("an unknown object or stop fails loudly", () => {
  assert.throws(() => coverSvg("meet", "unicorn"), /no drawing for cover object 'unicorn'/);
  assert.throws(() => coverSvg("meet", "constructor"), /no drawing/);
  assert.throws(() => coverSvg("", "notebook"), /unknown stop/);
});

test("front matter values are read whole, from TOML or YAML, above any table", () => {
  const toml = '+++\nstop = "check"\ncover_object = \'notebook2\'\n[cover]\nstop = "run"\n+++\n';
  assert.deepEqual(readFields(toml), { stop: "check", object: "notebook2" });
  const yaml = "---\nstop: meet\ncover_object: \"welcome-mat\"\n---\n";
  assert.deepEqual(readFields(yaml), { stop: "meet", object: "welcome-mat" });
  assert.equal(altText("folded-map"), "Folded map");
});

// Reads only the drawings, never a post, so that no post can fail it.
test("every committed drawing is what the drawing code draws today", () => {
  const current = new Set(STOPS.flatMap((stop) => Object.keys(OBJECTS).map((object) => coverSvg(stop, object))));
  const dir = join(ROOT, "static/images/posts");
  for (const name of readdirSync(dir).filter((file) => file.endsWith("-drawn.svg"))) {
    assert.ok(current.has(readFileSync(join(dir, name), "utf8")),
      `${name} is stale: run node scripts/render-covers.mjs ${name.replace("-drawn.svg", "")}`);
  }
});

test("the alt text names the object and the tint", () => {
  assert.equal(altText("folded-map", "brief"), "Folded map on a pale blue background.");
  assert.equal(altText("window", "check"), "Two windows, one lit and one dark, on a pale pink background.");
});

test("the series scaffold finishes when the browser fails", () => {
  const dir = mkdtempSync(join(tmpdir(), "scaffold-test-"));
  try {
    cpSync(join(ROOT, "scripts"), join(dir, "scripts"), { recursive: true });
    cpSync(join(ROOT, "assets/css/extended"), join(dir, "assets/css/extended"), { recursive: true });
    mkdirSync(join(dir, "content/posts"), { recursive: true });
    mkdirSync(join(dir, "static/images/posts"), { recursive: true });
    const run = spawnSync("bash", [join(dir, "scripts/new-series-post.sh"), "a-post", "1", "2026-05-01", "check", "key"],
      { encoding: "utf8", env: { ...process.env, CHROME: "/usr/bin/false" } });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /node scripts\/render-covers\.mjs a-post/);
    assert.doesNotMatch(readFileSync(join(dir, "content/posts/a-post.md"), "utf8"), /^\[cover\]/m);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a cover is written whole or not at all", () => {
  const dir = mkdtempSync(join(tmpdir(), "covers-test-"));
  const chrome = process.env.CHROME;
  try {
    const base = join(dir, "post-drawn");
    const working = join(dir, "browser");
    writeFileSync(working, '#!/bin/sh\nfor a; do case $a in --screenshot=*) echo new >"${a#*=}";; esac; done\n');
    const silent = join(dir, "silent");
    writeFileSync(silent, "#!/bin/sh\nexit 0\n");
    const broken = join(dir, "broken");
    writeFileSync(broken, "#!/bin/sh\nexit 1\n");
    [working, silent, broken].forEach((file) => chmodSync(file, 0o755));

    for (const failing of [broken, silent]) {
      process.env.CHROME = failing;
      assert.throws(() => writeCover(base, "check", "notebook"));
      assert.ok(!existsSync(`${base}.svg`) && !existsSync(`${base}-social.png`), failing);
    }

    process.env.CHROME = working;
    writeCover(base, "check", "notebook");
    assert.equal(readFileSync(`${base}.svg`, "utf8"), coverSvg("check", "notebook"));
    assert.equal(readFileSync(`${base}-social.png`, "utf8"), "new\n");
  } finally {
    if (chrome === undefined) delete process.env.CHROME;
    else process.env.CHROME = chrome;
    rmSync(dir, { recursive: true, force: true });
  }
});
