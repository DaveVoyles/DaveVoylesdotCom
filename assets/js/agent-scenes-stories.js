// Wave st1 scenes (story visuals batch 1). Markup is the finished state;
// this rewinds it on load, draws animated signal beams between named systems,
// and handles pause/play, reduced motion, and beat-jump clicks.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const all = (el, q) => [...el.querySelectorAll(q)];

function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}

const HOLDS = {
  'shared-vault-topology': [2400, 2400, 2800, 2800],
  'github-quota-split': [2200, 2600, 2200, 2400, 2800],
  'lander-before-after': [2400, 2600, 2600, 2800],
  'mkdir-lock-states': [2600, 2600, 2600],
  'stacked-pr-paths': [2400, 2600, 2600, 2800],
  'retarget-merge-flow': [2600, 2600, 2600],
  'bats-sleep-leak': [2600, 2600, 2600],
  'ci-queue-and-reaper': [2400, 2600, 2600],
  'render-three-outcomes': [2400, 2600, 2600],
  'apad-deadline-fix': [2400, 2600, 2600, 2800],
  'launchd-path-zero': [2400, 2600, 2800],
  'env-i-guard-check': [2400, 2400, 2400, 2800],
  'age-vs-freshness-filter': [2600, 2600],
  'blocked-pr-80h-fix': [2600, 2800],
  'help-flag-order': [2400, 2600, 2600, 2800],
  'checkout-scratch-split': [2400, 2600, 2600, 2800],
  'checkout-artifact-classes': [2400, 2400, 2400, 2600],
  'receipts-follow-env': [2400, 2600, 2600, 2800],
  'isolation-failure-modes': [2200, 2200, 2200, 2400, 2600],
  'two-brains-doors': [2400, 2600, 2600, 2800],
  'triage-confidence-floor': [2400, 2600, 2600, 2800],
  'step-map-pr-vs-main': [2400, 2600, 2600, 2800],
  'claim-safety-layers': [2400, 2400, 2600, 2600, 2600],
  'green-checks-four-gates': [2500, 2500, 2500, 2600],
  'watch-chain-hops': [2400, 2400, 2600, 2600],
  'hermex-visibility-flags': [2500, 2500, 2500, 2600],
  'sticky-note-vs-lock': [2400, 2400, 2500, 2500],
  'hook-looks-vs-proved': [2600, 2800],
  'installer-hook-gate': [2500, 2700, 2600],
  'red-gate-keeps-receipts': [2400, 2400, 2500, 2500],
  'reviewer-exam-deck': [2500, 2500, 2600],
  'reviewer-scorecard': [2500, 2600, 2500, 2700],
  'reviewer-weakest-subject': [2500, 2500, 2600, 2600],
  'scheduled-vs-unscheduled-ci': [2400, 2500, 2500, 2600],
  'mixed-file-fix-spine': [2400, 2500, 2600],
  'pipefail-two-answers': [2400, 2400, 2500, 2600],
  'herestring-vs-pipefail': [2400, 2500, 2500, 2600],
  'grep-three-statuses': [2400, 2400, 2700],
  'merge-gate-five-stops': [2400, 2500, 2500, 2600, 2600],
  'head-sha-freshness': [2400, 2500, 2500, 2600],
  'cached-tokens-cap-vs-bill': [2500, 2500, 2500, 2600],
  'decider-four-outcomes': [2400, 2400, 2500, 2500],
  'decider-four-holes': [2400, 2400, 2500, 2500],
  'eight-copies-to-bin-land': [2500, 2500, 2600],
  'recap-hand-vs-unattended': [2500, 2500, 2500, 2600],
  'recap-two-gates-pipeline': [2500, 2500, 2500, 2600],
  'delegate-desk-isolation': [2500, 2600, 2500, 2600],
  'delegate-four-part-brief': [2400, 2400, 2500, 2600],
  'delegate-three-roles': [2500, 2500, 2600]
};

