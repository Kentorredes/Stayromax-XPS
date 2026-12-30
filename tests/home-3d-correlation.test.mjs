import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const sceneStart = read('public/scene-start.js');

test('pausing the homepage leaves wheel scrolling to the browser', () => {
  assert.match(sceneStart, /virtualScroll: \(\) => !lenis\.isStopped/);
  assert.match(sceneStart, /cancelAnimationFrame\(frame\)/);
});

test('home loads the board scene', () => {
  assert.match(sceneStart, /import\('\.\/scene\.js'\)/);
  assert.doesNotMatch(sceneStart, /home-story-scene/);
});

test('phone board slots are installed on home, including manufacturing', () => {
  assert.doesNotMatch(sceneStart, /dataset\.page === 'home' \|\|/);
  assert.match(sceneStart, /\.story-chapter\[data-scene="manufacturing"\]/);
});

const scene = read('public/scene.js');

test('the homepage board carries only the front print', () => {
  assert.doesNotMatch(scene, /stampMesh/);
  assert.match(scene, /printMesh\.position\.set\(0, 0, config\.thickness \/ 2000 \+ /);
});

test('the globe lives in the board scene and belongs to Manufacturing', () => {
  assert.match(scene, /function updateGlobe\(/);
  assert.match(scene, /function createGlobe\(/);
  assert.match(scene, /manufacturing:\s*\{[^}]*globe:\s*1/);
  assert.match(scene, /document\.body\.append\(tHub\)/, 'hub label is a body-level overlay');
  assert.match(scene, /mobile\(\)[^;]*tHub|tHub[^;]*mobile\(\)/, 'hub label is hidden on phones');
});

const updateGlobeBody = scene.slice(
  scene.indexOf('function updateGlobe('),
  scene.indexOf('function makeShadow('),
);

test('the scene mirrors in Arabic and the globe honours reduced motion', () => {
  assert.match(scene, /dir === 'rtl'\) pose\.x \*= -1/);
  assert.match(updateGlobeBody, /pulseMat\.opacity = reduce \? 0/);
});

test('the board pose stays framed below 1100px', () => {
  assert.match(scene, /innerWidth < 1100\) \{ pose\.x \*= \.7/);
});

test('the story groups are built only on the home route', () => {
  assert.match(scene, /function ensureStoryGroups\(/);
  assert.match(scene, /document\.body\.dataset\.route !== 'home'/);
});

test('the story morphs one set of twelve panels', () => {
  assert.match(scene, /const PANEL_COUNT = 12/);
  assert.match(scene, /function createPanels\(/);
  assert.match(scene, /function applyFormations\(/);
  assert.match(scene, /FORMATIONS\.board\[/);
  assert.match(scene, /morph\.add/);
});

test('the house is a house formation, not a second object', () => {
  assert.match(scene, /function houseFormation\(/);
  assert.match(scene, /FORMATIONS\.house\[/);
  const houseFormationText = scene.slice(
    scene.indexOf('function houseFormation('),
    scene.indexOf('function globeFormation('),
  );
  assert.match(houseFormationText, /while \(FORMATIONS\.house\.length < PANEL_COUNT\)/, 'the spare panels hide, leaving an open-ended house');
});

test('the home story has one 3D path', () => {
  assert.doesNotMatch(scene, /function createHouse\(/);
  assert.match(scene, /function applyFormations\(/);
  assert.match(scene, /document\.body\.dataset\.route === 'home'/);
  assert.match(scene, /function createBoard\(/, 'other pages keep the board');
  assert.match(scene, /applyFormations\([^)]*current\.house[^)]*current\.globe/, 'morph follows the damped weights, so reduced motion snaps');
});

test('the globe formation wraps the panels around the core', () => {
  assert.match(scene, /function globeFormation\(/);
  assert.match(scene, /FORMATIONS\.globe\[/);
  assert.match(scene, /morph\.add\(globe\)/);
  assert.doesNotMatch(updateGlobeBody, /globe\.position\.set/, 'placement comes from the morph group');
});

const indexHtml = read('public/index.html');
const siteJs = read('public/site.js');
const manufacturingSection = (html) =>
  html.match(/<section[^>]*data-scene="manufacturing"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';

test('Manufacturing shows the globe, not the factory photo', () => {
  const staticSection = manufacturingSection(indexHtml);
  assert.ok(staticSection, 'manufacturing section exists in index.html');
  assert.doesNotMatch(staticSection, /photo-frame|photo-caption/);
  assert.match(staticSection, /Made in<br><span>Saudi Arabia/);

  const runtimeSection = manufacturingSection(siteJs);
  assert.ok(runtimeSection, 'manufacturing section exists in site.js');
  assert.doesNotMatch(staticSection + runtimeSection + manufacturingSection(read('public/ar.html')), /105 (countries|دول)/);
  assert.doesNotMatch(runtimeSection, /photo-frame|photo-caption/);
  assert.match(runtimeSection, /Made in<br><span>Saudi Arabia/);
  assert.match(runtimeSection, /صُنع في<br><span>السعودية/);
});

test('Applications copy matches the house, not a single roof', () => {
  assert.doesNotMatch(indexHtml, /An inverted roof, layer by layer\./);
  assert.match(indexHtml, /The envelope, layer by layer\./);
  assert.doesNotMatch(siteJs, /An inverted roof, layer by layer\./);
  assert.doesNotMatch(siteJs, /السقف المقلوب، طبقةً بعد طبقة\./);
  assert.match(siteJs, /The envelope, layer by layer\./);
  assert.match(siteJs, /الغلاف، طبقةً بعد طبقة\./);
});

test('the Manufacturing stage sits with the text', () => {
  assert.match(sceneStart, /\.story-chapter\[data-scene="manufacturing"\]/);
  assert.match(read('public/site.css'), /\[data-scene=manufacturing\][^{]*\{[^}]*min-height:0/);
});

test('the Manufacturing chapter behaves like the other story chapters', () => {
  for (const html of [indexHtml, siteJs]) {
    const section = manufacturingSection(html);
    assert.ok(section, 'manufacturing section exists');
    assert.doesNotMatch(section, /class="[^"]*solid-section[^"]*"/, 'no solid section covering the globe');
  }
  assert.match(read('public/site.css'), /\.factory-section\{background:transparent\}/);
});

const houseFormationBody = scene.slice(
  scene.indexOf('function houseFormation('),
  scene.indexOf('function globeFormation('),
);

test('the house formation keeps the board-scale factor', () => {
  assert.match(scene, /const HOUSE_SCALE = \.3/);
  assert.match(houseFormationBody, /HOUSE_SCALE/);
});

test('the morph blends rotations by the full weight total', () => {
  assert.match(scene, /q\.slerp\(morphQc, wG \/ \(wB \+ wH \+ wG\)\)/);
});

test('the home gate follows the router route', () => {
  assert.match(scene, /dataset\.route === 'home'/);
  assert.doesNotMatch(scene, /dataset\.page === 'home'/);
});

test('the board keeps its print only while it is a board', () => {
  assert.match(scene, /printMesh = new THREE\.Mesh\(/);
  assert.match(scene, /assets\/images\/back-print\.png/);
  assert.match(scene, /inkOpacity = \(1 - current\.cells\) \* Math\.max\(0, 1 - \(current\.house \+ current\.globe\) \* 2\)/);
  assert.match(scene, /printMesh\.material\.opacity = inkOpacity/);
  assert.doesNotMatch(scene, /cells\.visible = false/);
});

test('the house stands upright', () => {
  assert.match(scene, /applications:\s*\{[^}]*rx: \.28/);
});

test('the globe is its own object with its own colour', () => {
  const globeFormationBody = scene.slice(
    scene.indexOf('function globeFormation('),
    scene.indexOf('function applyFormations('),
  );
  assert.match(globeFormationBody, /\.001/, 'the panels hide when the globe forms');
  assert.doesNotMatch(globeFormationBody, /direction\.x \* radius/);
  assert.match(scene, /color: '#f4f7f8', emissive: '#e6ecee'/);
  assert.match(scene, /InstancedMesh/, 'land stays dotted');
  assert.doesNotMatch(scene, /landTexture/);
});

test('mobile scrolling uses cached section bounds and a shared renderer', () => {
  const pose = scene.slice(scene.indexOf('function phonePose('), scene.indexOf('function paintPhoneSlot('));
  assert.match(pose, /if \(phoneLayoutDirty\) measurePhoneSlots\(\)/);
  assert.doesNotMatch(pose, /getBoundingClientRect|querySelectorAll|clipPath/);
  assert.match(scene, /new ResizeObserver/);
  assert.equal(scene.match(/new THREE\.WebGLRenderer\(/g).length, 1);
  assert.match(scene, /context\.drawImage\(canvas,/);
  assert.match(sceneStart, /function track\(\) \{\s*if \(innerWidth <= 850\) return;/);
});

test('3D resources load locally under the Pages policy', async () => {
  const { createHash } = await import('node:crypto');
  const headers = read('public/_headers');
  const map = read('public/index.html').match(/<script type="importmap">(.*?)<\/script>/)[1];
  const digest = createHash('sha256').update(map).digest('base64');
  assert.ok(headers.includes("'sha256-" + digest + "'"));
  assert.match(headers, /worker-src 'self' blob:/);
  assert.doesNotMatch(scene + sceneStart, /https:\/\/(unpkg\.com|www\.gstatic\.com)/);
  for (const file of ['draco_decoder.wasm','draco_wasm_wrapper.js','GLTFLoader.js','DRACOLoader.js','lenis-1.3.23.js']) {
    assert.ok(readFileSync(resolve(root, 'public/assets/vendor', file)).length > 0);
  }
});
