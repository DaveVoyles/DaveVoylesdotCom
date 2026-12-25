#!/usr/bin/env node
// Draws a post's cover from its front matter: cover_object, tinted by stop.
// Usage: node scripts/render-covers.mjs <slug> [<slug> ...]
// Writes static/images/posts/<slug>-drawn.svg (16 by 9 cover) and
// <slug>-drawn-social.png (1200 by 630 share image). The PNG needs Chrome;
// set CHROME to its binary if it is not in the usual macOS place.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { OBJECTS } from "./cover-objects.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const STOPS = ["meet", "brief", "remember", "equip", "delegate", "check", "control", "run"];

// Colours come from the site's tokens, so covers follow the site.
function token(css, name) {
  const found = css.match(new RegExp(`--ds-${name}:\\s*(#[0-9a-fA-F]{3,8});`));
  if (!found) throw new Error(`token --ds-${name} not found in 00-tokens.css`);
  return found[1];
}

/** The cover as SVG text. `social` trims it to the 1200 by 630 shape. */
export function coverSvg(stop, object, { social = false } = {}) {
  const n = STOPS.indexOf(stop) + 1;
  if (!n) throw new Error(`unknown stop '${stop}': use one of ${STOPS.join(", ")}`);
  if (!Object.hasOwn(OBJECTS, object)) {
    throw new Error(`no drawing for cover object '${object}': add it to scripts/cover-objects.mjs`);
  }
  const css = readFileSync(join(ROOT, "assets/css/extended/00-tokens.css"), "utf8");
  const [ink, white] = [token(css, "ink"), token(css, "surface")];
  const [fill, shade, tint] = [token(css, `stop-${n}`), token(css, `stop-${n}-text`), token(css, `stop-${n}-tint`)];
  const size = social ? 'width="1200" height="630" viewBox="0 6 320 168"' : 'width="1600" height="900" viewBox="0 0 320 180"';
  return `<svg xmlns="http://www.w3.org/2000/svg" ${size}>
<style>
g.art{fill:none;stroke:${ink};stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.w{fill:${white}}.a{fill:${fill}}.s{fill:${shade}}.k{fill:${ink};stroke:none}${OBJECTS[object].includes('class="l"') ? `.l{stroke:${white}}` : ""}
.tick{stroke:${shade};stroke-width:5}.route{stroke:${shade};stroke-width:6;stroke-dasharray:10 9}
</style>
<rect width="320" height="180" fill="${tint}"/>
<path d="M0 138L320 50v56L0 180z" fill="${fill}" opacity=".16"/>
<path d="M0 138L320 50" stroke="${white}" stroke-width="1.5"/>
<ellipse cx="160" cy="161" rx="86" ry="5" fill="${shade}" opacity=".16"/>
<g class="art">${OBJECTS[object]}
</g>
</svg>
`;
}

/** stop and cover_object from the top-level front matter of a post's text. */
export function readFields(text) {
  const [, front = ""] = text.split(/^(?:\+\+\+|---)[ \t]*$/m);
  const top = front.split(/^\[/m)[0];
  // The whole value, so that a typo such as `notebook2` is not read as `notebook`.
  const value = (key) => top.match(new RegExp(`^${key}[ \\t]*[=:][ \\t]*["']?([^"'#\\s]*)`, "m"))?.[1] ?? "";
  return { stop: value("stop"), object: value("cover_object") };
}

// The colour word for each stop's tint, in STOPS order, for the alt text.
const TINTS = ["sky-blue", "blue", "indigo", "violet", "orchid", "pink", "coral", "amber"];
// Drawings whose name alone would not say what is in the picture.
const SHOWN = {
  dominoes: "Falling dominoes",
  house: "House with two computers inside",
  "motion-sensor": "Motion sensor facing a walking figure",
  window: "Two windows, one lit and one dark,",
};

/** The object's name, or with a stop the alt text: what the cover shows. */
export function altText(object, stop) {
  const name = object.charAt(0).toUpperCase() + object.slice(1).replaceAll("-", " ");
  return stop ? `${SHOWN[object] ?? name} on a pale ${TINTS[STOPS.indexOf(stop)]} background.` : name;
}

/**
 * Writes `<base>.svg` and `<base>-social.png`, or neither: the PNG is shot in a
 * scratch folder first, so a failed browser cannot leave a new SVG beside a
 * stale share image.
 */
export function writeCover(base, stop, object) {
  const svg = coverSvg(stop, object);
  const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const dir = mkdtempSync(join(tmpdir(), "cover-"));
  try {
    const source = join(dir, "cover.svg");
    const shot = join(dir, "social.png");
    writeFileSync(source, coverSvg(stop, object, { social: true }));
    execFileSync(chrome, ["--headless", "--hide-scrollbars", "--force-device-scale-factor=1", `--user-data-dir=${join(dir, "profile")}`,
      "--window-size=1200,630", `--screenshot=${shot}`, pathToFileURL(source).href],
      { stdio: "ignore", timeout: 60_000 });
    copyFileSync(shot, `${base}-social.png`); // throws if the browser wrote nothing
    writeFileSync(`${base}.svg`, svg);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function main(slugs) {
  if (!slugs.length) throw new Error("usage: node scripts/render-covers.mjs <slug> [<slug> ...]");
  for (const slug of slugs) {
    const { stop, object } = readFields(readFileSync(join(ROOT, "content/posts", `${slug}.md`), "utf8"));
    const base = `/images/posts/${slug}-drawn`;
    writeCover(join(ROOT, `static${base}`), stop, object);
    console.log(`${slug}: drew ${object} (${stop}). Its front matter needs:
[cover]
image = "${base}.svg"
social = "${base}-social.png"
alt = "${altText(object, stop)}"`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`render-covers: ${error.message}`);
    process.exit(1);
  }
}
