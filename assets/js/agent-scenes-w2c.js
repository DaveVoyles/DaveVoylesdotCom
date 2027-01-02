// Wave w2c: three-vault-fences, cache-clock-and-restore-gap (Stop 7).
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

const cubicPt = (p0, c1, c2, p3, u) => {
  const m = 1 - u;
  return {
    x: m * m * m * p0.x + 3 * m * m * u * c1.x + 3 * m * u * u * c2.x + u * u * u * p3.x,
    y: m * m * m * p0.y + 3 * m * m * u * c1.y + 3 * m * u * u * c2.y + u * u * u * p3.y,
  };
};

function ring(ctx, x, y, r, color, a, lw = 2.5) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.stroke(); ctx.restore();
}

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

function sparks(ctx, x, y, u, color, n = 6, spread = 20) {
  if (u <= 0 || u >= 1) return;
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = (1 - u) * 0.9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI2 + 0.35, d = 4 + u * spread;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.2, 3 * (1 - u)), 0, PI2); ctx.fill();
  }
  ctx.restore();
}

function arrow(ctx, x0, y0, x1, y1, color, lw, dash) {
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - Math.cos(a - 0.45) * 8, y1 - Math.sin(a - 0.45) * 8);
  ctx.lineTo(x1 - Math.cos(a + 0.45) * 8, y1 - Math.sin(a + 0.45) * 8);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

function routeCurve(ctx, src, dst, u, color, lw, dash, dotR = 5) {
  const sideBySide = dst.y < src.y + src.h && dst.x > src.x + src.w - 8;
  const p0 = sideBySide ? { x: src.x + src.w, y: src.cy } : { x: src.cx, y: src.y + src.h };
  const p3 = sideBySide ? { x: dst.x, y: dst.cy } : { x: dst.cx, y: dst.y };
  const c1 = sideBySide ? { x: mix(p0.x, p3.x, 0.5), y: p0.y } : { x: p0.x, y: mix(p0.y, p3.y, 0.45) };
  const c2 = sideBySide ? { x: mix(p0.x, p3.x, 0.5), y: p3.y } : { x: p3.x, y: mix(p0.y, p3.y, 0.55) };
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i <= 24; i++) { const q = cubicPt(p0, c1, c2, p3, (i / 24) * u); ctx.lineTo(q.x, q.y); }
  ctx.stroke(); ctx.setLineDash([]);
  const tip = cubicPt(p0, c1, c2, p3, u);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(tip.x, tip.y, dotR, 0, PI2); ctx.fill(); ctx.restore();
  return tip;
}

