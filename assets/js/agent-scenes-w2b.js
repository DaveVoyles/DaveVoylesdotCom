// Wave w2b: catalog-lookup-without-vectors, tag-and-checkbox-sweep, skill-pack-sieve, ten-url-fetch-race.
// Every frame is a pure function of (beat, p), so jumps, pause, and reduced
// motion all land on the exact same crisp state.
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

function routeCurve(src, dst, canvasW) {
  const sideBySide = dst.y < src.y + src.h && dst.x > src.x + src.w - 8;
  if (sideBySide) {
    const p0 = { x: src.x + src.w, y: src.cy };
    const p1 = { x: dst.x, y: dst.cy };
    const m = (p0.x + p1.x) / 2;
    return { p0, c1: { x: m, y: p0.y }, c2: { x: m, y: p1.y }, p1, sideBySide: true };
  }
  const p0 = { x: src.x + src.w, y: src.cy };
  const p1 = { x: dst.x + dst.w, y: dst.cy };
  const railX = Math.min(canvasW - 5, Math.max(p0.x, p1.x) + 12);
  return { p0, c1: { x: railX, y: p0.y }, c2: { x: railX, y: p1.y }, p1, sideBySide: false };
}

function drawPacket(ctx, curve, u, color, r = 5) {
  ctx.save();
  for (let i = 3; i >= 0; i--) {
    const uu = clamp(u - i * 0.045);
    if (uu <= 0) continue;
    const pt = cubicPt(curve.p0, curve.c1, curve.c2, curve.p1, uu);
    ctx.globalAlpha = i === 0 ? 0.95 : 0.42 - i * 0.09;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, i === 0 ? r : Math.max(2, r - i * 0.9), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPath(ctx, curve, color, alpha, dashOffset, moving) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = alpha;
  ctx.setLineDash([6, 5]);
  ctx.lineDashOffset = moving ? dashOffset : 0;
  ctx.beginPath();
  ctx.moveTo(curve.p0.x, curve.p0.y);
  ctx.bezierCurveTo(curve.c1.x, curve.c1.y, curve.c2.x, curve.c2.y, curve.p1.x, curve.p1.y);
  ctx.stroke();
  ctx.restore();
}

function drawRing(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawRail(ctx, pts, u, color, alpha, dashOffset, moving, r = 5, corner = 5) {
  const lens = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    lens.push(l);
    total += l;
  }
  const sample = (t) => {
    let d = clamp(t) * total;
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) {
        const f = lens[i] ? clamp(d / lens[i]) : 0;
        return { x: mix(pts[i].x, pts[i + 1].x, f), y: mix(pts[i].y, pts[i + 1].y, f) };
      }
      d -= lens[i];
    }
    return pts[pts.length - 1];
  };
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.globalAlpha = alpha;
  ctx.setLineDash([5, 4]);
  ctx.lineDashOffset = moving ? dashOffset : 0;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    ctx.arcTo(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y, corner);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 3; i >= 0; i--) {
    const uu = clamp(u - i * 0.035);
    if (uu <= 0) continue;
    const pt = sample(uu);
    ctx.globalAlpha = i === 0 ? 0.95 : 0.4 - i * 0.08;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, i === 0 ? r : Math.max(2, r - i * 0.8), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const SCENES = {
  'catalog-lookup-without-vectors': {
    holds: [2500, 2600, 2600, 2800],
    render({ beat, p, t, g, ctx, col, put, say, moving, w }) {
      const status = [
        ['Step 1 of 4:', 'Question enters beside the 4-second inbox check.'],
        ['Step 2 of 4:', 'Assistant scans index.md once; zero embeddings needed.'],
        ['Step 3 of 4:', 'Opens one exact note from disk with git history underneath.'],
        ['Step 4 of 4:', 'Appends one dated line to log.md; next session sees it.'],
      ][beat];
      say('cat-status', status[0] + ' ' + status[1]);
      say('inbox-badge', beat === 0 ? '4s check active' : '4/4 routes proven');
      say('log-live', beat === 3 ? 'Today · note read (appended)' : 'Nov 30 · 4/4 routes passed');

      const mailW = beat === 0 && moving ? mix(18, 100, ease(seg(p, 0.05, 0.8))) : 100;
      put('mail-w', mailW + '%');
      put('log-o', beat === 3 ? (moving ? ease(seg(p, 0.15, 0.85)) : 1) : 0.72);
      put('log-y', (beat === 3 && moving ? (1 - ease(seg(p, 0.15, 0.85))) * 6 : 0) + 'px');

      const q = g('query'), mb = g('mailbox'), idx = g('index'), hit = g('matchrow'), note = g('note'), log = g('log');
      const dash = moving ? -(t / 30) : 0;

      if (q && mb && beat === 0) {
        const scanU = moving ? (t / 1300) % 1 : 0.86;
        const sx = mb.x + 8 + scanU * Math.max(8, mb.w - 16);
        ctx.save();
        ctx.strokeStyle = col('stop-3');
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(sx, mb.y + 4);
        ctx.lineTo(sx, mb.y + mb.h - 4);
        ctx.stroke();
        const grad = ctx.createLinearGradient(sx - 24, 0, sx, 0);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, col('stop-3'));
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.16;
        ctx.fillRect(Math.max(mb.x, sx - 24), mb.y + 4, Math.min(24, sx - mb.x), mb.h - 8);
        ctx.restore();
        const pulse = moving ? (t / 900) % 1 : 0.4;
        drawRing(ctx, q.x + q.w - 14, q.cy, 6 + pulse * 14, col('stop-3'), (1 - pulse) * 0.7);
      }

      if (q && idx && beat >= 1) {
        const c1 = routeCurve(q, idx, w);
        drawPath(ctx, c1, col('stop-3'), beat === 1 ? 0.75 : 0.32, dash, moving);
        const u = beat === 1 ? (moving ? (t / 1200) % 1 : 0.9) : (moving ? (t / 2200) % 1 : 0.9);
        drawPacket(ctx, c1, u, col('stop-3'), beat === 1 ? 5.2 : 3.4);
      }

      if (idx && hit && beat === 1) {
        const sy = idx.y + 6 + (moving ? ease(seg(p, 0.08, 0.72)) : 1) * (hit.cy - idx.y - 6);
        ctx.save();
        ctx.fillStyle = col('stop-3');
        ctx.globalAlpha = 0.18;
        ctx.fillRect(idx.x + 3, sy - 9, idx.w - 6, 18);
        ctx.strokeStyle = col('stop-3');
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.7;
        ctx.strokeRect(hit.x - 1, hit.y - 1, hit.w + 2, hit.h + 2);
        ctx.restore();
      }

      if (hit && note && beat >= 2) {
        const c2 = routeCurve(hit, note, w);
        drawPath(ctx, c2, col('verified'), beat === 2 ? 0.8 : 0.36, dash, moving);
        const u = beat === 2 ? (moving ? ease(seg(p, 0.05, 0.72)) : 1) : (moving ? (t / 2000 + 0.3) % 1 : 0.9);
        drawPacket(ctx, c2, u, col('verified'), beat === 2 ? 5.4 : 3.5);
        if (beat === 2) {
          const ring = moving ? (t / 950) % 1 : 0.35;
          drawRing(ctx, note.x + 18, note.y + 20, 7 + ring * 20, col('verified'), (1 - ring) * 0.75);
        }
      }

      if (note && log && beat === 3) {
        const p1 = { x: log.x + log.w - 14, y: log.y + log.h - 10 };
        const sideBySide = note.x > log.x + log.w - 8;
        let ringPt = p1;
        if (sideBySide) {
          const c3 = { p0: { x: note.x, y: note.cy + 14 }, c1: { x: (note.x + p1.x) / 2, y: p1.y + 18 }, c2: { x: p1.x + 28, y: p1.y }, p1 };
          drawPath(ctx, c3, col('stop-3'), 0.75, dash, moving);
          drawPacket(ctx, c3, moving ? (t / 1350) % 1 : 0.92, col('stop-3'), 5);
        } else {
          const railX = Math.max(5, Math.min(note.x, log.x) - 7);
          const pLeft = { x: log.x, y: log.cy };
          drawRail(
            ctx,
            [{ x: note.x, y: note.cy }, { x: railX, y: note.cy }, { x: railX, y: pLeft.y }, pLeft],
            moving ? (t / 1350) % 1 : 0.92,
            col('stop-3'),
            0.75,
            dash,
            moving,
            4.8,
            4,
          );
          ringPt = pLeft;
        }
        const ring = moving ? (t / 1000) % 1 : 0.38;
        drawRing(ctx, ringPt.x, ringPt.y, 5 + ring * 16, col('verified'), (1 - ring) * 0.75);
      }
    },
  },

  'tag-and-checkbox-sweep': {
    holds: [2500, 2600, 2600, 2900],
    render({ beat, p, t, g, ctx, col, put, say, moving, w }) {
      const e = moving ? ease(seg(p, 0.08, 0.85)) : 1;
      const tagNum = beat === 0 ? 385 : beat === 1 ? Math.round(mix(368, 77, e)) : 77;
      const boxNum = beat < 2 ? 162 : beat === 2 ? Math.round(mix(162, 133, e)) : Math.round(mix(136, 120, e));
      const ruleKb = beat < 3 ? '32.8 KB' : mix(32.8, 27.8, e).toFixed(1) + ' KB';

      say('tag-count', tagNum);
      say('tag-sub', beat === 0 ? '231 used once in full audit' : beat === 1 ? '368 in-scope -> 77 (52 canon, 26 names)' : '295 aliases mapped · Sunday report');
      say('box-count', boxNum);
      say('box-sub', beat < 2 ? 'Overdue items from September' : beat === 2 ? '29 closed in one pass · Dec 20: 133' : '120 left · expiry date on each box');
      say('rule-kb', ruleKb);
      say('rule-sub', beat < 3 ? 'Active rules + old stories mixed together' : 'Stories archived · 5.0 KB lighter');

      put('tag-w', (tagNum / 385 * 100).toFixed(1) + '%');
      put('box-w', (boxNum / 162 * 100).toFixed(1) + '%');
      put('rule-w', (beat < 3 ? 100 : mix(100, 84.8, e)).toFixed(1) + '%');

      const tt = g('tagtrack'), bt = g('boxtrack'), rt = g('ruletrack'), arc = g('archive');
      if (tt && beat === 0) {
        for (let i = 0; i < 14; i++) {
          const ph = (i * 0.17 + (moving ? t / 2600 : 0.25)) % 1;
          const x = tt.x + 12 + ((i * 53 + (moving ? t * 0.015 : 0)) % Math.max(20, tt.w - 24));
          const y = tt.y + 8 + Math.sin(ph * Math.PI * 2 + i) * 7 + (i % 3) * 4;
          ctx.fillStyle = i % 3 === 0 ? col('stop-7') : col('stop-3');
          ctx.globalAlpha = 0.52;
          ctx.beginPath();
          ctx.arc(x, Math.min(tt.y + tt.h - 4, Math.max(tt.y + 4, y)), 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (tt && beat === 1) {
        const tx = tt.x + tt.w * 0.21;
        for (let i = 0; i < 8; i++) {
          const u = moving ? ((t / 1100 + i * 0.12) % 1) : 0.85;
          const sx = tt.x + tt.w * (0.42 + (i / 8) * 0.54);
          const x = mix(sx, tx, ease(u));
          const y = tt.y + 11 + Math.sin(u * Math.PI) * (i % 2 ? -9 : 9);
          ctx.fillStyle = i % 2 ? col('stop-2') : col('stop-3');
          ctx.globalAlpha = (1 - u * 0.55) * 0.85;
          ctx.beginPath();
          ctx.arc(x, y, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (bt && beat === 2) {
        for (let i = 0; i < 5; i++) {
          const u = moving ? ((t / 1200 + i * 0.2) % 1) : 0.55;
          const bx = bt.x + bt.w * (0.72 + i * 0.06);
          const by = bt.y + 10 - u * 16;
          ctx.save();
          ctx.strokeStyle = col('stop-7');
          ctx.lineWidth = 2;
          ctx.globalAlpha = (1 - u) * 0.88;
          ctx.beginPath();
          ctx.moveTo(bx - 4, by - 4);
          ctx.lineTo(bx + 4, by + 4);
          ctx.moveTo(bx + 4, by - 4);
          ctx.lineTo(bx - 4, by + 4);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (rt && arc && beat === 3) {
        const stacked = arc.y >= rt.y + rt.h - 2;
        const dashOff = moving ? -(t / 28) : 0;
        if (stacked) {
          const rightEdge = Math.min(w - 5, rt.x + rt.w + 8);
          const p0 = { x: rt.x + rt.w, y: rt.cy };
          const p1 = { x: arc.x + arc.w + 2, y: arc.cy };
          drawRail(
            ctx,
            [p0, { x: rightEdge, y: p0.y }, { x: rightEdge, y: p1.y }, p1],
            moving ? (t / 1300) % 1 : 0.9,
            col('stop-3'),
            0.7,
            dashOff,
            moving,
            4.2,
            5,
          );
        } else {
          const p0 = { x: rt.x + rt.w * 0.92, y: rt.y - 1 };
          const p1 = { x: arc.cx, y: arc.y - 2 };
          const cp = { x: mix(p0.x, p1.x, 0.5), y: Math.min(p0.y, p1.y) - 16 };
          ctx.save();
          ctx.strokeStyle = col('stop-3');
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.lineDashOffset = dashOff;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(cp.x, cp.y, p1.x, p1.y);
          ctx.stroke();
          const pt = quadPt(p0, cp, p1, moving ? (t / 1300) % 1 : 0.9);
          ctx.fillStyle = col('verified');
          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (bt) {
          const sx = bt.x + 8 + (moving ? (t / 1500) % 1 : 0.72) * Math.max(12, bt.w * 0.72);
          drawRing(ctx, sx, bt.y + 11, 8, col('verified'), 0.45);
        }
      }
      ctx.globalAlpha = 1;
    },
  },

  'skill-pack-sieve': {
    holds: [2400, 2600, 2600, 2800],
    render({ beat, p, t, g, ctx, col, say, moving, w }) {
      say('sieve-status', [
        '16 cards enter from jakubkrehel/skills v1.23.0 (13,048 stars, 0 scripts).',
        '3 checks catch phantom rows, 12-caller overlaps, and 5,250 B bloat.',
        'Only 4 exact measurements squeeze through to the reference sheet.',
        'Result: 0 wholesale installs, 1 compact sheet, 4 procedures adapted.',
      ][beat]);
      say('reject-count', beat === 0 ? 'Inspecting 16 cards' : '0 wholesale installs');
      say('keep-count', beat < 2 ? 'Waiting for filter' : '4 values · 1 sheet');

      const pack = g('pack'), sieve = g('sieve'), rej = g('reject'), keep = g('keep');
      const dash = moving ? -(t / 28) : 0;

      if (pack && sieve) {
        const cIn = routeCurve(pack, sieve, w);
        drawPath(ctx, cIn, col('stop-4'), beat === 0 ? 0.8 : 0.35, dash, moving);
        const count = beat === 0 ? 6 : 3;
        for (let i = 0; i < count; i++) {
          const u = moving ? ((t / (beat === 0 ? 1100 : 1900) + i / count) % 1) : 0.82;
          drawPacket(ctx, cIn, u, col('stop-4'), beat === 0 ? 4.4 : 3.2);
        }
      }

      if (beat === 0 && pack) {
        const sy = pack.y + 8 + (moving ? (t / 1300) % 1 : 0.55) * Math.max(12, pack.h - 16);
        ctx.save();
        ctx.strokeStyle = col('stop-4');
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(pack.x + 6, sy);
        ctx.lineTo(pack.x + pack.w - 6, sy);
        ctx.stroke();
        ctx.restore();
      }

      if (sieve && rej && beat >= 1) {
        for (let i = 0; i < 3; i++) {
          const f = g('f' + i) || sieve;
          const cRej = routeCurve(f, rej, w);
          drawPath(ctx, cRej, col('blocked'), beat === 1 ? 0.68 : 0.26, dash, moving);
          if (beat === 1) {
            drawPacket(ctx, cRej, moving ? (t / 1150 + i * 0.32) % 1 : 0.88, col('blocked'), 4.2);
          }
        }
      }

      if (sieve && keep && beat >= 2) {
        const f2 = g('f2') || sieve;
        const cKeep = routeCurve(f2, keep, w);
        drawPath(ctx, cKeep, col('verified'), beat === 2 ? 0.8 : 0.45, dash, moving);
        const count = beat === 2 ? 4 : 2;
        for (let i = 0; i < count; i++) {
          const u = moving ? ((t / (beat === 2 ? 1200 : 2100) + i / count) % 1) : 0.92;
          drawPacket(ctx, cKeep, u, col('verified'), beat === 2 ? 4.4 : 3.2);
        }
        for (let i = 0; i < 4; i++) {
          const val = g('val' + i);
          if (!val) continue;
          const pulse = moving ? 0.5 + 0.5 * Math.sin(t / (beat === 2 ? 260 : 420) - i * 0.85) : 0.8;
          ctx.save();
          ctx.strokeStyle = col('verified');
          ctx.lineWidth = beat === 2 ? 2 : 1.6;
          ctx.globalAlpha = beat === 2 ? 0.25 + 0.6 * pulse : 0.16 + 0.35 * pulse;
          ctx.beginPath();
          ctx.roundRect(val.x - 1, val.y - 1, val.w + 2, val.h + 2, 6);
          ctx.stroke();
          ctx.restore();
        }
      }

      if (beat === 3 && keep) {
        const pulse = moving ? 0.5 + 0.5 * Math.sin(t / 260) : 0.8;
        ctx.save();
        ctx.strokeStyle = col('verified');
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.25 + 0.5 * pulse;
        ctx.beginPath();
        ctx.roundRect(keep.x - 3, keep.y - 3, keep.w + 6, keep.h + 6, 16);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
  },

  'ten-url-fetch-race': {
    holds: [2600, 2600, 2600, 2900],
    render({ beat, p, t, g, ctx, col, put, say, moving }) {
      const e = moving ? ease(seg(p, 0.06, 0.8)) : 1;
      const aBulk = beat === 0 ? mix(18, 67.7, e) : 67.7;
      const aGh = beat === 0 ? mix(3, 12.5, e) : 12.5;
      const bBulk = beat === 0 ? mix(14, 100, e) : 100;
      const bGh = beat === 0 ? mix(4, 100, e) : 100;

      put('ra-bulk', aBulk.toFixed(1) + '%');
      put('ra-gh', aGh.toFixed(1) + '%');
      put('rb-bulk', bBulk.toFixed(1) + '%');
      put('rb-gh', bGh.toFixed(1) + '%');

      say('fetch-time', beat === 0 ? '0.29s' : '3.12s');
      say('fetch-sub', beat === 0 ? 'GH Docs · 8x faster than Chrome' : '9 of 10 read · 54 MB setup');
      say('crawl-time', beat === 0 ? '2.32s' : '4.61s');
      say('crawl-sub', beat === 0 ? 'GH Docs · +extra sidebar links' : '10 of 10 read · +48% slower');
      say('race-verdict', [
        'Static docs: simple fetch wins GH Docs 0.29s vs 2.32s (8x gap).',
        'JS wall: simple fetch got 0 B on Reddit; Chrome passed in 3.83s (317 MB).',
        'Tailwind docs: simple fetch flattened 12 shell blocks; Chrome kept all 12.',
        'Keep simple fetch by default; route only those 2 narrow walls to Chrome.',
      ][beat]);

      const tA = g('trackA'), tB = g('trackB'), w0 = g('win0'), w1 = g('win1');

      if (tA && tB) {
        const yA = tA.y + tA.h - 14, yB = tB.y + tB.h - 14;
        const speedA = moving ? ((t / 950) % 1) : 0.85;
        const speedB = moving ? ((t / 2400) % 1) : 0.35;
        const rxA = tA.x + 86 + speedA * Math.max(20, tA.w - 140);
        const rxB = tB.x + 86 + speedB * Math.max(20, tB.w - 140);

        if (beat === 0 || beat === 3) {
          ctx.fillStyle = col('verified');
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(rxA, yA, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = col('stop-4');
          ctx.beginPath();
          ctx.arc(rxB, yB, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (w0 && beat === 1) {
        const hit = moving ? (t / 1000) % 1 : 0.45;
        drawRing(ctx, w0.x + 22, w0.cy, 6 + hit * 18, col('blocked'), (1 - hit) * 0.72);
        const sx = w0.x + 12 + (moving ? (t / 1300) % 1 : 0.75) * Math.max(24, w0.w - 24);
        ctx.fillStyle = col('stop-4');
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(sx, w0.y + w0.h - 8, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (w1 && beat === 2) {
        const baseY = w1.y + w1.h - 7;
        for (let i = 0; i < 12; i++) {
          const bx = w1.x + 12 + i * Math.min(12, Math.max(6, (w1.w - 24) / 12));
          const wave = moving ? 0.5 + 0.5 * Math.sin(t / 240 + i * 0.55) : 0.9;
          const bh = 4 + wave * 9;
          ctx.fillStyle = col('verified');
          ctx.globalAlpha = 0.82;
          ctx.fillRect(bx, baseY - bh, 4, bh);
        }
      }

      if (beat === 3 && tA && w0 && w1) {
        const lA = g('laneA') || tA;
        const railX = Math.max(5, Math.min(lA.x, w0.x, w1.x) - 8);
        const dashOff = moving ? -(t / 30) : 0;
        [w0, w1].forEach((win, i) => {
          const p0 = { x: lA.x, y: lA.cy + i * 10 };
          const p1 = { x: win.x, y: win.cy };
          drawRail(
            ctx,
            [p0, { x: railX, y: p0.y }, { x: railX, y: p1.y }, p1],
            moving ? (t / 1500 + i * 0.45) % 1 : 0.88,
            col('stop-4'),
            0.7,
            dashOff,
            moving,
            4,
            4,
          );
        });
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
    put: (k, v) => fig.style.setProperty('--ds-w2b-' + k, v),
    say: (k, v) => { const el = $(`[data-w2b="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
  };

  function paint(run) {
    if (!tilt.clientWidth || !tilt.clientHeight) return;
    ctx.clearRect(0, 0, tilt.clientWidth, tilt.clientHeight);
    s.beat = beat;
    s.p = clamp(elapsed / def.holds[beat]);
    s.t = clock;
    s.moving = run;
    s.w = tilt.clientWidth;
    s.h = tilt.clientHeight;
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w2b"]').forEach(start);
