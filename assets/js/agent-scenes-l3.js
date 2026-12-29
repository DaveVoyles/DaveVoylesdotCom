// Wave l3: six scenes for three stories. Markup is the finished picture; this
// rewinds it and plays it. Every canvas frame is a function of (beat, t), so a
// paused jump or reduced motion can ask for the settled frame of any beat.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 639px)');
const TAU = Math.PI * 2;
const DONE = 1e6;
const all = (el, q) => [...el.querySelectorAll(q)];
const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const out = (u) => 1 - (1 - u) ** 3;
const both = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const mix = (a, b, u) => a + (b - a) * u;

// Layout position inside the stage: ignores tilt and running transforms.
function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  const w = el.offsetWidth, h = el.offsetHeight;
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

// Small seeded generator: the same flags leave on every visit.
function seeded(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Soft pool of light. Tokens are hex, so '00' fades to the same hue.
function glow(ctx, x, y, rx, ry, c, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, c);
  g.addColorStop(1, c + '00');
  ctx.globalAlpha = a;
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/* ---- findings-drop: one flag on the page for every finding ---- */
function findings({ ctx, col, pt, fig }) {
  const KINDS = [[1027, 'stop-3'], [714, 'stop-1'], [454, 'stop-8'], [121, 'stop-6'], [33, 'error']];
  const TOTAL = 2349, LEFT = 1255;
  const count = fig.querySelector('[data-count]');
  let flags = [], cw = 0, ch = 0, f = null;

  function layout() {
    f = pt('field');
    const cols = Math.max(20, Math.round(Math.sqrt((TOTAL * f.w) / f.h)));
    cw = f.w / cols;
    ch = f.h / Math.ceil(TOTAL / cols);
    const rnd = seeded(22);
    flags = [];
    let k = 0, edge = KINDS[0][0];
    for (let i = 0; i < TOTAL; i++) {
      if (i === edge) edge += KINDS[++k][0];
      flags.push({ i, c: i % cols, r: (i / cols) | 0, k, a: rnd(), b: rnd(), to: -1 });
    }
    // Each column keeps its share, so the survivors settle to one level line.
    for (let c = 0; c < cols; c++) {
      const mine = flags.filter((g) => g.c === c);
      const keep = Math.floor(LEFT / cols) + (c < LEFT % cols ? 1 : 0);
      [...mine].sort((p, q) => p.a - q.a).slice(0, keep).sort((p, q) => p.r - q.r).forEach((g, n) => { g.to = n; });
    }
  }

  function flag(x, y, c, a) {
    const g = cw > 7 ? 1.5 : 1;
    ctx.globalAlpha = a;
    ctx.fillStyle = c;
    ctx.fillRect(x, y, cw - g, ch - g);
  }

  function draw(beat, t) {
    const floor = f.y + f.h;
    const home = (g) => f.x + g.c * cw;
    const row = (r) => floor - (r + 1) * ch;
    const ink = col('ink-secondary');
    let shown = beat < 2 ? TOTAL : LEFT;

    if (beat === 0) {
      let landed = 0;
      for (const g of flags) {
        const u = span(t, (g.i / TOTAL) * 900 + g.a * 160, (g.i / TOTAL) * 900 + g.a * 160 + 420);
        if (u > 0.5) landed++;
        if (u) flag(home(g), row(g.r) - (1 - out(u)) * 70, col(KINDS[g.k][1]), u);
      }
      shown = landed;
    } else if (beat === 1) {
      // Three rules, three waves. The last one drains the old labels.
      const reach = f.w * 1.25;
      for (const g of flags) {
        const x = home(g), y = row(g.r);
        let lift = 0, past = 0;
        for (let n = 0; n < 3; n++) {
          const front = span(t, 150 + n * 480, 1150 + n * 480) * reach;
          const d = Math.hypot(x - f.x, y - (f.y + f.h * (0.2 + n * 0.3)));
          const e = (front - d) / (cw * 3.2);
          if (front > 0 && front < reach) lift += Math.exp(-e * e);
          if (n === 2 && front > d) past = 1;
        }
        flag(x, y - lift * ch * 0.9, past ? ink : col(KINDS[g.k][1]), 1);
      }
    } else {
      const u2 = beat === 2 ? t : DONE;
      ctx.globalAlpha = 1;
      const low = phone.matches ? 0.35 : 1;
      for (const g of flags) {
        const x = home(g), y = row(g.r);
        if (g.to >= 0) {
          const u = span(u2, 750 + g.b * 160 + g.c * 4, 1350 + g.b * 160 + g.c * 4);
          const drop = u < 0.8 ? (u / 0.8) ** 2 : 1 - Math.sin(((u - 0.8) / 0.2) * Math.PI) * 0.035;
          flag(x, mix(y, row(g.to), drop), ink, 1);
          continue;
        }
        // Peel off, tumble up and away on the draught.
        const u = span(u2, 80 + g.b * 520 + (1 - y / floor) * 200, 1000 + g.b * 900);
        if (u >= 1) continue;
        const e = u * u;
        const a = e * (3 + g.a * 7);
        ctx.save();
        ctx.translate(low < 1 ? mix(x, f.x + f.w * (0.15 + g.b * 0.7), e) : x + e * (40 + g.b * 130) + Math.sin(u * 7 + g.a * 6) * 10 * u, y - e * (70 + g.a * 190) * low);
        ctx.rotate(a);
        ctx.scale(1, Math.cos(a * 1.7) * 0.8 + 0.2);
        flag(0, 0, u < 0.12 ? ink : col('stop-3'), 1 - u ** 3);
        ctx.restore();
      }
      shown = Math.round(mix(TOTAL, LEFT, both(span(u2, 150, 1700))));
      // Empty outlines keep the old height in view, still one per finding.
      const u3 = span(u2, 1500, 2300);
      if (u3) {
        const cols = Math.round(f.w / cw), g = cw > 7 ? 1.5 : 1;
        ctx.fillStyle = col('stop-3-tint');
        ctx.globalAlpha = u3;
        for (let i = LEFT; i < TOTAL; i++) ctx.fillRect(f.x + (i % cols) * cw, row((i / cols) | 0), cw - g, ch - g);
      }
      if (beat === 3 && t < DONE) {
        // Light passes over what is still in the binder.
        const sx = mix(f.x - 90, f.x + f.w + 90, span(t, 250, 1650));
        const top = row(Math.ceil(LEFT / (f.w / cw)) - 1);
        ctx.save();
        ctx.beginPath();
        ctx.rect(f.x, top, f.w, floor - top);
        ctx.clip();
        const g = ctx.createLinearGradient(sx - 80, 0, sx + 80, 0);
        g.addColorStop(0, col('stop-1') + '00');
        g.addColorStop(0.5, col('stop-1'));
        g.addColorStop(1, col('stop-1') + '00');
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = g;
        ctx.fillRect(f.x, top, f.w, floor - top);
        ctx.restore();
      }
    }
    const text = shown.toLocaleString('en-US');
    if (count.textContent !== text) count.textContent = text;
  }
  return { layout, draw };
}

/* ---- alarm-unanswered: a rotating beacon that lights the wall ---- */
function alarm({ ctx, col, pt, fig }) {
  let lamp = null, room = null;
  function layout() {
    lamp = pt('lamp');
    room = pt('room');
  }
  function draw(beat, t, clock) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(room.x, room.y, room.w, room.h, 14);
    ctx.clip();
    const { cx, cy } = lamp;
    if (beat === 0) {
      glow(ctx, cx, cy, 130, 110, col('success'), 0.2 + 0.05 * Math.sin(clock / 500));
    } else {
      const c = col('error');
      const on = beat === 1 ? out(span(t, 150, 600)) : 1;
      const spin = t === DONE ? 0.35 : clock / 420;
      const far = Math.max(room.w * 0.56, 240);
      glow(ctx, cx, cy, 190, 150, c, 0.3 * on);
      // Two beams on one turntable. cos is sideways reach, sin is depth.
      for (const th of [spin, spin + Math.PI]) {
        const side = Math.cos(th), depth = Math.sin(th);
        const reach = far * Math.abs(side);
        const wide = 0.16 + 0.34 * (1 - Math.abs(side));
        const dir = side < 0 ? -1 : 1;
        const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, reach + 40);
        g.addColorStop(0, c);
        g.addColorStop(0.5, col('stop-6') + 'aa');
        g.addColorStop(1, col('stop-6') + '00');
        ctx.fillStyle = g;
        // Three nested cones: a bright core with a soft edge.
        for (const k of [0.45, 0.72, 1]) {
          ctx.globalAlpha = on * (0.1 + 0.16 * Math.abs(side)) * (depth < 0 ? 1 : 0.75);
          ctx.beginPath();
          ctx.moveTo(cx, cy - 9 * k);
          ctx.lineTo(cx + dir * (reach + 40), cy - (9 + reach * wide) * k);
          ctx.lineTo(cx + dir * (reach + 40), cy + (9 + reach * wide) * k);
          ctx.lineTo(cx, cy + 9 * k);
          ctx.fill();
        }
        // The patch it paints where it meets the wall behind.
        if (depth < 0) glow(ctx, cx + side * far * 0.8, cy, 60 + 70 * Math.abs(side), 74, col('stop-6'), on * -depth * 0.4);
      }
      fig.style.setProperty('--ds-l3-lens', (Math.cos(spin) * 26).toFixed(1) + 'px');
      fig.style.setProperty('--ds-l3-hot', Math.abs(Math.sin(spin)).toFixed(2));
    }
    ctx.restore();
  }
  return { layout, draw };
}

