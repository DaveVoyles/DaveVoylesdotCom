// Stop 5 at the full level (plan 0009 D20): the hand-out of
// layouts/partials/scenes/delegate.html in 3D. The dashes run from the
// coordinator to its three helpers, who lift their jobs off the belt in turn.
import mount from "../scene-3d.js";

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
  bezier([66, 54], [88, 30], [104, 22], [128, 34]),
  bezier([66, 54], [90, 2], [166, 0], [190, 34]),
  bezier([66, 54], [96, -14], [236, -8], [252, 34]),
];
const HELPERS = [128, 190, 252];
// The belt: a bar with round ends.
const BELT = [
  ...Array.from({ length: 9 }, (_, i) => -Math.PI / 2 + (i / 8) * Math.PI).map((a) => [270 + 14 * Math.cos(a), 136 + 14 * Math.sin(a)]),
  ...Array.from({ length: 9 }, (_, i) => Math.PI / 2 + (i / 8) * Math.PI).map((a) => [112 + 14 * Math.cos(a), 136 + 14 * Math.sin(a)]),
];

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.3 * Math.sin(t * 0.6), 0.16);
  const flat = { shade: false };
  const dot = (x, y, z, width, stroke = colour.ink) => view.line([[x, y, z], [x + 0.01, y, z]], stroke, width);

  g.globalAlpha = 0.16;
  g.beginPath();
  g.ellipse(160, 168, 128, 6, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;

  ROUTES.forEach((route) => view.line(route.map(at(4)), colour.text, 4, { dash: [1, 9], offset: -t * 18 }));

  [122, 260].forEach((x) => view.line([[x, 146, 0], [x, 164, 0]], colour.ink, 7));
  view.slab(BELT.map(at(-14)), 28, colour.surface, colour.surface);
  [114, 152, 190, 228, 268].forEach((x) => view.face(round(x, 138, 7).map(at(-15)), colour.text, flat));
  view.line([[112, 127, -15], [264, 127, -15]], colour.ink, 3, { dash: [8, 8], offset: -t * 16 });

  view.face([[50, 98], [82, 98], [90, 164], [42, 164]].map(at(0)), colour.text, flat);

  // Each job and the arm that holds it, under the helpers' heads.
  HELPERS.forEach((x, i) => {
    const top = 98 - 7 * (1 - Math.cos(t * 2 + i * 2.1));
    view.line([[x, 56, -6], [x, top, -6]], colour.ink, 3);
    view.line([[x - 8, top + 4], [x - 8, top - 2], [x + 8, top - 2], [x + 8, top + 4]].map(at(-6)), colour.ink, 3);
    view.slab(rect(x - 15, top, 30, 24).map(at(-10)), 8, colour.stop, colour.stop);
    view.face(rect(x - 15, top, 30, 24).map(at(-10.5)), colour.stop, { shade: false, width: 2.4 });
    [[9, 16], [16, 10]].forEach(([down, long]) => view.line([[x - 8, top + down], [x - 8 + long, top + down]].map(at(-11)), colour.surface, 3));
  });

  HELPERS.forEach((x) => {
    view.line([[x, 42, 0], [x, 35, 0]], colour.ink, 3);
    dot(x, 35, -1, 7, colour.stop);
    view.slab(soft(x - 19, 42, 38, 28, 8).map(at(-14)), 14, colour.surface, colour.surface);
    view.face(soft(x - 19, 42, 38, 28, 8).map(at(-14.5)), colour.surface, { shade: false, width: 2.8 });
    [-7, 7].forEach((dx) => dot(x + dx, 54, -15, 6));
    view.line([[x - 6, 62, -15], [x + 6, 62, -15]], colour.ink, 3);
  });

  // The coordinator: its head nods as it sends, its arm reaches to the belt.
  const nod = 2.5 * Math.sin(t * 2);
  view.line(bezier([82, 118], [90, 121], [98, 118], [104, 113]).map(at(-12)), colour.ink, 7);
  view.face(round(105, 112, 6).map(at(-13)), colour.surface, flat);
  view.line([[66, 62 + nod, -4], [66, 54 + nod, -4]], colour.ink, 3);
  dot(66, 54 + nod, -5, 10, colour.stop);
  view.slab(soft(40, 62 + nod, 52, 42, 11).map(at(-16)), 18, colour.stop, colour.stop);
  view.face(soft(48, 72 + nod, 36, 22, 6).map(at(-17)), colour.surface, flat);
  [58, 74].forEach((x) => dot(x, 83 + nod, -18, 8));
}

export default (art, hooks) => mount(art, hooks, draw, 0.5);
