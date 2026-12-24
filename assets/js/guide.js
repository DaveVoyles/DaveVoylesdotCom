// The guide page (plan 0009 D12), inlined by layouts/_default/guide.html after
// the article, so it runs before the first paint. Without it every fold-out,
// figure state and pinned step is still there to read.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // A link to something inside a fold-out opens it.
  const reveal = (hash) => {
    const target = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    for (let box = target.closest("details"); box; box = box.parentElement.closest("details")) box.open = true;
    return target;
  };
  // Capture: the footer's own handler scrolls to the target and needs it open.
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) reveal(link.getAttribute("href"));
  }, true);
  const fromAddress = () => reveal(location.hash)?.scrollIntoView();
  addEventListener("hashchange", fromAddress);
  fromAddress();

  // Code meant to be copied: a fence marked {class="copy"}.
  for (const box of document.querySelectorAll(".guide-body .highlight.copy")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-btn";
    button.textContent = "Copy";
    const said = document.createElement("span");
    said.className = "sr-only";
    said.setAttribute("role", "status");
    const code = box.querySelector("pre code");
    // No clipboard, or refused: leave the text selected for the reader to copy.
    const select = () => getSelection().selectAllChildren(code);
    button.addEventListener("click", () => {
      if (!navigator.clipboard) return select();
      navigator.clipboard.writeText(code.textContent).then(() => {
        button.textContent = said.textContent = "Copied";
        setTimeout(() => {
          button.textContent = "Copy";
          said.textContent = "";
        }, 2000);
      }, select);
    });
    box.prepend(button, said);
  }

  // Stepper, toggle and scrubber: one state at a time.
  for (const fig of document.querySelectorAll("[data-fig]")) {
    const panels = fig.querySelectorAll(":scope > .fig-panels > .fig-panel");
    let at = 0;
    const show = (next) => {
      at = Math.max(0, Math.min(panels.length - 1, next));
      panels.forEach((panel, i) => panel.classList.toggle("is-current", i === at));
      fig.querySelectorAll("[data-show]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.show === at)));
      // aria-disabled, not disabled: the focus stays on the button at each end.
      fig.querySelectorAll("[data-move]").forEach((b) => b.setAttribute("aria-disabled", String(at === (+b.dataset.move < 0 ? 0 : panels.length - 1))));
      const count = fig.querySelector(".fig-count");
      if (count) count.textContent = `${at + 1} of ${panels.length}`;
      const range = fig.querySelector('input[type="range"]');
      if (range) {
        range.value = at;
        range.setAttribute("aria-valuetext", panels[at].dataset.label);
        fig.querySelector("output").textContent = panels[at].dataset.label;
      }
    };
    fig.addEventListener("click", (e) => {
      const button = e.target.closest(".fig-controls button");
      if (button) show(button.dataset.show ? +button.dataset.show : at + +button.dataset.move);
    });
    fig.addEventListener("input", (e) => e.target.type === "range" && show(+e.target.value));
    fig.classList.add("is-live");
    // A browser may bring the slider back where the reader left it.
    show(+(fig.querySelector('input[type="range"]')?.value ?? 0));
    addEventListener("pageshow", () => show(+(fig.querySelector('input[type="range"]')?.value ?? at)));
  }

  // Story figures: the rows arrive once, when first seen.
  if (!reduced.matches && window.IntersectionObserver) {
    for (const fig of document.querySelectorAll("[data-once]")) {
      fig.classList.add("is-waiting");
      new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        fig.classList.replace("is-waiting", "is-playing");
      }, { rootMargin: "0px 0px -15% 0px" }).observe(fig);
    }
  }

  // Pinned sequences: from 1024px one picture stays put and the steps change it.
  const wide = matchMedia("(min-width: 1024px)");
  if (!window.IntersectionObserver) return;
  for (const pinned of document.querySelectorAll("[data-pinned]")) {
    const steps = [...pinned.querySelectorAll(".pin-step")];
    const stage = document.createElement("div");
    stage.className = "pin-stage";
    stage.setAttribute("aria-hidden", "true"); // the stills in the steps are what gets read
    const copies = steps.map((step) => {
      const copy = step.querySelector(".pin-still").cloneNode(true);
      // No links in a hidden copy: an image keeps only the picture.
      copy.querySelectorAll("a").forEach((a) => a.replaceWith(...a.childNodes));
      stage.append(copy);
      return copy;
    });
    const show = (at) => {
      copies.forEach((copy, i) => copy.classList.toggle("is-current", i === at));
      steps.forEach((step, i) => step.classList.toggle("is-current", i === at));
    };
    // The inline stills are out of sight when wide, so keep the keyboard off them.
    const links = () => pinned.querySelectorAll(".pin-step .pin-still a").forEach((a) => { a.tabIndex = wide.matches ? -1 : 0; });
    wide.addEventListener("change", links);
    links();
    pinned.prepend(stage);
    pinned.classList.add("is-live");
    show(0);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) show(steps.indexOf(entry.target));
    }, { rootMargin: "-50% 0px -50% 0px" });
    steps.forEach((step) => observer.observe(step));
  }
})();