/* ---- button-check: each written step is held against the real panel ---- */
function buttons({ ctx, col, pt, fig }) {
  const yes = fig.querySelector('.l3-bc-ghost-a');
  const no = fig.querySelector('.l3-bc-ghost-b');
  let set, a, b, on;
  function layout() {
    set = pt('set');
    a = pt('src-a');
    b = pt('src-b');
    on = ['start', 'dial', 'switch', 'blank'].map(pt);
  }
  // Move a ghost to a stage point and leave a soft trail behind it.
  function put(el, from, x, y, k, alpha, hue) {
    const s = mix(1, on[0].w / from.w, k);
    el.style.transform = `translate(${x - set.x - from.w / 2}px, ${y - set.y - from.h / 2}px) scale(${s.toFixed(3)})`;
    el.style.opacity = alpha;
    if (alpha > 0) glow(ctx, x, y, from.w * s * 1.5, from.w * s * 1.5, col(hue), 0.42 * alpha);
  }
  // Swing wide on the way over, so it never drags across the step text.
  function hop(from, to, u) {
    const e = both(u), v = 1 - e;
    const stacked = to.y > from.y + 60 && Math.abs(to.cx - from.cx) < set.w * 0.6 && set.w < 560;
    const mx = stacked ? set.x + set.w + 6 : mix(from.cx, to.cx, 0.5);
    const my = stacked ? mix(from.cy, to.cy, 0.5) : Math.min(from.cy, to.cy) - 46;
    return [v * v * from.cx + 2 * v * e * mx + e * e * to.cx, v * v * from.cy + 2 * v * e * my + e * e * to.cy, e];
  }
  function draw(beat, t) {
    if (beat === 0) {
      const u = out(span(t, 1100, 1700));
      put(yes, a, a.cx, a.cy - u * 5, u * 0.18, t < DONE ? span(t, 1000, 1200) : 0, 'stop-2');
    } else if (beat === 1) {
      const [x, y, e] = hop(a, on[0], span(t, 100, 1300));
      const hover = e * (12 + 3 * Math.sin(Math.min(t, 1e5) / 260));
      put(yes, a, x, y - 5 * (1 - e) - hover, mix(0.18, 1.12, e), 1, 'stop-2');
    } else if (beat === 2) {
      const u = span(t, 0, 320);
      put(yes, a, on[0].cx, on[0].cy - 12 * (1 - u * u), mix(1.12, 1, u), 1 - span(t, 340, 520), 'stop-2');
      if (t > 320 && t < 1500) {
        const r = out(span(t, 320, 1500));
        ctx.globalAlpha = (1 - r) * 0.9;
        ctx.strokeStyle = col('stop-1');
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(on[0].cx, on[0].cy, on[0].w * (0.5 + r * 0.55), 0, TAU);
        ctx.stroke();
      }
    } else {
      yes.style.opacity = 0;
      let x, y, k;
      if (t < 800) [x, y, k] = hop(b, on[0], span(t, 0, 800));
      else {
        // Try every control in turn, then run out of panel.
        const leg = Math.min(2.999, (t - 800) / 260), i = leg | 0, e = both(t < 1580 ? leg - i : 1);
        x = mix(on[i].cx, on[i + 1].cx, e);
        y = mix(on[i].cy, on[i + 1].cy, e);
        k = 1;
      }
      const shake = t > 1580 && t < 2100 ? Math.sin(t / 26) * 6 * (1 - span(t, 1580, 2100)) : 0;
      put(no, b, x + shake, y - 10 * k * (1 - span(t, 1580, 1740)), k, 1, 'error');
    }
    if (beat < 3) no.style.opacity = 0;
    fig.classList.toggle('is-bad', beat === 3 && t > 1580);
    fig.classList.toggle('is-hit', beat === 2 && t > 300);
  }
  return { layout, draw };
}

