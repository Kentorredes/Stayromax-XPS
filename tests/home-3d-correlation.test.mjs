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

const scene = read('public/scene.js');

test('the globe lives in the board scene and belongs to Manufacturing', () => {
  assert.match(scene, /function updateGlobe\(/);
  assert.match(scene, /function createGlobe\(/);
  assert.match(scene, /manufacturing:\s*\{[^}]*globe:\s*1/);
  assert.match(scene, /document\.documentElement\.dir === 'rtl'/, 'globe mirrors in Arabic');
  assert.match(scene, /motionQuery\.matches/, 'globe honours reduced motion');
  assert.match(scene, /document\.body\.append\(tHub\)/, 'hub label is a body-level overlay');
  assert.match(scene, /mobile\(\)[^;]*tHub|tHub[^;]*mobile\(\)/, 'hub label is hidden on phones');
});

test('the house assembly belongs to Applications and replaces the exploded layers', () => {
  assert.match(scene, /function createHouse\(/);
  assert.match(scene, /applications:\s*\{[^}]*house:\s*1/);
  assert.match(scene, /1 - current\.house/, 'board and assembly fade while the house shows');
});
