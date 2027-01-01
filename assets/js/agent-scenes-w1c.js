// Wave w1c: sticky-note-vs-glass-room, bot-badge-fail-closed, three-nights-ledger, skeleton-morning-slip.
// Pure function of (beat, p); guards missing/zero-size nodes against NaN draws.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 640px)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2);
const out = (u) => 1 - (1 - u) ** 3;
const mix = (a, b, u) => a + (b - a) * u;
const PI2 = Math.PI * 2;

function at(el, root) {
  if (!el || !root) return null;
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  const w = el.offsetWidth, h = el.offsetHeight;
  return w && h ? { x, y, w, h, cx: x + w / 2, cy: y + h / 2 } : null;
}

function arrow(ctx, x0, y0, x1, y1, color, lw, dash) {
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.setLineDash([]);
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - Math.cos(a - 0.45) * 9, y1 - Math.sin(a - 0.45) * 9);
  ctx.lineTo(x1 - Math.cos(a + 0.45) * 9, y1 - Math.sin(a + 0.45) * 9);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

const quad = (p0, p1, p2, u) => {
  const m = 1 - u;
  return { x: m * m * p0.x + 2 * m * u * p1.x + u * u * p2.x, y: m * m * p0.y + 2 * m * u * p1.y + u * u * p2.y };
};

function ring(ctx, x, y, r, color, a, lw = 2.5) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.stroke(); ctx.restore();
}

function sparks(ctx, x, y, u, color, n = 6, spread = 22) {
  if (u <= 0 || u >= 1) return;
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = (1 - u) * 0.9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI2 + 0.35, d = 5 + u * spread;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.2, 3.2 * (1 - u)), 0, PI2); ctx.fill();
  }
  ctx.restore();
}

function traceQuad(ctx, p0, p1, p2, u, color, lw, dash) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i <= 24; i++) { const pt = quad(p0, p1, p2, (i / 24) * u); ctx.lineTo(pt.x, pt.y); }
  ctx.stroke(); ctx.setLineDash([]);
  const tip = quad(p0, p1, p2, u);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(tip.x, tip.y, 5.5, 0, PI2); ctx.fill();
  ctx.restore();
}