const SCENES = {
  'three-vault-fences': {
    holds: [2500, 2600, 2700, 3000],
    render({ beat, p, g, ctx, col, put, say, fig, moving }) {
      const retired = beat >= 3 ? 1 : 0;
      put('old-op', beat === 0 ? '1' : beat === 1 ? '0.88' : beat === 2 ? '0.7' : '0.58');
      put('fence', beat >= 1 ? '1' : '0.35');
      put('mem', beat >= 2 ? '1' : '0.3');
      const ttl = beat === 2 ? Math.round((1 - seg(p, 0.12, 0.92)) * 100) : beat === 3 ? 100 : 18;
      put('ttl', ttl + '%');
      say('oldStatus', ['4 competing', 'Routing out', 'Cut over', 'Retired Dec 11'][beat]);
      say('fenceStatus', beat === 0 ? 'Target: 3 vaults' : '3 active + 1 outside');
      say('memState', beat === 2 ? 'Injecting live' : 'Process memory');
      say('memLife', beat === 2 ? `${ttl}% cmd left` : 'Cleared on exit');
      const litSteps = beat < 3 ? (beat === 2 ? 2 : beat === 1 ? 1 : 0) : (moving ? Math.min(6, Math.floor(seg(p, 0.04, 0.78) * 6 + 0.01)) : 6);
      say('soakBadge', beat === 3 ? `${litSteps}/6 complete · Dec 11` : `${litSteps}/6 staged`);
      fig.querySelectorAll('.w2c-drawer').forEach((el) => { el.dataset.retired = String(retired); });
      fig.querySelectorAll('.w2c-step').forEach((el, i) => { el.dataset.lit = i < litSteps ? '1' : '0'; });

      const loose = g('looseFiles'), oldLane = g('oldLane'), fences = g('fences'), onepw = g('onepw', beat === 1);
      const mem = g('memCore'), banDisk = g('banDisk'), banChat = g('banChat');
      const drawers = [0, 1, 2, 3].map((i) => g('drawer' + i)).filter(Boolean);
      const vaults = [0, 1, 2].map((i) => g('vault' + i)).filter(Boolean);
      const steps = [0, 1, 2, 3, 4, 5].map((i) => g('step' + i)).filter(Boolean);
      if (!drawers.length || !vaults.length) return;

      const cStop = col('stop-7'), cVer = col('verified'), cBad = col('blocked'), cInk = col('ink');

      if (beat === 0) {
        // Lively scattered key traffic bouncing between loose files and 4 competing drawers
        const phase = moving ? p : 0.65;
        drawers.forEach((d, i) => {
          if (!loose) return;
          const u = (phase * 1.15 + i * 0.21) % 1;
          const ctrl = { x: mix(loose.cx, d.x, 0.4) - (i % 2 ? 16 : -14), y: mix(loose.cy, d.cy, 0.5) };
          const pt = quadPt({ x: loose.cx, y: loose.y + loose.h }, ctrl, { x: d.x + 10, y: d.cy }, ease(u));
          ctx.save(); ctx.strokeStyle = cStop; ctx.globalAlpha = 0.45; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.moveTo(loose.cx, loose.y + loose.h); ctx.quadraticCurveTo(ctrl.x, ctrl.y, d.x + 10, d.cy); ctx.stroke();
          ctx.setLineDash([]); ctx.globalAlpha = 0.95; ctx.fillStyle = cStop;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.5, 0, PI2); ctx.fill(); ctx.restore();
          if (u > 0.78) ring(ctx, d.x + 10, d.cy, 5 + seg(u, 0.78, 1) * 16, cStop, (1 - seg(u, 0.78, 1)) * 0.7, 2);
        });
        if (drawers[0]) ring(ctx, drawers[0].x + drawers[0].w - 14, drawers[0].cy, 8 + (moving ? Math.sin(p * PI2) * 3 : 2), cStop, 0.5, 2);
      } else if (beat === 1) {
        // Consolidate 4 competing drawers into the 3 fenced vaults + shield 1Password outside
        const map = [0, 0, 0, 2];
        const u = ease(seg(p, 0.06, 0.76));
        drawers.forEach((d, i) => {
          const tgt = vaults[map[i]];
          if (!tgt) return;
          const lu = clamp(u * 1.15 - i * 0.08);
          if (lu <= 0) return;
          const hue = map[i] === 1 ? cVer : map[i] === 2 ? cInk : cStop;
          routeCurve(ctx, d, tgt, lu, hue, 2.6, null, 4.5);
          if (p > 0.72) ring(ctx, tgt.x + 8, tgt.cy, 6 + seg(p, 0.72, 1) * 18, hue, (1 - seg(p, 0.72, 1)) * 0.75, 2);
        });
        if (onepw) {
          const pulse = moving ? 0.55 + 0.35 * Math.sin(p * PI2) : 0.75;
          strokeBox(ctx, onepw, 3, 11, cInk, pulse, 2, [5, 4]);
        }
      } else if (beat === 2) {
        // Ephemeral in-memory injection from central & reviewer vaults into single-command helper
        if (mem) {
          const u1 = ease(moving ? (p * 1.2) % 1 : 0.62);
          const u2 = ease(moving ? (p * 1.2 + 0.45) % 1 : 0.78);
          routeCurve(ctx, vaults[0], mem, u1, cStop, 3, null, 5.5);
          if (vaults[1]) routeCurve(ctx, vaults[1], mem, u2, cVer, 2.6, null, 4.8);
          if (moving && p > 0.86) sparks(ctx, mem.cx, mem.cy, seg(p, 0.86, 1), cVer, 7, 24);
          if (!moving) ring(ctx, mem.cx, mem.cy, 12, cVer, 0.45, 2);
        }
        [banDisk, banChat].forEach((b, i) => {
          if (!b) return;
          const h = moving ? seg((p + i * 0.35) % 1, 0.5, 0.9) : 0.55;
          if (h > 0 && h < 1) ring(ctx, b.x + b.w - 14, b.cy, 5 + h * 15, cBad, (1 - h) * 0.75, 2);
        });
        if (oldLane && fences) {
          const side = fences.y < oldLane.y + oldLane.h && fences.x > oldLane.x + oldLane.w - 8;
          if (side) {
            ctx.save(); ctx.strokeStyle = col('line-strong'); ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
            ctx.beginPath(); ctx.moveTo(oldLane.x + oldLane.w + 6, oldLane.y + 20); ctx.lineTo(oldLane.x + oldLane.w + 6, oldLane.y + oldLane.h - 20); ctx.stroke(); ctx.restore();
          }
        }
      } else {
        // 6-step sequential retirement pulse ending on 72h soak + human confirm
        const active = moving ? Math.floor(seg(p, 0.04, 0.82) * steps.length) : steps.length - 1;
        steps.forEach((st, i) => {
          if (i < steps.length - 1) {
            const nxt = steps[i + 1];
            const sameRow = Math.abs(st.cy - nxt.cy) < 16;
            if (sameRow && i < litSteps - 1) {
              arrow(ctx, st.x + st.w - 2, st.cy, nxt.x + 2, nxt.cy, i === 3 ? cStop : cVer, 2.2);
            }
          }
        });
        const cur = steps[Math.min(active, steps.length - 1)];
        if (cur) {
          const lp = moving ? (seg(p, 0.04, 0.82) * steps.length) % 1 : 0.35;
          const clr = active === 5 ? cVer : active >= 4 ? cStop : cVer;
          const pad = moving ? 2 + lp * 4 : 3;
          const alpha = moving ? 0.9 - lp * 0.55 : 0.75;
          strokeBox(ctx, cur, pad, 10, clr, alpha, 2.5);
          if (!moving) strokeBox(ctx, cur, 6, 13, clr, 0.32, 2);
        }
        if (steps[5] && (!moving || p > 0.78)) {
          const sp = moving ? seg(p, 0.78, 1) : 0.42;
          sparks(ctx, steps[5].x + steps[5].w - 4, steps[5].y + 2, sp, cVer, 5, 12);
        }
      }
    },
  },

  'cache-clock-and-restore-gap': {
    holds: [2400, 2700, 2600, 2900],
    render({ beat, p, g, ctx, col, put, say, fig, moving }) {
      const dial = g('dial'), dump = g('dump'), mkey = g('masterkey'), drill = g('drill');
      const card = fig.querySelector('.w2c-dial-card');
      if (!dial || !dump || !mkey || !drill) return;

      const u = ease(seg(p, 0.05, 0.78));
      // 0..9d maps onto 0..90 pathLength and 0..180 deg rotation (pointer starts at 180 deg = left).
      let days = 7.9;
      if (beat === 0) {
        days = mix(1.4, 3.6, u);
        if (card) card.dataset.tone = 'ok';
        say('cachePill', 'CACHE OK · <7.0d'); say('ageSub', 'within 7.0d limit');
        say('fallbackState', '7d buffer healthy'); say('restorePill', 'DUMP ACTIVE');
        say('auditFoot', 'Nightly dumps run on schedule with 7-day retention.');
      } else if (beat === 1) {
        days = mix(2.2, 7.9, u);
        const over = days > 7.0;
        if (card) card.dataset.tone = over ? 'bad' : 'warn';
        say('cachePill', over ? 'EXPIRED · +0.9d' : 'LIMIT 7.0d');
        say('ageSub', over ? 'past 7.0d limit' : 'approaching limit');
        say('fallbackState', over ? 'Fails at once' : 'Almost stale');
        say('restorePill', 'STALE CACHE');
        say('auditFoot', 'Dec 31 audit: one assistant cache quietly hit 7.9 days.');
      } else if (beat === 2) {
        days = 7.9;
        if (card) card.dataset.tone = 'bad';
        say('cachePill', 'EXPIRED · +0.9d'); say('ageSub', 'past 7.0d limit');
        say('fallbackState', 'Fails at once'); say('restorePill', 'KEY OMITTED');
        say('auditFoot', 'Nightly dumps omit the master encryption key by design.');
      } else {
        days = 7.9;
        if (card) card.dataset.tone = 'bad';
        say('cachePill', 'EXPIRED · +0.9d'); say('ageSub', 'past 7.0d limit');
        say('fallbackState', 'Fails at once'); say('restorePill', 'UNPROVEN GAP');
        say('auditFoot', 'A backup copy is still a theory until a full live restore opens the door.');
      }

      say('ageNum', days.toFixed(1) + 'd');
      put('arc', ((days / 9) * 90).toFixed(2));
      put('needle', ((days / 9) * 180).toFixed(2) + 'deg');

      fig.querySelectorAll('.w2c-row-box').forEach((el) => el.classList.remove('is-focus'));
      const focusKey = beat === 0 ? 'dump' : beat === 2 ? 'masterkey' : beat === 3 ? 'drill' : '';
      if (focusKey) { const el = fig.querySelector(`[data-pt="${focusKey}"]`); if (el) el.classList.add('is-focus'); }

      // Compute SVG dial geometry in untransformed canvas coords (viewBox 260 x 156, center 130, 122, r = 82)
      const sb = dial;
      const sx = sb ? sb.w / 260 : 1, sy = sb ? sb.h / 156 : 1;
      const dx = (x) => (sb ? sb.x + x * sx : dial.cx);
      const dy = (y) => (sb ? sb.y + y * sy : dial.cy);
      const tipAng = (180 - (days / 9) * 180) * (Math.PI / 180);
      const tipX = dx(130 + 82 * Math.cos(tipAng));
      const tipY = dy(122 - 82 * Math.sin(tipAng));

      const cStop = col('stop-7'), cVer = col('verified'), cBad = col('blocked'), cWarn = col('warn');

      if (beat === 0) {
        // Healthy dump pulse packets flowing across the nightly dump card
        const q = moving ? (p * 1.4) % 1 : 0.65;
        const px = mix(dump.x + 24, dump.x + dump.w - 30, q);
        ctx.save(); ctx.strokeStyle = cVer; ctx.globalAlpha = 0.55; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(dump.x + 24, dump.y + dump.h - 6); ctx.lineTo(dump.x + dump.w - 30, dump.y + dump.h - 6); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.fillStyle = cVer;
        ctx.beginPath(); ctx.arc(px, dump.y + dump.h - 6, 4.5, 0, PI2); ctx.fill(); ctx.restore();
        ring(ctx, tipX, tipY, 7 + (moving ? Math.sin(p * PI2) * 3 : 2), cVer, 0.55, 2);
      } else if (beat === 1) {
        // Needle crosses 7.0d limit and pulses red at 7.9d
        const tickX = dx(130 + 82 * Math.cos((40 * Math.PI) / 180));
        const tickY = dy(122 - 82 * Math.sin((40 * Math.PI) / 180));
        if (days > 7.0) {
          const hp = moving ? (p * 2.2) % 1 : 0.45;
          ring(ctx, tipX, tipY, 8 + hp * 24, cBad, (1 - hp) * 0.85, 2.5);
          ring(ctx, tickX, tickY, 6 + hp * 14, cWarn, (1 - hp) * 0.5, 2);
          if (p > 0.72) sparks(ctx, tipX, tipY, seg(p, 0.72, 1), cBad, 6, 18);
        } else {
          ring(ctx, tipX, tipY, 7, cWarn, 0.65, 2);
        }
      } else if (beat === 2) {
        // Broken keyhole arc between dump and missing master key
        const hp = moving ? (p * 1.6) % 1 : 0.5;
        ring(ctx, mkey.x + 24, mkey.cy, 10 + hp * 18, cBad, (1 - hp) * 0.85, 2.5);
        arrow(ctx, dump.cx, dump.y + dump.h - 2, mkey.cx, mkey.y + 2, cBad, 2.5, [4, 4]);
        sparks(ctx, mkey.cx, mkey.y + 4, hp, cBad, 6, 16);
        ring(ctx, tipX, tipY, 7 + (moving ? Math.sin(p * PI2) * 3 : 2), cBad, 0.45, 2);
      } else {
        // Converging dashed blueprint: dump + external master key -> unproven live restore drill
        const pu = ease(moving ? seg(p, 0.08, 0.82) : 0.92);
        const rx = Math.max(8, dump.x - 10);
        const p0 = { x: dump.x + 6, y: dump.cy }, p3 = { x: drill.x + 6, y: drill.cy };
        const ctrl = { x: rx - 10, y: (p0.y + p3.y) / 2 };
        ctx.save(); ctx.strokeStyle = cVer; ctx.lineWidth = 2.6; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
        for (let i = 1; i <= 20; i++) { const q = quadPt(p0, ctrl, p3, (i / 20) * pu); ctx.lineTo(q.x, q.y); }
        ctx.stroke(); ctx.setLineDash([]);
        const t1 = quadPt(p0, ctrl, p3, pu);
        ctx.fillStyle = cVer; ctx.beginPath(); ctx.arc(t1.x, t1.y, 4.5, 0, PI2); ctx.fill(); ctx.restore();

        const kp0 = { x: mkey.x + mkey.w - 6, y: mkey.cy }, kp3 = { x: drill.x + drill.w - 6, y: drill.cy };
        const kctrl = { x: kp0.x + 12, y: (kp0.y + kp3.y) / 2 };
        ctx.save(); ctx.strokeStyle = cStop; ctx.lineWidth = 2.6; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(kp0.x, kp0.y);
        for (let i = 1; i <= 20; i++) { const q = quadPt(kp0, kctrl, kp3, (i / 20) * pu); ctx.lineTo(q.x, q.y); }
        ctx.stroke(); ctx.setLineDash([]);
        const t2 = quadPt(kp0, kctrl, kp3, pu);
        ctx.fillStyle = cStop; ctx.beginPath(); ctx.arc(t2.x, t2.y, 4.5, 0, PI2); ctx.fill(); ctx.restore();

        const hp = moving ? seg(p, 0.72, 1) : 0.45;
        if (hp > 0) {
          const pad = moving ? 2 + hp * 5 : 3;
          const alpha = moving ? (1 - hp) * 0.85 : 0.8;
          strokeBox(ctx, drill, pad, 11, cStop, alpha, 2.5);
          if (!moving) strokeBox(ctx, drill, 6, 14, cStop, 0.35, 2);
        }
        ring(ctx, tipX, tipY, 7 + (moving ? Math.sin(p * PI2) * 3 : 2), cBad, 0.4, 2);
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
    put: (k, v) => fig.style.setProperty('--ds-w2c-' + k, v),
    say: (k, v) => { const el = $(`[data-w2c="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    s.beat = beat; s.p = clamp(elapsed / def.holds[beat]); s.t = clock; s.moving = run;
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w2c"]').forEach(start);
