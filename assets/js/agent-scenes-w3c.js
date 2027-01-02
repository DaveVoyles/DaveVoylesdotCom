// Wave w3c: crying-wolf-and-watchdog-load, four-pre-night-brake-drills (Stop 8).
// Pure function of (beat, p); guards missing/zero-size nodes against NaN draws.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 640px)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2);
const mix = (a, b, u) => a + (b - a) * u;
const PI2 = Math.PI * 2;

function at(el, root) {
  if (!el || !root) return null;
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft; y += n.offsetTop;
    const p = n.offsetParent;
    if (p && p !== root) { x += p.clientLeft || 0; y += p.clientTop || 0; }
  }
  const w = el.offsetWidth, h = el.offsetHeight;
  return w && h ? { x, y, w, h, cx: x + w / 2, cy: y + h / 2 } : null;
}

const quadPt = (p0, p1, p2, u) => {
  const m = 1 - u;
  return { x: m * m * p0.x + 2 * m * u * p1.x + u * u * p2.x, y: m * m * p0.y + 2 * m * u * p1.y + u * u * p2.y };
};

function strokeBox(ctx, b, pad, r, color, a, lw = 2.5, dash = null) {
  if (!b || a <= 0.01) return;
  const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  ctx.stroke(); ctx.restore();
}

function sparks(ctx, x, y, u, color, n = 6, spread = 16) {
  if (u <= 0 || u >= 1) return;
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = (1 - u) * 0.9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI2 + 0.35, d = 4 + u * spread;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.2, 2.8 * (1 - u)), 0, PI2); ctx.fill();
  }
  ctx.restore();
}

function packetLane(ctx, pts, u, color, lw = 2.4, dash = [5, 4], dotR = 4.2) {
  if (pts.length < 2) return;
  const lens = []; let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lens.push(d); total += d;
  }
  if (total < 1) return;
  ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.72; ctx.lineWidth = lw; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke(); ctx.setLineDash([]);
  let rem = clamp(u) * total, tip = pts[pts.length - 1];
  for (let i = 0; i < lens.length; i++) {
    if (rem <= lens[i] || i === lens.length - 1) {
      const f = lens[i] ? clamp(rem / lens[i]) : 0;
      tip = { x: mix(pts[i].x, pts[i + 1].x, f), y: mix(pts[i].y, pts[i + 1].y, f) };
      break;
    }
    rem -= lens[i];
  }
  ctx.globalAlpha = 1; ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(tip.x, tip.y, dotR, 0, PI2); ctx.fill(); ctx.restore();
}

