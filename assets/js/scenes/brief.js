// Stop 2 at the full level (plan 0009 D18): the folded map of
// layouts/partials/scenes/brief.html in 3D. It folds and opens, and a dot walks
// the dotted route to the pin.
import mount from "../scene-3d.js";

// The route of the picture at rest, as points along its two curves.
const bezier = (a, b, c, d) => Array.from({ length: 17 }, (_, i) => {
  const s = i / 16;
  const r = 1 - s;
  return [0, 1].map((k) => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]);
});
const ROUTE = [
  ...bezier([94, 126], [118, 98], [134, 130], [156, 108]),
  ...bezier([156, 108], [178, 86], [174, 66], [216, 72]).slice(1),
];
const ROADS = [[[62, 92], [128, 74], [192, 108], [258, 82]], [[96, 34], [96, 144]], [[224, 34], [224, 146]]];
// The picture at rest's zigzag: its creases, and where its edges sit top and bottom.
const CREASE = [62, 128, 192, 258];
const TOP = [44, 24, 44, 24];

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.34 * Math.sin(t * 0.55), -0.42 + 0.08 * Math.sin(t * 0.8));
  const fold = 0.62 + 0.38 * Math.sin(t * 0.9); // 0 flat, 1 folded up
  const half = 98 * Math.cos(fold * 0.72);
  const xs = CREASE.map((x) => 160 + ((x - 160) / 98) * half);
  const zs = [1, -1, 1, -1].map((side) => side * 34 * Math.sin(fold * 0.72));

  // A point of the flat drawing, laid on the folded sheet and lifted off it by `lift`.
  const on = (x, y, lift = 0) => {
    let i = 0;
    while (i < 2 && x > CREASE[i + 1]) i++;
    const f = (x - CREASE[i]) / (CREASE[i + 1] - CREASE[i]);
    return [xs[i] + f * (xs[i + 1] - xs[i]), y + 4, zs[i] + f * (zs[i + 1] - zs[i]) - lift];
  };
  // A line on the sheet, cut into short pieces so it bends at the creases.
  const lay = (points) => points.slice(1).flatMap((to, i) => {
    const from = points[i];
    return Array.from({ length: 9 }, (_, n) => on(from[0] + ((to[0] - from[0]) * n) / 8, from[1] + ((to[1] - from[1]) * n) / 8, 1));
  });

  // The ribbon band behind and the shadow under the map, both flat on the screen.
  g.globalAlpha = 0.16;
  g.beginPath();
  [[-28, 155], [348, 61], [348, 117], [-28, 211]].forEach(([x, y]) => g.lineTo(x, y));
  g.fillStyle = colour.stop;
  g.fill();
  g.beginPath();
  g.ellipse(160, 161, 92, 6, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;
  g.beginPath();
  g.moveTo(-28, 155);
  g.lineTo(348, 61);
  g.strokeStyle = colour.surface;
  g.lineWidth = 1.5;
  g.stroke();

  [0, 1, 2]
    .map((i) => [i, [on(CREASE[i], TOP[i]), on(CREASE[i + 1], TOP[i + 1]), on(CREASE[i + 1], TOP[i + 1] + 112), on(CREASE[i], TOP[i] + 112)]])
    .sort((a, b) => view.depth(b[1]) - view.depth(a[1]))
    .forEach(([i, quad]) => view.face(quad, colour.surface, { tint: i === 1 ? [colour.stop, 0.3] : null }));

  ROADS.forEach((road) => view.line(lay(road), colour.ink, 3, { alpha: 0.16 }));
  view.line(ROUTE.map(([x, y]) => on(x, y, 1)), colour.text, 6, { dash: [10, 9], offset: -t * 10 });

  const [sx, sy] = view.at(on(...ROUTE[0], 2));
  const dot = (x, y, radius, fill) => {
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = colour.ink;
    g.lineWidth = 2.6;
    g.stroke();
  };
  dot(sx, sy, 8, colour.ink);

  const end = ROUTE[ROUTE.length - 1];
  const pulse = (t / 1.6) % 1;
  g.globalAlpha = 1 - pulse;
  g.beginPath();
  g.ellipse(...view.at(on(...end, 2)), 8 + 24 * pulse, 3.5 + 10 * pulse, 0, 0, Math.PI * 2);
  g.strokeStyle = colour.text;
  g.lineWidth = 3;
  g.stroke();
  g.globalAlpha = 1;

  // The walker: the whole route in five seconds, then again. It fades in and out
  // as lite's does, so it never sits on the start dot or jumps back.
  const part = (t / 5) % 1;
  const at = part * (ROUTE.length - 1);
  const i = Math.floor(at);
  const [x0, y0] = ROUTE[i];
  const [x1, y1] = ROUTE[i + 1];
  const [wx, wy] = view.at(on(x0 + (x1 - x0) * (at - i), y0 + (y1 - y0) * (at - i), 9));
  g.globalAlpha = Math.min(1, part / 0.08, (1 - part) / 0.08);
  dot(wx, wy, 9, colour.stop);
  g.globalAlpha = 1;

  const [px, tip] = view.at(on(...end, 2));
  const py = tip - 5 * (1 - Math.cos(t * 3.9));
  g.beginPath();
  g.moveTo(px, py);
  g.bezierCurveTo(px - 11, py - 15, px - 21, py - 22, px - 21, py - 35);
  g.arc(px, py - 35, 21, Math.PI, 0);
  g.bezierCurveTo(px + 21, py - 22, px + 11, py - 15, px, py);
  g.fillStyle = colour.text;
  g.fill();
  g.strokeStyle = colour.ink;
  g.lineWidth = 2.6;
  g.stroke();
  dot(px, py - 36, 8, colour.surface);
}

// The first frame has the walker half way, as the picture at rest does.
export default (art, hooks) => mount(art, hooks, draw, 2.5);
