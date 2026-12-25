// Stop 3 at the full level (plan 0009 D19): the open notebook of
// layouts/partials/scenes/remember.html in 3D. A note is filed into it while two
// chat bubbles rise and fade.
import mount from "../scene-3d.js";

// Points along one curve of the flat drawing.
const bezier = (a, b, c, d) => Array.from({ length: 9 }, (_, i) => {
  const s = i / 8;
  const r = 1 - s;
  return [0, 1].map((k) => r * r * r * a[k] + 3 * r * r * s * b[k] + 3 * r * s * s * c[k] + s * s * s * d[k]);
});
const mirror = (points) => points.map(([x, y]) => [320 - x, y]);
// The left page, from the spine out, down and back; the right page mirrors it.
const PAGE = [
  ...bezier([160, 98], [136, 84], [100, 82], [72, 90]),
  ...bezier([72, 156], [100, 150], [136, 152], [160, 166]),
];
const COVER = [
  ...bezier([62, 96], [96, 84], [136, 88], [160, 100]),
  ...bezier([160, 100], [184, 88], [224, 84], [258, 96]).slice(1),
  ...bezier([258, 166], [224, 156], [186, 160], [160, 174]),
  ...bezier([160, 174], [134, 160], [96, 156], [62, 166]).slice(1),
];
// The writing: a line's curve, its colour, width and opacity.
const WRITING = [
  [[[88, 108], [106, 104], [124, 105], [142, 111]], "ink", 3, 0.2],
  [[[88, 123], [106, 119], [124, 120], [142, 126]], "ink", 3, 0.2],
  [[[88, 138], [102, 135], [114, 136], [126, 139]], "ink", 3, 0.2],
  [[[180, 142], [196, 138], [214, 138], [232, 141]], "ink", 3, 0.2],
  [[[199, 109], [209, 106], [221, 106], [233, 109]], "ink", 3, 1],
  [[[199, 126], [209, 123], [221, 123], [233, 126]], "ink", 3, 1],
];
const TICKS = [[[178, 111], [183, 116], [192, 106]], [[178, 128], [183, 133], [192, 123]]];
// A chat bubble: outline, dots, and where it is in its rise when the scene starts.
const BUBBLES = [
  { outline: [[44, 30], [92, 30], [102, 40], [102, 56], [92, 66], [70, 66], [58, 77], [58, 66], [44, 66], [34, 56], [34, 40]], dots: [54, 68, 82], y: 48, radius: 3, from: 0.4, z: -14 },
  { outline: [[232, 24], [272, 24], [281, 33], [281, 46], [272, 55], [264, 55], [264, 65], [253, 55], [232, 55], [223, 46], [223, 33]], dots: [238, 252, 266], y: 40, radius: 2.5, from: 0.55, z: 16 },
];

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.36 * Math.sin(t * 0.6), 0.16 + 0.05 * Math.sin(t * 0.8));
  // The pages lift towards their outer edges, more and less.
  const open = 18 + 9 * Math.sin(t * 0.9);
  const on = (x, y, lift = 0) => [x, y, -open * Math.min(1, Math.abs(x - 160) / 90) - lift];
  const lay = (points, lift) => points.map(([x, y]) => on(x, y, lift));

  g.globalAlpha = 0.16;
  g.beginPath();
  g.ellipse(160, 173, 108, 7, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;

  view.face(lay(COVER, -7), colour.stop, { shade: false });

  // The note, painted before the pages so they hide it as it slides down into
  // the gutter: it rests above the book, is filed, and comes back.
  const part = (t / 4) % 1;
  const ease = (x) => x * x * (3 - 2 * x);
  const filed = ease(Math.max(0, Math.min(1, (part - 0.15) / 0.3, (0.9 - part) / 0.3)));
  const swing = 0.35 * Math.sin(t * 0.9) * (1 - filed);
  const note = (x, y, z = 0) => [160 + (x - 160) * Math.cos(swing), y + 58 * filed, (x - 160) * Math.sin(swing) - 24 * (1 - filed) + z];
  view.slab([[132, 26], [188, 26], [188, 78], [132, 78]].map(([x, y]) => note(x, y)), 6, colour.surface, colour.surface);
  view.face([[167, 26], [181, 26], [181, 50], [174, 44], [167, 50]].map(([x, y]) => note(x, y, -1)), colour.text, { shade: false });
  [[142, 44, 16], [142, 56, 20], [142, 66, 34]].forEach(([x, y, long]) => view.line([note(x, y, -1), note(x + long, y, -1)], colour.ink, 2.6));

  [PAGE, mirror(PAGE)].forEach((page) => view.face(lay(page), colour.surface, { shade: false }));
  view.line([on(160, 98, 1), on(160, 166, 1)], colour.ink, 2.6);
  WRITING.forEach(([curve, stroke, width, alpha]) => view.line(lay(bezier(...curve), 1), colour[stroke], width, { alpha }));
  TICKS.forEach((tick) => view.line(lay(tick, 1), colour.text, 4));

  BUBBLES.forEach(({ outline, dots, y, radius, from, z }) => {
    const part = (t / 4 + from) % 1;
    const up = 13 - 33 * part;
    const alpha = Math.min(1, part / 0.2, (1 - part) / 0.35);
    const flat = (points) => points.map(([x, py]) => [x, py + up, z]);
    view.face(flat(outline), colour.surface, { stroke: null, shade: false, alpha });
    view.line(flat([...outline, outline[0]]), colour.ink, 2.4, { dash: [7, 6], alpha });
    dots.forEach((x) => view.line(flat([[x, y], [x + 0.01, y]]), colour.ink, radius * 2, { alpha }));
  });
}

export default (art, hooks) => mount(art, hooks, draw, 0.3);
