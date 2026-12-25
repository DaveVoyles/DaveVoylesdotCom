// Stop 7 at the full level (plan 0009 D21): the approval desk of
// layouts/partials/scenes/control.html in 3D. One story, on the lite level's
// timeline: a person passes the stamped request on to the approved pile, the
// agent slides the next one past the stop sign, and the person stamps it.
import mount, { track } from "../scene-3d.js";

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Points round an ellipse.
const oval = (cx, cy, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
});
const at = (z) => ([x, y]) => [x, y, z];
// Where an arm's elbow is, given its shoulder, its hand and its two lengths.
const elbowOf = (sx, sy, hx, hy, upper, fore) => {
  const d = Math.hypot(hx - sx, hy - sy);
  const [ux, uy] = [(hx - sx) / d, (hy - sy) / d];
  const along = (upper * upper - fore * fore + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, upper * upper - along * along));
  return [sx + ux * along - uy * out, sy + uy * along + ux * out];
};
const CYCLE = 6; // seconds, as the lite level's

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.12 * Math.sin(t * 0.6), 0.14);
  const part = (t / CYCLE) % 1;
  const flat = { shade: false };
  const dot = (x, y, z, width, stroke = colour.ink) => view.line([[x, y, z], [x + 0.01, y, z]], stroke, width);
  const sleeve = (points, z) => {
    view.line(points.map(at(z)), colour.ink, 11);
    view.line(points.map(at(z - 0.5)), colour.stop, 6);
  };
  const hand = (x, y, z, r = 6) => view.face(oval(x, y, r).map(at(z)), colour.surface, { shade: false, width: 2.4 });

  g.globalAlpha = 0.16;
  g.beginPath();
  g.ellipse(162, 167, 140, 6, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;

  // the stop sign, which beats while the request waits
  const beat = track(part, [[0.56, 1], [0.62, 1.15], [0.68, 1], [0.74, 1.15], [0.8, 1]]);
  view.line([[112, 76, 16], [112, 114, 16]], colour.ink, 6);
  view.face(oval(112, 58, 19 * beat, 19 * beat, 8).map(at(14)), colour.stop, flat);
  view.line([[112 - 9 * beat, 58, 13], [112 + 9 * beat, 58, 13]], colour.surface, 6);

  // the person, behind the desk
  [[184, -7], [208, 7]].forEach(([x, toe]) => view.line([[x, 140, 8], [x, 164, 8], [x + toe, 164, 8]], colour.ink, 7));
  view.face([[170, 134], [170, 94], [178, 77], [196, 71], [214, 77], [222, 94], [222, 134]].map(at(8)), colour.text, flat);
  const nod = track(part, [[0.72, 0], [0.8, 4], [0.86, 4], [0.94, 0]]);
  view.line([[196, 72, 6], [196, 63 + nod, 6]], colour.ink, 8);
  view.face(oval(196, 46 + nod, 18).map(at(5)), colour.surface, { shade: false, width: 2.8 });
  view.face([[178, 45], [180, 33], [187, 27], [196, 26], [206, 27], [212, 33], [214, 45], [205, 40], [200, 35], [190, 43]].map(([x, y]) => [x, y + nod, 4]), colour.ink, flat);
  [189, 202].forEach((x) => dot(x, 50 + nod, 3, 4.5));
  view.line([[191, 57 + nod, 3], [196, 59 + nod, 3], [201, 57 + nod, 3]], colour.ink, 2.4);

  // the agent
  view.face([[22, 90], [54, 90], [62, 166], [14, 166]].map(at(2)), colour.text, flat);
  view.line([[38, 54, 0], [38, 46, 0]], colour.ink, 3);
  dot(38, 45, -1, 8, colour.stop);
  view.slab(rect(18, 54, 40, 34).map(at(-8)), 16, colour.stop, colour.stop);
  view.face(rect(24, 62, 28, 18).map(at(-9)), colour.surface, flat);
  [32, 44].forEach((x) => dot(x, 71, -10, 6));

  // the desk
  view.face([[52, 112, 12], [288, 112, 12], [296, 134, -16], [44, 134, -16]], colour.surface, flat);
  view.slab(rect(44, 134, 252, 8).map(at(-16)), 6, colour.text, colour.text);
  [58, 282].forEach((x) => view.line([[x, 144, -14], [x, 164, -14]], colour.ink, 7));

  // A sheet, lying on the desk, with its stamp mark if it has one.
  const sheet = (x, y, z, marked, width = 2.4) => {
    view.face([[x, 116 + y], [x + 40, 116 + y], [x + 36, 130 + y], [x - 4, 130 + y]].map(at(z)), colour.surface, { shade: false, width });
    view.line([[x + 27, 121 + y], [x + 35, 121 + y]].map(at(z - 0.5)), colour.ink, 2.4);
    view.line([[x + 25, 126 + y], [x + 31, 126 + y]].map(at(z - 0.5)), colour.ink, 2.4);
    if (marked <= 0) return;
    view.face(oval(x + 15, 123 + y, 9, 6, 12).map(at(z - 1)), colour.stop, { shade: false, width: 2, alpha: marked });
    view.line([[x + 11, 123 + y], [x + 14, 125 + y], [x + 19, 120 + y]].map(at(z - 1.5)), colour.surface, 2.6, { alpha: marked });
  };
  [0, -4, -8].forEach((y) => sheet(72, y, -2, 0));
  [0, -4, -8].forEach((y) => sheet(236, y, -2, 1));

  // The request on its way: on to the approved pile, then (unseen, both piles
  // ending in a sheet like it) back on the waiting pile and in to the stamp.
  const x = part < 0.32 ? track(part, [[0.12, 0], [0.3, 101]]) : track(part, [[0.36, -63], [0.56, 0]]);
  const y = part < 0.32 ? track(part, [[0.12, 0], [0.3, -8]]) : track(part, [[0.36, -8], [0.56, 0]]);
  const marked = part < 0.32 ? 1 : track(part, [[0.8, 0], [0.81, 1]]);
  sheet(135 + x, y, -4, marked, 2.5);

  // the agent's arm, out with the next request and back, its elbow raised
  const reach = track(part, [[0.36, 0], [0.56, 1], [0.6, 1], [0.7, 0]]);
  const elbow = [70 + 24 * reach, 90 + 8 * reach];
  const wrist = [72 + 63 * reach, 112 + 8 * reach];
  sleeve([[48, 112], elbow, wrist], -8);
  hand(...elbow, -9, 4);
  hand(...wrist, -9);

  // the person's arm on that side passes the stamped one along
  const push = track(part, [[0.12, 0], [0.3, 101], [0.32, 101], [0.4, 0]]);
  sleeve([[218, 90], [228, 133]], -6);
  hand(228, 133, -7, 4);
  sleeve([[228, 133], [173 + push, 133]], -10);
  hand(173 + push, 131, -11);

  // and the other one stamps
  const down = track(part, [[0.72, 0], [0.8, 22], [0.84, 22], [0.92, 0]]);
  view.slab(rect(136, 92 + down, 28, 9).map(at(-10)), 8, colour.ink, colour.ink);
  view.face(rect(147, 83 + down, 6, 9).map(at(-11)), colour.ink, flat);
  view.face(oval(150, 77 + down, 8).map(at(-12)), colour.stop, { shade: false, width: 2.4 });
  // The arm bends at the elbow to follow the stamp; the shoulder stays still.
  const [ex, ey] = elbowOf(180, 88, 151, 68 + down, 32.7, 18.87);
  sleeve([[180, 88], [ex, ey], [151, 68 + down]], -13);
  view.face(oval(ex, ey, 4).map(at(-13.8)), colour.stop, { shade: false, width: 2.4 });
  hand(150, 69 + down, -14);
}

// The first frame is the stamped request under the lifted stamp, as the picture at rest.
export default (art, hooks) => mount(art, hooks, draw, 0);
