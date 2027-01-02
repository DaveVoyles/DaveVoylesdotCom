// Wave w3b: two-approval-short-film, parallel-traps-stash-and-slots (Stop 5)
// and four-field-decision-packet, ten-rule-contradictions (Stop 7).
// Pure function of (beat, p); guards missing/zero-size nodes against NaN draws.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 640px)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (v) => Math.min(1, Math.max(0, v));
const arr = (g, pfx, n) => Array.from({ length: n }, (_, i) => g(pfx + i, true)).filter(Boolean);
function ln(ctx, x0, y0, x1, y1, color, lw = 2.4, dash = null) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
}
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

const cubicPt = (p0, c1, c2, p3, u) => {
  const m = 1 - u;
  return {
    x: m * m * m * p0.x + 3 * m * m * u * c1.x + 3 * m * u * u * c2.x + u * u * u * p3.x,
    y: m * m * m * p0.y + 3 * m * m * u * c1.y + 3 * m * u * u * c2.y + u * u * u * p3.y,
  };
};

function dot(ctx, x, y, r, color, a = 1) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.fill(); ctx.restore();
}

function ring(ctx, x, y, r, color, a, lw = 2.4) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.stroke(); ctx.restore();
}

function strokeBox(ctx, b, pad, r, color, a, lw = 2.4, dash = null) {
  if (!b || a <= 0.01) return;
  const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw;
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
  ctx.stroke(); ctx.restore();
}

function sparks(ctx, x, y, u, color, n = 6, spread = 18) {
  if (u <= 0 || u >= 1) return;
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = (1 - u) * 0.9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI2 + 0.3, d = 4 + u * spread;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.2, 2.8 * (1 - u)), 0, PI2); ctx.fill();
  }
  ctx.restore();
}

function curve(ctx, p0, c1, c2, p3, u, color, lw = 2.4, dash = null, r = 4.2) {
  const tu = clamp(u);
  if (tu <= 0) return p0;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i <= 22; i++) { const q = cubicPt(p0, c1, c2, p3, (i / 22) * tu); ctx.lineTo(q.x, q.y); }
  ctx.stroke(); ctx.setLineDash([]);
  const tip = cubicPt(p0, c1, c2, p3, tu);
  dot(ctx, tip.x, tip.y, r, color, 1); ctx.restore();
  return tip;
}

function routeBox(ctx, src, dst, u, color, lw = 2.4, dash = null, r = 4.2, railIdx = 0) {
  const side = dst.y < src.y + src.h - 4 && dst.x > src.x + src.w - 8;
  if (side) {
    const p0 = { x: src.x + src.w, y: src.cy }, p3 = { x: dst.x, y: dst.cy };
    const mx = mix(p0.x, p3.x, 0.5);
    return curve(ctx, p0, { x: mx, y: p0.y }, { x: mx, y: p3.y }, p3, u, color, lw, dash, r);
  }
  const rx = Math.max(4, Math.min(src.x, dst.x) - 8 - railIdx * 3);
  const p0 = { x: src.x, y: src.cy }, p3 = { x: dst.x, y: dst.cy };
  return curve(ctx, p0, { x: rx, y: p0.y }, { x: rx, y: p3.y }, p3, u, color, lw, dash, r);
}

