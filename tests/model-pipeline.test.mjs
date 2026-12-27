import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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

test('product listing uses the printed preview and cart retains its board drawing', () => {
  const styles = readFileSync(resolve(root, 'public/site.css'), 'utf8');

  for (const container of ['cart-item', 'selection-visual']) {
    assert.ok(siteSource.includes('class="' + container + '">${boardDrawing()}'));
  }
  const sample = readFileSync(resolve(root, 'public/models/sample.js'), 'utf8');
  for (const name of ['products.html','ar-products.html']) {
    const page = readFileSync(resolve(root, 'public', name), 'utf8');
    const preview = page.match(/<xps-sample[^]*?<\/xps-sample>/)[0];
    assert.ok(preview.includes('assets/images/xps-board-preview.webp'));
    assert.ok(!preview.includes('board-drawing'));
  }
  assert.ok(existsSync(resolve(root, 'public/assets/images/xps-board-preview.webp')));
  assert.ok(sample.includes('color:0x397fb4'));
  assert.ok(sceneSource.includes("const foamColor = '#397fb4'"));
  assert.ok(siteSource.includes('fill="#397fb4"'));
  for (const size of [800, 1600]) {
    assert.equal(existsSync(resolve(root, 'public/assets/images/xps-panel-' + size + '.webp')), false);
  }
  assert.match(styles, /\.cart-item\{[^}]*grid-template-columns:100px 1fr 90px 40px/);
  assert.match(styles, /\.drawer-inner \.cart-item\{grid-template-columns:70px 1fr 65px 30px/);
  assert.match(styles, /\.product-card\{[^}]*grid-template-columns:1\.5fr 1fr/);
  assert.match(styles, /\.cart-item \.board-drawing\{/);
  assert.match(styles, /\.product-card \.board-drawing\{/);
});

test('scene loads the optimized GLB with Draco and retains its procedural fallback', () => {
  assert.ok(sceneSource.includes('GLTFLoader'), 'scene configures GLTFLoader');
  assert.ok(sceneSource.includes('DRACOLoader'), 'scene configures DRACOLoader');
  assert.ok(sceneSource.includes('STAYROMAX-XPS-Board-Template1.optimized.glb'), 'scene loads the optimized board');
  assert.ok(sceneSource.includes('createBoard()'), 'procedural board remains available');
});

test('insert faces have nonzero area and every edge closes', async () => {
  const source = readFileSync(resolve(root, 'public/models/block-insert.js'), 'utf8');
  const { positions, triangles } = await import('data:text/javascript,' + encodeURIComponent(source));
  assert.equal(positions.length, 84 * 3);
  const point = i => positions.slice(i*3, i*3+3);
  const edges = new Set();
  for (let i=0; i<triangles.length; i+=3) {
    const [a,b,c] = triangles.slice(i,i+3);
    const origin = point(a);
    const [x,y,z] = point(b).map((v,k)=>v-origin[k]);
    const [u,v,w] = point(c).map((n,k)=>n-origin[k]);
    assert.ok(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>0, 'Collapsed triangle at index '+i);
    for (const [from,to] of [[a,b],[b,c],[c,a]]) {
      assert.ok(!edges.has(from+':'+to));
      edges.add(from+':'+to);
    }
  }
  assert.equal(edges.size,164*3);
  for (const edge of edges) assert.ok(edges.has(edge.split(':').reverse().join(':')));
});
