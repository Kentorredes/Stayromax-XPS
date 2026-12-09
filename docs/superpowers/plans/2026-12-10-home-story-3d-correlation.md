# Homepage story ↔ 3D correlation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put the board scene back on the homepage, add the house assembly at Applications and the globe at Manufacturing (replacing the factory photo), and align the copy.

**Architecture:** `public/scene.js` is the existing board scene used by the other pages; it already has one pose per chapter and phone slot-clipping. We re-route the home page to it, enable its phone slots on home, port two groups from `public/home-story-scene.js` (globe, house), and blend them in through the existing pose table. Copy changes are mirrored in `public/index.html` (static) and `public/site.js` (`home()` runtime), English and Arabic.

**Tech Stack:** Vanilla JS, Three.js 0.143 (CDN ESM), JSDOM/`node:test` for static contract tests, ESLint + Stylelint + HTMLHint.

**Spec:** `docs/superpowers/specs/2026-12-10-home-story-3d-correlation-design.md`

## Global Constraints

- Phone means `max-width: 760px` for CSS and `mobile()` (`max-width: 850px` in `scene.js`) for the scene; verify at 390×844.
- Desktop verification at 1280×800.
- At Manufacturing the globe replaces the factory photo. They are never visible together.
- Copy must exist in both `public/index.html` and `public/site.js`, in English and Arabic.
- The 105-countries reach line is the owner-approved copy from the EPS site: EN `From Dammam's Second Industrial City to customers in 105 countries.` / AR `من المدينة الصناعية الثانية بالدمام إلى عملاء في 105 دول.`
- Only verified claims (`specs/PRD.md`); do not invent new performance or export claims.
- `public/site.css` is Claude-owned, `public/home-story-scene.js`/`scene-start.js` Codex-owned, `index.html` Claude/Codex-owned, `site.js` OpenCode-owned. This plan is owner-requested cross-domain work; say so in the PR.

## Review Focus

- Phone at 390 wide: the 3D must appear inside the chapter stage, never behind the text (slot clipping is the mechanism).
- Manufacturing: no factory photo anywhere in the chapter; the globe is the only 3D; the reach line appears once.
- Arabic/RTL: globe and house mirror with the board poses; the hub label is hidden on phones.
- Reduced motion: globe arcs are static and the pulse is off.
- Language switch / route re-render: the ported globe label and groups re-bind to the current DOM instead of a stale node.
- Runtime copy vs static copy: `index.html` and `site.js` must not drift.

---

### Task 1: Restore the board scene on the home route

**Files:**
- Modify: `public/scene-start.js`
- Create: `tests/home-3d-correlation.test.mjs`
- Modify: `package.json` (add the new test file to the `test` script)

**Interfaces:**
- Produces: home route imports `./scene.js`; `.mobile-board-slot` elements exist on the home page, including inside the Manufacturing chapter; later tasks rely on those slots.

- [ ] **Step 1: Write the failing test**

Create `tests/home-3d-correlation.test.mjs` with the shared helpers and the Task 1 tests:

```js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const sceneStart = read('public/scene-start.js');

test('home loads the board scene', () => {
  assert.match(sceneStart, /import\('\.\/scene\.js'\)/);
  assert.doesNotMatch(sceneStart, /home-story-scene/);
});

test('phone board slots are installed on home, including manufacturing', () => {
  assert.doesNotMatch(sceneStart, /dataset\.page === 'home' \|\|/);
  assert.match(sceneStart, /\.story-chapter\[data-scene="manufacturing"\]/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: FAIL - `scene-start.js` still references `home-story-scene.js` and skips home slots.

- [ ] **Step 3: Implement**

In `public/scene-start.js`:

- Replace the route branch `const sceneModule=document.body.dataset.page==='home'?'./home-story-scene.js':'./scene.js';` and `import(sceneModule)` with a direct `import('./scene.js')`.
- In `installMobileBoardSlots()`, remove the `document.body.dataset.page === 'home'` skip.
- Change the chapter selector so Manufacturing gets a slot as well:
  `.story-chapter:not(.solid-section), .story-chapter[data-scene="manufacturing"]`

In `package.json`, append `tests/home-3d-correlation.test.mjs` to the `test` script.

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: PASS (2 tests).

- [ ] **Step 5: Verify in the browser**

Serve `public/` and open the homepage at 390×844. Expect: `document.body.dataset.webgl === 'ready'`, nine `.mobile-board-slot` elements (all chapters except Quality), and the board visible in the Engineering stage. At 1280×800 the board is visible beside the copy.

- [ ] **Step 6: Commit**

```bash
git add public/scene-start.js tests/home-3d-correlation.test.mjs package.json
git commit -m "fix(3d): restore the board scene on the homepage"
```

---

### Task 2: Port the globe into the board scene

**Files:**
- Modify: `public/scene.js`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Consumes: phone slots from Task 1.
- Produces: `createGlobe()` and `updateGlobe(weight, time)`; `poses[*].globe` and `current.globe` numbers; `#tHub` label element. Task 3 uses the same `poses`/`current` weight pattern.

