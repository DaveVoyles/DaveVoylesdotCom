// Wave w3a: two-mac-sync-states, codegraph-eighty-gate (Stop 3)
// and reply-draft-signature-guard, audio-plan-before-pay (Stop 4).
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

function ring(ctx, x, y, r, color, a, lw = 2.2) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.arc(x, y, r, 0, PI2); ctx.stroke(); ctx.restore();
}

function sparks(ctx, x, y, u, color, n = 6, spread = 16) {
  if (u <= 0 || u >= 1) return;
  ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = (1 - u) * 0.9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI2 + 0.4, d = 4 + u * spread;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.max(1.2, 2.8 * (1 - u)), 0, PI2); ctx.fill();
  }
  ctx.restore();
}

function isSide(a, b) {
  return Math.abs(a.cy - b.cy) < Math.max(a.h, b.h) * 0.65 && Math.abs(a.cx - b.cx) > Math.min(a.w, b.w) * 0.6;
}

function routeLink(ctx, src, dst, u, color, lw, dash, dotR = 4.8) {
  if (!src || !dst) return;
  const side = isSide(src, dst);
  let p0, p3, c1, c2;
  if (side) {
    const right = dst.cx > src.cx;
    p0 = { x: right ? src.x + src.w : src.x, y: src.cy };
    p3 = { x: right ? dst.x : dst.x + dst.w, y: dst.cy };
    c1 = { x: mix(p0.x, p3.x, 0.45), y: p0.y };
    c2 = { x: mix(p0.x, p3.x, 0.55), y: p3.y };
  } else {
    const railX = Math.max(6, Math.min(src.x, dst.x) - 8);
    p0 = { x: src.x + 2, y: src.cy };
    p3 = { x: dst.x + 2, y: dst.cy };
    c1 = { x: railX, y: p0.y };
    c2 = { x: railX, y: p3.y };
  }
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i <= 22; i++) {
    const q = cubicPt(p0, c1, c2, p3, (i / 22) * u);
    ctx.lineTo(q.x, q.y);
  }
  ctx.stroke(); ctx.setLineDash([]);
  const tip = cubicPt(p0, c1, c2, p3, u);
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(tip.x, tip.y, dotR, 0, PI2); ctx.fill(); ctx.restore();
  return tip;
}

