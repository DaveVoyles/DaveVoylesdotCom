// Plays the three scenes on meet-your-agent. The markup is the finished state;
// this rewinds it, then steps data-beat while the scene is on screen.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const all = (el, q) => [...el.querySelectorAll(q)];

// Layout position inside the stage: ignores the tilt and any running transform.
function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}

function scene(fig) {
  const name = fig.dataset.agentScene;
  const gate = name === 'safety-gate';
  const loop = name === 'agent-loop';
  const tilt = fig.querySelector('.as-tilt');
  const canvas = fig.querySelector('.as-canvas');
  const ctx = canvas.getContext('2d');
  const play = fig.querySelector('.as-play');
  const bar = fig.querySelector('.as-bar');
  const beats = all(bar, '.as-beat');
  const nodes = all(fig, '.as-node');
  const css = getComputedStyle(fig);
  const color = (t) => css.getPropertyValue('--ds-' + t).trim();
  const holds = gate ? [] : loop ? [2300, 2300, 2300, 2300, 3200] : [2000, 2600, 2600, 2400, 4200];
  let beat = 0, elapsed = 0, last = 0, raf = 0, seen = false, paused = false, clock = 0;
  let flight = null, flying = -1;

  all(fig, '[data-stream]').forEach((p) => {
    p.innerHTML = p.textContent.trim().split(/\s+/)
      .map((w, i) => `<span class="as-word" style="transition-delay:${i * 70}ms">${w}</span>`).join(' ');
  });

  const mark = () => {
    beats.forEach((b, i) => b.toggleAttribute('aria-current', i === beat));
    nodes.forEach((n, i) => n.toggleAttribute('aria-current', i === beat));
    fig.dataset.beat = beat;
  };

  // ---- safety gate ----
  const tasks = all(fig, '.as-task');
  const slot = (i) => fig.querySelector(`.as-slot[data-i="${i}"]`);
  const gateEl = fig.querySelector('.as-gate');
  const flyer = fig.querySelector('.as-flyer');
  const land = (i, on) => {
    slot(i).classList.toggle('is-in', on);
    tasks[i].classList.toggle('is-gone', on);
  };
  const stopFlight = () => {
    if (flight) { flight.onfinish = null; flight.cancel(); flight = null; }
    if (flyer) flyer.style.visibility = 'hidden';
    if (gateEl) gateEl.classList.remove('is-pass', 'is-block');
  };
  function launch(i) {
    stopFlight();
    beat = i; elapsed = 0; flying = i;
    mark();
    land(i, false);
    if (still.matches) { land(i, true); return; }
    tasks[i].classList.add('is-gone');
    const yard = fig.querySelector('.as-yard');
    const from = at(tasks[i], yard), g = at(gateEl, yard), to = at(slot(i), yard);
    const safe = tasks[i].dataset.verdict === 'safe';
    flyer.textContent = tasks[i].textContent;
    flyer.style.width = from.w + 'px';
    flyer.style.visibility = 'visible';
    const move = (x, y, s = 1, r = 0) => `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`;
    const mid = [g.cx - from.w / 2, g.cy - from.h / 2];
    const end = [to.cx - from.w / 2, to.y];
    // A safe card passes through; a risky one hits the face of the gate and springs back.
    const wide = g.x > from.x + from.w / 2;
    const hit = wide ? [g.x - from.w * 0.8, mid[1]] : [mid[0], g.y - from.h * 0.8];
    const back = wide ? [hit[0] - 46, hit[1] + 6] : [hit[0] + 6, hit[1] - 34];
    const frames = safe
      ? [{ transform: move(from.x, from.y), offset: 0 }, { transform: move(...mid, 1.08), offset: 0.5 }, { transform: move(...end), offset: 1 }]
      : [{ transform: move(from.x, from.y), offset: 0 }, { transform: move(...hit, 1.08), offset: 0.4 },
         { transform: move(...back, 0.96, -7), offset: 0.55 }, { transform: move(...hit, 1, 3), offset: 0.68 }, { transform: move(...end), offset: 1 }];
    flight = flyer.animate(frames, { duration: safe ? 1500 : 1900, easing: 'ease-in-out', fill: 'forwards' });
    flight.safe = safe;
    flight.onfinish = () => { stopFlight(); land(i, true); elapsed = 0; };
    if (paused || !seen) flight.pause();
  }
  function nextTask() {
    let i = tasks.findIndex((t) => !t.classList.contains('is-gone'));
    if (i < 0) { tasks.forEach((_, n) => land(n, false)); i = 0; }
    launch(i);
  }

  function show(i) {
    if (gate) return launch(i);
    beat = i; elapsed = 0;
    mark();
    if (still.matches) draw(0);
  }

  // ---- canvas ----
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = tilt.clientWidth * d;
    canvas.height = tilt.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function dot(x, y, r, c, a) {
    ctx.globalAlpha = a; ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function beam(a, b, c, t) {
    const mx = (a.x + b.x) / 2 + 40, my = (a.y + b.y) / 2;
    ctx.globalAlpha = 0.3; ctx.strokeStyle = c; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(mx, my, b.x, b.y); ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const u = (t / 1100 + i / 14) % 1, v = 1 - u;
      dot(v * v * a.x + 2 * v * u * mx + u * u * b.x, v * v * a.y + 2 * v * u * my + u * u * b.y, 2 + (i % 3), c, 0.85);
    }
  }
  let angle = -Math.PI / 2;
  function draw(dt) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (still.matches) return;
    if (loop) {
      const orbit = fig.querySelector('.as-orbit');
      const o = at(orbit, tilt);
      const cx = o.cx, cy = o.y + o.h * 0.53, rx = o.w * 0.39, ry = o.h * 0.39;
      // offsetLeft already includes the node's negative margin
      const n = nodes[beat];
      const target = Math.atan2((o.y + n.offsetTop + n.offsetHeight / 2 - cy) / ry, (n.offsetLeft + o.x + n.offsetWidth / 2 - cx) / rx);
      // always travel forward round the ring
      let gap = (target - angle) % (Math.PI * 2);
      if (gap < 0) gap += Math.PI * 2;
      if (gap > Math.PI * 1.9) gap = 0;
      angle += gap * Math.min(1, dt / 220);
      ctx.strokeStyle = color('stop-2'); ctx.globalAlpha = 0.28; ctx.lineWidth = 2; ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 22; i >= 0; i--) {
        const a = angle - i * 0.045;
        dot(cx + rx * Math.cos(a), cy + ry * Math.sin(a), 7 * (1 - i / 26), color(i > 10 ? 'stop-3' : 'stop-1'), 1 - i / 24);
      }
      dot(cx + rx * Math.cos(angle), cy + ry * Math.sin(angle), 15, color('stop-1'), 0.22);
    } else if (!gate) {
      if (beat >= 1) {
        const p = at(fig.querySelector('[data-pt="prompt"]'), tilt), f = at(fig.querySelector('[data-pt="files"]'), tilt);
        if (beat < 3) beam({ x: p.cx, y: p.y + p.h }, { x: f.cx, y: f.y + 8 }, color(beat === 1 ? 'stop-3' : 'stop-1'), clock);
        if (beat === 3 || (beat === 4 && elapsed < 1800)) {
          const r = at(fig.querySelector('[data-pt="report"]'), tilt);
          beam({ x: f.x + 24, y: f.cy }, { x: r.x + 28, y: r.cy }, color('stop-2'), clock);
        }
      }
    } else {
      const g = at(gateEl, tilt);
      const c = color(flight && !flight.safe ? 'stop-7' : 'stop-1');
      for (let i = 0; i < 18; i++) {
        const u = (clock / 2600 + i / 18) % 1;
        dot(g.x - 10 + ((i * 47) % (g.w + 20)), g.y + g.h * (1 - u), 1.5 + (i % 2), c, Math.sin(u * Math.PI) * 0.7);
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---- clock ----
  function frame(now) {
    const dt = Math.min(now - last, 60);
    last = now; clock += dt;
    if (gate) {
      if (flight) {
        const u = (flight.currentTime || 0) / flight.effect.getTiming().duration;
        if (u > (flight.safe ? 0.35 : 0.38) && u < 0.75) gateEl.classList.add(flight.safe ? 'is-pass' : 'is-block');
      } else {
        elapsed += dt;
        if (elapsed > (tasks.every((t) => t.classList.contains('is-gone')) ? 3600 : 1800)) nextTask();
      }
    } else {
      elapsed += dt;
      if (elapsed > holds[beat]) show((beat + 1) % holds.length);
    }
    fig.style.setProperty('--ds-progress', gate ? 1 : Math.min(1, elapsed / holds[beat]));
    draw(dt);
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    const run = seen && !paused && !still.matches && !document.hidden;
    fig.classList.toggle('is-paused', !run);
    play.textContent = paused ? 'Play' : 'Pause';
    if (flight) flight[run ? 'play' : 'pause']();
    cancelAnimationFrame(raf);
    if (run) { size(); last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  // Rewind (or, for reduced motion, show the finished state).
  function reset() {
    stopFlight();
    fig.classList.add('is-live');
    play.hidden = still.matches;
    if (gate) {
      tasks.forEach((_, i) => land(i, still.matches));
      beat = still.matches ? -1 : 0;
      elapsed = 1500;
    } else {
      beat = still.matches ? beats.length - 1 : 0;
      elapsed = 0;
    }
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
    // A paused reader asked for this step: play the gate card, hold the rest still.
    if (gate && paused) { paused = false; sync(); }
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
  // A new width moves every slot: land the card in the air where it was headed.
  let width = tilt.clientWidth;
  new ResizeObserver(() => {
    size();
    if (tilt.clientWidth !== width && flight) { stopFlight(); land(flying, true); elapsed = 0; }
    width = tilt.clientWidth;
    draw(0);
  }).observe(tilt);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', reset);
  reset();
}

all(document, '[data-agent-scene]').forEach(scene);
