import * as THREE from 'three';

// Procedural model adapter: scene choreography depends on this group, not on
// its geometry. A verified GLTF can replace createBoard without changing it.
const canvas = document.querySelector('#product-canvas');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const config = { thickness: 50, finish: 'smooth', edge: 'shiplap' };
let renderer, scene, camera, board, product, assembly, cells, shadow, stampMaterial;
let raf = 0, lastTime = 0, time = 0, dirty = true, initialized = false;
let boardTemplate = null, boardTemplatePromise = null;
let paused = motionQuery.matches, mode = 'story', application = 'roof';
let drag = null, manualX = 0, manualY = 0, entryStart = performance.now();
let chapters = [], mobileSlots = [], cachedHeight = 0, inspectPose = false, stableFrames = 0;
let slowFrameCount = 0, shadowTick = 0;
const pointer = new THREE.Vector2();
const edgeAnchor = new THREE.Vector3();
const current = { x: 1.55, y: -.35, scale: 2.35, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 };
const quaternion = new THREE.Quaternion();
const targetQuaternion = new THREE.Quaternion();
const euler = new THREE.Euler();
const textures = [];
let materials = [];
let globe, spin, arcs, pulse, pulseMat, tHub, globeHub;
const PANEL_COUNT = 12;
const HOUSE_SCALE = .3;
const FORMATIONS = { board: [], house: [], globe: [] };
let morph, panelMaterial, stampMesh, printMesh;
let blockGroup, heroTime = 0, heroMix = 0, heroExit = null, heroLock = false, heroLockStoppedLenis = false, blockGate = 0;
const blockMaterials = [];
/* Where the sample sits in each chapter, in the board's local space. */
const BLOCK_SPOTS = {
  engineering: { x: 0, y: -.5, z: .2, s: .35 },
  /* Below the board and horizontally centred on it, forward in depth. */
  edges: { x: 0, y: -.5, z: .2, s: .35 },
  products: { x: 0, y: -.5, z: .2, s: .35 },
  final: { x: 0, y: -.5, z: .2, s: .35 },
};
const blockPose = new THREE.Vector3(), blockTarget = new THREE.Vector3();
let blockPoseScale = .6, blockPoseInit = false;
const panels = [];
const morphQa = new THREE.Quaternion(), morphQb = new THREE.Quaternion(), morphQc = new THREE.Quaternion();
let globeSegs = 28, globeRad = 3;
const hubW = new THREE.Vector3(), gC = new THREE.Vector3(), toCam = new THREE.Vector3(),
  outN = new THREE.Vector3(), hubScreen = new THREE.Vector3();
const diagnostics = { state: 'loading', thickness: 50, finish: 'smooth', edge: 'shiplap', chapter: 'hero', mode: 'story', application: 'roof', reducedMotion: motionQuery.matches, frames: 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = v => v * v * (3 - 2 * v);
const lerp = (a, b, t) => a + (b - a) * t;
const mobile = () => innerWidth <= 850;
/* Hero idle loop: hold, then the board and block trade front/back places. */
const HERO_CYCLE = 8.8;
const smoother = v => v * v * v * (v * (v * 6 - 15) + 10);
/* ?block=0.6 freezes the hero swap at that point (for previews/screenshots). */
const blockAt = parseFloat(new URLSearchParams(location.search).get('block'));
/* Returns half-turns: always forward, with holds between each swap. */
function heroTurnAt(t) {
  const phase = ((t % HERO_CYCLE) + HERO_CYCLE) % HERO_CYCLE;
  if (phase < 3) return 0;
  if (phase < 4.4) return smoother((phase - 3) / 1.4);
  if (phase < 7.4) return 1;
  return 1 + smoother((phase - 7.4) / 1.4);
}
const poses = {
  hero:          { x: 1.48, y: -.18, scale: 2.7, rx: -.48, ry: -.48, rz: -.18, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 },
  engineering:   { x: -1.55, y: .05, scale: 2.35, rx: -.42, ry: .6, rz: .15, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 },
  cells:         { x: 1.5, y: -.12, scale: 2.66, rx: -.15, ry: -.25, rz: -.1, cells: 1, assembly: 0, opacity: 1, globe: 0, house: 0 },
  edges:         { x: -1.5, y: .05, scale: 2.5, rx: -.22, ry: .3, rz: .02, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 },
  applications:  { x: 1.48, y: -.1, scale: 2.05, rx: .28, ry: -.4, rz: .05, cells: 0, assembly: 1, opacity: 1, globe: 0, house: 1 },
  products:      { x: -1.5, y: -.1, scale: 2.45, rx: -.32, ry: -.42, rz: -.13, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 },
  manufacturing: { x: 2.0, y: -.4, scale: 1.3, rx: -.45, ry: -.6, rz: -.2, cells: 0, assembly: 0, opacity: .15, globe: 1, house: 0 },
  quality:       { x: -2.8, y: -.1, scale: 1.35, rx: -.3, ry: .65, rz: .13, cells: 0, assembly: 0, opacity: .12, globe: 0, house: 0 },
  final:         { x: 0, y: -1.25, scale: 2.5, rx: -.45, ry: -.45, rz: -.12, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 }
};

function seededRandom(seed) {
  let n = seed;
  return () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
}

function makeFoamTexture(rough = false) {
  const source = document.createElement('canvas');
  source.width = source.height = 512;
  const ctx = source.getContext('2d');
  const image = ctx.createImageData(512, 512);
  const random = seededRandom(rough ? 21 : 7);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = 185 + (random() - .5) * (rough ? 65 : 22);
    image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  if (rough) {
    ctx.globalAlpha = .15;
    ctx.strokeStyle = '#5c5c5c';
    ctx.lineWidth = 1;
    for (let y = 0; y < 512; y += 4) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y + 3); ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(source);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 2);
  textures.push(texture);
  return texture;
}

