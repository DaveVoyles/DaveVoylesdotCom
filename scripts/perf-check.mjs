#!/usr/bin/env node
/*
 * The phone speed gate (plan 0009 D6, docs/scenes.md). `make perf` runs it;
 * the hosted build does not, because it cannot give steady timings.
 *
 * Phone profile: iPhone 13 emulation in headless Chromium, 4x CPU slow-down,
 * and the slow-4G throttle Lighthouse's mobile test applies. Every number is
 * the median of five runs. It exits 1 when a number is missed.
 *
 *   node scripts/perf-check.mjs                     the demo scene at three levels, and the home page
 *   node scripts/perf-check.mjs --path /about/      another page, as a phone picks it
 *   --runs N          fewer runs while working (the gate is 5)
 *   --shots DIR       also save screenshots at 390 and 1440, measure motion, and
 *                     count the full level's frames a second
 *   --break WHAT      miss one number on purpose: text, late, shift, tap or longtask
 *   --path "…?cover"  any page with a picture larger than its text above the headline
 *
 * Needs Playwright: NODE_PATH=$(npm root -g).
 */
import { execFileSync } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { loadavg, tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { createGzip, gzipSync } from "node:zlib";

const { chromium, devices } = createRequire(import.meta.url)("playwright");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEMO = "/scene-demo/";

const { values: args } = parseArgs({
  options: {
    path: { type: "string", default: DEMO },
    runs: { type: "string", default: "5" },
    shots: { type: "string" },
    break: { type: "string" },
  },
});
const RUNS = Number(args.runs);
if (!Number.isInteger(RUNS) || RUNS < 1) throw new Error("--runs needs a whole number");
if (args.break && !["text", "late", "shift", "tap", "longtask"].includes(args.break)) {
  throw new Error("--break takes text, late, shift, tap or longtask");
}

// Plan 0009, "Budget".
const BUDGET = {
  headline: { label: "headline and subline visible", max: 2500, unit: "ms" },
  text: { label: "last large text painted", max: 2500, unit: "ms" },
  shift: { label: "layout shift", max: 0.1, unit: "" },
  tap: { label: "tap response", max: 200, unit: "ms" },
  longtask: { label: "longest task while scrolling", max: 50, unit: "ms" },
  script: { label: "script before first tap", max: 60, unit: "kB gzip" },
};

// Lighthouse's mobile slow 4G, as it applies it: 562.5 ms, 1475 / 675 kbit/s.
const SLOW_4G = {
  offline: false,
  latency: 150 * 3.75,
  downloadThroughput: (1638.4 * 0.9 * 1024) / 8,
  uploadThroughput: (750 * 0.9 * 1024) / 8,
};

// ---------- the site, built with drafts and served the way a host would ----------

const site = mkdtempSync(join(tmpdir(), "perf-site-"));

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".xml": "application/xml",
};
// A fixture: with ?cover, a picture larger than any text is painted above the
// headline, as on a guide page. It is inline so that it paints with the words,
// and padded so that Chromium does not discount it as a blank.
const COVER = `<img alt="" width="342" height="160" style="display:block;max-width:100%" src="data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="342" height="160"><rect width="342" height="160" fill="#36496a"/><!--${"x".repeat(4000)}--></svg>`,
).toString("base64")}">`;

