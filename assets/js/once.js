// The animate-once figure (plan 0009 D12). layouts/shortcodes/once.html loads
// this deferred, on any page with such a figure, so that it never holds up the
// words above. Without it, and under reduced motion, every row is simply there.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return;
  for (const fig of document.querySelectorAll("[data-once]:not([data-once-ready])")) {
    fig.dataset.onceReady = "";
    fig.classList.add("is-waiting");
    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      fig.classList.replace("is-waiting", "is-playing");
    }, { rootMargin: "0px 0px -15% 0px" }).observe(fig);
  }
})();
