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
