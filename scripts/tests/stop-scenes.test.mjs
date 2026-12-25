// The stop scenes' full level (plan 0009 D18, D19): over many frames every
// painted point stays inside the picture's viewBox, and the drawing sits in the
// middle of it. A stand-in canvas records what each scene draws.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const ROOT = new URL("../../", import.meta.url);
const STOPS = readdirSync(new URL("assets/js/scenes/", ROOT))
  .map((file) => file.replace(/\.js$/, ""))
  .filter((id) => existsSync(new URL(`layouts/partials/scenes/${id}.html`, ROOT)) && id !== "backdrop");

// The top and bottom of everything painted in 40 seconds of one scene.
async function extent(id, box) {
  let top = Infinity;
  let bottom = -Infinity;
  let path = [];
  // Faint washes, such as stop 2's ribbon band, run off the picture on purpose.
  const paint = () => {
    if (g.globalAlpha <= 0.2) return;
    for (const y of path) {
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  };
  const g = {
    globalAlpha: 1,
    beginPath: () => (path = []),
    moveTo: (x, y) => path.push(y),
    lineTo: (x, y) => path.push(y),
    bezierCurveTo: (a, b, c, d, x, y) => path.push(b, d, y),
    arc: (x, y, r) => path.push(y - r, y + r),
    ellipse: (x, y, rx, ry) => path.push(y - ry, y + ry),
    fill: paint,
    stroke: paint,
    closePath() {},
    fillRect() {},
    setLineDash() {},
    setTransform() {},
  };
  let next;
  globalThis.window = { devicePixelRatio: 1 };
  globalThis.document = { createElement: () => ({ getContext: () => g, addEventListener() {}, remove() {} }) };
  globalThis.getComputedStyle = () => ({ getPropertyValue: (name) => name });
  globalThis.ResizeObserver = class { observe() {} disconnect() {} };
  globalThis.requestAnimationFrame = (run) => ((next = run), 1);
  globalThis.cancelAnimationFrame = () => {};

  const { default: scene } = await import(new URL(`assets/js/scenes/${id}.js`, ROOT));
  const art = { clientWidth: 640, clientHeight: 360, append() {}, querySelector: () => ({ viewBox: { baseVal: box } }) };
  const control = scene(art, { lost() {} });
  control.play();
  for (let frame = 1; frame <= 800; frame++) next(frame * 50);
  control.destroy();
  return { top, bottom };
}

test("every stop with a scene is checked", () => {
  assert.deepEqual(STOPS.toSorted(), ["brief", "equip", "meet", "remember"]);
});

for (const id of STOPS) {
  const html = readFileSync(new URL(`layouts/partials/scenes/${id}.html`, ROOT), "utf8");
  const boxes = new Set([...html.matchAll(/viewBox="([^"]+)"/g)].map((match) => match[1]));
  const [x, y, width, height] = [...boxes][0].split(" ").map(Number);

  test(`${id}: every layer shares one 16:9 viewBox`, () => {
    assert.equal(boxes.size, 1);
    assert.ok(Math.abs(width / height - 16 / 9) < 0.001);
  });

  test(`${id}: no frame is cut, and the drawing sits in the middle`, async () => {
    const { top, bottom } = await extent(id, { x, y, width, height });
    const above = top - y;
    const below = y + height - bottom;
    assert.ok(above >= 4 && below >= 4, `margins above ${above.toFixed(1)}, below ${below.toFixed(1)}`);
    assert.ok(Math.abs(above - below) <= 24, `margins above ${above.toFixed(1)}, below ${below.toFixed(1)}`);
  });
}
