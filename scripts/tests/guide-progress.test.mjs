// Reading progress (plan 0009 D17): the marks kept in the reader's browser,
// including a browser that refuses to store them.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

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
