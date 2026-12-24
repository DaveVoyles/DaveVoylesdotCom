/**
 * About page constellation.
 *
 * - Pill ↔ cluster highlight across skills, impact cards, SVG nodes
 * - Click a node → detail panel (label, cluster, detail text)
 * - Deep links: ?cluster=agents | ?node=eval
 * - Keyboard: 1–4 filter clusters, Esc clears
 */
(function () {
  const root = document.querySelector(".about-page");
  if (!root) return;

  const figure = root.querySelector("[data-constellation-root]");
  const pills = Array.from(root.querySelectorAll(".about-pill[data-cluster]"));
  const svgNodes = Array.from(root.querySelectorAll(".about-constellation-node[data-cluster]"));
  const svgEdges = Array.from(root.querySelectorAll(".about-constellation-edge"));
  const impactCards = Array.from(root.querySelectorAll(".about-impact-card[data-cluster]"));
  const skillBlocks = Array.from(
    root.querySelectorAll(".about-skills-primary, .about-skills-web, .about-skills-card")
  );

  const detailRoot = root.querySelector("[data-node-detail]");
  const detailKicker = root.querySelector("[data-node-detail-kicker]");
  const detailTitle = root.querySelector("[data-node-detail-title]");
  const detailCluster = root.querySelector("[data-node-detail-cluster]");
  const detailBody = root.querySelector("[data-node-detail-body]");
  const detailClear = root.querySelector("[data-node-detail-clear]");

  const EMPTY_DETAIL =
    'Click a node on the map to see what that piece of the agent production system does. Deep link with ?node=eval or filter a layer with ?cluster=agents.';

  let activeCluster = null;
  let locked = false;
  let selectedNodeId = null;

  const CLUSTER_KEYS = {
    "1": "agents",
    "2": "web",
    "3": "program",
    "4": "production",
  };

  const CLUSTER_LABELS = {
    agents: "Agents",
    web: "Web",
    program: "Program",
    production: "Production",
  };

  function parseGraphData() {
    if (!figure) return null;
    const el = figure.querySelector("[data-constellation-data]");
    if (!el) return null;
    try {
      return JSON.parse(el.textContent);
    } catch (_) {
      return null;
    }
  }

  const graph = parseGraphData();
  const nodeById = new Map();
  if (graph && graph.nodes) {
    graph.nodes.forEach((n) => nodeById.set(n.id, n));
  }

  function setCluster(cluster, { lock = false } = {}) {
    activeCluster = cluster || null;
    if (lock) locked = Boolean(cluster);
    if (!cluster) locked = false;

    root.classList.toggle("about-page--filtering", Boolean(cluster));

    const match = (el) => !cluster || el.getAttribute("data-cluster") === cluster;

    pills.forEach((el) => {
      el.classList.toggle("is-active", match(el) && Boolean(cluster));
      el.classList.toggle("is-dimmed", Boolean(cluster) && !match(el));
    });

    svgNodes.forEach((el) => {
      const on = match(el) && Boolean(cluster);
      el.classList.toggle("is-active", on);
      el.classList.toggle("is-dimmed", Boolean(cluster) && !match(el));
      el.setAttribute("aria-pressed", on || el.classList.contains("is-selected") ? "true" : "false");
    });

    skillBlocks.forEach((el) => {
      el.classList.toggle("is-active", match(el) && Boolean(cluster));
      el.classList.toggle("is-dimmed", Boolean(cluster) && !match(el));
    });

    impactCards.forEach((el) => {
      el.classList.toggle("is-active", match(el) && Boolean(cluster));
      el.classList.toggle("is-dimmed", Boolean(cluster) && !match(el));
    });

    if (!cluster) {
      svgEdges.forEach((e) => e.classList.remove("is-active", "is-dimmed"));
    } else {
      const activeIds = new Set(
        svgNodes
          .filter((n) => n.getAttribute("data-cluster") === cluster)
          .map((n) => n.getAttribute("data-node-id"))
      );
      svgEdges.forEach((edge) => {
        const from = edge.getAttribute("data-from");
        const to = edge.getAttribute("data-to");
        const on = activeIds.has(from) || activeIds.has(to);
        edge.classList.toggle("is-active", on);
        edge.classList.toggle("is-dimmed", !on);
      });
    }
  }

  function renderDetail(node) {
    if (!detailRoot) return;
    if (!node) {
      detailRoot.classList.remove("is-filled");
      if (detailKicker) detailKicker.textContent = "Inspect";
      if (detailTitle) detailTitle.textContent = "Select a node";
      if (detailCluster) {
        detailCluster.hidden = true;
        detailCluster.textContent = "";
      }
      if (detailBody) detailBody.textContent = EMPTY_DETAIL;
      if (detailClear) detailClear.hidden = true;
      return;
    }

    detailRoot.classList.add("is-filled");
    if (detailKicker) detailKicker.textContent = "Node";
    if (detailTitle) detailTitle.textContent = node.label || node.id;
    if (detailCluster) {
      const label = CLUSTER_LABELS[node.cluster] || node.cluster || "";
      detailCluster.hidden = !label;
      detailCluster.textContent = label;
      detailCluster.dataset.cluster = node.cluster || "";
    }
    if (detailBody) {
      detailBody.textContent =
        node.detail ||
        "No detail yet for this node — edit content/about.md constellation.nodes.";
    }
    if (detailClear) detailClear.hidden = false;
  }

  function setSelectedNode(id, { syncUrl = true } = {}) {
    selectedNodeId = id || null;

    svgNodes.forEach((el) => {
      const on = selectedNodeId && el.getAttribute("data-node-id") === selectedNodeId;
      el.classList.toggle("is-selected", Boolean(on));
    });

    if (selectedNodeId) {
      const node = nodeById.get(selectedNodeId);
      renderDetail(node || { id: selectedNodeId, label: selectedNodeId });
      if (node && node.cluster) {
        setCluster(node.cluster, { lock: true });
      }
    } else {
      renderDetail(null);
    }

    if (syncUrl) {
      syncDeepLink();
    }
  }

  function clearAll({ syncUrl = true } = {}) {
    locked = false;
    selectedNodeId = null;
    setCluster(null);
    setSelectedNode(null, { syncUrl: false });
    if (syncUrl) syncDeepLink();
  }

  function clearIfUnlocked() {
    if (!locked && !selectedNodeId) setCluster(null);
  }

  function toggleLock(cluster) {
    if (locked && activeCluster === cluster && !selectedNodeId) {
      clearAll();
    } else {
      selectedNodeId = null;
      svgNodes.forEach((el) => el.classList.remove("is-selected"));
      renderDetail(null);
      setCluster(cluster, { lock: true });
      syncDeepLink();
    }
  }

  function syncDeepLink() {
    try {
      const url = new URL(window.location.href);
      if (selectedNodeId) {
        url.searchParams.set("node", selectedNodeId);
        url.searchParams.delete("cluster");
      } else if (locked && activeCluster) {
        url.searchParams.set("cluster", activeCluster);
        url.searchParams.delete("node");
      } else {
        url.searchParams.delete("node");
        url.searchParams.delete("cluster");
      }
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    } catch (_) {
      /* ignore */
    }
  }

  function applyDeepLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const nodeId = params.get("node");
      const cluster = params.get("cluster");
      if (nodeId && nodeById.has(nodeId)) {
        setSelectedNode(nodeId, { syncUrl: false });
        return;
      }
      if (cluster && CLUSTER_LABELS[cluster]) {
        setCluster(cluster, { lock: true });
      }
    } catch (_) {
      /* ignore */
    }
  }

  pills.forEach((pill) => {
    const cluster = pill.getAttribute("data-cluster");
    pill.addEventListener("mouseenter", () => {
      if (!locked) setCluster(cluster);
    });
    pill.addEventListener("mouseleave", clearIfUnlocked);
    pill.addEventListener("focus", () => {
      if (!locked) setCluster(cluster);
    });
    pill.addEventListener("blur", clearIfUnlocked);
    pill.addEventListener("click", () => toggleLock(cluster));
  });

  svgNodes.forEach((node) => {
    const cluster = node.getAttribute("data-cluster");
    const id = node.getAttribute("data-node-id");
    node.addEventListener("mouseenter", () => {
      if (!locked) setCluster(cluster);
    });
    node.addEventListener("mouseleave", clearIfUnlocked);
    node.addEventListener("focus", () => {
      if (!locked) setCluster(cluster);
    });
    node.addEventListener("blur", clearIfUnlocked);
    node.addEventListener("click", (ev) => {
      ev.stopPropagation();
      if (selectedNodeId === id) {
        clearAll();
      } else {
        setSelectedNode(id);
      }
    });
    node.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        node.click();
      }
    });
  });

  const svg = root.querySelector(".about-constellation-svg");
  if (svg) {
    svg.addEventListener("click", (ev) => {
      if (ev.target === svg || ev.target.classList.contains("about-constellation-edge")) {
        clearAll();
      }
    });
  }

  if (detailClear) {
    detailClear.addEventListener("click", () => clearAll());
  }

  document.addEventListener("keydown", (ev) => {
    const t = ev.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) {
      return;
    }
    if (ev.key === "Escape") {
      clearAll();
      return;
    }
    if (CLUSTER_KEYS[ev.key]) {
      ev.preventDefault();
      toggleLock(CLUSTER_KEYS[ev.key]);
    }
  });

  applyDeepLink();
})();
