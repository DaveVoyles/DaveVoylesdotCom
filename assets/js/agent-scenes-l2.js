// Wave l2: window-not-key, stale-snapshot, restart-storm, deleted-rule-diff.
// Every frame is a pure function of (beat, p), so a jump, a pause and reduced
// motion all land on the same picture. p runs 0 to 1 inside a beat.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 640px)');
const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2);
const out = (u) => 1 - (1 - u) ** 3;
const mix = (a, b, u) => a + (b - a) * u;

function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  const w = el.offsetWidth, h = el.offsetHeight;
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

const SCENES = {
  'window-not-key': {
    holds: [2200, 2600, 2700, 2800],
    render({ beat, p, t, g, ctx, col, put, chips, rows, root, fig }) {
      const flights = [
        ['n0', 1, 0.04], ['n1', 1, 0.28], ['n2', 1, 0.52],
        ['v0', 2, 0.04], ['v1', 2, 0.44],
      ];
      const dur = [0.4, 0.4, 0.4, 0.5, 0.5];
      const glass = g('glass'), bot = g('bot');
      const eye = { x: bot.x + bot.w * 0.56, y: bot.y + bot.h * 0.42 };
      let look = null;
      flights.forEach(([src, b, start], i) => {
        const u = beat > b ? 1 : beat < b ? 0 : seg(p, start, start + dur[i]);
        const a = g(src), z = g('r' + i), e = ease(u);
        const flying = u > 0 && u < 1;
        const pos = (q) => ({ x: mix(a.cx, z.x + z.w * 0.4, q), y: mix(a.cy, z.cy, q) - Math.sin(q * Math.PI) * 26 });
        const now = pos(e);
        rows[i].classList.toggle('is-out', u < 1);
        chips[i].style.opacity = flying ? Math.min(1, u * 9, (1 - u) * 9) : 0;
        chips[i].style.transform = `translate(${now.x - root.x}px, ${now.y - root.y}px) translate(-50%, -50%) scale(${1 + 0.14 * Math.sin(e * Math.PI)})`;
        // Where the path leaves the window: the value is covered there.
        let cross = 0;
        while (cross < 1) {
          const q = pos(cross);
          if (q.x < glass.x + 34 || q.y > glass.y + glass.h - 18) break;
          cross += 0.01;
        }
        chips[i].classList.toggle('is-hidden-value', e >= cross);
        if (flying) {
          if (!look) look = u < 0.35 ? { x: a.cx, y: a.cy } : now;
          const hit = seg(e, cross, cross + 0.16);
          if (e >= cross && hit < 1) {
            const c = pos(cross);
            ctx.strokeStyle = col(b === 2 ? 'stop-6' : 'stop-1');
            ctx.lineWidth = 3;
            for (const k of [0, 14]) {
              ctx.globalAlpha = (1 - hit) * 0.7;
              ctx.beginPath();
              ctx.ellipse(c.x, c.y, 20 + hit * 60 + k, 12 + hit * 34 + k * 0.6, 0, 0, 7);
              ctx.stroke();
            }
          }
        }
      });
      if (beat === 0) {
        const s = ease(seg(p, 0.12, 0.95));
        look = { x: mix(glass.x + glass.w * 0.12, glass.x + glass.w * 0.86, s), y: glass.y + glass.h * (0.34 + 0.3 * s) };
      }
      if (look && beat < 3) {
        const dx = look.x - eye.x, dy = look.y - eye.y, len = Math.hypot(dx, dy) || 1;
        const spread = Math.min(58, glass.w * 0.13);
        const nx = (-dy / len) * spread, ny = (dx / len) * spread;
        const lin = ctx.createLinearGradient(eye.x, eye.y, look.x, look.y);
        lin.addColorStop(0, col('stop-1') + 'aa');
        lin.addColorStop(1, col('stop-1') + '14');
        ctx.globalAlpha = 0.5 * (beat ? 0.7 : seg(p, 0, 0.12));
        ctx.fillStyle = lin;
        ctx.beginPath();
        ctx.moveTo(eye.x, eye.y - 5);
        ctx.lineTo(look.x + nx, look.y + ny);
        ctx.lineTo(look.x - nx, look.y - ny);
        ctx.lineTo(eye.x, eye.y + 5);
        ctx.fill();
        put('ex', (dx / len) * 6 + 'px');
        put('ey', (dy / len) * 5 + 'px');
      } else {
        put('ex', '0px');
        put('ey', '3px');
      }
      put('lit', beat ? 1 : 0.25 + 0.75 * seg(p, 0.05, 0.5));
      fig.classList.toggle('is-blink', t % 3400 > 3270);
    },
  },

  'stale-snapshot': {
    holds: [2600, 2300, 2700, 2800],
    render({ beat, p, t, g, put, say, fig, root }) {
      // Minutes on the clock since the last picture was taken.
      let age, x, y = 0, tilt = 0;
      const cam = g('cam'), mouth = g('mouth'), ph = g('photo');
      const from = cam.cx - ph.cx, wait = mix(cam.cx, mouth.x, 0.5) - ph.cx, gate = mouth.x - ph.w * 0.62 - ph.cx + 6;
      if (beat === 0) {
        const s = ease(seg(p, 0, 0.55));
        age = p < 0.6 ? 15 * s : 0;
        x = from;
        y = -(1 - out(seg(p, 0.62, 0.95))) * ph.h * 0.9;
        put('flash', p > 0.55 && p < 0.72 ? 1 - seg(p, 0.55, 0.72) : 0);
      } else if (beat === 1) {
        age = 5 * p;
        x = mix(from, mouth.cx - ph.cx, ease(seg(p, 0.05, 0.75)));
      } else if (beat === 2) {
        age = mix(5, 63, ease(seg(p, 0.05, 0.9)));
        x = wait;
      } else {
        age = 63;
        const go = seg(p, 0.05, 0.36), back = seg(p, 0.36, 0.6);
        x = mix(mix(wait, gate + 10, go * go), gate - 14, out(back));
        tilt = -7 * out(back);
      }
      if (beat) put('flash', 0);
      const minutes = Math.floor(age);
      say('age', age > 60 ? 'Past 60' : minutes);
      put('hand', age * 6 + 'deg');
      put('age', Math.min(60, age));
      put('wear', beat < 2 ? 0 : seg(age, 20, 60));
      put('photo-x', x + 'px');
      put('photo-y', y + 'px');
      put('photo-r', tilt + 'deg');
      put('photo-o', beat === 0 && p < 0.6 ? 0 : beat === 1 ? 1 - seg(p, 0.8, 0.9) : 1);
      put('photo-s', beat === 1 ? 1 - 0.3 * seg(p, 0.62, 0.9) : 1);
      put('belt', beat === 1 || (beat === 3 && p < 0.36) ? (t / 18) % 24 + 'px' : '0px');
      put('open', beat === 1 ? out(seg(p, 0.25, 0.45)) * (1 - seg(p, 0.9, 1)) : 0);
      fig.classList.toggle('is-old', age > 60);
      fig.dataset.verdict = beat === 1 && p > 0.8 ? 'ok' : beat === 3 && p > 0.36 ? 'no' : 'idle';
    },
  },

  'restart-storm': {
    holds: [2000, 2800, 2600, 2600],
    render({ beat, p, t, g, ctx, col, put, say, fig, moving }) {
      const N = 28, dog = g('dog'), srv = g('server'), wall = g('shield');
      const cell = Math.min(33, srv.w / 8.6);
      const landed = beat === 0 ? 0 : beat === 1 ? Math.min(N, Math.floor(seg(p, 0.1, 0.94) * N + 0.001)) : N;
      const cleared = beat === 2 ? 9 * seg(p, 0.45, 1) : beat === 3 ? 9 + 19 * seg(p, 0, 0.6) : 0;
      const heavy = (landed - cleared) / N;
      const sag = heavy * 0.09;
      const jolt = moving && beat < 2 ? Math.sin(t / 23) * (0.5 + heavy * 1.6) : 0;
      put('sag', 1 - sag);
      put('jolt', jolt + 'px');
      put('heat', beat === 0 ? 0.55 : beat === 1 ? 0.55 + 0.45 * p : beat === 2 ? 1 - 0.5 * p : 0.5 * (1 - seg(p, 0, 0.7)));
      const load = beat === 0 ? mix(22, 25, ease(p)) + Math.sin(t / 190) * 0.8
        : beat === 1 ? mix(25, 29, p) + Math.sin(t / 130)
          : beat === 2 ? mix(29, 22, ease(p)) : mix(22, 6, ease(seg(p, 0, 0.75)));
      put('load', (load / 36) * 180 + 'deg');
      say('time', beat === 0 ? '1:04' : beat === 1 ? '1:' + String(Math.round(4 + (19 * landed) / N)).padStart(2, '0') : '1:04 to 1:23');
      say('when', beat < 2 ? 'AM ET' : 'AM ET, before the fix');
      say('count', beat === 0 ? 0 : landed);
      const guard = beat < 2 ? 0 : beat === 2 ? out(seg(p, 0, 0.18)) : 1;
      put('guard', guard);
      put('press', beat < 3 && beat > 0 && moving ? Math.max(0, Math.sin(t / (beat === 1 ? 26 : 90))) : 0);

      const crate = (x, y, s, a, hot) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s, s);
        const h = cell / 2 - 1;
        ctx.globalAlpha = a;
        ctx.fillStyle = col(hot);
        ctx.beginPath();
        ctx.roundRect(-h, -h, 2 * h, 2 * h, 5);
        ctx.fill();
        ctx.globalAlpha = a * 0.35;
        ctx.fillStyle = col('surface');
        ctx.beginPath();
        ctx.roundRect(-h, -h, 2 * h, h * 0.55, 5);
        ctx.fill();
        ctx.globalAlpha = a;
        ctx.strokeStyle = col('ink');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0.5, h * 0.46, -0.4, 4.6);
        ctx.stroke();
        ctx.fillStyle = col('ink');
        ctx.beginPath();
        ctx.moveTo(-1, -h * 0.86);
        ctx.lineTo(h * 0.42, -h * 0.44);
        ctx.lineTo(-1, -h * 0.04);
        ctx.fill();
        ctx.restore();
      };
      // 28 crates settle as a heap: 8, 7, 6, 4, 2, 1.
      const spots = [];
      [8, 7, 6, 4, 2, 1].forEach((n, row) => {
        for (let i = 0; i < n; i++) {
          const k = (i * 5 + row * 3) % n;
          const j = n % 5 ? k : i;
          spots.push({ x: srv.cx + (j - (n - 1) / 2) * cell, y: row, r: Math.sin(row * 9 + j * 5) * 1.4 });
        }
      });
      const roof = srv.y + srv.h * sag;
      const place = (i) => ({ x: spots[i].x + spots[i].r + jolt, y: roof - cell * (spots[i].y + 0.5) });
      const hand = { x: dog.x + dog.w * 0.8, y: dog.y + dog.h * 0.62 };
      for (let i = 0; i < N; i++) {
        const z = place(i);
        const order = N - 1 - i;
        if (i < landed) {
          const gone = clamp(cleared - order);
          if (gone < 1) crate(z.x, z.y - gone * 16, 1 - gone * 0.6, 1 - gone, i % 3 ? 'stop-8' : 'stop-7');
        } else if (beat === 1) {
          const lands = 0.1 + ((i + 1) / N) * 0.84;
          const u = seg(p, lands - 0.17, lands);
          if (u > 0) {
            const lift = Math.max(40, hand.y - z.y + 34);
            const x = mix(hand.x, z.x, u);
            crate(x, mix(hand.y, z.y, u) - Math.sin(u * Math.PI) * lift * 0.55, 0.7 + 0.3 * u, 1, 'stop-8');
          }
        }
      }
      // Load check up: new restarts bounce off the glass and drop away.
      if (beat === 2) {
        for (let i = 0; i < 4; i++) {
          const u = seg(p, 0.12 + i * 0.17, 0.46 + i * 0.17);
          if (u <= 0 || u >= 1) continue;
          const wx = wall.x - cell * 0.6, wy = wall.y + wall.h * (0.12 + (i % 2) * 0.08);
          if (u < 0.45) {
            const q = u / 0.45;
            crate(mix(hand.x, wx, q), mix(hand.y, wy, out(q)), 0.7 + 0.3 * q, 1, 'stop-8');
          } else {
            const q = (u - 0.45) / 0.55;
            crate(wx - Math.sin(q * Math.PI) * 9, wy + q * q * 78, 1 - q * 0.5, (1 - q) ** 0.6, 'infra');
            ctx.globalAlpha = (1 - q) * 0.8;
            ctx.strokeStyle = col('stop-1');
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(wall.cx, wy, 8 + q * 34, 0, 7);
            ctx.stroke();
          }
        }
      }
      // Heat shimmer from the vents while the machine is swamped.
      const warm = beat < 2 ? 1 : beat === 2 ? 1 - p : 0;
      if (moving && warm) {
        for (let i = 0; i < 12; i++) {
          const u = (t / 1700 + i / 12) % 1, side = i % 2 ? 1 : -1;
          ctx.globalAlpha = 0.4 * warm * Math.sin(u * Math.PI);
          ctx.fillStyle = col('stop-7');
          ctx.beginPath();
          ctx.arc(srv.cx + side * (srv.w / 2 + 5 + 9 * u + Math.sin(t / 300 + i) * 3), srv.y + srv.h * (0.9 - u * 1.1), 2.5 + u * 4, 0, 7);
          ctx.fill();
        }
      }
      fig.classList.toggle('is-swamped', beat < 2);
    },
  },

  'deleted-rule-diff': {
    holds: [2700, 2000, 2700, 2800],
    render({ beat, p, t, g, ctx, col, put, moving, paras, fig }) {
      const wrote = beat ? 1 : seg(p, 0.04, 0.94);
      const n = paras.length;
      let nib = null;
      paras.forEach((bar, i) => {
        const u = clamp(wrote * n - i);
        bar.style.transform = `scaleX(${u})`;
        if (u > 0 && u < 1) nib = [bar, u];
      });
      if (nib) {
        const r = at(nib[0], nib[0].closest('.l2-page'));
        put('pen-x', r.x + r.w * nib[1] + 'px');
        put('pen-y', r.y + 'px');
        put('ex', mix(-6, 6, nib[1]) + 'px');
      } else put('ex', beat > 1 ? '-6px' : '0px');
      put('pen', nib ? 1 : 0);
      const s = beat < 2 ? 0 : beat === 2 ? seg(p, 0.12, 0.88) : 1;
      const top = g('a0').y - 14, bottom = g('a2').y + g('a2').h + 12, line = mix(top, bottom, s);
      put('scan-y', line + 'px');
      put('scan', beat === 2 && p > 0.06 && p < 0.94 ? 1 : 0);
      [0, 1].forEach((i) => {
        const r = g('r' + i);
        const open = beat < 2 ? 0 : beat === 3 ? 1 : out(clamp((line - r.y) / 40));
        put('g' + i, open);
      });
      fig.classList.toggle('is-r0', beat > 1 && line > g('r0').cy);
      fig.classList.toggle('is-r1', beat > 1 && line > g('r1').cy);
      if (beat < 2) return;
      // Ribbons join the two sheets edge to edge, never over the words.
      const left = g('old'), x0 = left.x + left.w, x1 = g('new').x;
      const ribbon = (a, b, c, alpha) => {
        const show = clamp((line - a.y) / Math.max(1, a.h));
        if (!show) return;
        const m = (x0 + x1) / 2;
        ctx.globalAlpha = alpha * show;
        ctx.fillStyle = col(c);
        ctx.beginPath();
        ctx.moveTo(x0, a.y);
        ctx.bezierCurveTo(m, a.y, m, b.y, x1, b.y);
        ctx.lineTo(x1, b.y + b.h);
        ctx.bezierCurveTo(m, b.y + b.h, m, a.y + a.h, x0, a.y + a.h);
        ctx.fill();
      };
      for (let i = 0; i < 3; i++) ribbon(g('a' + i, 1), g('b' + i, 1), 'stop-2', 0.16);
      for (let i = 0; i < 2; i++) {
        const a = g('r' + i, 1), b = g('g' + i, 1);
        ribbon(a, b, 'blocked', 0.26);
        // A beat travels from the old rule to the hole it left.
        const u = (t / 1300 + i * 0.5) % 1;
        if (moving && beat === 3) {
          ctx.globalAlpha = Math.sin(u * Math.PI);
          ctx.fillStyle = col('blocked');
          ctx.beginPath();
          ctx.arc(mix(x0, x1, u), mix(a.cy, b.cy, u * u * (3 - 2 * u)), 4, 0, 7);
          ctx.fill();
        }
      }
    },
  },
};

