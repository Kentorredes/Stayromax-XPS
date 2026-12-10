# Homepage 3D Panel Morph Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the homepage's cross-fading board/house/globe with one set of 12 XPS panels that continuously morph between the three arrangements, and relayout the Manufacturing chapter so the globe is visible with its text.

**Architecture:** A new scene-root `morph` group holds 12 reusable box panels plus the existing globe core and its overlays. Three precomputed formations (board, house, globe) give every panel a target transform; each frame the panel targets are the weighted blend of the formations, driven by the existing per-chapter `house`/`globe` weights. The old board, exploded assembly and separate house path stay for non-home routes but are not used on the homepage.

**Tech Stack:** Vanilla JS, Three.js 0.143 (CDN ESM), JSDOM/`node:test` static contract tests, ESLint/Stylelint/HTMLHint.

**Spec:** `docs/superpowers/specs/2026-12-10-homepage-3d-morph-design.md`

## Global Constraints

- Desktop 1280×800 and phone 390×844; `mobile()` in `scene.js` is `innerWidth <= 850`.
- The morph object is homepage-only (`document.body.dataset.page === 'home'`); other routes keep the current board/assembly.
- No cross-fade between formations: panel opacity stays 1; only transforms change.
- Pose opacity does not apply to the morph object.
- Reduced motion (`motionQuery.matches`) snaps to the target formation.
- Panel count is exactly 12 and they share one `BoxGeometry`.
- English and Arabic both work; the globe mirrors with `document.documentElement.dir === 'rtl'`.
- Copy files: `public/index.html` is English-only static; `public/site.js` carries English + Arabic.

## Review Focus

- Phone 390: the 3D must sit in the `.mobile-board-slot` stage, never behind the text.
- Manufacturing: no factory photo; the globe is visible while the Manufacturing paragraph is on screen.
- Arabic: panels, house and globe mirror; the hub label reads `الدمام · المصنع`.
- Reduced motion: no spinning, arcs static, morph jumps.
- Non-home routes (`product.html`): the board and assembly still render exactly as before.
- Language switch / route re-render: no duplicate `#tHub`, no stale DOM references.

---

### Task 1: Morph group, panel set and board formation

**Files:**
- Modify: `public/scene.js`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Produces: `const PANEL_COUNT = 12`, `let panels = []`, `let morph`, `const FORMATIONS = { board: [], house: [], globe: [] }`, `function createPanels()`, `function boardFormation()`, `function applyFormations(boardW, houseW, globeW)`.
- Consumes: `materials`, `config`, `mobile()`, `product` poses.

- [ ] **Step 1: Write the failing test**

Append to `tests/home-3d-correlation.test.mjs`:

```js
test('the story morphs one set of twelve panels', () => {
  assert.match(scene, /const PANEL_COUNT = 12/);
  assert.match(scene, /function createPanels\(/);
  assert.match(scene, /function applyFormations\(/);
  assert.match(scene, /FORMATIONS\.board\[/);
  assert.match(scene, /morph\.add/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: FAIL on `const PANEL_COUNT = 12`.

- [ ] **Step 3: Implement the panel set and board formation**

In `public/scene.js`:

- Declare `const PANEL_COUNT = 12;`, `let morph;`, `let panels = [];`, `const FORMATIONS = { board: [], house: [], globe: [] };`.
- `createPanels()` creates the `morph` group (`scene.add(morph)`), one shared `BoxGeometry(1, 1, 1)`, and 12 meshes using the foam material for `config.finish`. Each panel is `mesh.userData.formation = { board: null, house: null, globe: null }`-free; formations live in `FORMATIONS` by index.
- `boardFormation()` fills `FORMATIONS.board` with 12 entries `{ p: [x, y, z], q: [x, y, z, w], s: [x, y, z] }`:
  - Back skin, panels 0-5: `z = -T/2 + (i + .5) * T/12`, `x = +lap/2`, where `T = config.thickness / 1000` and `lap = .012`; scale `[1.25 - lap, .6 - lap, T/12]`.
  - Front skin, panels 6-11: `z = (i - 6 + .5) * T/12`, `x = -lap/2`; same scale.
  - Identity quaternions.
- `applyFormations(boardW, houseW, globeW)` normalizes the weights, and for each panel blends position/scale linearly and rotation by slerp (board→house by `houseW/(boardW+houseW)`, then →globe by `globeW/(boardW+globeW)` when each denominator is non-zero).
- Call `createPanels()` and `boardFormation()` from `ensureStoryGroups()` on home.
- The morph reuses the existing damped `current` weights, so `prefers-reduced-motion` already snaps (damping is 1 there). Do not add a separate animation clock.
- In `frame()`, when the route is home, hide `board` and `assembly` (set their visible false) and drive `morph.position/quaternion/scale` exactly as `product` is driven today, then call `applyFormations(1 - current.house - current.globe, current.house, current.globe)`.
- Rebuild `boardFormation()` when `config.thickness` changes (inside `setConfig`).

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: PASS.

- [ ] **Step 5: Verify in the browser**

At 1280×800 and 390×844 the Hero shows a board with the STAYROMAX stamp and no second board behind it. Changing surface finish in the configurator changes the panel material.

- [ ] **Step 6: Commit**

```bash
git add public/scene.js tests/home-3d-correlation.test.mjs
git commit -m "feat(3d): morph panels for the homepage board"
```

---

### Task 2: House formation

**Files:**
- Modify: `public/scene.js`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Consumes: `FORMATIONS`, `applyFormations`, `PANEL_COUNT` from Task 1.
- Produces: `function houseFormation()`.

- [ ] **Step 1: Write the failing test**

```js
test('the house is a house formation, not a second object', () => {
  assert.match(scene, /function houseFormation\(/);
  assert.match(scene, /FORMATIONS\.house\[/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: FAIL on `houseFormation`.

- [ ] **Step 3: Implement `houseFormation()`**

- Panels 0-5 reuse the six transforms from the existing `createHouse()` (floor, back, left, right, roof front, roof back), expressed for a unit box: `s = [W * sx, TH * sy, D * sz]` with `W = 3.2, TH = .4, D = 2.0`.
- Panels 6-7 are the gable panels: thin boxes at the roof ends (`x = ±1.41`, `y = .75`, `z = 0`), scaled `[.18, .75, 2.0]`.
- Panels 8-11 collapse to the house centre with scale `.001`.
- Rebuild on `stayromax:route` only if the chapter markup changed (same condition as `boardFormation()`).
- Remove the separate `house` group from the home path (keep `createHouse()` for now if any non-home code uses it - it does not, so delete it in Task 4).

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: PASS.

- [ ] **Step 5: Verify in the browser**

Scroll to Applications at both sizes. The panels visibly rearrange from the board into a house; no separate house appears or fades. The roof/wall/floor tabs still change the copy list.

- [ ] **Step 6: Commit**

```bash
git add public/scene.js tests/home-3d-correlation.test.mjs
git commit -m "feat(3d): morph the panels into the house"
```

---

### Task 3: Globe formation and core reparent

**Files:**
- Modify: `public/scene.js`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Consumes: `FORMATIONS`, `applyFormations`, `globe`, `updateGlobe` from the previous branch.
- Produces: `function globeFormation()` and a globe core parented under `morph`.

- [ ] **Step 1: Write the failing test**

```js
test('the globe formation wraps the panels around the core', () => {
  assert.match(scene, /function globeFormation\(/);
  assert.match(scene, /FORMATIONS\.globe\[/);
  assert.match(scene, /morph\.add\(globe\)/);
  assert.match(scene, /if \(tHub\) tHub\.textContent/, 'hub label re-binds on route change');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: FAIL on `globeFormation`.

- [ ] **Step 3: Implement `globeFormation()` and reparent the core**

- `globeFormation()` places the 12 panels tangent to a unit sphere at the 12 icosahedron vertex directions: `p = dir * 1.02`, `q = quaternion from (0,0,1) to dir`, `s = [.62, .62, .04]`.
- In `createGlobe()`, replace `scene.add(globe)` with `morph.add(globe)` (create the morph group first in `ensureStoryGroups()`).
- In `updateGlobe(w, t)`, remove the placement lines (`globe.position.set(...)`, `globe.scale.setScalar(...)`, `globe.rotation.set(...)`); keep the spin, pulse, arcs and hub-label projection. Set `globe.scale.setScalar(Math.max(.001, w))` and `globe.rotation.set(.42, 0, 0)`.
- The globe's map overlays become visible only when `w > .75` (`dots.material.opacity`, arcs, hub).
- Rebuild `globeFormation()` on resize if `mobile()` changed (same pattern as the keyframe rebuild).

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: PASS.

- [ ] **Step 5: Verify in the browser**

Scroll to Manufacturing at both sizes: the panels wrap around the sphere while the core inflates; the Dammam marker and arcs appear at the end. In Arabic the globe mirrors and the hub label is Arabic on desktop.

- [ ] **Step 6: Commit**

```bash
git add public/scene.js tests/home-3d-correlation.test.mjs
git commit -m "feat(3d): morph the panels into the globe"
```

---

### Task 4: Retire the home board/house paths and update the old tests

**Files:**
- Modify: `public/scene.js`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Consumes: Tasks 1-3.
- Produces: one home 3D path (morph); non-home path unchanged.

- [ ] **Step 1: Write the failing test**

```js
test('the home story has one 3D path', () => {
  assert.doesNotMatch(scene, /function createHouse\(/);
  assert.match(scene, /function applyFormations\(/);
  assert.match(scene, /document\.body\.dataset\.page === 'home'/);
  assert.match(scene, /function createBoard\(/, 'other pages keep the board');
  assert.match(scene, /applyFormations\([^)]*current\.house[^)]*current\.globe/, 'morph follows the damped weights, so reduced motion snaps');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: FAIL because `createHouse()` still exists.

- [ ] **Step 3: Retire the redundant home paths**

- Delete `createHouse()` and the `house` group code, and remove the `house` weight from `current`/`poses` only if nothing else reads it (the morph uses `current.house`).
- Remove the old "globe fade the board" branches that are now handled by the morph weights.
- Keep `createBoard()`, `createAssembly()` and the product path for non-home routes.
- Update the earlier tests that asserted `createHouse` / `1 - current.house` to the morph equivalents (keep the assertions about the globe label, RTL, reduced motion and the Manufacturing copy).
- Keep the stamp on the outer board-formation panel, hidden when `current.house + current.globe > .5`.

- [ ] **Step 4: Run the full suite**

Run: `npm run lint && npm run validate && npm test`
Expected: all pass.

- [ ] **Step 5: Verify in the browser**

Walk all nine chapters at both sizes. On `product.html` confirm the board and inspect mode still work.

- [ ] **Step 6: Commit**

```bash
git add public/scene.js tests/home-3d-correlation.test.mjs
git commit -m "refactor(3d): one home story path for the morph"
```

---

### Task 5: Manufacturing relayout

**Files:**
- Modify: `public/scene-start.js`
- Modify: `public/site.css`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Consumes: the Manufacturing chapter markup and `.mobile-board-slot`.
- Produces: the Manufacturing stage between the reach paragraph and the fact row, and no forced minimum height.

- [ ] **Step 1: Write the failing test**

```js
test('the Manufacturing stage sits with the text', () => {
  assert.match(sceneStart, /dataset\.scene === 'manufacturing'[\s\S]*?fact-row|fact-row[\s\S]*?dataset\.scene === 'manufacturing'/);
  assert.match(read('public/site.css'), /\[data-scene=manufacturing\][^{]*\{[^}]*min-height:0/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: FAIL.

- [ ] **Step 3: Implement**

- In `installMobileBoardSlots()`, for the Manufacturing chapter insert the slot before its `.fact-row` instead of appending it.
- In `public/site.css`, add a phone rule: `.story-chapter[data-scene=manufacturing]{min-height:0}` inside a `max-width:850px` media query.
- Keep the solid section transparent while active (existing `frame()` behaviour).

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs 2>&1 | Select-Object -Last 5`
Expected: PASS.

- [ ] **Step 5: Verify in the browser**

At 390×844, when the Manufacturing heading is on screen the globe stage is at or near the viewport centre (measure the slot rect vs `innerHeight`). No factory image appears.

- [ ] **Step 6: Commit**

```bash
git add public/scene-start.js public/site.css tests/home-3d-correlation.test.mjs
git commit -m "fix(3d): bring the Manufacturing globe stage up with its text"
```

---

### Task 6: Whole-branch verification

**Files:** none (fix regressions in their owning file)

- [ ] **Step 1: Run the full suite**

Run: `npm run lint && npm run validate && npm test`
Expected: all pass.

- [ ] **Step 2: Walk the story in Chromium**

At 390×844 and 1280×800, English and Arabic: every chapter shows the expected formation, the morph is continuous (no opacity dip), the globe is visible in Manufacturing, the hub label is desktop-only, and `product.html` still shows its board.

- [ ] **Step 3: Push and open the PR**

Describe the morph, the Manufacturing relayout, the measured stage position, and ask Claude/Codex to rebase (this touches `site.css`, `scene.js` and `scene-start.js`).
