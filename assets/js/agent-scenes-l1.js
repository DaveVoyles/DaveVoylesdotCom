// Wave l1: five scenes for two story posts. The markup is the finished picture.
// Every scene is a function of (beat, u), where u runs 0 to 1 through the beat,
// so a jump, a pause or reduced motion can land on any finished moment.
const still = matchMedia('(prefers-reduced-motion: reduce)');
// Chromium drops the change event if the query is read just before it arrives,
// so the setting is kept here and only the event updates it.
let calm = still.matches;
still.addEventListener('change', (e) => { calm = e.matches; });
const wide = matchMedia('(min-width: 640px)');
const all = (el, q) => [...el.querySelectorAll(q)];
const clamp = (v) => Math.max(0, Math.min(1, v));
const span = (u, a, b) => clamp((u - a) / (b - a));
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const move = (el, x, y, rest = '') => el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) ${rest}`);
const on = (el, yes, c = 'is-on') => el.classList.toggle(c, yes);

function at(el, root) {
  let x = 0, y = 0;
  for (let n = el; n && n !== root; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 };
}

const SCENES = {
  'same-eyes-fresh-eyes': {
    holds: [2800, 2000, 3200, 3400],
    make(fig, tilt) {
      const spots = [[212, 30], [47, 75], [160, 298], [87, 402]]; // flaw centres on the 240px page
      const rest = [[92, 222], [112, 222]]; // a parked lens frames Ask, Build and the line between them
      const boxes = [90, 236]; // the builder reads the diagram's boxes, not its stray line
      const hits = [0.16, 0.38, 0.62, 0.86];
      const path = [[0, -1], [0.16, 0], [0.26, 0], [0.38, 1], [0.5, 1], [0.62, 2], [0.74, 2], [0.86, 3], [1, 3]];
      const docks = all(fig, '.l1-dock'), lenses = all(fig, '.l1-lens');
      const marks = ['a', 'b'].map((k) => all(fig, `.l1-reader-${k} li`));
      const flaws = all(fig, '.l1-flaw'), screen = fig.querySelector('.l1-screen');
      const band = fig.querySelector('.l1-band'), count = fig.querySelector('[data-count]');
      const looks = fig.querySelector('.l1-verdict-a'), found = fig.querySelector('.l1-verdict-b');
      let page, home;
      return {
        size() { page = at(screen, tilt); home = docks.map((d) => at(d, tilt)); },
        draw(beat, u, pen, clock) {
          const live = [null, null];
          lenses.forEach((lens, k) => {
            const d = home[k], big = d.w > 140;
            const point = (i) => {
              if (i < 0) return [d.cx, d.cy, ...rest[k], big ? 1.15 : 0.95];
              const s = i === 2 && !k ? boxes : spots[i];
              // The glass stays inside the stage and stops at the foot of the phone, clear of the words below.
              const y = Math.max(d.h / 2 + 6, page.y + Math.min(s[1], page.h + 8 - d.h / 2));
              return [page.x + s[0], y, ...s, big ? 1.7 : 1.45];
            };
            let a = point(-1), b = a, t = 0;
            if (beat === k * 2) {
              const n = Math.max(1, path.findIndex((p) => p[0] >= u));
              a = point(path[n - 1][1]); b = point(path[n][1]);
              t = ease(span(u, path[n - 1][0], path[n][0]));
            } else if (beat === k * 2 + 1) { a = point(3); t = ease(span(u, 0, 0.34)); }
            const [x, y, fx, fy, z] = a.map((v, i) => mix(v, b[i], t));
            lens.style.setProperty('--ds-z', z.toFixed(3));
            lens.style.transform = `translate(${(x - d.cx).toFixed(1)}px, ${(y - d.cy).toFixed(1)}px)`;
            lens.style.setProperty('--ds-fx', fx.toFixed(1) + 'px');
            lens.style.setProperty('--ds-fy', fy.toFixed(1) + 'px');
            const away = Math.hypot(x - d.cx, y - d.cy) > 4;
            on(lens, away, 'is-out');
            if (away) live[k] = [x, y];
          });
          marks.forEach((list, k) => list.forEach((li, i) => on(li, beat > k * 2 || (beat === k * 2 && u >= hits[i]))));
          let lit = 0;
          flaws.forEach((f, i) => { const yes = beat === 3 || (beat === 2 && u >= hits[i]); lit += yes; on(f, yes, 'is-lit'); });
          count.textContent = lit + (lit === 1 ? ' problem' : ' problems');
          on(looks, beat > 1 || (beat === 1 && u > 0.3));
          on(found, beat > 1);
          const who = live[1] ? 1 : 0, eye = live[who];
          band.style.opacity = eye ? 1 : 0;
          if (eye) band.style.transform = `translateY(${(eye[1] - page.y - 40).toFixed(1)}px)`;
          fig.dataset.reader = beat > 1 ? 'critic' : 'builder';
          const c = beat > 1 ? 'stop-7' : 'stop-2', spot = eye || [page.cx, page.cy];
          pen.glow(spot[0], spot[1], page.w * 1.15, c, 0.34);
          for (let i = 0; i < 26; i++) {
            const y = (i * 61 + clock / (34 + i % 5 * 9)) % (page.h + 40);
            const x = page.x - 34 + (i * 83 % (page.w + 68));
            pen.dot(x + Math.sin(clock / 1400 + i) * 8, page.y + page.h - y, 1.2 + i % 3 * 0.7, c, 0.45);
          }
        }
      };
    }
  },

  'brief-weight': {
    holds: [2800, 2200, 2800, 3000],
    make(fig, tilt) {
      const bays = all(fig, '.l1-bay').map((el) => ({
        el, n: +el.dataset.n, pile: el.querySelector('.l1-pile'), num: el.querySelector('.l1-num'),
        bot: el.querySelector('.l1-bot'), ghost: el.querySelector('.l1-ghost'), lift: el.querySelector('.l1-lift')
      }));
      return {
        size() { bays.forEach((b) => { b.box = at(b.lift, tilt); b.tall = b.pile.clientHeight; }); },
        draw(beat, u, pen, clock) {
          bays.forEach((b, i) => {
            const lean = i % 2, end = lean ? 0.36 : 0.78;
            const part = i < beat ? 1 : i > beat ? 0 : span(u, 0.04, end);
            const got = Math.round(b.n * part), h = b.tall * got / b.n;
            b.pile.style.clipPath = `inset(${(100 - 100 * got / b.n).toFixed(2)}% -4px 0 -4px)`;
            b.num.textContent = got + 'k';
            on(b.el, i <= beat, 'is-in');
            on(b.el, i === beat, 'is-now');
            const load = got / 84, shake = i === beat && !lean && part < 1 ? Math.sin(clock / 38) * load * 1.6 : 0;
            const hop = i === beat && lean && part === 1 ? Math.abs(Math.sin((u - end) * 15)) * 12 * (1 - span(u, end, 0.95)) : 0;
            // The robot squashes under the load, and the pile rides down with its tray.
            const sink = load * 0.24 * b.bot.clientHeight;
            b.bot.style.transform = `translateX(${shake.toFixed(2)}px) scaleY(${(1 - load * 0.24).toFixed(3)})`;
            b.lift.style.transform = `translate(${shake.toFixed(2)}px, ${sink.toFixed(1)}px)`;
            b.el.style.setProperty('--ds-hop', -hop.toFixed(1) + 'px');
            if (b.ghost) on(b.ghost, i < beat || (i === beat && u > end));
            on(b.el, load > 0.4, 'is-tired');
            if (i !== beat) return;
            const top = b.box.y + b.box.h - h + sink;
            pen.glow(b.box.cx, b.box.y + b.box.h - 20, b.box.w * 1.1, lean ? 'verified' : 'stop-7', 0.2);
            if (part <= 0 || part >= 1) return;
            for (let k = 0; k < 5; k++) {
              const f = (clock / 520 + k / 5) % 1, y = mix(b.box.y - 6, top - 3, f * f);
              if (y < top) pen.sheet(b.box.cx + Math.sin(k * 2.4 + f * 3) * 9 * (1 - f), y, b.pile.clientWidth * 0.94, Math.sin(f * 7 + k) * 0.12 * (1 - f), 0.35 + f * 0.65);
            }
          });
        }
      };
    }
  },

  'fallback-drill': {
    holds: [2600, 2400, 2600, 3200],
    make(fig, tilt) {
      const signs = all(fig, '.l1-sign span > span'), sign = fig.querySelector('.l1-sign');
      const svgs = all(fig, '.l1-plumb').map((svg) => ({
        svg, liquid: Object.fromEntries(all(svg, '[data-liquid]').map((g) => [g.dataset.liquid, g])),
        pipe: Object.fromEntries(all(svg, '[data-pipe]').map((g) => [g.dataset.pipe, g])),
        valve: svg.querySelector('.l1-valve'), wheel: svg.querySelector('[data-wheel]'), crew: svg.querySelector('.l1-crew'),
        tested: svg.querySelector('.l1-tested'), paper: svg.querySelector('.l1-paper'), workers: all(svg, '.l1-worker')
      }));
      let shown, crew;
      return {
        size() {
          shown = svgs.find((s) => s.svg.getBoundingClientRect().width) || svgs[0];
          crew = null;
          const o = at(shown.svg.parentNode, tilt), t = tilt.getBoundingClientRect(), r = shown.crew.getBoundingClientRect();
          if (t.width) crew = { x: r.left - t.left + r.width / 2, y: r.top - t.top + r.height / 2, w: r.width, o };
        },
        draw(beat, u, pen, clock) {
          const main = beat ? 0 : 0.78 * (1 - ease(span(u, 0.05, 0.86)));
          const back = beat < 3 ? 0.84 : mix(0.84, 0.74, ease(u));
          const turn = beat === 2 ? ease(span(u, 0.3, 0.85)) : beat === 3 ? 1 : 0;
          const flowing = beat === 3 || turn > 0.6, dry = beat > 0 || u > 0.86;
          svgs.forEach((s) => {
            [['main', main], ['backup', back]].forEach(([k, level]) => {
              const h = +s.liquid[k].dataset.h, slosh = level > 0.01 && !calm ? Math.sin(clock / 300) * 6 - 6 : 0;
              move(s.liquid[k], slosh, level > 0.01 ? h * (1 - level) : h + 8);
            });
            on(s.pipe.main, !dry, 'is-flowing');
            on(s.pipe.backup, flowing, 'is-flowing');
            on(s.valve, flowing, 'is-open');
            on(s.valve, beat === 1 || beat === 2, 'is-asked');
            // Nobody turns the wheel in the first incident: it only rattles.
            const rattle = beat === 1 && !calm ? Math.sin(clock / 45) * 5 * Math.max(0, Math.sin(clock / 420)) : 0;
            s.wheel.setAttribute('transform', `rotate(${(turn * 270 + rattle).toFixed(1)})`);
            on(s.crew, flowing || !dry, 'is-awake');
            on(s.tested, beat === 3);
            s.workers.forEach((w, i) => move(w, 0, flowing || !dry ? -Math.abs(Math.sin(clock / 260 + i)) * (calm ? 0 : 4) : 0));
          });
          signs.forEach((p, i) => on(p, i === beat));
          on(sign, beat === 3, 'is-good');
          on(sign, beat === 1, 'is-bad');
          if (crew) pen.glow(crew.x, crew.y, crew.w * 0.75, flowing ? 'verified' : dry ? 'stop-7' : 'stop-2', dry && !flowing ? 0.16 : 0.34);
        }
      };
    }
  },

  'undo-threshold': {
    holds: [2800, 2800, 3400],
    make(fig, tilt) {
      const rooms = all(fig, '.l1-room'), q = (s) => fig.querySelector(s);
      const knob = q('[data-knob]'), frame = q('[data-frame]'), undo = q('[data-undo]'), slab = q('[data-slab]');
      const parts = all(fig, '[data-part]'), go = q('.l1-measure'), xray = q('[data-xray]');
      const beams = all(fig, '[data-beam]'), asks = all(fig, '[data-ask]');
      const slots = [16.7, 50, 83.3];
      let boxes;
      return {
        size() { boxes = rooms.map((r) => at(r, tilt)); },
        draw(beat, u, pen, clock) {
          rooms.forEach((r, i) => { on(r, i <= beat, 'is-lit'); on(r, i === beat, 'is-now'); });
          knob.style.left = mix(slots[Math.max(0, beat - 1)], slots[beat], ease(span(u, 0, 0.22))) + '%';
          // Room 1: drops crooked, one undo, hangs straight.
          const a = beat ? 1 : u, fall = ease(span(a, 0.04, 0.18)), fix = span(a, 0.52, 0.95);
          const swing = 13 * Math.exp(-fix * 5) * Math.cos(fix * 17) * (a < 0.52 ? 1 + Math.sin(a * 40) * 0.18 * (1 - span(a, 0.18, 0.45)) : 1);
          move(frame, 0, (1 - fall) * -120, `rotate(${(a > 0.94 ? 0 : swing).toFixed(2)})`);
          undo.setAttribute('transform', `rotate(${(-360 * ease(span(a, 0.44, 0.66))).toFixed(1)}) scale(${(1 + 0.25 * Math.sin(Math.PI * span(a, 0.42, 0.62))).toFixed(3)})`);
          on(undo, a > 0.42 && a < 0.72, 'is-hit');
          // Room 2: six ticks first, and only then does the wall move.
          const b = beat > 1 ? 1 : beat === 1 ? u : 0;
          parts.forEach((p, i) => on(p, b > 0.1 + i * 0.07));
          on(go, b > 0.56);
          move(slab, 88 * ease(span(b, 0.62, 0.92)), 0);
          // Room 3: beams uncover the pipes, then three questions get answers.
          const c = beat === 2 ? u : 0, sweep = ease(span(c, 0.08, 0.46));
          xray.setAttribute('width', 300 * sweep);
          beams.forEach((m, i) => { move(m, 300 * sweep - i * 9, 0); m.style.opacity = c > 0.06 && c < 0.48 ? 1 - i * 0.3 : 0; });
          asks.forEach((s, i) => { on(s, c > 0.5 + i * 0.07, 'is-in'); on(s, c > 0.68 + i * 0.08); });
          const r = boxes[beat];
          pen.glow(r.cx, r.y + 90, r.w * 0.75, 'stop-8', 0.32);
        }
      };
    }
  },

  'interview-rounds': {
    holds: [2400, 3000, 2800, 3200],
    make(fig, tilt) {
      const stations = all(fig, '.l1-station'), scans = all(fig, '[data-scan]');
      const jars = all(fig, '[data-jar]').map((el) => ({
        el, grains: all(el, '[data-grain]'), murk: el.querySelector('[data-murk]'),
        pips: all(el, '.l1-pips i'), lock: el.querySelector('.l1-lock')
      }));
      const pieces = all(fig, '[data-piece]'), proto = fig.querySelector('[data-proto]'), idea = fig.querySelector('.l1-idea');
      const adrift = (i, t) => [100 + Math.sin(t / (900 + i * 37) + i * 1.9) * 46, 124 + Math.cos(t / (1100 + i * 29) + i * 2.7) * 48];
      const packed = (i) => [52 + i % 9 * 12, 178 - Math.floor(i / 9) * 13];
      let boxes;
      return {
        size() { boxes = stations.map((s) => at(s, tilt)); },
        draw(beat, u, pen, clock) {
          stations.forEach((s, i) => { on(s, i > beat, 'is-wait'); on(s, i === beat, 'is-now'); });
          scans.forEach((s, i) => move(s, beat ? 34 + i * 34 : 26 + 104 * (0.5 - 0.5 * Math.cos(clock / (420 + i * 90) + i)), 0));
          jars.forEach((j, k) => {
            const p = beat > k + 1 ? 1 : beat === k + 1 ? u : 0;
            const round = k ? Math.floor(p * 11) : Math.floor(p * 4);
            const clear = k ? 0 : ease(span(p, 0.14, 0.86));
            j.pips.forEach((d, i) => on(d, i < (k ? Math.min(5, round) : Math.min(3, round))));
            j.murk.setAttribute('opacity', (1 - clear).toFixed(2));
            j.grains.forEach((g, i) => {
              const r = Math.floor(i / 9), s = k ? 0 : ease(span(p, 0.2 + r * 0.24, 0.38 + r * 0.24 + i % 9 * 0.008));
              const from = adrift(i + k * 40, clock), to = packed(i);
              move(g, mix(from[0], to[0], s), mix(from[1], to[1], s), `rotate(${((1 - s) * (clock / 14 + i * 50) % 360).toFixed(0)})`);
            });
            on(j.lock, !k && p > 0.9, 'is-shut');
          });
          const s = beat === 3 ? u : 0, toss = ease(span(s, 0.66, 0.92));
          pieces.forEach((p, i) => { p.style.opacity = span(s, 0.04 + i * 0.09, 0.1 + i * 0.09); p.style.translate = `0 ${(-26 * (1 - ease(span(s, 0.04 + i * 0.09, 0.16 + i * 0.09)))).toFixed(1)}px`; });
          on(idea, s > 0.48);
          move(proto, mix(62, 150, toss), mix(154, 118, toss) - Math.sin(toss * Math.PI) * 36, `rotate(${(24 * toss + Math.sin(toss * Math.PI) * 30).toFixed(1)})`);
          const b = boxes[beat];
          pen.glow(b.cx, b.y + b.w * 0.45, b.w * 0.8, ['stop-1', 'verified', 'stop-7', 'stop-8'][beat], 0.3);
        }
      };
    }
  }
};

function start(fig) {
  const spec = SCENES[fig.dataset.agentScene];
  if (!spec) return;
  const holds = spec.holds, tilt = fig.querySelector('.as-tilt'), canvas = fig.querySelector('.as-canvas');
  const ctx = canvas.getContext('2d'), play = fig.querySelector('.as-play'), bar = fig.querySelector('.as-bar');
  const beats = all(bar, '.as-beat'), caps = all(fig, '.l1-caps p'), css = getComputedStyle(fig);
  const col = (t) => css.getPropertyValue('--ds-' + t).trim();
  const pen = {
    dot(x, y, r, c, a) { ctx.globalAlpha = a; ctx.fillStyle = col(c); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill(); },
    glow(x, y, r, c, a) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r), k = col(c);
      g.addColorStop(0, k); g.addColorStop(1, k + '00');
      ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    },
    sheet(x, y, w, turn, a) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.globalAlpha = a;
      ctx.fillStyle = col('surface'); ctx.strokeStyle = col('stop-7'); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.rect(-w / 2, -2, w, 4); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  };
  const scene = spec.make(fig, tilt);
  let beat = 0, elapsed = 0, clock = 0, last = 0, raf = 0, seen = false, paused = false;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const u = clamp(elapsed / holds[beat]);
    scene.draw(beat, u, pen, clock);
    ctx.globalAlpha = 1;
    fig.style.setProperty('--ds-progress', u);
  }
  function show(i, done) {
    beat = i;
    elapsed = done ? holds[i] : 0;
    fig.dataset.beat = i;
    beats.forEach((b, n) => b.toggleAttribute('aria-current', n === i));
    caps.forEach((p, n) => on(p, n === i));
    draw();
  }
  function size() {
    const d = wide.matches ? Math.min(devicePixelRatio || 1, 2) : 1;
    canvas.width = tilt.clientWidth * d;
    canvas.height = tilt.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    scene.size();
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const gap = now - last;
    if (!wide.matches && gap < 30) return;
    last = now;
    const dt = Math.min(gap, 60);
    clock += dt;
    elapsed += dt;
    if (elapsed > holds[beat]) show((beat + 1) % holds.length);
    else draw();
  }
  function sync() {
    const run = seen && !paused && !calm && !document.hidden;
    fig.classList.toggle('is-paused', !run);
    play.textContent = paused ? 'Play' : 'Pause';
    cancelAnimationFrame(raf);
    if (run) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function reset() {
    fig.classList.add('is-live');
    play.hidden = calm;
    size();
    show(calm ? holds.length - 1 : 0, calm);
    sync();
  }

  bar.hidden = false;
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (b) show(+b.dataset.jump, paused || calm);
  });
  play.addEventListener('click', () => { paused = !paused; sync(); });
  tilt.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || calm || paused) return;
    const r = tilt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    [['ry', (x - 0.5) * 4 + 'deg'], ['rx', (0.5 - y) * 3 + 'deg'], ['mx', x * 100 + '%'], ['my', y * 100 + '%']]
      .forEach(([k, v]) => tilt.style.setProperty('--ds-' + k, v));
    tilt.classList.add('is-tilted');
  });
  tilt.addEventListener('pointerleave', () => tilt.classList.remove('is-tilted'));
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting && (e.intersectionRatio >= 0.25 || e.intersectionRect.height > innerHeight * 0.4);
    sync();
  }, { threshold: [0, 0.25, 0.5] }).observe(tilt);
  new ResizeObserver(() => { size(); draw(); }).observe(tilt);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', reset);
  reset();
}

all(document, '[data-stop-wave="l1"]').forEach(start);