const server = createServer((req, res) => {
  const { pathname, searchParams } = new URL(req.url, "http://x");
  let file = join(site, normalize(decodeURIComponent(pathname)));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!file.startsWith(site) || !existsSync(file)) return res.writeHead(404).end();
  const type = TYPES[extname(file)] || "application/octet-stream";
  const zip = /text|javascript|json|svg|xml/.test(type);
  res.writeHead(200, { "content-type": type, "cache-control": "no-store", ...(zip && { "content-encoding": "gzip" }) });
  const send = () => (zip ? createReadStream(file).pipe(createGzip()).pipe(res) : createReadStream(file).pipe(res));
  // --break late: the page paints on time, its headline and subline 1.5 s after.
  if (extname(file) === ".html" && (args.break === "late" || searchParams.has("cover"))) {
    let html = readFileSync(file, "utf8");
    if (searchParams.has("cover")) html = html.replace(/<main\b[^>]*>/, (main) => main + COVER);
    if (args.break === "late") html += "<style>h1,h1~p{animation:late 0s 1.5s both}@keyframes late{from{opacity:0}}</style>";
    return res.end(gzipSync(html));
  }
  // --break text: a style sheet that takes three seconds holds the text back.
  if (args.break === "text" && type === "text/css") setTimeout(send, 3000);
  else send();
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const BASE = `http://127.0.0.1:${server.address().port}`;
// Absolute links point back here, so nothing is fetched from the live site.
execFileSync("hugo", ["--quiet", "--minify", "--buildDrafts", "--source", ROOT, "--destination", site, "--baseURL", `${BASE}/`], {
  stdio: ["ignore", "inherit", "inherit"],
});

// Headless Chromium has to use the real graphics chip, or the full level would
// be refused as software rendering.
const browser = await chromium.launch({
  args: ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "darwin" ? ["--use-angle=metal"] : [])],
});

// ---------- in the page ----------

