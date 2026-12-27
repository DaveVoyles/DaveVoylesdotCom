// Plays the four Wave s45 scenes on Stops 4 & 5:
// agent-desk-parts, reading-a-skill, handing-over-key, production-pipeline.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const all = (el, q) => [...el.querySelectorAll(q)];

// Layout position inside the stage: ignores tilt and running transforms.
function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}

const HOLDS = {
  'agent-desk-parts': [2400, 2400, 2400, 3800],
  'reading-a-skill': [2100, 2200, 2300, 2800, 3800],
  'handing-over-key': [2300, 2500, 2400, 4000],
  'production-pipeline': [2200, 2400, 2800, 2600, 4000],
};

function scene(fig) {
  const name = fig.dataset.agentScene;
  const tilt = fig.querySelector('.as-tilt');
  const canvas = fig.querySelector('.as-canvas');
  const ctx = canvas.getContext('2d');
  const play = fig.querySelector('.as-play');
  const bar = fig.querySelector('.as-bar');
  const beats = all(bar, '.as-beat');
  const holds = HOLDS[name] || beats.map(() => 2600);
  const css = getComputedStyle(fig);
  const color = (t) => css.getPropertyValue('--ds-' + t).trim();
  const pt = (k) => {
    const el = fig.querySelector(`[data-pt="${k}"]`);
    return el ? at(el, tilt) : null;
  };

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

  // Smooth bezier data stream with luminous pulse packets.
  function stream(a, b, c, t, bend = 0, count = 8, speed = 1200) {
    if (!a || !b) return;
    const dx = b.x - a.x, dy = b.y - a.y;
    const mx = (a.x + b.x) / 2 - dy * bend;
    const my = (a.y + b.y) / 2 + dx * bend;
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my, b.x, b.y);
    ctx.stroke();
    for (let i = 0; i < count; i++) {
      const u = (t / speed + i / count) % 1;
      const v = 1 - u;
      const px = v * v * a.x + 2 * v * u * mx + u * u * b.x;
      const py = v * v * a.y + 2 * v * u * my + u * u * b.y;
      dot(px, py, 2.2 + (i % 2) * 1.1, c, 0.85 * Math.sin(u * Math.PI));
    }
  }

  // Anchor helper: connects right->left when side-by-side, bottom->top when stacked.
  function link(a, b) {
    if (!a || !b) return [null, null];
    if (b.cx > a.cx + a.w * 0.45) {
      return [{ x: a.x + a.w, y: a.cy }, { x: b.x, y: b.cy }];
    }
    return [{ x: a.cx, y: a.y + a.h }, { x: b.cx, y: b.y }];
  }

  function ring(box, c, t) {
    if (!box) return;
    const pulse = (t / 1600) % 1;
    ctx.globalAlpha = (1 - pulse) * 0.32;
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(box.cx, box.cy, Math.max(box.w, box.h) * (0.45 + pulse * 0.28), 0, 6.2832);
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (still.matches) return;

    if (name === 'agent-desk-parts') {
      const core = pt('core');
      const mods = [
        { k: 'tool', c: color('stop-2'), bend: -0.14 },
        { k: 'conn', c: color('stop-4'), bend: 0 },
        { k: 'skill', c: color('verified'), bend: 0.14 },
      ];
      mods.forEach((m, i) => {
        if (beat === i || beat === 3) {
          const [a, b] = link(pt(m.k), core);
          stream(a, b, m.c, clock + i * 240, m.bend, 10, 1100);
        }
      });
      if (beat === 3) ring(core, color('stop-4'), clock);
    } else if (name === 'reading-a-skill') {
      const job = pt('job'), shelf = pt('shelf'), card = pt('card'), ver = pt('verify');
      if (beat >= 0) {
        stream({ x: job.cx, y: job.y + job.h }, { x: shelf.cx, y: shelf.y }, color('stop-4'), clock, 0, 6, 950);
      }
      if (beat >= 1) {
        const [a, b] = link(shelf, card);
        stream(a, b, color('stop-4'), clock, -0.08, 9, 1150);
      }
      if (beat === 4) {
        const [a, b] = link(card, ver);
        stream(a, b, color('verified'), clock, 0.06, 10, 1000);
        ring(ver, color('verified'), clock);
      }
    } else if (name === 'handing-over-key') {
      const req = pt('req'), con = pt('consent'), hum = pt('human'), ro = pt('ro'), rw = pt('rw');
      if (beat >= 0) {
        const [a, b] = link(req, con);
        stream(a, b, color('stop-4'), clock, 0, 8, 1100);
      }
      if (beat >= 2) {
        const [a, b] = link(con, hum);
        stream(a, b, color('human'), clock, 0, 8, 1050);
      }
      if (beat === 3) {
        const from = { x: hum.cx, y: hum.y + hum.h };
        stream(from, { x: ro.cx, y: ro.y }, color('success'), clock, 0.12, 10, 1150);
        stream(from, { x: rw.cx, y: rw.y }, color('stop-8'), clock + 320, -0.12, 10, 1150);
      }
    } else if (name === 'production-pipeline') {
      const brief = pt('brief'), orch = pt('orch'), pr = pt('pr');
      const w0 = pt('w0'), w1 = pt('w1'), w2 = pt('w2');
      const vault = pt('vault'), ci = pt('ci');
      if (beat >= 0) {
        const [a, b] = link(brief, orch);
        stream(a, b, color('stop-5'), clock, 0, 8, 1100);
      }
      if (beat >= 1) {
        const workers = [
          { b: w0, c: color('stop-2'), bend: -0.16 },
          { b: w1, c: color('stop-5'), bend: 0 },
          { b: w2, c: color('stop-1'), bend: 0.16 },
        ];
        workers.forEach((w, i) => {
          const [a, b] = link(orch, w.b);
          stream(a, b, w.c, clock + i * 200, w.bend, 8, 1150);
        });
      }
      if (beat >= 2) {
        const [a0, b0] = link(w0, vault);
        const [a1, b1] = link(w1, vault);
        const [a2, b2] = link(w2, ci);
        stream(a0, b0, color('stop-4'), clock, -0.1, 7, 1200);
        stream(a1, b1, color('stop-4'), clock + 260, 0.04, 7, 1200);
        stream(a2, b2, color('verified'), clock + 420, 0.1, 7, 1200);
      }
      if (beat >= 3) {
        const [a, b] = link(ci, pr);
        stream(a, b, color('verified'), clock, 0, 10, 1000);
      }
      if (beat === 4) ring(pr, color('verified'), clock);
    }

    ctx.globalAlpha = 1;
  }

  function show(i) {
    beat = i;
    elapsed = 0;
    mark();
    if (still.matches) draw();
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
    if (run) {
      size();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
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

  new ResizeObserver(() => {
    size();
    draw();
  }).observe(tilt);

  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', reset);
  reset();
}

all(document, '[data-agent-scene][data-stop-wave="s45"]').forEach(scene);