function makeCellTexture() {
  // An illustrative closed-cell section. The cells form continuous walls,
  // unlike EPS beads; this is not a microscopic measurement or material scan.
  const source = document.createElement('canvas'); source.width = 1024; source.height = 512;
  const ctx = source.getContext('2d');
  ctx.fillStyle = '#bbdfe2'; ctx.fillRect(0, 0, 1024, 512);
  const random = seededRandom(42), size = 42;
  for (let row = -1; row < 15; row++) {
    for (let col = -1; col < 28; col++) {
      const x = col * size * 1.5, y = row * size * 1.73 + (col % 2) * size * .865;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, radius = size * (.93 + random() * .08);
        const px = x + Math.cos(a) * radius, py = y + Math.sin(a) * radius;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
      const tint = 176 + Math.floor(random() * 22);
      ctx.fillStyle = `rgb(${tint},${tint + 31},${tint + 36})`;
      ctx.fill(); ctx.strokeStyle = '#e0f1f0'; ctx.lineWidth = 3; ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(source); texture.encoding = THREE.sRGBEncoding;
  textures.push(texture); return texture;
}

function disposeGroup(group) {
  if (!group) return;
  if (!group.userData.sharedGeometry) group.traverse(child => child.geometry?.dispose());
  group.removeFromParent();
}

function makeSlab(width, height, depth, material, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.z = z; mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

function createBoard() {
  disposeGroup(board);
  const thickness = config.thickness / 1000;
  if (boardTemplate && config.edge === 'shiplap') {
    board = boardTemplate.clone(true);
    board.userData.sharedGeometry = true;
    const bounds = new THREE.Box3().setFromObject(board);
    const size = bounds.getSize(new THREE.Vector3());
    const center = bounds.getCenter(new THREE.Vector3());
    board.scale.set(1.25 / size.x, .6 / size.y, thickness / size.z);
    board.position.set(-center.x * board.scale.x, -center.y * board.scale.y, -center.z * board.scale.z);
    board.traverse(child => {
      if (!child.isMesh) return;
      child.castShadow = true; child.receiveShadow = true;
      const list = Array.isArray(child.material) ? child.material : [child.material];
      list.forEach(material => {
        if (material && 'roughness' in material) material.roughness = config.finish === 'rough' ? .97 : .87;
      });
    });
  } else {
    board = new THREE.Group();
    const material = materials[config.finish === 'rough' ? 1 : 0];
    if (config.edge === 'shiplap') {
      // Two half-thickness skins offset 12 mm make opposing lapped shoulders.
      const lap = .012;
      const bottom = makeSlab(1.25 - lap, .6 - lap, thickness / 2, material, -thickness / 4);
      const top = makeSlab(1.25 - lap, .6 - lap, thickness / 2, material, thickness / 4);
      bottom.position.x = -lap / 2; bottom.position.y = -lap / 2;
      top.position.x = lap / 2; top.position.y = lap / 2;
      board.add(bottom, top);
    } else board.add(makeSlab(1.25, .6, thickness, material));
    if (stampMaterial) {
      const stamp = new THREE.Mesh(new THREE.PlaneGeometry(.27, .09), stampMaterial);
      stamp.position.set(.29, -.125, thickness / 2 + .0008);
      board.add(stamp);
    }
  }
  product.add(board);
  if (cells) cells.position.z = thickness / 2 + .001;
  diagnostics.thickness = config.thickness; diagnostics.edge = config.edge; diagnostics.finish = config.finish;
  canvas.dataset.thickness = String(config.thickness); canvas.dataset.edge = config.edge; canvas.dataset.finish = config.finish;
  canvas.dataset.model = boardTemplate && config.edge === 'shiplap' ? 'gltf-draco' : 'procedural';
  dirty = true;
}

function loadBoardAsset() {
  if (boardTemplate) return Promise.resolve(boardTemplate);
  if (!boardTemplatePromise) {
    boardTemplatePromise = (async () => {
      const [gltfModule, dracoModule] = await Promise.all([
        import('https://unpkg.com/three@0.143.0/examples/jsm/loaders/GLTFLoader.js'),
        import('https://unpkg.com/three@0.143.0/examples/jsm/loaders/DRACOLoader.js')
      ]);
      const draco = new dracoModule.DRACOLoader();
      draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
      const loader = new gltfModule.GLTFLoader();
      loader.setDRACOLoader(draco);
      try {
        const gltf = await new Promise((resolve, reject) => {
          loader.load('models/STAYROMAX-XPS-Board-Template1.optimized.glb', resolve, undefined, reject);
        });
        gltf.scene.getObjectByName('Preview backdrop (not exported)')?.removeFromParent();
        return gltf.scene;
      } finally {
        draco.dispose();
      }
    })();
  }
  return boardTemplatePromise;
}

function createAssembly() {
  if (assembly) assembly.children.forEach(mesh => {
    mesh.material.dispose();
    materials = materials.filter(material => material !== mesh.material);
  });
  disposeGroup(assembly);
  assembly = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({ color: '#bac2c3', roughness: .96, metalness: 0 });
  const membrane = new THREE.MeshStandardMaterial({ color: '#53616a', roughness: 1, metalness: 0 });
  const finish = new THREE.MeshStandardMaterial({ color: '#dedad1', roughness: .94, metalness: 0 });
  materials.push(concrete, membrane, finish);
  let layerData;
  if (application === 'wall') layerData = [[concrete, .09, -.32], [membrane, .014, -.15], [finish, .04, .28]];
  else if (application === 'floor') layerData = [[concrete, .1, -.32], [membrane, .008, -.15], [finish, .065, .28]];
  else {
    const separation = new THREE.MeshStandardMaterial({ color: '#e0e7e4', roughness: 1, metalness: 0 });
    materials.push(separation);
    layerData = [[concrete, .14, -.43], [membrane, .012, -.20], [separation, .014, .19], [finish, .07, .38]];
  }
  layerData.forEach(([material, depth, z], index) => {
    const mesh = makeSlab(1.25, .6, depth, material, z);
    mesh.userData.explodedZ = z; mesh.userData.layerIndex = index;
    mesh.position.x = application === 'roof' ? (index - 1.5) * .045 : (index === 2 ? .06 : 0);
    assembly.add(mesh);
  });
  product.add(assembly); dirty = true;
}

/* ---------- Globe: Dammam and the export network (Manufacturing) ---------- */
const LAND_SOURCE = "ieop5Inq4OSJ6pfliepN5vLqzuPy6oDk8uoz5VvreONb6ybkW+vT5MTrJePE68/jxOt55MTrI+XE63ToxOse6S3s1+It7HzjLewi5C3syOSW7Iviluwu45bs0OOW7HLkluwU5Zbs7Br/7OLi/+yB4//sH+T/7L7k/+xd5Wjtx+Jo7WPjaO3/42jtm+Ro7TflaO3T5dHtgeLR7Rrj0e2y49HtS+TR7ePk0e185dHt2EE67v/iOu6V4zruK+Q67sHkOu5X5TruVUE67utBOu6BQqPuTeOj7uDjo+5z5KPuBuWj7pnlo+4s5qPuAkKj7pVCDO/D4wzvVOQM7+TkDO915QzvBeYM7wo5DO+kQgzvNUN17xnjde+n43XvNeR178Tkde9S5XXv4OV172/mde/95nXvQDl17845de9BQ3Xv0EPe72Lj3u/u497veeTe7wXl3u+R5d7vHObe7/U43u+BOd7vUUPe79xD3u9oREfwSeNH8NLjR/Bc5Efw5eRH8G7lR/D45UfwgeZH8AvnR/CU50fwb0RH8PhEsPC347DwP+Sw8MbksPBN5bDw1eWw8FzmsPDj5rDwa+ew8O9DsPB2RLDw/kSw8IVFGfGd4xnxI+QZ8ajkGfEt5Rnxs+UZ8TjmGfG95hnxQ+cZ8cjnGfFN6Bnx0+gZ8VjpGfF4Nxnx/TcZ8Qg5GfGNORnxfUQZ8QNFGfGIRYLxq+OC8S/kgvGz5ILxN+WC8bvlgvE/5oLxwuaC8UbngvHK54LxTuiC8dLogvFW6YLxHjeC8aI3gvEmOILxqTiC8S05gvGxOYLxNTqC8YJE6/GS4+vxFOTr8Zbk6/EY5evxmuXr8Rzm6/Ge5uvxIOfr8aLn6/Ek6Ovxpujr8Sjp6/Gq6evx1Dbr8VY36/HYN+vxWjjr8dw46/FeOevx4Dnr8WI66/EHRFTy+uNU8nrkVPL65FTyeuVU8vrlVPJ65lTy+uZU8nrnVPL751Tye+hU8vvoVPJ76VTyii1U8gouVPKMNVTyjDZU8g03VPKNN1TyDThU8o04VPINOVTyjTlU8g06VPKNOlTyj0O98gbkvfKF5L3yBOW98oLlvfIB5r3ygOa98v/mvfJ9573y/Oe98nvovfL66L3yeOm98vfpvfJ26r3y9eq98i4HvfKtB73yLAi98qoIvfKoCb3yTy298s0tvfJMLr3yyy698sgvvfJHML3yOzW98jg2vfK3Nr3yNje98rU3vfIzOL3ysji98jE5vfKwOb3yLjq98q06JvNq5Cbz5uQm82TlJvPg5SbzXuYm89rmJvNY5ybz1Ocm81LoJvPO6CbzTOkm88jpJvNG6ibzwuom80DrJvMUBybzkgcm8w4IJvOMCCbzCAkm84YJJvMCCibzgAom8yotJvOoLSbzJC4m86IuJvMeLybznC8m8xgwJvN+NCbz+jQm83g1JvP0NSbzcjYm8+42JvNsNybz6Dcm82Y4JvPiOCbzYDkm89w5JvNaOibz1jqP83Tkj/Pw5I/zbOWP8+jlj/Nj5o/z3+aP81vnj/PW54/zUuiP887oj/NK6Y/zxemP80Hqj/O96o/zOOuP87Trj/NAB4/zuweP8zcIj/OzCI/zLwmP86oJj/MmCo/zogqP8x0Lj/NtLY/z6S2P82Quj/PgLo/zXC+P89cvj/NTMI/zzzCP80sxj/PGMY/zQjKP87Uzj/MxNI/zrTSP8yg1j/OkNY/zIDaP85s2j/MXN4/zkzeP8w84j/OKOI/zBjmP84I5j/P9OY/zeTqP8/U6j/NwO/jzWuT489Tk+PNO5fjzyOX480Lm+PO85vjzNuf487Dn+PMq6PjzpOj48x7p+POY6fjzEur484zq+PMH6/jzgev48/vr+PMnB/jzoQf48xsI+POVCPjzDwn484kJ+PMDCvjzfQr48/cK+PNxC/jzSS3488Mt+PM9Lvjzty748zEv+POrL/jzJTD4858w+PMZMfjzlDH48w4y+POIMvjzAjP483wz+PP2M/jzcDT48+o0+PNkNfjz3jX481g2+PPSNvjzTDf488Y3+PNAOPjzujj48zQ5+POuOfjzKDr486I6+PMcO/jzljth9GXkYfTe5GH0VuVh9M/lYfRI5mH0weZh9DrnYfSz52H0K+hh9KToYfQd6WH0lulh9A/qYfSH6mH0AOth9HnrYfTy62H0a+xh9NgGYfRQB2H0yQdh9EIIYfS7CGH0NAlh9K0JYfQlCmH0ngph9BcLYfSQC2H0CQxh9BEtYfSKLWH0Ay5h9HsuYfT0LmH0bS9h9OYvYfRfMGH01zBh9FAxYfTJMWH0QjJh9LsyYfQzM2H0rDNh9CU0YfSeNGH0FzVh9I81YfQINmH0gTZh9Po2YfRzN2H06zdh9GQ4YfTdOGH0Vjlh9M85YfRHOmH0wDph9Dk7YfSyO8r0cOTK9OfkyvRf5cr01uXK9E7myvTG5sr0PefK9LXnyvQs6Mr0pOjK9BzpyvST6cr0C+rK9ILqyvT66sr0cuvK9OnryvRh7Mr02OzK9IoGyvQCB8r0egfK9PEHyvRpCMr04AjK9FgJyvTQCcr0RwrK9L8KyvQ2C8r0rgvK9CYMyvTaLMr0US3K9MktyvRBLsr0uC7K9DAvyvSnL8r0HzDK9JcwyvQOMcr0hjHK9P0xyvR1Msr07TLK9GQzyvTcM8r0UzTK9Ms0yvRDNcr0ujXK9DI2yvSpNsr0ITfK9Jk3yvQQOMr0iDjK9P84yvR3Ocr07znK9GY6yvTeOsr0VTvK9M07M/V65DP18OQz9WflM/Xd5TP1VOYz9crmM/VA5zP1t+cz9S3oM/Wk6DP1Gukz9ZHpM/UH6jP1feoz9fTqM/Vq6zP14esz9VfsM/XO7DP1PwYz9bUGM/UsBzP1ogcz9RgIM/WPCDP1BQkz9XwJM/XyCTP1aAoz9d8KM/VVCzP1zAsz9UIMM/W5DDP1pCwz9RotM/WQLTP1By4z9X0uM/X0LjP1ai8z9eEvM/VXMDP1zTAz9UQxM/W6MTP1MTIz9acyM/UeMzP1lDMz9Qo0M/WBNDP19zQz9W41M/XkNTP1WjYz9dE2M/VHNzP1vjcz9TQ4M/WrODP1ITkz9Zc5M/UOOjP1hDoz9fs6M/VxOzP16Duc9YTknPX55Jz1b+Wc9eTlnPVZ5pz1zuac9UTnnPW555z1Luic9aTonPUZ6Zz1jumc9QPqnPV56pz17uqc9WPrnPXY65z1Tuyc9cPsnPX0BZz1agac9d8GnPVUB5z1yQec9T8InPW0CJz1KQmc9Z8JnPUUCpz1iQqc9f4KnPV0C5z16Quc9V4MnPXTDJz1byyc9eQsnPVZLZz1zi2c9UQunPW5Lpz1Li+c9aMvnPUZMJz1jjCc9QMxnPV4MZz17jGc9WMynPXYMpz1TjOc9cMznPU4NJz1rTSc9SM1nPWYNZz1DTac9YI2nPX4Npz1bTec9eI3nPVXOJz1zTic9UI5nPW3OZz1LTqc9aI6nPUXO5z1jDsF9rLkBfYm5QX2m+UF9g/mBfaE5gX2+OYF9m3nBfbh5wX2VugF9sroBfY/6QX2s+kF9ijqBfac6gX2EesF9oXrBfb66wX2buwF9uPsBfbrBQX2XwYF9tQGBfZIBwX2vQcF9jEIBfamCAX2GgkF9o8JBfYDCgX2eAoF9uwKBfZhCwX21QsF9koMBfa+DAX2wBEF9pksBfYOLQX2gi0F9vctBfZrLgX24C4F9lUvBfbJLwX2PjAF9rIwBfYnMQX2mzEF9hAyBfaEMgX2+TIF9m0zBfbiMwX2VjQF9ss0BfY/NQX2tDUF9ig2BfadNgX2ETcF9oY3Bfb6NwX2bzgF9uM4BfZYOQX2zDkF9kE6Bfa1OgX2KjsF9p47bva75G72L+Vu9qLlbvYV5m72ieZu9vzmbvZw52724+du9lbobvbK6G72Pelu9rDpbvYk6m72l+pu9gvrbvZ+62728etu9mXsbvbY7G72TO1u9hYGbvaJBm72/AZu9nAHbvbjB272Vwhu9soIbvY9CW72sQlu9iQKbvaYCm72Cwtu9n4LbvbyC272ZQxu9tgMbvZMDW72WhFu9s4RbvZBEm72ZSxu9tksbvZMLW72wC1u9jMubvamLm72Gi9u9o0vbvYAMG72dDBu9ucwbvZbMW72zjFu9kEybva1Mm72KDNu9pwzbvYPNG72gjRu9vY0bvZpNW723DVu9lA2bvbDNm72Nzdu9qo3bvYdOG72kThu9gQ5bvZ4OW726zlu9l46bvbSOm72RTvX9sXk1/Y35df2qeXX9hvm1/aO5tf2AOfX9nLn1/bl59f2V+jX9sno1/Y76df2runX9iDq1/aS6tf2BevX9nfr1/bp69f2W+zX9s7s1/ZA7df2su3X9iXu1/bOBdf2QAbX9rIG1/YlB9f2lwfX9gkI1/Z7CNf27gjX9mAJ1/bSCdf2RQrX9rcK1/YpC9f2mwvX9g4M1/aADNf28gzX9mUN1/ZpEdf22xHX9k4S1/alLNf2Fy3X9okt1/b7Ldf2bi7X9uAu1/ZSL9f2xS/X9jcw1/apMNf2GzHX9o4x1/YAMtf2cjLX9uUy1/ZXM9f2yTPX9js01/auNNf2IDXX9pI11/YFNtf2dzbX9uk21/ZbN9f2zjfX9kA41/ayONf2JTnX9pc51/YJOtf2ezrX9u46QPfx5ED3YuVA99TlQPdF5kD3t+ZA9yjnQPea50D3DOhA933oQPfv6ED3YOlA99LpQPdD6kD3tepA9ybrQPeY60D3CuxA93vsQPft7ED3Xu1A99DtQPdB7kD3s+5A9yXvQPeW70D3xAVA9zYGQPenBkD3GQdA94sHQPf8B0D3bghA998IQPdRCUD3wglA9zQKQPemCkD3FwtA94kLQPf6C0D3bAxA990MQPdPDUD3wQ1A900RQPe/EUD3MBJA96ISQPfOLED3QC1A97EtQPcjLkD3lC5A9wYvQPd3L0D36S9A91swQPfMMED3PjFA968xQPchMkD3kjJA9wQzQPd2M0D35zNA91k0QPfKNED3PDVA9601QPcfNkD3kDZA9wI3QPd0N0D35TdA91c4QPfIOED3OjlA96s5QPcdOkD3jzqp96vkqfcc5an3jeWp9/7lqfdv5qn33+ap91DnqffB56n3Muip96PoqfcU6an3hemp9/Xpqfdm6qn31+qp90jrqfe566n3Kuyp95rsqfcL7an3fO2p9+3tqfde7qn3z+6p90Dvqfew76n3SgWp97sFqfcsBqn3nQap9w4Hqfd+B6n37wep92AIqffRCKn3Qgmp97MJqfckCqn3lAqp9wULqfd2C6n35wup91gMqffJDKn3Og2p96oNqfcxEan3ohGp9xMSqfeEEqn3aC2p99ktqfdKLqn3ui6p9ysvqfecL6n3DTCp934wqffvMKn3XzGp99AxqfdBMqn3sjKp9yMzqfeUM6n3BTSp93U0qffmNKn3VzWp98g1qfc5Nqn3qjap9xs3qfeLN6n3/Dep9204qffeOKn3Tzmp98A5qfcxOqn3zUAS+LTkEvgk5RL4lOUS+ATmEvh05hL44+YS+FPnEvjD5xL4M+gS+KPoEvgS6RL4gukS+PLpEvhi6hL40uoS+EHrEvix6xL4IewS+JHsEvgB7RL4cO0S+ODtEvhQ7hL4wO4S+DDvEvif7xL4D/AS+HYFEvjlBRL4VQYS+MUGEvg1BxL4pQcS+BQIEviECBL49AgS+GQJEvjUCRL4QwoS+LMKEvgjCxL4kwsS+AMMEvhyDBL44gwS+FINEviwERL4IBIS+JASEviDLhL48y4S+GIvEvjSLxL4QjAS+LIwEvgiMRL4kTES+AEyEvhxMhL44TIS+FEzEvjAMxL4MDQS+KA0EvgQNRL4gDUS+O81EvhfNhL4zzYS+D83EvivNxL4HjgS+I44Evj+OBL4bjkS+N45e/jg5Hv4T+V7+L7le/gt5nv4nOZ7+Avne/h653v46ed7+Fjoe/jI6Hv4N+l7+Kbpe/gV6nv4hOp7+PPqe/hi63v40et7+EDse/iw7Hv4H+17+I7te/j97Xv4bO57+Nvue/hK73v4ue97+Cjwe/j+BHv4bQV7+NwFe/hLBnv4ugZ7+CkHe/iYB3v4CAh7+HcIe/jmCHv4VQl7+MQJe/gzCnv4ogp7+BELe/iAC3v48At7+F8Me/jODHv4PQ17+KwNe/iUEXv4AxJ7+HISe/jhEnv4hy97+PYve/hlMHv41DB7+EMxe/iyMXv4ITJ7+JAye/gAM3v4bzN7+N4ze/hNNHv4vDR7+Cs1e/iaNXv4CTZ7+Hg2e/joNnv4Vzd7+MY3e/g1OHv4pDh7+BM5e/iCOeT4nOTk+Arl5Ph55eT45+Xk+FXm5PjE5uT4Mufk+KHn5PgP6OT4fujk+Ozo5Pha6eT4yenk+Dfq5Pim6uT4FOvk+IPr5Pjx6+T4X+zk+M7s5Pg87eT4q+3k+Bnu5PiI7uT49u7k+GTv5PjT7+T4QfDk+PYE5PhkBeT40wXk+EEG5PiwBuT4Hgfk+I0H5Pj7B+T4aQjk+NgI5PhGCeT4tQnk+CMK5PiSCuT4AAvk+G4L5PjdC+T4Swzk+LoM5PgoDeT4lw3k+AUO5Ph4EeT45xHk+FUS5PjEEuT4MhPk+Bkw5PiHMOT49jDk+GQx5PjTMeT4QTLk+K8y5PgeM+T4jDPk+Psz5PhpNOT42DTk+EY15Pi0NeT4Izbk+JE25PgAN+T4bjfk+N035PhLOOT4uTjk+KpFTflZ5E35xuRN+TTlTfmi5U35EOZN+X7mTfnr5k35WedN+cfnTfk16E35ouhN+RDpTfl+6U357OlN+VnqTfnH6k35NetN+aPrTfkQ7E35fuxN+ezsTfla7U35x+1N+TXuTfmj7k35Ee9N+X7vTfns7035WvBN+e4ETflcBU35ygVN+TcGTfmlBk35EwdN+YEHTfnuB035XAhN+coITfk4CU35pglN+RMKTfmBCk357wpN+V0LTfnKC035OAxN+aYMTfkUDU35gQ1N+e8NTfldDk35yw5N+V0RTfnLEU35ORJN+aYSTfkUE035zi9N+TwwTfmpME35FzFN+YUxTfnzMU35YDJN+c4yTfk8M035qjNN+Rc0TfmFNE358zRN+WE1TfnONU35PDZN+Rg3TfmFN0358zdN+WE4TfnPOLb5XeO2+crjtvk45Lb5peS2+RLltvmA5bb57eW2+VvmtvnI5rb5Nee2+aPntvkQ6Lb5fui2+evotvlZ6bb5xum2+TPqtvmh6rb5Duu2+Xzrtvnp67b5V+y2+cTstvkx7bb5n+22+Qzutvl67rb55+62+VXvtvnC77b5L/C2+Z3wtvm0BLb5IQW2+Y4Ftvn8Bbb5aQa2+dcGtvlEB7b5sge2+R8ItvmMCLb5+gi2+WcJtvnVCbb5Qgq2+bAKtvkdC7b5igu2+fgLtvllDLb50wy2+UANtvmuDbb5Gw62+YgOtvn2Drb5Yw+2+fQRtvlhErb5zxK2+TwTtvm6MLb5KDG2+ZUxtvkCMrb5cDK2+d0ytvlLM7b5uDO2+SY0tvmTNLb5ADW2+W41tvmRN7b5/je2+Ww4H/qv4h/6HOMf+onjH/r24x/6Y+Qf+s/kH/o85R/6qeUf+hbmH/qC5h/67+Yf+lznH/rJ5x/6Negf+qLoH/oP6R/6fOkf+ujpH/pV6h/6wuof+i/rH/qb6x/6COwf+nXsH/ri7B/6T+0f+rvtH/oo7h/6le4f+gLvH/pu7x/62+8f+kjwH/q18B/6GQUf+oYFH/rzBR/6XwYf+swGH/o5Bx/6pgcf+hIIH/p/CB/67Agf+lkJH/rGCR/6Mgof+p8KH/oMCx/6eQsf+uULH/pSDB/6vwwf+iwNH/qYDR/6BQ4f+nIOH/rfDh/6Sw8f+rgPH/qxEh/6HhMf+osTH/rcMB/6SDEf+rUxH/oiMh/6jzIf+vsyH/poMx/61TMf+kI0H/quNB/6qDcf+hQ4H/qBOIj6cOKI+t3iiPpJ44j6teOI+iHkiPqN5Ij6+eSI+mXliPrR5Yj6PeaI+qrmiPoW54j6gueI+u7niPpa6Ij6xuiI+jLpiPqe6Yj6CuqI+nbqiPrj6oj6T+uI+rvriPon7Ij6k+yI+v/siPpr7Yj61+2I+kPuiPqw7oj6HO+I+ojviPr074j6YPCI+szwiPoRBYj6fQWI+uoFiPpWBoj6wgaI+i4HiPqaB4j6BgiI+nIIiPreCIj6SgmI+rYJiPojCoj6jwqI+vsKiPpnC4j60wuI+j8MiPqrDIj6Fw2I+oMNiPrwDYj6XA6I+sgOiPo0D4j6oA+I+gETiPptE4j6aTGI+q0yiPoZM4j6hTOI+vEziPpdNIj6yjSI+r438fpR4vH6veLx+inj8fqV4/H6AOTx+mzk8frY5PH6ROXx+q/l8fob5vH6h+bx+vPm8fpf5/H6yufx+jbo8fqi6PH6Dunx+nrp8frl6fH6Uerx+r3q8fop6/H6lOvx+gDs8fps7PH62Ozx+kTt8fqv7fH6G+7x+ofu8frz7vH6X+/x+srv8fo28PH6ovDx+g7x8fpDBfH6rwXx+hsG8fqHBvH68gbx+l4H8frKB/H6Ngjx+qII8foNCfH6eQnx+uUJ8fpRCvH6vQrx+igL8fqUC/H6AAzx+mwM8frXDPH6Qw3x+q8N8fobDvH6hw7x+vIO8fpeD/H6yg/x+igT8fooM/H6lDPx+v8z8fprNPH61zTx+kM18fpeN/H6yTda+zLiWvue4lr7CeNa+3XjWvvg41r7S+Ra+7fkWvsi5Vr7juVa+/nlWvtl5lr70OZa+zznWvun51r7E+ha+37oWvvq6Fr7Vela+8DpWvss6lr7l+pa+wPrWvtu61r72uta+0XsWvux7Fr7HO1a+4jtWvvz7Vr7X+5a+8ruWvs171r7oe9a+wzwWvt48Fr74/Ba+0/xWvt1BVr74AVa+0wGWvu3Blr7Iwda+44HWvv6B1r7ZQha+9EIWvs8CVr7qAla+xMKWvt/Clr76gpa+1ULWvvBC1r7LAxa+5gMWvsDDVr7bw1a+9oNWvtGDlr7sQ5a+x0PWvuID1r7DTRa+1A1WvvVN8P79eHD+1/iw/vK4sP7NePD+6Djw/sL5MP7duTD++Dkw/tL5cP7tuXD+yHmw/uM5sP79+bD+2Hnw/vM58P7N+jD+6Low/sN6cP7d+nD++Lpw/tN6sP7uOrD+yPrw/uO68P7+OvD+2Psw/vO7MP7Oe3D+6Ttw/sP7sP7ee7D++Tuw/tP78P7uu/D+yXww/uP8MP7+vDD+2Xxw/ttBcP72AXD+0IGw/utBsP7GAfD+4MHw/vuB8P7WAjD+8MIw/suCcP7mQnD+wQKw/tvCsP72QrD+0QLw/uvC8P7GgzD+4UMw/vwDMP7Wg3D+8UNw/swDsP7mw7D+wYPw/txD8P7bT8s/GzhLPzW4Sz8QeIs/KviLPwW4yz8gOMs/OvjLPxV5Cz8wOQs/CrlLPyV5Sz8/+Us/GrmLPzU5iz8P+cs/KnnLPwU6Cz8fugs/OnoLPxT6Sz8vuks/CjqLPyT6iz8/eos/GjrLPzS6yz8Pews/KfsLPwS7Sz8fO0s/OftLPxR7iz8vO4s/CbvLPyR7yz8++8s/GbwLPzQ8Cz8O/Es/KXxLPwzBSz8ngUs/AgGLPxzBiz83QYs/EgHLPyyByz8HQgs/IcILPzyCCz8XAks/McJLPwxCiz8nAos/AYLLPxxCyz83Ass/EYMLPyxDCz8Gw0s/IYNLPzwDSz8Ww4s/MUOLPwwDyz8zi4s/HgwLPyfOSz8Cjos/HQ6LPyePpX8TuGV/Ljhlfwi4pX8jOKV/Pbilfxh45X8y+OV/DXklfyf5JX8CeWV/HTllfze5ZX8SOaV/LLmlfwc55X8h+eV/PHnlfxb6JX8xeiV/C/plfyZ6ZX8BOqV/G7qlfzY6pX8QuuV/KzrlfwX7JX8geyV/OvslfxV7ZX8v+2V/CrulfyU7pX8/u6V/GjvlfzS75X8PfCV/KfwlfwR8ZX8e/GV/OXxlfxlBZX8zwWV/DkGlfyjBpX8DQeV/HgHlfziB5X8TAiV/LYIlfwgCZX8igmV/PUJlfxfCpX8yQqV/DMLlfydC5X8CAyV/HIMlfzcDJX8Rg2V/LANlfwbDpX8hQ6V/O8OlfxZD5X8oS2V/AwulfzgLpX8Si+V/LQvlfzzMJX8XTGV/Cw3lfyWN5X8ADiV/D85lfypOf78MOH+/Jrh/vwE4v78beL+/Nfi/vxB4/78q+P+/BXk/vx/5P786eT+/FPl/vy85f78Jub+/JDm/vz65v78ZOf+/M7n/vw46P78ouj+/Azp/vx16f783+n+/Enq/vyz6v78Hev+/Ifr/vzx6/78W+z+/MTs/vwu7f78mO3+/ALu/vxs7v781u7+/EDv/vyq7/78FPD+/H3w/vzn8P78UfH+/Lvx/vwl8v78LAX+/JUF/vz/Bf78aQb+/NMG/vw9B/78pwf+/BEI/vx7CP785Aj+/E4J/vy4Cf78Igr+/IwK/vz2Cv78YAv+/MoL/vw0DP78nQz+/AcN/vxxDf782w3+/EUO/vyvDv78GQ/+/GUq/vzPKv78OSv+/KMr/vwMLP78+jX+/GQ2/vzNNv78Nzf+/KE3/vwLOP78dTj+/N84/vxJOWf9qeBn/RLhZ/184Wf95eFn/U/iZ/244mf9IuNn/YzjZ/3142f9X+Rn/cjkZ/0y5Wf9m+Vn/QXmZ/1v5mf92OZn/ULnZ/2r52f9Fehn/X7oZ/3o6Gf9Uuln/bvpZ/0l6mf9jupn/fjqZ/1h62f9y+tn/TXsZ/2e7Gf9CO1n/XHtZ/3b7Wf9RO5n/a7uZ/0Y72f9ge9n/evvZ/1U8Gf9vvBn/SfxZ/2R8Wf9+/Fn/fMEZ/1cBWf9xgVn/TAGZ/2ZBmf9Awdn/WwHZ/3WB2f9Pwhn/akIZ/0TCWf9fAln/eYJZ/1PCmf9uQpn/SILZ/2MC2f99gtn/V8MZ/3JDGf9Mg1n/ZwNZ/0FDmf9bw5n/dkOZ/1CD2f9PSln/acpZ/0QKmf9TStn/W82Z/3ZNmf9Qzdn/aw3Z/0WOGf9fzhn/ek4Z/1SOdD9qeDQ/RLh0P184dD95eHQ/U/i0P244tD9IuPQ/Yzj0P3149D9X+TQ/cjk0P0y5dD9m+XQ/QXm0P1v5tD92ObQ/ULn0P2r59D9FejQ/X7o0P3o6ND9UunQ/bvp0P0l6tD9jurQ/fjq0P1h69D9y+vQ/TXs0P2e7ND9CO3Q/XHt0P3b7dD9RO7Q/a7u0P0Y79D9ge/Q/evv0P1U8ND9vvDQ/Sfx0P2R8dD9+/HQ/fME0P1cBdD9xgXQ/TAG0P2ZBtD9AwfQ/WwH0P3WB9D9PwjQ/akI0P0TCdD9fAnQ/eYJ0P1PCtD9uQrQ/SIL0P2MC9D99gvQ/V8M0P3JDND9Mg3Q/ZwN0P0FDtD9bw7Q/dkO0P3UKND9PSnQ/QMv0P0GNtD9bzbQ/dk20P1DN9D9rDfQ/RY40P1/OND96TjQ/SY60P2POtD9+To5/ovgOf714Dn+XuE5/sfhOf4w4jn+muI5/gPjOf5s4zn+1eM5/j/kOf6o5Dn+EeU5/nvlOf7k5Tn+TeY5/rbmOf4g5zn+iec5/vLnOf5b6Dn+xeg5/i7pOf6X6Tn+AOo5/mrqOf7T6jn+POs5/qXrOf4P7Dn+eOw5/uHsOf5L7Tn+tO05/h3uOf6G7jn+8O45/lnvOf7C7zn+K/A5/pXwOf7+8Dn+uwQ5/iQFOf6NBTn+9gU5/mAGOf7JBjn+Mgc5/psHOf4FCDn+bgg5/tcIOf5ACTn+qgk5/hMKOf58Cjn+5Qo5/k8LOf64Czn+IQw5/osMOf70DDn+XQ05/sYNOf4wDjn+mQ45/gIPOf6AKDn+6ig5/lMpOf5+Lzn+5y85/kA1Of6pNTn+EjY5/ns2Of7lNjn+Tjc5/rc3Of4gODn+ijg5/ms7ov714KL+XuGi/sfhov4w4qL+muKi/gPjov5s46L+1eOi/j/kov6o5KL+EeWi/nvlov7k5aL+Teai/rbmov4g56L+ieei/vLnov5b6KL+xeii/i7pov6X6aL+AOqi/mrqov7T6qL+POui/qXrov4P7KL+eOyi/uHsov5L7aL+tO2i/h3uov6G7qL+8O6i/lnvov7C76L+K/Ci/pXwov5RBKL+uwSi/iQFov6NBaL+9gWi/mAGov7JBqL+Mgei/psHov4FCKL+bgii/tcIov5ACaL+qgmi/hMKov58CqL+5Qqi/k8Lov64C6L+IQyi/osMov70DKL+XQ2i/sYNov4wDqL+mQ6i/gIPov5rD6L+Fyii/oAoov7qKKL+Uymi/gYtov5wLaL+qy6i/n4vov6MMaL+BDSi/m00ov7WNKL+QDWi/qk1ov4SNqL+ezai/uU2ov5ON6L+tzei/ms7C//X4Av/QOEL/6nhC/8S4gv/e+IL/+TiC/9N4wv/tuML/x/kC/+I5Av/8eQL/1rlC//D5Qv/LOYL/5XmC//+5gv/Z+cL/9DnC/856Av/oegL/wrpC/9z6Qv/3OkL/0XqC/+u6gv/F+sL/4DrC//p6wv/UuwL/7vsC/8k7Qv/je0L//btC/9f7gv/GgQL/4MEC//rBAv/VAUL/70FC/8mBgv/jwYL//gGC/9hBwv/ygcL/zMIC/+cCAv/BQkL/24JC//XCQv/QAoL/6kKC/8SCwv/ewsL/+QLC/9NDAv/tgwL/x8NC/+IDQv/8Q0L/1kOC//CDgv/Kw8L/5QPC//FJwv/LigL/5coC/8AKQv/DCsL/3UrC//eKwv/RywL/7AsC/8ZLQv/gi0L/70uC/8mLwv/jy8L/xE0C/96NAv/TDUL/7U1C/8eNgv/hzZ0/27gdP/X4HT/QOF0/6nhdP8S4nT/e+J0/+TidP9N43T/tuN0/x/kdP+I5HT/8eR0/1rldP/D5XT/LOZ0/5XmdP/+5nT/Z+d0/9DndP856HT/oeh0/wrpdP9z6XT/3Ol0/0XqdP+u6nT/F+t0/4DrdP/p63T/Uux0/7vsdP8k7XT/je10//btdP+xA3T/GgR0/4MEdP/rBHT/VAV0/70FdP8mBnT/jwZ0//gGdP9hB3T/ygd0/zMIdP+cCHT/BQl0/24JdP/XCXT/QAp0/6kKdP8SC3T/ewt0/+QLdP9NDHT/tgx0/x8NdP+IDXT/8Q10/1kOdP/CDnT/Kw90/5QPdP/9D3T/XCd0/8UndP8uKHT/lyh0/wwrdP91K3T/3it0/0csdP+wLHT/GS10/4ItdP+9LnT/Ji90/48vdP9AM3T/qDN0/xE03f/X4N3/QOHd/6nh3f8S4t3/e+Ld/+Ti3f9N493/tuPd/x/k3f+I5N3/8eTd/1rl3f/D5d3/LObd/5Xm3f/+5t3/Z+fd/9Dn3f856N3/oejd/wrp3f9z6d3/3Ond/0Xq3f+u6t3/F+vd/4Dr3f/p693/Uuzd/7vs3f+xA93/GgTd/4ME3f/rBN3/VAXd/70F3f8mBt3/jwbd//gG3f9hB93/ygfd/zMI3f+cCN3/BQnd/24J3f/XCd3/QArd/6kK3f8SC93/ewvd/+QL3f9NDN3/tgzd/x8N3f+IDd3/8Q3d/1kO3f/CDt3/Kw/d/5QP3f/9D93/ZhDd/1wn3f/FJ93/Lijd/6Mq3f8MK93/dSvd/94r3f9HLN3/sCzd/xkt3f+CLd3/vS5GANfgRgBA4UYAqeFGABLiRgB74kYA5OJGAE3jRgC240YAH+RGAIjkRgDx5EYAWuVGAMPlRgAs5kYAleZGAP7mRgBn50YA0OdGADnoRgCh6EYACulGAHPpRgDc6UYARepGAK7qRgAX60YAgOtGAOnrRgBS7EYAsQNGABoERgCDBEYA6wRGAFQFRgC9BUYAJgZGAI8GRgD4BkYAYQdGAMoHRgAzCEYAnAhGAAUJRgBuCUYA1wlGAEAKRgCpCkYAEgtGAHsLRgDkC0YATQxGALYMRgAfDUYAiA1GAPENRgBZDkYAwg5GACsPRgCUD0YA/Q9GAGYQRgDPEEYA8yZGAFwnRgDFJ0YALihGAKMqRgAMK0YAdStGAN4rRgBHLEYAsCxGABktRgCCLUYA6y1GACYvRgCPL0YA+C9GAGEwRgAFMq8AQOGvAKnhrwAS4q8Ae+KvAOTirwBN468AtuOvAB/krwCI5K8A8eSvAFrlrwDD5a8ALOavAJXmrwD+5q8AZ+evANDnrwA56K8AoeivAArprwBz6a8A3OmvAEXqrwCu6q8AF+uvAIDrrwDp668AUuyvALEDrwAaBK8AgwSvAOsErwBUBa8AvQWvACYGrwCPBq8A+AavAGEHrwDKB68AMwivAJwIrwAFCa8AbgmvANcJrwBACq8AqQqvABILrwB7C68A5AuvAE0MrwC2DK8AHw2vAIgNrwDxDa8AWQ6vAMIOrwArD68AlA+vAP0PrwBmEK8AzxCvADgRrwCKJq8A8yavAFwnrwDFJ68AlyivAAwrrwB1K68A3iuvAEcsrwCwLK8AGS2vAIItrwDrLa8ABTIYAcfhGAEw4hgBmuIYAQPjGAFs4xgB1eMYAT/kGAGo5BgBEeUYAXvlGAHk5RgBTeYYAbbmGAEg5xgBiecYAfLnGAFb6BgBxegYAS7pGAGX6RgBAOoYAWrqGAHT6hgBPOsYAaXrGAEP7BgB6AMYAVEEGAG7BBgBJAUYAY0FGAH2BRgBYAYYAckGGAEyBxgBmwcYAQUIGAFuCBgB1wgYAUAJGAGqCRgBEwoYAXwKGAHlChgBTwsYAbgLGAEhDBgBiwwYAfQMGAFdDRgBxg0YATAOGAGZDhgBAg8YAWsPGAHVDxgBPhAYAacQGAEQERgBehEYAeMRGAFyJhgB2yYYAa4nGAEXKBgByysYATQsGAGdLBgBBi0YAXAtGAHZLYEBMOKBAZrigQED44EBbOOBAdXjgQE/5IEBqOSBARHlgQF75YEB5OWBAU3mgQG25oEBIOeBAYnngQHy54EBW+iBAcXogQEu6YEBl+mBAQDqgQFq6oEB0+qBATzrgQGl64EB6AOBAVEEgQG7BIEBJAWBAY0FgQH2BYEBYAaBAckGgQEyB4EBmweBAQUIgQFuCIEB1wiBAUAJgQGqCYEBEwqBAXwKgQHlCoEBTwuBAbgLgQEhDIEBiwyBAfQMgQFdDYEBxg2BATAOgQGZDoEBAg+BAWsPgQHVD4EBPhCBAacQgQEQEYEBehGBAeMRgQFMEoEBCSaBAXImgQGuJ4EBFyiBAZ0sgQEGLYEBcC2BAdkt6gHH4eoBMOLqAZri6gED4+oBbOPqAdXj6gE/5OoBqOTqARHl6gF75eoB5OXqAU3m6gG25uoBIOfqAYnn6gHy5+oBW+jqAcXo6gEu6eoBl+nqAQDq6gFq6uoB0+rqATzr6gGB/OoB6/zqAVT96gG9/eoB+f7qAWL/6gFDAuoBrALqARUD6gF/A+oB6APqAVEE6gG7BOoBJAXqAY0F6gH2BeoBYAbqAckG6gEyB+oBmwfqAQUI6gFuCOoB1wjqAUAJ6gGqCeoBEwrqAXwK6gHlCuoBTwvqAbgL6gEhDOoBiwzqAfQM6gFdDeoBxg3qATAO6gGZDuoBAg/qAWsP6gHVD+oBPhDqAacQ6gEQEeoBehHqAeMR6gFMEuoBtRLqAaAl6gEJJuoBRSfqAa4n6gEXKOoBBi3qAXAt6gHZLeoBQi5TAuXhUwJP4lMCuOJTAiLjUwKM41MC9eNTAl/kUwLI5FMCMuVTApvlUwIF5lMCb+ZTAtjmUwJC51MCq+dTAhXoUwJ+6FMC6OhTAlLpUwKO6lMCSvxTArP8UwId/VMCh/1TAvD9UwJa/lMCw/5TAi3/UwKW/1MCAABTAmoAUwIQAlMCeQJTAuMCUwJNA1MCtgNTAiAEUwKJBFMC8wRTAlwFUwLGBVMCMAZTApkGUwIDB1MCbAdTAtYHUwI/CFMCqQhTAhMJUwJ8CVMC5glTAk8KUwK5ClMCIgtTAowLUwL2C1MCXwxTAskMUwIyDVMCnA1TAgUOUwJvDlMC2Q5TAkIPUwKsD1MCFRBTAn8QUwLoEFMCUhFTArwRUwIlElMCjxJTAvgSUwItJ1MClydTAgAoUwJdLVMCxi28AgTivAJt4rwC1+K8AkHjvAKr47wCFeS8An/kvALp5LwCU+W8ArzlvAIm5rwCkOa8AvrmvAJk57wCzue8AjjovAKi6LwCDOm8Aqj7vAIS/LwCfPy8Aub8vAJQ/bwCuv28AiT+vAKN/rwC9/68AmH/vALL/7wCNQC8Ap8AvAIJAbwCcwG8AtwBvAJGArwCsAK8AhoDvAKEA7wC7gO8AlgEvALCBLwCLAW8ApUFvAL/BbwCaQa8AtMGvAI9B7wCpwe8AhEIvAJ7CLwC5Ai8Ak4JvAK4CbwCIgq8AowKvAL2CrwCYAu8AsoLvAI0DLwCnQy8AgcNvAJxDbwC2w28AkUOvAKvDrwCGQ+8AoMPvALsD7wCVhC8AsAQvAIqEbwClBG8Av4RvAJoErwC0hK8AjwTvAI6H7wCpB+8AhYnvAK0LbwCmTC8AgMxJQOl3yUDeeAlA7jhJQMi4iUDjOIlA/biJQNh4yUDy+MlAzXkJQOf5CUDCeUlA3TlJQPe5SUDSOYlA7LmJQMc5yUDh+clA/HnJQNb6CUDxeglAwb7JQNw+yUD2vslA0T8JQOu/CUDGf0lA4P9JQPt/SUDV/4lA8H+JQMs/yUDlv8lAwAAJQNqACUD1AAlAz8BJQOpASUDEwIlA30CJQPnAiUDUgMlA7wDJQMmBCUDkAQlA/oEJQNlBSUDzwUlAzkGJQOjBiUDDQclA3gHJQPiByUDTAglA7YIJQMgCSUDigklA/UJJQNfCiUDyQolAzMLJQOdCyUDCAwlA3IMJQPcDCUDRg0lA7ANJQMbDiUDhQ4lA+8OJQNZDyUDww8lAy4QJQOYECUDAhElA2wRJQPWESUDQRIlA6sSJQMVEyUDfxMlA0geJQMdHyUDhx8lA5QmJQP+JiUDHzAlA4kwJQPzMCUDXTGOA6XfjgPj4I4DTuGOA4zijgP24o4DYeOOA8vjjgM15I4Dn+SOAwnljgN05Y4D3uWOA0jmjgOy5o4DHOeOA4fnjgPx544DBvuOA3D7jgPa+44DRPyOA678jgMZ/Y4Dg/2OA+39jgNX/o4Dwf6OAyz/jgOW/44DAACOA2oAjgPUAI4DPwGOA6kBjgMTAo4DfQKOA+cCjgNSA44DvAOOAyYEjgOQBI4D+gSOA2UFjgPPBY4DOQaOA6MGjgMNB44DeAeOA+IHjgNMCI4DtgiOAyAJjgOKCY4D9QmOA18KjgPJCo4DMwuOA50LjgMIDI4DcgyOA9wMjgNGDY4DsA2OAxsOjgOFDo4D7w6OA1kPjgPDD44DLhCOA5gQjgMCEY4DbBGOA9YRjgNBEo4DqxKOAxUTjgN/E44DSB6OA7IejgOHH44DlCaOA/4mjgMRKY4DDC73A57e9wMJ3/cDdN/3A8ri9wM14/cDoOP3A3bk9wPg5PcDS+X3A7bl9wMh5vcD9+b3A2Hn9wM36PcDk/r3A/769wNp+/cD1Pv3Az/89wOp/PcDFP33A3/99wPq/fcDVf73A8D+9wMq//cDlf/3AwAA9wNrAPcD1gD3A0AB9wOrAfcDFgL3A4EC9wPsAvcDVwP3A8ED9wMsBPcDlwT3AwIF9wNtBfcD2AX3A0IG9wOtBvcDGAf3A4MH9wPuB/cDWAj3A8MI9wMuCfcDmQn3AwQK9wNvCvcD2Qr3A0QL9wOvC/cDGgz3A4UM9wPwDPcDWg33A8UN9wMwDvcDmw73AwYP9wNxD/cD2w/3A0YQ9wOxEPcDHBH3A4cR9wPxEfcDXBL3A8cS9wMyE/cDnRP3Awse9wN2HvcD4R73A88m9wPlKPcDUCn3A7op9wP9L2AEut5gBCXfYARV42AEwONgBJbkYAQB5WAEWvpgBMX6YAQw+2AEm/tgBAb8YARx/GAE3PxgBEj9YASz/WAEHv5gBIn+YAT0/mAEX/9gBMr/YAQ2AGAEoQBgBAwBYAR3AWAE4gFgBE0CYAS4AmAEJANgBI8DYAT6A2AEZQRgBNAEYAQ7BWAEpgVgBBIGYAR9BmAE6AZgBFMHYAS+B2AEKQhgBJQIYAQACWAEawlgBNYJYARBCmAErApgBBcLYASCC2AE7gtgBFkMYATEDGAELw1gBJoNYAQFDmAEcA5gBNwOYARHD2AEsg9gBB0QYASIEGAE8xBgBKASYAQLE2AEdhNgBOETYATtHWAEWB5gBMMeYAQuH2AEtyZgBGMoYATOKGAEOilgBKUpYAQQKmAEqi5gBOwvYATCMMkEa97JBNbeyQRC38kE4OPJBLT5yQQg+skEi/rJBPb6yQRi+8kEzfvJBDn8yQSk/MkEEP3JBHv9yQTn/ckEUv7JBL7+yQQp/8kElf/JBAAAyQRrAMkE1wDJBEIByQSuAckEGQLJBIUCyQTwAskEXAPJBMcDyQQzBMkEngTJBAoFyQR1BckE4AXJBEwGyQS3BskEIwfJBI4HyQT6B8kEZQjJBNEIyQQ8CckEqAnJBBMKyQR/CskE6grJBFULyQTBC8kELAzJBJgMyQQDDckEbw3JBNoNyQRGDskEsQ7JBB0PyQSID8kE9A/JBF8QyQTLEMkEYh3JBM4dyQQ5HskEpR7JBBAfyQSfJskECifJBEwoyQS4KMkEIynJBI8pyQT6KckEZirJBLIwMgUb3jIFh94yBfPeMgVf3zIFefkyBeX5MgVR+jIFvfoyBSj7MgWU+zIFAPwyBWz8MgXY/DIFQ/0yBa/9MgUb/jIFh/4yBfP+MgVe/zIFyv8yBTYAMgWiADIFDQEyBXkBMgXlATIFUQIyBb0CMgUoAzIFlAMyBQAEMgVsBDIF2AQyBUMFMgWvBTIFGwYyBYcGMgXyBjIFXgcyBcoHMgU2CDIFoggyBQ0JMgV5CTIF5QkyBVEKMgW9CjIFKAsyBZQLMgUADDIFbAwyBdcMMgVDDTIFrw0yBRsOMgWHDjIF8g4yBV4PMgXKDzIFNhAyBQ0RMgV5ETIF5REyBUMdMgWvHTIFGx4yBYYeMgXyHjIFXh8yBYYmMgXyJjIFyicyBTUoMgWhKDIFDSkyBXkpMgXlKTIFUCoyBV4vMgU1MJsFNdybBaLcmwUO3ZsFe92bBefdmwVU3psFwN6bBSzfmwVv+ZsF3PmbBUj6mwW1+psFIfubBY37mwX6+5sFZvybBdP8mwU//ZsFrP2bBRj+mwWE/psF8f6bBV3/mwXK/5sFNgCbBaMAmwUPAZsFfAGbBegBmwVUApsFwQKbBS0DmwWaA5sFBgSbBXMEmwXfBJsFSwWbBbgFmwUkBpsFkQabBf0GmwVqB5sF1gebBUIImwWvCJsFGwmbBYgJmwX0CZsFYQqbBc0KmwU5C5sFpgubBRIMmwV/DJsF6wybBVgNmwXEDZsFMQ6bBZ0OmwUJD5sFdg+bBeIPmwUoEZsFlBGbBQASmwVtEpsF2RKbBXAdmwXdHZsFSR6bBbUemwUiH5sFVSabBcImmwUuJ5sFmyebBQcomwVzKJsF4CibBUwpmwW5KZsFJSqbBZIqmwU6LwQG49sEBlDcBAa93AQGKt0EBpbdBAYD3gQGcN4EBt3eBAah+QQGDfoEBnr6BAbn+gQGVPsEBsD7BAYt/AQGmvwEBgf9BAZz/QQG4P0EBk3+BAa6/gQGJv8EBpP/BAYAAAQGbQAEBtoABAZGAQQGswEEBiACBAaNAgQG+QIEBmYDBAbTAwQGQAQEBqwEBAYZBQQGhgUEBvMFBAZfBgQGzAYEBjkHBAamBwQGEggEBn8IBAbsCAQGWQkEBsYJBAYyCgQGnwoEBgwLBAZ5CwQG5QsEBlIMBAa/DAQGLA0EBpgNBAYFDgQGcg4EBt8OBAZLDwQG/hAEBmsRBAbYEQQGRRIEBrESBAYeEwQGixMEBvgTBAbkHAQGUR0EBr0dBAYqHgQGlx4EBgQfBAY9JgQGqSYEBhYnBAaDJwQG8CcEBlwoBAbJKAQGNikEBqMpBAYPKgQGfCoEBikvbQaI2W0G9dltBmPabQbQ2m0GPtttBqvbbQYZ3G0GhtxtBvPcbQZh3W0Gl/ltBgT6bQZy+m0G3/ptBkz7bQa6+20GJ/xtBpX8bQYC/W0Gb/1tBt39bQZK/m0GuP5tBiX/bQaT/20GAABtBm0AbQbbAG0GSAFtBrYBbQYjAm0GkQJtBv4CbQZrA20G2QNtBkYEbQa0BG0GIQVtBo4FbQb8BW0GaQZtBtcGbQZEB20GsgdtBh8IbQaMCG0G+ghtBmcJbQbVCW0GQgptBrAKbQYdC20GigttBvgLbQZlDG0G0wxtBkANbQauDW0GGw5tBogObQb2Dm0GGRFtBoYRbQb0EW0GYRJtBs8SbQY8E20GqRNtBhcUbQYRHW0Gfh1tBuwdbQZZHm0Gxh5tBjQfbQahH20GMCVtBp0lbQYLJm0GeCZtBuUmbQZTJ20GwCdtBi4obQabKG0GCSltBnYpbQbjKW0GBC9tBnIv1gbe2NYGTNnWBrrZ1gYo2tYGltrWBgTb1gZy29YG4NvWBk7c1ga83NYGK93WBvv51gZp+tYG1/rWBkX71gaz+9YGIfzWBo/81gb9/NYGa/3WBtr91gZI/tYGtv7WBiT/1gaS/9YGAADWBm4A1gbcANYGSgHWBrgB1gYmAtYGlQLWBgMD1gZxA9YG3wPWBk0E1ga7BNYGKQXWBpcF1gYFBtYGcwbWBuEG1gZQB9YGvgfWBiwI1gaaCNYGCAnWBnYJ1gbkCdYGUgrWBsAK1gYuC9YGnAvWBgsM1gZ5DNYG5wzWBlUN1gbDDdYGMQ7WBp8O1gYND9YGxhDWBjQR1gaiEdYGEBLWBn4S1gbsEtYGWhPWBsgT1gY2FNYGpBTWBhIV1gaBFdYG0BzWBj4d1gasHdYGGh7WBoke1gb3HtYGZR/WBtMf1gZBINYG/CTWBmol1gbYJdYGRibWBrQm1gYiJ9YGkCfWBv8n1gZtKNYG2yjWBkkp1ga3KdYGTi/WBrwvPwfC1z8HMdg/B6DYPwcP2T8Hftk/B+zZPwdb2j8Hyto/BxbcPweF3D8H9Nw/B2LdPwcC4z8H4OM/B0/kPwe+5D8HLOU/BwrmPwfx+T8HYPo/B8/6Pwc++z8HrPs/Bxv8PweK/D8H+fw/B2f9PwfW/T8HRf4/B7T+Pwci/z8Hkf8/BwAAPwdvAD8H3gA/B0wBPwe7AT8HKgI/B5kCPwcHAz8HdgM/B+UDPwdUBD8HwgQ/BzEFPwegBT8HDwY/B34GPwfsBj8HWwc/B8oHPwc5CD8Hpwg/BxYJPweFCT8H9Ak/B2IKPwfRCj8HQAs/B68LPwceDD8HjAw/B/sMPwdqDT8H2Q0/B0cOPwdxED8H4BA/B08RPwe+ET8HLBI/B5sSPwcKEz8HeRM/B+cTPwdWFD8HxRQ/BzQVPweiFT8HERY/B48cPwf+HD8HbB0/B9sdPwdKHj8HuR4/BycfPweWHz8HBSA/B3QgPwfiID8HxyQ/BzYlPwelJT8HFCY/B4ImPwfxJj8HYCc/B88nPwc+KD8HrCg/BxspPwfWKj8HKi+oBwzDqAd8w6gHE9eoB4PXqAfy16gHYtioB9HYqAdA2agHsNmoBx/aqAe83KgHLN2oB5vdqAez46gHI+SoB5LkqAfo+agHV/qoB8f6qAc2+6gHpfuoBxX8qAeE/KgH9PyoB2P9qAfT/agHQv6oB7L+qAch/6gHkf+oBwAAqAdvAKgH3wCoB04BqAe+AagHLQKoB50CqAcMA6gHfAOoB+sDqAdbBKgHygSoBzkFqAepBagHGAaoB4gGqAf3BqgHZweoB9YHqAdGCKgHtQioByUJqAeUCagHAwqoB3MKqAfiCqgHUguoB8ELqAcxDKgHoAyoBxANqAd/DagH7w2oB14OqAccEKgHixCoB/sQqAdqEagH2hGoB0kSqAe5EqgHKBOoB5cTqAcHFKgHdhSoB+YUqAdVFagHxRWoBzQWqAe8HKgHKx2oB5sdqAcKHqgHeh6oB+keqAdZH6gHyB+oBzggqAenIKgHFyGoBwIlqAdxJagH4SWoB1AmqAfAJqgHLyeoB54nqAcOKKgHfSioB+0oqAerKqgHGisRCNLWEQhC1xEIstcRCCLYEQiT2BEIA9kRCHPZEQjj2REI9NwRCGTdEQjU3REIxuERCDbiEQim4hEI3vkRCE76EQi++hEILvsRCJ/7EQgP/BEIf/wRCO/8EQhf/REIz/0RCD/+EQiw/hEIIP8RCJD/EQgAABEIcAARCOAAEQhQAREIwQERCDECEQihAhEIEQMRCIEDEQjxAxEIYQQRCNIEEQhCBREIsgURCCIGEQiSBhEIAgcRCHMHEQjjBxEIUwgRCMMIEQgzCREIowkRCBMKEQiEChEI9AoRCGQLEQjUCxEIRAwRCLQMEQgkDREIlQ0RCAUOEQjFDxEINhARCKYQEQgWEREIhhERCPYREQhmEhEI1hIRCEcTEQi3ExEIJxQRCJcUEQgHFREIdxURCOcVEQhYFhEIyBYRCHocEQjqHBEIWh0RCModEQg6HhEIqh4RCBsfEQiLHxEI+x8RCGsgEQjbIBEISyERCLwhEQhcJBEIzSQRCD0lEQitJREIHSYRCI0mEQj9JhEIbScRCN4nEQhOKBEIvigRCC4pEQieKREI7yp6CEnCeggB13oIctd6COLXeghT2HoIxNh6CDXZegim2XoIJOF6CJXheghj+XoI1Pl6CEX6egi2+noIJ/t6CJf7eggI/HoIefx6COr8eghb/XoIzP16CD3+egit/noIHv96CI//eggAAHoIcQB6COIAeghTAXoIwwF6CDQCegilAnoIFgN6CIcDegj4A3oIaQR6CNkEeghKBXoIuwV6CCwGegidBnoIDgd6CH4HegjvB3oIYAh6CNEIeghCCXoIswl6CCQKegiUCnoIBQt6CHYLegjnC3oIWAx6CMkMegg6DXoIqg16CBsOeghuD3oI3w96CFAQegjAEHoIMRF6CKIReggTEnoIhBJ6CPUSeghmE3oI1hN6CEcUegi4FHoIKRV6CJoVeggLFnoIexZ6COwWeghVG3oIxht6CDcceginHHoIGB16CIkdegj6HXoIax56CNweeghNH3oIvR96CC4gegifIHoIECF6CIEhegjyIXoIYyJ6CCYkegiXJHoICCV6CHglegjpJXoIWiZ6CMsmegg8J3oIrSd6CB4oegiOKHoI/yh6CHApegjhKXoIUip6CMMqegg0K3oIpCvjCNbW4whI1+MIutfjCCzY4wie2OMIENnjCILZ4whL3+MIvd/jCC7g4wig4OMI/vnjCHD64wji+uMIVPvjCMb74wg4/OMIqvzjCBv94wiN/eMI//3jCHH+4wjj/uMIVf/jCMf/4wg5AOMIqwDjCB0B4wiPAeMIAQLjCHMC4wjlAuMIVgPjCMgD4wg6BOMIrATjCB4F4wiQBeMIAgbjCHQG4wjmBuMIWAfjCMoH4wg8COMIrgjjCB8J4wiRCeMIAwrjCHUK4wjnCuMIWQvjCMsL4wg9DOMIrwzjCCEN4wiTDeMIBQ7jCFoP4wjMD+MIPhDjCLAQ4wgiEeMIlBHjCAYS4wh4EuMI6hLjCFwT4wjOE+MIQBTjCLEU4wgjFeMIlRXjCAcW4wh5FuMI6xbjCF4b4wjQG+MIQhzjCLQc4wgmHeMImB3jCAoe4wh8HuMI7h7jCGAf4wjSH+MIQyDjCLUg4wgnIeMImSHjCAsi4wh9IuMI7yLjCNMj4whFJOMItyTjCCkl4wibJeMIDSbjCH4m4wjwJuMIYifjCNQn4whGKOMIuCjjCCop4wicKeMIDirjCIAq4wjyKuMIZCvjCNYr4whHLOMIuSxMCcjUTAmT1kwJBtdMCXjXTAnr10wJXthMCdDYTAlD2UwJtdlMCfT5TAln+kwJ2vpMCUz7TAm/+0wJMfxMCaT8TAkX/UwJif1MCfz9TAlv/kwJ4f5MCVT/TAnH/0wJOQBMCawATAkfAUwJkQFMCQQCTAl3AkwJ6QJMCVwDTAnPA0wJQQRMCbQETAkmBUwJmQVMCQwGTAl+BkwJ8QZMCWQHTAnWB0wJSQhMCbwITAkuCUwJoQlMCRQKTAmGCkwJ+QpMCWwLTAneC0wJUQxMCcQMTAk2DUwJqQ1MCQEPTAlzD0wJ5g9MCVkQTAnLEEwJPhFMCbERTAkjEkwJlhJMCQkTTAl7E0wJ7hNMCWEUTAnTFEwJRhVMCbkVTAkrFkwJphpMCRgbTAmLG0wJ/htMCXAcTAnjHEwJVh1MCcgdTAk7HkwJrh5MCSAfTAmTH0wJBSBMCXggTAnrIEwJXSFMCdAhTAlDIkwJtSJMCSgjTAmbI0wJDSRMCYAkTAnzJEwJZSVMCdglTAlLJkwJvSZMCTAnTAmiJ0wJFShMCYgoTAn6KEwJbSlMCeApTAlSKkwJxSpMCTgrTAmqK0wJHSxMCZAsTAkCLUwJdS1MCegtTAlAL7UJl9S1CfPVtQlm1rUJ2ta1CU7XtQnC17UJNti1CanYtQkd2bUJkdm1CZP6tQkH+7UJevu1Ce77tQli/LUJ1vy1CUn9tQm9/bUJMf61CaX+tQkY/7UJjP+1CQAAtQl0ALUJ6AC1CVsBtQnPAbUJQwK1CbcCtQkqA7UJngO1CRIEtQmGBLUJ+QS1CW0FtQnhBbUJVQa1CcgGtQk8B7UJsAe1CSQItQmXCLUJCwm1CX8JtQnzCbUJZgq1CdoKtQlOC7UJwgu1CTUMtQmpDLUJHQ21CZENtQnsDrUJYA+1CdMPtQlHELUJuxC1CS8RtQmiEbUJFhK1CYoStQn+ErUJcRO1CeUTtQm0FbUJOhq1Ca4atQkhG7UJlRu1CQkctQl9HLUJ8By1CWQdtQnYHbUJTB61Cb8etQkzH7UJpx+1CRsgtQmOILUJAiG1CXYhtQnqIbUJXSK1CdEitQlFI7UJuSO1CSwktQmgJLUJFCW1CYgltQn7JbUJbya1CeMmtQlXJ7UJyie1CT4otQmyKLUJJim1CZoptQkNKrUJgSq1CfUqtQlpK7UJ3Cu1CVAstQnELLUJOC21CasttQkfLrUJei8eCmbUHgpP1R4KxNUeCjnWHgqu1h4KI9ceCpjXHgoN2B4KgtgeCvbYHgpr2R4K4NkeCkXgHgpL+h4KwPoeCjX7Hgqq+x4KHvweCpP8HgoI/R4Kff0eCvL9Hgpn/h4K3P4eClH/HgrG/x4KOgAeCq8AHgokAR4KmQEeCg4CHgqDAh4K+AIeCm0DHgriAx4KVgQeCssEHgpABR4KtQUeCioGHgqfBh4KFAceCokHHgr9Bx4KcggeCucIHgpcCR4K0QkeCkYKHgq7Ch4KMAseCqULHgoZDB4KjgweCgMNHgpiDh4K1w4eCkwPHgrADx4KNRAeCqoQHgofER4KlBEeCgkSHgp+Eh4K8xIeCmgTHgqaFh4KDxceCoMXHgr4Fx4KbRgeCuIYHgpXGR4KzBkeCkEaHgq2Gh4KKxseCp8bHgoUHB4KiRweCv4cHgpzHR4K6B0eCl0eHgrSHh4KRh8eCrsfHgowIB4KpSAeChohHgqPIR4KBCIeCnkiHgruIh4KYiMeCtcjHgpMJB4KwSQeCjYlHgqrJR4KICYeCpUmHgoKJx4KficeCvMnHgpoKB4K3SgeClIpHgrHKR4KPCoeCrEqHgolKx4KmiseCg8sHgqELB4K+SweCm4tHgrjLR4KWC6HCqfThwod1IcKCNWHCn7Vhwrz1YcKadaHCt/WhwpU14cKyteHCkDYhwq12IcKK9mHCqDZhwoQ4IcKheCHCrf6hwot+4cKovuHChj8hwqO/IcKA/2HCnn9hwrv/YcKZP6HCtr+hwpQ/4cKxf+HCjsAhwqwAIcKJgGHCpwBhwoRAocKhwKHCv0ChwpyA4cK6AOHCl4EhwrTBIcKSQWHCr8Fhwo0BocKqgaHCiAHhwqVB4cKCwiHCoAIhwr2CIcKbAmHCuEJhwpXCocKzQqHCkILhwq4C4cKLgyHCqMMhwoZDYcKeg6HCvAOhwplD4cK2w+HClAQhwrGEIcKPBGHCrERhwonEocKnRKHChIThwrpFIcKXxWHCkoWhwrAFocKNReHCqsXhwogGIcKlhiHCgwZhwqBGYcK9xmHCm0ahwriGocKWBuHCs4bhwpDHIcKuRyHCi8dhwqkHYcKGh6HCpAehwoFH4cKex+HCvAfhwpmIIcK3CCHClEhhwrHIYcKPSKHCrIihwooI4cKniOHChMkhwqJJIcK/ySHCnQlhwrqJYcKYCaHCtUmhwpLJ4cKwCeHCjYohwqsKIcKISmHCpcphwoNKocKgiqHCvgqhwpuK4cK4yuHClkshwrPLIcKRC2HCrothwowLocKpS7wCnLT8Arp0/AK1tTwCk3V8ArE1fAKO9bwCrLW8Aop1/AKn9fwChbY8AqN2PAKBNnwCnvZ8Arx2fAK+t/wCnHg8Apc+/AK0/vwCkr88ArA/PAKN/3wCq798Aol/vAKnP7wChL/8AqJ//AKAADwCncA8AruAPAKZAHwCtsB8ApSAvAKyQLwCkAD8Aq2A/AKLQTwCqQE8AobBfAKkgXwCgkG8Ap/BvAK9gbwCm0H8ArkB/AKWwjwCtEI8ApICfAKvwnwCjYK8AqtCvAKIwvwCpoL8AoRDPAKiAzwCuwN8ApjDvAK2g7wClEP8ArID/AKPhDwCrUQ8AosEfAKoxHwChoS8AqQEvAKBxPwCmwU8ArjFPAKWRXwCtAV8ApHFvAKvhbwCjUX8AqrF/AKIhjwCpkY8AoQGfAKhxnwCv0Z8Ap0GvAK6xrwCmIb8ArZG/AKUBzwCsYc8Ao9HfAKtB3wCise8AqiHvAKGB/wCo8f8AoGIPAKfSDwCvQg8ApqIfAK4SHwClgi8ArPIvAKRiPwCr0j8AozJPAKqiTwCiEl8AqYJfAKDybwCoUm8Ar8JvAKcyfwCuon8AphKPAK1yjwCk4p8ArFKfAKPCrwCrMq8AoqK/AKoCvwChcs8AqOLPAKBS3wCnwt8AryLfAKaS7wCuAuWQs801kLLNRZC6TUWQsc1VkLlNVZCwzWWQuE1lkL/NZZC3TXWQvs11kLZNhZC9zYWQtU2VkLzNlZC0TaWQu82lkL5N9ZC1zgWQsE/FkLfPxZC/T8WQts/VkL5P1ZC1z+WQvU/lkLTP9ZC8T/WQs8AFkLtABZCywBWQukAVkLHAJZC5QCWQsMA1kLhANZC/wDWQt0BFkL7ARZC2QFWQvcBVkLVAZZC8wGWQtEB1kLvAdZCzQIWQusCFkLJAlZC5wJWQsUClkLjApZCwQLWQt8C1kL9AtZC2wMWQvkDFkLXA1ZC9QNWQtMDlkLxA5ZCzwPWQu0D1kLLBBZC6QQWQscEVkLlBFZCwwSWQuEElkL7BNZC2QUWQvcFFkLVBVZC8wVWQtEFlkLvBZZCzQXWQusF1kLJBhZC5wYWQsUGVkLjBlZCwQaWQt8GlkL9BpZC2wbWQvkG1kLXBxZC9QcWQtMHVkLxB1ZCzweWQu0HlkLLB9ZC6QfWQscIFkLlCBZCwwhWQuEIVkL/CFZC3QiWQvsIlkLZCNZC9wjWQtUJFkLzCRZC0QlWQu8JVkLNCZZC6wmWQskJ1kLnCdZCxQoWQuMKFkLBClZC3wpWQv0KVkLbCpZC+QqWQtcK1kL1CtZC0wsWQvELFkLPC1ZC7QtWQssLlkLpC5ZCxwvWQuUL8ILBdPCC/fTwgtw1MIL6tTCC2PVwgvc1cILVdbCC8/WwgtI18ILwdfCCzrYwguz2MILLdnCC6bZwgsf2sILmNrCCxHbwguL28ILBNzCC33cwgv23MIL297CC1TfwgvO38ILsPzCCyn9wgui/cILG/7CC5T+wgsO/8ILh//CCwAAwgt5AMIL8gDCC2wBwgvlAcILXgLCC9cCwgtQA8ILygPCC0MEwgu8BMILNQXCC68FwgsoBsILoQbCCxoHwguTB8ILDQjCC4YIwgv/CMILeAnCC/EJwgtrCsIL5ArCC10LwgvWC8ILUAzCC8kMwgtCDcILuw3CCzQOwguuDsILJw/CC6APwgsZEMILkhDCCwwRwguFEcIL/hHCC3cSwgvwEsILahPCC+MTwgtcFMIL1RTCC08VwgvIFcILQRbCC7oWwgszF8ILrRfCCyYYwgufGMILGBnCC5EZwgsLGsILhBrCC/0awgt2G8IL8BvCC2kcwgviHMILWx3CC9QdwgtOHsILxx7CC0Afwgu5H8ILMiDCC6wgwgslIcILniHCCxciwguQIsILCiPCC4Mjwgv8I8ILdSTCC+8kwgtoJcIL4SXCC1omwgvTJsILTSfCC8Ynwgs/KMILuCjCCzEpwgurKcILJCrCC50qwgsWK8ILkCvCCwkswguCLMIL+yzCC3QtwgvuLcILZy7CC+AuwgtZLysM49IrDNjTKwxT1CsMztQrDEnVKwzE1SsMP9YrDLnWKww01ysMr9crDCrYKwyl2CsMINkrDJvZKwwW2isMkNorDAvbKwyG2ysMAdwrDHzcKwz33CsMct0rDOzdKwxn3isM4t4rDF3fKwzY3ysMKfwrDKT8Kwwf/SsMmv0rDBX+KwyP/isMCv8rDIX/KwwAACsMewArDPYAKwxxASsM6wErDGYCKwzhAisMXAMrDNcDKwxSBCsMzQQrDEgFKwzCBSsMPQYrDCkIKwykCCsMHgkrDJkJKwwUCisMjworDAAMKwxwDSsM6w0rDGYOKwzhDisMXA8rDNcPKwxRECsMzBArDEcRKwzCESsMPRIrDLgSKwwzEysMrhMrDCgUKwyjFCsMHhUrDJkVKwwUFisMjxYrDAoXKwyEFysM/xcrDHoYKwz1GCsMcBkrDOsZKwxmGisM4RorDFsbKwzWGysMURwrDMwcKwxHHSsMwh0rDD0eKwy3HisMMh8rDK0fKwwoICsMoyArDB4hKwyZISsMFCIrDI4iKwwJIysMhCMrDP8jKwx6JCsM9SQrDHAlKwzqJSsMZSYrDOAmKwxbJysM1icrDFEoKwzMKCsMRykrDMEpKww8KisMtyorDDIrKwytKysMKCwrDKMsKwwdLSsMmC0rDBMuKwyOLisMCS8rDIQvlAyp0pQMJdOUDKHTlAwe1JQMmtSUDBbVlAyS1ZQMDtaUDIrWlAwG15QMgteUDP/XlAx72JQM99iUDHPZlAzv2ZQMa9qUDOfalAxk25QM4NuUDFzclAzY3JQMVN2UDNDdlAxM3pQMyd6UDEXflAzB35QMPeCUDF38lAzZ/JQMVf2UDNH9lAxO/pQMyv6UDEb/lAzC/5QMPgCUDLoAlAw2AZQMsgGUDC8ClAyrApQMJwOUDKMDlAwfBJQMmwSUDBcFlAyUBZQMAAiUDHwIlAz5CJQM0g2UDE4OlAzKDpQMRg+UDMIPlAw/EJQMuxCUDDcRlAyzEZQMLxKUDKsSlAwnE5QMpBOUDCAUlAycFJQMGBWUDJQVlAwQFpQMjBaUDAkXlAyFF5QMARiUDH0YlAz5GJQMdRmUDPEZlAxuGpQM6hqUDGYblAziG5QMXhyUDNoclAxWHZQM0h2UDE8elAzLHpQMRx+UDMMflAw/IJQMuyCUDDchlAy0IZQMMCKUDKwilAwoI5QMpCOUDCAklAycJJQMGSWUDJUllAwRJpQMjSaUDAknlAyFJ5QMASiUDH4olAz6KJQMdimUDPIplAxuKpQM6iqUDGYrlAziK5QMXyyUDNsslAxXLZQM0y2UDE8ulAzLLpQMRy+UDCkz/Qxu0v0M7NL9DGnT/Qzn0/0MZNT9DOLU/Qxf1f0M3dX9DFrW/QzX1v0MVdf9DNLX/QxQ2P0Mzdj9DEvZ/QzI2f0MRdr9DMPa/QxA2/0Mvtv9DDvc/Qy53P0MNt39DLTd/Qwx3v0Mrt79DCzf/Qyp3/0MJ+D9DKTg/QwP/f0Mjf39DAr+/QyI/v0MBf/9DIP//QwAAP0MfQD9DPsA/Qx4Af0M9gH9DHMC/QzxAv0MbgP9DOsD/QxpBP0MNg79DLMO/QwxD/0Mrg/9DCsQ/QypEP0MJhH9DKQR/QwhEv0MnxL9DBwT/QyZE/0MFxT9DJQU/QwSFf0MjxX9DA0W/QyKFv0MBxf9DIUX/QwCGP0MgBj9DP0Y/Qx7Gf0M+Bn9DHYa/QzzGv0McBv9DO4b/QxrHP0M6Rz9DGYd/QzkHf0MYR79DN4e/QxcH/0M2R/9DFcg/QzUIP0MUiH9DM8h/QxMIv0MyiL9DEcj/QzFI/0MQiT9DMAk/Qw9Jf0MuyX9DDgm/Qy1Jv0MMyf9DLAn/QwuKP0Mqyj9DCkp/QymKf0MIyr9DKEq/QweK/0MnCv9DBks/QyXLP0MFC39DJIt/QwPLv0MjC79DAov/Qz1Mv0MczP9DPAz/QxuNGYNytFmDUnSZg3I0mYNR9NmDcbTZg1G1GYNxdRmDUTVZg3D1WYNQtZmDcLWZg1B12YNwNdmDT/YZg2/2GYNPtlmDb3ZZg082mYNu9pmDTvbZg2622YNOdxmDbjcZg033WYNt91mDTbeZg213mYNNN9mDbPfZg0z4GYNsuBmDTHhZg2E/WYNA/5mDYL+Zg0C/2YNgf9mDQAAZg1/AGYN/gBmDX4BZg39AWYNfAJmDfsCZg16A2YN+gNmDWkOZg3oDmYNZw9mDecPZg1mEGYN5RBmDWQRZg3kEWYNYxJmDeISZg1hE2YN4BNmDWAUZg3fFGYNXhVmDd0VZg1cFmYN3BZmDVsXZg3aF2YNWRhmDdgYZg1YGWYN1xlmDVYaZg3VGmYNVBtmDdQbZg1THGYN0hxmDVEdZg3RHWYNUB5mDc8eZg1OH2YNzR9mDU0gZg3MIGYNSyFmDcohZg1JImYNySJmDUgjZg3HI2YNRiRmDcUkZg1FJWYNxCVmDUMmZg3CJmYNQSdmDcEnZg1AKGYNvyhmDT4pZg2+KWYNPSpmDbwqZg07K2YNuitmDTosZg25LGYNOC1mDbctZg02LmYNti5mDa4zZg0rNc8NC9HPDYvRzw0M0s8NjNLPDQ3Tzw2N088NDtTPDY/Uzw0P1c8NkNXPDRDWzw2R1s8NEdfPDZLXzw0T2M8Nk9jPDRTZzw2U2c8NFdrPDZXazw0W288Nl9vPDRfczw2Y3M8NGN3PDZndzw0Z3s8Nmt7PDRvfzw2b388NHODPDZzgzw0d4c8NneHPDR7izw29/c8NPv7PDb/+zw0//88NwP/PDUAAzw3BAM8NQQHPDcIBzw1DAs8NwwLPDUQDzw3EA88NRQTPDUsJzw3LCc8NTArPDU8Nzw1QDs8N0Q7PDVEPzw3SD88NUxDPDdMQzw1UEc8N1BHPDVUSzw3VEs8NVhPPDdcTzw1XFM8N2BTPDVgVzw3ZFc8NWRbPDdoWzw1bF88N2xfPDVwYzw3cGM8NXRnPDd0Zzw1eGs8N3xrPDV8bzw3gG88NYBzPDeEczw1hHc8N4h3PDWMezw3jHs8NZB/PDeQfzw1lIM8N5SDPDWYhzw3nIc8NZyLPDegizw1oI88N6SPPDWkkzw3qJM8NayXPDeslzw1sJs8N7CbPDW0nzw3tJ88NbijPDe8ozw1vKc8N8CnPDXAqzw3xKs8NcSvPDfIrzw1zLM8N8yzPDXQtzw30Lc8NdS7PDXgxzw35Mc8NeTLPDfszzw18NM8N/DTPDX01zw39Nc8NfjY4Dt/QOA5h0TgO5NE4DmbSOA7p0jgOa9M4Du3TOA5w1DgO8tQ4DnXVOA731TgOetY4DvzWOA5+1zgOAdg4DoPYOA4G2TgOiNk4DgvaOA6N2jgOD9s4DpLbOA4U3DgOl9w4DhndOA6c3TgOHt44DqHeOA4j3zgOpd84DijgOA6q4DgOLeE4Dq/hOA4y4jgOtf04DsQAOA5GATgOyQE4DksCOA7NAjgOUAM4DtIDOA7rCDgOdws4Dv4MOA6FDjgOCA84DooPOA4NEDgOjxA4DhIROA6UETgOFhI4DpkSOA4bEzgOnhM4DiAUOA6jFDgOJRU4DqcVOA4qFjgOrBY4Di8XOA6xFzgONBg4DrYYOA45GTgOuxk4Dj0aOA7AGjgOQhs4DsUbOA5HHDgOyhw4DkwdOA7OHTgOUR44DtMeOA5WHzgO2B84DlsgOA7dIDgOXyE4DuIhOA5kIjgO5yI4DmkjOA7sIzgObiQ4DvEkOA5zJTgO9SU4DngmOA76JjgOfSc4Dv8nOA6CKDgOBCk4DoYpOA4JKjgOiyo4Dg4rOA6QKzgOEyw4DpUsOA4XLTgOmi04DhwuOA6fLjgOIS84Dq0xOA4wMjgOPjU4DsE1OA5DNjgOxjahDi3QoQ6y0KEONtGhDrrRoQ4/0qEOw9KhDkfToQ7M06EOUNShDtXUoQ5Z1aEO3dWhDmLWoQ7m1qEOatehDu/XoQ5z2KEO99ihDnzZoQ4A2qEOhNqhDgnboQ6N26EOEdyhDpbcoQ4a3aEOn92hDiPeoQ6n3qEOLN+hDrDfoQ404KEOueChDj3hoQ7B4aEOpPyhDij9oQ6s/aEOMf6hDrX+oQ45/6EObgWhDvIFoQ6ICKEODAmhDpkKoQ4eC6EOoguhDiYMoQ6rDKEOLw2hDrMNoQ44DqEOvA6hDkAPoQ7FD6EOSRChDs0QoQ5SEaEO1hGhDlsSoQ7fEqEOdRWhDvkVoQ59FqEOAhehDoYXoQ4KGKEOjxihDhMZoQ6XGaEOHBqhDqAaoQ4lG6EOqRuhDi0coQ6yHKEONh2hDrodoQ4/HqEOwx6hDkcfoQ7MH6EOUCChDtQgoQ5ZIaEO3SGhDmEioQ7mIqEOaiOhDu8joQ5zJKEO9yShDnwloQ4AJqEOhCahDgknoQ6NJ6EOESihDpYooQ4aKaEOnimhDiMqoQ6nKqEOKyuhDrAroQ40LKEOuSyhDj0toQ7BLaEORi6hDk4voQ5gMaEO5DGhDmgyoQ4HNqEOizahDhA3Cg/9zwoPg9AKDwrRCg+Q0QoPFtIKD53SCg8j0woPqdMKDzDUCg+21AoPPNUKD8PVCg9J1goPz9YKD1bXCg/c1woPYtgKD+nYCg9v2QoP9dkKD3zaCg8C2woPiNsKDw/cCg+V3AoPG90KD6HdCg8o3goPrt4KDzTfCg+73woPQeAKD8fgCg9O4QoP1OEKD1riCg+X/AoPHf0KD6T9Cg8q/goPsP4KDzf/Cg+9/woPqAgKDy8JCg/CCgoPSAsKD84LCg9VDAoP2wwKD2ENCg/oDQoPbg4KD/QOCg97DwoPARAKD4cQCg8OEQoPlBEKDxoSCg+hEgoPQBUKD8cVCg9NFgoP0xYKD1oXCg/gFwoPZhgKD+0YCg9zGQoP+RkKD4AaCg8GGwoPjBsKDxMcCg+ZHAoPHx0KD6YdCg8sHgoPsh4KDzkfCg+/HwoPRSAKD8wgCg9SIQoP2CEKD18iCg/lIgoPayMKD/EjCg94JAoP/iQKD4QlCg8LJgoPkSYKDxcnCg+eJwoPJCgKD6ooCg8xKQoPtykKDz0qCg/EKgoPSisKD9ArCg9XLAoP3SwKD2MtCg/qLQoPEDEKD5YxCg8cMgoP1TZzD8vPcw9T0HMP3NBzD2TRcw/t0XMPddJzD/3Scw+G03MPDtRzD5bUcw8f1XMPp9VzDy/Wcw+41nMPQNdzD8nXcw9R2HMP2dhzD2LZcw/q2XMPctpzD/vacw+D23MPC9xzD5Tccw8c3XMPpd1zDy3ecw+13nMPPt9zD8bfcw9O4HMP1+BzD1/hcw/n4XMPcOJzD/jicw+K/HMPEv1zD5r9cw8j/nMPq/5zDzP/cw+8/3MPdgNzDyAGcw9CCHMPyghzD2MKcw/rCnMPdAtzD/wLcw+FDHMPDQ1zD5UNcw8eDnMPpg5zDy4Pcw+3D3MPPxBzD8cQcw9QEXMP2BFzD2EScw/pEnMPChVzD5MVcw8bFnMPoxZzDywXcw+0F3MPPRhzD8UYcw9NGXMP1hlzD14acw/mGnMPbxtzD/cbcw9/HHMPCB1zD5Adcw8ZHnMPoR5zDykfcw+yH3MPOiBzD8Igcw9LIXMP0yFzD1sicw/kInMPbCNzD/Ujcw99JHMPBSVzD44lcw8WJnMPniZzDycncw+vJ3MPNyhzD8Aocw9IKXMP0SlzD1kqcw/hKnMPaitzD/Ircw96LHMPAy1zD4stcw8TLnMPnC5zD60vcw9GMXMPzjFzDyI33A+Yz9wPItDcD63Q3A830dwPwtHcD0zS3A/W0twPYdPcD+vT3A921NwPANXcD4vV3A8V1twPoNbcDyrX3A+119wPP9jcD8rY3A9U2dwP3tncD2na3A/z2twPftvcDwjc3A+T3NwPHd3cD6jd3A8y3twPvd7cD0ff3A/S39wPXODcD+bg3A9x4dwP++HcD4bi3A8G/dwPkf3cDxv+3A+m/twPMP/cD7v/3A+EA9wPOAbcD8MG3A/YB9wPYgjcD+0I3A+MCtwPoQvcDysM3A+2DNwPQA3cD8sN3A9VDtwP4A7cD2oP3A/1D9wPfxDcDwoR3A+UEdwPHhLcD6kS3A8zE9wP0xTcD10V3A/oFdwPchbcD/0W3A+HF9wPEhjcD5wY3A8mGdwPsRncDzsa3A/GGtwPUBvcD9sb3A9lHNwP8BzcD3od3A8FHtwPjx7cDxof3A+kH9wPLiDcD7kg3A9DIdwPziHcD1gi3A/jItwPbSPcD/gj3A+CJNwPDSXcD5cl3A8iJtwPrCbcDzYn3A/BJ9wPSyjcD9Yo3A9gKdwP6yncD3Uq3A8AK9wPiivcDxUs3A+fLNwPKi3cD7Qt3A8+LtwPyS7cD94v3A9oMNwP8zDcD30x3A8IMtwP5jZFEO/PRRB80EUQCdFFEJXRRRAi0kUQrtJFEDvTRRDI00UQVNRFEOHURRBu1UUQ+tVFEIfWRRAT10UQoNdFEC3YRRC52EUQRtlFENPZRRBf2kUQ7NpFEHjbRRAF3EUQktxFEB7dRRCr3UUQON5FEMTeRRBR30UQ3d9FEGrgRRD34EUQg+FFEBDiRRCd4kUQKeNFELbjRRBC5EUQ+/xFEIf9RRAU/kUQoP5FEC3/RRC6/0UQRgBFENMARRCSA0UQOAVFEMUFRRBRBkUQ9wdFEIQIRRAQCUUQnQlFECoKRRC2CkUQ6QxFEHUNRRACDkUQwRBFEE4RRRDaEUUQZxJFEPQSRRCZFEUQJhVFELMVRRA/FkUQzBZFEFkXRRDlF0UQchhFEP4YRRCLGUUQGBpFEKQaRRAxG0UQvhtFEEocRRDXHEUQYx1FEPAdRRB9HkUQCR9FEJYfRRAjIEUQryBFEDwhRRDIIUUQVSJFEOIiRRBuI0UQ+yNFEIgkRRAUJUUQoSVFEC0mRRC6JkUQRydFENMnRRBgKEUQ7ShFEHkpRRAGKkUQkipFEB8rRRCsK0UQOCxFEMUsRRBSLUUQ3i1FEGsuRRD3LkUQhC9FEBEwRRCdMEUQKjFFELcxRRBDMkUQqDauELvPrhBK0K4Q2dCuEGfRrhD20a4QhdKuEBTTrhCj064QMtSuEMHUrhBP1a4Q3tWuEG3WrhD81q4Qi9euEBrYrhCp2K4QN9muEMbZrhBV2q4Q5NquEHPbrhAC3K4QkdyuEB/drhCu3a4QPd6uEMzerhBb364Q6t+uEHngrhAH4a4QluGuECXirhC04q4QQ+OuENLjrhDu/K4Qff2uEAz+rhCb/q4QKv+uELn/rhBHAK4Q1gCuEKEDrhC+BK4QTQWuEPoGrhCJB64QFwiuEKYIrhA1Ca4QxAmuEFMKrhB2EK4QBRGuEJQRrhAjEq4Q7RSuEHwVrhALFq4QmhauECkXrhC3F64QRhiuENUYrhBkGa4Q8xmuEIIarhARG64QnxuuEC4crhC9HK4QTB2uENsdrhBqHq4Q+R6uEIcfrhAWIK4QpSCuEDQhrhDDIa4QUiKuEOEirhBvI64Q/iOuEI0krhAcJa4QqyWuEDomrhDJJq4QVyeuEOYnrhB1KK4QBCmuEJMprhAiKq4QsSquED8rrhDOK64QXSyuEOwsrhB7La4QCi6uEJkurhAnL64Qti+uEEUwrhDUMK4QYzGuEPIxrhCBMq4QDzOuEPc2rhCGN64QFTgXEYXPFxEW0BcRp9AXETjRFxHJ0RcRW9IXEezSFxF90xcRDtQXEZ/UFxEw1RcRwdUXEVPWFxHk1hcRddcXEQbYFxGX2BcRKNkXEbrZFxFL2hcR3NoXEW3bFxH+2xcRj9wXESHdFxGy3RcRQ94XEdTeFxFl3xcR9t8XEYjgFxEZ4RcRquEXETviFxHM4hcRXeMXEe/jFxGA5BcRM+YXEeL8FxG3/xcRSQAXEdoAFxFrARcR/AEXEY0CFxFBBBcR0gQXEYUGFxEXBxcRqAcXETkIFxHKCBcRWwkXEewJFxF9ChcRDwsXEZgPFxEpEBcRuhAXEUsRFxHdERcRbhIXESEUFxGyFBcRRBUXEdUVFxFmFhcR9xYXEYgXFxEZGBcRqxgXETwZFxHNGRcRXhoXEe8aFxGAGxcRERwXEaMcFxE0HRcRxR0XEVYeFxHnHhcReB8XEQogFxGbIBcRLCEXEb0hFxFOIhcR3yIXEXEjFxECJBcRkyQXESQlFxG1JRcRRiYXEdgmFxFpJxcR+icXEYsoFxEcKRcRrSkXET8qFxHQKhcRYSsXEfIrFxGDLBcRFC0XEaUtFxE3LhcRyC4XEVkvFxHqLxcRezAXEQwxFxGeMRcRLzIXEcAyFxFRMxcR4jMXEXM0FxFJNxcR2jcXEWw4gBH4z4ARjNCAESDRgBG00YARSNKAEdzSgBFx04ARBdSAEZnUgBEt1YARwdWAEVXWgBHp1oARfteAERLYgBGm2IAROtmAEc7ZgBFi2oAR99qAEYvbgBEf3IARs9yAEUfdgBHb3YARb96AEQTfgBGY34ARLOCAEcDggBFU4YAR6OGAEXzigBER44ARpeOAETnkgBHN5IARYeWAEYnmgBEe54ARAACAEZQAgBEoAYARvAGAEVECgBHlAoAReQOAEQ0EgBGhBIARXgaAEfIGgBGGB4ARGgiAEa4IgBFCCYAR1wmAEWsKgBH/CoARTw2AEQwPgBGgD4ARNBCAEcgQgBFcEYAR8RGAEUEUgBHVFIARaRWAEf4VgBGSFoARJheAEboXgBFOGIAR4hiAEXcZgBELGoARnxqAETMbgBHHG4ARWxyAEe8cgBGEHYARGB6AEawegBFAH4AR1B+AEWgggBH8IIARkSGAESUigBG5IoARTSOAEeEjgBF1JIARCSWAEZ4lgBEyJoARxiaAEVongBHuJ4ARgiiAERcpgBGrKYARPyqAEdMqgBFnK4AR+yuAEY8sgBEkLYARuC2AEUwugBHgLoARdC+AEQgwgBGcMIARMTGAEcUxgBFZMoAR7TKAEYEzgBEVNIARqTSAET41gBGON+kRwc/pEVfQ6RHu0OkRhNHpERvS6RGy0ukRSNPpEd/T6RF21OkRDNXpEaPV6RE51ukR0NbpEWfX6RH91+kRlNjpESvZ6RHB2ekRWNrpEe7a6RGF2+kRHNzpEbLc6RFJ3ekR4N3pEXbe6REN3+kRo9/pETrg6RHR4OkRZ+HpEf7h6RGV4ukRK+PpEcLj6RFZ5OkR7+TpEYbl6REc5ukRs+bpEeDn6RF36OkRAADpEZcA6REtAekRxAHpEVsC6RHxAukRiAPpER4E6RG1BOkRTAXpEeIF6RF5BukREAfpEaYH6RE9COkR0wjpEWoJ6REBCukRlwrpES4L6RHFC+kRiA3pEUwP6RHjD+kRehDpERAR6RGnEekRPRLpEdQS6REvFekRxRXpEVwW6RHyFukRiRfpESAY6RG2GOkRTRnpEeQZ6RF6GukRERvpEacb6RE+HOkR1RzpEWsd6RECHukRmR7pES8f6RHGH+kRXSDpEfMg6RGKIekRICLpEbci6RFOI+kR5CPpEXsk6RESJekRqCXpET8m6RHVJukRbCfpEQMo6RGZKOkRMCnpEccp6RFdKukR9CrpEYor6REhLOkRuCzpEU4t6RHlLekRfC7pERIv6RGpL+kRPzDpEdYw6RFtMekRAzLpEZoy6RExM+kRxzPpEV406RH0NOkRizVSEp/PUhI50FIS09BSEm3RUhIH0lISodJSEjrTUhLU01ISbtRSEgjVUhKi1VISPNZSEtbWUhJv11ISCdhSEqPYUhI92VIS19lSEnHaUhIK21ISpNtSEj7cUhLY3FISct1SEgzeUhKm3lISP99SEtnfUhJz4FISDeFSEqfhUhJB4lIS2uJSEnTjUhIO5FISqORSEkLlUhLc5VISduZSEkTrUhKz/1ISTQBSEucAUhKBAVISGgJSErQCUhJOA1IS6ANSEoIEUhIcBVIStgVSEk8GUhLpBlISgwdSEh0IUhK3CFISUQlSEuoJUhKEClISHgtSErgLUhJSDFIS7AxSEoYNUhIfDlISUw9SEu0PUhKHEFISIRFSEroRUhJUElIS7hJSEogTUhK8FFISVhVSEu8VUhKJFlISIxdSEr0XUhJXGFIS8RhSEooZUhIkGlISvhpSElgbUhLyG1ISjBxSEiYdUhK/HVISWR5SEvMeUhKNH1ISJyBSEsEgUhJaIVIS9CFSEo4iUhIoI1ISwiNSElwkUhL2JFISjyVSEikmUhLDJlISXSdSEvcnUhKRKFISKilSEsQpUhJeKlIS+CpSEpIrUhIsLFISxixSEl8tUhL5LVISky5SEi0vUhLHL1ISYTBSEvowUhKUMVISLjJSEsgyUhJiM1IS/DNSEpY0UhIvNVISyTVSEpc3uxJlz7sSntC7EjrRuxLX0bsSc9K7EhDTuxKs07sSSdS7EuXUuxKC1bsSHta7ErvWuxJX17sS9Ne7EpDYuxIt2bsSydm7EmbauxIC27sSn9u7EjvcuxLY3LsSdd27EhHeuxKu3rsSSt+7EuffuxKD4LsSIOG7ErzhuxJZ4rsS9eK7EpLjuxIu5LsSy+S7EmfluxIE5rsSEum7Eq/puxJL6rsS6Oq7Enn+uxIV/7sSsv+7Ek4AuxLrALsShwG7EiQCuxLAArsSXQO7EvkDuxKWBLsSMgW7Es8FuxJrBrsSCAe7EqUHuxJBCLsS3gi7EnoJuxIXCrsSswq7ElALuxLsC7sSiQy7EiUNuxLCDbsSXg67EvsOuxKXD7sSNBC7EtAQuxJtEbsSCRK7EqYSuxJCE7sS3xO7EnsUuxIYFbsStRW7ElEWuxLuFrsSihe7EicYuxLDGLsSYBm7EvwZuxKZGrsSNRu7EtIbuxJuHLsSCx27EqcduxJEHrsS4B67En0fuxIZILsStiC7ElIhuxLvIbsSiyK7EigjuxLFI7sSYSS7Ev4kuxKaJbsSNya7EtMmuxJwJ7sSDCi7EqkouxJFKbsS4im7En4quxIbK7sStyu7ElQsuxLwLLsSjS27EikuuxLGLrsSYi+7Ev8vuxKbMLsSODG7EtUxuxJxMrsSDjO7EqozuxJHNLsS4zS7EoA1uxIcNiQTQM8kE4DQJBMg0SQTwNEkE2DSJBMA0yQToNMkE0DUJBPg1CQTgNUkEyDWJBPA1iQTYNckEwDYJBOg2CQTQNkkE+DZJBOA2iQTINskE8DbJBNg3CQTAN0kE6DdJBNA3iQT4N4kE4DfJBMg4CQTwOAkE2DhJBMA4iQToOIkE0DjJBPg4yQTgOQkEyDlJBPA5SQTYOYkE4DpJBMg6iQTwOokE2D/JBMAACQToAAkE0ABJBPgASQTgAIkEyADJBPAAyQTYAQkEwAFJBOgBSQTQAYkE+AGJBOAByQTIAgkE8AIJBNgCSQTAAokE6AKJBNACyQT4AskE4AMJBMgDSQTwA0kE2AOJBMADyQToA8kE0AQJBPgECQTgBEkEyASJBPAEiQTYBMkEwAUJBOgFCQTQBUkE+AVJBOAFiQTIBckE8AXJBNgGCQTABkkE6AZJBNAGiQT4BokE4AbJBMgHCQTwBwkE2AdJBMAHiQToB4kE0AfJBPgHyQTgCAkEyAhJBPAISQTYCIkEwAjJBOgIyQTQCQkE+AkJBOAJSQTICYkE8AmJBNgJyQTACgkE6AoJBNAKSQT4CkkE4AqJBMgKyQTwCskE2AsJBMALSQToC0kE0AuJBPgLiQTgC8kEyAwJBPAMCQTYDEkEwAyJBOgMiQTQDMkE+AzJBOANCQTIDUkE8A1JBNgNiQToDeNE3bOjRO9z40TYdCNEwXRjROo0Y0TTNKNE/DSjROT040TN9SNE9vUjRN+1Y0TItaNE8XWjRNp140TDdiNE7DYjRNU2Y0T+NmNE5vajRM/240T49uNE4bcjRMq3Y0Tzd2NE3HejRMV340TuN+NE1zgjRMA4Y0To+GNE0fijRPr4o0TjuONEzLkjRPV5I0TeeWNE/PpjRP1AI0TmQGNEz0CjRPgAo0ThAONEygEjRPLBI0TbwWNExMGjRO2Bo0TWgeNE/0HjROhCI0TRQmNE+gJjROMCo0TMAuNE9MLjRN3DI0TGw2NE74NjRNiDo0TBQ+NE6kPjRNNEI0T8BCNE5QRjRM4Eo0T2xKNE38TjRMjFI0TxhSNE2oVjRMNFo0TsRaNE1UXjRP4F40TnBiNE0AZjRPjGY0ThxqNEysbjRPOG40TchyNExUdjRO5HY0TXR6NEwAfjROkH40TSCCNE+sgjROPIY0TMyKNE9YijRN6I40THSSNE8EkjRNlJY0TCCaNE6wmjRNQJ40T8yeNE5cojRM7KY0T3imNE4IqjRMlK40TySuNE20sjRMQLY0TtC2NE1gujRP7Lo0Tny+NE0MwjRPmMI0TijGNEy0yjRPRMo0TdTONExg0jRO8NI0TYDWNEwM2jROnNo0T7jf2E0rO9hPyzvYTmc/2E0HQ9hPo0PYTkNH2EzfS9hPf0vYThtP2Ey3U9hPV1PYTfNX2EyTW9hPL1vYTc9f2ExrY9hPB2PYTadn2ExDa9hO42vYTX9v2Ewfc9hOu3PYTVt32E/3d9hOk3vYTTN/2E/Pf9hOb4PYTQuH2E+rh9hOR4vYTOeP2E+Dj9hOH5PYTL+X2E9bl9hN+5vYTJef2E83n9hN06PYTw+n2E7H+9hNZ//YTAAD2E08B9hP2AfYTngL2E0UD9hPtA/YTlAT2EzwF9hPjBfYTigb2EzIH9hPZB/YTgQj2EygJ9hPQCfYTdwr2Ex8L9hPGC/YTbQz2ExUN9hO8DfYTZA72EwsP9hOzD/YTWhD2EwER9hOpEfYTUBL2E/gS9hOfE/YTRxT2E+4U9hOWFfYTPRb2E+QW9hOMF/YTMxj2E9sY9hOCGfYTKhr2E9Ea9hN5G/YTIBz2E8cc9hNvHfYTFh72E74e9hNlH/YTDSD2E7Qg9hNcIfYTAyL2E6oi9hNSI/YT+SP2E6Ek9hNIJfYT8CX2E5cm9hM/J/YT5if2E40o9hM1KfYT3Cn2E4Qq9hMrK/YT0yv2E3os9hMhLfYTyS32E3Au9hMYL/YTvy/2E2cw9hMOMfYTtjH2E10y9hMEM/YTrDP2E1M09hP7NPYTojX2E0o29hOZN18UxsxfFB3OXxTIzl8Uc89fFB/QXxTK0F8UdtFfFCHSXxTN0l8UeNNfFCPUXxTP1F8UetVfFCbWXxTR1l8UfddfFCjYXxTT2F8Uf9lfFCraXxTW2l8UgdtfFC3cXxTY3F8Ug91fFC/eXxTa3l8Uht9fFDHgXxSI4V8UM+JfFN/iXxSK418UNuRfFOHkXxSN5V8UOOZfFOPmXxSP518UOuhfFOboXxSR6V8UPepfFFH8XxT9/F8UU/5fFP/+XxSq/18UVgBfFK0BXxRYAl8UAwNfFK8DXxRaBF8UBgVfFLEFXxRdBl8UCAdfFLMHXxRfCF8UCglfFLYJXxRhCl8UDQtfFLgLXxRjDF8UDw1fFLoNXxRmDl8UEQ9fFL0PXxRoEF8UExFfFL8RXxRqEl8UFhNfFMETXxRtFF8UGBVfFMMVXxRvFl8UGhdfFMYXXxRxGF8UHRlfFMgZXxRzGl8UHxtfFMobXxR2HF8UIR1fFM0dXxR4Hl8UIx9fFM8fXxR6IF8UJiFfFNEhXxR9Il8UKCNfFNMjXxR/JF8UKiVfFNYlXxSBJl8ULSdfFNgnXxSDKF8ULylfFNopXxSGKl8UMStfFN0rXxSILF8UMy1fFN8tXxSKLl8UNi9fFOEvXxSNMF8UODFfFOMxXxSPMl8UOjNfFOYzXxSRNF8UPTVfFOg1XxSTNl8UPzdfFOo3XxRGPcgU7M3IFJzOyBRMz8gU+8/IFKvQyBRb0cgUCtLIFLrSyBRp08gUGdTIFMnUyBR41cgUKNbIFNfWyBSH18gUN9jIFObYyBSW2cgURdrIFPXayBSl28gUVNzIFATdyBS03cgUY97IFBPfyBTC38gU0eHIFIHiyBQw48gU4OPIFJDkyBQ/5cgU7+XIFJ7myBRO58gU/ufIFK3oyBRd6cgUDOrIFJL8yBRC/cgUof7IFFD/yBQAAMgUDwLIFL4CyBRuA8gUHgTIFM0EyBR9BcgULAbIFNwGyBSMB8gUOwjIFOsIyBSbCcgUSgrIFPoKyBSpC8gUWQzIFAkNyBS4DcgUaA7IFBcPyBTHD8gUdxDIFCYRyBTWEcgUhRLIFDUTyBTlE8gUlBTIFEQVyBT0FcgUoxbIFFMXyBQCGMgUshjIFGIZyBQRGsgUwRrIFHAbyBQgHMgU0BzIFH8dyBQvHsgU3h7IFI4fyBQ+IMgU7SDIFJ0hyBRMIsgU/CLIFKwjyBRbJMgUCyXIFLslyBRqJsgUGifIFMknyBR5KMgUKSnIFNgpyBSIKsgUNyvIFOcryBSXLMgURi3IFPYtyBSlLsgUVS/IFAUwyBS0MMgUZDHIFBQyyBTDMsgUczPIFCI0yBTSNMgUgjXIFDE2yBThNsgUkDfIFA09yBS9PcgUbD4xFbrNMRVuzjEVIs8xFdbPMRWK0DEVPtExFfLRMRWm0jEVWtMxFQ7UMRXC1DEVdtUxFSrWMRXe1jEVktcxFUbYMRX62DEVrtkxFWLaMRUW2zEVytsxFX7cMRUy3TEV5t0xFZreMRVO3zEVauExFR7iMRXS4jEVhuMxFTrkMRXu5DEVouUxFVbmMRUK5zEVvucxFXLoMRUm6TEV1vwxFYr9MRXy/jEVpv8xFd4DMRX6BTEVrgYxFWIHMRUWCDEVyggxFX4JMRUyCjEV5goxFZoLMRVODDEVAg0xFbYNMRVqDjEVHg8xFdIPMRWGEDEVOhExFe4RMRWiEjEVVhMxFQoUMRW+FDEVchUxFSYWMRXaFjEVjhcxFUIYMRX2GDEVqhkxFV4aMRUSGzEVxhsxFXocMRUuHTEV4h0xFZYeMRVKHzEV/h8xFbIgMRVmITEVGiIxFc4iMRWCIzEVNiQxFeokMRWeJTEVUiYxFQYnMRW6JzEVbigxFSIpMRXWKTEViioxFT4rMRXyKzEVpiwxFVotMRUOLjEVwi4xFXYvMRUqMDEV3jAxFZIxMRVGMjEV+jIxFa4zMRViNDEVFjUxFX42MRXSPDEVhj0xFTo+mhWKwJoVzMyaFYXNmhU+zpoV9s6aFa/PmhVn0JoVINGaFdnRmhWR0poVStOaFQLUmhW71JoVdNWaFSzWmhXl1poVnteaFVbYmhUP2ZoVx9maFYDamhU525oV8duaFarcmhVi3ZoVG96aFbbhmhVv4poVJ+OaFeDjmhWZ5JoVUeWaFQrmmhXC5poVe+eaFTTomhXW/ZoVj/6aFUf/mhWbA5oVVASaFQwFmhWnCJoVYAmaFRkKmhXRCpoViguaFUIMmhX7DJoVtA2aFWwOmhUlD5oV3g+aFZYQmhVPEZoVBxKaFcASmhV5E5oVMRSaFeoUmhWiFZoVWxaaFRQXmhXMF5oVhRiaFT4ZmhX2GZoVrxqaFWcbmhUgHJoV2RyaFZEdmhVKHpoVAh+aFbsfmhV0IJoVLCGaFeUhmhWeIpoVViOaFQ8kmhXHJJoVgCWaFTkmmhXxJpoVqieaFWIomhUbKZoV1CmaFYwqmhVFK5oV/iuaFbYsmhVvLZoVJy6aFeAumhWZL5oVUTCaFQoxmhXCMZoVezKaFTQzmhXsM5oVpTSaFUw9mhUFPpoVvj4DFnXBAxYzwgMWkMwDFk3NAxYLzgMWyM4DFoXPAxZD0AMWANEDFr7RAxZ70gMWOdMDFvbTAxa01AMWcdUDFi/WAxbs1gMWqtcDFmfYAxYl2QMW4tkDFqDaAxZd2wMWG9wDFtjcAxaV3QMWBuIDFsTiAxaB4wMWP+QDFvzkAxa65QMWd+YDFjXnAxYm/gMW5P4DFlUDAxYSBAMWjQUDFksGAxaDCAMWQAkDFv4JAxa7CgMWeQsDFjYMAxb0DAMWsQ0DFm8OAxYsDwMW6g8DFqcQAxZlEQMWIhIDFuASAxadEwMWWxQDFhgVAxbVFQMWkxYDFlAXAxYOGAMWyxgDFokZAxZGGgMWBBsDFsEbAxZ/HAMWPB0DFvodAxa3HgMWdR8DFjIgAxbwIAMWrSEDFmsiAxYoIwMW5SMDFqMkAxZgJQMWHiYDFtsmAxaZJwMWVigDFhQpAxbRKQMWjyoDFkwrAxYKLAMWxywDFoUtAxZCLgMWAC8DFr0vAxZ7MAMWODEDFvUxAxazMgMWcDMDFi40AxbrNAMWqTUDFhA9AxbNPQMWiz4DFkg/bBZuwmwW88NsFlDMbBYSzWwW1c1sFpfObBZaz2wWHdBsFt/QbBai0WwWZNJsFifTbBbq02wWrNRsFm/VbBYx1mwW9NZsFrbXbBZ52GwWPNlsFv7ZbBbB2mwWg9tsFlvibBYd42wW4ONsFqPkbBZl5WwWKOZsFurmbBat52wWuP1sFnv+bBZSBWwWFQZsFuIJbBakCmwWZwtsFioMbBbsDGwWrw1sFnEObBY0D2wW9g9sFrkQbBZ8EWwWPhJsFgETbBbDE2wWhhRsFkkVbBYLFmwWzhZsFpAXbBZTGGwWFhlsFtgZbBabGmwWXRtsFiAcbBbjHGwWpR1sFmgebBYqH2wW7R9sFrAgbBZyIWwWNSJsFvcibBa6I2wWfSRsFj8lbBYCJmwWxCZsFocnbBZKKGwWDClsFs8pbBaRKmwWVCtsFhYsbBbZLGwWnC1sFl4ubBYhL2wW4y9sFqYwbBZpMWwWKzJsFu4ybBawM2wWczRsFjY1bBb4NWwWkj1sFlU+bBYXP9UWucLVFoLD1RaUytUWXcvVFibM1RbvzNUWuM3VFoLO1RZLz9UWFNDVFt3Q1Ram0dUWb9LVFjjT1RYB1NUWy9TVFpTV1RZd1tUWJtfVFu/X1Ra42NUWgdnVFkra1RYT29UWJuLVFu/i1Ra449UWgeTVFkrl1RYT5tUW3ObVFm7+1RZbAtUWJAPVFrcE1RaABdUWSQbVFm0J1RY3CtUWAAvVFskL1RaSDNUWWw3VFiQO1RbtDtUWtg/VFn8Q1RZJEdUWEhLVFtsS1RakE9UWbRTVFjYV1Rb/FdUWyBbVFpIX1RZbGNUWJBnVFu0Z1Ra2GtUWfxvVFkgc1RYRHdUW2h3VFqQe1RZtH9UWNiDVFv8g1RbIIdUWkSLVFloj1RYjJNUW7STVFrYl1RZ/JtUWSCfVFhEo1RbaKNUWoynVFmwq1RY1K9UW/yvVFsgs1RaRLdUWWi7VFiMv1RbsL9UWtTDVFn4x1RZIMtUWETPVFtoz1RajNNUWbDXVFjU21Rb+NtUWED7VFtk+PhdewT4XLMI+F/vCPhfKwz4XQco+FxDLPhffyz4Xrsw+F33NPhdMzj4XG88+F+rPPhe50D4Xh9E+F1bSPhcl0z4X9NM+F8PUPheS1T4XYdY+FzDXPhf/1z4Xztg+F5zZPhdr2j4XseE+F4DiPhdP4z4XHuQ+F4vmPhfUAj4XowM+F3IEPhdBBT4XEAY+F98GPhcaCj4X6Qo+F7gLPheHDD4XVg0+FyUOPhf0Dj4Xwg8+F5EQPhdgET4XLxI+F/4SPhfNEz4XnBQ+F2sVPhc6Fj4XCRc+F9cXPhemGD4XdRk+F0QaPhcTGz4X4hs+F7EcPheAHT4XTx4+Fx4fPhfsHz4XuyA+F4ohPhdZIj4XKCM+F/cjPhfGJD4XlSU+F2QmPhcyJz4XASg+F9AoPhefKT4Xbio+Fz0rPhcMLD4X2yw+F6otPhd5Lj4XRy8+FxYwPhflMD4XtDE+F4MyPhdSMz4XITQ+F/A0Phe/NT4XjjY+F1w3PhcrOD4X+jg+F8k5PhdnOz4XNjw+F3E/pxfuv6cXw8CnF5jBpxdtwqcXQsOnFxfEpxfsxKcXwcWnF2vHpxdAyKcXFcmnF+rJpxe/yqcXlMunF2nMpxc+zacXE86nF+jOpxe9z6cXktCnF2fRpxc80qcXEdOnF+bTpxe71KcXkNWnF2XWpxc616cXD9inF+TYpxe52acXjtqnFwvipxfg4qcXteOnF4rkpxeH7qcXfwKnF1QDpxcpBKcX/gSnF9MFpxeoBqcXJwmnF/wJpxfRCqcXpgunF3sMpxdQDacXJQ6nF/oOpxfPD6cXpBCnF3kRpxdOEqcXIxOnF/gTpxfNFKcXohWnF3cWpxdMF6cXIhinF/cYpxfMGacXoRqnF3YbpxdLHKcXIB2nF/UdpxfKHqcXnx+nF3QgpxdJIacXHiKnF/MipxfII6cXnSSnF3IlpxdHJqcXHCenF/EnpxfGKKcXmymnF3AqpxdFK6cXGiynF+8spxfELacXmS6nF24vpxdDMKcXGDGnF+0xpxfCMqcXlzOnF2w0pxdBNacXFjanF+s2pxfAN6cXlTinF2o5pxc/OqcXFDunF+k7pxcSQKcX50CnF7xBpxeRQhAYTL8QGCjAEBgFwRAY4sEQGL/CEBicwxAYecQQGFbFEBgyxhAYD8cQGOzHEBjJyBAYpskQGIPKEBhgyxAYPMwQGBnNEBj2zRAY084QGLDPEBiN0BAYatEQGEbSEBgj0xAYANQQGN3UEBi61RAYl9YQGHTXEBhQ2BAYLdkQGAraEBjn2hAYzuEQGKviEBiI4xAYBe0QGOLtEBi/7hAYlwIQGHMDEBhQBBAYLQUQGAoGEBihCBAYfQkQGFoKEBg3CxAYFAwQGPEMEBjODRAYqw4QGIcPEBhkEBAYQREQGB4SEBj7EhAY2BMQGLUUEBiRFRAYbhYQGEsXEBgoGBAYBRkQGOIZEBi/GhAYmxsQGHgcEBhVHRAYMh4QGA8fEBjsHxAYySAQGKUhEBiCIhAYXyMQGDwkEBgZJRAY9iUQGNMmEBiwJxAYjCgQGGkpEBhGKhAYIysQGAAsEBjdLBAYui0QGJYuEBhzLxAYUDAQGC0xEBgKMhAY5zIQGMQzEBigNBAYfTUQGFo2EBg3NxAYFDgQGPE4EBjOORAYqjoQGIc7EBhkPBAYQT0QGPs+EBi0QBAYkUEQGG5CEBhLQ3kYXcB5GEHBeRglwnkYCMN5GOzDeRjQxHkYtMV5GJjGeRh8x3kYX8h5GEPJeRgnynkYC8t5GO/LeRjTzHkYt815GJrOeRh+z3kYYtB5GEbReRgq0nkYDtN5GPLTeRjV1HkYudV5GJ3WeRiB13kYZdh5GEnZeRgs2nkYENt5GPTbeRiE33kY2+R5GL7leRjd7HkYwe15GKXueRgdA3kYAQR5GOUEeRjJBXkYrQZ5GHUIeRhYCXkYPAp5GCALeRgEDHkY6Ax5GMwNeRivDnkYkw95GHcQeRhbEXkYPxJ5GCMTeRgHFHkY6hR5GM4VeRiyFnkYlhd5GHoYeRheGXkYQhp5GCUbeRgJHHkY7Rx5GNEdeRi1HnkYmR95GHwgeRhgIXkYRCJ5GCgjeRgMJHkY8CR5GNQleRi3JnkYmyd5GH8oeRhjKXkYRyp5GCsreRgOLHkY8ix5GNYteRi6LnkYni95GIIweRhmMXkYSTJ5GC0zeRgRNHkY9TR5GNk1eRi9NnkYoTd5GIQ4eRhoOXkYTDp5GDA7eRgUPHkY+Dx5GNs9eRi/PnkYoz95GIdAeRhrQXkYT0J5GDNDeRgWRHkY+kR5GN5F4hjtvOIYjcHiGHrC4hhnw+IYVMTiGEHF4hgtxuIYGsfiGAfI4hj0yOIY4cniGM7K4hi6y+IYp8ziGJTN4hiBzuIYbs/iGFvQ4hhH0eIYNNLiGCHT4hgO1OIY+9TiGOjV4hjV1uIYwdfiGK7Y4hib2eIYiNriGHXb4hhi3OIYO97iGCjf4hgV4OIYteTiGKLl4hiP5uIYHOziGAnt4hj27eIY4u7iGM/v4hgQ+eIYKgTiGBcF4hgDBuIY8AbiGMoI4hi3CeIYpAriGJEL4hh9DOIYag3iGFcO4hhED+IYMRDiGB4R4hgKEuIY9xLiGOQT4hjRFOIYvhXiGKsW4hiXF+IYhBjiGHEZ4hheGuIYSxviGDgc4hglHeIYER7iGP4e4hjrH+IY2CDiGMUh4hiyIuIYniPiGIsk4hh4JeIYZSbiGFIn4hg/KOIYKyniGBgq4hgFK+IY8iviGN8s4hjMLeIYuS7iGKUv4hiSMOIYfzHiGGwy4hhZM+IYRjTiGDI14hgfNuIYDDfiGPk34hjmOOIY0zniGL864hisO+IYmTziGIY94hhzPuIYYD/iGE1A4hg5QeIYJkLiGBND4hgAROIY7URLGRi8Sxn8vksZ879LGeDBSxnWwksZzcNLGcTESxm6xUsZscZLGafHSxmeyEsZlMlLGYvKSxmCy0sZeMxLGW/NSxllzksZXM9LGVPQSxlJ0UsZQNJLGTbTSxkt1EsZI9VLGRrWSxkR10sZB9hLGf7YSxn02UsZ69pLGeHbSxnY3EsZz91LGcXeSxm830sZqeFLGZ/iSxmW40sZjeRLGYPlSxlB7EsZOO1LGS7uSxkl70sZHPBLGdD3SxnH+EsZvflLGVYESxlMBUsZQwZLGTkHSxkwCEsZHQpLGRQLSxkKDEsZAQ1LGe4OSxnkD0sZ2xBLGdIRSxnIEksZvxNLGbUUSxmsFUsZoxZLGZkXSxmQGEsZhhlLGX0aSxlzG0sZahxLGWEdSxlXHksZTh9LGUQgSxk7IUsZMSJLGSgjSxkfJEsZFSVLGQwmSxkCJ0sZ+SdLGe8oSxnmKUsZ3SpLGdMrSxnKLEsZwC1LGbcuSxmtL0sZpDBLGZsxSxmRMksZiDNLGX40Sxl1NUsZbDZLGWI3SxlZOEsZTzlLGUY6Sxk8O0sZMzxLGSo9SxkgPksZFz9LGQ1ASxkEQUsZ+kFLGfFCSxnoQ0sZ3kRLGdVFtBkwurQZL7u0GS68tBkuvbQZLL+0GSzAtBkrwbQZKsK0GSrDtBkpxLQZKMW0GSfGtBknx7QZJsi0GSXJtBklyrQZJMu0GSPMtBkjzbQZIs60GSHPtBkh0LQZING0GR/StBkf07QZHtS0GR3VtBkd1rQZHNe0GRvYtBkb2bQZGtq0GRnbtBkZ3LQZGN20GRfetBkU47QZE+S0GRLltBkR57QZDuy0GQ3ttBkM7rQZDO+0GQvwtBkK8bQZBve0GQX5tBkE+rQZ/QS0GfwFtBn7BrQZ+we0GfkJtBn5CrQZ+Au0GfcMtBn1D7QZ9BC0GfQRtBnzErQZ8hO0GfIUtBnxFbQZ8Ba0GfAXtBnvGLQZ7hm0Ge4atBntG7QZ7By0GewdtBnrHrQZ6h+0GeogtBnpIbQZ6CK0GecjtBnnJLQZ5iW0GeUmtBnlJ7QZ5Ci0GeMptBnjKrQZ4iu0GeEstBnhLbQZ4C60Gd8vtBnfMLQZ3jG0Gd0ytBndM7QZ3DS0Gds1tBnbNrQZ2je0Gdk4tBnZObQZ2Dq0Gdc7tBnWPLQZ1j20GdU+tBnUP7QZ1EC0GdNBtBnSQrQZ0kO0GdFEtBnQRR0aNbodGkC7HRpLvB0adcAdGoDBHRqLwh0alcMdGqDEHRqrxR0atcYdGsDHHRrLyB0a1ckdGuDKHRrryx0a9cwdGgDOHRoLzx0aFdAdGiDRHRor0h0aNdMdGkDUHRpL1R0aVdYdGmDXHRpr2B0addkdGoDaHRqL2x0aldwdGqDdHRqr3h0atd8dGuDjHRrr5B0a9eUdGgDnHRor6x0aNewdGkDtHRpL7h0aVe8dGmDwHRpr8R0adfIdGkAGHRpLBx0aVQgdGmAJHRprCh0adQsdGoAMHRqLDR0alQ4dGqAPHRq1ER0awBIdGssTHRrVFB0a4BUdGusWHRr1Fx0aABkdGgsaHRoVGx0aIBwdGisdHRo1Hh0aQB8dGksgHRpVIR0aYCIdGmsjHRp1JB0agCUdGosmHRqVJx0aoCgdGqspHRq1Kh0awCsdGsssHRrVLR0a4C4dGusvHRr1MB0aADIdGgszHRoVNB0aIDUdGis2HRo1Nx0aQDgdGks5HRpVOh0aYDsdGms8HRp1PR0agD4dGos/HRqVQB0aoEEdGqtCHRq1Qx0awEQdGstFhho8uoYar7+GGsbAhhrdwYYa9MKGGgvEhhoixYYaOcaGGlDHhhpnyIYaf8mGGpbKhhqty4YaxMyGGtvNhhryzoYaCdCGGiDRhho30oYak9aGGqrXhhrZ2YYa8NqGGgfchhoe3YYaTN+GGpHihhqo44Yav+SGGtblhhpK64YaYeyGGnjthhqP7oYapu+GGr3whhrU8YYa6/KGGooGhhqhB4YauQiGGtAJhhrnCoYa/guGGhUNhhosDoYaQw+GGnERhhqfE4YathSGGs0VhhrkFoYa/BeGGhMZhhoqGoYaQRuGGlgchhpvHYYahh6GGp0fhhq0IIYayyGGGuIihhr5I4YaECWGGicmhho/J4YaViiGGm0phhqEKoYamyuGGrIshhrJLYYa4C6GGvcvhhoOMYYaJTKGGjwzhhpTNIYaajWGGoE2hhqZN4YasDiGGsc5hhreOoYa9TuGGgw9hhojPoYaOj+GGlFAhhpoQYYaf0KGGpZDhhqtRIYaxEXvGvq/7xoewe8aQ8LvGmjD7xqMxO8ascXvGtbG7xr7x+8aH8nvGkTK7xppy+8ajczvGrLN7xrXzu8a+8/vGiDR7xpF0u8ajtTvGrPV7xr81+8aRdrvGmrb7xqP3O8a2N7vGv3f7xpG4u8aa+PvGpDk7xqQ7O8ate3vGtru7xr+7+8aI/HvGkjy7xps8+8akfTvGrb17xrcBu8aAQjvGiUJ7xpKCu8abwvvGpQM7xq4De8aAhjvGicZ7xpwG+8auh3vGt4e7xoDIO8aKCHvGkwi7xpxI+8aliTvGrsl7xrfJu8aBCjvGikp7xpNKu8acivvGpcs7xq7Le8a4C7vGgUw7xopMe8aTjLvGnMz7xqXNO8avDXvGuE27xoFOO8aKjnvGk867xp0O+8amDzvGr097xriPu8aBkDvGitB7xp0Q+8amUTvGr5FWBuAwVgbtMJYG+fDWBsbxVgbT8ZYG4LHWBtU0lgbh9NYG7vUWBvv1VgbItdYG1bYWBuK2VgbvtpYG/HbWBuM31gbwOBYG/ThWBsn41gbW+RYG5HrWBvF7Fgb+e1YGyzvWBtg8FgblPFYG8fyWBv781gbL/VYG2L2WBtqCFgbnglYG9EKWBtxGlgbpRtYG9kcWBsMHlgbQB9YG3QgWBunIVgb2yJYGw8kWBtCJVgbdiZYG6onWBveKFgbESpYG0UrWBt5LFgbrC1YG+AuWBsUMFgbRzFYG3syWBuvM1gb4jRYGxY2WBtKN1gbfjhYG7E5WBvlOlgbGTxYG0w9wRtSusEbMMPBG9zPwRtk0sEbqdPBG+3UwRsx1sEbQ9vBG8vdwRsQ38EbVODBG5jhwRvd4sEbu+vBG//swRtD7sEbiO/BG8zwwRsQ8sEbVfPBG5n0wRvd9cEbIvfBG4oVwRubGsEb3xvBGyMdwRtoHsEbrB/BG/AgwRs1IsEbeSPBG70kwRsCJsEbRifBG4oowRvPKcEbEyvBG1cswRucLcEb4C7BGyQwwRtpMcEbrTLBG/EzwRs2NcEbejbBG743wRsDOcEbRzoqHMnPKhx30iocztMqHCXVKhx71iocKdkqHC7dKhyF3ioc298qHDLhKhyJ4iockuoqHOnrKhxA7Socl+4qHO7vKhxF8Socm/IqHPLzKhxJ9SocoPYqHBcUKhxuFSocIBwqHHcdKhzOHiocJSAqHHshKhzSIiocKSQqHIAlKhzXJiocLigqHIUpKhzbKiocMiwqHIktKhzgLiocNzAqHI4xKhzpNiocQDgqHJc5kxy0z5McINGTHM/Wkxym2ZMcEduTHOndkxxU35McwOCTHLHqkxwd7JMcie2THPTukxxg8JMczPGTHDfzkxyj9JMcD/aTHE8VkxysIJMcFyKTHIMjkxzvJJMcWiaTHMYnkxwxKZMcnSqTHAkskxx0LZMcTDCTHLcx/Bydz/wcINH8HNXq/BxY7Pwc2+38HF7v/Bzh8PwcZPL8HOfz/Bxq9fwc7fb8HK4W/BzHIvwcSiT8HM0l/BxRJ/wc1Cj8HFcqZR2+0mUdXNRlHfnVZR012WUd09plHXHcZR0O3mUdrN9lHV/pZR396mUdmuxlHTjuZR3W72UddPFlHRLzZR2v9GUdTfZlHev3ZR2hFmUdjyNlHS0lZR3LJmUdaShlHQcqZR2kK2Ud9TZlHTE6zh0g0c4d3NLOHRLYzh3O2c4di9vOHfXlzh2y584dbunOHSvrzh3n7M4dpO7OHWDwzh0c8s4d2fPOHZX1zh1S984dThjOHQsazh3uJ84dqynOHWcrNx5A3jceIOA3HsDlNx6g5zcegOk3HmDrNx5A7TceIO83HgDxNx7g8jcewPQ3HqD2Nx6A+DceoAU3HkApoB4916AeZN+gHm7hoB5446AegeWgHovnoB6V6aAen+ugHqjtoB6y76AevPGgHsbzoB7P9aAe2fegHh0GoB7DKAkfSdwJH8DgCR/74gkfcucJH67pCR/p6wkfJe4JH2DwCR+b8gkf1/QJHxL3CR93BAkfsgYJH/Il";
function createGlobe() {
  globe = new THREE.Group(); spin = new THREE.Group();
  globe.add(spin); globe.visible = false; morph.add(globe);
  const toVec = (lat, lon, r = 1) => {
    const a = (lat * Math.PI) / 180, b = (lon * Math.PI) / 180;
    return new THREE.Vector3(Math.cos(a) * Math.sin(b) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(b) * r);
  };
  const zAxis = new THREE.Vector3(0, 0, 1);
  const onSurface = (mesh, p, lift = 1.003) => {
    mesh.position.copy(p).multiplyScalar(lift);
    mesh.quaternion.setFromUnitVectors(zAxis, p.clone().normalize());
    return mesh;
  };
  spin.add(new THREE.Mesh(
    new THREE.SphereGeometry(.995, mobile() ? 32 : 64, mobile() ? 24 : 48),
    new THREE.MeshStandardMaterial({ color: '#f4f7f8', emissive: '#e6ecee', emissiveIntensity: .25, roughness: .9, metalness: 0 })
  ));
  {
    const raw = Uint8Array.from(atob(LAND_SOURCE), c => c.charCodeAt(0)), dv = new DataView(raw.buffer), stride = mobile() ? 2 : 1;
    const n = Math.ceil(raw.length / 4 / stride);
    const dots = new THREE.InstancedMesh(
      new THREE.CircleGeometry(.0066, mobile() ? 4 : 6),
      new THREE.MeshBasicMaterial({ color: '#00a6d6', toneMapped: false }),
      n
    );
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < n; i++) {
      const sourceIndex = i * stride * 4;
      const p = toVec(dv.getInt16(sourceIndex, true) / 100, dv.getInt16(sourceIndex + 2, true) / 100, 1.001);
      dots.setMatrixAt(i, m4.compose(p, q.setFromUnitVectors(zAxis, p.clone().normalize()), one));
    }
    spin.add(dots);
  }
  /* Soft blue atmosphere around the edge. */
  globe.add(new THREE.Mesh(
    new THREE.SphereGeometry(1.2, mobile() ? 32 : 64, mobile() ? 24 : 48),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false,
      uniforms: { c: { value: new THREE.Color('#00a6d6') } },
      vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 c; varying vec3 n; void main(){ float d = clamp(-n.z, 0.0, 1.0); gl_FragColor = vec4(c, pow(d, 2.2) * 0.55); }'
    })
  ));
  /* Dammam (plants), Riyadh and Jeddah (stores), from the company profile. */
  globeHub = toVec(26.43, 50.1);
  const accentMat = new THREE.MeshBasicMaterial({ color: '#00a6d6', toneMapped: false });
  spin.add(onSurface(new THREE.Mesh(new THREE.CircleGeometry(.03, mobile() ? 12 : 24), accentMat), globeHub, 1.004));
  pulseMat = new THREE.MeshBasicMaterial({ color: '#00a6d6', toneMapped: false, transparent: true, depthWrite: false });
  pulse = onSurface(new THREE.Mesh(new THREE.RingGeometry(.034, .042, mobile() ? 20 : 40), pulseMat), globeHub, 1.005);
  spin.add(pulse);
  /* Export lines drawn from Dammam. Destinations are illustrative until the factory shares its export list. */
  const DEST = [
    [25.2, 55.3], [29.4, 47.9], [23.6, 58.4], [31.9, 35.9], [30.0, 31.2], [33.9, 35.5],
    [41.0, 28.9], [52.5, 13.4], [48.9, 2.4], [40.4, -3.7], [45.5, 9.2], [51.5, -0.1],
    [33.6, -7.6], [6.5, 3.4], [-1.3, 36.8], [9.0, 38.7], [-26.2, 28.0], [24.9, 67.0],
    [19.1, 72.9], [23.8, 90.4], [1.35, 103.8], [13.7, 100.5], [41.3, 69.2], [55.8, 37.6]
  ];
  globeSegs = mobile() ? 28 : 56; globeRad = mobile() ? 3 : 5;
  arcs = DEST.map(([la, lo], i) => {
    const a = globeHub.clone(), b = toVec(la, lo), ang = a.angleTo(b), h = .03 + ang * .17, sn = Math.sin(ang), pts = [];
    for (let s = 0; s <= globeSegs; s++) {
      const t = s / globeSegs, w1 = Math.sin((1 - t) * ang) / sn, w2 = Math.sin(t * ang) / sn;
      pts.push(a.clone().multiplyScalar(w1).add(b.clone().multiplyScalar(w2)).multiplyScalar(1.004 + h * Math.sin(Math.PI * t)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, globeSegs, .0045, globeRad, false), accentMat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.016, 12, 8), accentMat);
    const end = onSurface(new THREE.Mesh(new THREE.CircleGeometry(.014, mobile() ? 8 : 16), accentMat), b, 1.004);
    spin.add(tube, head, end);
    tube.userData = { curve, head, end, phase: (i * .618) % 1 };
    return tube;
  });
  tHub = document.createElement('span');
  tHub.id = 'tHub';
  tHub.style.cssText = 'position:fixed;left:0;top:0;z-index:3;pointer-events:none;opacity:0;background:#fff;border:1px solid rgba(20,37,45,.12);border-radius:4px;padding:8px 10px;font:600 12px/1.4 Manrope,sans-serif;color:#14252d;box-shadow:0 8px 24px rgba(20,37,45,.08);white-space:nowrap';
  tHub.textContent = document.documentElement.dir === 'rtl' ? 'الدمام · المصنع' : 'Dammam · Factory';
  document.body.append(tHub);
}
/* The globe only exists on the homepage story; other pages never show it. */
function ensureStoryGroups() {
  if (document.body.dataset.route !== 'home') return;
  createPanels();
  boardFormation();
  houseFormation();
  globeFormation();
  if (!globe) createGlobe();
}
/* One set of twelve XPS panels morphs between the board, the house and the globe. */
function createPanels() {
  if (morph) return;
  morph = new THREE.Group();
  scene.add(morph);
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  panelMaterial = materials[config.finish === 'rough' ? 1 : 0].clone();
  for (let i = 0; i < PANEL_COUNT; i++) {
    const panel = new THREE.Mesh(geometry, panelMaterial);
    panel.castShadow = panel.receiveShadow = true;
    morph.add(panel);
    panels.push(panel);
  }
  stampMesh = new THREE.Mesh(new THREE.PlaneGeometry(.27, .09), stampMaterial);
  stampMesh.position.set(-.29, -.125, -config.thickness / 2000 - .002);
  stampMesh.rotation.y = Math.PI;
  morph.add(stampMesh);
  const backTexture = new THREE.TextureLoader().load('assets/images/back-print.png', () => { dirty = true; });
  backTexture.encoding = THREE.sRGBEncoding;
  backTexture.minFilter = THREE.LinearFilter;
  backTexture.generateMipmaps = false;
  textures.push(backTexture);
  /* The print is a 100 x 20 cm strip on a 125 x 60 cm board, shown on the front. */
  printMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, .2),
    new THREE.MeshBasicMaterial({ map: backTexture, transparent: true, opacity: 1, depthWrite: false, toneMapped: false })
  );
  printMesh.position.set(0, 0, config.thickness / 2000 + .002);
  morph.add(printMesh);
  /* Block insert: the hero board morphs into this foam sample and back. */
  blockGroup = new THREE.Group();
  blockGroup.visible = false;
  morph.add(blockGroup);
  import('https://unpkg.com/three@0.143.0/examples/jsm/loaders/GLTFLoader.js')
    .then(({ GLTFLoader }) => {
      new GLTFLoader().load('models/block-insert.glb', gltf => {
        const wrap = new THREE.Group();
        wrap.add(gltf.scene);
        const first = new THREE.Box3().setFromObject(wrap).getSize(new THREE.Vector3());
        /* Authored Z-up: lay the long axis across the board face. */
        if (first.z > first.x) wrap.rotation.y = Math.PI / 2;
        wrap.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(wrap);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const factor = 1.15 / Math.max(size.x, size.y, size.z);
        const centered = new THREE.Group();
        centered.add(wrap);
        centered.position.copy(center).multiplyScalar(-1);
        const norm = new THREE.Group();
        norm.add(centered);
        norm.scale.setScalar(factor);
        blockGroup.add(norm);
        gltf.scene.traverse(o => {
          if (!o.isMesh) return;
          o.castShadow = o.receiveShadow = true;
          /* Exact board material, cloned only so it can fade independently. */
          const mat = panelMaterial.clone();
          /* The CAD export can have inconsistent winding; render both sides. */
          mat.side = THREE.DoubleSide;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
          mat.alphaTest = 0;
          o.material = mat;
          blockMaterials.push(mat);
        });
        canvas.dataset.block = String(blockMaterials.length);
        dirty = true;
      }, undefined, error => console.warn('STAYROMAX: block insert unavailable.', error.message));
    })
    .catch(error => console.warn('STAYROMAX: GLTFLoader unavailable.', error.message));
}
function boardFormation() {
  const thickness = config.thickness / 1000, half = thickness / 2, step = thickness / PANEL_COUNT, lap = .012;
  FORMATIONS.board = [];
  for (let i = 0; i < PANEL_COUNT; i++) {
    const skin = i < PANEL_COUNT / 2 ? -1 : 1;
    const n = i % (PANEL_COUNT / 2);
    FORMATIONS.board.push({
      /* Offset on all edges, so the lapped shoulder shows all round. */
      p: [-skin * lap / 2, skin * lap / 2, skin * (half - (n + .5) * step)],
      q: [0, 0, 0, 1],
      s: [1.25 - lap, .6 - lap, step]
    });
  }
  if (stampMesh) stampMesh.position.z = -half - .002;
  if (printMesh) printMesh.position.z = half + .002;
}
function houseFormation() {
  const W = 3.2, TH = .4, D = 2.0, HP = Math.PI / 2, RA = .56;
  const localEuler = new THREE.Euler(), localQuaternion = new THREE.Quaternion();
  const target = (p, r, s) => {
    localEuler.set(r[0], r[1], r[2]);
    localQuaternion.setFromEuler(localEuler);
    return {
      p: p.map(v => v * HOUSE_SCALE),
      q: [localQuaternion.x, localQuaternion.y, localQuaternion.z, localQuaternion.w],
      s: s.map(v => v * HOUSE_SCALE)
    };
  };
  FORMATIONS.house = [
    target([0, -1.05, 0], [0, 0, 0], [W * .9375, TH * .5, D * 1.2]),
    target([0, -.1, -1.11], [-HP, 0, 0], [W * .9375, TH * .45, D * .85]),
    target([-1.41, -.1, 0], [-HP, 0, -HP], [W * .75, TH * .45, D * .85]),
    target([1.41, -.1, 0], [-HP, 0, -HP], [W * .75, TH * .45, D * .85]),
    target([0, 1.06, .72], [RA, 0, 0], [W * 1.03, TH * .45, D * .86]),
    target([0, 1.06, -.72], [-RA, 0, 0], [W * 1.03, TH * .45, D * .86])
  ];
  /* Open-ended house: the six spare panels hide inside it. */
  while (FORMATIONS.house.length < PANEL_COUNT) {
    FORMATIONS.house.push(target([0, 0, 0], [0, 0, 0], [.001, .001, .001]));
  }
}
function globeFormation() {
  /* The globe is its own object: the panels tuck away instead of forming ribs. */
  FORMATIONS.globe = [];
  while (FORMATIONS.globe.length < PANEL_COUNT) {
    FORMATIONS.globe.push({ p: [0, 0, 0], q: [0, 0, 0, 1], s: [.001, .001, .001] });
  }
}
function applyFormations(boardW, houseW, globeW) {
  if (!panels.length) return;
  const total = boardW + houseW + globeW;
  if (total <= 0) return;
  const wB = boardW / total, wH = houseW / total, wG = globeW / total;
  for (let i = 0; i < PANEL_COUNT; i++) {
    const a = FORMATIONS.board[i];
    const b = FORMATIONS.house[i] || a;
    const c = FORMATIONS.globe[i] || a;
    if (!a) continue;
    const panel = panels[i];
    panel.position.set(
      a.p[0] * wB + b.p[0] * wH + c.p[0] * wG,
      a.p[1] * wB + b.p[1] * wH + c.p[1] * wG,
      a.p[2] * wB + b.p[2] * wH + c.p[2] * wG
    );
    panel.scale.set(
      a.s[0] * wB + b.s[0] * wH + c.s[0] * wG,
      a.s[1] * wB + b.s[1] * wH + c.s[1] * wG,
      a.s[2] * wB + b.s[2] * wH + c.s[2] * wG
    );
    morphQa.set(...a.q);
    morphQb.set(...b.q);
    morphQc.set(...c.q);
    const q = morphQa;
    if (wH > 0 && wB + wH > 0) q.slerp(morphQb, wH / (wB + wH));
    if (wG > 0 && wB + wH + wG > 0) q.slerp(morphQc, wG / (wB + wH + wG));
    panel.quaternion.copy(q);
  }
}
function updateGlobe(w, t) {
  if (!globe) return;
  globe.visible = w > .01;
  if (!globe.visible) { tHub.style.opacity = 0; return; }
  const m = mobile(), reduce = motionQuery.matches;
  globe.scale.setScalar(Math.max(.001, w * (m ? .5 : 1)));
  globe.rotation.set(.42, 0, 0);
  spin.rotation.set(0, -.8 + (reduce ? 0 : Math.sin(t * .16) * .26), 0);
  const ph = (t * .55) % 1;
  pulse.scale.setScalar(1 + ph * 2.4);
  pulseMat.opacity = reduce ? 0 : 1 - ph;
  arcs.forEach(tube => {
    const u = tube.userData, x = reduce ? .5 : (t / 3.8 + u.phase) % 1;
    const head = Math.min(1, x / .42), tail = Math.max(0, (x - .62) / .38);
    const s0 = Math.floor(tail * globeSegs), s1 = Math.ceil(head * globeSegs);
    tube.geometry.setDrawRange(s0 * globeRad * 6, Math.max(0, s1 - s0) * globeRad * 6);
    u.head.visible = head > 0 && head < 1;
    if (u.head.visible) u.head.position.copy(u.curve.getPoint(head));
    u.end.scale.setScalar(head >= 1 && tail < 1 ? 1 : .001);
  });
  if (mobile()) tHub.style.opacity = '0';
  else {
    /* Label on Dammam, hidden when it turns to the back of the globe. */
    globe.updateMatrixWorld();
    hubW.copy(globeHub).multiplyScalar(1.02);
    spin.localToWorld(hubW);
    globe.getWorldPosition(gC);
    const facing = toCam.copy(camera.position).sub(hubW).normalize().dot(outN.copy(hubW).sub(gC).normalize());
    const op = facing > .15 ? Math.min(1, w * 1.4) : 0;
    tHub.style.opacity = op.toFixed(3);
    if (op > .01) {
      hubScreen.copy(hubW).project(camera);
      tHub.style.transform = `translate(${((hubScreen.x + 1) / 2) * innerWidth}px,${((1 - hubScreen.y) / 2) * innerHeight - 10}px) translate(-50%,-100%)`;
    }
  }
}