- [ ] **Step 1: Write the failing test**

Append to `tests/home-3d-correlation.test.mjs`:

```js
const scene = read('public/scene.js');

test('the globe lives in the board scene and belongs to Manufacturing', () => {
  assert.match(scene, /function updateGlobe\(/);
  assert.match(scene, /function createGlobe\(/);
  assert.match(scene, /manufacturing:\s*\{[^}]*globe:\s*1/);
  assert.match(scene, /document\.documentElement\.dir === 'rtl'/, 'globe mirrors in Arabic');
  assert.match(scene, /motionQuery\.matches/, 'globe honours reduced motion');
  assert.match(scene, /tHub[^;]*document\.body\.append/, 'hub label survives route re-renders');
  assert.match(scene, /mobile\(\)[^;]*tHub|tHub[^;]*mobile\(\)/, 'hub label is hidden on phones');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: FAIL - no globe in `scene.js`.

- [ ] **Step 3: Implement**

In `public/scene.js`:

- Add `globe` to the scene-level declarations. `createGlobe()` builds the group from `public/home-story-scene.js` lines 181-352 (sphere, land dots, atmosphere, Dammam marker, pulse, arcs) and the `#tHub` label element, adds it to `scene`, and returns it. Call it from `initialize()` after `makeShadow()`.
- Port `updateGlobe(w, t)` from `home-story-scene.js` lines 358-400. Replace `mobile()` (already exists in `scene.js`), `reduce` with `motionQuery.matches`, and `lang === 'ar'` with `document.documentElement.dir === 'rtl'`.
- Placement: desktop `x = 2.35 * (rtl ? -1 : 1)`, `y = .05`, scale `1.72`; in a phone slot use `x = 0`, the slot's `y` (the same world y the board gets), and a fit scale around `0.9`.
- Hide `#tHub` on phones: in `updateGlobe`, when `mobile()` is true set its opacity to `0`.
- Add `globe: 0` to every entry of `poses` and `1` to `poses.manufacturing`; add `globe: 0` to `current`.
- In the phone slot branch of `targetPose()`, stop forcing `opacity: 1`; return `opacity: pose.opacity` so the Manufacturing pose can fade the board on phones too.
- In `targetPose()`, the regular branch already interpolates every key of `poses.hero`; adding `globe` to all poses and `current` makes it blend for free. The phone slot branch spreads the pose, so it carries `globe` too.
- In `frame()`, call `updateGlobe(current.globe, time)` before `renderer.render`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: PASS.

- [ ] **Step 5: Verify in the browser**

At 390×844 and 1280×800, scroll to Manufacturing. Expect the globe visible in the manufacturing stage (phone) / right side (desktop), the board faded to 0.15, the hub label visible on desktop only, and the arcs animating. Toggle Arabic: the globe mirrors and the label reads `الدمام · المصنع`.

- [ ] **Step 6: Commit**

```bash
git add public/scene.js tests/home-3d-correlation.test.mjs
git commit -m "feat(3d): add the Dammam globe to the board scene"
```

---

### Task 3: Port the house assembly

**Files:**
- Modify: `public/scene.js`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Consumes: the `poses`/`current` weight pattern from Task 2.
- Produces: `createHouse()`; `poses[*].house` and `current.house`.

- [ ] **Step 1: Write the failing test**

