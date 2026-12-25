// Reading progress (plan 0009 D17): the marks kept in the reader's browser,
// including a browser that refuses to store them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { runInNewContext } from "node:vm";

const createProgress = createRequire(import.meta.url)("../../assets/js/guide-progress.js");

function memory(start = {}) {
  const data = { ...start };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  };
}
const refuse = () => { throw new Error("SecurityError"); };

test("a first visit has no marks", () => {
  const progress = createProgress(() => memory());
  assert.equal(progress.usable(), true);
  assert.deepEqual(progress.read(), []);
});

test("a finished stop stays marked for the next page, once, in order", () => {
  const store = memory();
  createProgress(() => store).add(3);
  createProgress(() => store).add(2);
  createProgress(() => store).add(3);
  assert.deepEqual(createProgress(() => store).read(), [2, 3]);
});

test("clear empties the marks and restore brings them back", () => {
  const progress = createProgress(((store) => () => store)(memory()));
  progress.add(1);
  progress.add(5);
  const before = progress.clear();
  assert.deepEqual(before, [1, 5]);
  assert.deepEqual(progress.read(), []);
  progress.add(2);
  progress.restore(before);
  assert.deepEqual(progress.read(), [1, 2, 5]);
});

test("only the marks are stored, under one key, as stop numbers", () => {
  const store = memory();
  createProgress(() => store).add(2);
  assert.deepEqual(store.data, { "guide-read": "[2]" });
});

test("cleared or damaged storage reads as no marks", () => {
  for (const value of ["not json", "{}", "null", '"2"', '[0,9,"3",2.5]']) {
    assert.deepEqual(createProgress(() => memory({ "guide-read": value })).read(), [], value);
  }
});

test("storage that refuses reads and writes shows no marks and throws nothing", () => {
  const blocked = {
    "no storage at all": refuse,
    "every call refused": () => ({ getItem: refuse, setItem: refuse, removeItem: refuse }),
    "reads refused": () => ({ ...memory(), getItem: refuse }),
    "writes refused": () => ({ ...memory({ "guide-read": "[2]" }), setItem: refuse }),
    "null storage": () => null,
  };
  for (const [name, getStorage] of Object.entries(blocked)) {
    const progress = createProgress(getStorage);
    assert.doesNotThrow(() => {
      progress.add(2);
      progress.restore(progress.clear());
    }, name);
    assert.deepEqual(progress.read(), [], name);
    assert.equal(progress.usable(), false, name);
  }
});

// The map page's panel, run against stand-in elements.
function mapPage(store) {
  const element = () => {
    const on = {};
    return { hidden: true, textContent: "", focus() {}, addEventListener: (name, fn) => { on[name] = fn; }, click: () => on.click() };
  };
  const clear = element();
  const undo = element();
  const count = element();
  const panel = { classList: { toggle() {} }, querySelector: (s) => (s === "[data-clear]" ? clear : undo) };
  const on = {};
  runInNewContext(readFileSync(new URL("../../assets/js/guide-progress.js", import.meta.url), "utf8"), {
    window: { localStorage: store },
    document: {
      querySelector: (s) => (s === "[data-progress]" ? panel : null),
      querySelectorAll: (s) => (s === "[data-count]" ? [count] : []),
    },
    addEventListener: (name, fn) => { on[name] = fn; },
  });
  return { clear, undo, comeBack: () => on.pageshow() };
}

test("reading a guide after a clear shows Clear again, and undo brings back both clears", () => {
  const store = memory({ "guide-read": "[2]" });
  const page = mapPage(store);
  page.clear.click();
  assert.equal(page.clear.hidden, true);
  assert.equal(page.undo.hidden, false);
  createProgress(() => store).add(3); // read another guide, then Back
  page.comeBack();
  assert.equal(page.clear.hidden, false);
  assert.equal(page.undo.hidden, false);
  page.clear.click();
  assert.deepEqual(createProgress(() => store).read(), []);
  page.undo.click();
  assert.deepEqual(createProgress(() => store).read(), [2, 3]);
});

test("refused storage drops the map's panel before the first paint", () => {
  const template = readFileSync(new URL("../../layouts/partials/guide-map.html", import.meta.url), "utf8");
  const inline = template.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(inline, "an inline script follows the panel");
  const run = (localStorage) => {
    const classes = [];
    runInNewContext(inline, {
      localStorage,
      document: { currentScript: { previousElementSibling: { classList: { add: (c) => classes.push(c) } } } },
    });
    return classes;
  };
  assert.deepEqual(run(memory()), []);
  assert.deepEqual(run(null), ["is-off"]);
  assert.deepEqual(run({ ...memory(), getItem: refuse }), ["is-off"]);
  assert.deepEqual(run({ ...memory(), setItem: refuse }), ["is-off"]);
});
