// Wave w1a: three-rooms-reach, friday-task-router, rulebook-diet, layer-stack-by-tool.
// Every frame is a pure function of (beat, p), so jumps, pause, and reduced
// motion all land on the exact same picture.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 640px)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2);
const mix = (a, b, u) => a + (b - a) * u;

function at(el, root) {
  if (!el || !root) return null;
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return null;
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
}

function quadPt(p0, cp, p1, u) {
  const m = 1 - u;
  return {
    x: m * m * p0.x + 2 * m * u * cp.x + u * u * p1.x,
    y: m * m * p0.y + 2 * m * u * cp.y + u * u * p1.y,
  };
}

function cubicPt(p0, c1, c2, p1, u) {
  const m = 1 - u;
  return {
    x: m * m * m * p0.x + 3 * m * m * u * c1.x + 3 * m * u * u * c2.x + u * u * u * p1.x,
    y: m * m * m * p0.y + 3 * m * m * u * c1.y + 3 * m * u * u * c2.y + u * u * u * p1.y,
  };
}

const ROUTER_MAP = [
  { dock: 0, room: 'Chat', why: 'No local folder required.' },
  { dock: 1, room: 'Cowork (local)', why: 'Sealed to that single folder.' },
  { dock: 2, room: 'Cowork (cloud)', why: 'Runs remotely on a schedule.' },
  { dock: 3, room: 'Claude Code', why: 'Reads local rules and memory.' },
  { dock: 3, room: 'Claude Code', why: 'Built for diffs and version control.' },
];

