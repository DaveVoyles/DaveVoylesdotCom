/* The map page: the expand-all button, the progress ring and bar, the jump bar,
   the hero canvas and the card tilt. The map's line is drawn in step with the
   scroll, and each stop marks itself once as the line reaches it (plan 0009
   D16). With no script, or with reduced motion, the line is already whole and
   every stop marked. The canvas and the line's pulse have one pause button, and
   stay still for reduced motion or data-saver. */
(function () {
  const map = document.querySelector(".guide-map");
  const line = map?.querySelector(".map-line--cards");
  if (!line) return;
  const stops = [...line.children];
  const lists = [...line.querySelectorAll("details")];
  const pills = [...map.querySelectorAll("[data-jump-stop]")];
  const expandBtn = map.querySelector("[data-expand-all]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  let queueDraw = () => {};

  // Back, Forward and reload keep the opened lists, so the reader's place holds.
  (history.state?.open || []).forEach((i) => lists[i] && (lists[i].open = true));
  function syncExpand() {
    if (!expandBtn || !lists.length) return;
    const allOpen = lists.every((d) => d.open);
    expandBtn.setAttribute("aria-pressed", String(allOpen));
    expandBtn.textContent = allOpen ? "Collapse all" : "Expand all stories";
  }
  function saveOpen() {
    const open = lists.flatMap((list, i) => (list.open ? [i] : []));
    history.replaceState({ ...history.state, open }, "");
    syncExpand();
    queueDraw();
  }
  line.addEventListener("toggle", saveOpen, true);
  expandBtn?.addEventListener("click", () => {
    const target = !lists.every((d) => d.open);
    lists.forEach((d) => { d.open = target; });
    saveOpen();
  });
  syncExpand();

  // Sync the SVG progress ring, bar, and pill read indicators with [data-count].
  const countEl = map.querySelector("[data-count]");
  const ringEl = map.querySelector("[data-progress-ring]");
  const barEl = map.querySelector("[data-progress-bar]");
  const pctEl = map.querySelector("[data-progress-pct]");
  function syncProgress() {
    const n = Math.max(0, Math.min(8, parseInt(countEl?.textContent || "0", 10) || 0));
    const pct = Math.round((n / 8) * 100);
    if (ringEl) ringEl.style.strokeDashoffset = String(100 - pct);
    if (barEl) barEl.style.width = pct + "%";
    if (pctEl) pctEl.textContent = pct + "%";
    pills.forEach((pill) => {
      const stop = line.querySelector(`[data-stop="${pill.dataset.jumpStop}"]`);
      pill.classList.toggle("is-read", Boolean(stop?.classList.contains("is-read")));
    });
  }
  if (countEl) {
    new MutationObserver(syncProgress).observe(countEl, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }
  map.querySelectorAll("[data-clear], [data-undo]").forEach((btn) => {
    btn.addEventListener("click", () => requestAnimationFrame(syncProgress));
  });
  addEventListener("pageshow", () => requestAnimationFrame(syncProgress));
  requestAnimationFrame(syncProgress);

  // Quick-jump pill bar: scroll smoothly to any stop and track active stop.
  function setActive(num) {
    pills.forEach((pill) => {
      const on = pill.dataset.jumpStop === String(num);
      pill.classList.toggle("is-active", on);
      if (on) pill.setAttribute("aria-current", "location");
      else pill.removeAttribute("aria-current");
    });
    stops.forEach((stop) => {
      stop.classList.toggle("is-current", stop.dataset.stop === String(num));
    });
  }
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const num = pill.dataset.jumpStop;
      const target = line.querySelector(`[data-stop="${num}"]`);
      if (!target) return;
      setActive(num);
      target.scrollIntoView({ behavior: reduced.matches ? "auto" : "smooth", block: "center" });
    });
  });

  function activeStopFromViewport() {
    const focusY = innerHeight * 0.5;
    let best = stops[0];
    let bestDist = Infinity;
    stops.forEach((stop) => {
      const rect = stop.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      const dist = Math.abs(mid - focusY);
      if (dist < bestDist) {
        bestDist = dist;
        best = stop;
      }
    });
    if (best) setActive(best.dataset.stop);
  }

  let spyFrame = 0;
  const queueSpy = () => {
    if (!spyFrame) spyFrame = requestAnimationFrame(() => { spyFrame = 0; activeStopFromViewport(); });
  };
  addEventListener("scroll", queueSpy, { passive: true });
  activeStopFromViewport();

  // Scroll-drawn ribbon and stop reveal.
  let frame = 0;
  function draw() {
    frame = 0;
    if (reduced.matches) return;
    const head = innerHeight * 0.66;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    stops.forEach((stop, i) => {
      const node = stop.querySelector(".map-node").getBoundingClientRect();
      const from = node.top + node.height / 2;
      const next = stops[i + 1]?.querySelector(".map-node").getBoundingClientRect();
      if (next) {
        const length = next.top + next.height / 2 - from;
        const prev = parseFloat(stop.style.getPropertyValue("--ds-fill")) || 0;
        const nextFill = atEnd ? 1 : Math.min(1, Math.max(0, (head - from) / length));
        stop.style.setProperty("--ds-fill", Math.max(prev, nextFill));
      }
      // Stop 1 is where the reader starts, so it is marked before any scrolling.
      if (i === 0 || atEnd || head >= from) stop.classList.add("is-on");
    });
  }
  queueDraw = () => { if (!frame) frame = requestAnimationFrame(draw); };
  function syncDrawing() {
    line.classList.toggle("is-drawing", !reduced.matches);
    if (!reduced.matches) return draw();
    stops.forEach((stop) => stop.style.removeProperty("--ds-fill"));
  }
  syncDrawing();
  addEventListener("scroll", queueDraw, { passive: true });
  addEventListener("resize", queueDraw);

  // Subtle pointer-reactive 3D depth on stop cards (fine pointers only).
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    stops.forEach((stop) => {
      const card = stop.querySelector(".map-card");
      if (!card) return;
      card.addEventListener("pointermove", (e) => {
        if (reduced.matches) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--ds-tilt-y", ((px - 0.5) * 4.5).toFixed(2) + "deg");
        card.style.setProperty("--ds-tilt-x", ((0.5 - py) * 3.5).toFixed(2) + "deg");
        card.style.setProperty("--ds-mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--ds-my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--ds-tilt-x");
        card.style.removeProperty("--ds-tilt-y");
      });
    });
  }

  // The moving parts: the hero canvas and the pulse on the line. One button
  // pauses both; reduced motion and data-saver show the still page instead.
  const motionBtn = map.querySelector("[data-motion]");
  const canvas = map.querySelector("[data-map-canvas]");
  // A phone draws the canvas at one pixel per point, 30 times a second.
  const phone = matchMedia("(pointer: coarse)").matches;
  let paused = false;
  let visible = false;
  let raf = 0;
  const still = () => reduced.matches || Boolean(navigator.connection?.saveData);
  const moving = () => !still() && !paused && !document.hidden;

  // The pulse gets its own drawing, outside the line's shadow filter, so a step
  // of the dash repaints a thin stroke and not the shadow. Only those on screen run.
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle("is-pulsing", e.isIntersecting));
  });
  line.querySelectorAll(".map-shine").forEach((path) => {
    const fill = path.parentNode;
    const shine = fill.cloneNode(false);
    shine.classList.add("map-seg--shine");
    shine.append(path);
    fill.after(shine);
    seen.observe(shine);
  });

  let run;
  if (canvas) {
    let paint;
    const ctx = canvas.getContext("2d");
    const rootStyle = getComputedStyle(document.documentElement);
    const palette = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => rootStyle.getPropertyValue(`--ds-stop-${i}`).trim() || "currentColor");
    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 0.6180339) % 1,
      y: ((i * 0.381966) + 0.17) % 1,
      r: 1.6 + (i % 4) * 0.85,
      vx: (i % 2 ? 1 : -1) * (0.00008 + (i % 5) * 0.000025),
      phase: i * 0.9,
      color: palette[i % palette.length],
    }));
    const gap = phone ? 30 : 0;
    let w = 0;
    let h = 0;
    let grad;
    let time = 0;
    let last = 0;
    paint = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = grad;
      for (let band = 0; band < 3; band++) {
        ctx.beginPath();
        const baseY = h * (0.28 + band * 0.24);
        const amp = 14 + band * 8;
        for (let x = 0; x <= w; x += 28) {
          const k = x / Math.max(w, 1);
          const y = baseY + Math.sin(k * 5.2 + time * (1 + band * 0.25) + band * 1.4) * amp
            + Math.cos(k * 2.6 - time * 0.7 + band) * (amp * 0.45);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = 0.14 - band * 0.03;
        ctx.lineWidth = 2.2 - band * 0.4;
        ctx.stroke();
      }
      motes.forEach((m) => {
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h + Math.sin(time * 2 + m.phase) * 9, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.color;
        ctx.globalAlpha = 0.22 + 0.12 * Math.sin(time * 2.5 + m.phase);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    };
    const tick = (t) => {
      raf = requestAnimationFrame(tick);
      if (last && t - last < gap) return;
      // Sixtieths of a second since the last picture, so the speed is the same
      // at any rate; a pause is not caught up.
      const steps = last ? Math.min(4, (t - last) / (1000 / 60)) : 1;
      last = t;
      time += steps * 0.0075;
      motes.forEach((m) => { m.x = (m.x + m.vx * steps + 1) % 1; });
      paint();
    };
    // Also runs when the canvas comes back after reduced motion is switched off.
    new ResizeObserver(() => {
      const dpr = phone ? 1 : Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      grad = ctx.createLinearGradient(0, 0, w, 0);
      palette.forEach((c, i) => grad.addColorStop(i / (palette.length - 1), c));
      paint();
    }).observe(canvas);
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      syncMotion();
    }).observe(canvas);
    run = () => {
      if (moving() && visible) {
        if (!raf) raf = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
      }
    };
  }

  function syncMotion() {
    map.classList.toggle("is-still", still());
    map.classList.toggle("is-moving", !still());
    map.classList.toggle("is-halted", !moving());
    run?.();
  }
  motionBtn?.addEventListener("click", () => {
    paused = !paused;
    motionBtn.querySelector("span").textContent = paused ? "Play motion" : "Pause motion";
    motionBtn.classList.toggle("is-paused", paused);
    syncMotion();
  });
  document.addEventListener("visibilitychange", syncMotion);
  navigator.connection?.addEventListener?.("change", syncMotion);
  reduced.addEventListener("change", () => {
    syncMotion();
    syncDrawing();
    if (!reduced.matches) return;
    stops.forEach((stop) => {
      const card = stop.querySelector(".map-card");
      card?.style.removeProperty("--ds-tilt-x");
      card?.style.removeProperty("--ds-tilt-y");
    });
  });
  syncMotion();
})();