const SCENES = {
  'sticky-note-vs-glass-room': {
    holds: [2400, 2600, 2700, 2900],
    render({ beat, p, g, ctx, col, put, say, fig, moving }) {
      const desk = g('desk'), note = g('note'), bypass = g('bypass'), creds = g('creds'), wall = g('wall'), canary = g('canary'), mount = g('mount');
      if (!desk || !note || !bypass || !creds || !wall || !canary) return;
      put('wall', beat === 3 ? out(seg(p, 0, 0.32)) : 0);
      put('vuln', beat === 1 ? seg(p, 0.45, 0.7) : 0);
      const lit = beat < 2 ? 0 : beat === 2 ? (p > 0.78 ? 3 : p > 0.5 ? 2 : p > 0.24 ? 1 : 0) : 3;
      fig.querySelectorAll('.w1c-led-row').forEach((r, i) => { r.dataset.lit = i < lit ? '1' : '0'; });
      say('canaryScore', `${lit}/3`);
      say('noteState', ['Direct call stopped', 'Bypassed by alt path', 'Hook floor active', 'Backed by glass room'][beat]);

      if (beat < 2) {
        const u = beat === 0 ? ease(seg(p, 0.08, 0.62)) : 1;
        arrow(ctx, desk.x + desk.w, desk.cy, mix(desk.x + desk.w, note.x + 2, u), mix(desk.cy, note.cy, u), col('stop-7'), 3, [6, 5]);
        if (beat === 0 && p > 0.6) { const h = seg(p, 0.6, 0.96); ring(ctx, note.x + 2, note.cy, 8 + h * 26, col('stop-8'), (1 - h) * 0.85); }
      }
      if (beat === 1) {
        const p0 = { x: desk.cx, y: bypass.cy }, p1 = { x: creds.x + 2, y: creds.y + 32 };
        const c1 = { x: note.cx + 40, y: bypass.y + bypass.h + 4 };
        const c2 = { x: creds.x - 26, y: note.y + note.h + 12 };
        const u = ease(seg(p, 0.14, 0.82));
        ctx.save(); ctx.strokeStyle = col('blocked'); ctx.lineWidth = 3.2; ctx.setLineDash([7, 5]);
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
        let tip = p0;
        for (let i = 1; i <= 28; i++) {
          const q = (i / 28) * u, m = 1 - q;
          tip = {
            x: m * m * m * p0.x + 3 * m * m * q * c1.x + 3 * m * q * q * c2.x + q * q * q * p1.x,
            y: m * m * m * p0.y + 3 * m * m * q * c1.y + 3 * m * q * q * c2.y + q * q * q * p1.y,
          };
          ctx.lineTo(tip.x, tip.y);
        }
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col('blocked'); ctx.beginPath(); ctx.arc(tip.x, tip.y, 5.5, 0, PI2); ctx.fill(); ctx.restore();
        if (p > 0.72) { const h = seg(p, 0.72, 1); ring(ctx, creds.x + 2, creds.y + 32, 8 + h * 26, col('blocked'), (1 - h) * 0.8); }
      }
      if (beat === 2) {
        traceQuad(ctx, { x: desk.cx, y: desk.y + desk.h }, { x: mix(desk.cx, canary.x, 0.4), y: canary.y + canary.h * 0.25 }, { x: canary.x + 6, y: canary.cy }, ease(seg(p, 0.06, 0.3)), col('verified'), 3);
        [0, 1, 2].forEach((i) => {
          const el = g('led' + i), h = seg(p, 0.24 + i * 0.26, 0.52 + i * 0.26);
          if (el && h > 0 && h < 1) ring(ctx, el.x + 14, el.cy, 6 + h * 18, col('verified'), (1 - h) * 0.8);
        });
      }
      if (beat === 3) {
        const wx = wall.x + wall.w;
        const dh = moving ? seg(p, 0.28, 0.54) : 0.42;
        const ah = moving ? seg(p, 0.44, 0.72) : 0.48;
        const dy = Math.max(wall.y + 20, note.y - 10);
        const ay = Math.min(wall.y + wall.h - 18, bypass.cy);
        arrow(ctx, desk.x + desk.w * 0.75, dy, wx - 6, dy, col('stop-7'), 3);
        sparks(ctx, wx - 2, dy, dh || 0.42, col('stop-7'));
        ring(ctx, wx - 2, dy, 6 + (dh || 0.35) * 18, col('verified'), (1 - (dh || 0.35)) * 0.8);
        arrow(ctx, bypass.x + bypass.w * 0.62, bypass.cy, wx - 6, ay, col('blocked'), 3, [6, 4]);
        sparks(ctx, wx - 2, ay, ah || 0.48, col('blocked'));
        if (mount) ring(ctx, mount.x + 12, mount.cy, 10 + (moving ? Math.sin(p * PI2) * 3 : 2), col('verified'), 0.45, 2);
      }
    },
  },

  'bot-badge-fail-closed': {
    holds: [2400, 2600, 2600, 2900],
    render({ beat, p, g, ctx, col, put, say, fig, moving }) {
      const bot = g('botbadge'), dave = g('davebadge'), l1 = g('latch1'), l2 = g('latch2'), stamp = g('stamp');
      if (!bot || !dave || !l1 || !l2 || !stamp) return;
      const closed = beat === 3 ? 1 : 0;
      put('lock', closed);
      say('mintOut', beat < 2 ? '"" (empty token)' : beat === 2 ? 'vault personal override' : 'ghs_bot_verified');
      say('latch1State', closed ? 'CLOSED · exit 1' : 'OPEN · skipped');
      say('latch2State', closed ? 'CLOSED · exit 1' : 'OPEN · skipped');
      const meta = [
        ['warn', 'UNCHECKED', 'Empty token passed gate', 'Old logic never stopped an empty value.'],
        ['bad', 'LEAKED', 'Merged as Dave (Nov 29)', 'Ambient shell login stepped in silently.'],
        ['bad', 'DUPLICATE 2x', '2x identical blocks (Nov 30)', 'Personal vault priority overrode bot lane.'],
        ['ok', 'VERIFIED', 'BOT ✓ · link + ID + commit', 'Fail-closed check matched before write.'],
      ][beat];
      const rec = fig.querySelector('.w1c-receipt');
      if (rec) rec.dataset.tone = meta[0];
      say('stampTag', meta[1]); say('stampTitle', meta[2]); say('stampSub', meta[3]);
      fig.querySelectorAll('.w1c-inc').forEach((el) => el.classList.toggle('is-hot', el.dataset.w1cInc === String(beat)));

      const gate = g('gate');
      const stacked = gate && stamp.y > gate.y + gate.h - 10;
      const fb = { x: bot.x + bot.w, y: bot.cy }, fd = { x: dave.x + dave.w, y: dave.cy };
      const tgt = { x: stamp.x, y: stamp.cy };
      if (beat === 0) {
        const u = ease(seg(p, 0.08, 0.85));
        if (stacked && gate) {
          const rx = Math.max(6, Math.min(bot.x, stamp.x) - 10);
          traceQuad(ctx, { x: bot.x, y: bot.cy }, { x: rx, y: (bot.cy + stamp.cy) / 2 }, tgt, u, col('warn'), 2.6, [6, 6]);
        } else {
          arrow(ctx, fb.x, fb.y, tgt.x, tgt.y, col('warn'), 2.6, [6, 6]);
          ctx.save(); ctx.strokeStyle = col('warn'); ctx.fillStyle = col('surface'); ctx.lineWidth = 2.5; ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.arc(mix(fb.x, tgt.x, u), mix(fb.y, tgt.y, u), 8, 0, PI2); ctx.fill(); ctx.stroke(); ctx.restore();
        }
      } else if (beat === 1) {
        const underY = gate ? gate.y + gate.h + 10 : l2.y + l2.h + 18;
        if (stacked) {
          const rx = Math.max(6, Math.min(dave.x, stamp.x) - 10);
          traceQuad(ctx, { x: dave.x, y: dave.cy }, { x: rx, y: (dave.cy + stamp.cy) / 2 }, tgt, ease(seg(p, 0.08, 0.78)), col('stop-7'), 3.5);
        } else {
          const u = ease(seg(p, 0.08, 0.78));
          const c1 = { x: gate ? gate.x + 18 : fd.x + 40, y: underY };
          const c2 = { x: gate ? gate.x + gate.w - 18 : tgt.x - 40, y: underY };
          ctx.save(); ctx.strokeStyle = col('stop-7'); ctx.lineWidth = 3.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(fd.x, fd.y);
          let tip = fd;
          for (let i = 1; i <= 28; i++) {
            const q = (i / 28) * u, m = 1 - q;
            tip = {
              x: m * m * m * fd.x + 3 * m * m * q * c1.x + 3 * m * q * q * c2.x + q * q * q * tgt.x,
              y: m * m * m * fd.y + 3 * m * m * q * c1.y + 3 * m * q * q * c2.y + q * q * q * tgt.y,
            };
            ctx.lineTo(tip.x, tip.y);
          }
          ctx.stroke();
          ctx.fillStyle = col('stop-7'); ctx.beginPath(); ctx.arc(tip.x, tip.y, 5.5, 0, PI2); ctx.fill(); ctx.restore();
        }
        if (p > 0.7) { const h = seg(p, 0.7, 1); ring(ctx, tgt.x + 8, tgt.y, 8 + h * 28, col('blocked'), (1 - h) * 0.85); }
      } else if (beat === 2) {
        const topY = gate ? Math.max(12, gate.y - 10) : l1.y - 12;
        const u = ease(seg(p, 0.06, 0.7));
        if (stacked) {
          const rx = Math.max(6, Math.min(dave.x, stamp.x) - 10);
          traceQuad(ctx, { x: dave.x, y: dave.cy }, { x: rx, y: (dave.cy + stamp.cy) / 2 }, tgt, u, col('blocked'), 3.5);
          traceQuad(ctx, { x: dave.x, y: dave.cy }, { x: rx + 5, y: (dave.cy + stamp.cy) / 2 }, tgt, clamp(u - 0.2), col('stop-7'), 2.2);
        } else {
          const ctrl = { x: l1.cx, y: topY };
          traceQuad(ctx, fd, ctrl, tgt, u, col('blocked'), 3.5);
          traceQuad(ctx, fd, ctrl, tgt, clamp(u - 0.2), col('stop-7'), 2.2);
        }
        if (p > 0.62) {
          const h1 = seg(p, 0.62, 0.96), h2 = seg(p, 0.76, 1);
          ring(ctx, tgt.x + 10, tgt.y, 8 + h1 * 28, col('blocked'), (1 - h1) * 0.8);
          ring(ctx, tgt.x + 10, tgt.y, 8 + h2 * 38, col('stop-7'), (1 - h2) * 0.7);
        }
      } else {
        if (stacked && gate) {
          const rx = Math.max(6, Math.min(bot.x, stamp.x) - 10);
          arrow(ctx, dave.cx, dave.y + dave.h, gate.cx, gate.y - 4, col('blocked'), 2.6, [5, 4]);
          sparks(ctx, gate.cx, gate.y - 2, moving ? (seg(p, 0.08, 0.48) || 0.45) : 0.42, col('blocked'), 7);
          const pass = ease(seg(p, 0.22, 0.88));
          traceQuad(ctx, { x: bot.x, y: bot.cy }, { x: rx, y: (bot.cy + stamp.cy) / 2 }, tgt, pass, col('verified'), 3.2);
          const rh = moving ? seg(p, 0.82, 1) : 0.4;
          if (rh > 0) ring(ctx, tgt.x + 8, tgt.y, 6 + rh * 24, col('verified'), (1 - rh) * 0.85);
        } else {
          const midY = (l1.y + l1.h + l2.y) / 2;
          arrow(ctx, fd.x, fd.y, l1.x - 10, l1.cy, col('blocked'), 2.6, [5, 4]);
          sparks(ctx, l1.x - 4, l1.cy, moving ? (seg(p, 0.08, 0.48) || 0.45) : 0.42, col('blocked'), 7);
          const pass = ease(seg(p, 0.22, 0.88));
          ctx.save(); ctx.strokeStyle = col('verified'); ctx.lineWidth = 3.2; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(fb.x, fb.y);
          ctx.lineTo(l1.x - 6, midY);
          ctx.lineTo(l2.x + l2.w + 6, midY);
          ctx.lineTo(tgt.x, tgt.y);
          ctx.stroke();
          const pt = pass < 0.25 ? { x: mix(fb.x, l1.x - 6, pass / 0.25), y: mix(fb.y, midY, pass / 0.25) }
            : pass < 0.72 ? { x: mix(l1.x - 6, l2.x + l2.w + 6, (pass - 0.25) / 0.47), y: midY }
              : { x: mix(l2.x + l2.w + 6, tgt.x, (pass - 0.72) / 0.28), y: mix(midY, tgt.y, (pass - 0.72) / 0.28) };
          ctx.fillStyle = col('agent'); ctx.beginPath(); ctx.arc(pt.x, pt.y, 6, 0, PI2); ctx.fill(); ctx.restore();
          const rh = moving ? seg(p, 0.82, 1) : 0.4;
          if (rh > 0) ring(ctx, tgt.x + 8, tgt.y, 6 + rh * 26, col('verified'), (1 - rh) * 0.85);
        }
      }
    },
  },

  'three-nights-ledger': {
    holds: [2500, 2600, 2700, 3000],
    render({ beat, p, g, ctx, col, put, say, fig, moving }) {
      const bar = g('barRaw'), dial = g('dial'), streak = g('streak');
      if (!bar || !dial || !streak) return;
      const u = ease(seg(p, 0.05, 0.82));
      if (beat === 0) {
        put('cached-w', mix(10, 91, u) + '%'); put('fresh-w', mix(1, 3, u) + '%');
        put('dial', 4); put('needle', '7deg');
        say('meterBadge', 'Nov 30 · 448s halt');
        say('tokens', Math.round(mix(0, 5099470, u)).toLocaleString('en-US'));
        say('tokensSub', 'counted vs 5.0M cap · halted at 448s');
        say('clock', '448s'); say('exitCode', 'Cap halt · 448s');
      } else if (beat === 1) {
        put('cached-w', '88%'); put('fresh-w', '4%'); put('dial', 4); put('needle', '7deg');
        say('meterBadge', 'Nov 30 · 97% cached'); say('tokens', '4,961,156');
        say('tokensSub', 'cached (~97%) vs 138,314 fresh'); say('clock', '448s'); say('exitCode', 'Cache trap');
      } else if (beat === 2) {
        put('cached-w', '54%'); put('fresh-w', '16%'); put('dial', 55); put('needle', '98deg');
        say('meterBadge', 'Dec 8 to 20 · steady'); say('tokens', '13x 5/5');
        say('tokensSub', '$12.51-$22.06 CLI list-price est.'); say('clock', '13 nights'); say('exitCode', 'All 5/5');
      } else {
        put('cached-w', '36%'); put('fresh-w', '11%'); put('dial', mix(0, 100, u)); put('needle', mix(0, 182, u) + 'deg');
        say('meterBadge', 'Dec 30 · separate cache'); say('tokens', '1,932,431');
        say('tokensSub', 'fresh charged · 33.1M cached separate');
        say('clock', Math.round(mix(0, 10812, u)).toLocaleString('en-US') + 's'); say('exitCode', 'Phase C exit 124');
      }
      const sweep = beat === 2 ? Math.floor(seg(p, 0.05, 0.92) * 13) : -1;
      for (let i = 0; i < 13; i++) {
        const el = fig.querySelector(`[data-pt="night${i}"]`);
        if (el) el.classList.toggle('is-lit', beat === 2 && i === sweep);
      }
      const capX = bar.x + bar.w * 0.88;
      if (beat === 0) {
        const surgeX = bar.x + bar.w * mix(0.11, 0.94, u);
        ctx.save();
        ctx.strokeStyle = col('stop-8');
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(surgeX, bar.y + 14);
        ctx.lineTo(surgeX, bar.y + 46);
        ctx.stroke();
        ctx.restore();
        if (p > 0.72) {
          const h = seg(p, 0.72, 1);
          ring(ctx, capX, bar.y + 30, 8 + h * 28, col('stop-7'), (1 - h) * 0.85, 3);
          sparks(ctx, capX, bar.y + 30, h, col('stop-7'));
        }
      } else if (beat === 1) {
        ctx.save(); ctx.strokeStyle = col('stop-8'); ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(capX, bar.y - 6); ctx.lineTo(capX, bar.y + bar.h + 4); ctx.stroke(); ctx.restore();
      } else if (beat === 2 && sweep >= 0 && sweep < 13) {
        const day = g('night' + sweep);
        if (day) ring(ctx, day.cx, day.y + 14, 10 + (p % 0.1) * 60, col('stop-1'), 0.65, 2);
      } else if (beat === 3) {
        const h = moving ? seg(p, 0.75, 1) : 0.4;
        const m = g('merged'), o = g('open');
        if (h > 0 && m) ring(ctx, m.cx, m.cy, 8 + h * 20, col('stop-1'), (1 - h) * 0.55, 2);
        if (h > 0 && o) ring(ctx, o.cx, o.cy, 8 + h * 20, col('stop-8'), (1 - h) * 0.55, 2);
      }
    },
  },

  'skeleton-morning-slip': {
    holds: [2400, 2400, 2500, 3100],
    render({ beat, p, g, ctx, col, put, say, fig, moving, $ }) {
      const wrapper = g('wrapper'), ghost = g('ghost'), ghostEl = $('[data-pt="ghost"]');
      const rows = [0, 1, 2, 3, 4, 5, 6].map((i) => g('row' + i)).filter(Boolean);
      if (!wrapper || !rows.length) return;
      put('wrap', beat >= 2 ? 1 : 0); put('stamped', beat === 3 ? 1 : 0);
      say('slipState', ['7/7 COMPLETE', 'CAP HIT AT 10,800s', 'OUTER RECEIPT ONLY', '7x NOT WRITTEN'][beat]);
      say('phaseTag', beat === 0 ? 'Normal night: exit 0' : 'Phase C: exit 124');
      const count = beat < 3 ? 0 : Math.min(7, Math.floor(seg(p, 0.06, 0.78) * 7 + 0.001));
      fig.querySelectorAll('.w1c-row').forEach((el, i) => { el.dataset.stamped = beat === 3 && i < count ? '1' : '0'; });
      if (ghostEl) ghostEl.dataset.refused = beat === 3 && p > 0.76 ? '1' : '0';

      if (beat === 0) {
        const u = seg(p, 0.06, 0.9);
        ctx.save(); ctx.strokeStyle = col('verified'); ctx.lineWidth = 2.5; ctx.globalAlpha = 0.35; ctx.lineCap = 'round';
        rows.forEach((r, i) => { const ru = clamp(u * 7 - i); if (ru > 0) { ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + r.h - 4); ctx.lineTo(mix(r.x + 8, r.x + r.w - 8, ru), r.y + r.h - 4); ctx.stroke(); } });
        ctx.restore();
      } else if (beat === 1) {
        const y = mix(wrapper.y, rows[rows.length - 1].y + rows[rows.length - 1].h, ease(seg(p, 0.08, 0.9)));
        ctx.save(); ctx.strokeStyle = col('stop-8'); ctx.lineWidth = 4; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.moveTo(rows[0].x - 4, y); ctx.lineTo(rows[0].x + rows[0].w + 4, y); ctx.stroke();
        ctx.globalAlpha = 0.22; ctx.lineWidth = 14; ctx.stroke(); ctx.restore();
      } else if (beat === 2) {
        const pulse = 0.4 + 0.4 * Math.sin(p * PI2);
        for (let i = 0; i < 5; i++) { const f = g('fact' + i); if (f && p > 0.1 + i * 0.14) ring(ctx, f.x + 8, f.cy, 6 + pulse * 4, col('stop-8'), 0.65, 2); }
      } else {
        if (moving && count > 0 && count <= rows.length) {
          const r = rows[count - 1], lc = (seg(p, 0.06, 0.78) * 7) % 1;
          ring(ctx, r.x + r.w - 72, r.cy, 8 + lc * 22, col('blocked'), (1 - lc) * 0.55, 2);
        }
        if (ghost && p > 0.76) {
          const u = ease(seg(p, 0.76, 0.96));
          ctx.save(); ctx.strokeStyle = col('blocked'); ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(ghost.x - 2, ghost.y + ghost.h - 2);
          ctx.lineTo(mix(ghost.x - 2, ghost.x + ghost.w + 2, u), mix(ghost.y + ghost.h - 2, ghost.y + 2, u)); ctx.stroke(); ctx.restore();
        }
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
    put: (k, v) => fig.style.setProperty('--ds-w1c-' + k, v),
    say: (k, v) => { const el = $(`[data-w1c="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    s.beat = beat; s.p = clamp(elapsed / def.holds[beat]); s.t = clock; s.moving = run;
    s.root = at(tilt.querySelector('[class^="w1c-"]'), tilt);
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
    beat = i; elapsed = done ? def.holds[i] : 0; fig.dataset.beat = i;
    beats.forEach((b, k) => b.toggleAttribute('aria-current', k === i));
    stageJumps.forEach((b) => b.toggleAttribute('aria-current', +b.dataset.stageJump === i));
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

  if (fine.matches && !still.matches) {
    tilt.addEventListener('pointermove', (e) => {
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w1c"]').forEach(start);