const SCENES = {
  'crying-wolf-and-watchdog-load': {
    holds: [2600, 2700, 2800, 3000],
    render({ beat, p, g, ctx, col, put, say, fig, tiltW, moving }) {
      const boardCard = g('boardCard'), dogCard = g('dogCard');
      const fakeRow = g('fakeRow'), realRow = g('realRow'), scratch = g('scratchBox');
      const sparkWrap = g('sparkWrap'), loadTrack = g('loadTrack');
      const bars = [...fig.querySelectorAll('.w3c-spark-bar')];
      const rules = [...fig.querySelectorAll('.w3c-rule-chip')];
      if (!boardCard || !dogCard) return;

      const cStop = col('stop-8'), cVer = col('verified'), cBad = col('blocked');
      const ph = moving ? p : 0.72;
      const u = moving ? ease(seg(ph, 0.04, 0.85)) : 1;

      if (beat === 0) {
        const fakeCount = Math.round(mix(180, 1059, u));
        put('fake-w', mix(18, 75, u).toFixed(1) + '%');
        put('real-w', '25%');
        put('ttl-w', '100%');
        put('real-o', '1');
        put('load-w', '38%');
        say('boardPill', 'NOISE FLOOD');
        say('boardNum', fakeCount.toLocaleString());
        say('boardSub', '~3/4 of warnings are tests');
        say('boardMixLbl', '1,059 fake ≈ 3/4 of warnings');
        say('fakeTag', `${fakeCount.toLocaleString()} FAKE`);
        say('realTag', 'OPEN');
        say('scratchTag', 'BYPASSED');
        say('dogPill', 'IDLE CHECK');
        say('dogNum', '28 / 19m');
        say('dogSub', 'Dec 21 baseline before storm');
        say('loadRead', 'load 21–30 at 1:04 AM');
        bars.forEach((b, i) => { b.classList.toggle('is-calm', true); b.style.opacity = i < 4 ? '0.6' : '0.25'; });
        rules.forEach((r) => { r.dataset.ok = '0'; });

        if (fakeRow) {
          strokeBox(ctx, fakeRow, 2 + Math.sin(ph * PI2) * 1.5, 9, cBad, 0.55 + 0.3 * Math.sin(ph * PI2), 2.2);
          // Traffic dots pulsing along left outer gutter into the live fake-alert row
          const gx = Math.max(6, boardCard.x - 10);
          for (let i = 0; i < 3; i++) {
            const du = (ph * 1.2 + i * 0.33) % 1;
            const py = mix(boardCard.y + 20, fakeRow.cy, du);
            ctx.save(); ctx.fillStyle = cBad; ctx.globalAlpha = 0.35 + 0.6 * Math.sin(du * Math.PI);
            ctx.beginPath(); ctx.arc(gx, py, 3.6, 0, PI2); ctx.fill(); ctx.restore();
          }
        }
      } else if (beat === 1) {
        const hrs = Math.round(mix(0, 24, u));
        const gone = hrs >= 24;
        put('fake-w', '75%');
        put('real-w', '25%');
        put('ttl-w', Math.max(0, 100 - u * 100).toFixed(1) + '%');
        put('real-o', mix(1, 0.42, seg(ph, 0.45, 0.92)).toFixed(2));
        put('load-w', '44%');
        say('boardPill', gone ? 'LOOKS HEALED' : '24H TIMER');
        say('boardNum', '1,059');
        say('boardSub', gone ? 'Expired with zero fix' : `Auto-expires in ${24 - hrs}h`);
        say('boardMixLbl', '1,059 fake ≈ 3/4 of warnings');
        say('fakeTag', '1,059 FAKE');
        say('realTag', gone ? 'EXPIRED · 24H' : `${hrs}H / 24H`);
        say('scratchTag', 'NOT ISOLATED');
        say('dogPill', 'QUIET NOW');
        say('dogNum', '28 / 19m');
        say('dogSub', 'Next: Dec 21 load spike');
        say('loadRead', 'load rising → 21–30');
        bars.forEach((b, i) => { b.classList.toggle('is-calm', true); b.style.opacity = i < 6 ? '0.45' : '0.2'; });
        rules.forEach((r) => { r.dataset.ok = '0'; });

        if (realRow) {
          strokeBox(ctx, realRow, 2.5, 9, gone ? cVer : cStop, 0.45 + 0.4 * Math.sin(ph * PI2), 2.2, [5, 4]);
          if (moving && ph > 0.72) sparks(ctx, realRow.x + realRow.w - 10, realRow.cy, seg(ph, 0.72, 1), cStop, 5, 14);
        }
      } else if (beat === 2) {
        const restarts = Math.round(mix(1, 28, u));
        const loadNow = mix(14, 29, u);
        put('fake-w', '75%');
        put('real-w', '25%');
        put('ttl-w', '0%');
        put('real-o', '0.55');
        put('load-w', mix(48, 96, u).toFixed(1) + '%');
        say('boardPill', 'BLIND SPOT');
        say('boardNum', '1,059');
        say('boardSub', 'Dec 24 warning noise');
        say('boardMixLbl', '1,059 fake ≈ 3/4 of warnings');
        say('fakeTag', '1,059 FAKE');
        say('realTag', 'EXPIRED · 24H');
        say('scratchTag', 'NOT ISOLATED');
        say('dogPill', 'RESTART STORM');
        say('dogNum', `${restarts} / 19m`);
        say('dogSub', 'Still-running apps restarted');
        say('loadRead', `load ${loadNow.toFixed(0)} (21–30 range)`);
        const lit = Math.max(1, Math.round(u * bars.length));
        bars.forEach((b, i) => {
          b.classList.toggle('is-calm', false);
          b.style.opacity = i < lit ? '0.95' : '0.18';
        });
        rules.forEach((r) => { r.dataset.ok = '0'; });

        if (sparkWrap) {
          const sp = 0.5 + 0.4 * Math.sin(ph * PI2 * 2);
          strokeBox(ctx, sparkWrap, 2, 9, cBad, sp, 2.2);
          const rx = Math.min(tiltW - 6, dogCard.x + dogCard.w + 8);
          const pu = (ph * 1.6) % 1;
          ctx.save(); ctx.strokeStyle = cBad; ctx.globalAlpha = 0.65; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(rx, dogCard.y + 18); ctx.lineTo(rx, sparkWrap.y + sparkWrap.h); ctx.stroke();
          ctx.setLineDash([]); ctx.fillStyle = cBad;
          ctx.beginPath(); ctx.arc(rx, mix(sparkWrap.y + sparkWrap.h, dogCard.y + 18, pu), 4, 0, PI2); ctx.fill(); ctx.restore();
        }
        if (loadTrack) strokeBox(ctx, loadTrack, 2, 10, cStop, 0.55 + 0.35 * Math.sin(ph * PI2), 1.8);
      } else {
        put('fake-w', '0%');
        put('real-w', '0%');
        put('ttl-w', '100%');
        put('real-o', '1');
        put('load-w', '62%');
        say('boardPill', 'STICKY + ISOLATED');
        say('boardNum', '0 fake');
        say('boardSub', '5 test jobs on scratch board');
        say('boardMixLbl', 'After fix: 0 fake on live board (5 test jobs isolated)');
        say('fakeTag', 'OFF BOARD');
        say('realTag', 'STICKY · ×N');
        say('scratchTag', '5 JOBS MOVED');
        say('dogPill', '>2× CPU GUARD');
        say('dogNum', '28 / 19m');
        say('dogSub', 'Fixed: quiet notice, 3/hr alert');
        say('loadRead', '>2× CPU pauses running apps');
        bars.forEach((b, i) => {
          b.classList.toggle('is-calm', true);
          b.style.opacity = i % 3 === 0 ? '0.68' : '0.32';
        });
        rules.forEach((r) => { r.dataset.ok = '1'; });

        if (fakeRow && scratch) {
          const sx = Math.max(8, boardCard.x - 10);
          packetLane(ctx, [
            { x: fakeRow.x, y: fakeRow.cy },
            { x: sx, y: fakeRow.cy },
            { x: sx, y: scratch.cy },
            { x: scratch.x, y: scratch.cy },
          ], (ph * 1.15) % 1, cVer, 2.2, [5, 4], 4);
        }
        if (realRow) strokeBox(ctx, realRow, 2, 9, cVer, 0.45 + 0.35 * Math.sin(ph * PI2), 2.1);
        const rx = Math.min(tiltW - 6, dogCard.x + dogCard.w + 8);
        if (sparkWrap) {
          strokeBox(ctx, dogCard, 2 + (moving ? Math.sin(ph * PI2) * 1.5 : 1), 15, cVer, 0.52, 2);
          ctx.save(); ctx.fillStyle = cVer; ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.arc(rx, mix(dogCard.y + 16, dogCard.y + dogCard.h - 16, (ph * 0.9) % 1), 3.6, 0, PI2); ctx.fill(); ctx.restore();
        }
      }
    },
  },

  'four-pre-night-brake-drills': {
    holds: [2400, 2500, 2800, 2900],
    render({ beat, p, g, ctx, col, put, say, moving }) {
      const budget = g('budgetStrip');
      const tiles = [0, 1, 2, 3].map((i) => g('tile' + i)).filter(Boolean);
      const audit = g('auditCard');
      const routes = [0, 1, 2, 3].map((i) => g('route' + i)).filter(Boolean);
      if (tiles.length < 4 || !audit) return;

      const cStop = col('stop-8'), cVer = col('verified'), cBad = col('blocked');
      const ph = moving ? p : 1;
      const u = ease(seg(ph, 0.05, 0.8));

      // Default finished watch positions
      const t0 = beat === 0 ? Math.round(mix(0, 7, u)) : 7;
      const t1 = beat === 1 ? Math.round(mix(0, 13, u)) : 13;
      const isDec1 = beat === 2 ? ph > 0.48 : true;
      const t3 = beat === 2 ? (isDec1 ? Math.round(mix(0, 10, seg(ph, 0.48, 0.92))) : Math.round(mix(0, 21, seg(ph, 0.05, 0.45)))) : 10;

      put('w0', ((t0 / 12) * 100).toFixed(1));
      put('w1', ((t1 / 16) * 100).toFixed(1));
      put('w3', ((t3 / 24) * 100).toFixed(1));
      put('tok-w', beat === 2 ? (isDec1 ? mix(20, 98, seg(ph, 0.48, 0.9)).toFixed(1) : mix(15, 95, seg(ph, 0.05, 0.44)).toFixed(1)) + '%' : '98%');

      say('w0Num', `${t0}s`);
      say('w1Num', `${t1}s`);
      say('w3Num', `${t3}s`);
      say('tokRunLbl', beat === 2 && !isDec1 ? 'Nov 30 drill · 21s' : 'Dec 1 re-drill · 10s');
      say('tokCountLbl', beat === 2 && !isDec1 ? '37,323 vs 1,000 cap' : '38,318 charged vs 1,000 cap');
      say('auditPill', beat === 3 ? 'NOT VERIFIED' : '4 ROUTES OPEN');

      if (budget) {
        const bx = mix(budget.x + 8, budget.x + budget.w - 8, (ph * 0.85) % 1);
        ctx.save(); ctx.fillStyle = cStop; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.arc(bx, budget.y + budget.h - 2, 3, 0, PI2); ctx.fill(); ctx.restore();
      }

      if (beat === 0) {
        const pad = 2 + (moving ? Math.sin(ph * PI2) * 2 : 1);
        strokeBox(ctx, tiles[0], pad, 16, cVer, 0.75, 2.4);
        if (budget) {
          const ctrl = { x: Math.max(4, tiles[0].x - 10), y: (budget.y + budget.h + tiles[0].y) / 2 };
          const pt = quadPt({ x: budget.x + 12, y: budget.y + budget.h }, ctrl, { x: tiles[0].x + 12, y: tiles[0].y }, u);
          ctx.save(); ctx.strokeStyle = cVer; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(budget.x + 12, budget.y + budget.h); ctx.quadraticCurveTo(ctrl.x, ctrl.y, tiles[0].x + 12, tiles[0].y); ctx.stroke();
          ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.fillStyle = cVer;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 4, 0, PI2); ctx.fill(); ctx.restore();
        }
        if (moving && ph > 0.78) sparks(ctx, tiles[0].x + tiles[0].w - 10, tiles[0].y + 10, seg(ph, 0.78, 1), cVer, 5, 13);
      } else if (beat === 1) {
        const pad = 2 + (moving ? Math.sin(ph * PI2) * 2 : 1);
        strokeBox(ctx, tiles[1], pad, 16, cVer, 0.75, 2.4);
        const topY = Math.max(6, tiles[1].y - 10);
        packetLane(ctx, [
          { x: tiles[1].x + 12, y: topY },
          { x: tiles[1].x + tiles[1].w - 12, y: topY },
        ], u, cVer, 2.2, [5, 4], 4.2);
        if (moving && ph > 0.78) sparks(ctx, tiles[1].x + tiles[1].w - 10, tiles[1].y + 10, seg(ph, 0.78, 1), cVer, 5, 13);
      } else if (beat === 2) {
        strokeBox(ctx, tiles[2], 2, 16, cStop, 0.35 + 0.25 * Math.sin(ph * PI2), 1.8, [5, 4]);
        strokeBox(ctx, tiles[3], 2 + (moving ? Math.sin(ph * PI2 * 2) * 1.5 : 1), 16, isDec1 ? cVer : cBad, 0.8, 2.5);
        if (moving && ((ph > 0.4 && ph < 0.52) || ph > 0.88)) {
          sparks(ctx, tiles[3].x + tiles[3].w - 12, tiles[3].y + 12, ph > 0.88 ? seg(ph, 0.88, 1) : seg(ph, 0.4, 0.52), cStop, 6, 15);
        }
      } else {
        strokeBox(ctx, audit, 2 + (moving ? Math.sin(ph * PI2) * 1.5 : 1), 16, cStop, 0.8, 2.4, [6, 4]);
        routes.forEach((r, i) => {
          const ru = (ph * 1.25 + i * 0.22) % 1;
          strokeBox(ctx, r, 1.5, 9, cStop, 0.25 + 0.55 * Math.sin(ru * Math.PI), 1.6);
          packetLane(ctx, [
            { x: r.x + 8, y: r.y + r.h + 6 },
            { x: r.x + r.w - 8, y: r.y + r.h + 6 },
          ], ru, cStop, 1.8, [4, 4], 2.8);
        });
      }
    },
  },
};

