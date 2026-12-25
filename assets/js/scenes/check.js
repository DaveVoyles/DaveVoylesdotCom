// Stop 6 at the full level (plan 0009 D20): the gate of
// layouts/partials/scenes/check.html in 3D. A sheet of work is looked over, its
// lines are ticked, the arm lifts and the sheet goes through.
import mount from "../scene-3d.js";

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Points round a circle.
const round = (cx, cy, r) => Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const at = (z) => ([x, y]) => [x, y, z];
const ROWS = [92, 113, 134];
const PIVOT = [137, 98];
const CYCLE = 6; // seconds, as the lite level's

// 0 before `from`, 1 after `to`, eased between.
const step = (x, from, to) => {
  const s = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return s * s * (3 - 2 * s);
};

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.3 * Math.sin(t * 0.6), 0.14);
  const part = (t / CYCLE) % 1;
  const flat = { shade: false };

  g.globalAlpha = 0.16;
  g.beginPath();
  g.ellipse(160, 168, 134, 6, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;
  view.line([[118, 163, 0], [286, 163, 0]], colour.text, 4, { dash: [1, 9], offset: -t * 14 });

  // The sheet: through the open gate, out of sight, then the next one.
  const back = part > 0.75;
  const gone = back ? 0 : 140 * step(part, 0.46, 0.68);
  const alpha = back ? step(part, 0.76, 0.9) : 1 - step(part, 0.68, 0.74);
  const sheet = (points, z = 8) => points.map(([x, y]) => [x + gone, y, z]);
  view.face(sheet(rect(42, 74, 64, 84)), colour.surface, { shade: false, width: 3.4, alpha });
  ROWS.forEach((y, i) => {
    view.line(sheet([[76, y + 1], [i < 2 ? 96 : 90, y + 1]], 7), colour.ink, 3, { alpha });
    // a sheet arrives blank and gets each tick as the glass comes to its line
    const ticked = !back && part > 0.04 + i * 0.1 ? alpha : 0;
    view.line(sheet([[52, y], [57, y + 5], [66, y - 5]], 7), colour.text, 4, { alpha: ticked });
  });

  view.slab(rect(258, 104, 10, 60).map(at(-5)), 10, colour.text, colour.text);
  view.slab(rect(128, 84, 18, 80).map(at(-10)), 20, colour.text, colour.text);
  // the lamp lights while the gate is open
  const open = step(part, 0.34, 0.45) * (1 - step(part, 0.76, 0.9));
  view.face(rect(130, 72, 14, 12).map(at(-8)), colour.surface, { shade: false, tint: [colour.stop, open] });

  const lift = (-Math.PI / 4) * open;
  const turn = (points, z = -13) => points.map(([x, y]) => {
    const dx = x - PIVOT[0];
    const dy = y - PIVOT[1];
    return [PIVOT[0] + dx * Math.cos(lift) - dy * Math.sin(lift), PIVOT[1] + dx * Math.sin(lift) + dy * Math.cos(lift), z];
  });
  view.slab(turn(rect(130, 91, 138, 14)), 6, colour.surface, colour.surface);
  view.face(turn(rect(130, 91, 138, 14), -13.5), colour.surface, { shade: false, width: 3.2 });
  [150, 186, 222].forEach((x) => view.face(turn([[x + 10, 91], [x + 26, 91], [x + 16, 105], [x, 105]], -14), colour.stop, flat));
  view.face(turn(round(PIVOT[0], PIVOT[1], 5), -15), colour.ink, flat);

  // The glass runs down the lines, then steps aside while the sheet moves.
  const seen = back ? step(part, 0.9, 1) : 1 - step(part, 0.36, 0.42);
  const down = part < 0.34 ? -36 * (1 - step(part, 0.04, 0.3)) : 0;
  const lens = (points, z = -6) => points.map(([x, y]) => [x, y + down, z]);
  view.line(lens([[107, 141], [120, 154]]), colour.ink, 8, { alpha: seen });
  view.face(lens(round(95, 129, 17)), colour.stop, { shade: false, stroke: null, alpha: 0.3 * seen });
  view.line(lens([...round(95, 129, 17), [112, 129]]), colour.text, 3, { alpha: seen });

  // The badge comes with the last tick, swells, and leaves with its sheet.
  const passed = step(part, 0.25, 0.28) * (1 - step(part, 0.68, 0.74));
  const size = 1 + 0.18 * step(part, 0.28, 0.35) * (1 - step(part, 0.35, 0.44));
  const badge = (points) => points.map(([x, y]) => [74 + (x - 74) * size, 43 + (y - 43) * size, -8]);
  view.face(badge(round(74, 43, 21)), colour.stop, { shade: false, alpha: passed });
  view.line(badge([[63, 43], [71, 51], [86, 35]]), colour.surface, 6, { alpha: passed });
}

// The first frame is the passed sheet at the shut gate, as the picture at rest.
export default (art, hooks) => mount(art, hooks, draw, 1.8);