function makeShadow() {
  const source = document.createElement('canvas'); source.width = source.height = 128;
  const ctx = source.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 63);
  gradient.addColorStop(0, 'rgba(38,66,73,.3)'); gradient.addColorStop(.3, 'rgba(38,66,73,.15)'); gradient.addColorStop(1, 'rgba(38,66,73,0)');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(source); textures.push(texture);
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, opacity: .6 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.4; scene.add(shadow);
}

function refreshChapters() {
  chapters = [...document.querySelectorAll('.story-chapter[data-scene]')].map(element => ({
    name: element.dataset.scene,
    y: element.getBoundingClientRect().top + scrollY,
    height: element.offsetHeight
  })).filter(chapter => poses[chapter.name]);
  /* Cache the phone stage geometry: reading it per frame forced layout. */
  mobileSlots = [...document.querySelectorAll('.mobile-board-slot')].map(slot => ({
    top: slot.getBoundingClientRect().top + scrollY,
    width: slot.offsetWidth,
    height: slot.offsetHeight,
    name: slot.parentElement.dataset.scene
  })).filter(slot => slot.height > 0 && poses[slot.name]);
  cachedHeight = document.documentElement.scrollHeight;
  if (tHub) tHub.textContent = document.documentElement.dir === 'rtl' ? 'الدمام · المصنع' : 'Dammam · Factory';
  dirty = true;
}

