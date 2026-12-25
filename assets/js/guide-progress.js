/* Reading progress (plan 0009 D17). A stop is read when the reader reaches the
   end of its guide; the maps and the guide's strip then mark it. The marks are
   stop numbers in this browser's local storage and are sent nowhere.When the browser refuses storage
   there are no marks, no progress panel and no error. */
(function () {
  const KEY = "guide-read";

  function createProgress(getStorage) {
    // Even asking for the storage can throw, so every call goes through here.
    function usable() {
      try {
        const store = getStorage();
        store.getItem(KEY);
        store.setItem(KEY + "-probe", "1");
        store.removeItem(KEY + "-probe");
        return true;
      } catch {
        return false;
      }
    }
    function read() {
      if (!usable()) return [];
      try {
        const kept = JSON.parse(getStorage().getItem(KEY));
        return Array.isArray(kept) ? [1, 2, 3, 4, 5, 6, 7, 8].filter((n) => kept.includes(n)) : [];
      } catch {
        return [];
      }
    }
    function write(stops) {
      if (!usable()) return;
      try {
        getStorage().setItem(KEY, JSON.stringify([...new Set(stops)].sort()));
      } catch { /* refused between the check and the write: the mark is lost */ }
    }
    return {
      usable,
      read,
      add: (stop) => write([...read(), stop]),
      // Returns what undo brings back: what it removed now, plus what an
      // earlier clear removed and undo has not yet restored.
      clear(already = []) {
        const before = [...new Set([...already, ...read()])].sort();
        write([]);
        return before;
      },
      restore: (stops) => write([...read(), ...stops]),
    };
  }

  if (typeof module === "object") module.exports = createProgress;
  if (typeof document === "undefined") return;

  const progress = createProgress(() => window.localStorage);
  const panel = document.querySelector("[data-progress]");
  const clear = panel?.querySelector("[data-clear]");
  const undo = panel?.querySelector("[data-undo]");
  let cleared = null;

  function paint() {
    const read = progress.read();
    const usable = progress.usable();
    document.querySelectorAll(".map-line [data-stop], .ribbon--linked [data-stop], .here-line [data-stop]").forEach((stop) => {
      stop.classList.toggle("is-read", read.includes(Number(stop.dataset.stop)));
    });
    // The count: in the map's panel, and under a guide's next-stop button.
    document.querySelectorAll("[data-count]").forEach((count) => { count.textContent = read.length; });
    document.querySelectorAll("[data-read-count]").forEach((line) => { line.hidden = !usable; });
    if (!panel) return;
    panel.classList.toggle("is-live", usable);
    panel.classList.toggle("is-off", !usable);
    clear.hidden = !read.length;
    undo.hidden = !cleared;
  }

  clear?.addEventListener("click", () => {
    cleared = progress.clear(cleared || []);
    paint();
    undo.focus();
  });
  undo?.addEventListener("click", () => {
    progress.restore(cleared);
    cleared = null;
    paint();
    clear.focus();
  });

  // The end of a guide: on screen, or already scrolled past.
  const end = document.querySelector("[data-guide-end]");
  if (end) {
    const reached = () => {
      if (end.getBoundingClientRect().top > innerHeight) return;
      progress.add(Number(end.dataset.guideEnd));
      paint();
      removeEventListener("scroll", reached);
      removeEventListener("resize", reached);
    };
    const watch = () => {
      addEventListener("scroll", reached, { passive: true });
      addEventListener("resize", reached);
      reached();
    };
    // Not before the pictures have their height, or the end sits too high.
    if (document.readyState === "complete") watch();
    else addEventListener("load", watch);
  }

  paint();
  addEventListener("pageshow", paint); // Back to a map the browser kept whole
})();
