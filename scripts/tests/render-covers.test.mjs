// Covers drawn in code (plan 0009 D10). Node only: no browser, no dependencies.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { OBJECTS } from "../cover-objects.mjs";
import { STOPS, altText, coverSvg, readPost } from "../render-covers.mjs";

const at = (path) => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const drawn = readdirSync(at("content/posts"))
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({ slug: file.slice(0, -3), text: readFileSync(at(`content/posts/${file}`), "utf8") }))
  .filter(({ slug, text }) => text.includes(`/images/posts/${slug}-drawn`));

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

test("alt text is the object's name", () => {
  assert.equal(altText("folded-map"), "Folded map");
});

test("committed covers match what the code draws", () => {
  assert.ok(drawn.length >= 6, `only ${drawn.length} posts use a drawn cover`);
  for (const { slug, text } of drawn) {
    const { stop, object } = readPost(slug);
    const base = `/images/posts/${slug}-drawn`;
    assert.ok(text.includes(`image = "${base}.svg"`), `${slug}: image`);
    assert.ok(text.includes(`social = "${base}-social.png"`), `${slug}: social`);
    assert.ok(text.includes(`alt = "${altText(object)}"`), `${slug}: alt`);
    assert.equal(readFileSync(at(`static${base}.svg`), "utf8"), coverSvg(stop, object), `${slug}: run render-covers`);

    const png = readFileSync(at(`static${base}-social.png`));
    assert.equal(png.toString("ascii", 1, 4), "PNG", slug);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630], slug);
    assert.ok(png.length < 1024 * 1024, `${slug}: share image over 1 MB`);
  }
});