function targetPose() {
  const route = document.body.dataset.route || 'home';
  if (!mobile() || route !== 'home') canvas.style.clipPath = '';
  if (mobile() && route === 'home') {
    const height = canvas.clientHeight || innerHeight;
    const scroll = scrollY;
    let selected, distance = Infinity;
    for (const slot of mobileSlots) {
      const top = slot.top - scroll, bottom = top + slot.height;
      if (bottom <= 0 || top >= height) continue;
      const center = (top + bottom) / 2;
      const gap = Math.abs(center - height / 2);
      if (gap < distance) {
        distance = gap;
        selected = { top, bottom, center, width: slot.width, height: slot.height, name: slot.name };
      }
    }
    if (!selected) {
      canvas.style.opacity = '0';
      return { ...poses.hero, opacity: 0, explode: 1, mobileSlot: true };
    }
    const { top, bottom, center, name } = selected;
    const worldHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const clip = 'inset(' + Math.max(0, top) + 'px 0 ' + Math.max(0, height - bottom) + 'px 0)';
    if (canvas.style.clipPath !== clip) canvas.style.clipPath = clip;
    if (canvas.style.opacity !== '1') canvas.style.opacity = '1';
    diagnostics.chapter = name;
    const pose = poses[name];
    const fit = Math.min(1.7, worldHeight * selected.width / height * .7, worldHeight * selected.height / height * .9);
    return { ...pose, x: 0, y: (.5 - center / height) * worldHeight, scale: fit,
      opacity: pose.opacity, explode: 1, mobileSlot: true };
  }
  if (route !== 'home') {
    const show = route === 'product';
    canvas.style.opacity = show ? '1' : '0';
    const pose = { ...poses.products, x: -1.65, y: -.5 };
    if (/application/.test(route)) Object.assign(pose, poses.applications);
    if (!show) pose.opacity = 0;
    if (mobile()) Object.assign(pose, { x: 0, y: -.25, scale: 1.65 });
    else if (innerWidth < 1100) { pose.x *= .7; pose.scale *= .85; }
    pose.explode = 1; diagnostics.chapter = route;
    return pose;
  }
  canvas.style.opacity = '1';
  /* Never read scrollHeight per frame: it forces layout. Resize/route refresh
     the chapter cache instead. */
  if (!chapters.length) refreshChapters();
  const viewportHeight = canvas.clientHeight || innerHeight;
  const y = Math.max(0, scrollY) + viewportHeight * .34;
  let index = 0;
  while (index < chapters.length - 1 && y >= chapters[index + 1].y) index++;
  const a = chapters[index] || { name: 'hero', y: 0, height: innerHeight };
  const b = chapters[Math.min(index + 1, chapters.length - 1)] || a;
  const blendStart = a.y + Math.max(a.height * .62, viewportHeight * .45);
  const blend = b === a ? 0 : smooth(clamp((y - blendStart) / Math.max(1, b.y - blendStart), 0, 1));
  diagnostics.chapter = blend > .5 ? b.name : a.name;
  const pose = {};
  for (const key of Object.keys(poses.hero)) pose[key] = lerp(poses[a.name][key], poses[b.name][key], blend);
  if (mobile()) {
    pose.x = 0;
    const mobileY = name => name === 'hero' ? -1.38 : -.86;
    pose.y = lerp(mobileY(a.name), mobileY(b.name), blend);
    pose.scale *= lerp(a.name === 'hero' ? .53 : .58, b.name === 'hero' ? .53 : .58, blend);
    pose.rx *= .8; pose.ry *= .7;
    const mobileOpacity = name => poses[name].opacity * (name === 'manufacturing' || name === 'quality' ? .3 : .9);
    pose.opacity = lerp(mobileOpacity(a.name), mobileOpacity(b.name), blend);
  } else if (innerWidth < 1100) { pose.x *= .7; pose.scale *= .85; }
  pose.explode = a.name === 'applications' ? smooth(clamp((y - a.y) / Math.max(1, a.height * .43), 0, 1)) : b.name === 'applications' ? 0 : 1;
  // Fade in during arrival, then finish fading before departure starts.
  const fadeDistance = Math.min(viewportHeight * .22, (blendStart - a.y) * .4);
  pose.edgeCallout = b.name === 'engineering' && a !== b
    ? smooth(clamp((blend - .5) / .5, 0, 1))
    : a.name === 'engineering'
      ? 1 - smooth(clamp((y - (blendStart - fadeDistance)) / Math.max(1, fadeDistance), 0, 1))
      : 0;
  pose.finalWeight = a.name === 'final' ? 1 : b.name === 'final' ? blend : 0;
  if (document.documentElement.dir === 'rtl') pose.x *= -1;
  return pose;
}