/* ---- blind-spot-printout: seven gaps, seven fakes, then the printer ---- */
function printout({ ctx, col, pt }) {
  let yard, gate, gaps, big = 1;
  const rnd = seeded(7);
  const seeds = Array.from({ length: 7 }, () => [rnd(), rnd(), rnd()]);
  const order = [3, 0, 5, 1, 6, 2, 4];
  function layout() {
    yard = pt('yard');
    big = yard.w > 420 ? 1.4 : 1;
    gate = pt('gate');
    gaps = order.map((_, i) => pt('gap-' + i));
  }
  function slip(x, y, r, a) {
    const w = 34, h = 17;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.scale(big, big);
    ctx.globalAlpha = a * 0.2;
    ctx.fillStyle = col('ink');
    ctx.fillRect(-w / 2 + 2, -h / 2 + 4, w, h);
    ctx.globalAlpha = a;
    ctx.fillStyle = col('surface');
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = col('error');
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(3, 0);
    ctx.moveTo(8, -3.5);
    ctx.lineTo(13, 3.5);
    ctx.moveTo(13, -3.5);
    ctx.lineTo(8, 3.5);
    ctx.stroke();
    ctx.restore();
  }
  function draw(beat, t) {
    const x0 = yard.x + 24, floor = yard.y + yard.h - 14;
    const hit = gate.x - 18 * big;
    gaps.forEach((g, i) => {
      const [a, b, c] = seeds[i], n = order[i];
      if (beat === 0) {
        // Settled view: caught in the act, one fake in every gap.
        const u = t === DONE ? 0.5 : span(t, 150 + n * 130, 1350 + n * 130);
        if (u <= 0 || u >= 1) return;
        const x = mix(x0, yard.x + yard.w - 24, u);
        const y = mix(yard.y + yard.h * (0.35 + 0.4 * a), g.cy, out(Math.min(1, u * 2.4)));
        slip(x, y, (1 - Math.min(1, u * 2.2)) * (a - 0.5) * 1.6, Math.min(1, u * 8, (1 - u) * 6));
        return;
      }
      // Beat 1: same throw, shut gaps. They bounce off and drop into a heap.
      const u = beat === 1 ? t - 500 - n * 90 : DONE;
      const rx = mix(x0 + 10, hit - 40, (i + 0.5) / 7), ry = floor - (9 + (i % 2) * 13) * big;
      if (u <= 0) return;
      if (u < 420) {
        const e = u / 420;
        slip(mix(x0, hit, e), g.cy, 0, Math.min(1, e * 5));
      } else {
        const e = span(u, 420, 1050 + b * 200);
        slip(mix(hit, rx, out(e)), mix(g.cy, ry, e * e) - Math.sin(e * Math.PI) * 16, mix(0, (c - 0.5) * 0.7 - TAU * (i % 2), e), 1);
        if (e < 0.35) glow(ctx, gate.x, g.cy, 26, 18, col('success'), 1 - e / 0.35);
      }
    });
  }
  return { layout, draw };
}

