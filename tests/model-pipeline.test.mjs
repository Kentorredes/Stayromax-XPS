import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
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

test('optimized board GLB uses Draco and is smaller than its source', () => {
  const optimized = readGlbJson(optimizedAsset);
  const sourceBytes = statSync(sourceAsset).size;

  assert.ok(optimized.extensionsUsed?.includes('KHR_draco_mesh_compression'));
  assert.ok(statSync(optimizedAsset).size < sourceBytes);
});

test('scene loads the optimized GLB with Draco and retains its procedural fallback', () => {
  assert.ok(sceneSource.includes('GLTFLoader'), 'scene configures GLTFLoader');
  assert.ok(sceneSource.includes('DRACOLoader'), 'scene configures DRACOLoader');
  assert.ok(sceneSource.includes('STAYROMAX-XPS-Board-Template1.optimized.glb'), 'scene loads the optimized board');
  assert.ok(sceneSource.includes('createBoard()'), 'procedural board remains available');
});
