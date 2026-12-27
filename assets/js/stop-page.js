// A stop page's own motion: the stage leans toward a mouse pointer, and the
// three drawings play while they are on screen, synced to the hero scene's
// Pause motion button so there is only one control on screen. Clicking or
// activating a takeaway card replays its animation from beat 1.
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
  const other = hero?.querySelector(".motion-btn");
  let paused = false;
  let seen = false;
  const hasVisibleHeroBtn = () => Boolean(other && !other.hidden);
  const update = () => {
    // Only show the fallback button if the hero has no visible motion button.
    button.hidden = hasVisibleHeroBtn() || still();
    button.classList.toggle("is-paused", paused);
    button.querySelector("span").textContent = paused ? "Play motion" : "Pause motion";
    row.dataset.motion = still() ? "off" : seen && !paused && !document.hidden ? "playing" : "paused";
  };
  button.addEventListener("click", () => {
    paused = !paused;
    update();
  });
  other?.addEventListener("click", () => {
    paused = !paused;
    update();
  });
  if (other) {
    new MutationObserver(update).observe(other, { attributes: true, attributeFilter: ["hidden"] });
  }
  document.addEventListener("visibilitychange", update);
  reduced.addEventListener("change", update);
  new IntersectionObserver((entries) => {
    seen = entries.at(-1).isIntersecting;
    if (seen || row.dataset.motion) update();
  }, { threshold: 0.15 }).observe(row);
  button.hidden = hasVisibleHeroBtn() || still();

  // Click or Enter/Space on a takeaway card replays its beat cleanly.
  row.querySelectorAll(".stop-card").forEach((card) => {
    const replay = () => {
      if (still() || paused) return;
      card.classList.add("is-replaying");
      void card.offsetWidth;
      card.classList.remove("is-replaying");
    };
    card.addEventListener("click", replay);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        replay();
      }
    });
  });
}
