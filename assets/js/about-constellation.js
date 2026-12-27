/**
 * About page interactive engine.
 *
 * - Pill <-> cluster highlight across skills, impact cards, SVG nodes, filter bar
 * - Click a node -> sticky detail panel (label, cluster, detail text)
 * - Deep links: ?cluster=agents | ?node=eval
 * - Keyboard: 1-4 filter clusters, Esc clears
 * - 60 fps <canvas> telemetry engine (packets on 13 edges, active halo pulses,
 *   3D perspective tilt, quiet idle cluster cycle, pauses off-screen/hidden)
 * - IntersectionObserver KPI stat count-up
 * - Full prefers-reduced-motion: reduce compliance (zero running loops)
 */
(function () {
  const root = document.querySelector(".about-page");
  if (!root) return;

  const figure = root.querySelector("[data-constellation-root]");
  const viewport = root.querySelector("[data-constellation-viewport]");
  const tiltEl = root.querySelector("[data-constellation-tilt]");
  const canvas = root.querySelector("[data-constellation-canvas]");
  const statusText = root.querySelector("[data-constellation-status-text]");
  const pills = Array.from(root.querySelectorAll(".about-pill[data-cluster]"));
  const filterBtns = Array.from(root.querySelectorAll(".about-cluster-btn[data-cluster-filter]"));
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
    "Click a node on the map to see what that piece of the agent production system does. Deep link with ?node=eval or filter a layer with ?cluster=agents.";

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

  const CLUSTER_CYCLE = ["agents", "production", "web", "program"];

  const reduceMotionMQ = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };
  const finePointerMQ = window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine)")
    : { matches: false };

  let activeCluster = null;
  let locked = false;
  let selectedNodeId = null;
  let hoveredCluster = null;
  let pointerInside = false;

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

  function updateStatusLabel() {
    if (!statusText) return;
    if (reduceMotionMQ.matches) {
      statusText.textContent = activeCluster
        ? "Static map · " + (CLUSTER_LABELS[activeCluster] || activeCluster)
        : "Static map";
      return;
    }
    if (selectedNodeId) {
      const n = nodeById.get(selectedNodeId);
      statusText.textContent = "Inspecting · " + (n ? n.label : selectedNodeId);
    } else if (locked && activeCluster) {
      statusText.textContent = "Layer · " + (CLUSTER_LABELS[activeCluster] || activeCluster);
    } else {
      statusText.textContent = "Live topology";
    }
  }

  function syncFilterButtons(cluster) {
    filterBtns.forEach((btn) => {
      const f = btn.getAttribute("data-cluster-filter") || "";
      const isOn = (!cluster && f === "") || (Boolean(cluster) && f === cluster);
      btn.classList.toggle("is-active", isOn);
      btn.setAttribute("aria-pressed", isOn ? "true" : "false");
    });
  }

  function setCluster(cluster, { lock = false } = {}) {
    activeCluster = cluster || null;
    if (lock) locked = Boolean(cluster);
    if (!cluster) locked = false;

    root.classList.toggle("about-page--filtering", Boolean(cluster));
    syncFilterButtons(cluster);

    const match = (el) => !cluster || el.getAttribute("data-cluster") === cluster;

    pills.forEach((el) => {
      el.classList.toggle("is-active", match(el) && Boolean(cluster));
      el.classList.toggle("is-dimmed", Boolean(cluster) && !match(el));
    });

    svgNodes.forEach((el) => {
      const on = match(el) && Boolean(cluster);
      el.classList.toggle("is-active", on);
      el.classList.toggle("is-dimmed", Boolean(cluster) && !match(el));
      el.setAttribute(
        "aria-pressed",
        on || el.classList.contains("is-selected") ? "true" : "false"
      );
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

    updateStatusLabel();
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
        node.detail || "No detail yet for this node. Edit content/about.md constellation.nodes.";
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

    updateStatusLabel();
    if (syncUrl) {
      syncDeepLink();
    }
  }

  function clearAll({ syncUrl = true } = {}) {
    locked = false;
    selectedNodeId = null;
    hoveredCluster = null;
    setCluster(null);
    setSelectedNode(null, { syncUrl: false });
    if (syncUrl) syncDeepLink();
  }

  function clearIfUnlocked() {
    hoveredCluster = null;
    if (!locked && !selectedNodeId) setCluster(null);
  }

  function toggleLock(cluster) {
    if (!cluster) {
      clearAll();
      return;
    }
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

  /* ---- Wire filter toolbar buttons ---- */
  filterBtns.forEach((btn) => {
    const cluster = btn.getAttribute("data-cluster-filter") || "";
    btn.addEventListener("click", () => {
      if (!cluster) {
        clearAll();
      } else {
        toggleLock(cluster);
      }
    });
  });

  /* ---- Wire skill pills ---- */
  pills.forEach((pill) => {
    const cluster = pill.getAttribute("data-cluster");
    pill.addEventListener("mouseenter", () => {
      hoveredCluster = cluster;
      if (!locked) setCluster(cluster);
    });
    pill.addEventListener("mouseleave", clearIfUnlocked);
    pill.addEventListener("focus", () => {
      hoveredCluster = cluster;
      if (!locked) setCluster(cluster);
    });
    pill.addEventListener("blur", clearIfUnlocked);
    pill.addEventListener("click", () => toggleLock(cluster));
  });

  /* ---- Wire SVG nodes ---- */
  svgNodes.forEach((node) => {
    const cluster = node.getAttribute("data-cluster");
    const id = node.getAttribute("data-node-id");
    node.addEventListener("mouseenter", () => {
      hoveredCluster = cluster;
      if (!locked) setCluster(cluster);
    });
    node.addEventListener("mouseleave", clearIfUnlocked);
    node.addEventListener("focus", () => {
      hoveredCluster = cluster;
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

  /* ---- KPI Stat Count-Up (IntersectionObserver, instant under reduced motion) ---- */
  function initStatCountUp() {
    if (reduceMotionMQ.matches || !("IntersectionObserver" in window)) return;
    const statEls = Array.from(root.querySelectorAll("[data-stat-value]"));
    if (!statEls.length) return;

    const statsSection = root.querySelector(".about-stats");
    if (!statsSection) return;

    let started = false;
    const animateEl = (el) => {
      const raw = el.getAttribute("data-stat-value") || el.textContent;
      const tokens = [];
      const re = /\d+/g;
      let match;
      while ((match = re.exec(raw)) !== null) {
        tokens.push({ index: match.index, len: match[0].length, target: parseInt(match[0], 10) });
      }
      if (!tokens.length) return;

      const duration = 760;
      const start = performance.now();

      function step(now) {
        if (reduceMotionMQ.matches) {
          el.textContent = raw;
          return;
        }
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        let out = "";
        let cursor = 0;
        for (let i = 0; i < tokens.length; i++) {
          const tk = tokens[i];
          out += raw.slice(cursor, tk.index);
          out += String(Math.round(tk.target * eased));
          cursor = tk.index + tk.len;
        }
        out += raw.slice(cursor);
        el.textContent = p >= 1 ? raw : out;
        if (p < 1) requestAnimationFrame(step);
      }

      requestAnimationFrame(step);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        if (started) return;
        for (let i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            started = true;
            obs.disconnect();
            statEls.forEach(animateEl);
            break;
          }
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(statsSection);
  }

  /* ---- 60 fps Canvas Telemetry Engine + 3D Perspective Tilt ---- */
  function initTelemetryEngine() {
    if (!canvas || !viewport || !graph || !graph.nodes || !graph.edges) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cs = getComputedStyle(document.documentElement);
    const readToken = (name, fallback) => (cs.getPropertyValue(name) || "").trim() || fallback;

    const palette = {
      agents: readToken("--ds-stop-3", "#5a52f2"),
      web: readToken("--ds-stop-1", "#08bdf2"),
      program: readToken("--ds-stop-6", "#f33f7c"),
      production: readToken("--ds-stop-8", "#ffa51c"),
      core: readToken("--ds-surface", "#ffffff"),
      grid: readToken("--ds-plate-line", "#24405f"),
    };

    const edgeModels = [];
    graph.edges.forEach((edge, idx) => {
      const from = nodeById.get(edge.from);
      const to = nodeById.get(edge.to);
      if (!from || !to) return;
      edgeModels.push({
        from,
        to,
        packets: [
          { t: (idx * 0.17) % 1, speed: 0.22 + (idx % 4) * 0.045 },
          { t: (idx * 0.17 + 0.5) % 1, speed: 0.22 + (idx % 4) * 0.045 },
        ],
      });
    });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let visible = true;
    let rafId = 0;
    let lastTime = 0;
    let idleClock = 0;
    let idleIndex = 0;

    // 3D tilt state
    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;

    function resize() {
      const rect = viewport.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function project(node) {
      return {
        x: (node.x / 100) * width,
        y: ((node.y - 13) / 85) * height,
      };
    }

    function isEdgeActive(edge, focusCluster) {
      if (selectedNodeId) {
        return edge.from.id === selectedNodeId || edge.to.id === selectedNodeId;
      }
      if (!focusCluster) return true;
      return edge.from.cluster === focusCluster || edge.to.cluster === focusCluster;
    }

    function drawFrame(now) {
      rafId = 0;
      if (reduceMotionMQ.matches || !visible || document.hidden) return;

      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      // Quiet idle cluster highlight when no user lock/selection/hover is active
      const userInteracting = Boolean(locked || selectedNodeId || hoveredCluster || pointerInside);
      if (!userInteracting) {
        idleClock += dt;
        if (idleClock >= 4.2) {
          idleClock = 0;
          idleIndex = (idleIndex + 1) % CLUSTER_CYCLE.length;
        }
      }
      const focusCluster = activeCluster || (!userInteracting ? CLUSTER_CYCLE[idleIndex] : null);

      // Smooth 3D tilt
      if (tiltEl && finePointerMQ.matches) {
        curRx += (targetRx - curRx) * Math.min(1, dt * 8);
        curRy += (targetRy - curRy) * Math.min(1, dt * 8);
        if (Math.abs(curRx) > 0.01 || Math.abs(curRy) > 0.01) {
          tiltEl.style.transform =
            "rotateX(" + curRx.toFixed(2) + "deg) rotateY(" + curRy.toFixed(2) + "deg)";
        } else {
          tiltEl.style.transform = "";
        }
      }

      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        // Subtle telemetry coordinate rings behind orchestrator
        const center = nodeById.get("orchestrator");
        if (center) {
          const cp = project(center);
          ctx.save();
          ctx.strokeStyle = palette.grid;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.32;
          const r1 = Math.min(width, height) * 0.22;
          const r2 = Math.min(width, height) * 0.4;
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, r1, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([3, 6]);
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, r2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Flowing data packets along all 13 edges
        for (let i = 0; i < edgeModels.length; i++) {
          const em = edgeModels[i];
          const p1 = project(em.from);
          const p2 = project(em.to);
          const active = isEdgeActive(em, focusCluster);
          const color = palette[em.to.cluster] || palette[em.from.cluster] || palette.agents;
          const speedBoost = active ? 1.25 : 0.65;

          for (let j = 0; j < em.packets.length; j++) {
            const pkt = em.packets[j];
            pkt.t = (pkt.t + dt * pkt.speed * speedBoost) % 1;

            const px = p1.x + (p2.x - p1.x) * pkt.t;
            const py = p1.y + (p2.y - p1.y) * pkt.t;
            const tailT = Math.max(0, pkt.t - (active ? 0.16 : 0.1));
            const tx = p1.x + (p2.x - p1.x) * tailT;
            const ty = p1.y + (p2.y - p1.y) * tailT;

            const grad = ctx.createLinearGradient(tx, ty, px, py);
            grad.addColorStop(0, "transparent");
            grad.addColorStop(1, color);

            ctx.save();
            ctx.globalAlpha = active ? 0.92 : 0.24;
            ctx.strokeStyle = grad;
            ctx.lineWidth = active ? 2.4 : 1.4;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(px, py);
            ctx.stroke();

            // Luminous packet head
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(px, py, active ? 3.2 : 1.9, 0, Math.PI * 2);
            ctx.fill();

            if (active) {
              ctx.fillStyle = palette.core;
              ctx.globalAlpha = 0.9;
              ctx.beginPath();
              ctx.arc(px, py, 1.35, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        }

        // Pulsing halos on focused cluster or selected node
        const pulsePhase = (now * 0.0012) % 1;
        for (let i = 0; i < graph.nodes.length; i++) {
          const n = graph.nodes[i];
          const isSel = selectedNodeId === n.id;
          const inFocus = isSel || (!selectedNodeId && focusCluster && n.cluster === focusCluster);
          if (!inFocus) continue;

          const p = project(n);
          const color = palette[n.cluster] || palette.agents;
          const phase = (pulsePhase + i * 0.13) % 1;
          const radius = (isSel ? 10 : 7) + phase * (isSel ? 22 : 15);
          const alpha = (1 - phase) * (isSel ? 0.72 : 0.42);

          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = isSel ? 1.8 : 1.2;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    }

    function start() {
      if (reduceMotionMQ.matches || rafId || !visible || document.hidden) return;
      lastTime = 0;
      rafId = requestAnimationFrame(drawFrame);
    }

    function stop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (tiltEl) tiltEl.style.transform = "";
      if (reduceMotionMQ.matches && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);
      }
    }

    // Pointer 3D tilt (desktop fine pointer only)
    viewport.addEventListener("pointerenter", () => {
      pointerInside = true;
    });
    viewport.addEventListener("pointermove", (ev) => {
      if (reduceMotionMQ.matches || !finePointerMQ.matches) return;
      const rect = viewport.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const nx = (ev.clientX - rect.left) / rect.width - 0.5;
      const ny = (ev.clientY - rect.top) / rect.height - 0.5;
      targetRy = nx * 7;
      targetRx = -ny * 7;
    });
    viewport.addEventListener("pointerleave", () => {
      pointerInside = false;
      targetRx = 0;
      targetRy = 0;
    });

    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(resize);
      ro.observe(viewport);
    } else {
      window.addEventListener("resize", resize);
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries.some((e) => e.isIntersecting);
          if (visible) start();
          else stop();
        },
        { threshold: 0.05 }
      );
      io.observe(viewport);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    if (reduceMotionMQ.addEventListener) {
      reduceMotionMQ.addEventListener("change", () => {
        updateStatusLabel();
        if (reduceMotionMQ.matches) stop();
        else start();
      });
    }

    resize();
    start();
  }

  applyDeepLink();
  updateStatusLabel();
  initStatCountUp();
  initTelemetryEngine();
})();
