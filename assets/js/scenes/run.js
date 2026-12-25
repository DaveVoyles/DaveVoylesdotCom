// Stop 8 at the full level (plan 0009 D21): the night crossing of
// layouts/partials/scenes/run.html in 3D, on the lite level's timeline. The
// parcel goes from the store, in the agent's arm, into the lighthouse.
import mount from "../scene-3d.js";

const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const round = (cx, cy, r, n = 20) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const at = (z) => ([x, y]) => [x, y, z];
const CYCLE = 6; // seconds, as the lite level's
// Straight from key to key, as the crossing is at the lite level.
const run = (p, keys) => {
  const next = keys.findIndex(([at]) => at > p);
  if (next < 1) return keys.at(next)[1];
  const [from, a] = keys[next - 1];
  const [to, b] = keys[next];
  return a + ((b - a) * (p - from)) / (to - from);
};
// How far the boat is from the store's side, and the hand from the agent's
// shoulder (less than nothing is behind it).
const BOAT = [[0, 53], [0.14, 84], [0.34, 84], [0.56, 0], [0.78, 0], [1, 53]];
const HAND = [[0.16, 34], [0.26, 68], [0.28, 68], [0.34, 34], [0.52, 34], [0.62, -68], [0.64, -68], [0.74, 34]];
const STARS = [[92, 26, 8], [190, 37, 7], [230, 17, 7]];
const MOON = [[136, 14], [128, 16], [122, 23], [121, 31], [125, 39], [133, 43], [142, 43], [148, 38], [140, 36], [135, 30], [133, 22]];

function draw(view, t) {
  const { colour } = view;
  view.look(0.12 * Math.sin(t * 0.6), 0.12);
  const part = (t / CYCLE) % 1;
  const flat = { shade: false };
  const dot = (x, y, z, width, stroke = colour.ink) => view.line([[x, y, z], [x + 0.01, y, z]], stroke, width);

  view.face(MOON.map(at(30)), colour.surface, flat);
  STARS.forEach(([x, y, r], i) => {
    const s = r * (1 + 0.25 * Math.sin(t * 2 + i * 2));
    view.face([[x, y - s], [x + s / 4, y - s / 4], [x + s, y], [x + s / 4, y + s / 4], [x, y + s], [x - s / 4, y + s / 4], [x - s, y], [x - s / 4, y - s / 4]].map(at(24)), colour.stop, { shade: false, width: 2 });
  });

  // the lamp turns: its beam swings across and round to the far side
  const swing = 0.275 + 0.725 * Math.cos(part * Math.PI * 2);
  view.face([[264, 50], [264 - 138 * swing, 28], [264 - 138 * swing, 74]].map(at(6)), colour.stop, { shade: false, stroke: null, alpha: 0.3 });

  const x = run(part, BOAT);
  const h = run(part, HAND);
  const shoulder = 108 + x;

  // the boat and the agent in it
  view.line([[shoulder, 80, 0], [shoulder, 71, 0]], colour.ink, 3);
  dot(shoulder, 70, -1, 8, colour.stop);
  view.face(rect(shoulder - 14, 104, 28, 30).map(at(0)), colour.text, flat);
  view.slab(rect(shoulder - 16, 79, 32, 27).map(at(-8)), 14, colour.stop, colour.stop);
  view.face(rect(shoulder - 11, 85, 22, 15).map(at(-9)), colour.surface, flat);
  [-5, 5].forEach((dx) => dot(shoulder + dx, 92, -10, 5));
  view.slab([[80 + x, 132], [146 + x, 132], [136 + x, 152], [90 + x, 152]].map(at(-12)), 20, colour.text, colour.text);

  view.line([[shoulder, 115, -13], [shoulder + h, 115, -13]], colour.ink, 11);
  view.line([[shoulder, 115, -13.5], [shoulder + h, 115, -13.5]], colour.stop, 6);
  // the parcel is out of sight once it is in the tower, until the next one
  const held = part < 0.27 || part >= 0.63 ? 1 : 0;
  view.face(rect(shoulder + h - 13, 105, 26, 20).map(at(-14)), colour.surface, { shade: false, width: 2.7, alpha: held });
  view.line([[shoulder + h, 105, -15], [shoulder + h, 125, -15]], colour.text, 4, { alpha: held });
  view.line([[shoulder + h - 13, 115, -15], [shoulder + h + 13, 115, -15]], colour.text, 4, { alpha: held });
  // under the parcel while it carries, at the arm's end on the way back
  view.face(round(shoulder + h, held ? 123 : 115, 5, 12).map(at(-16)), colour.surface, { shade: false, width: 2.4 });

  // the jetty and the store, whose clock sets off each crossing
  [10, 62].forEach((px) => view.line([[px, 144, -16], [px, 164, -16]], colour.ink, 6));
  view.slab(rect(0, 136, 72, 8).map(at(-20)), 8, colour.text, colour.text);
  view.slab(rect(4, 86, 54, 50).map(at(-19)), 16, colour.surface, colour.surface);
  view.face(rect(46, 100, 12, 36).map(at(-20)), colour.ink, flat);
  view.face([[0, 90], [31, 44], [62, 90]].map(at(-21)), colour.text, flat);
  // the face beats as the boat leaves, on the hour
  const beat = run(part, [[0.76, 1], [0.8, 1.15], [0.84, 1], [0.88, 1.1], [0.92, 1]]);
  const dial = (x, y) => [31 + x * beat, 72 + y * beat, -23];
  view.face(round(31, 72, 12 * beat).map(at(-22)), colour.surface, flat);
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([x, y]) => view.line([dial(10 * x, 10 * y), dial(7.5 * x, 7.5 * y)], colour.text, 4));
  view.line([dial(0, 0), dial(0, -8.5)], colour.ink, 3);
  const hour = (part - 0.78) * Math.PI * 2;
  view.line([[31, 72, -23], [31 + 5 * Math.sin(hour), 72 - 5 * Math.cos(hour), -23]], colour.ink, 5);
  dot(31, 72, -24, 4);

  // the lighthouse on its rock
  view.slab([[228, 166], [234, 148], [250, 138], [278, 138], [289, 146], [294, 166]].map(at(-18)), 24, colour.text, colour.text);
  view.slab([[242, 140], [250, 62], [278, 62], [286, 140]].map(at(-19)), 16, colour.surface, colour.surface);
  view.face([[248.6, 76], [279.4, 76], [281.1, 92], [246.9, 92]].map(at(-20)), colour.stop, flat);
  view.face([[244, 120], [284, 120], [285.2, 132], [242.8, 132]].map(at(-20)), colour.stop, flat);
  view.face([[252, 102], [263, 102], [263, 134], [249, 134]].map(at(-21)), colour.ink, flat);
  view.face(rect(244, 58, 40, 6).map(at(-21)), colour.surface, flat);
  view.face(rect(252, 42, 24, 16).map(at(-20)), colour.stop, flat);
  view.face([[248, 42], [264, 28], [280, 42]].map(at(-20)), colour.text, flat);
  view.face(round(264, 50, 5, 12).map(at(-22)), colour.surface, { shade: false, width: 2.4 });

  // the water, over the boat's keel
  [[82, 162, 156], [106, 108, 167]].forEach(([from, long, y]) => {
    const wave = Array.from({ length: long / 3 + 1 }, (_, i) => [from + i * 3, y + 3 * Math.sin(i * Math.PI / 6 + t * 3), -24]);
    view.line(wave, colour.text, 3);
  });
}

// The first frame is half way over with a parcel, as the picture at rest.
export default (art, hooks) => mount(art, hooks, draw, 0);
