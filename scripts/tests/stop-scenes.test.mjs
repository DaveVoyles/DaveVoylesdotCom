// The stop scenes' full level (plan 0009 D18, D19): over many frames every
// painted point stays inside the picture's viewBox, and the drawing sits in the
// middle of its height. A stand-in canvas records what each scene draws.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const ROOT = new URL("../../", import.meta.url);
const STOPS = readdirSync(new URL("assets/js/scenes/", ROOT))
  .map((file) => file.replace(/\.js$/, ""))
  .filter((id) => existsSync(new URL(`layouts/partials/scenes/${id}.html`, ROOT)) && id !== "backdrop");

const markup = (id) => readFileSync(new URL(`layouts/partials/scenes/${id}.html`, ROOT), "utf8");
const viewBoxes = (id) => new Set([...markup(id).matchAll(/viewBox="([^"]+)"/g)].map((match) => match[1]));
const viewBox = (id) => {
  const [x, y, width, height] = [...viewBoxes(id)][0].split(" ").map(Number);
  return { x, y, width, height };
};

// Every fill and stroke of 40 seconds of one scene, frame by frame.
async function record(id) {
  const frames = [];
  let path = [];
  const paint = (colour) => {
    frames.at(-1).push({ points: path, colour, alpha: g.globalAlpha, width: g.lineWidth });
  };
  const g = {
    globalAlpha: 1,
    beginPath: () => (path = []),
    moveTo: (x, y) => path.push([x, y]),
    lineTo: (x, y) => path.push([x, y]),
    bezierCurveTo: (a, b, c, d, x, y) => path.push([a, b], [c, d], [x, y]),
    arc: (x, y, r) => path.push([x - r, y - r], [x + r, y + r]),
    ellipse: (x, y, rx, ry) => path.push([x - rx, y - ry], [x + rx, y + ry]),
    fill: () => paint(g.fillStyle),
    stroke: () => paint(g.strokeStyle),
    fillRect: () => frames.push([]), // each frame starts by painting its ground
    closePath() {},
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
  const box = viewBox(id);
  const art = { clientWidth: 640, clientHeight: 360, append() {}, querySelector: () => ({ viewBox: { baseVal: box } }) };
  const control = scene(art, { lost() {} });
  control.play();
  for (let frame = 1; frame <= 800; frame++) next(frame * 50);
  control.destroy();
  return frames;
}

// The lowest and highest of one axis; a whole run is too many points to spread into Math.min.
const spread = (points, axis) =>
  points.reduce(([low, high], p) => [Math.min(low, p[axis]), Math.max(high, p[axis])], [Infinity, -Infinity]);

test("every stop with a scene is checked", () => {
  assert.deepEqual(STOPS.toSorted(), ["brief", "check", "control", "delegate", "equip", "meet", "remember", "run"]);
});

test("control: the request goes from the waiting pile, under the stamp, to the approved pile", async () => {
  // the moving sheet is the one four-cornered fill outlined 2.5 wide
  const frames = (await record("control")).map((shapes) =>
    spread(shapes.find((s) => s.width === 2.5 && s.colour === "--ds-ink" && s.points.length === 4).points, 0)[0]);
  assert.ok(Math.min(...frames) < 90, "waiting pile");
  assert.ok(Math.max(...frames) > 215, "approved pile");
});

test("run: the parcel goes from the store to the lighthouse and never shows on the way back", async () => {
  // the parcel is the one four-cornered fill outlined 2.7 wide
  const parcels = (await record("run")).map((shapes) => shapes.find((s) => s.width === 2.7 && s.colour === "--ds-ink" && s.points.length === 4));
  const middle = parcels.map((p) => (spread(p.points, 0)[0] + spread(p.points, 0)[1]) / 2);
  const seen = middle.filter((_, i) => parcels[i].alpha > 0.9);
  assert.ok(Math.min(...seen) < 60, `starts in the store, at ${Math.min(...seen).toFixed(1)}`);
  assert.ok(Math.max(...seen) > 243, `ends in the tower, at ${Math.max(...seen).toFixed(1)}`);
  // it only comes and goes behind the store or the tower, never in the open
  const turns = middle.filter((_, i) => i && parcels[i].alpha !== parcels[i - 1].alpha);
  assert.ok(turns.length > 0 && turns.every((x) => x < 60 || x > 238), `appears or goes at ${turns.map((x) => x.toFixed(0))}`);
});

for (const id of STOPS) {
  const { x, y, width, height } = viewBox(id);

  test(`${id}: every layer shares one 16:9 viewBox`, () => {
    assert.equal(viewBoxes(id).size, 1);
    assert.ok(Math.abs(width / height - 16 / 9) < 0.001);
  });

  test(`${id}: no frame is cut, and the drawing sits in the middle`, async () => {
    // Faint washes, such as stop 2's ribbon band, run off the picture on purpose,
    // and so does the 1.5 wide line along that band's top edge.
    const points = (await record(id)).flat()
      .filter((shape) => shape.alpha > 0.2 && !(shape.width === 1.5 && shape.points.length === 2))
      .flatMap((shape) => shape.points);
    const [left, right] = spread(points, 0);
    const [top, bottom] = spread(points, 1);
    const margins = { left: left - x, right: x + width - right, above: top - y, below: y + height - bottom };
    const shown = Object.entries(margins).map(([side, gap]) => `${side} ${gap.toFixed(1)}`).join(", ");
    assert.ok(Object.values(margins).every((gap) => gap >= 4), `margins: ${shown}`);
    // Only the height is centred: the bottom right is left clear for the pause button.
    assert.ok(Math.abs(margins.above - margins.below) <= 24, `margins: ${shown}`);
  });
}

test("meet: the sparks face the viewer, never edge-on", async () => {
  // the sparks are the four-cornered shapes outlined 2.2 wide
  const sparks = (await record("meet")).flat().filter((shape) => shape.width === 2.2 && shape.points.length === 4);
  assert.ok(sparks.length > 0);
  const thinnest = Math.min(...sparks.map(({ points }) => {
    const [left, right] = spread(points, 0);
    const [top, bottom] = spread(points, 1);
    return (right - left) / (bottom - top);
  }));
  assert.ok(thinnest >= 0.6, `a spark gets as thin as ${thinnest.toFixed(2)} of its height`);
});

test("delegate: each of the three jobs is lifted and set down, under its helper's head", async () => {
  // a job's box is the only front face drawn in the stop colour with four corners and a 2.4 outline
  const frames = (await record("delegate")).map((shapes) => ({
    jobs: shapes.map((shape, i) => [shape, i]).filter(([s]) => s.width === 2.4 && s.colour === "--ds-ink" && s.points.length === 4),
    heads: shapes.map((shape, i) => [shape, i]).filter(([s]) => s.width === 2.8 && s.points.length === 8),
  }));
  assert.ok(frames.every(({ jobs, heads }) => jobs.length === 3 && heads.length === 3));
  assert.ok(frames.every(({ jobs, heads }) => jobs.every(([, i]) => heads.every(([, j]) => i < j))), "a head is painted over every arm");
  for (const job of [0, 1, 2]) {
    const [low, high] = frames.reduce(([low, high], { jobs }) => {
      const top = spread(jobs[job][0].points, 1)[0];
      return [Math.min(low, top), Math.max(high, top)];
    }, [Infinity, -Infinity]);
    assert.ok(high - low >= 10, `job ${job + 1} moves ${(high - low).toFixed(1)}`);
  }
});

test("check: the arm lifts, and the work goes through only while it is up", async () => {
  // the arm is the one shape outlined 3.2 wide, the card the one outlined 3.4
  const frames = (await record("check")).map((shapes) => {
    const arm = shapes.find((s) => s.width === 3.2 && s.colour === "--ds-ink");
    const card = shapes.find((s) => s.width === 3.4 && s.colour === "--ds-ink");
    return { rise: arm && spread(arm.points, 1), card: card && { x: spread(card.points, 0), y: spread(card.points, 1), alpha: card.alpha } };
  });
  assert.ok(frames.every(({ rise }) => rise));
  assert.ok(frames.some(({ rise }) => rise[1] - rise[0] < 30), "shut");
  assert.ok(frames.some(({ rise }) => rise[1] - rise[0] > 70), "open");
  assert.ok(frames.some(({ card }) => card && card.x[0] > 165), "the work gets past the post");
  // while the card is at the gate the arm is high above it
  const under = frames.filter(({ card }) => card && card.alpha > 0.2 && card.x[1] > 140);
  assert.ok(under.length > 0);
  assert.ok(under.every(({ rise }) => rise[1] - rise[0] > 60), "the card never runs through a shut arm");
});

test("check: the work gets past the far post, and its badge never shows without it", async () => {
  // the badge is the first twenty-cornered fill in the stop colour (the glass, painted later, is the other)
  const frames = (await record("check")).map((shapes) => ({
    card: shapes.find((s) => s.width === 3.4 && s.colour === "--ds-ink"),
    badge: shapes.find((s) => s.colour === "--ds-stop" && s.points.length === 20),
  }));
  assert.ok(frames.some(({ card }) => card.alpha > 0.9 && spread(card.points, 0)[0] > 250), "past the far post");
  const alone = frames.filter(({ card, badge }) => badge.alpha > card.alpha + 0.05);
  assert.equal(alone.length, 0, `the badge shows without its sheet in ${alone.length} frames`);
});

test("delegate: each job goes from the coordinator's hand to its helper", async () => {
  const lefts = [[], [], []];
  for (const shapes of await record("delegate")) {
    shapes.filter((s) => s.width === 2.4 && s.colour === "--ds-ink" && s.points.length === 4)
      .forEach((job, i) => job.alpha > 0.9 && lefts[i].push(spread(job.points, 0)[0]));
  }
  lefts.forEach((seen, i) => {
    assert.ok(Math.min(...seen) < 110, `job ${i + 1} starts at ${Math.min(...seen).toFixed(1)}, not in the hand`);
    assert.ok(Math.max(...seen) - Math.min(...seen) > 30, `job ${i + 1} is not sent`);
  });
});

test("remember: the note slides down behind the pages and comes back", async () => {
  // the note's ribbon is its five-cornered fill; a page has eighteen points
  const frames = (await record("remember")).map((shapes) => ({
    ribbon: shapes.findIndex((shape) => shape.colour === "--ds-stop-text" && shape.points.length === 5),
    page: shapes.findIndex((shape) => shape.colour === "--ds-surface" && shape.points.length === 18),
    shapes,
  }));
  assert.ok(frames.every(({ ribbon, page }) => ribbon >= 0 && ribbon < page), "the pages are painted over the note");
  const tops = frames.map(({ ribbon, shapes }) => spread(shapes[ribbon].points, 1)[0]);
  assert.ok(Math.min(...tops) < 32, `highest ${Math.min(...tops).toFixed(1)}`);
  assert.ok(Math.max(...tops) > 80, `lowest ${Math.max(...tops).toFixed(1)}`);
  // lite: the same order of layers
  const layers = markup("remember");
  assert.ok(layers.indexOf('class="l-note"') < layers.indexOf('class="l-pages"'), "the lite note lies under the pages");
});