const SCENES = {
  'three-rooms-reach': {
    holds: [2400, 2600, 2700, 2900],
    render({ beat, p, t, g, ctx, col, moving }) {
      const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 280) : 1;

      const drawRipples = (ox, oy, color, count, radiusBase, phase, spread) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        for (let i = 0; i < count; i++) {
          const u = ((phase + i / count) % 1);
          const r = radiusBase + u * spread;
          ctx.globalAlpha = (1 - u) * 0.6;
          ctx.beginPath();
          ctx.arc(ox, oy, r, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
        }
      };

      const d0 = g('desk0'), w0 = g('wall0');
      if (d0 && w0 && (beat === 0 || beat === 3)) {
        const hitX = w0.x + 1, hitY = w0.cy;
        const ox = d0.x + 18, oy = d0.y + 18;
        const dist = Math.max(12, hitX - ox);
        drawRipples(ox, oy, col('stop-1'), beat === 3 ? 2 : 3, 6, moving ? t / 1300 : 0.45, dist * 0.92);
        ctx.globalAlpha = 0.55 * (beat === 3 ? 0.7 : 0.4 + 0.6 * pulse);
        ctx.strokeStyle = col('stop-1');
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(hitX - 3, hitY, 10 + (moving ? (t / 1200 % 1) * 14 : 6), Math.PI * 0.6, Math.PI * 1.4);
        ctx.stroke();
      }

      const d1 = g('desk1'), s1 = g('slot1'), v1 = g('wall1');
      if (d1 && s1 && v1 && (beat === 1 || beat === 3)) {
        ctx.strokeStyle = col('stop-2');
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.35 + 0.45 * (beat === 3 ? 0.7 : pulse);
        ctx.beginPath();
        ctx.roundRect(s1.x - 3, s1.y - 3, s1.w + 6, s1.h + 6, 8);
        ctx.stroke();
        if (beat === 1) {
          const beam = ease(seg(p, 0.05, 0.65));
          const x = mix(d1.cx, s1.cx, beam), y = mix(d1.cy, s1.cy, beam);
          ctx.globalAlpha = 0.8;
          ctx.fillStyle = col('stop-2');
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = col('stop-2');
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.25 + 0.25 * pulse;
        ctx.beginPath();
        ctx.roundRect(v1.x - 4, v1.y - 4, v1.w + 8, v1.h + 8, 10);
        ctx.stroke();
      }

      const d2 = g('desk2');
      if (d2 && (beat === 2 || beat === 3)) {
        const ox = d2.x + 17, oy = d2.y + 34;
        for (let i = 0; i < 5; i++) {
          const pill = g('rp' + i);
          if (!pill) continue;
          const u = beat === 3 ? 0.65 : seg(p, 0.04 + i * 0.08, 0.55 + i * 0.08);
          ctx.strokeStyle = col('stop-7');
          ctx.lineWidth = 1.6;
          ctx.globalAlpha = 0.28 * u + 0.14 * pulse;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(pill.cx, pill.y);
          ctx.stroke();
          if (u > 0) {
            ctx.globalAlpha = 0.72 * (beat === 3 ? 0.6 : pulse);
            ctx.fillStyle = col('stop-7');
            ctx.beginPath();
            ctx.arc(mix(ox, pill.cx, moving ? ((t / 1100 + i * 0.2) % 1) : 1), mix(oy, pill.y, moving ? ((t / 1100 + i * 0.2) % 1) : 1), 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    },
  },

  'friday-task-router': {
    holds: [2500, 2500, 2500, 2500, 2700],
    render({ beat, p, t, g, ctx, col, say, fig, moving }) {
      const info = ROUTER_MAP[beat] || ROUTER_MAP[0];
      say('verdict-room', info.room);
      say('verdict-why', info.why);
      fig.querySelectorAll('.w1a-dock').forEach((el) => {
        const idx = +el.dataset.dockIdx;
        el.classList.toggle('is-active', idx === info.dock);
        el.classList.toggle('is-unused', idx > info.dock);
      });

      const src = g('task' + beat), dst = g('dock' + info.dock);
      if (!src || !dst) return;
      const sideBySide = dst.y < src.y + src.h && dst.x > src.x + src.w - 8;
      const p0 = sideBySide ? { x: src.x + src.w, y: src.cy } : { x: src.x + src.w, y: src.cy };
      const p1 = sideBySide ? { x: dst.x, y: dst.cy } : { x: dst.x + dst.w, y: dst.cy };
      const railX = Math.min(ctx.canvas.width / (phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2)) - 6, Math.max(p0.x, p1.x) + 12);
      const cp = sideBySide
        ? { x: (p0.x + p1.x) / 2, y: Math.min(p0.y, p1.y) - 24 }
        : { x: railX, y: (p0.y + p1.y) / 2 };
      const accent = col(info.dock === 3 ? 'stop-7' : 'stop-1');

      ctx.save();
      ctx.strokeStyle = col('stop-2');
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = moving ? -(t / 28) : 0;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.quadraticCurveTo(cp.x, cp.y, p1.x, p1.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const travel = moving ? ease(seg(p, 0.04, 0.68)) : 1;
      for (let i = 4; i >= 0; i--) {
        const u = clamp(travel - i * 0.045);
        if (u <= 0) continue;
        const pt = quadPt(p0, cp, p1, u);
        ctx.globalAlpha = i === 0 ? 0.95 : 0.45 - i * 0.08;
        ctx.fillStyle = i === 0 ? accent : col('stop-2');
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, i === 0 ? 6.5 : 4.5 - i * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (travel >= 0.98) {
        const ring = moving ? (seg(p, 0.68, 1) || (t / 900) % 1) : 0.35;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = (1 - ring) * 0.85;
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, 7 + ring * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
  },

  'rulebook-diet': {
    holds: [2400, 2500, 2700, 3000],
    render({ beat, p, t, g, ctx, col, put, say, moving }) {
      const labels = [
        ['26.8 KB', 'Before December 15, 2026 trim'],
        ['3 dead cut', '3 retired processes removed'],
        ['14 dupes merged', '14 duplicated rules: 0 left'],
        ['6.2 KB', 'Under the 7,000 B warning line'],
      ];
      say('kb', labels[beat][0]);
      say('kb-sub', labels[beat][1]);

      const deadShow = beat === 0 ? 1 : beat === 1 ? 1 - ease(seg(p, 0.2, 0.9)) : 0;
      const dupeShow = beat < 2 ? 1 : beat === 2 ? 1 - ease(seg(p, 0.25, 0.9)) : 0;
      const refShow = beat < 3 ? 1 : 1 - ease(seg(p, 0.12, 0.68));
      put('dead-h', deadShow);
      put('dead-o', deadShow);
      put('dead-x', (1 - deadShow) * 32 + 'px');
      put('dead-s', mix(0.92, 1, deadShow));
      put('dupe-h', dupeShow);
      put('dupe-o', dupeShow);
      put('dupe-y', (1 - dupeShow) * 18 + 'px');
      put('dupe-s', mix(0.88, 1, dupeShow));
      put('ref-h', refShow);
      put('ref-o', refShow);
      put('ref-x', (1 - refShow) * 34 + 'px');

      const cap = g('capline'), core = g('core');
      if (beat === 0 && cap) {
        const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 240) : 0.7;
        ctx.fillStyle = col('stop-7');
        ctx.globalAlpha = 0.08 + 0.08 * pulse;
        ctx.fillRect(cap.x, Math.max(0, cap.y - 68), cap.w, 68);
        ctx.globalAlpha = 0.7 * pulse;
        ctx.strokeStyle = col('stop-7');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cap.x, cap.y);
        ctx.lineTo(cap.x + cap.w, cap.y);
        ctx.stroke();
      } else if (beat === 1 && core) {
        const base = g('dead', true) || core;
        for (let i = 0; i < 3; i++) {
          const u = moving ? seg(p, 0.08 + i * 0.12, 0.86 + i * 0.04) : 0.65;
          if (u <= 0 || u >= 1) continue;
          const x = base.x + base.w * 0.18 + i * 44 + u * (38 + i * 18);
          const y = base.cy - 18 - u * (14 + i * 12);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(u * (i % 2 ? 0.18 : -0.14));
          ctx.globalAlpha = (1 - u) * 0.9;
          ctx.fillStyle = col('surface');
          ctx.strokeStyle = col('blocked');
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(-22, -9, 44, 18, 5);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-14, 0);
          ctx.lineTo(14, 0);
          ctx.stroke();
          ctx.restore();
        }
      } else if (beat === 2 && core) {
        const dupe = g('dupes', true) || core;
        for (let i = 0; i < 4; i++) {
          const sx = dupe.x + (dupe.w * (i + 1)) / 5;
          const sy = dupe.y - 10;
          const u = moving ? ease(seg(p, 0.06 + i * 0.08, 0.72 + i * 0.05)) : 1;
          ctx.strokeStyle = col('stop-2');
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(mix(sx, core.cx, 0.5), sy - 20, core.cx, core.y + 8);
          ctx.stroke();
          const pt = quadPt({ x: sx, y: sy }, { x: mix(sx, core.cx, 0.5), y: sy - 20 }, { x: core.cx, y: core.y + 8 }, u);
          ctx.fillStyle = col('verified');
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (beat === 3 && core) {
        for (let i = 0; i < 3; i++) {
          const doc = g('doc' + i);
          if (!doc) continue;
          const p0 = { x: core.x + core.w, y: core.cy };
          const p1 = { x: doc.x, y: doc.cy };
          let c1 = { x: (p0.x + p1.x) / 2, y: p0.y }, c2 = { x: (p0.x + p1.x) / 2, y: p1.y };
          if (doc.y > core.y + core.h + 10 && doc.x < core.x + core.w * 0.8) {
            const gutter = Math.max(6, Math.min(core.x, doc.x) - 10);
            p0.x = core.x;
            p0.y = core.cy;
            p1.x = doc.x;
            p1.y = doc.cy;
            c1 = { x: gutter, y: p0.y };
            c2 = { x: gutter, y: p1.y };
          }
          ctx.strokeStyle = col('stop-2');
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p1.x, p1.y);
          ctx.stroke();
          const u = moving ? (t / 1400 + i * 0.33) % 1 : 0.92;
          const pt = cubicPt(p0, c1, c2, p1, u);
          ctx.fillStyle = col('stop-2');
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
  },

  'layer-stack-by-tool': {
    holds: [2500, 2600, 2600, 2800],
    render({ beat, p, t, g, ctx, col, put, say, moving }) {
      const meta = [
        { pill: 'Concatenated chain', s: ['Loaded', 'Loaded', 'Closest wins'], cap: 'Chain grows with depth', bloat: 64, bo: 0.25, slim: 48 },
        { pill: '@AGENTS.md import', s: ['Loaded', 'Via @import', 'Closest wins'], cap: 'Lazy docs stay off startup', bloat: 56, bo: 0.2, slim: 30 },
        { pill: 'Root only', s: ['Loaded', 'Loaded', 'Skipped'], cap: 'Nested card ignored', bloat: 42, bo: 0.15, slim: 26 },
        { pill: 'Capacity check', s: ['Loaded', 'Loaded', 'Watch 32 KiB'], cap: 'Bloat nears 32 KiB ceiling', bloat: 94, bo: 0.85, slim: 32 },
      ][beat];
      say('mode-pill', meta.pill);
      say('s0', meta.s[0]);
      say('s1', meta.s[1]);
      say('s2', meta.s[2]);
      say('cap-label', meta.cap);
      put('cap-bloat', (beat === 3 && moving ? mix(74, 96, ease(seg(p, 0.08, 0.82))) : meta.bloat) + '%');
      put('cap-bo', meta.bo);
      put('cap-slim', meta.slim + '%');

      for (let i = 0; i < 3; i++) {
        const card = g('card' + i), slot = g('tslot' + i);
        if (!card || !slot) continue;
        const sideBySide = slot.x > card.x + card.w * 0.4;
        const p0 = sideBySide ? { x: card.x + card.w, y: card.cy } : { x: card.x + card.w, y: card.cy };
        const p1 = sideBySide ? { x: slot.x, y: slot.cy } : { x: slot.x + slot.w, y: slot.cy };
        const railX = Math.min(ctx.canvas.width / (phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2)) - 5, Math.max(p0.x, p1.x) + 12);
        const m = (p0.x + p1.x) / 2;
        const c1 = sideBySide ? { x: m, y: p0.y } : { x: railX, y: p0.y };
        const c2 = sideBySide ? { x: m, y: p1.y } : { x: railX, y: p1.y };
        const skipped = beat === 2 && i === 2;
        const stopAt = skipped ? 0.5 : 1;
        const color = skipped ? col('blocked') : beat === 1 && i === 1 ? col('stop-3') : col('stop-2');

        ctx.strokeStyle = color;
        ctx.lineWidth = skipped ? 2.5 : 2.2;
        ctx.globalAlpha = skipped ? 0.85 : 0.65;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        if (skipped) {
          const mid = cubicPt(p0, c1, c2, p1, stopAt);
          ctx.lineTo(mid.x, mid.y);
          ctx.stroke();
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(mid.x - 7, mid.y - 7);
          ctx.lineTo(mid.x + 7, mid.y + 7);
          ctx.moveTo(mid.x + 7, mid.y - 7);
          ctx.lineTo(mid.x - 7, mid.y + 7);
          ctx.stroke();
        } else {
          ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p1.x, p1.y);
          ctx.stroke();
          const u = moving ? (t / 1300 + i * 0.28) % 1 : 0.88;
          const pt = cubicPt(p0, c1, c2, p1, u);
          ctx.fillStyle = color;
          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (beat === 1) {
        const tray = g('tray');
        for (let i = 0; i < 2; i++) {
          const chip = g('lazy' + i);
          if (!chip || !tray) continue;
          ctx.save();
          ctx.strokeStyle = col('stop-2');
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 5]);
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.moveTo(chip.x + chip.w, chip.cy);
          ctx.lineTo(tray.x, tray.y + tray.h - 24 - i * 16);
          ctx.stroke();
          ctx.restore();
        }
      } else if (beat === 3) {
        const meter = g('meter');
        if (meter) {
          const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 220) : 0.7;
          ctx.strokeStyle = col('stop-7');
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.25 + 0.45 * pulse;
          ctx.beginPath();
          ctx.roundRect(meter.x - 2, meter.y - 2, meter.w + 4, meter.h + 4, 10);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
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
  const stageBtns = [...fig.querySelectorAll('[data-stage-jump]')];
  const css = getComputedStyle(fig), colors = {};
  let boxes = {}, beat = 0, elapsed = 0, last = 0, drawn = 0, raf = 0, seen = false, paused = false, clock = 0;

  const s = {
    fig, ctx,
    col: (k) => (colors[k] ||= css.getPropertyValue('--ds-' + k).trim()),
    g: (k, live) => (live || !boxes[k] ? (boxes[k] = at($(`[data-pt="${k}"]`), tilt)) : boxes[k]),
    put: (k, v) => fig.style.setProperty('--ds-w1a-' + k, v),
    say: (k, v) => { const el = $(`[data-w1a="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    s.beat = beat;
    s.p = clamp(elapsed / def.holds[beat]);
    s.t = clock;
    s.moving = run;
    s.root = at(tilt.querySelector('[class^="w1a-"]'), tilt);
    def.render(s);
    ctx.globalAlpha = 1;
    fig.style.setProperty('--ds-progress', s.p);
  }

  function size() {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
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
    beats.forEach((b, k) => {
      if (k === i) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    stageBtns.forEach((b) => {
      if (+b.dataset.stageJump === i) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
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
  fig.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b || !fig.contains(b)) return;
    const target = +b.dataset.jump;
    if (Number.isNaN(target) || target < 0 || target >= beats.length) return;
    show(target, !running());
    paint(running());
  });
  play.addEventListener('click', () => { paused = !paused; sync(); });

  if (fine.matches) {
    tilt.addEventListener('pointermove', (e) => {
      if (still.matches) return;
      const r = tilt.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tilt.style.setProperty('--ds-rx', ((0.5 - py) * 4.4).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-ry', ((px - 0.5) * 5.2).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-mx', (px * 100).toFixed(1) + '%');
      tilt.style.setProperty('--ds-my', (py * 100).toFixed(1) + '%');
      tilt.classList.add('is-tilted');
    });
    tilt.addEventListener('pointerleave', () => {
      tilt.classList.remove('is-tilted');
      tilt.style.removeProperty('--ds-rx');
      tilt.style.removeProperty('--ds-ry');
      tilt.style.removeProperty('--ds-mx');
      tilt.style.removeProperty('--ds-my');
    });
  }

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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w1a"]').forEach(start);
