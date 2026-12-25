// Stop 5 at the full level (plan 0009 D20): the hand-out of
// layouts/partials/scenes/delegate.html in 3D. On the lite level's timeline the
// coordinator puts each job on the belt, it rides to its helper, and the helper
// reaches down and lifts it.
import mount, { track } from "../scene-3d.js";

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// A box with its corners cut.
const soft = (x, y, w, h, r) => [
  [x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r],
  [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r],
];
// Points round a circle.
const round = (cx, cy, r) => Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const at = (z) => ([x, y]) => [x, y, z];
// Points along one curve of the flat drawing.
const bezier = (a, b, c, d) => Array.from({ length: 17 }, (_, i) => {
  const s = i / 16;
  const r = 1 - s;
  return [0, 1].map((k) => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]);
});
const ROUTES = [
  bezier([73, 56], [96, 52], [120, 14], [150, 33]),
  bezier([70, 49], [86, 4], [180, 0], [208, 33]),
  bezier([65, 47], [66, -12], [230, -14], [266, 33]),
];
const HELPERS = [150, 208, 266];
// When each helper's job leaves the hand: the farthest first, so no job rides
// past a helper who is still holding one.
const SENT = [0.62, 0.4, 0.18];
const CYCLE = 6; // seconds, as the lite level's
// The belt: a bar with round ends.
const BELT = [
  ...Array.from({ length: 9 }, (_, i) => -Math.PI / 2 + (i / 8) * Math.PI).map((a) => [278 + 13 * Math.cos(a), 139 + 13 * Math.sin(a)]),
  ...Array.from({ length: 9 }, (_, i) => Math.PI / 2 + (i / 8) * Math.PI).map((a) => [111 + 13 * Math.cos(a), 139 + 13 * Math.sin(a)]),
];