```js
test('the house assembly belongs to Applications and replaces the exploded layers', () => {
  assert.match(scene, /function createHouse\(/);
  assert.match(scene, /applications:\s*\{[^}]*house:\s*1/);
  assert.match(scene, /1 - current\.house/, 'board and assembly fade while the house shows');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement**

In `public/scene.js`:

- `createHouse()` builds a `house` group from the six board transforms in `public/home-story-scene.js` K2 (lines 432-473: floor, back wall, left wall, right wall, roof front, roof back) plus the two gable triangles (lines 877-887), using the existing foam material `materials[0]`. Add it to `product`. Call it from `initialize()` after `createAssembly()`.
- Scale the group so it reads at roughly the board's size (about 2.2-2.6 world units wide) and place it at the Applications pose `x` (right side in English, left in Arabic).
- Add `house: 0` to every pose and `1` to `poses.applications`; add `house: 0` to `current`.
- In `frame()`: `house.visible = current.house > .01`, each mesh's material opacity is `current.house * current.opacity`, and the board, cells and exploded assembly opacities are multiplied by `1 - current.house` so the two systems never show together.
- Do not wire the roof/wall/floor tabs to the house in this task; they keep switching only the copy list.

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: PASS.

- [ ] **Step 5: Verify in the browser**

At both viewports, scroll to Applications. Expect the assembled house, no exploded slabs, and the roof/wall/floor tabs still switching the copy list. In Arabic the house sits on the left.

- [ ] **Step 6: Commit**

```bash
git add public/scene.js tests/home-3d-correlation.test.mjs
git commit -m "feat(3d): add the house assembly to the board scene"
```

---

### Task 4: Manufacturing copy and remove the factory photo

**Files:**
- Modify: `public/index.html`
- Modify: `public/site.js:100`
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Produces: the Manufacturing chapter has no `.photo-frame`/`.photo-caption` and contains the reach line in both languages.

- [ ] **Step 1: Write the failing test**

```js
const indexHtml = read('public/index.html');
const siteJs = read('public/site.js');
const manufacturingSection = (html) =>
  html.match(/<section[^>]*data-scene="manufacturing"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';

test('Manufacturing shows the globe, not the factory photo', () => {
  for (const html of [indexHtml, siteJs]) {
    const section = manufacturingSection(html);
    assert.ok(section, 'manufacturing section exists');
    assert.doesNotMatch(section, /photo-frame|photo-caption/);
    assert.match(section, /From Dammam's Second Industrial City to customers in 105 countries\./);
    assert.match(section, /من المدينة الصناعية الثانية بالدمام إلى عملاء في 105 دول\./);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: FAIL - the photo is still there and the reach line is missing.

- [ ] **Step 3: Implement**

In both `public/index.html` and the Manufacturing section of `home()` in `public/site.js`:

- Remove the `.photo-frame` block (the factory `<img>`) and the `.photo-caption`.
- Append the reach line as a second sentence of the existing paragraph: EN `From Dammam's Second Industrial City to customers in 105 countries.` / AR `من المدينة الصناعية الثانية بالدمام إلى عملاء في 105 دول.`
- Keep the heading, the 1981 / Dammam facts, and the "Inside the factory" link.

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: PASS.

- [ ] **Step 5: Verify in the browser**

Manufacturing shows text + globe only; the factory image is gone in English and Arabic. Check `npm run validate`. The copy should sit in the left column with the globe on the right (mirrored in Arabic); `site.css` should not need a change, but if the chapter collapses or the copy overlaps the globe, fix it in `site.css` and say so in the commit.

- [ ] **Step 6: Commit**

```bash
git add public/index.html public/site.js tests/home-3d-correlation.test.mjs
git commit -m "content: pair the Manufacturing chapter with the globe"
```

---

### Task 5: Align the Applications default tab title

**Files:**
- Modify: `public/site.js:93`
- Modify: `public/index.html` (static Applications heading, if present)
- Modify: `tests/home-3d-correlation.test.mjs`

**Interfaces:**
- Produces: `The envelope, layer by layer.` / `الغلاف، طبقةً بعد طبقة.` and no remaining `An inverted roof, layer by layer.`

- [ ] **Step 1: Write the failing test**

```js
test('Applications copy matches the house, not a single roof', () => {
  for (const text of [indexHtml, siteJs]) {
    assert.doesNotMatch(text, /An inverted roof, layer by layer\./);
    assert.doesNotMatch(text, /السقف المقلوب، طبقةً بعد طبقة\./);
    assert.match(text, /The envelope, layer by layer\./);
    assert.match(text, /الغلاف، طبقةً بعد طبقة\./);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: FAIL.

- [ ] **Step 3: Implement**

In `public/site.js` line 93, change the roof entry title to `t('The envelope, layer by layer.','الغلاف، طبقةً بعد طبقة.')`. Make the same heading change in the static Applications section of `public/index.html` (English and Arabic if both appear there).

- [ ] **Step 4: Run the test to verify it passes**

Run: `node --test tests/home-3d-correlation.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add public/site.js public/index.html tests/home-3d-correlation.test.mjs
git commit -m "content: describe the envelope at Applications"
```

---

### Task 6: Whole-branch verification

**Files:** none (verification only; fix regressions in their owning file if found)

- [ ] **Step 1: Run the full suite**

Run: `npm run lint && npm run validate && npm test`
Expected: all pass, including the new `home-3d-correlation` tests.

- [ ] **Step 2: Walk the story in Chromium**

At 390×844 and 1280×800, English and Arabic:

| Chapter | Expect |
|---|---|
| Hero | board |
| Engineering | board + edge callout (desktop) |
| Cells | cell close-up |
| Edges | edge profile |
| Applications | house, no exploded slabs |
| Products | board with dimensions |
| Manufacturing | globe only, no factory image |
| Quality | quiet board |
| Final | board |

Also check: phone stages never show text over the 3D; `data-webgl` is `ready`; the hub label is desktop-only.

- [ ] **Step 3: Open or update the PR**

Push the branch and describe: restored board scene, globe at Manufacturing, house at Applications, copy changes, and the measured before/after. Ask Claude and Codex to rebase since `site.css`/`home-story-scene.js`/`scene-start.js` overlap their ownership.
