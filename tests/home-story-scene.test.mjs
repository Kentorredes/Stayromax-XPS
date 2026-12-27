import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexHtml = readFileSync(resolve(root, 'public/index.html'), 'utf8');
const sceneStart = readFileSync(resolve(root, 'public/scene-start.js'), 'utf8');
const scene = readFileSync(resolve(root, 'public/home-story-scene.js'), 'utf8');

test('homepage story content is static and follows the nine-chapter PRD', () => {
  const main = indexHtml.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
  const chapters = [...(main ?? '').matchAll(/<section\b[^>]*class="[^"]*\bstory-chapter\b[^"]*"[^>]*data-scene="([^"]+)"/gi)];

  assert.ok(main, 'index.html has a main landmark');
  assert.match(main, /<h1\b[^>]*>STAYROMAX XPS <span>Engineered for performance\.<\/span>/i, 'hero heading is in static HTML');
  assert.doesNotMatch(main.split('</section>')[0], /(?:four|4) grades/i);
  assert.equal(chapters.length, 9, 'all nine PRD story chapters are in static HTML');
});

test('homepage story startup does not load an image fallback', () => {
  assert.match(sceneStart, /import\('\.\/scene\.js'\)/);
  assert.doesNotMatch(indexHtml, /class=["'][^"']*\bfallback-product\b/i);
  assert.doesNotMatch(sceneStart + scene, /fallback-product|xps-panel-(?:800|1600)\.webp|XPS Insulation Panel\.jpg/i);
});

test('story scene uses current design tokens and refreshes route-owned DOM references', () => {
  assert.doesNotMatch(scene, /var\(--accent\)/);
  assert.match(scene, /background:\s*var\(--cyan\)/);
  assert.match(scene, /function refreshDom\(\)[\s\S]*?storyEl\s*=\s*document\.getElementById\("main"\)/);
  assert.match(scene, /addEventListener\("stayromax:route"[\s\S]*?refreshDom\(\)/);
});

test('mobile rendering reduces globe mesh detail', () => {
  assert.ok(scene.includes('mobile() ? 32 : 64') && scene.includes('mobile() ? 24 : 48'), 'mobile base globe uses fewer segments');
  assert.ok(scene.includes('CircleGeometry(0.03, mobile() ? 12 : 24)'), 'mobile city marker uses fewer segments');
  assert.ok(scene.includes('RingGeometry(0.034, 0.042, mobile() ? 20 : 40)'), 'mobile pulse ring uses fewer segments');
  assert.ok(/renderer\.setPixelRatio\(Math\.min\(devicePixelRatio, dprLimit\(\)\)\)/.test(scene), 'mobile pixel ratio is capped');
  assert.ok(/sun\.shadow\.mapSize\.set\(mobile\(\)\s*\?\s*512\s*:\s*1024/.test(scene), 'mobile shadow map is smaller');
});

test('story render loop pauses outside the story and tracks reduced-motion changes', () => {
  assert.match(scene, /motionPreference\.addEventListener\("change"/);
  assert.match(scene, /function sceneShouldRun\(\)/);
  assert.match(scene, /cancelAnimationFrame\(rafId\)/);
  assert.match(scene, /addEventListener\("scroll",\s*syncLoop/);
});

test('story poses are anchored to chapters and WebGL readiness is reported', () => {
  assert.match(scene, /const anchors = chapters\.map/, 'poses use chapter anchors');
  assert.match(scene, /document\.body\.dataset\.webgl = "ready"/, 'ready state is published after the first render');
  assert.match(scene, /setTimeout\(resize, 120\)/, 'resize work is debounced');
});
