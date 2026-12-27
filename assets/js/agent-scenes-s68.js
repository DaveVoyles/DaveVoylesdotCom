// Wave s68 scenes (Stops 6, 7 & 8). Markup is the finished state;
// this rewinds it on load, runs canvas telemetry, and handles interaction.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const all = (el, q) => [...el.querySelectorAll(q)];

function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}

const HOLDS = {
  'work-then-check': [2200, 2900, 3200],
  'three-gate-answers': [2600, 2800, 2800],
  'human-bookends': [2400, 3100, 2600],
  'where-agent-stops': [2500, 2500, 2500, 2500, 2800],
  'night-shift-checklist': [1700, 1700, 1700, 1700, 3400],
  'morning-report': [2600, 2600, 3000],
  'overnight-timeline': [2200, 2200, 2400, 2400, 2200, 3200]
};

function initScene(fig) {
  const name = fig.dataset.agentScene;
  const holds = HOLDS[name];
  if (!holds) return;

  const tilt = fig.querySelector('.as-tilt');
  const canvas = fig.querySelector('.as-canvas');
  const ctx = canvas.getContext('2d');
  const play = fig.querySelector('.as-play');
  const bar = fig.querySelector('.as-bar');
  const beats = all(bar, '.as-beat');
  const otNodes = all(fig, '.s68-ot-node');
  const switches = all(fig, '.s68-breaker');
  const beacon = fig.querySelector('.s68-beacon');
  const countEl = fig.querySelector('[data-nsc-count]');
  const titleEl = fig.querySelector('[data-nsc-title]');
  const subEl = fig.querySelector('[data-nsc-sub]');

  const css = getComputedStyle(fig);
  const col = (t) => css.getPropertyValue('--ds-' + t).trim();
  const pt = (k) => {
    const el = fig.querySelector(`[data-pt="${k}"]`);
    return el ? at(el, tilt) : null;
  };

  let beat = 0, elapsed = 0, last = 0, raf = 0, seen = false, paused = false, clock = 0;
  let orbU = 0;
  const swState = [true, true, true, true];

  function updateChecklistUI() {
    if (!switches.length) return;
    let onCount = 0;
    switches.forEach((btn, i) => {
      const on = swState[i];
      if (on) onCount++;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const ready = onCount === switches.length;
    if (beacon) beacon.classList.toggle('is-ready', ready);
    if (countEl) countEl.textContent = `${onCount} / ${switches.length} locks engaged`;
    if (titleEl) titleEl.textContent = ready ? 'Ready for overnight run' : 'Hold on the ground';
    if (subEl) subEl.textContent = ready
      ? 'All four safeguards locked. Safe to run unattended.'
      : 'Every breaker must lock on before the shift starts.';
  }

  function applyBeat(i) {
    beat = i;
    elapsed = 0;
    fig.dataset.beat = beat;
    beats.forEach((b, idx) => b.toggleAttribute('aria-current', idx === beat));
    otNodes.forEach((n, idx) => n.toggleAttribute('aria-current', idx === beat));
    if (name === 'night-shift-checklist') {
      for (let s = 0; s < switches.length; s++) swState[s] = s <= beat;
      updateChecklistUI();
    }
  }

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
    ctx.arc(x, y, r, 0, 6.283);
    ctx.fill();
  }

  function beam(ax, ay, bx, by, c, t, count, bend) {
    const mx = (ax + bx) / 2, my = (ay + by) / 2 + (bend || 0);
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();
    for (let i = 0; i < count; i++) {
      const u = (t / 1200 + i / count) % 1, v = 1 - u;
      const px = v * v * ax + 2 * v * u * mx + u * u * bx;
      const py = v * v * ay + 2 * v * u * my + u * u * by;
      dot(px, py, 2.2 + (i % 2), c, 0.85 * Math.sin(u * Math.PI));
    }
  }

  function draw(dt) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (still.matches) return;

    if (name === 'work-then-check') {
      const w = pt('work'), s = pt('scanner'), lg = pt('lane-g'), la = pt('lane-a'), lr = pt('lane-r');
      if (w && s) {
        const horiz = s.x > w.x + w.w * 0.5;
        const ax = horiz ? w.x + w.w : w.cx, ay = horiz ? w.cy : w.y + w.h;
        const bx = horiz ? s.x : s.cx, by = horiz ? s.cy : s.y;
        beam(ax, ay, bx, by, col('stop-6'), clock, beat >= 1 ? 10 : 5, 0);
      }
      if (s && lg && la && lr && beat === 2) {
        const horiz = lg.x > s.x + s.w * 0.5;
        const sx = horiz ? s.x + s.w : s.cx, sy = horiz ? s.cy : s.y + s.h;
        beam(sx, sy, horiz ? lg.x : lg.cx, lg.cy, col('success'), clock, 12, -16);
        beam(sx, sy, horiz ? la.x : la.cx, la.cy, col('stop-8'), clock * 0.6, 5, 0);
        beam(sx, sy, horiz ? lr.x : lr.cx, lr.cy, col('error'), clock * 0.5, 4, 16);
      }
    } else if (name === 'three-gate-answers') {
      const tr = pt(`track-${beat}`);
      if (tr) {
        const c = col(beat === 0 ? 'success' : beat === 1 ? 'stop-8' : 'error');
        const y = tr.cy;
        const x0 = tr.x + 48, x1 = tr.x + tr.w - 64;
        if (x1 > x0 + 16) {
          for (let i = 0; i < 6; i++) {
            const raw = (clock / 1400 + i / 6) % 1;
            let px, alpha = 0.9;
            if (beat === 0) {
              px = x0 + (x1 - x0) * raw;
            } else if (beat === 1) {
              const p = Math.min(raw * 1.4, 0.55);
              px = x0 + (x1 - x0) * p + Math.sin(clock / 260 + i) * 3;
              alpha = 0.75;
            } else {
              const hit = 0.52;
              const p = raw < hit ? raw / hit : 1 - ((raw - hit) / (1 - hit)) * 0.7;
              px = x0 + (x1 - x0) * 0.58 * p;
            }
            dot(px, y, 4, c, alpha);
            dot(px, y, 9, c, alpha * 0.22);
          }
        }
      }
    } else if (name === 'human-bookends') {
      const st = pt('start'), fin = pt('finish');
      if (beat === 0 && st) {
        const r = 18 + ((clock / 16) % 42);
        ctx.globalAlpha = Math.max(0, 0.55 - r / 90);
        ctx.strokeStyle = col('stop-8');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(st.cx, st.cy, r, 0, 6.283);
        ctx.stroke();
      } else if (beat === 1) {
        for (let r = 0; r < 3; r++) {
          const rail = pt(`rail-${r}`);
          if (!rail) continue;
          const c = col(r === 1 ? 'stop-7' : 'stop-8');
          for (let i = 0; i < 6; i++) {
            const u = (clock / (720 + r * 90) + i / 6) % 1;
            dot(rail.x + u * rail.w, rail.cy, 2.5, c, Math.sin(u * Math.PI) * 0.85);
          }
        }
      } else if (beat === 2 && fin) {
        const r = 18 + ((clock / 16) % 42);
        ctx.globalAlpha = Math.max(0, 0.55 - r / 90);
        ctx.strokeStyle = col('stop-8');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(fin.cx, fin.cy, r, 0, 6.283);
        ctx.stroke();
      }
    } else if (name === 'where-agent-stops') {
      const d = pt('draft'), w = pt('wall');
      if (d && w) {
        const horiz = w.x > d.x + d.w * 0.4;
        const c = col('stop-7');
        for (let i = 0; i < 10; i++) {
          const u = (clock / 1500 + i / 10) % 1;
          const bounce = u < 0.65 ? u / 0.65 : 1 - ((u - 0.65) / 0.35) * 0.45;
          const px = horiz ? d.x + d.w * 0.3 + (w.x - (d.x + d.w * 0.3)) * bounce : d.x + ((i * 53) % Math.max(20, d.w));
          const py = horiz ? d.y + 24 + ((i * 37) % Math.max(20, d.h - 48)) : d.y + d.h * 0.4 + (w.y - (d.y + d.h * 0.4)) * bounce;
          dot(px, py, u > 0.6 && u < 0.72 ? 4.5 : 2.5, c, 0.8);
        }
      }
    } else if (name === 'night-shift-checklist') {
      const b = pt('beacon');
      if (b) {
        let onCount = 0;
        switches.forEach((_, i) => {
          if (!swState[i]) return;
          onCount++;
          const sw = pt(`sw-${i}`);
          if (sw) beam(sw.cx, sw.cy, b.cx, b.cy, col('stop-8'), clock + i * 240, 6, (i % 2 ? 18 : -18));
        });
        if (onCount === switches.length) {
          const r = 26 + ((clock / 18) % 52);
          ctx.globalAlpha = Math.max(0, 0.5 - r / 110);
          ctx.strokeStyle = col('stop-8');
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(b.cx, b.cy, r, 0, 6.283);
          ctx.stroke();
        }
      }
    } else if (name === 'morning-report') {
      const h = pt('header'), cEl = pt(`col-${beat}`);
      if (h && cEl) {
        const c = col(beat === 0 ? 'verified' : beat === 1 ? 'stop-8' : 'stop-6');
        beam(h.cx, h.y + h.h, cEl.cx, cEl.y, c, clock, 8, 0);
      }
    } else if (name === 'overnight-timeline') {
      const sky = pt('sky');
      if (sky) {
        const targetU = beat / (holds.length - 1);
        orbU += (targetU - orbU) * Math.min(1, dt / 180);
        const pad = 28;
        const x0 = sky.x + pad, x1 = sky.x + sky.w - pad;
        const baseY = sky.y + 62;
        const arch = 34;
        const pos = (u) => ({ x: x0 + (x1 - x0) * u, y: baseY - Math.sin(u * Math.PI) * arch });

        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = col('plate-text');
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        for (let k = 0; k <= 24; k++) {
          const p = pos(k / 24);
          k === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < 12; i++) {
          const sx = x0 + ((i * 67) % Math.max(20, x1 - x0));
          const sy = sky.y + 18 + ((i * 29) % 44);
          const tw = 0.25 + 0.45 * Math.abs(Math.sin(clock / 900 + i));
          dot(sx, sy, 1.4, col(i > 7 ? 'stop-8' : 'plate-text'), tw);
        }

        const orbCol = col(orbU > 0.65 ? 'stop-8' : 'stop-1');
        for (let t = 14; t >= 0; t--) {
          const u = Math.max(0, orbU - t * 0.015);
          const p = pos(u);
          dot(p.x, p.y, 7 * (1 - t / 18), orbCol, 1 - t / 16);
        }
        const cur = pos(orbU);
        dot(cur.x, cur.y, 16, orbCol, 0.25);
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(now - last, 60);
    last = now;
    clock += dt;
    elapsed += dt;
    if (elapsed > holds[beat]) applyBeat((beat + 1) % holds.length);
    fig.style.setProperty('--ds-progress', Math.min(1, elapsed / holds[beat]));
    draw(dt);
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
    applyBeat(still.matches ? holds.length - 1 : 0);
    orbU = beat / Math.max(1, holds.length - 1);
    size();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sync();
  }

  bar.hidden = false;
  fig.addEventListener('click', (e) => {
    const sw = e.target.closest('[data-switch]');
    if (sw) {
      const idx = +sw.dataset.switch;
      swState[idx] = !swState[idx];
      updateChecklistUI();
      paused = true;
      sync();
      draw(0);
      return;
    }
    const jump = e.target.closest('[data-jump]');
    if (!jump) return;
    applyBeat(+jump.dataset.jump);
    fig.style.setProperty('--ds-progress', 1);
    draw(0);
  });

  play.addEventListener('click', () => {
    paused = !paused;
    sync();
  });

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
    draw(0);
  }).observe(tilt);

  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', reset);
  reset();
}

all(document, '[data-agent-scene][data-stop-wave="s68"]').forEach(initScene);