const SCENES = {
  'two-approval-short-film': {
    holds: [2600, 2600, 2700, 2700],
    render({ beat, p, g, ctx, col, say, moving }) {
      const c5 = col('stop-5'), cBad = col('blocked'), cVer = col('verified'), cWarn = col('stop-8');
      const oldG = arr(g, 'old', 5), shG = arr(g, 'sh', 5), flG = arr(g, 'fl', 5), assump = arr(g, 'assump', 3);
      const laneShort = g('laneShort', true), assumeCard = g('assumeCard', true), proof = g('proofPlate', true);
      if (oldG.length < 5 || shG.length < 5 || flG.length < 5) return;

      say('oldPill', beat === 0 ? '5 pauses · stop & go' : 'Legacy: 5 sign-offs');
      say('shortPill', beat === 1 ? '2 approvals · clears render' : '30s clip: 2 yes');
      say('flagPill', beat === 2 ? 'Extra mock-up + render gates' : '>2m flagship');

      const ph = moving ? p : 0.72;
      if (beat === 0) {
        const idx = Math.min(4, Math.floor(ph * 5));
        const lp = (ph * 5) % 1;
        oldG.forEach((b, i) => {
          if (i < idx) strokeBox(ctx, b, 1, 9, cBad, 0.35, 1.8);
        });
        strokeBox(ctx, oldG[idx], 2 + lp * 3, 10, cBad, 0.9 - lp * 0.4, 2.6);
        ring(ctx, oldG[idx].x + oldG[idx].w - 10, oldG[idx].y + 10, 4 + lp * 12, cBad, (1 - lp) * 0.85, 2);
      } else if (beat === 1) {
        // Sequential strokeBox highlights across each gate card + outer top-edge progress track on the panel (never over card text)
        const f = ease(ph);
        const sIdx = Math.min(4, Math.floor(f * 5));
        const lp = (f * 5) % 1;
        if (laneShort) {
          const railY = laneShort.y - 3;
          const x0 = laneShort.x + 12, x1 = laneShort.x + laneShort.w - 12;
          const xEnd = mix(x0, x1, f);
          ln(ctx, x0, railY, x1, railY, col('line-strong'), 2);
          ln(ctx, x0, railY, xEnd, railY, sIdx === 4 ? cVer : c5, 3);
          dot(ctx, xEnd, railY, 3.8, sIdx === 4 ? cVer : c5, 1);
          if (ph > 0.78) sparks(ctx, x1, railY, seg(ph, 0.78, 1), cVer, 5, 12);
        }
        shG.forEach((b, i) => {
          if (i < sIdx) strokeBox(ctx, b, 1.5, 9, i === 4 ? cVer : c5, 0.42, 1.8);
        });
        strokeBox(ctx, shG[sIdx], 2 + lp * 2, 10, sIdx === 4 ? cVer : c5, 0.9 - lp * 0.25, 2.6);
        const pulse = moving ? Math.sin(p * PI2) : 0.6;
        strokeBox(ctx, shG[1], 1.5 + pulse * 1.2, 10, c5, 0.85, 2.4);
        strokeBox(ctx, shG[4], 1.5 - pulse * 1.2, 10, cVer, 0.9, 2.5);
      } else if (beat === 2) {
        // Compare short clip finishing quickly vs flagship holding extra mock-up/render gates
        const fs = ease(clamp(ph * 1.35));
        const ff = ease(ph);
        if (Math.abs(shG[0].cy - shG[4].cy) < 20) {
          dot(ctx, mix(shG[0].x + 6, shG[4].x + shG[4].w - 6, fs), shG[0].y - 7, 4, cVer, 0.9);
          const fx = mix(flG[0].x + 6, flG[4].x + flG[4].w - 6, ff);
          ln(ctx, flG[0].x + 6, flG[0].y - 7, fx, flG[0].y - 7, cWarn, 2.6, [5, 4]);
          dot(ctx, fx, flG[0].y - 7, 4.5, cWarn, 1);
        } else {
          const si = Math.min(4, Math.floor(fs * 5)), fi = Math.min(4, Math.floor(ff * 5));
          strokeBox(ctx, shG[si], 1.5, 9, cVer, 0.55, 2);
          strokeBox(ctx, flG[fi], 1.5, 9, cWarn, 0.7, 2);
        }
        const pulse = moving ? 0.5 + 0.4 * Math.sin(p * PI2 * 1.5) : 0.8;
        strokeBox(ctx, flG[2], 2.5, 10, cWarn, pulse, 2.5);
        strokeBox(ctx, flG[3], 2.5, 10, cWarn, pulse, 2.5);
      } else {
        // Outer left rail from short lane down to Assume & move card + cycle 3 stated assumptions
        const src = shG[0], dst = assumeCard;
        if (dst) {
          const rx = Math.max(6, Math.min(src.x, dst.x) - 8);
          const p0 = { x: src.x, y: src.cy }, p3 = { x: dst.x, y: dst.cy };
          curve(ctx, p0, { x: rx, y: p0.y }, { x: rx, y: p3.y }, p3, ease(seg(ph, 0.05, 0.65)), c5, 2.4, [4, 4], 4);
        }
        if (assump.length) {
          const ai = Math.floor(ph * assump.length) % assump.length;
          const lp = (ph * assump.length) % 1;
          strokeBox(ctx, assump[ai], 2 + lp * 2, 10, c5, 0.9 - lp * 0.35, 2.3);
        }
        if (proof) strokeBox(ctx, proof, 1.5, 10, cWarn, moving ? 0.35 + 0.35 * Math.sin(p * PI2) : 0.55, 2, [5, 4]);
      }
    },
  },

  'parallel-traps-stash-and-slots': {
    holds: [2500, 2700, 2700, 2900],
    render({ beat, p, g, ctx, col, put, say, moving }) {
      const c5 = col('stop-5'), cBad = col('blocked'), cVer = col('verified'), cWarn = col('stop-8');
      const wtA = g('wtA', true), wtB = g('wtB', true), shelf = g('stashShelf', true), ban = g('banRule', true);
      const oldMeter = g('oldMeter', true), oldBar = g('oldBar', true), waitBar = g('newWaitBar', true), renBar = g('newRenderBar', true), pass = g('passPill', true);
      const s1 = g('slot1', true), s2 = g('slot2', true);
      if (!wtA || !wtB || !shelf || !oldBar || !waitBar || !renBar) return;

      const ph = moving ? p : 1;
      const sHold = beat >= 2 ? mix(40, 100, ease(seg(ph, 0.04, 0.8))) : 35 + 25 * Math.sin(ph * PI2);
      put('s1-w', sHold.toFixed(1) + '%');
      put('s2-w', sHold.toFixed(1) + '%');
      const oldPct = beat === 2 ? ease(seg(ph, 0.04, 0.82)) * 100 : 100;
      const oldSec = beat === 2 ? Math.min(120, Math.round(oldPct * 1.2)) : 120;
      put('old-w', oldPct.toFixed(1) + '%');
      const wSec = beat === 3 ? mix(0, 128.8, ease(seg(ph, 0.05, 0.52))) : 128.8;
      const wPct = Math.max(4, (wSec / 600) * 100); // 10m = 600s budget
      const rPct = beat === 3 ? ease(seg(ph, 0.5, 0.94)) * 100 : 100;
      put('wait-w', wPct.toFixed(1) + '%');
      put('ren-w', rPct.toFixed(1) + '%');

      say('wtAState', beat === 1 ? 'Stray edit leaked!' : beat === 0 ? 'Parks work' : 'Separate folder');
      say('stashState', beat === 1 ? 'CROSS-DESK LEAK' : '1 shared shelf');
      say('oldClock', beat === 2 && oldSec < 120 ? `${oldSec}s / 120s total` : '120s · FALSE STALL');
      say('waitClock', `${wSec.toFixed(1)}s / 10m`);
      say('renderClock', beat === 3 && rPct < 99 ? `${Math.round(rPct * 1.2)}s / 120s` : '120s · PASS');
      say('slot1State', beat >= 2 ? 'Held busy (130s)' : 'Render slot 1');
      say('slot2State', beat >= 2 ? 'Held busy (130s)' : 'Render slot 2');

      if (beat === 0) {
        // Two separate folders with continuously marching dashed paths converging into one shared git stash shelf
        const drawTrack = (p0, c1, c2, p3, phase) => {
          ctx.save();
          ctx.strokeStyle = c5; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
          ctx.setLineDash([5, 4]);
          ctx.lineDashOffset = -phase * 56;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p3.x, p3.y); ctx.stroke();
          ctx.restore();
          [0, 0.5].forEach((off) => {
            const u = (phase * 1.25 + off) % 1;
            const pt = cubicPt(p0, c1, c2, p3, u);
            ring(ctx, pt.x, pt.y, 4.5 + Math.sin(u * Math.PI) * 2.5, c5, 0.45, 1.8);
            dot(ctx, pt.x, pt.y, 4.2, c5, 1);
            if (u > 0.78) ring(ctx, p3.x, p3.y, 4 + seg(u, 0.78, 1) * 10, cBad, (1 - seg(u, 0.78, 1)) * 0.8, 2);
          });
        };
        const p0a = { x: wtA.cx, y: wtA.y + wtA.h }, p3a = { x: mix(shelf.x, shelf.cx, 0.55), y: shelf.y };
        const p0b = { x: wtB.cx, y: wtB.y + wtB.h }, p3b = { x: mix(shelf.cx, shelf.x + shelf.w, 0.45), y: shelf.y };
        const myA = mix(p0a.y, p3a.y, 0.5), myB = mix(p0b.y, p3b.y, 0.5);
        drawTrack(p0a, { x: p0a.x, y: myA }, { x: p3a.x, y: myA }, p3a, ph);
        drawTrack(p0b, { x: p0b.x, y: myB }, { x: p3b.x, y: myB }, p3b, (ph + 0.25) % 1);
        const glow = moving ? 0.5 + 0.5 * Math.sin(ph * PI2 * 2) : 0.75;
        strokeBox(ctx, shelf, 1.5 + glow * 3, 10, c5, 0.45 + glow * 0.45, 2.4);
        strokeBox(ctx, wtA, 1.5, 9, c5, 0.25 + (moving ? 0.5 * (0.5 + 0.5 * Math.sin(ph * PI2)) : 0.35), 2);
        strokeBox(ctx, wtB, 1.5, 9, c5, 0.25 + (moving ? 0.5 * (0.5 - 0.5 * Math.sin(ph * PI2)) : 0.35), 2);
      } else if (beat === 1) {
        // Cross-desk leak: B -> shared stash -> A!
        const u1 = ease(seg(ph, 0.04, 0.42)), u2 = ease(seg(ph, 0.42, 0.84));
        const p0 = { x: wtB.cx, y: wtB.y + wtB.h }, mid = { x: shelf.cx, y: shelf.y }, p3 = { x: wtA.cx, y: wtA.y + wtA.h };
        curve(ctx, p0, { x: p0.x, y: mid.y - 4 }, { x: mid.x + 16, y: mid.y - 4 }, mid, u1, cBad, 2.8, null, 4.8);
        if (u2 > 0) curve(ctx, mid, { x: mid.x - 16, y: mid.y - 4 }, { x: p3.x, y: mid.y - 4 }, p3, u2, cBad, 2.8, null, 5);
        if (ph > 0.78) {
          strokeBox(ctx, wtA, 3, 10, cBad, 0.9, 2.6);
          sparks(ctx, wtA.cx, wtA.y + wtA.h, seg(ph, 0.78, 1), cBad, 6, 18);
        }
        if (ban) strokeBox(ctx, ban, 2, 12, cBad, moving ? 0.5 + 0.4 * Math.sin(p * PI2) : 0.75, 2);
      } else if (beat === 2) {
        // 2 slots busy for 130s tripping 120s total timer — crisp border pulse hugging the bar track (no floating circle)
        [s1, s2].forEach((b, i) => {
          if (b) strokeBox(ctx, b, 1.5, 10, cWarn, moving ? 0.4 + 0.35 * Math.sin((p + i * 0.4) * PI2) : 0.55, 2);
        });
        const pulse = moving ? 0.5 + 0.5 * Math.sin(ph * PI2 * 2) : 0.8;
        strokeBox(ctx, oldBar, 1.5 + pulse * 1.5, oldBar.h / 2 + 2, cBad, 0.55 + pulse * 0.35, 2.2);
        if (oldMeter && oldPct > 85) {
          strokeBox(ctx, oldMeter, 1.5 + pulse * 1.5, 10, cBad, 0.45 + pulse * 0.4, 2.4);
        }
      } else {
        // Split clock handoff: 128.8s wait logged -> handoff spark -> 120s pure render PASS
        const wx = waitBar.x + waitBar.w * (wPct / 100);
        const wPulse = moving ? 0.5 + 0.5 * Math.sin(ph * PI2 * 2) : 0.7;
        ring(ctx, wx, waitBar.cy, 5 + wPulse * 3.5, cWarn, 0.55 - wPulse * 0.2, 1.8);
        dot(ctx, wx, waitBar.cy, 4.2, cWarn, 1);
        strokeBox(ctx, waitBar, 1 + wPulse * 1.2, waitBar.h / 2 + 2, ph < 0.52 ? cWarn : cVer, 0.35 + wPulse * 0.3, 1.8);
        if (ph > 0.45 && ph < 0.65) {
          curve(ctx, { x: wx, y: waitBar.y + waitBar.h }, { x: wx, y: renBar.y - 4 }, { x: renBar.x + 8, y: renBar.y - 4 }, { x: renBar.x + 8, y: renBar.cy }, seg(ph, 0.45, 0.6), cVer, 2.2, [3, 3], 3.8);
        }
        const rx = renBar.x + renBar.w * (rPct / 100);
        dot(ctx, rx, renBar.cy, 4.5, cVer, 1);
        if (pass && ph > 0.85) {
          strokeBox(ctx, pass, 2.5, 14, cVer, 0.9, 2.4);
          sparks(ctx, pass.cx, pass.y, seg(ph, 0.85, 1), cVer, 6, 16);
        }
      }
    },
  },

  'four-field-decision-packet': {
    holds: [2500, 2600, 2800, 2800],
    render({ beat, p, g, ctx, col, say, moving }) {
      const c7 = col('stop-7'), cBad = col('blocked'), cVer = col('verified'), cHum = col('human');
      const chats = arr(g, 'chat', 5), fields = arr(g, 'f', 4);
      const inbox = g('inboxCard', true), clf = g('clfCard', true), barrier = g('gateWall', true), human = g('humanSlot', true);
      if (!chats.length || !inbox || !clf || !barrier || !human) return;

      const ph = moving ? p : 0.78;
      say('trayCount', beat === 0 ? '5 separate threads' : '3 asks · 2 FYI outside');
      say('clfState', beat === 2 ? 'Suggestion only!' : 'Advisory score');
      say('gateState', beat === 2 ? 'BLOCKED · wait for human' : beat === 3 ? 'Cleared by human' : 'Hard gate · waiting');
      say('humanState', beat === 3 ? 'Human clicked yes' : 'Needs human yes');

      if (beat === 0) {
        // Asynchronous pings popping across all 5 scattered chat threads
        chats.forEach((b, i) => {
          const lp = (ph * 1.45 + i * 0.21) % 1;
          ring(ctx, b.x + b.w - 10, b.cy, 4 + lp * 13, i === 1 || i === 2 ? col('ink-muted') : c7, (1 - lp) * 0.85, 2.2);
          if (i < chats.length - 1) {
            strokeBox(ctx, b, 1, 9, c7, lp < 0.35 ? (0.35 - lp) * 1.4 : 0, 1.8);
          }
        });
      } else if (beat === 1) {
        // 3 real asks converge into 4-field Coordinator packet; 2 FYIs stay outside
        const u = ease(seg(ph, 0.05, 0.7));
        [0, 3, 4].forEach((i, k) => {
          if (!chats[i]) return;
          routeBox(ctx, chats[i], inbox, clamp(u * 1.2 - k * 0.1), c7, 2.5, null, 4.2, k);
        });
        if (fields.length) {
          const fi = Math.min(3, Math.floor(seg(ph, 0.2, 0.96) * 4));
          strokeBox(ctx, fields[fi], 1.5, 9, c7, 0.85, 2.3);
        }
      } else if (beat === 2) {
        // High-confidence suggestion hits hard gate wall and bounces back
        const side = barrier.y < clf.y + clf.h && barrier.x > clf.x + clf.w - 8;
        const p0 = side ? { x: clf.x + clf.w, y: clf.cy } : { x: clf.cx, y: clf.y + clf.h };
        const p3 = side ? { x: barrier.x - 2, y: barrier.cy } : { x: barrier.cx, y: barrier.y - 2 };
        const hit = ease(seg(ph, 0.06, 0.52));
        const tip = curve(ctx, p0, { x: mix(p0.x, p3.x, 0.5), y: p0.y }, { x: mix(p0.x, p3.x, 0.5), y: p3.y }, p3, hit, c7, 2.8, null, 5);
        if (ph > 0.5) {
          const bp = seg(ph, 0.5, 1);
          const half = mix(10, Math.min(barrier.w * 0.46, 120), ease(bp));
          ctx.save(); ctx.globalAlpha = (1 - bp * 0.7);
          ln(ctx, side ? tip.x : barrier.cx - half, side ? Math.max(barrier.y + 6, tip.y - half * 0.4) : barrier.y - 2,
             side ? tip.x : barrier.cx + half, side ? Math.min(barrier.y + barrier.h - 6, tip.y + half * 0.4) : barrier.y - 2, cBad, 3.2);
          ctx.restore();
          strokeBox(ctx, barrier, 1.5 + bp * 2.5, 10, cBad, 0.9 - bp * 0.3, 2.5);
        }
      } else {
        // Human clicks yes: verified line bridges gate into human slot
        const u = ease(seg(ph, 0.08, 0.72));
        routeBox(ctx, barrier, human, u, cVer, 2.8, null, 4.8);
        strokeBox(ctx, human, 2 + (moving ? Math.sin(p * PI2) * 1.5 : 1), 15, cVer, 0.85, 2.6);
        if (ph > 0.72) sparks(ctx, human.x + human.w - 14, human.y + 12, seg(ph, 0.72, 1), cVer, 6, 16);
        strokeBox(ctx, inbox, 1.5, 15, cHum, 0.35, 1.8, [4, 4]);
      }
    },
  },

  'ten-rule-contradictions': {
    holds: [2500, 2600, 2700, 2900],
    render({ beat, p, g, ctx, col, say, moving }) {
      const c7 = col('stop-7'), cBad = col('blocked'), cVer = col('verified'), cWarn = col('stop-8');
      const clashes = arr(g, 'clash', 4), vss = arr(g, 'vs', 4), canons = arr(g, 'canon', 4);
      const sevH = g('sevHigh', true), stopFile = g('stopCard', true), stopBus = g('stopBus', true);
      const tgts = arr(g, 'tgt', 4);
      if (!clashes.length || !stopFile || !tgts.length) return;

      const ph = moving ? p : 0.8;
      say('clashCount', beat === 0 ? `${Math.round(mix(1, 10, ease(seg(ph, 0.04, 0.6))))} clashes` : '10 clashes found');
      say('canonState', beat === 2 ? 'Collapsing to links' : '1 source + links');
      say('stopState', beat === 3 ? 'FROZEN · merge refused' : 'STOP active');
      tgts.forEach((_, i) => {
        const word = i === 2 ? 'Refused' : 'Blocked';
        say('tgtState' + i, beat === 3 ? word.toUpperCase() : word);
      });

      if (beat === 0) {
        // Crisp strokeBox pulses on clash cards + small dots anchored cleanly beside each "vs" divider pill
        clashes.forEach((b, i) => {
          const pulse = moving ? 0.5 + 0.5 * Math.sin((ph + i * 0.22) * PI2) : 0.75;
          strokeBox(ctx, b, 1.5, 10, i === 3 ? cWarn : cBad, 0.25 + pulse * 0.55, 2);
          const v = vss[i];
          if (v) {
            strokeBox(ctx, v, 1 + pulse * 1.5, v.h / 2 + 2, cBad, 0.45 + pulse * 0.45, 1.8);
            dot(ctx, v.x - 4, v.cy, 2.6, c7, 0.5 + pulse * 0.5);
            dot(ctx, v.x + v.w + 4, v.cy, 2.6, cBad, 0.5 + pulse * 0.5);
          }
        });
      } else if (beat === 1) {
        // Highlight 3 High severity badge + top clashes + deleted Nov 30 schedule clash
        if (sevH) strokeBox(ctx, sevH, 2 + (moving ? Math.sin(p * PI2) * 1.5 : 1), 14, cBad, 0.9, 2.4);
        [0, 1].forEach((i) => {
          if (clashes[i]) strokeBox(ctx, clashes[i], 2, 10, cBad, moving ? 0.45 + 0.4 * Math.sin((p + i * 0.3) * PI2) : 0.75, 2.4);
        });
        if (clashes[3]) {
          strokeBox(ctx, clashes[3], 2, 10, cWarn, moving ? 0.45 + 0.4 * Math.sin(p * PI2) : 0.75, 2.2, [5, 4]);
          ring(ctx, clashes[3].x + clashes[3].w - 14, clashes[3].y + 12, 5 + (moving ? (p * 12) % 12 : 6), cWarn, 0.65, 2);
        }
      } else if (beat === 2) {
        // Clean converging routes from each clash card into its single canonical source link
        const u = ease(seg(ph, 0.05, 0.78));
        clashes.forEach((src, i) => {
          const dst = canons[i];
          if (!dst) return;
          routeBox(ctx, src, dst, clamp(u * 1.25 - i * 0.08), cVer, 2.4, null, 4.2, i);
          if (ph > 0.72) strokeBox(ctx, dst, 1.5, 10, cVer, 0.75, 2.2);
        });
      } else {
        // Horizontal bus rail inside the gutter above the target cards (outer gutters on 2x2 mobile grid)
        const busY = stopBus ? stopBus.cy : (stopFile.y + stopFile.h + tgts[0].y) / 2;
        const u = ease(seg(ph, 0.04, 0.85));
        const twoRow = tgts.length === 4 && tgts[2].y > tgts[0].y + tgts[0].h;
        ln(ctx, stopFile.cx, stopFile.y + stopFile.h, stopFile.cx, busY, cBad, 2.6);
        if (twoRow) {
          const lx = Math.max(4, tgts[0].x - 7);
          const rx = Math.min(stopFile.x + stopFile.w + 4, tgts[3].x + tgts[3].w + 7);
          ln(ctx, mix(stopFile.cx, lx, clamp(u * 1.2)), busY, mix(stopFile.cx, rx, clamp(u * 1.2)), busY, cBad, 2.6);
          [0, 1].forEach((i) => {
            const t = tgts[i];
            const reach = clamp((u - 0.1 - i * 0.14) * 3);
            if (reach <= 0) return;
            const ey = mix(busY, t.y, reach);
            ln(ctx, t.cx, busY, t.cx, ey, cBad, 2.4);
            dot(ctx, t.cx, ey, 3.8, cBad, 1);
            if (reach >= 0.95) strokeBox(ctx, t, 1.5, 10, cBad, 0.75, 2.2);
          });
          [2, 3].forEach((i, k) => {
            const t = tgts[i];
            const gx = k === 0 ? lx : rx;
            const reach = clamp((u - 0.38 - k * 0.12) * 3);
            if (reach <= 0) return;
            const ey = mix(busY, t.cy, reach);
            ln(ctx, gx, busY, gx, ey, cBad, 2.4);
            dot(ctx, gx, ey, 3.8, cBad, 1);
            if (reach >= 0.95) {
              const ex = k === 0 ? t.x : t.x + t.w;
              ln(ctx, gx, t.cy, ex, t.cy, cBad, 2.2);
              strokeBox(ctx, t, 1.5, 10, cBad, 0.75, 2.2);
            }
          });
        } else {
          ln(ctx, mix(stopFile.cx, tgts[0].cx, clamp(u * 1.2)), busY, mix(stopFile.cx, tgts[tgts.length - 1].cx, clamp(u * 1.2)), busY, cBad, 2.6);
          tgts.forEach((t, i) => {
            const reach = clamp((u - 0.1 - i * 0.14) * 3);
            if (reach <= 0) return;
            const ey = mix(busY, t.y, reach);
            ln(ctx, t.cx, busY, t.cx, ey, cBad, 2.4);
            dot(ctx, t.cx, ey, 3.8, cBad, 1);
            if (reach >= 0.95) strokeBox(ctx, t, 1.5, 10, cBad, 0.75, 2.2);
          });
        }
        strokeBox(ctx, stopFile, 2, 10, cBad, moving ? 0.55 + 0.35 * Math.sin(p * PI2) : 0.8, 2.5);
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
  const css = getComputedStyle(fig), colors = {};
  let boxes = {}, beat = 0, elapsed = 0, last = 0, drawn = 0, raf = 0, seen = false, paused = false, clock = 0;

  const s = {
    fig, ctx, $,
    col: (k) => (colors[k] ||= css.getPropertyValue('--ds-' + k).trim()),
    g: (k, live) => (live || boxes[k] === undefined ? (boxes[k] = at($(`[data-pt="${k}"]`), tilt)) : boxes[k]),
    put: (k, v) => fig.style.setProperty('--ds-w3b-' + k, v),
    say: (k, v) => { const el = $(`[data-w3b="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w3b"]').forEach(start);
