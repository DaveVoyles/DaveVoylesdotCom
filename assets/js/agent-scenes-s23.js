// Animated 3D scenes for Stops 2 & 3 (Wave s23).
// Mirrors agent-scenes.js: finished state without JS, .is-live steps data-beat.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const all = (el, q) => [...el.querySelectorAll(q)];

function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}

function initScene(fig) {
  const name = fig.dataset.agentScene;
  const tilt = fig.querySelector('.as-tilt');
  const canvas = fig.querySelector('.as-canvas');
  if (!tilt || !canvas) return;
  const ctx = canvas.getContext('2d');
  const play = fig.querySelector('.as-play');
  const bar = fig.querySelector('.as-bar');
  const beats = all(bar, '.as-beat');
  const css = getComputedStyle(fig);
  const color = (t) => css.getPropertyValue('--ds-' + t).trim();
  const pt = (k) => {
    const el = fig.querySelector(`[data-pt="${k}"]`);
    return el ? at(el, tilt) : null;
  };
  const holds = [2400, 2600, 2600, 3400];
  let beat = 0, elapsed = 0, last = 0, raf = 0, seen = false, paused = false, clock = 0;

  const mark = () => {
    beats.forEach((b, i) => b.toggleAttribute('aria-current', i === beat));
    fig.dataset.beat = beat;
  };

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = tilt.clientWidth * d;
    canvas.height = tilt.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function dot(x, y, r, c, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.fill();
  }

  function ring(x, y, r, c, a) {
    ctx.globalAlpha = a;
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.stroke();
  }

  function beam(a, b, c, t, bend = 24, count = 10, reverse = false) {
    if (!a || !b) return;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - bend;
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.stroke();
    for (let i = 0; i < count; i++) {
      let u = (t / 1200 + i / count) % 1;
      if (reverse) u = 1 - u;
      const v = 1 - u;
      const px = v * v * a.x + 2 * v * u * mx + u * u * b.x;
      const py = v * v * a.y + 2 * v * u * my + u * u * b.y;
      dot(px, py, 2 + (i % 2), c, 0.85);
    }
  }

  function edge(a, b) {
    if (Math.abs(b.cx - a.cx) >= Math.abs(b.cy - a.cy)) {
      return b.cx >= a.cx
        ? [{ x: a.x + a.w, y: a.cy }, { x: b.x, y: b.cy }]
        : [{ x: a.x, y: a.cy }, { x: b.x + b.w, y: b.cy }];
    }
    return b.cy >= a.cy
      ? [{ x: a.cx, y: a.y + a.h }, { x: b.cx, y: b.y }]
      : [{ x: a.cx, y: a.y }, { x: b.cx, y: b.y + b.h }];
  }

  function link(a, b, c, t, bend = 20, count = 9) {
    if (!a || !b) return;
    const [p1, p2] = edge(a, b);
    beam(p1, p2, c, t, bend, count);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (still.matches) return;
    const c2 = color('stop-2'), c3 = color('stop-3'), c1 = color('stop-1');
    const cOk = color('verified'), cWarn = color('warn'), c7 = color('stop-7');
    const pulse = (clock % 1800) / 1800;

    if (name === 'one-file-every-tool') {
      const hub = pt('hub'), br = pt('bridge'), cl = pt('claude');
      const tools = ['t0', 't1', 't2'].map(pt);
      if (hub && beat === 0) {
        ring(hub.cx, hub.cy, 36 + pulse * 52, c2, (1 - pulse) * 0.45);
      }
      if (hub && (beat === 1 || beat === 3)) {
        tools.forEach((t, i) => link(hub, t, beat === 3 ? cOk : c2, clock + i * 180, (i - 1) * 18, 9));
      }
      if (hub && br && cl && (beat === 2 || beat === 3)) {
        link(hub, br, c3, clock, -14, 8);
        link(br, cl, beat === 3 ? cOk : c2, clock + 240, 10, 7);
      }
    } else if (name === 'near-beats-far') {
      const l0 = pt('l0'), l1 = pt('l1'), l2 = pt('l2'), v = pt('verdict');
      if (l0 && l2) {
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = c2;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(l0.x - 18, l0.cy);
        ctx.lineTo(l0.x - 18, l2.cy);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const win = beat <= 1 ? l1 : l2;
      if (win && v) {
        link(win, v, beat === 3 ? cOk : c2, clock, 16, 10);
        ring(win.x - 18, win.cy, 8 + pulse * 18, c2, (1 - pulse) * 0.55);
      }
    } else if (name === 'grows-from-failures') {
      const r0 = pt('r0'), r1 = pt('r1'), e = pt('earned'), s = pt('stale');
      if (beat === 0 && r0) {
        ring(r0.cx, r0.cy, 24 + pulse * 44, cWarn, (1 - pulse) * 0.5);
      } else if (beat === 1 && r0 && e) {
        link(r0, e, c2, clock, 18, 12);
      } else if (beat === 2 && r1 && e) {
        link(e, r1, cOk, clock, -18, 12);
      } else if (beat === 3 && s && e) {
        beam({ x: s.x, y: s.cy }, { x: s.x + s.w, y: s.cy }, cWarn, clock, 0, 8);
        ring(e.cx, e.cy, 12 + pulse * 26, cOk, (1 - pulse) * 0.45);
      }
    } else if (name === 'chat-or-notebook') {
      const hub = pt('router');
      const routes = [
        [pt('in0'), pt('out0'), c1],
        [pt('in1'), pt('out1'), c3],
        [pt('in2'), pt('out2'), c7],
      ];
      routes.forEach(([src, dst, col], i) => {
        if (!hub || !src || !dst) return;
        if (beat !== 3 && beat !== i) return;
        link(src, hub, col, clock + i * 160, (i - 1) * 16, 7);
        link(hub, dst, col, clock + i * 160 + 200, (1 - i) * 16, 7);
      });
    } else if (name === 'where-agent-looks') {
      const q0 = pt('q0'), q1 = pt('q1');
      const proj = ['p0', 'p1', 'p2', 'p3'].map(pt);
      const pers = ['u0', 'u1', 'u2'].map(pt);
      if (beat <= 1 && q0 && proj[0]) {
        link(q0, proj[0], c3, clock, 12, 8);
        if (beat === 1) {
          for (let i = 0; i < proj.length - 1; i++) link(proj[i], proj[i + 1], c3, clock + i * 140, 10, 6);
        }
      } else if (beat >= 2 && q1 && pers[0]) {
        link(q1, pers[0], c3, clock, -12, 8);
        if (beat === 3) {
          for (let i = 0; i < pers.length - 1; i++) link(pers[i], pers[i + 1], cOk, clock + i * 160, 10, 6);
        }
      }
    } else if (name === 'vault-sync-states') {
      const loc = pt('local'), gate = pt('gate'), org = pt('origin');
      if (loc && gate && org) {
        if (beat === 0) {
          link(org, gate, c1, clock, 16, 8);
          link(gate, loc, c1, clock + 200, 16, 8);
        } else if (beat === 1) {
          link(loc, gate, cOk, clock, -16, 8);
          link(gate, org, cOk, clock + 200, -16, 8);
        } else if (beat === 2) {
          link(org, gate, cWarn, clock, 12, 8);
          ring(gate.cx, gate.cy, 22 + pulse * 38, cWarn, (1 - pulse) * 0.65);
        } else {
          ring(gate.cx, gate.cy, 20 + pulse * 30, cWarn, (1 - pulse) * 0.45);
          ring(loc.cx, loc.cy, 30 + pulse * 42, cOk, (1 - pulse) * 0.4);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  function show(i) {
    beat = i;
    elapsed = 0;
    mark();
    draw();
  }

  function frame(now) {
    const dt = Math.min(now - last, 60);
    last = now;
    clock += dt;
    elapsed += dt;
    if (elapsed > holds[beat]) show((beat + 1) % holds.length);
    fig.style.setProperty('--ds-progress', Math.min(1, elapsed / holds[beat]));
    draw();
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    const run = seen && !paused && !still.matches && !document.hidden;
    fig.classList.toggle('is-paused', !run);
    play.textContent = paused ? 'Play' : 'Pause';
    cancelAnimationFrame(raf);
    if (run) { size(); last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function reset() {
    fig.classList.add('is-live');
    play.hidden = still.matches;
    beat = still.matches ? beats.length - 1 : 0;
    elapsed = 0;
    mark();
    size();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sync();
  }

  bar.hidden = false;
  fig.addEventListener('click', (e) => {
    const t = e.target.closest('[data-jump]');
    if (!t) return;
    show(+t.dataset.jump);
    fig.style.setProperty('--ds-progress', 1);
  });
  play.addEventListener('click', () => { paused = !paused; sync(); });

  tilt.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still.matches || paused) return;
    const r = tilt.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    tilt.style.setProperty('--ds-ry', ((x - 0.5) * 4).toFixed(2) + 'deg');
    tilt.style.setProperty('--ds-rx', ((0.5 - y) * 3).toFixed(2) + 'deg');
    tilt.style.setProperty('--ds-mx', (x * 100).toFixed(1) + '%');
    tilt.style.setProperty('--ds-my', (y * 100).toFixed(1) + '%');
    tilt.classList.add('is-tilted');
  });
  tilt.addEventListener('pointerleave', () => tilt.classList.remove('is-tilted'));

  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting && (e.intersectionRatio >= 0.25 || e.intersectionRect.height > innerHeight * 0.4);
    sync();
  }, { threshold: [0, 0.25, 0.5] }).observe(tilt);

  new ResizeObserver(() => { size(); draw(); }).observe(tilt);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', reset);
  reset();
}

all(document, '[data-agent-scene][data-stop-wave="s23"]').forEach(initScene);
