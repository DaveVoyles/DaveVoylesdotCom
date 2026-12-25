// The stops' signature scenes at the full level (plan 0009 D18): a little 3D
// drawn on a 2D canvas, in the units and viewBox of the picture at rest. No
// library and no graphics context to lose but the canvas itself.
//
// mount(art, draw, start) follows the contract in docs/scenes.md. `draw(view, t)`
// paints one frame; `start` is the time of the first one.

const FOCAL = 700; // how strong the perspective is
const CENTRE = [160, 96]; // the point the scene turns about
const LIGHT = [-0.4, -0.6, -0.7]; // from upper left, in front

// The value at `p` (0 to 1) along [at, value] keys, eased between them, as a
// lite level's CSS keyframes are.
export function track(p, keys) {
  const next = keys.findIndex(([at]) => at > p);
  if (next < 1) return keys.at(next)[1];
  const [from, a] = keys[next - 1];
  const [to, b] = keys[next];
  const s = (p - from) / (to - from);
  return a + (b - a) * s * s * (3 - 2 * s);
}

function makeView(g, colour) {
  let yaw = 0;
  let pitch = 0;
  // Turn about the upright axis, then tip (a positive pitch looks from above).
  // y runs down and z away.
  const turn = ([x, y, z]) => {
    const dx = x - CENTRE[0];
    const dy = y - CENTRE[1];
    const rx = dx * Math.cos(yaw) - z * Math.sin(yaw);
    const rz = dx * Math.sin(yaw) + z * Math.cos(yaw);
    return [rx, dy * Math.cos(pitch) - rz * Math.sin(pitch), dy * Math.sin(pitch) + rz * Math.cos(pitch)];
  };
  const flat = ([x, y, z]) => {
    const s = FOCAL / (FOCAL + z);
    return [CENTRE[0] + x * s, CENTRE[1] + y * s];
  };
  const path = (points, close) => {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
  };

  const view = {
    g,
    colour,
    look(nextYaw, nextPitch) {
      yaw = nextYaw;
      pitch = nextPitch;
    },
    at: (point) => flat(turn(point)),
    depth: (points) => points.reduce((sum, p) => sum + turn(p)[2], 0) / points.length,
    // A flat piece: filled, darkened by how far it faces from the light, outlined.
    face(points, fill, { stroke = colour.ink, width = 2.6, tint, shade = true, alpha = 1 } = {}) {
      const turned = points.map(turn);
      path(turned.map(flat), true);
      g.globalAlpha = alpha;
      g.fillStyle = fill;
      g.fill();
      if (tint) {
        g.globalAlpha = tint[1] * alpha;
        g.fillStyle = tint[0];
        g.fill();
      }
      if (shade) {
        const [a, b, c] = turned;
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const lit = Math.abs(n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]) / (Math.hypot(...n) * Math.hypot(...LIGHT) || 1);
        g.globalAlpha = 0.28 * (1 - lit) * alpha;
        g.fillStyle = colour.ink;
        g.fill();
      }
      g.globalAlpha = alpha;
      if (stroke) {
        g.strokeStyle = stroke;
        g.lineWidth = width;
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    line(points, stroke, width = 2.6, { dash = [], offset = 0, alpha = 1 } = {}) {
      path(points.map(view.at), false);
      g.globalAlpha = alpha;
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.setLineDash(dash);
      g.lineDashOffset = offset;
      g.stroke();
      g.setLineDash([]);
      g.globalAlpha = 1;
    },
    // A flat outline pushed back by `deep`: its sides, then its front.
    slab(front, deep, fill, side) {
      const back = front.map(([x, y, z]) => [x, y, z + deep]);
      front
        .map((p, i) => {
          const j = (i + 1) % front.length;
          return [p, front[j], back[j], back[i]];
        })
        .sort((a, b) => view.depth(b) - view.depth(a))
        .forEach((quad) => view.face(quad, side));
      view.face(front, fill, { shade: false });
    },
  };
  return view;
}

export default function mount(art, { lost }, draw, start) {
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d");
  if (!g) throw new Error("no canvas");

  const style = getComputedStyle(art);
  const token = (name) => {
    const value = style.getPropertyValue(name).trim();
    if (!value) throw new Error(`no ${name}`);
    return value;
  };
  const view = makeView(g, {
    ink: token("--ds-ink"),
    surface: token("--ds-surface"),
    stop: token("--ds-stop"),
    text: token("--ds-stop-text"),
    tint: token("--ds-stop-tint"),
  });

  const box = art.querySelector("svg").viewBox.baseVal;
  let clock = start;
  let last = null;
  let frame = 0;
  const paint = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(art.clientWidth * scale);
    const height = Math.round(art.clientHeight * scale);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    // Opaque, so it covers the picture at rest underneath.
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = view.colour.tint;
    g.fillRect(0, 0, width, height);
    // Fitted and centred as the svg fits its viewBox.
    const fit = Math.min(width / box.width, height / box.height);
    g.setTransform(fit, 0, 0, fit, (width - box.width * fit) / 2 - box.x * fit, (height - box.height * fit) / 2 - box.y * fit);
    g.lineCap = "round";
    g.lineJoin = "round";
    draw(view, clock);
  };
  const tick = (now) => {
    if (last !== null) clock += Math.min(0.05, (now - last) / 1000);
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
  };

  paint();
  art.append(canvas);
  const resized = new ResizeObserver(paint);
  resized.observe(art);
  canvas.addEventListener("contextlost", lost);

  return {
    play() {
      if (!frame) frame = requestAnimationFrame(tick);
    },
    pause,
    destroy() {
      pause();
      resized.disconnect();
      canvas.remove();
    },
  };
}