function watch() {
  window.__gate = { text: null, headline: null, pictureLargest: false, shifts: [], tasks: [] };
  const seen = (type, each) =>
    new PerformanceObserver((list) => list.getEntries().forEach(each)).observe({ type, buffered: true });
  // When the words were painted, the largest so far each time: the last one
  // counts, so a small early label cannot stand in for a late headline. The
  // browser's largest-paint list would not do: under a picture larger than any
  // text it never names the text. It times the elements marked for it, so mark
  // each one before its first paint.
  const mark = (el) => el.setAttribute("elementtiming", "words");
  new MutationObserver((records) => {
    for (const node of records.flatMap((r) => [...r.addedNodes])) {
      if (node.nodeType === 1) [node, ...node.querySelectorAll("*")].forEach(mark);
    }
  }).observe(document, { childList: true, subtree: true });
  let largest = 0;
  seen("element", (e) => {
    const area = e.intersectionRect.width * e.intersectionRect.height;
    if (e.name !== "text-paint" || area <= largest) return;
    largest = area;
    window.__gate.text = e.startTime;
  });
  // Only to show that the cover fixture really is the largest paint.
  seen("largest-contentful-paint", (e) => { window.__gate.pictureLargest = !!e.url; });
  // The first frame where the h1, and any paragraph beside it, can be seen.
  // Words that fade in are no paint candidate, so look as well.
  const shown = (el) => {
    const box = el.getBoundingClientRect();
    return el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && box.width > 0 && box.top < innerHeight && box.bottom > 0;
  };
  const look = (now) => {
    const h1 = document.querySelector("main h1");
    // Paragraphs below the first screen are not waited for.
    const beside = h1 ? [...h1.parentElement.querySelectorAll(":scope > h1 ~ p")].filter((p) => p.getBoundingClientRect().top < innerHeight) : [];
    if (h1 && document.readyState !== "loading" && [h1, ...beside].every(shown)) window.__gate.headline = now;
    else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
  // Emulating a phone makes Chromium flag early shifts as "after input" though
  // nothing was touched, so keep them all and decide once the first tap is known.
  seen("layout-shift", (e) => window.__gate.shifts.push([e.startTime, e.value, e.hadRecentInput]));
  seen("longtask", (e) => window.__gate.tasks.push([e.startTime, e.duration]));
}

const busy = "const until=performance.now()+%;while(performance.now()<until);";
const BREAKS = {
  shift: `addEventListener("load",()=>setTimeout(()=>{const d=document.createElement("div");d.style.height="300px";document.body.prepend(d)},300))`,
  tap: `addEventListener("click",()=>{${busy.replace("%", "250")}},true)`,
  longtask: `addEventListener("scroll",()=>{${busy.replace("%", "80")}},{passive:true})`,
};

const median = (all) => [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)];
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function open({ url, reducedMotion = "no-preference", init, throttle = true, viewport, route }) {
  const phone = devices["iPhone 13"];
  const context = await browser.newContext(
    viewport ? { viewport, reducedMotion, ...(viewport.width < 640 && { hasTouch: true, isMobile: true }) } : { ...phone, reducedMotion },
  );
  await context.addInitScript(watch);
  if (init) await context.addInitScript(init);
  if (route) await context.route(...route);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const cdp = await context.newCDPSession(page);
  if (throttle) {
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", SLOW_4G);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  await page.goto(BASE + url, { waitUntil: "load", timeout: 60000 });
  return { context, page, cdp, errors };
}

const state = (page) =>
  page.evaluate(() => {
    const art = document.querySelector("[data-scene]");
    return {
      level: art?.dataset.sceneLevel ?? null,
      state: art?.dataset.sceneState ?? null,
      canvas: !!art?.querySelector("canvas"),
      animations: document.getAnimations().filter((a) => a.playState === "running" && a.effect.getTiming().iterations === Infinity).length,
      button: art ? !art.nextElementSibling.hidden : false,
    };
  });

// Brings the scene wholly on screen; one that is already there is left alone.
const inView = (page) =>
  page.evaluate(() => {
    const art = document.querySelector("[data-scene]");
    const box = art?.getBoundingClientRect();
    if (box && (box.top < 0 || box.bottom > innerHeight)) art.scrollIntoView({ block: "center", behavior: "instant" });
  });

// Frames a second over two seconds, as the page sees them.
const frameRate = (page) =>
  page.evaluate(
    () =>
      new Promise((ok) => {
        let frames = -1;
        let from = 0;
        const count = (now) => {
          if (++frames === 0) from = now;
          if (now - from < 2000) requestAnimationFrame(count);
          else ok((frames * 1000) / (now - from));
        };
        requestAnimationFrame(count);
      }),
  );

// The scene has started, probed its first second and settled.
async function settle(page) {
  if (await page.locator("[data-scene]").count()) {
    await page.waitForSelector("[data-scene][data-scene-level]", { timeout: 20000 });
  }
  await sleep(2500);
}

// Two pictures of the scene's box a second apart, averaged in 8 px blocks: true
// when no block changed by more than 3 of 255. The graphics chip redraws a still
// picture 1 apart at most; a second of real motion changes blocks by far more.
async function holdsStill(page) {
  const box = await page.locator("[data-scene]").boundingBox();
  const height = Math.min(box.height, page.viewportSize().height - box.y);
  const shoot = () => page.screenshot({ clip: { ...box, height } });
  const first = await shoot();
  await sleep(1000);
  const pair = [first, await shoot()].map((png) => png.toString("base64"));
  return page.evaluate(async (pair) => {
    const [a, b] = await Promise.all(pair.map(async (data) => {
      const img = new Image();
      img.src = "data:image/png;base64," + data;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = Math.floor(img.width / 8);
      c.height = Math.floor(img.height / 8);
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0, c.width * 8, c.height * 8, 0, 0, c.width, c.height);
      return g.getImageData(0, 0, c.width, c.height).data;
    }));
    return a.every((value, i) => Math.abs(value - b[i]) <= 3);
  }, pair);
}

