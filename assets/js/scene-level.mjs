// Which level a scene runs at (plan 0009 D6, ADR 0014). Pure rules, no browser,
// tested by scripts/tests/scene-level.test.mjs.
//
//   full   canvas (shader, 3D)
//   lite   the same composition moved by CSS
//   still  the same composition at rest

const RANK = { still: 0, lite: 1, full: 2 };

// Levels only ever go down. An unknown name changes nothing.
export function stepDown(current, next) {
  return next in RANK && RANK[next] < RANK[current] ? next : current;
}

// signals: what the browser says. A hint it does not expose is undefined and
// does not count against it (iPhone browsers expose neither memory nor data-saver).
export function pickLevel({ reducedMotion, saveData, cores, memory, phone, phonePassed, forced }) {
  if (reducedMotion || saveData) return "still";
  let level = "full";
  if (cores < 4 || memory < 4) level = "lite";
  if (phone && !phonePassed) level = "lite";
  return stepDown(level, forced);
}

// The frame rate measured in the scene's first second. The canvas needs a
// steady screen rate; below 20 frames a second even CSS motion stutters.
export function levelForFps(level, fps) {
  if (fps < 20) return stepDown(level, "still");
  if (fps < 50) return stepDown(level, "lite");
  return level;
}