function start(fig) {
  const def = SCENES[fig.dataset.agentScene];
  if (!def) return;
  const $ = (q) => fig.querySelector(q);
  const tilt = $('.as-tilt'), canvas = $('.as-canvas'), ctx = canvas?.getContext('2d'), play = $('.as-play'), bar = $('.as-bar');
  if (!tilt || !canvas || !ctx || !play || !bar) return;
  const beats = [...bar.querySelectorAll('.as-beat')];
  const stageJumps = [...fig.querySelectorAll('[data-stage-jump]')];
  const css = getComputedStyle(fig), colors = {};
  let boxes = {}, beat = 0, elapsed = 0, last = 0, drawn = 0, raf = 0, seen = false, paused = false, clock = 0;

  const s = {
    fig, ctx, $,
    col: (k) => (colors[k] ||= css.getPropertyValue('--ds-' + k).trim()),
    g: (k, live) => (live || boxes[k] === undefined ? (boxes[k] = at($(`[data-pt="${k}"]`), tilt)) : boxes[k]),
    put: (k, v) => fig.style.setProperty('--ds-w3c-' + k, v),
    say: (k, v) => { const el = $(`[data-w3c="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    s.beat = beat; s.p = clamp(elapsed / def.holds[beat]); s.t = clock; s.moving = run; s.tiltW = tilt.clientWidth;
    def.render(s);
    ctx.globalAlpha = 1;
    fig.style.setProperty('--ds-progress', s.p);
  }
  function size() {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    const d = phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2);
    canvas.width = tilt.clientWidth * d; canvas.height = tilt.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0); boxes = {};
  }
  function show(i, done) {
    beat = i; elapsed = done ? def.holds[i] : 0; fig.dataset.beat = i; boxes = {};
    beats.forEach((b, k) => {
      if (k === i) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    stageJumps.forEach((b) => {
      if (+b.dataset.stageJump === i) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }
  const running = () => seen && !paused && !still.matches && !document.hidden;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (phone.matches && now - drawn < 30) return;
    drawn = now;
    const dt = Math.min(now - last, 80); last = now; clock += dt; elapsed += dt;
    if (elapsed >= def.holds[beat]) show((beat + 1) % beats.length);
    paint(true);
  }
  function sync() {
    const run = running(); cancelAnimationFrame(raf);
    fig.classList.toggle('is-paused', !run); play.textContent = paused ? 'Play' : 'Pause';
    if (!run) return;
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function reset() {
    fig.classList.add('is-live'); play.hidden = still.matches;
    size(); show(still.matches ? beats.length - 1 : 0, still.matches); paint(false); sync();
  }

  bar.hidden = false;
  fig.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b || !fig.contains(b)) return;
    const idx = +b.dataset.jump;
    if (!Number.isNaN(idx) && idx >= 0 && idx < beats.length) { show(idx, !running()); paint(running()); }
  });
  play.addEventListener('click', () => { paused = !paused; sync(); });

  if (fine.matches) {
    tilt.addEventListener('pointermove', (e) => {
      if (still.matches) return;
      const r = tilt.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = clamp((e.clientX - r.left) / r.width), py = clamp((e.clientY - r.top) / r.height);
      tilt.style.setProperty('--ds-rx', ((0.5 - py) * 4.4).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-ry', ((px - 0.5) * 5.2).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-mx', (px * 100).toFixed(1) + '%');
      tilt.style.setProperty('--ds-my', (py * 100).toFixed(1) + '%');
      tilt.classList.add('is-tilted');
    });
    tilt.addEventListener('pointerleave', () => {
      tilt.classList.remove('is-tilted');
      ['--ds-rx', '--ds-ry', '--ds-mx', '--ds-my'].forEach((k) => tilt.style.removeProperty(k));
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w3c"]').forEach(start);
