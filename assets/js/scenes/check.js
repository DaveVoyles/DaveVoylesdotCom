// Stop 6 at the full level (plan 0009 D20): the gate of
// layouts/partials/scenes/check.html in 3D. One story, on the lite level's
// timeline: the passed sheet waits, the arm lifts, the sheet goes through, the
// arm shuts, a blank sheet arrives, each line is ticked and the sheet is stamped.
import mount, { track } from "../scene-3d.js";

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Points round a circle.
const round = (cx, cy, r) => Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const at = (z) => ([x, y]) => [x, y, z];
const ROWS = [86, 110, 134];
const TICKED = [0.62, 0.7, 0.78]; // when each line gets its tick
const PIVOT = [137, 98];
const BADGE = [98, 62];
const CYCLE = 6; // seconds, as the lite level's

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.15 * Math.sin(t * 0.6), 0.14);
  const part = (t / CYCLE) % 1;
  const flat = { shade: false };

  g.globalAlpha = 0.16;
  g.beginPath();
  g.ellipse(160, 168, 134, 6, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;
  view.line([[118, 163, 0], [280, 163, 0]], colour.text, 4, { dash: [1, 9], offset: -t * 14 });

  // The sheet: through the open gate and past the far post, lifting slightly as
  // it exits so it clears the pause button even in narrow desktop windows.
  const x = part < 0.47
    ? track(part, [[0.18, 0], [0.42, 212]])
    : track(part, [[0.52, -39], [0.58, 0]]);
  const yLift = part < 0.47 ? track(part, [[0.24, 0], [0.42, -34]]) : 0;
  const alpha = track(part, [[0.42, 1], [0.46, 0], [0.52, 0], [0.58, 1]]);
  const sheet = (points, z = 8) => points.map(([px, py]) => [px + x, py + yLift, z]);
  view.face(sheet(rect(42, 64, 64, 94)), colour.surface, { shade: false, width: 3.4, alpha });
  ROWS.forEach((y, i) => {
    view.line(sheet([[76, y + 1], [i < 2 ? 96 : 90, y + 1]], 7), colour.ink, 3, { alpha });
    // the old sheet leaves with its ticks; the new one gets them one at a time
    const ticked = part < 0.47 ? alpha : track(part, [[TICKED[i], 0], [TICKED[i] + 0.02, 1]]);
    view.line(sheet([[52, y], [57, y + 5], [66, y - 5]], 7), colour.text, 4, { alpha: ticked });
  });
  // The badge is stamped on the sheet and goes wherever the sheet goes.
  const stamped = part < 0.47 ? alpha : track(part, [[0.84, 0], [0.9, 1]]);
  const size = part < 0.47 ? 1 : track(part, [[0.84, 1.5], [0.9, 1]]);
  const badge = (points) => sheet(points.map(([px, py]) => [BADGE[0] + (px - BADGE[0]) * size, BADGE[1] + (py - BADGE[1]) * size]), 6);
  view.face(badge(round(...BADGE, 19)), colour.stop, { shade: false, alpha: stamped });
  view.line(badge([[89, 62], [95, 68], [107, 55]]), colour.surface, 6, { alpha: stamped });

  const open = track(part, [[0.08, 0], [0.18, 1], [0.42, 1], [0.52, 0]]);
  view.slab(rect(240, 104, 10, 60).map(at(-5)), 10, colour.text, colour.text);
  view.slab(rect(128, 84, 18, 80).map(at(-10)), 20, colour.text, colour.text);
  // the lamp lights while the gate is open
  view.face(rect(130, 72, 14, 12).map(at(-8)), colour.surface, { shade: false, tint: [colour.stop, open] });

  const lift = (-55 / 180) * Math.PI * open;
  const turn = (points, z = -13) => points.map(([px, py]) => {
    const dx = px - PIVOT[0];
    const dy = py - PIVOT[1];
    return [PIVOT[0] + dx * Math.cos(lift) - dy * Math.sin(lift), PIVOT[1] + dx * Math.sin(lift) + dy * Math.cos(lift), z];
  });
  view.slab(turn(rect(130, 91, 120, 14)), 6, colour.surface, colour.surface);
  view.face(turn(rect(130, 91, 120, 14), -13.5), colour.surface, { shade: false, width: 3.2 });
  [150, 180, 210].forEach((px) => view.face(turn([[px + 10, 91], [px + 26, 91], [px + 16, 105], [px, 105]], -14), colour.stop, flat));
  view.face(turn(round(PIVOT[0], PIVOT[1], 5), -15), colour.ink, flat);

  // The glass waits on the last line, leaves as the arm lifts, and comes back to
  // read the new sheet from the top.
  const seen = track(part, [[0.08, 1], [0.16, 0], [0.54, 0], [0.58, 1]]);
  const down = part < 0.17 ? 0 : track(part, [[0.54, -48], [0.62, -48], [0.66, -24], [0.7, -24], [0.74, 0]]);
  const lens = (points, z = -6) => points.map(([px, py]) => [px, py + down, z]);
  view.line(lens([[100, 146], [113, 159]]), colour.ink, 8, { alpha: seen });
  view.face(lens(round(88, 134, 17)), colour.stop, { shade: false, stroke: null, alpha: 0.3 * seen });
  view.line(lens([...round(88, 134, 17), [105, 134]]), colour.text, 3, { alpha: seen });
}

// The first frame is the passed sheet at the shut gate, as the picture at rest.
export default (art, hooks) => mount(art, hooks, draw, 0);