/* ---- desk-fills-up: fog rolls in as the desk fills ---- */
function desk({ ctx, col, pt }) {
  let d;
  const rnd = seeded(11);
  const puffs = Array.from({ length: 16 }, () => [rnd(), rnd(), rnd()]);
  const layout = () => { d = pt('desk'); };
  function draw(beat, t, clock) {
    const thick = beat === 0 ? 0 : beat === 1 ? span(t, 700, 2300) * 0.62 : beat === 2 ? mix(0.62, 0.8, span(t, 0, 900)) : 0.8 * (1 - span(t, 0, 700));
    if (thick <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(d.x, d.y, d.w, d.h, 14);
    ctx.clip();
    for (const [a, b, c] of puffs) {
      const x = d.x + (((a + (clock / 26000) * (0.4 + c)) % 1.3) - 0.15) * d.w;
      const y = d.y + d.h * (0.2 + b * 0.7) + Math.sin(clock / 1900 + a * 9) * 12;
      glow(ctx, x, y, 120 + 130 * c, 60 + 50 * b, col('plate-text'), thick * (0.2 + 0.22 * c));
    }
    ctx.restore();
  }
  return { layout, draw };
}

/* ---- handoff-relay: the note rides the belt past the reset ---- */
function relay({ ctx, col, pt, fig }) {
  const note = fig.querySelector('.l3-hr-note');
  let stops, belt, arch, down;
  const RIDE = [[0, 0, 0, 1], [0, 1, 200, 1000], [1, 2, 100, 800], [2, 3, 200, 1050]];
  let roll = 0, was = 0;
  function layout() {
    stops = [0, 1, 2, 3].map((i) => pt('s' + i));
    belt = pt('belt');
    arch = pt('arch');
    down = belt.h > belt.w;
  }
  function draw(beat, t, clock) {
    const [from, to, a, b] = RIDE[beat];
    const e = both(span(t, a, b));
    const x = mix(stops[from].x, stops[to].x, e), y = mix(stops[from].y, stops[to].y, e);
    note.style.transform = `translate(${x - stops[3].x}px, ${y - stops[3].y}px)`;
    // Belt chevrons point the way and only move while the note does.
    if (t > a && t < b) roll += Math.min(60, clock - was) * 0.11;
    was = clock;
    ctx.save();
    ctx.beginPath();
    ctx.rect(belt.x, belt.y, belt.w, belt.h);
    ctx.clip();
    ctx.translate(belt.cx, belt.cy);
    if (down) ctx.rotate(Math.PI / 2);
    const len = (down ? belt.h : belt.w) / 2, half = (down ? belt.w : belt.h) / 2;
    ctx.strokeStyle = col('plate-text');
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.2;
    for (let p = -len - 40 + (roll % 40); p < len + 20; p += 40) {
      ctx.beginPath();
      ctx.moveTo(p, -half * 0.42);
      ctx.lineTo(p + 16, 0);
      ctx.lineTo(p, half * 0.42);
      ctx.stroke();
    }
    ctx.restore();
    if (beat === 1 && t > 900 && t < DONE) {
      const u = 0.5 - 0.5 * Math.cos(span(t, 950, 2300) * TAU * 1.5);
      const p = down ? mix(arch.y, arch.y + arch.h, u) : mix(arch.x, arch.x + arch.w, u);
      if (down) glow(ctx, arch.cx, p, arch.w * 0.6, 26, col('stop-1'), 0.9);
      else glow(ctx, p, arch.cy, 30, arch.h * 0.6, col('stop-1'), 0.9);
      fig.style.setProperty('--ds-l3-scan', (u * 100).toFixed(1) + '%');
    }
  }
  return { layout, draw };
}

const SCENES = {
  'button-check': [[2100, 2100, 2500, 2800], buttons],
  'blind-spot-printout': [[2400, 2500, 2200, 2800], printout],
  'desk-fills-up': [[2000, 2800, 2600, 2800], desk],
  'handoff-relay': [[2300, 2600, 2500, 2800], relay],
  'findings-drop': [[2700, 2400, 2700, 2800], findings],
  'alarm-unanswered': [[2300, 2600, 2800, 2800], alarm],
};

function scene(fig) {
  const [holds, make] = SCENES[fig.dataset.agentScene] || [];
  if (!make) return;
  const tilt = fig.querySelector('.as-tilt');
  const canvas = fig.querySelector('.as-canvas');
  const ctx = canvas.getContext('2d');
  const play = fig.querySelector('.as-play');
  const bar = fig.querySelector('.as-bar');
  const beats = all(bar, '.as-beat');
  const css = getComputedStyle(fig);
  const paint = {};
  const col = (n) => (paint[n] ||= css.getPropertyValue('--ds-' + n).trim());
  const pt = (k) => at(fig.querySelector(`[data-pt="${k}"]`), tilt);
  const act = make({ fig, ctx, col, pt });
  let beat = 0, t = 0, last = 0, raf = 0, clock = 0, seen = false, paused = false;

  function draw() {
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    act.draw(beat, still.matches ? DONE : t, clock);
    ctx.globalAlpha = 1;
  }
  function size() {
    const d = phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2);
    canvas.width = tilt.clientWidth * d;
    canvas.height = tilt.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    act.layout();
  }
  function show(i, settle) {
    beat = i;
    t = settle ? DONE : 0;
    fig.dataset.beat = beat;
    fig.classList.toggle('is-held', !!settle);
    beats.forEach((b, n) => b.toggleAttribute('aria-current', n === beat));
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(now - last, 250);
    if (phone.matches && dt < 30) return;
    last = now;
    clock += dt;
    t += dt;
    if (t > holds[beat]) show((beat + 1) % holds.length);
    fig.style.setProperty('--ds-progress', Math.min(1, t / holds[beat]));
    draw();
  }
  function sync() {
    const run = seen && !paused && !still.matches && !document.hidden;
    fig.classList.toggle('is-paused', !run);
    play.textContent = paused ? 'Play' : 'Pause';
    cancelAnimationFrame(raf);
    if (run) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function reset() {
    fig.classList.add('is-live');
    play.hidden = still.matches;
    fig.style.setProperty('--ds-progress', 1);
    show(still.matches ? holds.length - 1 : 0, still.matches);
    size();
    draw();
    sync();
  }

  bar.hidden = false;
  fig.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b) return;
    const held = paused || still.matches;
    show(+b.dataset.jump, held);
    if (held) fig.style.setProperty('--ds-progress', 1);
    draw();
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
    draw();
  }).observe(tilt);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', reset);
  reset();
}

all(document, '[data-agent-scene][data-stop-wave="l3"]').forEach(scene);
