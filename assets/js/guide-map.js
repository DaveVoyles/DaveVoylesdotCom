/* The map's line is drawn in step with the scroll, and each stop marks itself
   once as the line reaches it (plan 0009 D16). With no script, or with reduced
   motion, the line is already whole and every stop marked. */
(function () {
  const line = document.querySelector(".map-line--cards");
  if (!line) return;
  const stops = [...line.children];

  // Back, Forward and reload keep the opened lists, so the reader's place holds.
  const lists = [...line.querySelectorAll("details")];
  (history.state?.open || []).forEach((i) => lists[i] && (lists[i].open = true));
  line.addEventListener("toggle", () => {
    const open = lists.flatMap((list, i) => (list.open ? [i] : []));
    history.replaceState({ ...history.state, open }, "");
  }, true);

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return;
  let frame = 0;
  function draw() {
    frame = 0;
    const head = innerHeight * 0.66;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    stops.forEach((stop, i) => {
      const node = stop.querySelector(".map-node").getBoundingClientRect();
      const from = node.top + node.height / 2;
      const next = stops[i + 1]?.querySelector(".map-node").getBoundingClientRect();
      if (next) {
        const length = next.top + next.height / 2 - from;
        stop.style.setProperty("--ds-fill", atEnd ? 1 : Math.min(1, Math.max(0, (head - from) / length)));
      }
      // Stop 1 is where the reader starts, so it is marked before any scrolling.
      if (i === 0 || atEnd || head >= from) stop.classList.add("is-on");
    });
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(draw); };
  line.classList.add("is-drawing");
  draw();
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  line.addEventListener("toggle", queue, true); // an opened list moves the stops below it
  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    line.classList.remove("is-drawing");
    stops.forEach((stop) => stop.style.removeProperty("--ds-fill"));
  });
})();