function start(fig) {
  const def = SCENES[fig.dataset.agentScene];
  if (!def) return;
  const $ = (q) => fig.querySelector(q);
  const tilt = $('.as-tilt'), canvas = $('.as-canvas'), ctx = canvas.getContext('2d');
  const play = $('.as-play'), bar = $('.as-bar');
  const beats = [...bar.querySelectorAll('.as-beat')];
  const css = getComputedStyle(fig), colors = {};
  let boxes = {}, beat = 0, elapsed = 0, last = 0, drawn = 0, raf = 0, seen = false, paused = false, clock = 0;

  const s = {
    fig, ctx,
    chips: [...fig.querySelectorAll('.l2-chip')],
    rows: [...fig.querySelectorAll('.l2-row')],
    paras: [...fig.querySelectorAll('.l2-page-new .l2-para i')],
    col: (k) => (colors[k] ||= css.getPropertyValue('--ds-' + k).trim()),
    // Boxes are measured once per size; live = measure again this frame.
    g: (k, live) => (live || !boxes[k] ? (boxes[k] = at($(`[data-pt="${k}"]`), tilt)) : boxes[k]),
    put: (k, v) => fig.style.setProperty('--ds-l2-' + k, v),
    say: (k, v) => { const el = $(`[data-l2="${k}"]`); if (el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    s.beat = beat;
    s.p = clamp(elapsed / def.holds[beat]);
    s.t = clock;
    s.moving = run;
    s.root = at(tilt.querySelector('[class^="l2-"]'), tilt);
    def.render(s);
    ctx.globalAlpha = 1;
    fig.style.setProperty('--ds-progress', s.p);
  }

  function size() {
    const d = phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2);
    canvas.width = tilt.clientWidth * d;
    canvas.height = tilt.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    boxes = {};
  }

  function show(i, done) {
    beat = i;
    elapsed = done ? def.holds[i] : 0;
    fig.dataset.beat = i;
    beats.forEach((b, k) => b.toggleAttribute('aria-current', k === i));
  }

  const running = () => seen && !paused && !still.matches && !document.hidden;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (phone.matches && now - drawn < 30) return;
    drawn = now;
    const dt = Math.min(now - last, 80);
    last = now;
    clock += dt;
    elapsed += dt;
    if (elapsed >= def.holds[beat]) show((beat + 1) % beats.length);
    paint(true);
  }

  function sync() {
    const run = running();
    cancelAnimationFrame(raf);
    fig.classList.toggle('is-paused', !run);
    play.textContent = paused ? 'Play' : 'Pause';
    if (!run) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function reset() {
    fig.classList.add('is-live');
    play.hidden = still.matches;
    size();
    show(still.matches ? beats.length - 1 : 0, still.matches);
    paint(false);
    sync();
  }

  bar.hidden = false;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b) return;
    show(+b.dataset.jump, !running());
    paint(running());
  });
  play.addEventListener('click', () => { paused = !paused; sync(); });
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting && (e.intersectionRatio >= 0.25 || e.intersectionRect.height > innerHeight * 0.4);
    sync();
  }, { threshold: [0, 0.25, 0.5] }).observe(tilt);
  new ResizeObserver(() => { size(); paint(false); }).observe(tilt);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', reset);
  document.fonts?.ready.then(() => { size(); paint(false); });
  reset();
}

document.querySelectorAll('[data-agent-scene][data-stop-wave="l2"]').forEach(start);