function updateEdgeCallout(opacity) {
  const label = document.querySelector('[data-scene=engineering] .annotation');
  if (!label) return;
  label.classList.add('board-callout');
  if (!opacity || config.edge !== 'shiplap' || innerWidth <= 850) {
    label.style.visibility = 'hidden';
    return;
  }
  const rtl = document.documentElement.dir === 'rtl';
  // The exposed step is halfway across the 12 mm lower ledge, at the seam between skins.
  edgeAnchor.set(rtl ? -.46 : .46, -.294, 0);
  product.updateMatrixWorld(true);
  edgeAnchor.applyMatrix4(product.matrixWorld).project(camera);
  const x = (edgeAnchor.x + 1) * (canvas.clientWidth || innerWidth) / 2;
  const y = (1 - edgeAnchor.y) * (canvas.clientHeight || innerHeight) / 2;
  const copy = label.parentElement.querySelector('.copy').getBoundingClientRect();
  const width = label.offsetWidth;
  const height = label.offsetHeight;
  const left = rtl ? x - width - 32 : x + 32;
  const top = y + 28;
  const overlapsCopy = left < copy.right + 12 && left + width > copy.left - 12
    && top < copy.bottom && top + height > copy.top;
  label.style.visibility = left >= 8 && left + width <= innerWidth - 8
    && top >= 96 && top + height <= (canvas.clientHeight || innerHeight) - 8
    && !overlapsCopy ? 'visible' : 'hidden';
  label.style.opacity = motionQuery.matches ? '1' : String(opacity);
  label.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
}