async function measure(url) {
  const { context, page, cdp, errors } = await open({ url, init: BREAKS[args.break] });
  await settle(page);
  const before = await state(page);
  // Read before any tap, so words that arrive later cannot count.
  const seen = await page.evaluate(() => ({ text: window.__gate.text, headline: window.__gate.headline }));

  // Script sent before the first tap: files as gzipped by the server, plus inline.
  const inline = await page.evaluate(() => [...document.querySelectorAll("script:not([src])")].map((s) => s.textContent).join("\n"));
  const files = await page.evaluate(() =>
    performance.getEntriesByType("resource").filter((r) => /\.js(\?|$)/.test(r.name)).map((r) => ({ bytes: r.encodedBodySize, at: r.startTime, name: r.name })),
  );
  const script = (files.reduce((sum, f) => sum + f.bytes, 0) + gzipSync(inline).length) / 1024;
  const scene = files.find((f) => /scenes\/|backdrop/.test(f.name));

  // A scene below the first screen (a guide's, on a phone) has to be on screen
  // to move, and to be compared.
  if (before.level) {
    await inView(page);
    await sleep(500);
    Object.assign(before, await state(page));
  }

  // Tap, then wait for the frame that shows the answer.
  const target = before.button ? ".motion-btn" : ".menu-btn";
  await page.evaluate(() => {
    addEventListener("pointerdown", (e) => { window.__gate.down = e.timeStamp; }, { capture: true, once: true });
    addEventListener("click", () => requestAnimationFrame(() => setTimeout(() => { window.__gate.tap = performance.now() - window.__gate.down; })), { capture: true, once: true });
  });
  const playing = before.button && !(await holdsStill(page));
  await page.tap(target);
  await page.waitForFunction(() => window.__gate.tap !== undefined);
  const paused = await state(page);
  // The pixels, not the labels: a canvas that keeps drawing shows in no style.
  await sleep(500);
  const frozen = before.button && (await holdsStill(page));
  await page.tap(target); // leave the scene as it was

  // A finger scroll down the page and back.
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  const from = await page.evaluate(() => performance.now());
  const { width, height } = page.viewportSize();
  for (const direction of [-1, 1]) {
    await cdp.send("Input.synthesizeScrollGesture", {
      x: width / 2, y: height / 2, yDistance: direction * height * 2, speed: 1200, gestureSourceType: "touch",
    });
    await sleep(300);
  }
  const gate = await page.evaluate(() => window.__gate);
  await context.close();

  return {
    text: seen.text ?? Infinity,
    headline: seen.headline ?? Infinity,
    playing,
    frozen,
    shift: gate.shifts.reduce((sum, [at, value, input]) => (input && at >= gate.down ? sum : sum + value), 0),
    tap: gate.tap,
    longtask: Math.max(0, ...gate.tasks.filter(([at]) => at >= from).map(([, d]) => d)),
    script,
    before,
    paused,
    errors,
    sceneAfterText: !scene || scene.at >= seen.text,
  };
}

let failed = false;
const fail = (message) => {
  failed = true;
  console.log(`  FAIL ${message}`);
};
const check = (ok, message) => (ok ? console.log(`  ok   ${message}`) : fail(message));

async function gate(name, url, expected) {
  console.log(`\n${name}  (${url}, median of ${RUNS})`);
  const runs = [];
  for (let i = 0; i < RUNS; i++) runs.push(await measure(url));
  for (const [key, { label, max, unit }] of Object.entries(BUDGET)) {
    const all = runs.map((r) => r[key]);
    const mid = median(all);
    const show = (v) => (key === "shift" ? v.toFixed(3) : Number.isFinite(v) ? Math.round(v) : "never");
    // A run that never saw the words fails, whatever the median of the rest says.
    check(mid <= max && all.every(Number.isFinite), `${label}: ${show(mid)} ${unit} (limit ${max}; runs ${all.map(show).join(", ")})`);
  }
  const levels = runs.map((r) => r.before.level);
  if (expected) check(levels.every((l) => l === expected), `level ${expected} in every run (got ${levels.join(", ")})`);
  if (expected === "full") check(runs.every((r) => r.before.canvas), "the full level draws on a canvas");
  if (expected === "lite") check(runs.every((r) => !r.before.canvas && r.before.animations > 0), "lite moves by CSS, with no canvas");
  if (expected === "still") check(runs.every((r) => !r.before.canvas && r.before.animations === 0 && !r.before.button), "still: nothing moves and there is no pause button");
  if (expected === "full" || expected === "lite") {
    check(runs.every((r) => r.before.state === "playing" && r.playing), "the picture moves until it is paused");
    check(runs.every((r) => r.paused.state === "paused" && r.paused.animations === 0 && r.frozen), "the pause button stops the motion: two frames a second apart match");
    check(runs.every((r) => r.sceneAfterText), "no scene code was asked for before the text was visible");
  }
  const errors = [...new Set(runs.flatMap((r) => r.errors))];
  check(errors.length === 0, errors.length ? `page errors: ${errors.join(" | ")}` : "no page errors");
}

