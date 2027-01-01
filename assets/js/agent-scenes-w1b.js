// Wave w1b: locked-drop-box, multiline-and-lookalike, tailor-receipt-slip,
// green-checks-blind-spots. Pure function render(beat, p) with dual jump sync.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 640px)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2);
const out = (u) => 1 - (1 - u) ** 3;
const mix = (a, b, u) => a + (b - a) * u;
const alpha = (hex, hh) => (/^#[0-9a-f]{6}$/i.test(hex) ? hex + hh : hex);

function at(el, root) {
  if (!el || !root) return null;
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  const w = el.offsetWidth, h = el.offsetHeight;
  return w && h ? { x, y, w, h, cx: x + w / 2, cy: y + h / 2 } : null;
}

function drawRing(ctx, x, y, r, color, lw, a) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawDot(ctx, x, y, r, fill, a = 1, stroke = '', lw = 0) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2);
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function drawBox(ctx, b, pad, rad, color, lw, a) {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.roundRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, rad);
  ctx.stroke();
  ctx.restore();
}

const SCENES = {
  'locked-drop-box': {
    holds: [2600, 2200, 2600, 2700],
    render({ beat, p, t, g, ctx, col, put, moving }) {
      const chat = g('chat'), leak = g('leakkey'), tr = g('transcript'), logs = g('logs');
      const slot = g('slot'), vault = g('vault'), stub = g('stub');
      if (!chat || !leak || !tr || !logs || !slot || !vault || !stub) return;

      put('shutter', beat === 1 ? out(seg(p, 0.12, 0.65)) : beat === 2 ? 1 - out(seg(p, 0.72, 0.96)) : 0);
      put('dots', beat === 0 ? 0 : beat === 1 ? 0.25 * seg(p, 0.3, 0.9) : beat === 2 ? seg(p, 0.32, 0.62) : 1);

      if (beat === 0) {
        const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 220) : 0.7;
        drawBox(ctx, chat, 3, 16, col('blocked'), 2.5, 0.35 + pulse * 0.45);
        [tr, logs].forEach((dest, i) => {
          const d = seg(p, 0.08 + i * 0.18, 0.92);
          ctx.save();
          ctx.strokeStyle = col('stop-7');
          ctx.lineWidth = 2.5;
          ctx.setLineDash([5, 5]);
          ctx.globalAlpha = 0.75 * Math.min(1, d * 2);
          ctx.beginPath();
          ctx.moveTo(leak.cx, leak.y + leak.h);
          ctx.quadraticCurveTo(leak.x + 12 + i * 28, mix(leak.cy, dest.cy, 0.5), dest.cx, dest.y + 8);
          ctx.stroke();
          ctx.restore();
          for (let k = 0; k < 5; k++) {
            const u = (d * 1.4 + k * 0.22) % 1;
            drawDot(ctx, mix(leak.cx, dest.cx, u), mix(leak.y + leak.h, dest.y + 8, u) - Math.sin(u * Math.PI) * (6 + i * 6), 3.2, col(k % 2 ? 'blocked' : 'stop-7'), 0.85 * Math.sin(u * Math.PI));
          }
          if (d > 0.45) drawRing(ctx, dest.cx, dest.cy, 12 + (d - 0.45) * 44, col('blocked'), 2, (1 - d) * 0.8);
        });
      }

      if (beat === 1) {
        const gA = 0.3 + 0.5 * out(seg(p, 0.15, 0.7));
        const mx = slot.cx, my = slot.y + slot.h * 0.62, r = Math.max(70, slot.w * 0.52);
        const grad = ctx.createRadialGradient(mx, my, 8, mx, my, r);
        grad.addColorStop(0, alpha(col('stop-4'), '88'));
        grad.addColorStop(1, alpha(col('stop-4'), '00'));
        ctx.save();
        ctx.globalAlpha = gA;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawBox(ctx, slot, 3, 16, col('stop-4'), 2.5, gA);
      }

      if (beat === 2) {
        const u = ease(seg(p, 0.04, 0.55));
        if (u > 0 && u < 1) {
          const sx = mix(chat.x + chat.w * 0.8, slot.cx, u);
          const sy = mix(chat.y + 30, slot.y + slot.h * 0.62, u) - Math.sin(u * Math.PI) * 34;
          const masked = u > 0.58;
          ctx.save();
          ctx.fillStyle = col(masked ? 'plate' : 'stop-4');
          ctx.strokeStyle = col('surface');
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx - 34, sy - 13, 68, 26, 13);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = col('surface');
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(masked ? '••••••••' : 'KEY', sx, sy + 0.5);
          ctx.restore();
        }
        const drop = seg(p, 0.45, 0.92);
        if (drop > 0) {
          drawDot(ctx, vault.cx, mix(slot.y + slot.h, vault.cy, out(Math.min(1, drop * 1.4))), 5, col('stop-4'), drop < 0.8 ? 0.9 : (1 - drop) * 4.5);
          drawRing(ctx, vault.cx, vault.cy, 12 + drop * 56, col('stop-4'), 2.5, (1 - drop) * 0.85);
          drawRing(ctx, vault.cx, vault.cy, 6 + drop * 38, col('stop-1'), 2, (1 - drop) * 0.7);
        }
      }

      if (beat === 3) {
        const u = out(seg(p, 0.05, 0.78));
        const horiz = stub.x > vault.x + vault.w - 8;
        const sx = horiz ? vault.x + vault.w : vault.x;
        const sy = vault.cy;
        const ex = stub.x;
        const ey = horiz ? stub.cy : stub.cy;
        const gutter = Math.max(6, Math.min(vault.x, stub.x) - 10);
        const cpx = horiz ? (sx + ex) / 2 : gutter;
        const cpy = horiz ? Math.min(sy, ey) - 24 : (sy + ey) / 2;
        ctx.save();
        ctx.strokeStyle = col('verified');
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.85 * u;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, ex, ey);
        ctx.stroke();
        ctx.restore();
        const bt = moving ? (t / 1500) % 1 : 0.6, inv = 1 - bt;
        drawDot(ctx, inv * inv * sx + 2 * inv * bt * cpx + bt * bt * ex, inv * inv * sy + 2 * inv * bt * cpy + bt * bt * ey, 5, col('verified'));
        ctx.save();
        ctx.translate(vault.x + vault.w - 18, vault.y + vault.h - 18);
        ctx.fillStyle = col('stop-4');
        ctx.strokeStyle = col('surface');
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(9, -6);
        ctx.lineTo(8, 3);
        ctx.lineTo(0, 10);
        ctx.lineTo(-8, 3);
        ctx.lineTo(-9, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawRing(ctx, ex, ey, 10 + (moving ? ((t / 900) % 1) * 20 : 12), col('verified'), 2, 0.55);
      }
    },
  },

  'multiline-and-lookalike': {
    holds: [2400, 2600, 2500, 2800],
    render({ beat, p, t, g, ctx, col, put, moving }) {
      const cert = g('cert'), slot = g('slot'), timer = g('timer'), notice = g('notice');
      const fake = g('fake'), real = g('real'), cm = g('chk-machine'), ck = g('chk-key');
      if (!cert || !slot || !timer || !notice || !fake || !real || !cm || !ck) return;

      put('cert-y', (beat === 0 ? ease(seg(p, 0.1, 0.9)) * 10 : beat === 1 ? 10 * (1 - out(seg(p, 0.25, 0.55))) : 0) + 'px');
      put('ml-shut', beat === 0 ? 0 : beat === 1 ? out(seg(p, 0.35, 0.6)) : 1);
      put('ml-stamp', beat === 0 ? 0.15 : beat === 1 ? out(seg(p, 0.55, 0.78)) : 1);

      if (beat === 0) {
        const y0 = cert.y + cert.h, u = ease(seg(p, 0.1, 0.9));
        ctx.save();
        ctx.strokeStyle = col('stop-8');
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.globalAlpha = 0.85;
        for (const off of [-22, 0, 22]) {
          ctx.beginPath();
          ctx.moveTo(cert.cx + off, y0);
          ctx.lineTo(slot.cx + off * 0.4, mix(y0, slot.y + 4, u));
          ctx.stroke();
        }
        ctx.restore();
      }
      if (beat === 1) {
        const r = Math.min(timer.w, timer.h) / 2 + 4;
        ctx.save();
        ctx.strokeStyle = col('stop-8');
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(timer.cx, timer.cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * seg(p, 0.12, 0.56));
        ctx.stroke();
        ctx.restore();
        const spark = seg(p, 0.38, 0.88);
        if (spark > 0 && spark < 1) {
          for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2 + 0.35, d = 10 + spark * 44;
            drawDot(ctx, slot.cx + Math.cos(ang) * d, slot.y + slot.h * 0.45 + Math.sin(ang) * d * 0.55, 3.2, col(i % 2 ? 'stop-8' : 'blocked'), (1 - spark) * 0.9);
          }
        }
      }
      if (beat === 2) {
        const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 190) : 0.7;
        drawBox(ctx, fake, 3 + pulse * 4, 16, col('blocked'), 3, 0.4 + pulse * 0.5);
        drawBox(ctx, fake, 9 + pulse * 8, 20, col('stop-7'), 1.5, 0.25 + pulse * 0.25);
      }
      if (beat === 3) {
        const railX = Math.max(6, Math.min(notice.x, real.x) - 10);
        const sx = notice.x, sy = notice.cy;
        const ex = real.x, ey = real.cy;
        ctx.save();
        ctx.strokeStyle = col('verified');
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.88 * out(seg(p, 0.05, 0.72));
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(railX, sy, railX, ey, ex, ey);
        ctx.stroke();
        ctx.restore();
        const bt = moving ? (t / 1400) % 1 : 0.78, q = 1 - bt;
        const bx = q * q * q * sx + 3 * q * q * bt * railX + 3 * q * bt * bt * railX + bt * bt * bt * ex;
        const by = q * q * q * sy + 3 * q * q * bt * sy + 3 * q * bt * bt * ey + bt * bt * bt * ey;
        drawDot(ctx, bx, by, 4.5, col('verified'));
        drawBox(ctx, real, 3, 16, col('verified'), 2, 0.55);
      }
    },
  },

  'tailor-receipt-slip': {
    holds: [2600, 2600, 2600, 2900],
    render({ beat, p, t, g, ctx, col, put, say, fig, moving }) {
      const start = g('start'), goal = g('goal'), main = g('lane-main'), bar = g('gatebar'), bypass = g('bypass');
      if (!start || !goal || !main || !bar || !bypass) return;

      const dayNum = beat < 2 ? 0 : beat === 2 ? Math.min(14, Math.max(1, Math.round(1 + p * 13))) : 15;
      say('day', dayNum === 0 ? 'Day 0' : 'Day ' + dayNum);
      say('status', beat < 2 ? 'Draft · write done=' : beat === 2 ? 'WARN · merge passes' : 'BLOCKED · auto-enabled');
      fig.querySelectorAll('.w1b-cal-cell').forEach((cell) => {
        const d = Number(cell.dataset.day);
        cell.classList.toggle('is-lit', d <= dayNum);
        cell.classList.toggle('is-cur', d === dayNum);
      });

      const cardX = beat < 2 ? 4 : beat === 2 ? mix(2, 78, ease(seg(p, 0.12, 0.88))) : p < 0.42 ? mix(2, 46, ease(seg(p, 0.05, 0.42))) : mix(46, 6, out(seg(p, 0.42, 0.82)));
      const exX = beat < 3 ? 4 : mix(4, 66, ease(seg(p, 0.15, 0.86)));
      put('card-x', cardX + '%');
      put('exempt-x', exX + '%');

      if (beat === 0) {
        const u = ease(seg(p, 0.08, 0.92)), span = goal.cx - start.cx, steps = 36;
        ctx.save();
        ctx.strokeStyle = col('stop-8');
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        for (let i = 0; i <= steps * u; i++) {
          const q = i / steps;
          const x = start.cx + span * 0.72 * q + Math.sin(q * Math.PI * 3) * 14;
          const y = start.cy + Math.sin(q * Math.PI * 4) * 15;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
        drawRing(ctx, start.cx + span * 0.72 * u, start.cy + Math.sin(u * Math.PI * 4) * 15, 8 + (moving ? ((t / 700) % 1) * 10 : 6), col('stop-6'), 2, 0.65);
      } else {
        const u = beat === 1 ? out(seg(p, 0.08, 0.78)) : 1, ex = mix(start.cx, goal.cx, u);
        const grad = ctx.createLinearGradient(start.cx, start.cy, goal.cx, goal.cy);
        grad.addColorStop(0, col('stop-6'));
        grad.addColorStop(1, col('verified'));
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(start.cx, start.cy);
        ctx.lineTo(ex, goal.cy);
        ctx.stroke();
        ctx.restore();
        drawDot(ctx, ex, goal.cy, 5, col('verified'));
        if (u > 0.85) drawRing(ctx, goal.cx, goal.cy, 16 + (beat === 1 ? (u - 0.85) * 90 : 10), col('verified'), 2.5, beat === 1 ? 0.9 - (u - 0.85) * 4 : 0.45);
      }

      if (beat === 2) {
        ctx.save();
        ctx.globalAlpha = 0.25 + 0.18 * (moving ? Math.sin(t / 180) : 0.5);
        ctx.fillStyle = col('stop-8');
        ctx.beginPath();
        ctx.roundRect(bar.x - 10, main.y, bar.w + 20, main.h, 8);
        ctx.fill();
        ctx.restore();
      }
      if (beat === 3) {
        const hit = seg(p, 0.38, 0.76);
        if (hit > 0) drawRing(ctx, bar.cx, bar.cy, 8 + hit * 32, col('stop-6'), 2.5, (1 - hit) * 0.9);
        ctx.save();
        ctx.strokeStyle = col('verified');
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(bypass.x + 12, bypass.y + bypass.h - 6);
        ctx.lineTo(bypass.x + bypass.w * mix(0.2, 0.94, exX / 66), bypass.y + bypass.h - 6);
        ctx.stroke();
        ctx.restore();
      }
    },
  },

  'green-checks-blind-spots': {
    holds: [2300, 2700, 2700, 3000],
    render({ beat, p, t, g, ctx, col, moving }) {
      const m = [g('miss0'), g('miss1'), g('miss2'), g('miss3')], notChk = g('notchk');
      if (m.some((b) => !b) || !notChk) return;

      if (beat === 0) {
        m.forEach((box, i) => {
          const u = seg(p, i * 0.14, i * 0.14 + 0.52);
          if (u > 0 && u < 1) drawRing(ctx, box.cx, box.cy, 16 + out(u) * 44, col('verified'), 3, (1 - u) * 0.85);
        });
      }
      if (beat === 1 || beat === 2) {
        const pair = beat === 1 ? [m[0], m[1]] : [m[2], m[3]];
        const u = ease(seg(p, 0.06, 0.88));
        const lx = mix(pair[0].cx, pair[1].cx, u), ly = mix(pair[0].cy, pair[1].cy, u) + 12, rad = 24;
        if (beat === 2) { drawBox(ctx, m[0], 2, 14, col('blocked'), 2, 0.55); drawBox(ctx, m[1], 2, 14, col('blocked'), 2, 0.55); }
        pair.forEach((box, k) => { if (u > 0.12 + k * 0.55) drawBox(ctx, box, 3, 14, col('blocked'), 2.5, 0.8); });
        ctx.save();
        ctx.translate(lx, ly);
        ctx.strokeStyle = col('ink');
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(rad * 0.72, rad * 0.72);
        ctx.lineTo(rad * 1.18, rad * 1.18);
        ctx.stroke();
        ctx.fillStyle = alpha(col('surface'), 'aa');
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = col('stop-6');
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.strokeStyle = col('surface');
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(-4, -4, rad * 0.62, Math.PI * 1.08, Math.PI * 1.48);
        ctx.stroke();
        ctx.restore();
      }
      if (beat === 3) {
        const u = out(seg(p, 0.04, 0.65)), side = notChk.x > m[1].x + m[1].w - 10;
        const midY = (m[0].y + m[0].h + m[2].y) / 2;
        const rightRail = Math.min(ctx.canvas.width / (phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2)) - 5, m[0].x + m[0].w + 10);
        m.forEach((box, i) => {
          const sx = box.x + box.w;
          const sy = side ? ((i === 0 || i === 2) ? box.y + box.h - 16 : box.cy) : box.cy;
          const tx = side ? notChk.x : notChk.x + notChk.w;
          const ty = notChk.y + (notChk.h / 5) * (i + 1);
          const c1x = side ? ((i === 0 || i === 2) ? sx + 22 : (sx + tx) / 2) : rightRail;
          const c1y = side ? ((i === 0 || i === 2) ? midY : sy) : sy;
          const c2x = side ? (tx - 24) : rightRail;
          const c2y = side ? ((i === 0 || i === 2) ? midY : ty) : ty;
          ctx.save();
          ctx.strokeStyle = col('stop-6');
          ctx.lineWidth = 2.4;
          ctx.globalAlpha = 0.78 * u;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
          ctx.stroke();
          ctx.restore();
          drawDot(ctx, sx, sy, 3.8, col('stop-6'), u);
          drawDot(ctx, tx, ty, 3.8, col('stop-6'), u);
          if (moving && u > 0.7) {
            const bt = (t / 1350 + i * 0.23) % 1, q = 1 - bt;
            const bx = q * q * q * sx + 3 * q * q * bt * c1x + 3 * q * bt * bt * c2x + bt * bt * bt * tx;
            const by = q * q * q * sy + 3 * q * q * bt * c1y + 3 * q * bt * bt * c2y + bt * bt * bt * ty;
            drawDot(ctx, bx, by, 4, col('surface'), 1, col('stop-6'), 2);
          }
        });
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
  const stageJumps = [...fig.querySelectorAll('[data-stage-jump]')];
  const css = getComputedStyle(fig), colors = {};
  let boxes = {}, beat = 0, elapsed = 0, last = 0, drawn = 0, raf = 0, seen = false, paused = false, clock = 0;

  const s = {
    fig, ctx,
    col: (k) => (colors[k] ||= css.getPropertyValue('--ds-' + k).trim()),
    g: (k, live) => (live || !boxes[k] ? (boxes[k] = at($(`[data-pt="${k}"]`), tilt)) : boxes[k]),
    put: (k, v) => fig.style.setProperty('--ds-w1b-' + k, v),
    say: (k, v) => { const el = $(`[data-w1b="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    Object.assign(s, { beat, p: clamp(elapsed / def.holds[beat]), t: clock, moving: run });
    def.render(s);
    ctx.globalAlpha = 1;
    fig.style.setProperty('--ds-progress', s.p);
  }

  function size() {
    const w = tilt.clientWidth, h = tilt.clientHeight;
    if (!w || !h) return;
    const d = phone.matches ? 1 : Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    boxes = {};
  }

  function show(i, done) {
    beat = Math.max(0, Math.min(beats.length - 1, i));
    elapsed = done ? def.holds[beat] : 0;
    fig.dataset.beat = beat;
    beats.forEach((b, k) => b.toggleAttribute('aria-current', k === beat));
    stageJumps.forEach((el) => el.toggleAttribute('aria-current', Number(el.dataset.stageJump) === beat));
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
    show(Number(b.dataset.jump), !running());
    paint(running());
  });
  play.addEventListener('click', () => { paused = !paused; sync(); });

  if (fine.matches && !still.matches) {
    tilt.addEventListener('pointermove', (e) => {
      const r = tilt.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      tilt.style.setProperty('--ds-rx', ((0.5 - ny) * 4.4).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-ry', ((nx - 0.5) * 5.2).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-mx', (nx * 100).toFixed(1) + '%');
      tilt.style.setProperty('--ds-my', (ny * 100).toFixed(1) + '%');
      tilt.classList.add('is-tilted');
    });
    tilt.addEventListener('pointerleave', () => {
      tilt.classList.remove('is-tilted');
      tilt.style.setProperty('--ds-rx', '0deg');
      tilt.style.setProperty('--ds-ry', '0deg');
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w1b"]').forEach(start);
