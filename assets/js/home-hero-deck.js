/* Live 3D Field Guide Deck: auto-cycles Stops 1-8, pointer tilt, and full
   reduced-motion / ?scene=still / pause-button compliance. */
(function () {
  const deck = document.querySelector("[data-hero-deck]");
  if (!deck) return;

  const cards = [...deck.querySelectorAll("[data-deck-card]")];
  const dots = [...deck.querySelectorAll("[data-deck-dot]")];
  const stepEl = deck.querySelector("[data-deck-step]");
  const statusEl = deck.querySelector("[data-deck-status]");
  const stage = deck.querySelector("[data-deck-stage]");
  const backdrop = document.querySelector(".scene-art--backdrop");
  const total = cards.length;
  if (!total) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Matches the CSS breakpoint that shows the deck.
  const shown = matchMedia("(min-width: 1024px)");
  const forcedStill = new URLSearchParams(location.search).get("scene") === "still";
  let idx = 0;
  let timer = 0;
  let hovering = false;
  let focused = false;
  let rafTilt = 0;

  const isStill = () =>
    forcedStill || reduced.matches || backdrop?.dataset.sceneLevel === "still";

  const isScenePaused = () =>
    backdrop?.dataset.sceneState === "paused";

  function apply(next) {
    idx = ((next % total) + total) % total;
    const nextIdx = (idx + 1) % total;
    const backIdx = (idx + 2) % total;

    cards.forEach((card, i) => {
      card.classList.toggle("is-active", i === idx);
      card.classList.toggle("is-next", i === nextIdx);
      card.classList.toggle("is-back", i === backIdx);
      card.setAttribute("aria-hidden", i === idx ? "false" : "true");
    });

    dots.forEach((dot, i) => {
      const on = i === idx;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-pressed", on ? "true" : "false");
    });

    if (stepEl) {
      stepEl.textContent = String(idx + 1).padStart(2, "0") + " / 0" + total;
    }
  }

  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = 0;
    }
  }

  function syncState() {
    const still = isStill();
    const paused = still || isScenePaused() || hovering || focused || document.hidden || !shown.matches;
    deck.dataset.deckStill = still ? "true" : "false";
    deck.dataset.deckPaused = paused ? "true" : "false";

    if (statusEl) {
      if (still) statusEl.textContent = "8 stops · Field Guide";
      else if (paused) statusEl.textContent = "Paused · 8 stops";
      else statusEl.textContent = "Auto-playing · 8 stops";
    }

    stopTimer();
    if (still) {
      if (stage) {
        stage.style.removeProperty("--ds-deck-rx");
        stage.style.removeProperty("--ds-deck-ry");
      }
      return;
    }
    if (!paused) {
      timer = setInterval(() => apply(idx + 1), 2600);
    }
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      apply(i);
      syncState();
    });
  });

  if (stage) {
    stage.addEventListener("click", () => {
      apply(idx + 1);
      syncState();
    });
    stage.addEventListener("pointermove", (e) => {
      if (isStill() || isScenePaused() || e.pointerType !== "mouse") return;
      if (rafTilt) return;
      const rect = stage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      rafTilt = requestAnimationFrame(() => {
        rafTilt = 0;
        stage.style.setProperty("--ds-deck-rx", (-py * 7).toFixed(2) + "deg");
        stage.style.setProperty("--ds-deck-ry", (px * 9).toFixed(2) + "deg");
      });
    });
    stage.addEventListener("pointerleave", () => {
      stage.style.setProperty("--ds-deck-rx", "0deg");
      stage.style.setProperty("--ds-deck-ry", "0deg");
    });
  }

  deck.addEventListener("pointerenter", () => { hovering = true; syncState(); });
  deck.addEventListener("pointerleave", () => { hovering = false; syncState(); });
  deck.addEventListener("focusin", () => { focused = true; syncState(); });
  deck.addEventListener("focusout", (e) => {
    if (!deck.contains(e.relatedTarget)) {
      focused = false;
      syncState();
    }
  });

  document.addEventListener("visibilitychange", syncState);
  shown.addEventListener("change", syncState);
  reduced.addEventListener("change", () => {
    if (reduced.matches) apply(0);
    syncState();
  });

  if (backdrop && "MutationObserver" in window) {
    new MutationObserver(syncState).observe(backdrop, {
      attributes: true,
      attributeFilter: ["data-scene-level", "data-scene-state"],
    });
  }

  apply(0);
  syncState();
})();
