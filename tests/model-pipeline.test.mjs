import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceAsset = resolve(root, 'public/models/STAYROMAX-XPS-Board-Template1.glb');
const optimizedAsset = resolve(root, 'public/models/STAYROMAX-XPS-Board-Template1.optimized.glb');
const sceneSource = readFileSync(resolve(root, 'public/scene.js'), 'utf8');

function readGlbJson(path) {
  const buffer = readFileSync(path);
  const jsonLength = buffer.readUInt32LE(12);
  return JSON.parse(buffer.toString('utf8', 20, 20 + jsonLength).trim());
}

function listFiles(directory, extension) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return listFiles(path, extension);
    return entry.isFile() && entry.name.endsWith(extension) ? [path] : [];
  });
}

test('optimized board GLB uses Draco and is smaller than its source', () => {
  const optimized = readGlbJson(optimizedAsset);
  const sourceBytes = statSync(sourceAsset).size;

  assert.ok(optimized.extensionsUsed?.includes('KHR_draco_mesh_compression'));
  assert.ok(statSync(optimizedAsset).size < sourceBytes);
});

test('optimized board GLB has length on x, height on y, and thickness on z', () => {
  const optimized = readGlbJson(optimizedAsset);
  const positionIndex = optimized.meshes
    ?.flatMap((mesh) => mesh.primitives ?? [])
    .map((primitive) => primitive.attributes?.POSITION)
    .find((index) => Number.isInteger(index));
  const position = optimized.accessors?.[positionIndex];

  assert.equal(position?.type, 'VEC3', 'board POSITION accessor is three-dimensional');
  assert.ok(position?.min?.length === 3 && position?.max?.length === 3, 'POSITION accessor has bounds');

  const [length, height, thickness] = position.max.map((value, axis) => value - position.min[axis]);
  assert.ok(length > height, `x length (${length}) should be larger than y height (${height})`);
  assert.ok(height > thickness, `y height (${height}) should be larger than z thickness (${thickness})`);
});

test('HTML pages do not include or request the fallback product image', () => {
  const htmlFiles = listFiles(resolve(root, 'public'), '.html');

  assert.ok(htmlFiles.length > 0, 'public contains HTML pages');
  for (const path of htmlFiles) {
    const html = readFileSync(path, 'utf8');
    assert.doesNotMatch(html, /class=["'][^"']*\bfallback-product\b/i, `${path} has no fallback image element`);
    assert.doesNotMatch(html, /(?:assets\/images\/xps-panel-(?:800|1600)\.webp|XPS Insulation Panel\.jpg)/i, `${path} does not request the removed product image`);
  }
});

test('site code and styles do not reveal or request a product image fallback', () => {
  const files = [
    ...listFiles(resolve(root, 'public'), '.js'),
    ...listFiles(resolve(root, 'public'), '.css'),
  ];

  for (const path of files) {
    const source = readFileSync(path, 'utf8');
    assert.doesNotMatch(source, /fallback-product/i, `${path} has no fallback image logic`);
    assert.doesNotMatch(source, /(?:assets\/images\/xps-panel-(?:800|1600)\.webp|XPS Insulation Panel\.jpg)/i, `${path} does not request the removed product image`);
  }
});

test('scene loads the optimized GLB with Draco and retains its procedural fallback', () => {
  assert.ok(sceneSource.includes('GLTFLoader'), 'scene configures GLTFLoader');
  assert.ok(sceneSource.includes('DRACOLoader'), 'scene configures DRACOLoader');
  assert.ok(sceneSource.includes('STAYROMAX-XPS-Board-Template1.optimized.glb'), 'scene loads the optimized board');
  assert.ok(sceneSource.includes('createBoard()'), 'procedural board remains available');
});
