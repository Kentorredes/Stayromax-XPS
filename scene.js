import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Procedural model adapter: scene choreography depends on this group, not on
// its geometry. A verified GLTF can replace createBoard without changing it.
const canvas = document.querySelector('#product-canvas');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const config = { thickness: 50, finish: 'smooth', edge: 'shiplap' };
let renderer, scene, camera, board, product, assembly, cells, shadow, stampMaterial;
let raf = 0, lastTime = 0, time = 0, dirty = true, initialized = false;
let paused = motionQuery.matches, mode = 'story', application = 'roof';
let drag = null, manualX = 0, manualY = 0, entryStart = performance.now();
let chapters = [], cachedHeight = 0, inspectPose = false, stableFrames = 0;
let slowFrameCount = 0;
const pointer = new THREE.Vector2();
const edgeAnchor = new THREE.Vector3();
const current = { x: 1.55, y: -.35, scale: 2.35, cells: 0, assembly: 0, opacity: 1 };
const quaternion = new THREE.Quaternion();
const targetQuaternion = new THREE.Quaternion();
const euler = new THREE.Euler();
const textures = [];
let materials = [];
const diagnostics = { state: 'loading', thickness: 50, finish: 'smooth', edge: 'shiplap', chapter: 'hero', mode: 'story', application: 'roof', reducedMotion: motionQuery.matches, frames: 0 };

