import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceAsset = resolve(root, 'public/models/STAYROMAX-XPS-Board-Template1.glb');
const optimizedAsset = resolve(root, 'public/models/STAYROMAX-XPS-Board-Template1.optimized.glb');
const sceneSource = readFileSync(resolve(root, 'public/scene.js'), 'utf8');
const siteSource = readFileSync(resolve(root, 'public/site.js'), 'utf8');

function readGlbJson(path) {
  const buffer = readFileSync(path);
  const jsonLength = buffer.readUInt32LE(12);
  return JSON.parse(buffer.toString('utf8', 20, 20 + jsonLength).trim());
}

function listActiveSiteFiles(extension) {
  const publicDirectory = resolve(root, 'public');
  return readdirSync(publicDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => resolve(publicDirectory, entry.name));
}

function unionPositionBounds(positionAccessors) {
  const bounded = positionAccessors.filter((accessor) => accessor?.min?.length === 3 && accessor?.max?.length === 3);
  assert.ok(bounded.length > 0, 'POSITION accessors have three-dimensional bounds');

  return {
    min: [0, 1, 2].map((axis) => Math.min(...bounded.map((accessor) => accessor.min[axis]))),
    max: [0, 1, 2].map((axis) => Math.max(...bounded.map((accessor) => accessor.max[axis]))),
  };
}

test('optimized board GLB uses Draco and is smaller than its source', () => {
  const optimized = readGlbJson(optimizedAsset);
  const sourceBytes = statSync(sourceAsset).size;

  assert.ok(optimized.extensionsUsed?.includes('KHR_draco_mesh_compression'));
  assert.ok(statSync(optimizedAsset).size < sourceBytes);
});

test('optimized board GLB has length on x, height on y, and thickness on z', () => {
  const optimized = readGlbJson(optimizedAsset);
  const positionIndices = [...new Set(optimized.meshes
    ?.flatMap((mesh) => mesh.primitives ?? [])
    .map((primitive) => primitive.attributes?.POSITION)
    .filter((index) => Number.isInteger(index)))];
  const positions = positionIndices.map((index) => optimized.accessors?.[index]);

  assert.ok(positions.length > 0, 'board has POSITION accessors');
  assert.ok(positions.every((position) => position?.type === 'VEC3'), 'board POSITION accessors are three-dimensional');

  const bounds = unionPositionBounds(positions);
  const [length, height, thickness] = bounds.max.map((value, axis) => value - bounds.min[axis]);
  assert.ok(length > height, `x length (${length}) should be larger than y height (${height})`);
  assert.ok(height > thickness, `y height (${height}) should be larger than z thickness (${thickness})`);
});

test('POSITION bounds are unioned across accessors', () => {
  const bounds = unionPositionBounds([
    { min: [0, 0, 0], max: [1, 5, 0.5] },
    { min: [-2, 1, -1], max: [10, 2, 1] },
  ]);

  assert.deepEqual(bounds, { min: [-2, 0, -1], max: [10, 5, 1] });
});

test('active HTML pages do not include the opening fallback product image', () => {
  const htmlFiles = listActiveSiteFiles('.html');

  assert.ok(htmlFiles.length > 0, 'public contains HTML pages');
  for (const path of htmlFiles) {
    const html = readFileSync(path, 'utf8');
    assert.doesNotMatch(html, /class=["'][^"']*\bfallback-product\b/i, `${path} has no fallback image element`);
  }
});

test('active site code and styles do not reveal a product image fallback', () => {
  const files = [
    ...listActiveSiteFiles('.js'),
    ...listActiveSiteFiles('.css'),
  ];

  for (const path of files) {
    const source = readFileSync(path, 'utf8');
    assert.doesNotMatch(source, /fallback-product/i, `${path} has no fallback image logic`);
  }
});

test('product listing and cart retain product photography with matching grids', () => {
  const styles = readFileSync(resolve(root, 'public/site.css'), 'utf8');

  assert.ok(siteSource.includes('<article class="product-card" id="product-result"><img src="${assets.product}"'), 'products page includes its product photo');
  assert.ok(siteSource.includes('<div class="cart-item"><img src="${assets.product}"'), 'cart items include their product thumbnail');
  assert.match(styles, /\.cart-item\{[^}]*grid-template-columns:100px 1fr 90px 40px/);
  assert.match(styles, /\.drawer-inner \.cart-item\{grid-template-columns:70px 1fr 65px 30px/);
  assert.match(styles, /\.product-card\{[^}]*grid-template-columns:1\.5fr 1fr/);
  assert.match(styles, /\.cart-item img\{/);
  assert.match(styles, /\.product-card img\{/);
});

test('scene loads the optimized GLB with Draco and retains its procedural fallback', () => {
  assert.ok(sceneSource.includes('GLTFLoader'), 'scene configures GLTFLoader');
  assert.ok(sceneSource.includes('DRACOLoader'), 'scene configures DRACOLoader');
  assert.ok(sceneSource.includes('STAYROMAX-XPS-Board-Template1.optimized.glb'), 'scene loads the optimized board');
  assert.ok(sceneSource.includes('createBoard()'), 'procedural board remains available');
});
