// A stop page's own motion: the stage leans toward a mouse pointer, and the
// three drawings play while they are on screen. With no script, reduced motion,
// data-saver or ?scene=still the page is the finished picture.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const still = () =>
  reduced.matches || navigator.connection?.saveData || new URLSearchParams(location.search).get("scene") === "still";

const hero = document.querySelector(".stop-page .stop-hero");
if (hero && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const lean = (x, y) => {
    hero.style.setProperty("--ds-lean-x", x.toFixed(3));
    hero.style.setProperty("--ds-lean-y", y.toFixed(3));
  };
  hero.addEventListener("pointermove", (e) => {
    if (still()) return lean(0, 0);
    const box = hero.getBoundingClientRect();
    lean(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
  });
  hero.addEventListener("pointerleave", () => lean(0, 0));
}

const row = document.querySelector(".stop-page .stop-leave");
if (row) {
  const button = row.querySelector("[data-leave-motion]");
  // One pause for the page: this button and the scene's press each other.
  const other = hero?.querySelector(".motion-btn");
  let paused = false;
  let seen = false;
  const update = () => {
    button.hidden = still();
    button.classList.toggle("is-paused", paused);
    button.querySelector("span").textContent = paused ? "Play motion" : "Pause motion";
    row.dataset.motion = still() ? "off" : seen && !paused && !document.hidden ? "playing" : "paused";
  };
  button.addEventListener("click", () => {
    if (other) return other.click();
    paused = !paused;
    update();
  });
  other?.addEventListener("click", () => {
    paused = !paused;
    update();
  });
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", update);
  // Nothing is set up until the row first comes into view, so it starts at the
  // beginning of its story.
  new IntersectionObserver((entries) => {
    seen = entries.at(-1).isIntersecting;
    if (seen || row.dataset.motion) update();
  }, { threshold: 0.15 }).observe(row);
  button.hidden = still();
}