function resize() {
  if (!renderer) return;
  const width = canvas.clientWidth || innerWidth;
  const height = canvas.clientHeight || innerHeight;
  camera.aspect = width / height; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile() ? 1 : 1.5));
  renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false);
  if (morph) globeFormation();
  refreshChapters();
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  if (document.hidden || !initialized) return;
  const dt = Math.min((now - (lastTime || now)) / 1000, .05); lastTime = now;
  // Sustained slow frames lower only render resolution, never scene geometry.
  slowFrameCount = dt > .028 ? slowFrameCount + 1 : Math.max(0, slowFrameCount - 1);
  if (slowFrameCount > 90 && renderer.getPixelRatio() > 1) {
    renderer.setPixelRatio(1); renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false); slowFrameCount = 0;
  }
  const active = !paused && !motionQuery.matches;
  if (active) time += dt;
  const target = targetPose();
  const entryT = active ? clamp((now - entryStart - 200) / 1400, 0, 1) : 1;
  const entryOffset = scrollY < 10 && diagnostics.chapter === 'hero' ? -2.5 * Math.pow(1 - entryT, 3) : 0;
  /* While the hero carousel is settling, track the scroll pose directly: the
     scroll is already smoothed and the extra damping reads as lag. */
  const damping = motionQuery.matches || target.mobileSlot || heroExit ? 1 : 1 - Math.exp(-dt * 5.5);
  let delta = 0;
  for (const key of Object.keys(current)) {
    const difference = target[key] - current[key];
    delta += Math.abs(difference);
    current[key] += difference * damping;
  }
  const inspect = mode === 'inspect';
  if (inspect !== inspectPose) { inspectPose = inspect; dirty = true; }
  const idle = active && !inspect && diagnostics.chapter === 'hero' ? Math.sin(time * .5) * .018 : 0;
  let boardY = current.y + (target.mobileSlot ? 0 : entryOffset + idle);
  if (target.finalWeight) {
    const section = document.querySelector('.final-chapter');
    const actions = section?.querySelector('.actions');
    if (actions) {
      const height = canvas.clientHeight || innerHeight;
      const center = (actions.getBoundingClientRect().bottom + section.getBoundingClientRect().bottom) / 2;
      const visibleWorldHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const anchoredY = (.5 - center / height) * visibleWorldHeight;
      boardY = lerp(boardY, anchoredY, target.finalWeight);
    }
  }
  product.position.set(current.x, boardY, 0);
  product.scale.setScalar(current.scale);
  euler.set(target.rx + (inspect ? manualX : pointer.y * .025) + (diagnostics.chapter === 'hero' ? .75 * Math.pow(1 - entryT, 2) : 0), target.ry + (inspect ? manualY : pointer.x * .035), target.rz);
  if (application === 'wall' && current.assembly > .5) euler.x *= .3;
  targetQuaternion.setFromEuler(euler); quaternion.slerp(targetQuaternion, damping);
  product.quaternion.copy(quaternion);
  updateEdgeCallout(target.edgeCallout);
  board.visible = current.opacity > .015;
  board.traverse(child => { if (child.isMesh) { child.material.transparent = child.material === stampMaterial || current.opacity < .999; child.material.opacity = child.material === stampMaterial ? current.opacity * .75 * (1 - current.assembly) : current.opacity; } });
  cells.visible = current.cells > .01;
  cells.material.opacity = current.cells * current.opacity;
  assembly.visible = current.assembly > .01;
  assembly.children.forEach(mesh => {
    const spread = current.assembly * (.3 + .7 * target.explode);
    mesh.position.z = mesh.userData.explodedZ * spread;
    mesh.material.transparent = current.assembly < .999;
    mesh.material.opacity = current.assembly * current.opacity;
  });
  if (document.body.dataset.route === 'home' && morph) {
    board.visible = false;
    assembly.visible = false;
    cells.visible = false;
    morph.position.set(current.x, boardY, 0);
    morph.scale.setScalar(current.scale);
    morph.quaternion.copy(quaternion);
    applyFormations(1 - current.house - current.globe, current.house, current.globe);
    /* Hero idle loop: the board and the block trade front/back places. */
    /* Stop the carousel as soon as the page starts scrolling, so it can settle
       back to the plain board before the pose blends into the next chapter. */
    const heroActive = diagnostics.chapter === 'hero' && scrollY < 24 && current.house < .01 && current.globe < .01;
    /* The carousel only starts once the page is fully back at the top, so the
       block stays parked behind the board on the way up and cannot pop in. */
    const heroHome = heroActive && scrollY < 2;
    if (!motionQuery.matches && !Number.isFinite(blockAt)) {
      if (heroExit) {
        /* Finish the turn at the carousel's own speed: same 1.4 s half-turn
           and easing, skipping the hold in between. */
        const phase = ((heroTime % HERO_CYCLE) + HERO_CYCLE) % HERO_CYCLE;
        if (phase >= 4.4 && phase < 7.4) heroTime += 7.4 - phase;
        else if (phase >= 3 || phase >= 7.4) heroTime += dt;
        if (heroTurnAt(heroTime) % 2 < .001) {
          heroExit = false;
          /* The turn that a wheel/touch started is done: let the page scroll. */
          if (heroLock) {
            heroLock = false;
            if (heroLockStoppedLenis) window.stayromaxLenis?.start();
            heroLockStoppedLenis = false;
          }
        }
      } else if (heroHome && !paused) heroTime += dt;
      else if (heroTurnAt(heroTime) % 2 > .001) heroExit = true;
    }
    const heroTurn = heroTurnAt(heroTime);
    const heroS = Number.isFinite(blockAt) ? clamp(blockAt, 0, 1) : motionQuery.matches ? 0 : heroTurn / 2;
    if (heroHome && !heroExit) heroMix += (1 - heroMix) * Math.min(1, dt * 6);
    else if (heroExit) heroMix = clamp(2 - heroTurn, 0, 1);
    else heroMix += (0 - heroMix) * Math.min(1, dt * 6);
    /* The block rides along only in the chapters where it belongs (1, 2, 4,
       6 and the last, counting the hero as 1) and never in the assembly. */
    const blockChapter = diagnostics.chapter === 'hero';
    blockGate += ((blockChapter ? 1 : 0) - blockGate) * Math.min(1, dt * 8);
    canvas.dataset.blockGate = blockGate.toFixed(2);
    /* Front/back swap: the back object sits far behind and small, centred on
       the board so it never pushes the composition sideways. Neither object
       turns around, so their front faces always face the viewer. */
    const theta = heroS * Math.PI * 2;
    const sinT = Math.sin(theta), cosT = Math.cos(theta);
    const boardDepth = (cosT + 1) / 2;
    const blockDepth = 1 - boardDepth;
    const boardScale = lerp(.68, 1, boardDepth);
    const boardOffsetX = .55 * sinT;
    /* The one at the back keeps a side offset so it peeks out from behind. */
    const boardPeekX = boardOffsetX - .5 * (1 - boardDepth);
    const blockPeekX = -boardOffsetX + .5 * (1 - blockDepth);
    /* Lift the two apart while they pass each other. */
    const swapArc = Math.sin(Math.PI * heroS * 2);
    const boardOffsetY = .5 * (1 - boardDepth) - .3 * swapArc;
    const blockCarouselY = .5 * (1 - blockDepth) + .3 * swapArc;
    const boardZ = -.6 + .6 * cosT;
    panelMaterial.opacity = 1;
    panelMaterial.transparent = false;
    panels.forEach(panel => {
      panel.position.multiplyScalar(boardScale);
      panel.position.x += boardPeekX;
      panel.position.y += boardOffsetY;
      panel.position.z += boardZ;
      panel.scale.multiplyScalar(boardScale);
      panel.visible = true;
      panel.castShadow = true;
    });
    if (blockGroup) {
      blockGroup.visible = blockMaterials.length > 0 && blockGate > .002;
      if (blockGroup.visible) {
        /* Blend the hero carousel into the quiet behind-the-product spot, so
           leaving the hero never pops the block to a new place. */
        const mix = smoother(heroMix);
        const spot = BLOCK_SPOTS[diagnostics.chapter] || BLOCK_SPOTS.engineering;
        blockTarget.set(
          lerp(spot.x, blockPeekX, mix),
          lerp(spot.y, blockCarouselY, mix),
          lerp(spot.z, -.6 - .6 * cosT, mix),
        );
        const spotScale = lerp(spot.s, lerp(.68, 1, blockDepth), mix);
        /* Damp between chapter spots so the sample glides instead of popping. */
        if (!blockPoseInit) {
          blockPose.copy(blockTarget);
          blockPoseScale = spotScale;
          blockPoseInit = true;
        } else {
          const blend = 1 - Math.exp(-dt * 6);
          blockPose.lerp(blockTarget, blend);
          blockPoseScale = lerp(blockPoseScale, spotScale, blend);
        }
        blockGroup.position.copy(blockPose);
        blockGroup.scale.setScalar(blockPoseScale);
        blockMaterials.forEach(mat => {
          mat.transparent = blockGate < .999;
          mat.opacity = blockGate;
          mat.depthWrite = blockGate > .5;
        });
        blockGroup.traverse(o => { if (o.isMesh) o.castShadow = blockGate > .5; });
      }
    }
    canvas.dataset.morph = heroS.toFixed(3);
    if (stampMesh) {
      stampMesh.position.set(-.29 * boardScale + boardPeekX, -.125 * boardScale + boardOffsetY, (-config.thickness / 2000 - .002) * boardScale + boardZ);
      stampMesh.scale.setScalar(boardScale);
      stampMesh.material.opacity = .75 * Math.max(0, 1 - (current.house + current.globe) * 2) * current.opacity;
      stampMesh.visible = stampMesh.material.opacity > .01;
    }
    if (printMesh) {
      printMesh.position.set(boardPeekX, boardOffsetY, (config.thickness / 2000 + .002) * boardScale + boardZ);
      printMesh.scale.setScalar(boardScale);
      printMesh.material.opacity = Math.max(0, 1 - (current.house + current.globe) * 2);
      printMesh.visible = printMesh.material.opacity > .01;
    }
  }
  shadow.position.x = current.x; shadow.position.y = boardY - .8 * current.scale;
  shadow.scale.set(current.scale, current.scale * .4, current.scale);
  shadow.material.opacity = current.opacity * (target.mobileSlot ? .18 : .45);
  updateGlobe(current.globe, time);
  const visible = current.opacity > .02 || current.globe > .01;
  stableFrames = delta < .0001 ? stableFrames + 1 : 0;
  if (!visible && !dirty && stableFrames > 2) return;
  if (!active && !dirty && stableFrames > 2 && !drag) return;
  /* On phones the shadow pass is the expensive part: refresh it every other
     frame instead of every frame. */
  if (mobile()) renderer.shadowMap.needsUpdate = (shadowTick = (shadowTick + 1) % 2) === 0;
  renderer.render(scene, camera); diagnostics.frames++;
  canvas.dataset.chapter = diagnostics.chapter;
  dirty = false;
}