const SCENES = {
  'two-mac-sync-states': {
    holds: [2500, 2500, 2800, 2900],
    render({ beat, p, g, ctx, col, put, say, fig, moving }) {
      const ph = moving ? p : 0.72;
      const secs = Math.round((1 - (beat === 3 ? (ph * 0.65) : ph)) * 900);
      put('ring', String(Math.round((secs / 900) * 100)));
      say('timer', `${secs}s`);
      say('deskPill', ['Behind · FF pull', 'Ahead · Push', 'Dirty · Skip', 'Clean · Open'][beat]);
      say('lapPill', ['Synced', 'Synced', 'Offline · Quiet log', 'Clean · Open'][beat]);
      say('deskState', ['Clean & behind', 'Clean & ahead', 'Unsaved edits', 'Named steward'][beat]);
      say('lapState', ['Clean copy', 'Pulled latest', 'No connection', 'Named steward'][beat]);
      say('status', [
        'Beat 1/4: Clean & behind runs a fast-forward pull from GitHub.',
        'Beat 2/4: Clean & ahead pushes finished edits to the master binder.',
        'Beat 3/4: Dirty or offline skips and logs quietly: no auto-rebase, no force-push.',
        'Beat 4/4: Open writes with named stewards per domain; secrets, PII & raw email barred.',
      ][beat]);
      fig.querySelectorAll('.w3a-state-tile').forEach((el, i) => {
        el.dataset.active = beat === 2 ? (i === 2 || i === 3 ? '1' : '0') : beat === 3 ? '0' : (i === beat ? '1' : '0');
      });

      const desk = g('desk'), hub = g('hub'), lap = g('lap'), fence = g('fence'), tl = g('timeline');
      if (!desk || !hub || !lap) return;
      const cStop = col('stop-3'), cVer = col('verified'), cBad = col('blocked'), cWarn = col('warn');

      if (beat === 0) {
        const u = ease((ph * 1.18) % 1);
        routeLink(ctx, hub, desk, u, cStop, 2.8, null, 5);
        routeLink(ctx, hub, lap, ease(((ph * 1.18) + 0.35) % 1), cStop, 2.2, [4, 4], 3.8);
        strokeBox(ctx, desk, 3, 15, cStop, 0.45 + 0.35 * Math.sin(ph * PI2), 2.4);
      } else if (beat === 1) {
        const u = ease((ph * 1.18) % 1);
        routeLink(ctx, desk, hub, u, cVer, 3, null, 5);
        strokeBox(ctx, hub, 3, 15, cVer, 0.45 + 0.35 * Math.sin(ph * PI2), 2.4);
        if (ph > 0.72) sparks(ctx, hub.cx, hub.y + 4, seg(ph, 0.72, 1), cVer, 6, 14);
      } else if (beat === 2) {
        const u = ease(seg(ph, 0.05, 0.65));
        const stopU = Math.min(0.48, u * 0.75);
        const pt = routeLink(ctx, desk, hub, stopU, cBad, 2.8, [5, 4], 4.8);
        if (pt) {
          ring(ctx, pt.x, pt.y, 7 + ((ph * 1.8) % 1) * 14, cBad, (1 - ((ph * 1.8) % 1)) * 0.85, 2.2);
          sparks(ctx, pt.x, pt.y, (ph * 1.4) % 1, cBad, 5, 13);
        }
        routeLink(ctx, lap, hub, Math.min(0.35, ((ph * 0.8) % 0.5)), cWarn, 2.2, [4, 5], 3.8);
        strokeBox(ctx, desk, 3, 15, cBad, 0.4 + 0.35 * Math.sin(ph * PI2), 2.4, [6, 4]);
      } else {
        if (tl) {
          const sx = mix(tl.x + 8, tl.x + tl.w - 8, ease(ph));
          ctx.save(); ctx.strokeStyle = cVer; ctx.globalAlpha = 0.75; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(sx, tl.y); ctx.lineTo(sx, tl.y + tl.h); ctx.stroke(); ctx.restore();
          strokeBox(ctx, tl, 2, 10, cVer, 0.38 + 0.28 * Math.sin(ph * PI2), 2);
        }
        if (fence) {
          strokeBox(ctx, fence, 2, 10, cBad, 0.52 + 0.35 * Math.sin(ph * PI2), 2.2, [5, 4]);
        }
      }
    },
  },

  'codegraph-eighty-gate': {
    holds: [2500, 2500, 2800, 2900],
    render({ beat, p, g, ctx, col, say, fig, moving }) {
      const ph = moving ? p : 0.72;
      say('status', [
        'Beat 1/4: Skills library clears the 80% gate at ~95%: only repo kept indexed.',
        'Beat 2/4: Website repo stops at 78.3%: build/deploy shell scripts cost it the gate.',
        'Beat 3/4: Silence lies: 139 extensionless scripts (57,223 lines) & 9 video tools stay invisible.',
        'Beat 4/4: 1 kept, 5 deleted. Filed upstream issues #3819 and #1899 instead of renaming.',
      ][beat]);
      fig.querySelectorAll('.w3a-repo-row').forEach((el, i) => {
        el.dataset.dim = (beat === 0 && i !== 0) || (beat === 1 && i !== 1) ? '1' : '0';
        el.classList.toggle('is-focus', (beat === 0 && i === 0) || (beat === 1 && i === 1) || (beat === 2 && (i === 2 || i === 5)));
      });

      const r0 = g('row0'), r1 = g('row1'), r2 = g('row2'), r5 = g('row5');
      const silence = g('silence'), issues = g('issues');
      const cStop = col('stop-3'), cVer = col('verified'), cWarn = col('warn'), cBad = col('blocked');

      if (beat === 0 && r0) {
        strokeBox(ctx, r0, 2, 10, cVer, 0.55 + 0.35 * Math.sin(ph * PI2), 2.5);
        const sx = mix(r0.x + 8, r0.x + r0.w - 8, (ph * 1.15) % 1);
        ring(ctx, sx, r0.y + r0.h - 4, 4 + ((ph * 1.6) % 1) * 9, cVer, 0.65, 2);
      } else if (beat === 1 && r1) {
        strokeBox(ctx, r1, 2, 10, cWarn, 0.55 + 0.35 * Math.sin(ph * PI2), 2.5);
        const t1 = g('track1');
        if (t1) {
          const gx = t1.x + t1.w * 0.8;
          const px = t1.x + t1.w * Math.min(0.783, 0.1 + ease(ph) * 0.683);
          ring(ctx, gx, t1.cy, 6 + ((ph * 2) % 1) * 14, cBad, (1 - ((ph * 2) % 1)) * 0.8, 2);
          ctx.save(); ctx.fillStyle = cWarn; ctx.beginPath(); ctx.arc(px, t1.cy, 4.5, 0, PI2); ctx.fill(); ctx.restore();
        }
      } else if (beat === 2) {
        if (silence) strokeBox(ctx, silence, 3, 15, cBad, 0.45 + 0.35 * Math.sin(ph * PI2), 2.4, [6, 4]);
        [r2, r5].forEach((b, k) => {
          if (!b) return;
          const q = (ph * 1.2 + k * 0.4) % 1;
          const sx = mix(b.x + 8, b.x + b.w - 8, q);
          ctx.save(); ctx.strokeStyle = cBad; ctx.globalAlpha = 0.7; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.moveTo(sx, b.y + 3); ctx.lineTo(sx, b.y + b.h - 3); ctx.stroke(); ctx.restore();
        });
      } else {
        if (r0) strokeBox(ctx, r0, 2, 10, cVer, 0.72, 2.4);
        if (issues) {
          strokeBox(ctx, issues, 3, 15, cStop, 0.45 + 0.35 * Math.sin(ph * PI2), 2.4);
          sparks(ctx, issues.x + issues.w - 10, issues.y + 8, (ph * 1.1) % 1, cStop, 5, 12);
        }
      }
    },
  },

  'reply-draft-signature-guard': {
    holds: [2400, 2700, 2700, 2800],
    render({ beat, p, g, ctx, col, say, fig, moving }) {
      const ph = moving ? p : 0.72;
      const sigEl = fig.querySelector('[data-w3a-sig]');
      if (sigEl) sigEl.dataset.stripped = beat === 1 ? '1' : '0';
      say('draftMode', ['Anchored reply', 'In-place edit', 'Fresh reply draft', 'Parked in Drafts'][beat]);
      say('sigState', beat === 1 ? 'STRIPPED by API' : 'Kept intact');
      say('threadState', beat === 1 ? 'Orphan risk' : 'Anchored');
      say('trayState', beat === 3 ? 'Ready · Human sends' : beat === 1 ? 'Unsafe to send' : 'Awaiting review');
      say('trayThread', beat === 1 ? 'Orphan risk' : 'Latest inbound');
      say('traySig', beat === 1 ? 'Stripped by API' : 'Account intact');
      say('status', [
        'Beat 1/4: Inbound thread anchors the reply target; school/external mail stays manual paste-only.',
        'Beat 2/4: Editing a draft in place strips the Gmail signature and risks splitting the thread.',
        'Beat 3/4: Building a fresh reply draft keeps thread + signature intact; no hollow closing.',
        'Beat 4/4: Parked in the Drafts tray: Send stays locked to a human.',
      ][beat]);

      const inbound = g('inbound'), composer = g('composer'), sig = g('sig'), tray = g('tray'), lock = g('sendLock'), ban = g('banPhrase');
      if (!inbound || !composer || !tray) return;
      const cStop = col('stop-4'), cVer = col('verified'), cBad = col('blocked'), cWarn = col('warn');

      if (beat === 0) {
        routeLink(ctx, inbound, composer, ease((ph * 1.15) % 1), cStop, 2.6, [4, 4], 4.5);
        strokeBox(ctx, inbound, 3, 15, cStop, 0.45 + 0.35 * Math.sin(ph * PI2), 2.4);
      } else if (beat === 1) {
        const pt = routeLink(ctx, inbound, composer, Math.min(0.45, ease(ph) * 0.6), cBad, 2.6, [5, 5], 4.5);
        if (pt) sparks(ctx, pt.x, pt.y, (ph * 1.5) % 1, cBad, 6, 13);
        if (sig) {
          strokeBox(ctx, sig, 2, 10, cBad, 0.55 + 0.35 * Math.sin(ph * PI2), 2.4, [5, 3]);
        }
      } else if (beat === 2) {
        routeLink(ctx, inbound, composer, ease((ph * 1.15) % 1), cVer, 2.8, null, 5);
        if (sig) strokeBox(ctx, sig, 2, 10, cVer, 0.5 + 0.35 * Math.sin(ph * PI2), 2.3);
        if (ban) {
          const bp = (ph * 1.6) % 1;
          strokeBox(ctx, ban, 2, 7, cBad, 0.35 + (1 - bp) * 0.4, 1.8, [3, 3]);
        }
      } else {
        routeLink(ctx, composer, tray, ease((ph * 1.15) % 1), cVer, 2.8, null, 5);
        if (lock) {
          strokeBox(ctx, lock, 2 + ((ph * 1.5) % 1) * 3, 10, cWarn, 0.85 - ((ph * 1.5) % 1) * 0.5, 2.4);
        }
      }
    },
  },

  'audio-plan-before-pay': {
    holds: [2400, 2600, 2800, 2900],
    render({ beat, p, g, ctx, col, say, fig, moving }) {
      const ph = moving ? p : 0.72;
      say('status', [
        'Beat 1/4: Write all 5 style dimensions; skipped slots fall back to generic defaults.',
        'Beat 2/4: Call the 0-credit composition plan first (≤30 chunks, 3–120s each, 3–600s total).',
        'Beat 3/4: Dec 31 guardrails require no-vocals per chunk and refuse 30s vs 180s pre-bill.',
        'Beat 4/4: Paid render pins music_v2_5 (music_v1 retires Jan 31, 2027).',
      ][beat]);

      fig.querySelectorAll('.w3a-dial-fill').forEach((el, i) => {
        const base = [82, 68, 76, 88, 92][i];
        const w = beat === 0 ? Math.max(22, Math.round(base * (0.45 + 0.55 * Math.sin(ph * PI2 + i * 0.7) * 0.3 + 0.38))) : base;
        el.style.width = w + '%';
      });
      fig.querySelectorAll('.w3a-wave-bars span').forEach((el, i) => {
        const amp = beat === 3 ? 28 + 66 * Math.abs(Math.sin(ph * PI2 * 1.5 + i * 0.55)) : 28 + 18 * Math.abs(Math.sin(i * 0.9));
        el.style.height = Math.round(amp) + '%';
        el.style.opacity = beat === 3 ? '0.95' : '0.45';
      });

      const dials = g('dials'), plan = g('plan'), guards = g('guards'), compose = g('compose'), badRule = g('badRule');
      if (!dials || !plan || !guards) return;
      const cStop = col('stop-4'), cVer = col('verified'), cBad = col('blocked');

      if (beat === 0) {
        strokeBox(ctx, dials, 3, 15, cStop, 0.45 + 0.35 * Math.sin(ph * PI2), 2.4);
        const q = (ph * 1.2) % 1;
        const p0 = { x: dials.x + 12, y: dials.y + 8 }, p2 = { x: dials.x + dials.w - 12, y: dials.y + dials.h - 8 };
        const dot = quadPt(p0, { x: dials.x + dials.w - 10, y: dials.y + 8 }, p2, ease(q));
        ctx.save(); ctx.fillStyle = cStop; ctx.beginPath(); ctx.arc(dot.x, dot.y, 4, 0, PI2); ctx.fill(); ctx.restore();
      } else if (beat === 1) {
        routeLink(ctx, dials, plan, ease((ph * 1.18) % 1), cStop, 2.8, null, 5);
        strokeBox(ctx, plan, 3, 15, cStop, 0.45 + 0.35 * Math.sin(ph * PI2), 2.3);
      } else if (beat === 2) {
        routeLink(ctx, plan, guards, ease((ph * 1.15) % 1), cVer, 2.6, null, 4.8);
        if (badRule) {
          strokeBox(ctx, badRule, 2, 10, cBad, 0.52 + 0.35 * Math.sin(ph * PI2), 2.3, [5, 3]);
          sparks(ctx, badRule.x + badRule.w - 8, badRule.cy, (ph * 1.35) % 1, cBad, 5, 13);
        }
      } else {
        routeLink(ctx, plan, guards, ease((ph * 1.1) % 1), cVer, 2.4, null, 4.2);
        if (compose) {
          strokeBox(ctx, compose, 2 + ((ph * 1.4) % 1) * 3, 10, cStop, 0.85 - ((ph * 1.4) % 1) * 0.45, 2.5);
          ring(ctx, compose.x + compose.w - 14, compose.y + 14, 5 + ((ph * 1.8) % 1) * 12, cVer, (1 - ((ph * 1.8) % 1)) * 0.7, 2);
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
    put: (k, v) => fig.style.setProperty('--ds-w3a-' + k, v),
    say: (k, v) => { const el = $(`[data-w3a="${k}"]`); if (el && el.textContent !== String(v)) el.textContent = v; },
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
      tilt.style.setProperty('--ds-rx', ((0.5 - py) * 4.2).toFixed(2) + 'deg');
      tilt.style.setProperty('--ds-ry', ((px - 0.5) * 5.0).toFixed(2) + 'deg');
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

document.querySelectorAll('[data-agent-scene][data-stop-wave="w3a"]').forEach(start);
