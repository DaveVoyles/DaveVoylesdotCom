// Wave w2a: demo-capture-replay, earn-the-schedule, log-file-to-brief, rule-obedience-ladder.
// Every frame is a pure function of (beat, p), so jumps, pause, and reduced
// motion all land on the exact same settled frame.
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

function canvasW(ctx) {
  const d = phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2);
  return ctx.canvas.width / d;
}

function routePts(src, dst, ctx, railPad = 10) {
  const sideBySide = dst.y < src.y + src.h && dst.x > src.x + src.w - 8;
  if (sideBySide) {
    const p0 = { x: src.x + src.w, y: src.cy };
    const p1 = { x: dst.x, y: dst.cy };
    const mx = (p0.x + p1.x) / 2;
    return { sideBySide, p0, c1: { x: mx, y: p0.y }, c2: { x: mx, y: p1.y }, p1 };
  }
  const railX = Math.min(canvasW(ctx) - 6, Math.max(src.x + src.w, dst.x + dst.w) + railPad);
  const p0 = { x: src.x + src.w, y: src.cy };
  const p1 = { x: dst.x + dst.w, y: dst.cy };
  return { sideBySide, p0, c1: { x: railX, y: p0.y }, c2: { x: railX, y: p1.y }, p1 };
}

function drawPulse(ctx, pt, r, color, alpha = 0.9) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawRing(ctx, x, y, r, color, alpha = 0.7, lw = 2.2) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

function drawGlowRect(ctx, box, color, alpha = 0.75, pad = 2, r = 10, lw = 2.4) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.roundRect(box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2, r);
  ctx.stroke();
}

function polyPt(pts, u) {
  let total = 0;
  const lens = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lens.push(d);
    total += d;
  }
  let target = clamp(u) * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const f = lens[i] ? target / lens[i] : 0;
      return { x: mix(pts[i].x, pts[i + 1].x, f), y: mix(pts[i].y, pts[i + 1].y, f) };
    }
    target -= lens[i];
  }
  return pts[pts.length - 1];
}

function strokeRoundedPoly(ctx, pts, radius = 8) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    ctx.arcTo(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, radius);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
}

function drawX(ctx, x, y, s, color, alpha = 0.9) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
}

