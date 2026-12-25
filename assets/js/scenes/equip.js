// Stop 4 at the full level (plan 0009 D19): the open toolbox of
// layouts/partials/scenes/equip.html in 3D. A skill card, a wrench and a key
// rise out of it in turn.
import mount from "../scene-3d.js";

const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Points round a circle.
const round = (cx, cy, r) => Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const STAR = [[115, 54], [118.5, 62], [127, 63], [120.5, 69], [122.5, 77.5], [115, 73], [107.5, 77.5], [109.5, 69], [103, 63], [111.5, 62]];
const WRENCH = [[151, 32], [151, 49], [169, 49], [169, 32], [177, 39], [180, 51], [176, 62], [167, 69], [167, 126], [153, 126], [153, 69], [144, 62], [140, 51], [143, 39]];
const KEY = [[201, 66], [211, 66], [211, 90], [222, 90], [222, 99], [211, 99], [211, 106], [219, 106], [219, 115], [211, 115], [211, 128], [201, 128]];
// How deep the box is, front to back.
const DEEP = 22;

function draw(view, t) {
  const { colour, g } = view;
  view.look(0.38 * Math.sin(t * 0.6), 0.2);

  g.globalAlpha = 0.16;
  g.beginPath();
  g.ellipse(160, 169, 100, 7, 0, 0, Math.PI * 2);
  g.fillStyle = colour.text;
  g.fill();
  g.globalAlpha = 1;

  // The lid, standing open at the back, and the dark inside.
  view.face([[82, 108, DEEP], [94, 76, DEEP + 12], [226, 76, DEEP + 12], [238, 108, DEEP]], colour.text);
  view.face([[82, 108, -DEEP], [238, 108, -DEEP], [238, 108, DEEP], [82, 108, DEEP]], colour.ink, { shade: false });

  // Each of the three: its rise, a turn about its own upright, and its pieces.
  const tool = (i, centre, lean, pieces) => {
    const up = 9 * (1 - Math.cos(t * 1.8 + i * 2.1)) - 3;
    const turn = 0.5 * Math.sin(t * 1.1 + i * 1.7);
    const c = Math.cos(lean);
    const s = Math.sin(lean);
    const place = (z) => ([x, y]) => {
      const dx = x - centre;
      const dy = y - 86;
      const rx = dx * c - dy * s;
      return [centre + rx * Math.cos(turn), 86 + dx * s + dy * c - up, rx * Math.sin(turn) + z];
    };
    pieces(place);
  };
  tool(0, 115, -0.14, (place) => {
    view.slab(box(94, 46, 42, 80).map(place(-3)), 6, colour.surface, colour.surface);
    view.face(STAR.map(place(-4)), colour.stop, { shade: false, width: 2.2 });
    [[104, 90, 22], [104, 99, 15]].forEach(([x, y, long]) => view.line([[x, y], [x + long, y]].map(place(-4)), colour.ink, 2.6));
  });
  tool(1, 160, 0, (place) => view.slab(WRENCH.map(place(-4)), 8, colour.surface, colour.surface));
  tool(2, 206, 0.17, (place) => {
    view.slab(KEY.map(place(-4)), 8, colour.stop, colour.stop);
    view.slab(round(206, 52, 18).map(place(-4)), 8, colour.stop, colour.stop);
    view.face(round(206, 52, 6).map(place(-5)), colour.surface, { shade: false });
  });

  // The front of the box, over the feet of the three.
  [80, 240]
    .map((x) => [[x, 108, -DEEP], [x, 108, DEEP], [x, 168, DEEP], [x, 168, -DEEP]])
    .sort((a, b) => view.depth(b) - view.depth(a))
    .forEach((side) => view.face(side, colour.stop));
  const front = (points, z = -DEEP) => points.map(([x, y]) => [x, y, z]);
  view.face(front(box(80, 108, 160, 60)), colour.stop, { shade: false });
  view.face(front(box(80, 108, 160, 20)), colour.text, { shade: false });
  [106, 192].forEach((x) => view.face(front(box(x, 118, 22, 22), -DEEP - 1), colour.surface, { shade: false }));
  view.line(front([[140, 148], [180, 148]], -DEEP - 1), colour.ink, 7);
}

export default (art, hooks) => mount(art, hooks, draw, 0.4);
