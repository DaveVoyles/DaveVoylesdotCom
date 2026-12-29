# Scenes and the phone speed gate

A scene is a moving picture that never gets in the way of reading (plan [0009](design/0009-agent-field-guide.md) D6, [ADR 0014](decisions/0014-showpiece-motion-with-a-step-down.md)).

## The three levels

| Level | What draws it | Who gets it |
|---|---|---|
| full | `assets/js/scenes/<name>.js` on a canvas | a capable desktop; a phone only after the scene's real-phone check |
| lite | the picture at rest, moved by CSS | phones, fewer than 4 cores, under 4 GB of memory, a failed WebGL start |
| still | the picture at rest | reduced motion, data-saver, no script |

The rules are in `assets/js/scene-level.mjs` and tested by `scripts/tests/scene-level.test.mjs`. In the scene's first second the frame rate is counted: under 50 a second drops full to lite, under 20 drops to still. A level only ever goes down.

`?scene=full|lite|still` on any page lowers the level. It never raises it, except that the demo page lets `?scene=full` through on a phone so the full level can be measured there.

## Add a scene

1. `layouts/partials/scenes/<name>.html`: the picture at rest, as inline SVG and spans. It must look finished with nothing moving, and stay under 150 kB.
2. CSS in `assets/css/extended/`: size the box (`.scene-art--<name>`) and, for lite, animate `transform` or `opacity` under `[data-scene-level="lite"]`. Set `animation-play-state` to `running` only under `[data-scene-state="playing"]`, in a selector more specific than the `animation` shorthand. Colours come from `--ds-*` tokens.
3. Optional full level, `assets/js/scenes/<name>.js`: `export default function mount(art, { lost })`. Add your canvas to `art`, draw one frame, and return `{ play, pause, destroy }`. Throw if it cannot draw; call `lost()` if the context dies. At most 300 kB compressed with any library.
4. In the layout, inside an element with `position: relative`:

   ```
   {{- partial "scene.html" (dict "name" "<name>") }}
   ```

   Add `"phonePassed" true` only after the full level held 60 frames a second on a real phone, including the LinkedIn and X in-app browsers.
5. Put text where the picture cannot sit behind it, or measure the worst pixel behind it (4.5:1 or better).

The loader does the rest: it waits for the text to paint, pauses the scene off screen and in a hidden tab, adds the "Pause motion" / "Play motion" button to anything that moves, and hides the picture from screen readers.

## Stop scenes

Each stop gets one signature scene, chosen by the template from the page's stop, so no post changes (plan 0009 D18 to D21). It tops the stop's guide (with `params.guideMap` on or off) and sits with the guide on the stop's page. On a guide it takes a drawn cover's place, and that cover's caption, if it has one, is printed under the scene; any other cover stays. The front matter keeps the cover, so thumbnails and the social card do not change. Stops 1 (`meet`, a signpost), 2 (`brief`, a folded map), 3 (`remember`, an open notebook), 4 (`equip`, an open toolbox), 5 (`delegate`, a coordinator handing jobs to three helpers), 6 (`check`, work passing a gate), 7 (`control`, a person stamping an agent's request) and 8 (`run`, a night crossing to a lighthouse) have one: every stop.

To add one, name it after the stop id and write:

1. `layouts/partials/scenes/<id>.html`: layers, each a `span` holding an `svg`, painted with the `sc-*` classes. All layers share one 16:9 `viewBox`, with the drawing in its vertical middle and the bottom right clear for the pause button. A stop's page keeps the box 16:9 (`71-stop-pages.css`), so a percentage still means a share of the `viewBox`. Its presence is what turns the scene on.
2. The lite motion in `assets/css/extended/51-stop-scenes.css`.
3. `assets/js/scenes/<id>.js`: `export default (art, hooks) => mount(art, hooks, draw, start)` with `mount` from `../scene-3d.js`, which draws the same composition in 3D on a 2D canvas. `scripts/tests/stop-scenes.test.mjs` runs it for many frames and fails if one is cut on any side or the drawing sits off the middle of the height; add the stop to its list.

`layouts/partials/stop-scene.html` gives it the stage: the stop's tint, with the pause button over the bottom right of the picture; below 640px it is a 44px icon.

## Story scene styles

A story scene (`{{< agent-scene >}}` in a post) puts its wave's styles in `assets/css/scenes/<wave>.css`; the shortcode links that file above the wave's first figure. Do not add them to `assets/css/extended/`: that is one stylesheet every page downloads, and it slows the first text paint. Shared base rules stay in `65-agent-scenes.css`.

## The demo

`/scene-demo/` is a draft, so the live build never has it.

```bash
hugo server -D      # then http://localhost:1313/scene-demo/
```

## The speed gate

```bash
make perf                                   # the demo scene at all three levels, the home page, then /guide-demo/
NODE_PATH=$(npm root -g) node scripts/perf-check.mjs --path /about/     # another page
NODE_PATH=$(npm root -g) node scripts/perf-check.mjs --shots /tmp/shots # plus screenshots, the motion measure and the full level's frame rate
HUGO_PARAMS_GUIDEMAP=true NODE_PATH=$(npm root -g) node scripts/perf-check.mjs --path /stops/brief/ # a stop page
NODE_PATH=$(npm root -g) node scripts/perf-check.mjs --break longtask   # prove it can fail (text, late, shift, tap, longtask)
```

It needs a global Playwright with its Chromium. The hosted build does not run it: run it on your own machine, while the load is low, and paste the output into the pull request.

The phone profile is iPhone 13 emulation, 4x CPU slow-down and Lighthouse's mobile slow 4G. Each number is the median of five runs, and a run where the text never shows fails. A page needs an `h1` inside `main`. The gate also compares two frames a second apart, while playing and while paused:

| Number | Limit |
|---|---|
| Headline and the paragraphs beside it visible | 2.5 s |
| Last large text painted | 2.5 s |
| Layout shift | 0.1 |
| Tap response | 200 ms |
| Longest main-thread task during a finger scroll | 50 ms |
| Script before the first tap | 60 kB compressed |

The text paint is timed with the browser's element timing, so a cover or other picture larger than the text does not hide it. `--path "/scene-demo/?cover"` puts such a picture above the headline of any page, and the default run checks that case once.

The CPU slow-down does not slow the graphics chip, so the profile does not prove the full level is smooth on a phone. That is the hand check in step 4.

The motion measure takes two frames three seconds apart, averages them in 8-pixel blocks and wants a mean change of at least 4 of 255 over the blocks that changed.