const SCENES = {
  'demo-capture-replay': {
    holds: [2500, 2600, 2700, 2900],
    render({ beat, p, t, g, ctx, col, say, fig, moving }) {
      const verdicts = [
        'Wrong links throw errors or open August draft charts.',
        'Live walkthrough pins My Team Overview and saves 2 reference frames.',
        '5-step recipe verifies the team header before reading a single row.',
        'Brief card ships; Submit Lineup stays padlocked behind glass.',
      ];
      say('path-verdict', verdicts[beat]);

      fig.querySelectorAll('.w2a-rstep').forEach((el, idx) => {
        el.classList.toggle('is-hot', beat === 2 ? idx <= Math.floor(seg(p, 0, 0.85) * 4) : beat === 1 && idx <= 2);
        el.classList.toggle('is-guard', beat === 3 && (idx === 1 || idx === 4));
      });

      const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 260) : 0.85;
      const origin = g('origin');
      const d0 = g('dead0'), d1 = g('dead1'), live = g('livePath');
      const r0 = g('r0'), r1 = g('r1'), r4 = g('r4');
      const brief = g('briefOut'), lock = g('submitLock');

      if (beat === 0 && origin) {
        [d0, d1].forEach((dst, i) => {
          if (!dst) return;
          const p0 = { x: origin.x + 14, y: origin.y + origin.h };
          const p1 = { x: dst.x + 10, y: dst.cy };
          const cp = { x: Math.max(4, origin.x - 14 - i * 4), y: (p0.y + p1.y) / 2 };
          ctx.save();
          ctx.strokeStyle = col('blocked');
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.lineDashOffset = moving ? -(t / 30) : 0;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(cp.x, cp.y, p1.x, p1.y);
          ctx.stroke();
          ctx.setLineDash([]);
          const u = moving ? (t / 1150 + i * 0.45) % 1 : 0.96;
          drawPulse(ctx, quadPt(p0, cp, p1, u), 4.2, col('blocked'), 0.9);
          drawX(ctx, dst.x + dst.w - 14, dst.cy, 5.5, col('blocked'), 0.45 + 0.5 * pulse);
          drawRing(ctx, dst.x + dst.w - 14, dst.cy, 9 + (moving ? (t / 900 + i * 0.4) % 1 * 8 : 3), col('blocked'), 0.35 + 0.35 * pulse, 1.8);
          ctx.restore();
        });
      } else if (beat === 1 && live && r0) {
        const rt = routePts(live, r0, ctx, 12);
        ctx.save();
        ctx.strokeStyle = col('stop-1');
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(rt.p0.x, rt.p0.y);
        ctx.bezierCurveTo(rt.c1.x, rt.c1.y, rt.c2.x, rt.c2.y, rt.p1.x, rt.p1.y);
        ctx.stroke();
        const u = moving ? (t / 1150) % 1 : 0.88;
        drawPulse(ctx, cubicPt(rt.p0, rt.c1, rt.c2, rt.p1, u), 5, col('stop-1'), 0.95);
        // Camera corner ticks around captured route card
        const pad = 4, len = 12;
        ctx.strokeStyle = col('stop-1');
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.55 + 0.4 * pulse;
        const corners = [
          [live.x - pad, live.y - pad, 1, 1],
          [live.x + live.w + pad, live.y - pad, -1, 1],
          [live.x - pad, live.y + live.h + pad, 1, -1],
          [live.x + live.w + pad, live.y + live.h + pad, -1, -1],
        ];
        corners.forEach(([cx, cy, dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(cx + dx * len, cy);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx, cy + dy * len);
          ctx.stroke();
        });
        ctx.restore();
      } else if (beat === 2 && r0 && r4) {
        const xLine = r0.x + 13;
        const y0 = r0.cy, y1 = r4.cy;
        ctx.save();
        ctx.strokeStyle = col('stop-1');
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(xLine, y0);
        ctx.lineTo(xLine, y1);
        ctx.stroke();
        const u = moving ? ease(seg(p, 0.04, 0.92)) : 0.5;
        const py = mix(y0, y1, u);
        drawPulse(ctx, { x: xLine, y: py }, 6, col('stop-1'), 0.95);
        drawRing(ctx, xLine, py, 9 + 6 * pulse, col('stop-1'), 0.45 * pulse, 2);
        if (r1) {
          ctx.strokeStyle = col('verified');
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.45 + 0.4 * pulse;
          ctx.beginPath();
          ctx.roundRect(r1.x - 2, r1.y - 2, r1.w + 4, r1.h + 4, 8);
          ctx.stroke();
        }
        ctx.restore();
      } else if (beat === 3 && r4 && brief && lock) {
        // Green arc into read-only brief card
        const p0 = { x: r4.cx - 24, y: r4.y + r4.h };
        const p1 = { x: brief.cx, y: brief.y };
        const cp = { x: mix(p0.x, p1.x, 0.4), y: (p0.y + p1.y) / 2 };
        ctx.save();
        ctx.strokeStyle = col('verified');
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(cp.x, cp.y, p1.x, p1.y);
        ctx.stroke();
        const u = moving ? (t / 1200) % 1 : 0.92;
        drawPulse(ctx, quadPt(p0, cp, p1, u), 4.8, col('verified'), 0.95);
        drawGlowRect(ctx, brief, col('verified'), 0.4 + 0.45 * pulse, 2, 10, 2.4);

        // Blocked attempt hitting the glass padlock shield
        const sideBySide = lock.x > brief.x + brief.w - 8;
        ctx.strokeStyle = col('blocked');
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = moving ? -(t / 28) : 0;
        ctx.globalAlpha = 0.72;
        const bu = moving ? (t / 1000) % 1 : 0.8;
        const bounce = bu < 0.7 ? bu / 0.7 : 1 - (bu - 0.7) / 0.6;
        if (sideBySide) {
          const lp0 = { x: r4.cx + 28, y: r4.y + r4.h };
          const hit = { x: lock.cx, y: lock.y - 2 };
          ctx.beginPath();
          ctx.moveTo(lp0.x, lp0.y);
          ctx.lineTo(hit.x, hit.y);
          ctx.stroke();
          ctx.setLineDash([]);
          drawPulse(ctx, { x: mix(lp0.x, hit.x, bounce), y: mix(lp0.y, hit.y, bounce) }, 4, col('blocked'), 0.9);
          drawRing(ctx, hit.x, hit.y, 8 + 7 * pulse, col('blocked'), 0.4 + 0.4 * pulse, 2);
        } else {
          const railX = Math.min(canvasW(ctx) - 4, Math.max(r4.x + r4.w, brief.x + brief.w, lock.x + lock.w) + 7);
          const pts = [
            { x: r4.x + r4.w, y: r4.cy },
            { x: railX, y: r4.cy },
            { x: railX, y: lock.cy },
            { x: lock.x + lock.w, y: lock.cy },
          ];
          strokeRoundedPoly(ctx, pts, 7);
          ctx.setLineDash([]);
          drawPulse(ctx, polyPt(pts, bounce), 4, col('blocked'), 0.9);
          drawGlowRect(ctx, lock, col('blocked'), 0.35 + 0.4 * pulse, 2, 10, 2);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  },

  'earn-the-schedule': {
    holds: [2500, 2600, 2600, 2900],
    render({ beat, p, t, g, ctx, col, say, fig, moving }) {
      const meta = [
        { wk: '1/7 · Wednesday test', pill: 'On-demand', b: ['Armed', 'Armed', 'Armed'], v: 'Manual runs only until one quiet week passes.' },
        { wk: '7/7 · Clean week', pill: 'Gate earned', b: ['Armed', 'Armed', 'Armed'], v: 'Seven straight quiet checks unlock the pre-lock clock.' },
        { wk: 'Active · Pre-lock', pill: 'Scheduled', b: ['Armed', 'Armed', 'Armed'], v: 'Thu ~6 PM ET and Sun ~10 AM ET run read-only checks.' },
        { wk: 'Paused · Human alert', pill: 'Halted', b: ['Tripped', 'Armed', 'Armed'], v: 'Login wall trips the brake immediately; zero silent failures.' },
      ][beat];
      say('week-status', meta.wk);
      say('sched-pill', meta.pill);
      say('b0-state', meta.b[0]);
      say('b1-state', meta.b[1]);
      say('b2-state', meta.b[2]);
      say('sched-verdict', meta.v);

      fig.querySelectorAll('.w2a-day').forEach((el, i) => {
        const lit = beat === 0 ? i === 2 : beat === 1 ? i <= Math.floor(seg(p, 0.04, 0.88) * 6.99) : beat === 2 ? true : i < 5;
        el.classList.toggle('is-ok', lit && beat < 3);
        el.classList.toggle('is-warn', beat === 3 && i >= 5);
        const mk = el.querySelector('.w2a-day-mark');
        if (mk) mk.textContent = beat === 3 && i >= 5 ? '!' : lit ? '✓' : '·';
      });
      ['slotThu', 'slotSun'].forEach((k) => {
        const el = fig.querySelector(`[data-pt="${k}"]`);
        if (!el) return;
        el.classList.toggle('is-armed', beat === 2);
        el.classList.toggle('is-halted', beat === 3);
      });
      const brk0El = fig.querySelector('[data-pt="brk0"]');
      if (brk0El) brk0El.classList.toggle('is-tripped', beat === 3);

      const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 250) : 0.85;
      const s0 = g('stage0'), s1 = g('stage1'), s2 = g('stage2');
      const d0 = g('day0'), d6 = g('day6');
      const thu = g('slotThu'), sun = g('slotSun'), brk0 = g('brk0');

      const linkStages = (a, b, color, prog) => {
        if (!a || !b) return;
        const rt = routePts(a, b, ctx, 10);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.moveTo(rt.p0.x, rt.p0.y);
        ctx.bezierCurveTo(rt.c1.x, rt.c1.y, rt.c2.x, rt.c2.y, rt.p1.x, rt.p1.y);
        ctx.stroke();
        drawPulse(ctx, cubicPt(rt.p0, rt.c1, rt.c2, rt.p1, prog), 4.6, color, 0.95);
        ctx.restore();
      };

      if (beat === 0 && s0) {
        const d2 = g('day2');
        if (d2) {
          drawRing(ctx, d2.cx, d2.cy, 16 + 6 * pulse, col('verified'), 0.4 + 0.35 * pulse, 2);
          ctx.save();
          ctx.strokeStyle = col('stop-1');
          ctx.lineWidth = 2.2;
          ctx.setLineDash([4, 4]);
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.moveTo(s0.cx, s0.y + s0.h);
          ctx.lineTo(d2.cx, d2.y);
          ctx.stroke();
          ctx.restore();
        }
        drawRing(ctx, s0.x + s0.w - 14, s0.y + 14, 5 + 7 * pulse, col('stop-1'), 0.45 + 0.35 * pulse, 2);
      } else if (beat === 1 && s0 && s1 && d0 && d6) {
        const u = moving ? ease(seg(p, 0.06, 0.86)) : 1;
        linkStages(s0, s1, col('verified'), moving ? (t / 1200) % 1 : 0.9);
        const yBar = d0.y - 6;
        ctx.save();
        ctx.strokeStyle = col('line-strong');
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(d0.x, yBar);
        ctx.lineTo(d6.x + d6.w, yBar);
        ctx.stroke();
        ctx.strokeStyle = col('verified');
        ctx.beginPath();
        ctx.moveTo(d0.x, yBar);
        ctx.lineTo(mix(d0.x, d6.x + d6.w, u), yBar);
        ctx.stroke();
        drawPulse(ctx, { x: mix(d0.x, d6.x + d6.w, u), y: yBar }, 5, col('verified'), 0.95);
        ctx.restore();
      } else if (beat === 2 && s1 && s2) {
        linkStages(s1, s2, col('stop-1'), moving ? (t / 1100) % 1 : 0.9);
        [thu, sun].forEach((slot, i) => {
          if (!slot) return;
          ctx.save();
          ctx.strokeStyle = col('stop-1');
          ctx.lineWidth = 2.2;
          ctx.globalAlpha = 0.45 + 0.45 * pulse;
          ctx.beginPath();
          ctx.roundRect(slot.x - 2, slot.y - 2, slot.w + 4, slot.h + 4, 10);
          ctx.stroke();
          drawRing(ctx, slot.x + slot.w - 14, slot.y + 14, 4 + (moving ? ((t / 1000 + i * 0.45) % 1) * 9 : 4), col('stop-1'), 0.7, 2);
          ctx.restore();
        });
      } else if (beat === 3 && brk0) {
        ctx.save();
        drawGlowRect(ctx, brk0, col('blocked'), 0.4 + 0.45 * pulse, 2, 10, 2.4);
        const slotsBottom = Math.max(thu ? thu.y + thu.h : 0, sun ? sun.y + sun.h : 0);
        const laneY = slotsBottom + 7;
        const rightEdge = Math.max(thu ? thu.x + thu.w : 0, sun ? sun.x + sun.w : 0);
        const side = rightEdge < brk0.x;
        const gapX = (rightEdge + brk0.x) / 2;
        const railX = Math.min(canvasW(ctx) - 4, Math.max(brk0.x + brk0.w, rightEdge) + 7);
        [thu, sun].forEach((slot, i) => {
          if (!slot) return;
          ctx.strokeStyle = col('blocked');
          ctx.lineWidth = 2.2;
          ctx.setLineDash([5, 4]);
          ctx.lineDashOffset = moving ? -(t / 28) : 0;
          ctx.globalAlpha = 0.75;
          const u = moving ? (t / 1100 + i * 0.35) % 1 : 0.85;
          if (side && slot === sun) {
            const p0 = { x: brk0.x, y: brk0.cy };
            const p1 = { x: slot.x + slot.w, y: slot.cy };
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.bezierCurveTo(gapX, p0.y, gapX, p1.y, p1.x, p1.y);
            ctx.stroke();
            ctx.setLineDash([]);
            drawPulse(ctx, cubicPt(p0, { x: gapX, y: p0.y }, { x: gapX, y: p1.y }, p1, u), 4.2, col('blocked'), 0.95);
          } else {
            const pts = side
              ? [
                  { x: brk0.x, y: brk0.cy },
                  { x: gapX, y: brk0.cy },
                  { x: gapX, y: laneY },
                  { x: slot.cx, y: laneY },
                  { x: slot.cx, y: slot.y + slot.h },
                ]
              : [
                  { x: brk0.x + brk0.w, y: brk0.cy },
                  { x: railX, y: brk0.cy },
                  { x: railX, y: laneY },
                  { x: slot.cx, y: laneY },
                  { x: slot.cx, y: slot.y + slot.h },
                ];
            strokeRoundedPoly(ctx, pts, 6);
            ctx.setLineDash([]);
            drawPulse(ctx, polyPt(pts, u), 4.2, col('blocked'), 0.95);
          }
        });
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  },

  'log-file-to-brief': {
    holds: [2500, 2600, 2600, 2900],
    render({ beat, p, t, g, ctx, col, say, fig, moving }) {
      const meta = [
        { noise: 'Noise: 4 of 5 lines', filter: 'Unfiltered', chip: 'Hidden in log', copy: 'Buried behind 3 ACK replies and a standing footer.' },
        { noise: 'Noise: 4 lines cut', filter: 'Strip ACK & jargon', chip: 'Conditional', copy: 'Keep only new facts, blockers, or real decisions.' },
        { noise: 'Noise: 0 lines left', filter: 'Action check', chip: 'Visible now', copy: 'Approve Sunday lineup before 10:00 AM ET.' },
        { noise: 'Noise: 0 · Clean memo', filter: 'Executive brief', chip: 'Only when real', copy: 'Approve Sunday lineup before 10:00 AM ET.' },
      ][beat];
      say('noise-stat', meta.noise);
      say('filter-label', meta.filter);
      say('action-chip', meta.chip);
      say('action-copy', meta.copy);

      const cutIdx = new Set([0, 1, 3, 4]);
      fig.querySelectorAll('.w2a-raw-row').forEach((el, i) => {
        el.classList.toggle('is-noisy', beat === 0 && cutIdx.has(i));
        el.classList.toggle('is-cut', beat >= 1 && cutIdx.has(i));
        el.classList.toggle('is-kept', beat >= 1 && i === 2);
      });
      const act = fig.querySelector('[data-pt="actionBox"]');
      if (act) {
        act.classList.toggle('is-quiet', beat < 2);
        act.classList.toggle('is-focus', beat === 2);
      }

      const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 250) : 0.85;
      const rawCard = g('rawCard'), gate = g('filterGate'), brief = g('briefCard');
      const actionBox = g('actionBox'), react = g('reactBox');
      const r0 = g('raw0'), r1 = g('raw1'), r2 = g('raw2'), r4 = g('raw4');

      if (beat === 0 && rawCard) {
        // Echo rings linking the three spectator ACK rows
        [r0, r1, r4].forEach((row, i) => {
          if (!row) return;
          drawRing(ctx, row.x + row.w - 20, row.cy, 7 + (moving ? ((t / 950 + i * 0.3) % 1) * 10 : 4), col('warn'), 0.45 + 0.35 * pulse, 1.8);
        });
        if (r0 && r4) {
          ctx.save();
          ctx.strokeStyle = col('warn');
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.moveTo(r0.x + 8, r0.cy);
          ctx.quadraticCurveTo(Math.max(4, rawCard.x - 10), (r0.cy + r4.cy) / 2, r4.x + 8, r4.cy);
          ctx.stroke();
          ctx.restore();
        }
      } else if (beat === 1 && rawCard && gate) {
        // Scanning bar sweeping across raw log chatter + kept beam into filter gate
        const scanU = moving ? ease(seg(p, 0.05, 0.78)) : 0.65;
        const sy = mix(rawCard.y + 34, rawCard.y + rawCard.h - 10, scanU);
        ctx.save();
        ctx.strokeStyle = col('stop-2');
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(rawCard.x + 8, sy);
        ctx.lineTo(rawCard.x + rawCard.w - 8, sy);
        ctx.stroke();
        ctx.restore();

        if (r2) {
          const rt = routePts(r2, gate, ctx, 10);
          ctx.save();
          ctx.strokeStyle = col('stop-2');
          ctx.lineWidth = 2.4;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.moveTo(rt.p0.x, rt.p0.y);
          ctx.bezierCurveTo(rt.c1.x, rt.c1.y, rt.c2.x, rt.c2.y, rt.p1.x, rt.p1.y);
          ctx.stroke();
          const u = moving ? (t / 1000) % 1 : 0.88;
          drawPulse(ctx, cubicPt(rt.p0, rt.c1, rt.c2, rt.p1, u), 4.8, col('stop-2'), 0.95);
          ctx.restore();
        }
      } else if (beat === 2 && gate && actionBox) {
        const rt = routePts(gate, actionBox, ctx, 10);
        ctx.save();
        ctx.strokeStyle = col('stop-2');
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(rt.p0.x, rt.p0.y);
        ctx.bezierCurveTo(rt.c1.x, rt.c1.y, rt.c2.x, rt.c2.y, rt.p1.x, rt.p1.y);
        ctx.stroke();
        const u = moving ? (t / 950) % 1 : 0.9;
        drawPulse(ctx, cubicPt(rt.p0, rt.c1, rt.c2, rt.p1, u), 5, col('stop-2'), 0.95);
        ctx.strokeStyle = col('stop-2');
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.4 + 0.45 * pulse;
        ctx.beginPath();
        ctx.roundRect(actionBox.x - 3, actionBox.y - 3, actionBox.w + 6, actionBox.h + 6, 10);
        ctx.stroke();
        ctx.restore();
      } else if (beat === 3 && brief && react) {
        ctx.save();
        drawGlowRect(ctx, brief, col('verified'), 0.35 + 0.4 * pulse, 3, 16, 2);
        const reactChip = at(fig.querySelector('.w2a-react-chip'), fig.querySelector('.as-tilt'));
        if (reactChip) {
          drawGlowRect(ctx, reactChip, col('verified'), 0.45 + 0.45 * pulse, 2, reactChip.h / 2 + 2, 2.2);
        }
        if (gate) {
          const rt = routePts(gate, brief, ctx, 10);
          ctx.strokeStyle = col('verified');
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.moveTo(rt.p0.x, rt.p0.y);
          ctx.bezierCurveTo(rt.c1.x, rt.c1.y, rt.c2.x, rt.c2.y, rt.p1.x, rt.p1.y);
          ctx.stroke();
          drawPulse(ctx, cubicPt(rt.p0, rt.c1, rt.c2, rt.p1, moving ? (t / 1300) % 1 : 0.9), 4.2, col('verified'), 0.9);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  },

  'rule-obedience-ladder': {
    holds: [2500, 2600, 2600, 2900],
    render({ beat, p, t, g, ctx, col, say, moving }) {
      const meta = [
        { num: 'Drift ↑', sub: 'Violations climb sharply after chat compaction', chip: 'Foggy thread', pct: 64, color: 'blocked' },
        { num: '38.1%', sub: 'Rules broken when stored only in an instruction file', chip: 'File only', pct: 38.1, color: 'stop-7' },
        { num: '1.7%', sub: 'Rules broken when restated right before the task', chip: 'Near task', pct: 1.7, color: 'stop-2' },
        { num: '0% bypass', sub: 'Code hooks and gates block actions deterministically', chip: 'Locked gate', pct: 0, color: 'verified' },
      ][beat];
      say('rate-num', meta.num);
      say('rate-sub', meta.sub);
      say('rate-chip', meta.chip);

      const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 240) : 0.85;
      const slot = g('dialSlot');
      if (slot) {
        // Semicircle sits strictly inside dialSlot; numeric labels live below it in HTML.
        const r = Math.max(44, Math.min(slot.w * 0.4, slot.h - 28));
        const cx = slot.cx;
        const cy = slot.y + slot.h - 14;
        const startA = Math.PI;
        const valToAngle = (pct) => startA + clamp(pct / 75) * Math.PI;

        const targetPct = beat === 0
          ? (moving ? 58 + Math.sin(t / 320) * 6 : 62)
          : meta.pct;
        const prevPct = [24, 60, 38.1, 1.7][beat];
        const livePct = moving && beat !== 0 ? mix(prevPct, targetPct, ease(seg(p, 0.04, 0.72))) : targetPct;
        const needleA = valToAngle(livePct);

        ctx.save();
        // Background track segments
        const arcSeg = (a0, a1, cKey, width = 14, alpha = 0.25) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, a0, a1);
          ctx.strokeStyle = col(cKey);
          ctx.lineWidth = width;
          ctx.lineCap = 'butt';
          ctx.globalAlpha = alpha;
          ctx.stroke();
        };
        arcSeg(startA, valToAngle(8), 'verified', 15, 0.26);
        arcSeg(valToAngle(8), valToAngle(25), 'stop-2', 15, 0.24);
        arcSeg(valToAngle(25), valToAngle(50), 'stop-7', 15, 0.24);
        arcSeg(valToAngle(50), Math.PI * 2, 'blocked', 15, 0.26);

        // Active swept arc
        ctx.beginPath();
        ctx.arc(cx, cy, r, startA, Math.max(startA + 0.03, needleA));
        ctx.strokeStyle = col(meta.color);
        ctx.lineWidth = 15;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.92;
        ctx.stroke();

        // Crisp radial ticks at 0%, 25%, 50%, 75%
        ctx.lineWidth = 2;
        ctx.strokeStyle = col('ink-muted');
        ctx.globalAlpha = 0.5;
        [0, 15, 30, 45, 60, 75].forEach((v) => {
          const a = valToAngle(v);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
          ctx.lineTo(cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20));
          ctx.stroke();
        });

        // Needle pointer (strictly inside dialSlot)
        const nLen = r - 18;
        ctx.globalAlpha = 1;
        ctx.strokeStyle = col('ink');
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(needleA) * nLen, cy + Math.sin(needleA) * nLen);
        ctx.stroke();

        // Hub cap
        drawPulse(ctx, { x: cx, y: cy }, 8, col('ink'), 1);
        drawPulse(ctx, { x: cx, y: cy }, 3.5, col('surface'), 1);
        // Glowing marker on rim
        drawRing(ctx, cx + Math.cos(needleA) * r, cy + Math.sin(needleA) * r, 7 + 5 * pulse, col(meta.color), 0.55 + 0.35 * pulse, 2);
        ctx.restore();
      }

      const activeRung = g('rung' + beat);
      if (slot && activeRung) {
        const rt = routePts(slot, activeRung, ctx, 10);
        ctx.save();
        ctx.strokeStyle = col(meta.color);
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 5]);
        ctx.lineDashOffset = moving ? -(t / 30) : 0;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(rt.p0.x, rt.p0.y);
        ctx.bezierCurveTo(rt.c1.x, rt.c1.y, rt.c2.x, rt.c2.y, rt.p1.x, rt.p1.y);
        ctx.stroke();
        ctx.setLineDash([]);
        const u = moving ? (t / 1150) % 1 : 0.92;
        drawPulse(ctx, cubicPt(rt.p0, rt.c1, rt.c2, rt.p1, u), 4.8, col(meta.color), 0.95);
        drawGlowRect(ctx, activeRung, col(meta.color), 0.4 + 0.45 * pulse, 2, 10, 2.4);
        ctx.restore();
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
    put: (k, v) => fig.style.setProperty('--ds-w2a-' + k, v),
    say: (k, v) => { const el = $(`[data-w2a="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    s.beat = beat;
    s.p = clamp(elapsed / def.holds[beat]);
    s.t = clock;
    s.moving = run;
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
      tilt.style.setProperty('--ds-rx', ((0.5 - py) * 4).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-ry', ((px - 0.5) * 4.8).toFixed(2) + 'deg');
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w2a"]').forEach(start);
