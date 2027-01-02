// Scroll-triggered animations for stat and chart shortcodes.
// Loaded deferred, once per page, only where those shortcodes appear.
// At rest (no JS or prefers-reduced-motion: reduce), final values render immediately.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;

  for (const fig of document.querySelectorAll("[data-dc-chart]:not([data-dc-ready])")) {
    fig.dataset.dcReady = "";
    fig.classList.add("is-waiting");
    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      fig.classList.replace("is-waiting", "is-playing");
    }, { rootMargin: "0px 0px -10% 0px" }).observe(fig);
  }

  for (const el of document.querySelectorAll("[data-dc-stat]:not([data-dc-ready])")) {
    el.dataset.dcReady = "";
    const target = Number(el.dataset.statValue);
    const decimals = Number(el.dataset.statDecimals || 0);
    const prefix = el.dataset.statPrefix || "";
    const suffix = el.dataset.statSuffix || "";
    const out = el.querySelector(".dc-stat-value");
    if (!out || !Number.isFinite(target)) continue;

    const format = (n) => prefix + n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + suffix;

    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 680;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = t < 1 ? target * eased : target;
        out.textContent = format(decimals === 0 ? Math.round(current) : current);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { rootMargin: "0px 0px -10% 0px" }).observe(el);
  }
})();