function initialize() {
  if (!canvas) return;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile(), powerPreference: 'high-performance' });
    renderer.setClearColor(0xf4f7f8, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .84;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = mobile() ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = !mobile();
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, .1, 40); camera.position.set(0, 0, 8);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x91a5a8, .8));
    const key = new THREE.DirectionalLight(0xffffff, 1.45); key.position.set(-3, 5, 6); key.castShadow = true;
    key.shadow.mapSize.set(mobile() ? 512 : 1024, mobile() ? 512 : 1024); key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
    key.shadow.normalBias = .02; scene.add(key);
    const fill = new THREE.DirectionalLight(0xe4faff, .45); fill.position.set(5, -.5, 2); scene.add(fill);
    const foamColor = '#397fb4';
    materials = [false, true].map(rough => new THREE.MeshStandardMaterial({ color: foamColor, metalness: 0, roughness: rough ? .97 : .87, bumpMap: makeFoamTexture(rough), bumpScale: rough ? .0024 : .0006 }));
    const stampTexture = new THREE.TextureLoader().load('Logos/stayromax-vector- SVG.svg', () => { dirty = true; }, undefined, () => {
      stampMaterial.visible = false;
    });
    stampTexture.encoding = THREE.sRGBEncoding;
    textures.push(stampTexture);
    stampMaterial = new THREE.MeshBasicMaterial({ map: stampTexture, transparent: true, opacity: .75, depthWrite: false, toneMapped: false });
    materials.push(stampMaterial);
    product = new THREE.Group(); scene.add(product);
    cells = new THREE.Mesh(new THREE.PlaneGeometry(1.23, .58), new THREE.MeshStandardMaterial({ map: makeCellTexture(), roughness: 1, metalness: 0, transparent: true, opacity: 0, depthWrite: false }));
    product.add(cells); createBoard(); createAssembly(); ensureStoryGroups(); makeShadow();
    resize();
    quaternion.setFromEuler(new THREE.Euler(poses.hero.rx, poses.hero.ry, poses.hero.rz));
    initialized = true;
    try {
      if (sessionStorage.getItem('stayromax-intro-played')) entryStart = performance.now() - 2000;
      sessionStorage.setItem('stayromax-intro-played', '1');
    } catch {}
    diagnostics.state = 'ready'; document.body.dataset.webgl = 'ready'; canvas.dataset.state = 'ready';
    raf = requestAnimationFrame(frame);
    document.dispatchEvent(new CustomEvent('stayromax:scene-ready'));
    loadBoardAsset().then(template => {
      if (!template || !initialized || boardTemplate === template) return;
      boardTemplate = template;
      createBoard();
    }).catch(error => {
      console.warn('STAYROMAX: GLB unavailable; using procedural board fallback.', error.message);
    });
  } catch (error) {
    diagnostics.state = 'failed'; document.body.dataset.webgl = 'failed'; canvas.dataset.state = 'failed';
    const sceneMessage = document.getElementById('scene-message');
    if (sceneMessage) sceneMessage.textContent = document.documentElement.lang === 'ar'
      ? 'تعذر عرض المشهد ثلاثي الأبعاد. ما زال بإمكانك استخدام محتوى الصفحة.'
      : '3D view unavailable. You can still use the page content.';
    console.warn('STAYROMAX: 3D unavailable; page content remains available.', error.message);
  }
}