// Where the job of the helper at `x`, sent at `sent`, is against where they hold it.
function job(part, x, sent) {
  // the helpers set the three jobs down behind the belt, and the next round starts
  if (part < 0.165) return { dx: 0, dy: track(part, [[0.08, 0], [0.16, 38]]), alpha: 1, under: true };
  if (part < sent) return { dx: 111 - x, dy: 6, alpha: 0 };
  return {
    dx: track(part, [[sent, 111 - x], [sent + 0.04, 122 - x], [sent + 0.16, 0]]),
    dy: track(part, [[sent, 6], [sent + 0.04, 16], [sent + 0.19, 16], [sent + 0.24, 0]]),
    alpha: 1,
  };
}

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.15 * Math.sin(t * 0.6), 0.16);
  const part = (t / CYCLE) % 1;
  const flat = { shade: false };
  const dot = (x, y, z, width, stroke = colour.ink) => view.line([[x, y, z], [x + 0.01, y, z]], stroke, width);

  g.globalAlpha = 0.16;
  g.beginPath();
  g.ellipse(166, 168, 128, 6, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;

  ROUTES.forEach((route) => view.line(route.map(at(4)), colour.text, 4, { dash: [1, 9], offset: -t * 18 }));

  // A job is a tile with two lines on it.
  const tile = (x, y, alpha, width, z = -18) => {
    view.face(rect(x - 15, y, 30, 24).map(at(z)), colour.stop, { shade: false, width, alpha });
    [[9, 16], [16, 10]].forEach(([down, long]) => view.line([[x - 8, y + down], [x - 8 + long, y + down]].map(at(z - 1)), colour.surface, 3, { alpha }));
  };
  // the helpers' bodies reach down behind the belt
  HELPERS.forEach((x) => view.face(rect(x - 15, 84, 30, 46).map(at(0)), colour.text, flat));
  // and a job being set down goes behind it with them
  const jobs = HELPERS.map((x, i) => ({ x, ...job(part, x, SENT[i]) }));
  jobs.filter(({ under }) => under).forEach(({ x, dy, alpha }) => tile(x, 90 + dy, alpha, 2.4, -2));

  [122, 268].forEach((x) => view.line([[x, 150, 0], [x, 164, 0]], colour.ink, 7));
  view.slab(BELT.map(at(-14)), 28, colour.surface, colour.surface);
  [114, 152, 190, 228, 276].forEach((x) => view.face(round(x, 141, 7).map(at(-15)), colour.text, flat));
  view.line([[112, 131, -15], [272, 131, -15]], colour.ink, 3, { dash: [8, 8], offset: -t * 16 });

  view.face([[50, 98], [82, 98], [90, 164], [42, 164]].map(at(0)), colour.text, flat);
  // the coordinator's arm and the hand under its next job
  view.line(bezier([82, 118], [90, 126], [100, 126], [110, 122]).map(at(-12)), colour.ink, 7);
  view.face(round(111, 122, 6).map(at(-13)), colour.surface, flat);

  // The job waiting in the coordinator's hand (outlined 2.5, the helpers' 2.4).
  tile(111, 96, track(part, [[0.17, 1], [0.18, 0], [0.24, 0], [0.28, 1], [0.39, 1], [0.4, 0], [0.46, 0], [0.5, 1], [0.61, 1], [0.62, 0], [0.68, 0], [0.72, 1]]), 2.5);
  jobs.filter(({ under }) => !under).forEach(({ x, dx, dy, alpha }) => tile(x + dx, 90 + dy, alpha, 2.4));

  // Each helper's arms go down with the job they set down, then again as the
  // next one arrives, and lift it.
  HELPERS.forEach((x, i) => {
    const sent = SENT[i];
    const down = part < sent + 0.08
      ? track(part, [[0.08, 0], [0.14, 16], [0.16, 16], [0.22, 0]])
      : track(part, [[sent + 0.12, 0], [sent + 0.16, 16], [sent + 0.19, 16], [sent + 0.24, 0]]);
    [-1, 1].forEach((side) => {
      view.line([[x + side * 19, 70 + down], [x + side * 19, 93 + down], [x + side * 15, 102 + down]].map(at(-20)), colour.ink, 5);
      view.face(round(x + side * 15, 102 + down, 4).map(at(-21)), colour.surface, { shade: false, width: 2 });
    });
  });

  HELPERS.forEach((x) => {
    view.line([[x, 42, 0], [x, 35, 0]], colour.ink, 3);
    dot(x, 35, -1, 7, colour.stop);
    // shoulders, then the head over them
    view.face([[x - 23, 88], [x - 23, 77], [x - 14, 68], [x + 14, 68], [x + 23, 77], [x + 23, 88]].map(at(-22)), colour.text, { shade: false, width: 2.7 });
    view.slab(soft(x - 19, 42, 38, 28, 8).map(at(-14)), 14, colour.surface, colour.surface);
    view.face(soft(x - 19, 42, 38, 28, 8).map(at(-23)), colour.surface, { shade: false, width: 2.8 });
    [-7, 7].forEach((dx) => dot(x + dx, 54, -24, 6));
    view.line([[x - 6, 62, -24], [x + 6, 62, -24]], colour.ink, 3);
  });

  // The coordinator: its head nods as it sends.
  const nod = 2.5 * Math.sin(t * 2);
  view.line([[66, 62 + nod, -4], [66, 54 + nod, -4]], colour.ink, 3);
  dot(66, 54 + nod, -5, 10, colour.stop);
  view.slab(soft(40, 62 + nod, 52, 42, 11).map(at(-16)), 18, colour.stop, colour.stop);
  view.face(soft(48, 72 + nod, 36, 22, 6).map(at(-17)), colour.surface, flat);
  [58, 74].forEach((x) => dot(x, 83 + nod, -18, 8));
}

// The first frame is all three jobs lifted and the next in hand, as the picture at rest.
export default (art, hooks) => mount(art, hooks, draw, 0);
