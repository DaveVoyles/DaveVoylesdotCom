// The level-picking rules (plan 0009 D6). No browser, no dependencies:
//   node --test scripts/tests/scene-level.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { pickLevel, stepDown, levelForFps } from "../../assets/js/scene-level.mjs";

// A desktop that hides no hint and has nothing against it.
const desktop = {
  reducedMotion: false,
  saveData: false,
  cores: 8,
  memory: 8,
  phone: false,
  phonePassed: false,
};

const pick = (change) => pickLevel({ ...desktop, ...change });

test("a capable desktop gets the full scene", () => {
  assert.equal(pick({}), "full");
});

test("reduced motion and data-saver get the still picture", () => {
  assert.equal(pick({ reducedMotion: true }), "still");
  assert.equal(pick({ saveData: true }), "still");
});

test("few cores or little memory get lite", () => {
  assert.equal(pick({ cores: 2 }), "lite");
  assert.equal(pick({ memory: 2 }), "lite");
});

test("hints a browser does not expose do not count against it", () => {
  assert.equal(pick({ cores: undefined, memory: undefined, saveData: undefined }), "full");
});

test("a phone gets lite until the scene has passed on a real phone", () => {
  assert.equal(pick({ phone: true }), "lite");
  assert.equal(pick({ phone: true, phonePassed: true }), "full");
});

test("a forced level only ever lowers the pick", () => {
  assert.equal(pick({ forced: "lite" }), "lite");
  assert.equal(pick({ forced: "still" }), "still");
  assert.equal(pick({ phone: true, forced: "full" }), "lite");
  assert.equal(pick({ reducedMotion: true, forced: "full" }), "still");
  assert.equal(pick({ forced: "nonsense" }), "full");
  assert.equal(pick({ forced: null }), "full");
});

test("stepDown never goes back up", () => {
  assert.equal(stepDown("full", "lite"), "lite");
  assert.equal(stepDown("lite", "full"), "lite");
  assert.equal(stepDown("still", "full"), "still");
  assert.equal(stepDown("lite", "still"), "still");
});

test("a slow first second steps down", () => {
  assert.equal(levelForFps("full", 60), "full");
  assert.equal(levelForFps("full", 50), "full");
  assert.equal(levelForFps("full", 49), "lite");
  assert.equal(levelForFps("full", 10), "still");
  assert.equal(levelForFps("lite", 30), "lite");
  assert.equal(levelForFps("lite", 19), "still");
  assert.equal(levelForFps("lite", 60), "lite");
  assert.equal(levelForFps("still", 60), "still");
});