// Settings that must end in a quieter scene. One run each: they are not timings.
async function quiet(name, options, allowed) {
  const { context, page } = await open({ url: `${DEMO}?scene=full`, throttle: false, ...options });
  await settle(page);
  const s = await state(page);
  const ok = allowed.includes(s.level) && !s.canvas && (s.level === "lite" || (s.animations === 0 && !s.button));
  check(ok, `${name}: level ${s.level}, canvas ${s.canvas}, moving ${s.animations}, pause button ${s.button}`);
  await context.close();
}

// Nothing moves while the full level's code is on its way, so no button yet.
async function loading() {
  const { context, page } = await open({
    url: `${DEMO}?scene=full`,
    throttle: false,
    route: ["**/js/scenes/**", () => {}], // never answered
  });
  await settle(page);
  const s = await state(page);
  check(s.level === "full" && !s.canvas && !s.button, `full level still loading: canvas ${s.canvas}, pause button ${s.button}`);
  await context.close();
}

// A picture larger than any text must not hide when the text was painted.
async function underCover() {
  const { context, page } = await open({ url: `${DEMO}?cover` });
  await settle(page);
  const { text, pictureLargest } = await page.evaluate(() => window.__gate);
  const at = text === null ? "never" : `${Math.round(text)} ms`;
  check(pictureLargest && text !== null && text <= BUDGET.text.max, `text under a larger picture: painted ${at}, picture is the largest paint ${pictureLargest}`);
  await context.close();
}

async function offScreen() {
  const { context, page } = await open({ url: DEMO, throttle: false });
  await settle(page);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await sleep(500);
  const s = await state(page);
  check(s.state === "paused" && s.animations === 0, `scrolled out of view: ${s.state}, moving ${s.animations}`);
  await context.close();
}

// Screenshots, and the brief's motion measure: two frames three seconds apart,
// averaged in 8 px blocks, mean change over the blocks that changed.
async function shots(dir) {
  mkdirSync(dir, { recursive: true });
  console.log(`\nScreenshots and motion, in ${dir}`);
  const slug = args.path.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home";
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    for (const level of ["full", "lite", "still"]) {
      const { context, page } = await open({ url: `${args.path}?scene=${level}`, throttle: false, viewport: { width, height } });
      await settle(page);
      await inView(page);
      await sleep(700);
      const first = await page.screenshot({ path: join(dir, `${slug}-${level}-${width}.png`) });
      await sleep(3000);
      const second = await page.screenshot({ path: join(dir, `${slug}-${level}-${width}-3s.png`) });
      if (!(await page.locator("[data-scene]").count())) {
        console.log(`  --   ${width}px: no scene on this page, screenshots only`);
        await context.close();
        break;
      }
      const box = await page.locator("[data-scene]").first().boundingBox();
      const move = await page.evaluate(async ([a, b, box]) => {
        const read = async (data) => {
          const img = new Image();
          img.src = "data:image/png;base64," + data;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = Math.floor(box.width / 8);
          c.height = Math.floor(Math.min(box.height, innerHeight - box.y) / 8);
          const g = c.getContext("2d");
          const ratio = img.width / innerWidth;
          g.drawImage(img, box.x * ratio, box.y * ratio, c.width * 8 * ratio, c.height * 8 * ratio, 0, 0, c.width, c.height);
          return g.getImageData(0, 0, c.width, c.height).data;
        };
        const [x, y] = [await read(a), await read(b)];
        const changes = [];
        for (let i = 0; i < x.length; i += 4) {
          changes.push((Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2])) / 3);
        }
        const moving = changes.filter((d) => d > 0.5);
        const mean = (all) => all.reduce((s, d) => s + d, 0) / (all.length || 1);
        return { area: moving.length / changes.length, mean: mean(moving) };
      }, [first.toString("base64"), second.toString("base64"), box]);
      const got = (await state(page)).level;
      const text = `${width}px ${level} (got ${got}): mean change ${move.mean.toFixed(1)} of 255 over ${Math.round(move.area * 100)}% of the scene`;
      check(level === "still" ? move.area === 0 : move.mean >= 4, text);
      // A slow full scene drops to lite, which must not skip the frame rate check.
      if (level === "full" && width === 1440 && (await page.locator("[data-scene]").first().getAttribute("data-scene-src"))) {
        check(got === "full", `${width}px: the full level holds (got ${got})`);
      }
      if (got === "full") {
        const fps = await frameRate(page);
        check(fps >= 50, `${width}px full: ${fps.toFixed(0)} frames a second (limit 50)`);
      }
      await context.close();
    }
  }
}

