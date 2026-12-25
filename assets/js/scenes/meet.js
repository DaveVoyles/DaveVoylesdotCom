// Stop 1 at the full level (plan 0009 D18): the signpost of
// layouts/partials/scenes/meet.html, turning in 3D with a path leading to it.
import mount from "../scene-3d.js";

// Each board: its outline, how far it points off square, its fill and its words.
const BOARDS = [
  { outline: [[118, 36], [212, 36], [232, 53], [212, 70], [118, 70]], angle: -0.22, fill: "stop", words: [[136, 49, 196], [136, 59, 172]], ink: "ink" },
  { outline: [[204, 78], [110, 78], [90, 94], [110, 110], [204, 110]], angle: 0.26, fill: "surface", words: [[122, 90, 186], [122, 100, 162]], ink: "ink" },
  { outline: [[136, 118], [198, 118], [214, 131], [198, 144], [136, 144]], angle: -0.3, fill: "text", words: [[150, 131, 190]], ink: "surface" },
];
// Small diamonds in the air: place, size, fill.
const SPARKS = [[58, 49, 40, 9, "stop"], [262, 117, -30, 9, "surface"], [272, 37, 60, 7, "stop"], [44, 107, -20, 7, "surface"]];

const GROUND = 158;
const ring = (rx, rz) => Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  return [160 + rx * Math.cos(a), GROUND, rz * Math.sin(a)];
});

function draw(view, t) {
  const { colour } = view;
  view.look(0.42 * Math.sin(t * 0.7), 0.22); // from a little above

  const spark = ([x, y, z, size, fill], i) => {
    const turn = t * 1.4 + i * 1.7;
    const up = y + 6 * Math.sin(t + i * 2);
    const wide = size * 0.75 * Math.cos(turn);
    const deep = size * 0.75 * Math.sin(turn);
    view.face([[x, up - size, z], [x + wide, up, z + deep], [x, up + size, z], [x - wide, up, z - deep]], colour[fill], { width: 2.2 });
  };
  SPARKS.filter((s) => s[2] > 0).forEach(spark);

  view.face(ring(84, 44), colour.surface, { shade: false });
  // The way in: dashes walking up to the foot of the post.
  view.line([[66, GROUND, -52], [96, GROUND, -20], [128, GROUND, -30], [154, GROUND, -6]], colour.text, 4, { dash: [1, 9], offset: -t * 14 });

  const post = (x, z) => [[x, 26, z], [x + 14, 26, z]];
  const [a, b] = post(153, -7);
  const [c, d] = post(153, 7);
  [
    [a, b, [167, GROUND, -7], [153, GROUND, -7]],
    [c, d, [167, GROUND, 7], [153, GROUND, 7]],
    [a, c, [153, GROUND, 7], [153, GROUND, -7]],
    [b, d, [167, GROUND, 7], [167, GROUND, -7]],
    [a, b, d, c],
  ]
    .sort((p, q) => view.depth(q) - view.depth(p))
    .forEach((quad) => view.face(quad, colour.surface));

  BOARDS.forEach(({ outline, angle, fill, words, ink }, i) => {
    // The boards swing about the post, in front of it at every angle they reach.
    const a = angle + 0.16 * Math.sin(t * 1.3 + i * 2.1);
    const place = (x, y, z) => [160 + (x - 160) * Math.cos(a) - z * Math.sin(a), y, (x - 160) * Math.sin(a) * 0.4 + z * Math.cos(a)];
    view.slab(outline.map(([x, y]) => place(x, y, -16)), 8, colour[fill], colour[fill]);
    words.forEach(([x0, y, x1]) => view.line([place(x0, y, -16.5), place(x1, y, -16.5)], colour[ink], 2.6));
  });

  SPARKS.filter((s) => s[2] <= 0).forEach(spark);
}

export default (art, hooks) => mount(art, hooks, draw, 0.6);