function initScene(fig) {
  const name = fig.dataset.agentScene;
  const holds = HOLDS[name];
  if (!holds) return;

  const tilt = fig.querySelector('.as-tilt');
  const canvas = fig.querySelector('.as-canvas');
  const ctx = canvas.getContext('2d');
  const play = fig.querySelector('.as-play');
  const bar = fig.querySelector('.as-bar');
  const beats = all(bar, '.as-beat');

  const css = getComputedStyle(fig);
  const col = (t) => css.getPropertyValue('--ds-' + t).trim();
  const pt = (k) => {
    const el = fig.querySelector(`[data-pt="${k}"]`);
    return el ? at(el, tilt) : null;
  };

  let beat = 0, elapsed = 0, last = 0, raf = 0, seen = false, paused = false, clock = 0;

  function applyBeat(i) {
    beat = i;
    elapsed = 0;
    fig.dataset.beat = beat;
    beats.forEach((b, idx) => {
      if (idx === beat) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
  }

  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = tilt.clientWidth * d;
    canvas.height = tilt.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function dot(x, y, r, c, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.283);
    ctx.fill();
  }

  function beam(ax, ay, bx, by, c, t, count, bend) {
    const mx = (ax + bx) / 2, my = (ay + by) / 2 + (bend || 0);
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = c;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();
    for (let i = 0; i < count; i++) {
      const u = (t / 1300 + i / count) % 1, v = 1 - u;
      const px = v * v * ax + 2 * v * u * mx + u * u * bx;
      const py = v * v * ay + 2 * v * u * my + u * u * by;
      dot(px, py, 2.4 + (i % 2), c, 0.85 * Math.sin(u * Math.PI));
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (still.matches) return;

    if (name === 'shared-vault-topology') {
      const muse = pt('muse'), hermes = pt('hermes'), vault = pt('vault');
      const alfred = pt('alfred'), dvault = pt('dvault');
      if (muse && vault && (beat === 0 || beat === 2)) {
        beam(muse.x + muse.w, muse.cy, vault.x, vault.cy - 12, col('agent'), clock, 3, -16);
      }
      if (hermes && vault && (beat === 1 || beat === 2)) {
        beam(hermes.x + hermes.w, hermes.cy, vault.x, vault.cy + 12, col('verified'), clock + 300, 3, 16);
      }
      if (alfred && dvault && beat === 3) {
        beam(alfred.cx, alfred.y + alfred.h, dvault.cx, dvault.y, col('human'), clock, 3, 0);
      }
    } else if (name === 'github-quota-split') {
      const scan = pt('scan'), floor = pt('floor'), rev = pt('rev'), land = pt('land');
      if (scan && floor && (beat === 0 || beat === 1)) {
        beam(scan.x + scan.w, scan.cy, floor.x, floor.cy, col('review'), clock, 3, 0);
      }
      if (rev && land && (beat === 3 || beat === 4)) {
        beam(rev.x + rev.w, rev.cy, land.x, land.cy, col('verified'), clock, 3, 0);
      }
    } else if (name === 'lander-before-after') {
      const b1 = pt('b1'), b2 = pt('b2'), a1 = pt('a1'), a2 = pt('a2');
      if (b1 && b2 && beat <= 1) {
        beam(b1.cx, b1.y + b1.h, b2.cx, b2.y, col('blocked'), clock, 3, 0);
      }
      if (a1 && a2 && beat >= 2) {
        beam(a1.cx, a1.y + a1.h, a2.cx, a2.y, col('verified'), clock, 3, 0);
      }
    } else if (name === 'mkdir-lock-states') {
      const lock = pt('lock');
      const targets = [pt('live'), pt('dead'), pt('missing')];
      const colors = [col('review'), col('verified'), col('infra')];
      const target = targets[beat];
      if (lock && target) {
        beam(lock.cx, lock.y + lock.h, target.cx, target.y, colors[beat], clock, 3, 0);
      }
    } else if (name === 'stacked-pr-paths' || name === 'apad-deadline-fix' || name === 'help-flag-order' || name === 'checkout-scratch-split' || name === 'receipts-follow-env' || name === 'triage-confidence-floor' || name === 'step-map-pr-vs-main' || name === 'hermex-visibility-flags' || name === 'sticky-note-vs-lock' || name === 'red-gate-keeps-receipts' || name === 'reviewer-weakest-subject' || name === 'scheduled-vs-unscheduled-ci' || name === 'pipefail-two-answers' || name === 'herestring-vs-pipefail' || name === 'head-sha-freshness' || name === 'cached-tokens-cap-vs-bill' || name === 'recap-hand-vs-unattended' || name === 'recap-two-gates-pipeline' || name === 'delegate-desk-isolation') {
      const pfx = {
        'stacked-pr-paths': 'sp',
        'apad-deadline-fix': 'ap',
        'help-flag-order': 'hf',
        'checkout-scratch-split': 'cs',
        'receipts-follow-env': 'rf',
        'triage-confidence-floor': 'tc',
        'step-map-pr-vs-main': 'sm',
        'hermex-visibility-flags': 'hv',
        'sticky-note-vs-lock': 'sn',
        'red-gate-keeps-receipts': 'rg',
        'reviewer-weakest-subject': 'rw',
        'scheduled-vs-unscheduled-ci': 'su',
        'pipefail-two-answers': 'pt',
        'herestring-vs-pipefail': 'hp',
        'head-sha-freshness': 'hs',
        'cached-tokens-cap-vs-bill': 'ct',
        'recap-hand-vs-unattended': 'rh',
        'recap-two-gates-pipeline': 'rp',
        'delegate-desk-isolation': 'dd'
      }[name];
      const a = pt(pfx + '1'), b = pt(pfx + '2'), c = pt(pfx + '3'), d = pt(pfx + '4');
      if (a && b && beat <= 1) beam(a.cx, a.y + a.h, b.cx, b.y, col('blocked'), clock, 3, 0);
      if (c && d && beat >= 2) beam(c.cx, c.y + c.h, d.cx, d.y, col('verified'), clock, 3, 0);
    } else if (name === 'retarget-merge-flow') {
      const rt0 = pt('rt0'), rt1 = pt('rt1'), rt2 = pt('rt2'), rt3 = pt('rt3');
      if (beat === 0 && rt0 && rt1) beam(rt0.cx, rt0.y + rt0.h, rt1.cx, rt1.y, col('blocked'), clock, 3, 0);
      else if (beat === 1 && rt0 && rt2) beam(rt0.cx, rt0.y + rt0.h, rt2.cx, rt2.y, col('review'), clock, 3, 0);
      else if (beat === 2 && rt2 && rt3) beam(rt2.x + rt2.w, rt2.cy, rt3.x, rt3.cy, col('verified'), clock, 3, 0);
    } else if (name === 'bats-sleep-leak' || name === 'render-three-outcomes' || name === 'env-i-guard-check' || name === 'checkout-artifact-classes' || name === 'green-checks-four-gates' || name === 'hook-looks-vs-proved' || name === 'installer-hook-gate' || name === 'reviewer-exam-deck' || name === 'reviewer-scorecard' || name === 'mixed-file-fix-spine' || name === 'grep-three-statuses' || name === 'decider-four-outcomes' || name === 'decider-four-holes' || name === 'eight-copies-to-bin-land' || name === 'delegate-four-part-brief' || name === 'delegate-three-roles') {
      const map = {
        'bats-sleep-leak': ['sl0', ['sl1', 'sl2', 'sl3'], ['review', 'infra', 'blocked']],
        'render-three-outcomes': ['rn0', ['rn1', 'rn2', 'rn3'], ['verified', 'review', 'blocked']],
        'env-i-guard-check': ['eg0', ['eg1', 'eg2', 'eg3', 'eg4'], ['verified', 'review', 'review', 'verified']],
        'checkout-artifact-classes': ['ca0', ['ca1', 'ca2', 'ca3', 'ca4'], ['verified', 'verified', 'infra', 'verified']],
        'green-checks-four-gates': ['gc0', ['gc1', 'gc2', 'gc3', 'gc4'], ['blocked', 'review', 'review', 'blocked']],
        'hook-looks-vs-proved': ['hl0', ['hl1', 'hl2'], ['blocked', 'verified']],
        'installer-hook-gate': ['ih0', ['ih1', 'ih2', 'ih3'], ['infra', 'verified', 'review']],
        'reviewer-exam-deck': ['re0', ['re1', 're2', 're3'], ['blocked', 'verified', 'infra']],
        'reviewer-scorecard': ['rs0', ['rs1', 'rs2', 'rs3', 'rs4'], ['verified', 'review', 'blocked', 'infra']],
        'mixed-file-fix-spine': ['mf0', ['mf1', 'mf2', 'mf3'], ['verified', 'infra', 'verified']],
        'grep-three-statuses': ['gs0', ['gs1', 'gs2', 'gs3'], ['blocked', 'verified', 'review']],
        'decider-four-outcomes': ['do0', ['do1', 'do2', 'do3', 'do4'], ['verified', 'blocked', 'review', 'review']],
        'decider-four-holes': ['dh0', ['dh1', 'dh2', 'dh3', 'dh4'], ['review', 'blocked', 'blocked', 'review']],
        'eight-copies-to-bin-land': ['ec0', ['ec1', 'ec2', 'ec3'], ['blocked', 'review', 'verified']],
        'delegate-four-part-brief': ['dfb0', ['dfb1', 'dfb2', 'dfb3', 'dfb4'], ['verified', 'infra', 'verified', 'blocked']],
        'delegate-three-roles': ['dr0', ['dr1', 'dr2', 'dr3'], ['infra', 'verified', 'review']]
      }[name];
      const src = pt(map[0]), dst = pt(map[1][beat]);
      if (src && dst) beam(src.cx, src.y + src.h, dst.cx, dst.y, col(map[2][beat]), clock, 3, 0);
    } else if (name === 'watch-chain-hops') {
      const wc1 = pt('wc1'), wc2 = pt('wc2'), wc3 = pt('wc3'), wc4 = pt('wc4');
      const wide = wc1 && wc2 && wc2.x >= wc1.x + wc1.w - 4;
      if (wide) {
        if (wc1 && wc2 && (beat === 0 || beat === 1)) beam(wc1.x + wc1.w, wc1.cy, wc2.x, wc2.cy, col('verified'), clock, 3, 0);
        if (wc2 && wc3 && beat === 2) beam(wc2.cx, wc2.y + wc2.h, wc3.cx, wc3.y, col('agent'), clock, 3, 0);
        if (wc2 && wc4 && beat === 3) beam(wc2.x + wc2.w, wc2.cy, wc4.x, wc4.cy, col('review'), clock, 3, 0);
      } else {
        if (wc1 && wc2 && (beat === 0 || beat === 1)) beam(wc1.cx, wc1.y + wc1.h, wc2.cx, wc2.y, col('verified'), clock, 3, 0);
        if (wc2 && wc3 && beat === 2) beam(wc2.cx, wc2.y + wc2.h, wc3.cx, wc3.y, col('agent'), clock, 3, 0);
      }
    } else if (name === 'two-brains-doors') {
      const tb1 = pt('tb1'), tb2 = pt('tb2'), tb3 = pt('tb3'), tb4 = pt('tb4');
      const wide = tb1 && tb2 && tb2.x >= tb1.x + tb1.w - 4;
      if (wide) {
        if (tb1 && tb2 && (beat === 0 || beat === 1)) beam(tb1.x + tb1.w, tb1.cy - 10, tb2.x, tb2.cy, col('verified'), clock, 3, -12);
        if (tb1 && tb3 && (beat === 0 || beat === 2)) beam(tb1.x + tb1.w, tb1.cy + 10, tb3.x, tb3.cy, col('agent'), clock + 250, 3, 12);
        if (tb2 && tb4 && beat === 3) beam(tb2.x + tb2.w, tb2.cy, tb4.x, tb4.cy, col('review'), clock, 3, 0);
      } else {
        if (tb1 && tb2 && (beat === 0 || beat === 1)) beam(tb1.cx, tb1.y + tb1.h, tb2.cx, tb2.y, col('verified'), clock, 3, 0);
      }
    } else if (name === 'ci-queue-and-reaper') {
      const a = pt('rq1'), b = pt('rq2');
      if (a && b && beat <= 1) beam(a.x + a.w, a.cy, b.x, b.cy, col('verified'), clock, 3, 0);
    } else if (name === 'launchd-path-zero') {
      const a = pt('lp2'), b = pt('lp3');
      if (a && b && beat >= 1) beam(a.cx, a.y + a.h, b.cx, b.y, col('blocked'), clock, 3, 0);
    } else if (name === 'age-vs-freshness-filter') {
      const src = pt('af0'), dst = pt(beat === 0 ? 'af1' : 'af2');
      if (src && dst) beam(src.cx, src.y + src.h, dst.cx, dst.y, col(beat === 0 ? 'verified' : 'review'), clock, 3, 0);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min(now - last, 60);
    last = now;
    clock += dt;
    elapsed += dt;
    if (elapsed > holds[beat]) applyBeat((beat + 1) % holds.length);
    fig.style.setProperty('--ds-progress', Math.min(1, elapsed / holds[beat]));
    draw();
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    const run = seen && !paused && !still.matches && !document.hidden;
    fig.classList.toggle('is-paused', !run);
    play.textContent = paused ? 'Play' : 'Pause';
    cancelAnimationFrame(raf);
    if (run) {
      size();
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  function reset() {
    fig.classList.add('is-live');
    play.hidden = still.matches;
    applyBeat(still.matches ? holds.length - 1 : 0);
    size();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sync();
  }

  bar.hidden = false;
  fig.addEventListener('click', (e) => {
    const jump = e.target.closest('[data-jump]');
    if (!jump) return;
    applyBeat(+jump.dataset.jump);
    fig.style.setProperty('--ds-progress', 1);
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

all(document, '[data-agent-scene][data-stop-wave="st1"]').forEach(initScene);