// An animate-once figure really animates: with its rows scrolled into view, the
// browser is running the animation on every one. The guide demo must have one.
async function arrives(url) {
  const { context, page } = await open({ url, throttle: false });
  const figure = page.locator("[data-once]").first();
  if (await figure.count()) {
    await figure.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    const ran = await page
      .waitForFunction(() => {
        const rows = [...document.querySelector("[data-once]").querySelectorAll(".fig-once-body > p, .fig-once-body li")];
        return rows.length && rows.every((row) => row.getAnimations().some((a) => a.animationName === "fig-arrive"));
      }, null, { timeout: 5000 })
      .then(() => true, () => false);
    check(ran, "the animate-once figure animates every row once it is seen");
  } else if (url === "/guide-demo/") {
    fail("no animate-once figure on the guide demo");
  }
  await context.close();
}

// Everything written in a figure's result bar is readable on it: links,
// bold and code too (4.5:1 or better). The guide demo must show each of those.
async function barContrast(url) {
  const { context, page } = await open({ url, throttle: false });
  const found = await page.evaluate(() => {
    const light = (color) => {
      const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return [...document.querySelectorAll(".fig blockquote, .fig blockquote *")].map((el) => {
      const behind = getComputedStyle(el.closest("blockquote")).backgroundColor;
      const [hi, lo] = [light(getComputedStyle(el).color), light(behind)].sort((a, b) => b - a);
      return { tag: el.tagName, ratio: (hi + 0.05) / (lo + 0.05) };
    });
  });
  if (found.length) {
    const worst = found.reduce((a, b) => (a.ratio < b.ratio ? a : b));
    check(worst.ratio >= 4.5, `result bar text contrast: worst ${worst.ratio.toFixed(2)}:1 (${worst.tag}) of ${found.length} elements`);
  }
  if (url === "/guide-demo/") {
    check(["A", "STRONG", "EM", "CODE"].every((tag) => found.some((f) => f.tag === tag)), "the demo's result bar has a link, bold, italic and code to measure");
  }
  await context.close();
}

try {
  console.log(`load average ${loadavg().map((n) => n.toFixed(1)).join(" ")}${args.break ? `, breaking "${args.break}" on purpose` : ""}`);
  if (args.path === DEMO) {
    await gate("full", `${DEMO}?scene=full`, "full");
    await gate("lite (what a phone gets)", DEMO, "lite");
    await gate("still", `${DEMO}?scene=still`, "still");
    // The full level is not reachable on a phone until the backdrop passes its real-phone check.
    await gate("home page (what a phone gets)", "/", "lite");
    await gate("home page, still", "/?scene=still", "still");
    console.log("\nQuieter settings, each asking for the full scene");
    await quiet("reduced motion", { reducedMotion: "reduce" }, ["still"]);
    await quiet("data-saver", { init: `Object.defineProperty(navigator,"connection",{value:{saveData:true}})` }, ["still"]);
    await quiet("no WebGL", { init: `HTMLCanvasElement.prototype.getContext=()=>null` }, ["lite"]);
    await loading();
    await offScreen();
    await underCover();
  } else {
    await gate("as a phone picks it", args.path);
    await arrives(args.path);
    await barContrast(args.path);
  }
  if (args.shots) await shots(args.shots);
} finally {
  await browser.close();
  server.close();
  rmSync(site, { recursive: true, force: true });
}
console.log(failed ? "\nperf-check: FAIL" : "\nperf-check: pass");
process.exitCode = failed ? 1 : 0;
