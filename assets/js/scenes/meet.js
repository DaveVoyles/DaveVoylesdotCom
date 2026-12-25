// Stop 1 at the full level (plan 0009 D18): the signpost of
// layouts/partials/scenes/meet.html, turning in 3D with a path leading to it.
import mount from "../scene-3d.js";

const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// A dot is a line of almost no length with round ends.
const dot = (x, y, width) => ({ line: [[x, y], [x + 0.01, y]], stroke: "ink", width });
// Each board: its outline, how far it points off square, its fill and its marks
// (filled pieces and lines): an agent's face, a ticked first job, a safe shield.
const BOARDS = [
  {
    outline: [[118, 36], [212, 36], [232, 53], [212, 70], [118, 70]], angle: -0.22, fill: "stop",
    marks: [
      { line: [[172, 44], [172, 41]], stroke: "ink", width: 3 },
      dot(172, 41, 5),
      { face: [[161, 44], [183, 44], [188, 49], [188, 61], [183, 66], [161, 66], [156, 61], [156, 49]], fill: "surface" },
      dot(165, 52, 6),
      dot(179, 52, 6),
      { line: [[166, 60], [178, 60]], stroke: "ink", width: 3 },
    ],
  },
  {
    outline: [[204, 78], [110, 78], [90, 94], [110, 110], [204, 110]], angle: 0.26, fill: "surface",
    marks: [
      { face: box(137, 83, 22, 22), fill: "surface" },
      { line: [[142, 93], [149, 100], [164, 83]], stroke: "text", width: 4 },
    ],
  },
  {
    outline: [[136, 118], [198, 118], [214, 131], [198, 144], [136, 144]], angle: -0.3, fill: "text",
    marks: [
      { face: [[172, 121], [182, 124], [182, 131], [179, 138], [172, 142], [165, 138], [162, 131], [162, 124]], fill: "surface" },
      { line: [[168, 131], [171, 134], [177, 128]], stroke: "text", width: 4 },
    ],
  },
];
// Small diamonds in the air: place, size, fill.
const SPARKS = [[38, 49, 40, 9, "stop"], [282, 117, -30, 9, "surface"], [292, 37, 60, 7, "stop"], [24, 107, -20, 7, "surface"]];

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

  BOARDS.forEach(({ outline, angle, fill, marks }, i) => {
    // The boards swing about the post, in front of it at every angle they reach.
    const a = angle + 0.16 * Math.sin(t * 1.3 + i * 2.1);
    const place = (x, y, z) => [160 + (x - 160) * Math.cos(a) - z * Math.sin(a), y, (x - 160) * Math.sin(a) * 0.4 + z * Math.cos(a)];
    view.slab(outline.map(([x, y]) => place(x, y, -16)), 8, colour[fill], colour[fill]);
    const onBoard = (points) => points.map(([x, y]) => place(x, y, -16.5));
    marks.forEach((mark) => {
      if (mark.face) view.face(onBoard(mark.face), colour[mark.fill], { shade: false });
      else view.line(onBoard(mark.line), colour[mark.stroke], mark.width);
    });
  });

  SPARKS.filter((s) => s[2] <= 0).forEach(spark);
}

export default (art, hooks) => mount(art, hooks, draw, 0.6);
