// Starts scenes safely (plan 0009 D6). How to author one: docs/scenes.md.
//
// A scene is the [data-scene] box that layouts/partials/scene.html writes. The
// picture in it is complete with no script. After the text has painted this
// picks a level, moves the picture, and only ever steps down.
import { levelForFps, pickLevel, stepDown } from "./scene-level.mjs";

function start(art) {
  const button = art.nextElementSibling;
  const label = button.querySelector("span");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const forced = new URLSearchParams(location.search).get("scene");
  let level = pickLevel({
    reducedMotion: reduced.matches,
    saveData: navigator.connection?.saveData,
    cores: navigator.hardwareConcurrency,
    memory: navigator.deviceMemory,
    phone: matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600,
    // The demo page may ask for the full scene on a phone, to measure it.
    phonePassed: "phonePassed" in art.dataset || ("sceneDemo" in art.dataset && forced === "full"),
    forced,
  });
  let onScreen = false;
  let paused = false;
  let canvas = null; // the full level's controller, once its code has loaded
  let probed = false;
  let probing = 0; // the frame request while the first second is being counted

  const running = () => level !== "still" && onScreen && !paused && !document.hidden;

  // One second of frames, counted while the scene is really moving.
  function probe() {
    if (probed || probing || !running() || (level === "full" && !canvas)) return;
    let frames = -1;
    let from = 0;
    const count = (now) => {
      if (++frames === 0) from = now;
      if (now - from < 1000) {
        probing = requestAnimationFrame(count);
        return;
      }
      probed = true;
      probing = 0;
      set(levelForFps(level, (frames * 1000) / (now - from)));
    };
    probing = requestAnimationFrame(count);
  }

  function update() {
    art.dataset.sceneState = running() ? "playing" : "paused";
    canvas?.[running() ? "play" : "pause"]();
    // No button until something can move: the full level's code may still be on its way.
    button.hidden = level === "still" || (level === "full" && !canvas);
    // A count cut short starts again: a hidden tab gets no frames, and the gap
    // would read as a slow device.
    if (!running()) {
      cancelAnimationFrame(probing);
      probing = 0;
    }
    probe();
  }

  function set(next) {
    level = stepDown(level, next);
    art.dataset.sceneLevel = level;
    if (level !== "full" && canvas) {
      canvas.destroy();
      canvas = null;
    }
    update();
  }

  button.addEventListener("click", () => {
    paused = !paused;
    label.textContent = paused ? "Play motion" : "Pause motion";
    button.classList.toggle("is-paused", paused);
    update();
  });
  reduced.addEventListener("change", () => reduced.matches && set("still"));
  document.addEventListener("visibilitychange", update);
  new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  }).observe(art);

  if (level === "full" && !art.dataset.sceneSrc) level = "lite";
  set(level);
  if (level === "full") {
    import(art.dataset.sceneSrc)
      .then((scene) => {
        if (level !== "full") return;
        canvas = scene.default(art, { lost: () => set("lite") });
        update();
      })
      .catch(() => set("lite"));
  }
}

// Wait for the first paint with content, then one more frame.
function afterText(run) {
  const go = () => requestAnimationFrame(() => requestAnimationFrame(run));
  if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint")) return go();
  new PerformanceObserver((list, observer) => {
    if (!list.getEntriesByName("first-contentful-paint").length) return;
    observer.disconnect();
    go();
  }).observe({ type: "paint", buffered: true });
}

afterText(() => document.querySelectorAll("[data-scene]").forEach(start));