let gltfModel = null;
let gltfLoaded = false;
let gltfLoadPromise = null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = v => v * v * (3 - 2 * v);
const lerp = (a, b, t) => a + (b - a) * t;
const mobile = () => innerWidth <= 850;
const poses = {
  hero:          { x: 1.48, y: -.18, scale: 2.7, rx: -.48, ry: -.48, rz: -.18, cells: 0, assembly: 0, opacity: 1 },
  engineering:   { x: -1.55, y: .05, scale: 2.35, rx: -.42, ry: .6, rz: .15, cells: 0, assembly: 0, opacity: 1 },
  cells:         { x: 1.5, y: -.12, scale: 2.66, rx: -.15, ry: -.25, rz: -.1, cells: 1, assembly: 0, opacity: 1 },
  edges:         { x: -1.5, y: .05, scale: 2.65, rx: -.62, ry: .72, rz: .08, cells: 0, assembly: 0, opacity: 1 },
  applications:  { x: 1.48, y: -.1, scale: 2.05, rx: -.9, ry: -.3, rz: -.2, cells: 0, assembly: 1, opacity: 1 },
  products:      { x: -1.5, y: -.1, scale: 2.45, rx: -.32, ry: -.42, rz: -.13, cells: 0, assembly: 0, opacity: 1 },
  manufacturing: { x: 2.7, y: -.4, scale: 1.3, rx: -.45, ry: -.6, rz: -.2, cells: 0, assembly: 0, opacity: .15 },
  quality:       { x: -2.8, y: -.1, scale: 1.35, rx: -.3, ry: .65, rz: .13, cells: 0, assembly: 0, opacity: .12 },
  final:         { x: 0, y: -1.25, scale: 2.5, rx: -.45, ry: -.45, rz: -.12, cells: 0, assembly: 0, opacity: 1 }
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

function makeCellTextureAsync() {
  return new Promise(resolve => {
    // Generate in chunks to avoid blocking main thread
    const source = document.createElement('canvas'); source.width = 1024; source.height = 512;
    const ctx = source.getContext('2d');
    ctx.fillStyle = '#bbdfe2'; ctx.fillRect(0, 0, 1024, 512);
    const random = seededRandom(42), size = 42;
    const rows = 16, cols = 30;
    let row = 0;
    function drawChunk() {
      const endRow = Math.min(row + 2, rows);
      for (; row < endRow; row++) {
        for (let col = -1; col < cols; col++) {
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
      if (row < rows) {
        requestAnimationFrame(drawChunk);
      } else {
        const texture = new THREE.CanvasTexture(source); texture.colorSpace = THREE.SRGBColorSpace;
        textures.push(texture); resolve(texture);
      }
    }
    drawChunk();
  });
}

function disposeGroup(group) {
  if (!group) return;
  group.traverse(child => child.geometry?.dispose());
  group.removeFromParent();
}

function makeSlab(width, height, depth, material, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
  mesh.position.z = z; mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

async function loadGLTFModel() {
  if (gltfLoadPromise) return gltfLoadPromise;
  gltfLoadPromise = (async () => {
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync('models/board.glb');
      gltfModel = gltf.scene;
      gltfModel.traverse(child => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      gltfLoaded = true;
      diagnostics.geometry = 'gltf';
      return gltfModel;
    } catch (error) {
      console.warn('GLTF model not loaded, using procedural fallback:', error.message);
      diagnostics.geometry = 'procedural';
      gltfLoaded = false;
      return null;
    }
  })();
  return gltfLoadPromise;
}

function applyConfigToGLTF(model) {
  if (!model) return null;
  const thickness = config.thickness / 1000;
  const material = materials[config.finish === 'rough' ? 1 : 0];
  const clone = model.clone(true);
  clone.traverse(child => {
    if (child.isMesh) {
      child.material = material;
      if (config.edge === 'square') {
        child.scale.set(1, 1, thickness / (child.userData.originalThickness || thickness));
      }
    }
  });
  if (config.edge === 'shiplap') {
    const lap = .012;
    const bottom = clone.clone();
    const top = clone.clone();
    bottom.scale.set(1, 1, 0.5);
    top.scale.set(1, 1, 0.5);
    bottom.position.set(-lap / 2, -lap / 2, -thickness / 4);
    top.position.set(lap / 2, lap / 2, thickness / 4);
    const group = new THREE.Group();
    group.add(bottom, top);
    if (stampMaterial) {
      const stamp = new THREE.Mesh(new THREE.PlaneGeometry(.27, .09), stampMaterial);
      stamp.position.set(.29, -.125, thickness / 2 + .0008);
      group.add(stamp);
    }
    return group;
  }
  if (stampMaterial) {
    const stamp = new THREE.Mesh(new THREE.PlaneGeometry(.27, .09), stampMaterial);
    stamp.position.set(.29, -.125, thickness / 2 + .0008);
    clone.add(stamp);
  }
  return clone;
}

async function createBoard() {
  disposeGroup(board);
  board = new THREE.Group();
  if (gltfLoaded && gltfModel) {
    const gltfBoard = applyConfigToGLTF(gltfModel);
    if (gltfBoard) {
      board.add(gltfBoard);
      product.add(board);
      if (cells) cells.position.z = config.thickness / 1000 / 2 + .001;
      diagnostics.thickness = config.thickness; diagnostics.edge = config.edge; diagnostics.finish = config.finish;
      canvas.dataset.thickness = String(config.thickness); canvas.dataset.edge = config.edge; canvas.dataset.finish = config.finish;
      dirty = true;
      return;
    }
  }
  // Procedural fallback
  const thickness = config.thickness / 1000;
  const material = materials[config.finish === 'rough' ? 1 : 0];
  if (config.edge === 'shiplap') {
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
  product.add(board);
  if (cells) cells.position.z = thickness / 2 + .001;
  diagnostics.thickness = config.thickness; diagnostics.edge = config.edge; diagnostics.finish = config.finish;
  canvas.dataset.thickness = String(config.thickness); canvas.dataset.edge = config.edge; canvas.dataset.finish = config.finish;
  dirty = true;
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
  cachedHeight = document.documentElement.scrollHeight;
  dirty = true;
}

function targetPose() {
  const route = document.body.dataset.route || 'home';
  if (!mobile() || route !== 'home') canvas.style.clipPath = '';
  if (mobile() && route === 'home') {
    const height = canvas.clientHeight || innerHeight;
    let selected, distance = Infinity;
    for (const slot of document.querySelectorAll('.mobile-board-slot')) {
      const rect = slot.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= height || !rect.height) continue;
      const center = (rect.top + rect.bottom) / 2;
      const gap = Math.abs(center - height / 2);
      if (gap < distance) {
        distance = gap;
        selected = { rect, center, name: slot.parentElement.dataset.scene };
      }
    }
    if (!selected) {
      canvas.style.opacity = '0';
      return { ...poses.hero, opacity: 0, explode: 1, mobileSlot: true };
    }
    const { rect, center, name } = selected;
    const worldHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    canvas.style.clipPath = 'inset(' + Math.max(0, rect.top) + 'px 0 ' + Math.max(0, height - rect.bottom) + 'px 0)';
    canvas.style.opacity = '1';
    diagnostics.chapter = name;
    const pose = poses[name];
    const fit = Math.min(1.7, worldHeight * rect.width / height * .7, worldHeight * rect.height / height * .9);
    return { ...pose, x: 0, y: (.5 - center / height) * worldHeight, scale: fit,
      opacity: 1, explode: 1, mobileSlot: true };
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
  if (cachedHeight !== document.documentElement.scrollHeight || !chapters.length) refreshChapters();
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
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile() ? 1.25 : 1.5));
  renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false);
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
  const damping = motionQuery.matches || target.mobileSlot ? 1 : 1 - Math.exp(-dt * 5.5);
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
  shadow.position.x = current.x; shadow.position.y = boardY - .8 * current.scale;
  shadow.scale.set(current.scale, current.scale * .4, current.scale);
  shadow.material.opacity = current.opacity * (target.mobileSlot ? .18 : .45);
  const visible = current.opacity > .02;
  stableFrames = delta < .0001 ? stableFrames + 1 : 0;
  if (!visible && !dirty && stableFrames > 2) return;
  if (!active && !dirty && stableFrames > 2 && !drag) return;
  renderer.render(scene, camera); diagnostics.frames++;
  canvas.dataset.chapter = diagnostics.chapter;
  dirty = false;
}

function initialize() {
  if (!canvas) return;
  try {
    // WebGL2 detection for better performance
    const gl = canvas.getContext('webgl2');
    const isWebGL2 = !!gl;
    if (gl) gl.getExtension('EXT_color_buffer_float');

    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0xf4f7f8, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .84;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Mobile GPU optimizations
    const isMobile = mobile();
    if (isMobile) {
      renderer.shadowMap.enabled = false; // Disable shadows on mobile for performance
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
    }

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, .1, 40); camera.position.set(0, 0, 8);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x91a5a8, .8));
    const key = new THREE.DirectionalLight(0xffffff, 1.45); key.position.set(-3, 5, 6); key.castShadow = true;
    key.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
    key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
    key.shadow.normalBias = .02; scene.add(key);
    const fill = new THREE.DirectionalLight(0xe4faff, .45); fill.position.set(5, -.5, 2); scene.add(fill);
    const foamColor = '#397fb4';
    materials = [false, true].map(rough => new THREE.MeshStandardMaterial({ color: foamColor, metalness: 0, roughness: rough ? .97 : .87, bumpMap: makeFoamTexture(rough), bumpScale: rough ? .0024 : .0006 }));
    const stampTexture = new THREE.TextureLoader().load('Logos/stayromax-vector- SVG.svg', () => { dirty = true; }, undefined, () => {
      stampMaterial.visible = false;
    });
    stampTexture.colorSpace = THREE.SRGBColorSpace;
    textures.push(stampTexture);
    stampMaterial = new THREE.MeshBasicMaterial({ map: stampTexture, transparent: true, opacity: .75, depthWrite: false, toneMapped: false });
    materials.push(stampMaterial);
    product = new THREE.Group(); scene.add(product);

    // The cutaway chapter fades this overlay in to show the board's cell texture.
    // Keep it hidden at startup and place it just above the front face in createBoard().
    cells = new THREE.Mesh(
      new THREE.PlaneGeometry(1.25, .6),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
    );

    // Async cell texture generation
    makeCellTextureAsync().then(texture => {
      cells.material.map = texture;
      cells.material.needsUpdate = true;
      dirty = true;
    });

    product.add(cells);
    loadGLTFModel().then(() => { if (initialized) createBoard(); });
    createBoard(); createAssembly(); makeShadow();
    resize();
    quaternion.setFromEuler(new THREE.Euler(poses.hero.rx, poses.hero.ry, poses.hero.rz));
    initialized = true;
    diagnostics.webgl2 = isWebGL2;
    diagnostics.mobile = isMobile;
    try {
      if (sessionStorage.getItem('stayromax-intro-played')) entryStart = performance.now() - 2000;
      sessionStorage.setItem('stayromax-intro-played', '1');
    } catch { /* ignore */ }
    diagnostics.state = 'ready'; document.body.dataset.webgl = 'ready'; canvas.dataset.state = 'ready';
    raf = requestAnimationFrame(frame);
    document.dispatchEvent(new CustomEvent('stayromax:scene-ready'));
  } catch (error) {
    diagnostics.state = 'failed'; document.body.dataset.webgl = 'failed'; canvas.dataset.state = 'failed';
    console.warn('STAYROMAX: 3D unavailable; product-image fallback is active.', error.message);
  }
}

const api = {
  setConfig(next = {}) {
    if (Number.isFinite(Number(next.thickness))) config.thickness = clamp(Number(next.thickness), 25, 200);
    if (['smooth', 'rough'].includes(next.finish)) config.finish = next.finish;
    if (['shiplap', 'square'].includes(next.edge)) config.edge = next.edge;
    if (initialized) createBoard();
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
  getState() { return { ...diagnostics, paused, reducedMotion: motionQuery.matches, dimensionsMM: [1250, 600, config.thickness], geometry: gltfLoaded ? 'gltf' : 'procedural-replaceable', pixelRatio: renderer?.getPixelRatio() || 0, webgl2: diagnostics.webgl2, mobile: diagnostics.mobile }; }
};
window.StayromaxScene = api;
document.addEventListener('stayromax:config', event => api.setConfig(event.detail));
document.addEventListener('stayromax:mode', event => api.setMode(event.detail));
document.addEventListener('stayromax:application', event => api.setApplication(event.detail));
document.addEventListener('stayromax:pause', event => api.pause(event.detail));
document.addEventListener('stayromax:route', refreshChapters);
addEventListener('resize', resize, { passive: true });
addEventListener('scroll', () => { dirty = true; }, { passive: true });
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