const api = {
  setConfig(next = {}) {
    if (Number.isFinite(Number(next.thickness))) config.thickness = clamp(Number(next.thickness), 25, 200);
    if (['smooth', 'rough'].includes(next.finish)) config.finish = next.finish;
    if (['shiplap', 'square'].includes(next.edge)) config.edge = next.edge;
    if (initialized) createBoard();
    if (morph) {
      const source = materials[config.finish === 'rough' ? 1 : 0];
      panelMaterial.roughness = source.roughness;
      panelMaterial.bumpMap = source.bumpMap;
      panelMaterial.bumpScale = source.bumpScale;
      boardFormation();
    }
  },
  setMode(next) {
    mode = next === 'inspect' ? 'inspect' : 'story';
    diagnostics.mode = mode; canvas.dataset.mode = mode;
    canvas.style.pointerEvents = mode === 'inspect' ? 'auto' : 'none';
    canvas.style.touchAction = mode === 'inspect' ? 'none' : 'auto';
    canvas.tabIndex = mode === 'inspect' ? 0 : -1;
    canvas.setAttribute('aria-hidden', mode === 'inspect' ? 'false' : 'true');
    canvas.setAttribute('aria-label', document.documentElement.lang === 'ar' ? 'عرض المنتج ثلاثي الأبعاد. اسحب أو استخدم مفاتيح الأسهم للتدوير.' : '3D product inspection. Drag or use arrow keys to rotate.');
    dirty = true;
  },
  setApplication(next) {
    if (!['roof', 'wall', 'floor'].includes(next)) return;
    application = next; diagnostics.application = next;
    if (initialized) createAssembly();
  },
  pause(value) { paused = Boolean(value); dirty = true; },
  replay() { entryStart = performance.now(); paused = motionQuery.matches; dirty = true; },
  getState() { return { ...diagnostics, paused, reducedMotion: motionQuery.matches, dimensionsMM: [1250, 600, config.thickness], geometry: canvas?.dataset.model || 'procedural', pixelRatio: renderer?.getPixelRatio() || 0 }; }
};
window.StayromaxScene = api;
document.addEventListener('stayromax:config', event => api.setConfig(event.detail));
document.addEventListener('stayromax:mode', event => api.setMode(event.detail));
document.addEventListener('stayromax:application', event => api.setApplication(event.detail));
document.addEventListener('stayromax:pause', event => api.pause(event.detail));
document.addEventListener('stayromax:route', () => { ensureStoryGroups(); refreshChapters(); });
addEventListener('resize', resize, { passive: true });
addEventListener('scroll', () => { dirty = true; }, { passive: true });
/* In the hero, a downward scroll first finishes the carousel turn back to the
   board; the page starts moving only once it is in position. */
function heroNeedsTurn() {
  return !motionQuery.matches && !heroExit && heroTurnAt(heroTime) % 2 > .001
    && diagnostics.chapter === 'hero' && scrollY < 24;
}
function beginHeroTurn() {
  heroLock = true;
  heroLockStoppedLenis = Boolean(window.stayromaxLenis);
  window.stayromaxLenis?.stop();
  heroExit = true;
}
addEventListener('wheel', event => {
  if (event.deltaY <= 0) return;
  if (!heroLock && !heroNeedsTurn()) return;
  event.preventDefault();
  if (!heroLock) beginHeroTurn();
}, { passive: false });
let touchStartY = 0;
addEventListener('touchstart', event => { touchStartY = event.touches[0]?.clientY ?? 0; }, { passive: true });
addEventListener('touchmove', event => {
  const y = event.touches[0]?.clientY ?? touchStartY;
  if (touchStartY - y <= 0) return;
  if (!heroLock && !heroNeedsTurn()) return;
  event.preventDefault();
  if (!heroLock) beginHeroTurn();
}, { passive: false });
addEventListener('pointermove', event => {
  if (drag) {
    manualY += (event.clientX - drag.x) * .008; manualX += (event.clientY - drag.y) * .008;
    drag.x = event.clientX; drag.y = event.clientY; dirty = true;
  } else if (!mobile() && matchMedia('(pointer:fine)').matches && !motionQuery.matches) {
    pointer.set((event.clientX / innerWidth - .5) * 2, (event.clientY / innerHeight - .5) * 2); dirty = true;
  }
}, { passive: true });
canvas?.addEventListener('pointerdown', event => {
  if (mode !== 'inspect') return;
  drag = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId); dirty = true;
});
canvas?.addEventListener('keydown', event => {
  if (mode !== 'inspect' || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'ArrowLeft') manualY -= .12;
  if (event.key === 'ArrowRight') manualY += .12;
  if (event.key === 'ArrowUp') manualX -= .12;
  if (event.key === 'ArrowDown') manualX += .12;
  dirty = true;
});
addEventListener('pointerup', () => { drag = null; });
addEventListener('pointercancel', () => { drag = null; });
document.addEventListener('visibilitychange', () => { lastTime = 0; dirty = true; });
motionQuery.addEventListener('change', event => { paused = event.matches; diagnostics.reducedMotion = event.matches; dirty = true; });
canvas?.addEventListener('webglcontextlost', event => {
  event.preventDefault(); initialized = false; cancelAnimationFrame(raf);
  diagnostics.state = 'lost'; document.body.dataset.webgl = 'failed'; canvas.dataset.state = 'lost';
});
canvas?.addEventListener('webglcontextrestored', () => {
  renderer?.dispose(); materials.forEach(material => material.dispose()); textures.forEach(texture => texture.dispose());
  initialize();
});
initialize();

