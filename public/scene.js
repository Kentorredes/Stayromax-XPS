import * as THREE from 'three';

import { assemblies } from './models/envelope.js';

// Procedural model adapter: scene choreography depends on this group, not on
// its geometry. A verified GLTF can replace createBoard without changing it.
const canvas = document.querySelector('#product-canvas');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
// The homepage story has a fixed display thickness. Keep the customer's
// chosen size separate so leaving the configurator never edits their quote.
const storyThickness = 100;
let selectedThickness = 50;
function displayThickness() {
  return document.body.dataset.route === 'home' && diagnostics.chapter !== 'products'
    ? storyThickness : selectedThickness;
}
const config = { thickness: document.body.dataset.route === 'home' ? storyThickness : selectedThickness, finish: 'smooth', edge: 'shiplap' };
let renderer, scene, camera, board, product, cells, shadow, stampMaterial;
let envelopeScene, envelopeCamera, envelopeModel, envelopeKey, envelopeView, envelopeContext;
let envelopeSpread = 1, envelopeDirty = true;
const envelopeDim = new THREE.Color('#cbd5da').convertSRGBToLinear();
let raf = 0, lastTime = 0, time = 0, dirty = true, initialized = false;
let boardTemplate = null, boardTemplatePromise = null;
let paused = motionQuery.matches, mode = 'story', application = 'roof';
let drag = null, manualX = 0, manualY = 0, entryStart = performance.now();
let chapters = [], cachedHeight = 0, inspectPose = false, stableFrames = 0;
let slowFrameCount = 0;
const pointer = new THREE.Vector2();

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
const panels = [];
const morphQa = new THREE.Quaternion(), morphQb = new THREE.Quaternion(), morphQc = new THREE.Quaternion();
let globeSegs = 28, globeRad = 3;
const hubW = new THREE.Vector3(), gC = new THREE.Vector3(), toCam = new THREE.Vector3(),
  outN = new THREE.Vector3(), hubScreen = new THREE.Vector3();
const diagnostics = { state: 'loading', thickness: config.thickness, finish: 'smooth', edge: 'shiplap', chapter: 'hero', mode: 'story', application: 'roof', reducedMotion: motionQuery.matches, frames: 0 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = v => v * v * (3 - 2 * v);
const lerp = (a, b, t) => a + (b - a) * t;
const mobile = () => innerWidth <= 850;
const poses = {
  hero:          { x: 1.48, y: -.18, scale: 2.74, rx: -.49, ry: -.32, rz: .15, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 },
  engineering:   { x: -1.55, y: -.28, scale: 2.35, rx: -1.04, ry: .12, rz: .08, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 },
  cells:         { x: 1.5, y: -.12, scale: 2.66, rx: -.15, ry: -.25, rz: -.1, cells: 1, assembly: 0, opacity: 1, globe: 0, house: 0 },
  edges:         { x: -1.5, y: .05, scale: 2.65, rx: -1.02, ry: -.32, rz: -.06, cells: 0, assembly: 0, opacity: 1, globe: 0, house: 0 },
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

function makeFoamTexture() {
  const source = document.createElement('canvas');
  source.width = source.height = 512;
  const ctx = source.getContext('2d');
  const image = ctx.createImageData(512, 512);
  const random = seededRandom(7);
  for (let i = 0; i < image.data.length; i += 4) {
    const grain = (random() - .5) * 33;
    const pore = random() < .018 ? 68 : 0;
    const value = 202 + grain - pore;
    image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(source);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.8, 1);
  textures.push(texture);
  return texture;
}

// Cut each cell at the perpendicular bisectors of its neighbouring seeds.
// Shared boundaries form the exposed walls of an illustrative foam section.
function cellOutline(seed, neighbours) {
  const { x, y } = seed;
  let polygon = [[x - .3, y - .3], [x + .3, y - .3], [x + .3, y + .3], [x - .3, y + .3]];
  for (const other of neighbours) {
    if (other === seed) continue;
    const dx = other.x - x, dy = other.y - y;
    const distance = dx * dx + dy * dy;
    if (distance > .16) continue;
    const side = ([px, py]) => (px - x) * dx + (py - y) * dy - distance / 2;
    const clipped = [];
    let a = polygon[polygon.length - 1];
    for (const b of polygon) {
      const from = side(a), to = side(b);
      if ((from <= 0) !== (to <= 0)) {
        const t = from / (from - to);
        clipped.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
      }
      if (to <= 0) clipped.push(b);
      a = b;
    }
    polygon = clipped;
  }
  return polygon;
}

function foamSectionGeometry() {
  const random = seededRandom(42);
  const seeds = [];
  for (let row = -7; row <= 7; row++) {
    for (let col = -12; col <= 12; col++) {
      seeds.push({ x: (col + .85 * (random() - .5)) * .135, y: (row + .85 * (random() - .5)) * .12 });
    }
  }
  const positions = [], colors = [], indices = [];
  // Fraction of the opening, depth, and ambient shading at each contour.
  const profile = [
    [1, 0, 0xdaf5ff], [.966, .001, 0xc4ebff], [.91, -.004, 0x8bc9f8],
    [.83, -.018, 0x67a9e2], [.71, -.036, 0x4689c2], [.48, -.049, 0x356ea6],
    [.23, -.054, 0x326697]
  ].map(([scale, z, color]) => ({ scale, z, color: new THREE.Color(color).convertSRGBToLinear() }));

  for (const seed of seeds) {
    const polygon = cellOutline(seed, seeds);
    const contour = [];
    // Ease the corners progressively below the cut plane.
    polygon.forEach(([x, y], index) => {
      const [nx, ny] = polygon[(index + 1) % polygon.length];
      for (const t of [0, .18, .5, .82]) contour.push([lerp(x, nx, t), lerp(y, ny, t)]);
    });
    const count = contour.length;
    // Smooth only the interior. The outer contour stays shared with adjacent cells.
    let inner = contour;
    for (let pass = 0; pass < 5; pass++) {
      inner = inner.map(([x, y], i) => {
        const prev = inner[(i + count - 1) % count], next = inner[(i + 1) % count];
        return [(prev[0] + 2 * x + next[0]) / 4, (prev[1] + 2 * y + next[1]) / 4];
      });
    }
    const depth = .55 + random() * .4;
    const tint = .86 + random() * .24;
    const lean = (random() - .5) * .025;
    for (const { scale, z, color } of profile) {
      const start = positions.length / 3;
      contour.forEach(([x, y], i) => {
        const round = Math.min(1, (1 - scale) * 6);
        const px = lerp(x, inner[i][0], round);
        const py = lerp(y, inner[i][1], round);
        positions.push(lerp(seed.x + lean, px, scale), lerp(seed.y, py, scale), z * depth);
        const light = lerp(tint, 1, scale);
        colors.push(color.r * light, color.g * light, color.b * light);
        if (scale === 1) return;
        const a = start + i, b = start + (i + 1) % count;
        indices.push(a - count, b - count, a, b - count, b, a);
      });
    }
    const center = positions.length / 3;
    positions.push(seed.x + lean, seed.y, -.055 * depth);
    colors.push(.031 * tint, .13 * tint, .31 * tint);
    for (let i = 0; i < count; i++) {
      indices.push(center - count + i, center - count + (i + 1) % count, center);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

let cellView;
function renderCellSection(progress) {
  if (!cellView) {
    const section = new THREE.Scene();
    const surface = new THREE.Mesh(foamSectionGeometry(),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 }));
    const key = new THREE.DirectionalLight(0xffffff, 1.18);
    key.position.set(-2, 3, 3);
    section.add(surface, key, new THREE.HemisphereLight(0xffffff, 0x44638e, .65));
    const width = mobile() ? 640 : 1024;
    const target = new THREE.WebGLRenderTarget(width, width / 2);
    cellView = { section, target, camera: new THREE.PerspectiveCamera(36, 2, .02, 5), progress: -1 };
    cells.material.map = target.texture;
    cells.material.needsUpdate = true;
  }
  const view = cellView;
  if (Math.abs(progress - view.progress) < .0001) return;
  const z = 1.55 * Math.pow(.34, progress);
  view.camera.position.set(.13 - progress * .19, -.13 + progress * .075, z);
  view.camera.lookAt(-.04 * progress, .025 * progress, -.02);
  renderer.setRenderTarget(view.target);
  try {
    renderer.render(view.section, view.camera);
    view.progress = progress;
  } finally {
    renderer.setRenderTarget(null);
  }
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
      const applyFinish = material => /foam|STAYROMAX blue/i.test(material?.name)
        ? materials[0] : material;
      child.material = Array.isArray(child.material) ? child.material.map(applyFinish) : applyFinish(child.material);
    });
  } else {
    board = new THREE.Group();
    const material = materials[0];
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

// Use local coordinates so joints and aggregate stay fixed as layers separate.
function sectionMaterial(color, finish) {
  const material = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).convertSRGBToLinear(), roughness: .86, toneMapped: false
  });
  if (finish==='membrane') material.roughness=.55;
  if (finish==='screed') material.roughness=.97;
  material.customProgramCacheKey = () => 'assembly-' + finish;
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 sectionPos;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsectionPos = position;'
    );
    const brick = finish === 'brick';
    const enhanced = document.body.dataset.route==='applications';
    const courses = brick || finish === 'tile' || finish === 'paver';
    shader.fragmentShader = 'varying vec3 sectionPos;\n' + shader.fragmentShader.replace(
      '#include <color_fragment>', `#include <color_fragment>
      vec3 grainCell = floor(sectionPos * 260.0);
      float grain = fract(sin(dot(grainCell, vec3(12.9898,78.233,45.219))) * 43758.5453);
      diffuseColor.rgb *= 0.59 * (1.0 - grain * ${finish === 'slab' ? (enhanced?'0.135':'0.32') : '0.12'});
      ${enhanced && (finish==='slab'||finish==='screed') ? `
        vec3 aggregate = floor(sectionPos * 67.);
        float fleck = fract(sin(dot(aggregate, vec3(19.3,27.1,71.1))) * 1487.);
        diffuseColor.rgb *= .98 + .08 * fleck - .16 * step(.957, fleck);
      ` : ''}
      ${finish==='membrane' ? `
        diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(.48,.5,abs(fract(sectionPos.x*2.5)-.5));
      ` : ''}
      ${courses ? `
        vec2 uvJoint = (sectionPos.${brick ? 'xy' : 'xz'} / vec2(1.55, ${brick ? '0.70' : '0.86'}) + 0.5)
          * vec2(${brick ? '6.0, 7.0' : '4.0, 2.0'});
        ${brick ? 'uvJoint.x += 0.5 * mod(floor(uvJoint.y), 2.0);' : ''}
        vec2 seam = abs(fract(uvJoint) - 0.5);
        float jointLine = smoothstep(0.465, 0.499, max(seam.x, seam.y));
        diffuseColor.rgb *= 0.84 + 0.16 * fract(dot(floor(uvJoint), vec2(0.47,0.37)));
        diffuseColor.rgb = mix(diffuseColor.rgb, ${brick ? 'vec3(0.38,0.35,0.31)' : 'diffuseColor.rgb * 0.36'}, jointLine);
      ` : ''}
      `
    );
  };
  return material;
}

// Local +Z points away from the protected face. Keep the entire path on that side.
function surfaceArrow(points, color, radius, phase, tipLength = 7) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const path = new THREE.Group();
  const ink = new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).convertSRGBToLinear(), toneMapped: false
  });
  const shaft = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, radius, 8), ink);
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 3, radius * tipLength, 16), ink);
  const tangent = curve.getTangent(1);
  head.position.copy(curve.getPoint(1)).addScaledVector(tangent, radius * 2.8);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
  const flowMarker = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.65, 12, 8),
    new THREE.MeshBasicMaterial({ color: '#fff4cd', toneMapped: false }));
  path.add(shaft, head, flowMarker);
  path.userData.flow = { curve, flowMarker, phase };
  return path;
}

function animateSurfaceArrows(group, seconds, stream=false) {
  for (const arrow of group.children) {
    const { curve, flowMarker, phase } = arrow.userData.flow;
    const progress = (seconds * .58 + phase) % 1;
    if(arrow.userData.flow.stream || stream){
      const [tube,head]=arrow.children;
      arrow.userData.flow.stream=stream;
      const fraction=stream ? Math.min(1,progress*1.18) : 1;
      const first=stream ? Math.max(0,Math.floor((fraction-.56)*48)) : 0;
      const last=stream ? Math.min(48,Math.ceil(fraction*48)) : 48;
      tube.geometry.setDrawRange(first*48,(last-first)*48);
      head.visible=!stream || fraction>.06;
      head.scale.setScalar(stream ? Math.min(1,fraction*6) : 1);
      const tangent=curve.getTangentAt(fraction);
      curve.getPointAt(fraction,head.position).addScaledVector(tangent,.0392*head.scale.x);
      head.quaternion.setFromUnitVectors(headAxis,tangent);
      flowMarker.visible=!stream;
      if(stream)continue;
    }
    curve.getPointAt(progress, flowMarker.position);
    flowMarker.scale.setScalar(Math.min(1, progress * 9, (1 - progress) * 9));
  }
}

function deflectedHeat(index) {
  return surfaceArrow([
    [-.135, 0, .36], [-.071, 0, .155], [-.035, 0, .055],
    [0, 0, .019], [.035, 0, .055], [.071, 0, .155], [.112, 0, .282]
  ], index % 2 ? '#ed8a1d' : '#d94b16', .011, .15 + index * .13, 10);
}

// The Applications page keeps one orbit across tab changes. The homepage
// continues to use its scroll-controlled camera and non-interactive canvas.
let orbitEvents, buildingYaw = 0, returnFrom = 0, returnStart = 0;
const pickRay = new THREE.Raycaster();
pickRay.params.Line.threshold = .015;
function returnBuilding(delay) {
  returnFrom = Math.atan2(Math.sin(buildingYaw), Math.cos(buildingYaw));
  returnStart = performance.now() + delay;
}
function setupPicking(surface) {
  orbitEvents?.abort();
  if (!surface?.closest('.explorer-body')) {
    buildingYaw = returnStart = 0;
    return;
  }
  orbitEvents = new AbortController();
  const {signal} = orbitEvents;
  let surfaceDrag;
  function turn(angle) {
    buildingYaw = angle;
    returnStart = 0;
    envelopeDirty = true;
  }
  function pick(event) {
    if (!envelopeModel || !surface.hasAttribute('data-ready')) return;
    const bounds = surface.getBoundingClientRect();
    pickRay.setFromCamera(new THREE.Vector2(
      (event.clientX-bounds.left)*2/bounds.width-1,
      1-(event.clientY-bounds.top)*2/bounds.height
    ),envelopeCamera);
    const building = envelopeView.mode === 'building';
    const targets = building ? envelopeModel.userData.building.children :
      envelopeModel.children.filter(part=>part.userData.color);
    const hit = pickRay.intersectObjects(targets,false)[0]?.object;
    if (!hit) return;
    const selector = building
      ? '[data-application="'+hit.userData.zone+'"]'
      : '.assembly-list button';
    const control = document.querySelectorAll('#application-copy '+selector)[building?0:targets.indexOf(hit)];
    if (building && control?.getAttribute('aria-pressed')==='true') return;
    control?.click();
  }
  surface.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0)return;
    surfaceDrag={id:event.pointerId,x:event.clientX,y:event.clientY,yaw:buildingYaw,moved:false};
    surface.setPointerCapture(event.pointerId);
    returnStart=0;
  },{signal});
  surface.addEventListener('pointermove',event=>{
    if(!surfaceDrag || event.pointerId!==surfaceDrag.id)return;
    const dx=event.clientX-surfaceDrag.x;
    if(!surfaceDrag.moved && Math.hypot(dx,event.clientY-surfaceDrag.y)<5)return;
    surfaceDrag.moved=true;
    if(envelopeView.mode==='building')turn(surfaceDrag.yaw+dx*2*Math.PI/surface.clientWidth);
  },{signal});
  function end(event) {
    if(!surfaceDrag || surfaceDrag.id!==event.pointerId)return;
    const tap=!surfaceDrag.moved && event.type==='pointerup';
    surfaceDrag=null;
    if(buildingYaw) returnBuilding(3000);
    if(tap) pick(event);
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(name,end,{signal});
  surface.addEventListener('keydown',event=>{
    if(envelopeView.mode!=='building')return;
    if(event.key==='Home')turn(0);
    else if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      turn(buildingYaw+(event.key==='ArrowRight'?1:-1)*Math.PI/8);
      returnBuilding(3000);
    } else return;
    event.preventDefault();
  },{signal});
  surface.closest('.envelope-view').querySelector('[data-home-angle]').addEventListener('click',()=>turn(0),{signal});
  window.addEventListener('scroll',()=>{
    if(!surfaceDrag && buildingYaw && (!returnStart || returnStart>performance.now()))returnBuilding(0);
  },{signal,passive:true});
}
function updateOrbit(snap) {
  if(!returnStart || performance.now()<returnStart)return;
  const t=snap?1:clamp((performance.now()-returnStart)/480,0,1);
  buildingYaw=returnFrom*(1-smooth(t));
  if(t===1)returnStart=0;
  envelopeDirty=true;
}
const layerPoint=new THREE.Vector3();
function labelLayer(surface) {
  const note=surface.parentElement.querySelector('.layer-tag');
  if(!note || note.hidden)return;
  const layer=envelopeModel.children[envelopeView.selected];
  if(!layer)return;
  layerPoint.set(0,0,0).applyMatrix4(layer.matrixWorld).project(envelopeCamera);
  const height=surface.clientHeight;
  const half=note.offsetHeight/2;
  note.style.top=clamp((1-layerPoint.y)*height/2,half,height-half)+'px';
  const anchor=(document.documentElement.dir==='rtl'?1+layerPoint.x:1-layerPoint.x)*surface.clientWidth/2;
  note.style.setProperty('--leader',Math.max(8,anchor-note.offsetWidth)+'px');
}

function createEnvelope(key) {
  if (!envelopeScene) {
    envelopeScene = new THREE.Scene();
    envelopeCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20);
    const light = new THREE.DirectionalLight(0xffffff, 1.6);
    light.position.set(-3, 5, 4);
    envelopeScene.add(light, new THREE.HemisphereLight(0xffffff, 0x688392, 1.25));
  }
  envelopeModel?.traverse(node => {
    node.geometry?.dispose();
    node.material?.dispose();
  });
  envelopeModel?.removeFromParent();
  envelopeModel = new THREE.Group();
  envelopeScene.add(envelopeModel);
  envelopeKey = key;
  const vertical = key === 'wall' || key === 'foundation';
  const interactivePage=document.body.dataset.route==='applications';
  const layers = assemblies[key];
  let edge = layers.reduce((total, [, size]) => total + size * .008, 0) / 2;
  layers.forEach(([color, size], index) => {
    const thickness = size * .008;
    const geometry = new THREE.BoxGeometry(1.55, vertical ? .7 : thickness, vertical ? thickness : .86);
    const cavity = key === 'wall' && index === 1;
    const material = cavity
      ? new THREE.LineBasicMaterial({ color: '#68868f', transparent: true, opacity: .62 })
      : sectionMaterial(color, index === 0
        ? ({ roof: 'paver', floor: 'tile', wall: 'brick' }[key] || 'plain')
        : index === layers.length - 1 ? 'slab'
        : interactivePage && key==='floor' && index===1 ? 'screed'
        : interactivePage && color==='#475865' ? 'membrane' : 'plain');
    const layer = cavity
      ? new THREE.LineSegments(new THREE.EdgesGeometry(geometry), material)
      : new THREE.Mesh(geometry, material);
    if (cavity) geometry.dispose();
    const center = edge - thickness / 2;
    edge -= thickness;
    layer.userData = { color: material.color.clone(), center, rank: (layers.length - 1) / 2 - index };
    envelopeModel.add(layer);
  });
  const overlays = { heat: new THREE.Group(), water: new THREE.Group(), load: new THREE.Group() };
  [-.42, 0, .42].forEach((x, i) => {
    const heat = interactivePage ? movingHeatArrow(i) : deflectedHeat(i);
    if(interactivePage) heat.position.z=.024;
    if (vertical) {
      heat.position.y = .12;
      heat.scale.set(1.55, 1.25, 1.3);
    }
    const water = surfaceArrow(vertical
      ? [[0, .39, .23], [0, .28, .075], [0, .18, .03], [0, -.23, .03]]
      : [[-.16, 0, .33], [-.12, 0, .12], [-.08, 0, .045], [0, 0, .027], [.14, 0, .027]],
    '#007ab8', .014, .15 + i * .21);
    if(interactivePage) water.position.z=.023;
    const load = surfaceArrow([[0, 0, .34], [0, 0, .20], [0, 0, .098]], '#16306b', .014, .5);
    heat.position.x = water.position.x = load.position.x = x;
    overlays.heat.add(heat);
    overlays.water.add(water);
    overlays.load.add(load);
  });
  overlays.heat.visible = overlays.water.visible = overlays.load.visible = false;
  envelopeModel.add(overlays.heat, overlays.water, overlays.load);
  envelopeModel.userData.overlays = overlays;
  const building = new THREE.Group();
  let zone='foundation';
  const masonry=interactivePage ? sectionMaterial('#c6ac99','brick') : null;
  const structureMaterial = interactivePage ? sectionMaterial('#a5afb5','slab') : new THREE.MeshStandardMaterial({ color: '#798794', roughness: .95 });
  const interiorMaterial = new THREE.MeshStandardMaterial({ color: '#a0a7a9', roughness: .98 });
  const zoneMaterial = active => new THREE.MeshStandardMaterial({ color: active ? '#00539b' : '#899ea7', roughness: .8, emissive: active ? '#00274f' : '#000000', emissiveIntensity: active ? .35 : 0 });
  const block = (width, height, depth, x, y, z, material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    mesh.position.set(x, y, z);
    mesh.userData.zone=zone;
    building.add(mesh);
    return mesh;
  };
  // A wall with real openings, extruded from a shape with holes.
  const wallPanel = (width, height, holes, x, y, z, rotateY, material) => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0); shape.lineTo(width / 2, 0); shape.lineTo(width / 2, height); shape.lineTo(-width / 2, height); shape.closePath();
    holes.forEach(([hx, hy, hw, hh]) => {
      const hole = new THREE.Path();
      hole.moveTo(hx - hw, hy - hh); hole.lineTo(hx + hw, hy - hh); hole.lineTo(hx + hw, hy + hh); hole.lineTo(hx - hw, hy + hh); hole.closePath();
      shape.holes.push(hole);
    });
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .08, bevelEnabled: false }), material);
    mesh.position.set(x, y, z); mesh.rotation.y = rotateY;
    mesh.userData.zone=zone;
    building.add(mesh);
    return mesh;
  };
  // Keep the insulation and glazing aligned to the same openings in both storeys.
  const roofParts = [];
  const frameMaterial = new THREE.MeshStandardMaterial({ color: '#18283c', roughness: .5 });
  const glass = new THREE.MeshStandardMaterial({ color: '#719ab2', roughness: .16, transparent: true, opacity: .6 });
  const timber = new THREE.MeshStandardMaterial({ color: '#956039', roughness: .85 });
  const wallFoam = zoneMaterial(key === 'wall');
  function facade(width, base, holes, side) {
    const rotation = side ? Math.PI / 2 : 0;
    const x = side ? -1.08 : 0;
    const z = side ? 0 : -.88;
    wallPanel(width, .45, holes, x, base, z, rotation, masonry || structureMaterial);
    const lining = wallPanel(width, .45, holes, side ? x + .08 : x, base,
      side ? z : z + .08, rotation, wallFoam);
    lining.scale.z = .45;
    for (const [cx, cy, halfWidth, halfHeight] of holes) {
      const pane = (w, height, offset, material) => {
        const part = block(w, height, .024, side ? x + .06 : cx,
          base + cy + offset, side ? -cx : z + .06, material);
        part.rotation.y = rotation;
      };
      pane(2 * halfWidth, 2 * halfHeight, 0, glass);
      pane(.018, 2 * halfHeight, 0, frameMaterial);
      pane(2 * halfWidth, .018, halfHeight, frameMaterial);
      pane(2 * halfWidth, .018, -halfHeight, frameMaterial);
    }
  }
  if (key === 'specialized') {
    // Section through a capped slab. The blue inserts sit between concrete ribs.
    block(2.36, .045, 1.96, 0, -.5325, 0, structureMaterial);
    block(2.36, .17, 1.32, 0, -.64, -.32, structureMaterial);
    const insert = zoneMaterial(true);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * .56;
      block(.44, .125, .64, x, -.6175, .66, insert);
    }
    for (let i = 0; i < 5; i++) {
      block(.12, .125, .64, (i - 2) * .56, -.6175, .66, structureMaterial);
    }
    block(2.36, .045, .64, 0, -.7025, .66, structureMaterial);
  } else {
    block(2.36, .1, 1.96, 0, -.56, 0, structureMaterial);
    block(2.3, .06, 1.9, 0, -.64, 0, zoneMaterial(key === 'foundation'));
  }
  zone='wall';
  for (const base of [-.51, -.01]) {
    facade(2.2, base, [[-.55, .24, .31, .135], [.55, .24, .31, .135]], false);
    facade(1.76, base, [[-.38, .24, .22, .135], [.38, .24, .22, .135]], true);
    block(.055, .45, .71, .06, base + .225, -.42, interiorMaterial);
    block(.065, .45, .065, .97, base + .225, -.08, structureMaterial);
  }
  zone='floor';
  // Expose successive finishes at the cut face.
  block(2.18, .055, 1.72, 0, -.0325, .02, structureMaterial);
  block(2.08, .038, 1.61, 0, .014, .055, zoneMaterial(key === 'floor'));
  block(2.04, .016, 1.27, 0, .041, -.11, timber);
  zone='roof';
  const roofStart = building.children.length;
  block(2.24, .06, .94, 0, .47, -.41, structureMaterial);
  block(2.16, .014, .9, 0, .507, -.41, frameMaterial);
  block(2.12, .05, .86, 0, .539, -.41, zoneMaterial(key === 'roof'));
  block(2.24, .18, .05, 0, .56, -.88, structureMaterial);
  for (let tile = 0; tile < 6; tile++) {
    block(.34, .025, .52, (tile - 2.5) * .35, .577, -.57, interiorMaterial);
  }
  for (const part of building.children.slice(roofStart)) {
    roofParts.push({ part, base: part.position.y });
  }
  building.userData.roofParts = roofParts;

  building.visible = false;
  envelopeModel.add(building);
  envelopeModel.userData.building = building;
}

function renderEnvelope(dt, snap, travel) {
  const surface = envelopeView?.surface;
  const transfer = travel && travel.arrive > 0 && travel.leave < 1;
  const shared = transfer && !snap && envelopeView?.mode === 'layers' && surface?.isConnected;
  if (!shared && envelopeModel?.parent === scene) {
    envelopeScene.add(envelopeModel);
    envelopeModel.position.setScalar(0);
    envelopeModel.rotation.set(0, 0, 0);
    envelopeModel.scale.setScalar(1);
    envelopeModel.children.forEach(layer => layer.scale.setScalar(1));
    envelopeDirty = true;
  }
  if (!surface?.isConnected || !envelopeContext) return false;
  surface.style.visibility = shared ? 'hidden' : '';
  // Clear the flight path as the board slides out of the layer stack.
  const shift = travel && !snap && envelopeView.mode === 'layers' ? ramp(travel.leave, .12, .34) * travel.side : 0;
  const view = surface.parentElement.parentElement;
  const offset = shift ? (shift * view.clientWidth).toFixed(1) + 'px' : '0px';
  if (view.style.getPropertyValue('--control-shift') !== offset) view.style.setProperty('--control-shift', offset);
  if (transfer && !shared) {
    // Building and effect views keep their own interactive camera.
    const fit = ramp(travel.incoming ? travel.arrive : 1 - travel.leave, 0, .8);
    const group = travel.incoming ? product : morph;
    group.position.x += travel.side * travel.width * .38 * fit;
    group.scale.multiplyScalar(1 - fit);
    group.visible = fit < 1;
    shadow.scale.multiplyScalar(1 - fit);
  }
  const rect = surface.parentElement.getBoundingClientRect();
  if (!rect.width || !rect.height || (!shared && (rect.bottom <= 0 || rect.top >= innerHeight))) return false;
  const ratio = renderer.getPixelRatio();
  const width = Math.min(canvas.width, Math.floor(rect.width * ratio));
  const height = Math.min(canvas.height, Math.floor(rect.height * ratio));
  if (!width || !height) return false;
  const target = Number(envelopeView.exploded);
  const distance = target - envelopeSpread;
  const resized = surface.width !== width || surface.height !== height;
  const activeMode = envelopeView.mode || 'layers';
  const explorer = document.body.dataset.route==='applications';
  if(explorer && activeMode==='building')updateOrbit(snap);
  const animated = activeMode === 'heat' || activeMode === 'water' || activeMode === 'load';
  if (!shared && !envelopeDirty && !resized && !distance && (!animated || snap)) return false;
  if (envelopeKey !== application) createEnvelope(application);
  envelopeSpread = snap || Math.abs(distance) <= dt / .36
    ? target : envelopeSpread + Math.sign(distance) * dt / .36;
  const separation = explorer ? smooth(envelopeSpread) : envelopeSpread;
  const vertical = envelopeKey === 'wall' || envelopeKey === 'foundation';
  const mirror = document.documentElement.dir === 'rtl' ? -1 : 1;
  envelopeCamera.position.set(3.4 * mirror, vertical && !(explorer && activeMode==='building') ? 1.9 : 2.45, 4.8);
  envelopeCamera.lookAt(0, 0, 0);
  const clearance = animated ? (vertical && activeMode !== 'load' ? 1.18 : 1.47) * separation : 0;
  const halfHeight = Math.max(clearance, explorer && activeMode==='heat' && !vertical ? 1.55*separation : 0, activeMode === 'building' ? 1.49 : vertical ? 1.12 : 1.23, (activeMode === 'building' ? 1.64 : 1.11) * height / width);
  const halfWidth = halfHeight * width / height;
  Object.assign(envelopeCamera, { left: -halfWidth, right: halfWidth, top: halfHeight, bottom: -halfHeight });
  envelopeCamera.updateProjectionMatrix();
  envelopeModel.children.filter(layer => layer.userData.color).forEach((layer, index) => {
    const { color, center, rank } = layer.userData;
    layer.visible = activeMode !== 'building';
    const spread = rank * separation;
    layer.position.y = vertical ? spread * .44 : center + spread * .33;
    layer.position.z = vertical ? center + spread * .18 : 0;
    const dimmed = envelopeView.selected >= 0 && envelopeView.selected !== index;
    layer.material.color.copy(color);
    if (dimmed) layer.material.color.lerp(envelopeDim, .88);
    layer.material.transparent = layer.isLineSegments || dimmed;
    layer.material.depthWrite = !dimmed;
    layer.material.opacity = dimmed ? .26 : layer.isLineSegments ? .72 : 1;
  });
  const overlays = envelopeModel.userData.overlays;
  Object.entries(overlays).forEach(([key, group]) => { group.visible = key === activeMode; });
  if (animated) {
    const group = overlays[activeMode];
    const outer = envelopeModel.children[0];
    const halfThickness = assemblies[envelopeKey][0][1] * .004;
    group.position.copy(outer.position);
    if (vertical && activeMode === 'load') {
      group.rotation.x = -Math.PI / 2;
      group.position.y += .35;
    } else if (vertical) {
      group.rotation.x = 0;
      group.position.z += halfThickness;
      // Tilt the outgoing tips away from the camera axis in both reading directions.
      if (activeMode === 'heat') {
        for (const arrow of group.children) arrow.rotation.z = Math.PI / 2 + mirror * .16;
      }
    } else {
      group.rotation.x = -Math.PI / 2;
      group.position.y += halfThickness;
    }
    if (explorer && activeMode==='heat') updateHeatArrows(group,snap?0:time);
    else animateSurfaceArrows(group, time, explorer && activeMode==='water' && !snap);
  }
  const building = envelopeModel.userData.building;
  if (building) {
    building.visible = activeMode === 'building';
    building.scale.x = mirror;
    building.rotation.y = explorer ? buildingYaw : 0;
    for (const { part, base } of building.userData.roofParts) {
      part.position.y = base + separation * (base - .47) * 2.3;
    }
  }
  if (shared) {
    if (envelopeModel.parent !== scene) scene.add(envelopeModel);
    surface.dataset.ready = '';
    assembleLayers(travel, rect, halfHeight, vertical);
    envelopeDirty = false;
    return true;
  }
  if (resized) {
    surface.width = width;
    surface.height = height;
  }
  // Copy the preview before the story render clears the shared buffer.
  // The destination uses a 2D context, leaving one WebGL context for the page.
  renderer.setViewport(0, 0, width / ratio, height / ratio);
  renderer.setScissor(0, 0, width / ratio, height / ratio);
  renderer.setScissorTest(true);
  try {
    renderer.render(envelopeScene, envelopeCamera);
    if(explorer && envelopeView.selected>=0)labelLayer(surface);
    envelopeContext.clearRect(0, 0, width, height);
    envelopeContext.drawImage(canvas, 0, canvas.height - height, width, height, 0, 0, width, height);
    surface.dataset.ready = '';
  } finally {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, canvas.width / ratio, canvas.height / ratio);
  }
  envelopeDirty = false;
  return true;
}

/* ---------- Globe: Dammam and the export network (Manufacturing) ---------- */
const LAND_SOURCE = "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";
let globeControl, globeDrag, hoverRoute, returnAt = 0, yawOffset = 0, releaseYaw = 0;
const pick = new THREE.Raycaster();
const cursor = new THREE.Vector2();

function installGlobeControl() {
  globeControl = document.createElement('div');
  globeControl.id = 'globe-control';
  globeControl.hidden = true;
  globeControl.tabIndex = 0;
  globeControl.setAttribute('role','slider');
  globeControl.setAttribute('aria-valuemin','-180');
  globeControl.setAttribute('aria-valuemax','180');
  document.body.append(globeControl);
  function rotateTo(value) {
    yawOffset = clamp(value,-Math.PI,Math.PI);
    releaseYaw = yawOffset;
    returnAt = performance.now() + 2600;
    dirty = true;
  }
  globeControl.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    globeControl.setPointerCapture(e.pointerId);
    globeDrag = { x:e.clientX, start:yawOffset };
    hoverRoute = null;
  });
  globeControl.addEventListener('lostpointercapture', () => {
    globeDrag = null;
    rotateTo(yawOffset);
  });
  globeControl.addEventListener('pointermove', e => {
    if (globeDrag) {
      rotateTo(globeDrag.start + (e.clientX - globeDrag.x) * .009);
      return;
    }
    const nearHub = Math.hypot(e.clientX - (hubScreen.x+1)*innerWidth/2,e.clientY - (1-hubScreen.y)*innerHeight/2) < 15;
    tHub.classList.toggle('is-factory',nearHub);
    cursor.set(e.clientX / innerWidth * 2 - 1,1 - e.clientY / innerHeight * 2);
    pick.setFromCamera(cursor,camera);
    const surface = pick.intersectObject(spin.children[0],false)[0];
    let distance = .035;
    hoverRoute = null;
    for (const tube of arcs) {
      for (const point of tube.userData.path) {
        hubW.copy(point).applyMatrix4(spin.matrixWorld);
        if (surface && hubW.distanceTo(camera.position) > surface.distance + .01) continue;
        const gap = pick.ray.distanceToPoint(hubW);
        if (gap < distance) { distance = gap; hoverRoute = tube; }
      }
    }
    dirty = true;
  });
  globeControl.addEventListener('pointerleave', () => { tHub.classList.remove('is-factory'); hoverRoute = null; dirty = true; });
  globeControl.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home' || e.key === 'End') rotateTo(e.key === 'Home' ? -Math.PI : Math.PI);
    else rotateTo(yawOffset + (['ArrowLeft','ArrowDown'].includes(e.key) ? -.25 : .25));
  });
}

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
      new THREE.CircleGeometry(mobile() ? .007 : .0052, mobile() ? 4 : 6),
      new THREE.MeshBasicMaterial({ color: '#185087', toneMapped: false }),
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
      fragmentShader: 'uniform vec3 c; varying vec3 n; void main(){ float d = clamp(-n.z, 0.0, 1.0); gl_FragColor = vec4(c, pow(d, 2.2) * 0.28); }'
    })
  ));
  /* Dammam (plants), Riyadh and Jeddah (stores), from the company profile. */
  globeHub = toVec(26.43, 50.1);
  const accentMat = new THREE.MeshBasicMaterial({ color: 0x00628a, toneMapped: false });
  spin.add(onSurface(new THREE.Mesh(new THREE.CircleGeometry(.03, mobile() ? 12 : 24), new THREE.MeshBasicMaterial({ color: 0xdf0611, toneMapped: false })), globeHub, 1.004));
  pulseMat = new THREE.MeshBasicMaterial({ color: 0xd30b17, toneMapped: false, transparent: true, depthWrite: false });
  pulse = onSurface(new THREE.Mesh(new THREE.RingGeometry(.034, .042, mobile() ? 20 : 40), pulseMat), globeHub, 1.005);
  spin.add(pulse);
  /* Export lines drawn from Dammam. Destinations are illustrative until the factory shares its export list. */
  const DEST = [
    [41,29], [49,2], [34,-7], [6,3], [-1,37], [-26,28],
    [19,73], [1,104], [41,69], [56,38]
  ];
  globeSegs = mobile() ? 28 : 56; globeRad = mobile() ? 3 : 5;
  arcs = DEST.map(([la, lo], i) => {
    const a = globeHub.clone(), b = toVec(la, lo), ang = a.angleTo(b), h = .045 + ang * .12, sn = Math.sin(ang), pts = [];
    for (let s = 0; s <= globeSegs; s++) {
      const t = s / globeSegs, w1 = Math.sin((1 - t) * ang) / sn, w2 = Math.sin(t * ang) / sn;
      pts.push(a.clone().multiplyScalar(w1).add(b.clone().multiplyScalar(w2)).multiplyScalar(1.004 + h * Math.sin(Math.PI * t)));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, globeSegs, mobile() ? .004 : .0027, globeRad, false), accentMat.clone());
    const head = new THREE.Mesh(new THREE.SphereGeometry(.012, 10, 8), new THREE.MeshBasicMaterial({color:0x00dafa,toneMapped:false}));
    const end = onSurface(new THREE.Mesh(new THREE.CircleGeometry(.014, mobile() ? 8 : 16), accentMat), b, 1.004);
    spin.add(tube, head, end);
    tube.userData = { curve, head, end, path: pts, phase: (i * .618) % 1 };
    return tube;
  });
  tHub = document.createElement('span');
  tHub.id = 'tHub';
  tHub.className = 'factory-hub';
  tHub.dataset.location = window.xpsText('Second Industrial City','المدينة الصناعية الثانية');
  installGlobeControl();
  tHub.textContent = window.xpsText('Dammam, Saudi Arabia','الدمام، السعودية');
  document.body.append(tHub);
}
/* The globe only exists on the homepage story; other pages never show it. */
// Magnified section samples. The same profile is turned over for the mating edge.
let joint, jointClosed = false, closure = 0, jointFocus = 0;
let jointElapsed = 0, manualJoint = false, jointProgress = 0, cellZoom = 0;
const shoulder = .074;
const jointOffset = { value: .128 };
const jointDetail = { value: 0 };

function jointMaterial() {
  const material = panelMaterial.clone();
  // Shade the contact area by distance to the other sample's two shoulders.
  // Local coordinates are symmetric because the second sample is rotated by PI.
  material.onBeforeCompile = shader => {
    shader.uniforms.jointOffset = jointOffset;
    shader.uniforms.jointDetail = jointDetail;
    shader.uniforms.shoulder = { value: shoulder };
    shader.vertexShader = 'varying vec2 sectionPoint;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nsectionPoint = position.xz;'
    );
    shader.fragmentShader = `
      varying vec2 sectionPoint;
      uniform float jointOffset;
      uniform float jointDetail;
      uniform float shoulder;
    ` + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float dx = 2.0 * jointOffset - sectionPoint.x;
      float height = sectionPoint.y;
      float upper = length(max(vec2(dx + shoulder, -height), 0.0));
      float lower = length(max(vec2(dx - shoulder, height), 0.0));
      float separation = min(upper, lower);
      float occlusion = .26 * exp(-separation * 45.0) + .32 * exp(-separation * 270.0);
      diffuseColor.rgb *= 1.0 - occlusion * jointDetail;
    `);
  };
  return material;
}

function makeJoint() {
  joint = new THREE.Group();
  product.add(joint);
  const profile = new THREE.Shape();
  const bevel = .002;
  // Inset the mating face by the bevel radius so the bevel ends on the midplane.
  profile.moveTo(-.44, -.09);
  profile.lineTo(-shoulder, -.09);
  profile.lineTo(-shoulder, bevel);
  profile.lineTo(shoulder, bevel);
  profile.lineTo(shoulder, .09);
  profile.lineTo(-.44, .09);
  profile.closePath();
  const geometry = new THREE.ExtrudeGeometry(profile, {
    depth: .44, bevelEnabled: true, bevelSegments: 4, bevelSize: bevel, bevelThickness: bevel
  });
  geometry.translate(0, 0, -.22);
  geometry.rotateX(Math.PI / 2);
  // Match the scale of the foam grain across the face and the exposed cuts.
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .65, uv.getY(i) * 1.15);
  for (const side of [-1, 1]) {
    const sample = new THREE.Mesh(geometry, jointMaterial());
    if (side === 1) sample.rotation.y = Math.PI;
    sample.castShadow = true;
    sample.receiveShadow = true;
    joint.add(sample);
  }
}

function updateJoint(dt, active, progress) {
  const show = progress > .02 && document.body.dataset.route === 'home';
  if (show && !joint) makeJoint();
  if (!joint) return;
  if (!show && joint.visible) resetJoint();
  joint.visible = show;
  morph.visible = !show && document.body.dataset.route === 'home';
  cells.visible = current.cells > .01 && !show;
  if (!show) {
    jointFocus = 0;
    return;
  }
  // Match the board's dimensions before revealing the stepped profile.
  const reveal = smooth(clamp((progress - .05) / .84, 0, 1));
  // Keep the joint flush until the cell surface clears in either direction.
  const cellEnd = .4;
  const cellFade = 1 - ramp(progress, 0, cellEnd);
  jointDetail.value = ramp(progress, cellEnd, .94);
  cells.material.opacity *= cellFade;
  cells.scale.set(lerp(1, .884 / 1.25, reveal), lerp(1, .444 / .6, reveal), 1);
  cells.visible = cells.material.opacity > .001;
  joint.scale.set(lerp(1.25 / .884, 1, reveal), lerp(.6 / .444, 1, reveal),
    lerp(config.thickness / 184, 1, reveal));
  cells.position.z = joint.scale.z * .092 + .004;
  if (progress > .94 && !manualJoint && !jointClosed) {
    if (active) jointElapsed += dt;
    if (motionQuery.matches || jointElapsed >= .4) setJointClosed(true);
  }
  const target = Number(jointClosed);
  const focus = Number(mode === 'inspect');
  closure = active ? closure + clamp(target - closure, -dt / .95, dt / .95) : target;
  jointFocus = active ? jointFocus + clamp(focus - jointFocus, -dt / .68, dt / .68) : focus;
  const joined = smooth(closure);
  const detail = smooth(jointFocus);
  jointOffset.value = lerp(0, lerp(.128, .0022, joined), jointDetail.value);

  // Advance along the camera ray to keep the seam anchored in its column.
  const travel = (.09 * joined + .16 * detail) * jointDetail.value;
  const distance = camera.position.z * (1 - travel);
  const worldHeight = 2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const span = 2 * (.442 + jointOffset.value);
  const maxWidth = worldHeight * camera.aspect * (mobile() ? .8 : .39);
  const scale = lerp(current.scale, Math.min(current.scale, maxWidth / span), reveal);
  product.position.multiplyScalar(1 - travel);
  product.position.z = camera.position.z * travel;
  product.scale.setScalar(scale);
  joint.rotation.x = (-.18 * joined - .27 * detail) * jointDetail.value;
  joint.rotation.y = .22 * detail * jointDetail.value;
  joint.rotation.z = .055 * detail * jointDetail.value;
  joint.children.forEach((sample, index) => {
    sample.position.x = (index ? 1 : -1) * jointOffset.value;
    if (index === 1) sample.material.color.copy(panelMaterial.color).multiplyScalar(1 - .16 * jointDetail.value);
    sample.material.map = panelMaterial.map;
    sample.material.bumpMap = panelMaterial.bumpMap;
    sample.material.bumpScale = panelMaterial.bumpScale * 1.5;
    sample.material.roughness = panelMaterial.roughness;
  });
}

function setJointClosed(closed) {
  jointClosed = closed;
  const button = document.querySelector('[data-joint]');
  if (!button) return;
  button.textContent = closed
    ? (window.xpsText('Separate boards','افصل اللوحين'))
    : (window.xpsText('Join boards','وصّل اللوحين'));
  dirty = true;
}

function resetJoint() {
  jointElapsed = 0;
  manualJoint = false;
  closure = jointFocus = 0;
  setJointClosed(false);
}

document.addEventListener('click', event => {
  if (!event.target.closest('[data-joint]')) return;
  manualJoint = true;
  setJointClosed(!jointClosed);
});
document.addEventListener('stayromax:route', resetJoint);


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
  panelMaterial = materials[0].clone();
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
  backTexture.minFilter = THREE.LinearMipmapLinearFilter;
  backTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  textures.push(backTexture);
  /* The print is a 100 x 20 cm strip on a 125 x 60 cm board, shown on the front. */
  printMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, .2),
    new THREE.MeshBasicMaterial({ map: backTexture, transparent: true, premultipliedAlpha: true, opacity: 1, depthWrite: false, toneMapped: false })
  );
  printMesh.position.set(0, 0, config.thickness / 2000 + .002);
  morph.add(printMesh);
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
function updateGlobe(w, t, showLabel, exit = 0) {
  if (!globe) return;
  globe.visible = w > .01;
  const m = mobile(), reduce = motionQuery.matches || paused;
  const interactive = !m && showLabel && w > .97 && matchMedia('(pointer: fine)').matches;
  globeControl.hidden = !interactive;
  if (!interactive) {
    globeDrag = hoverRoute = null;
    yawOffset = 0;
  }
  if (!globe.visible) { tHub.style.opacity = '0'; return; }
  if (yawOffset && !globeDrag && performance.now() > returnAt) {
    yawOffset = reduce ? 0 : releaseYaw * (1 - ramp(performance.now() - returnAt,0,850));
    if (Math.abs(yawOffset) < .001) yawOffset = 0;
    dirty = true;
  }
  globe.scale.setScalar(Math.max(.001, w * (m ? .44 : 1)));
  globe.rotation.set(m ? .87 : 0, m ? -.18 : 0, 0);
  spin.rotation.set(0, yawOffset + (reduce ? 0 : Math.sin(t * .24) * .12), 0);
  const ph = (t * .52) % 1;
  pulse.scale.setScalar(1 + ph * 1.9);
  pulseMat.opacity = reduce ? 0 : (1 - ph) * ramp(w,.55,.8);
  arcs.forEach(tube => {
    const u = tube.userData;
    const reach = (reduce ? 1 : ramp(w,.57 + u.phase * .16,.93 + u.phase * .07)) * (1 - ramp(exit,0,.48));
    tube.geometry.setDrawRange(0,Math.ceil(reach * globeSegs) * globeRad * 6);
    tube.material.color.setHex(hoverRoute === tube ? 0x001750 : 0x00628a);
    const x = (t / 3.6 + u.phase) % 1;
    u.head.visible = !reduce && x < reach && x > .07;
    if (u.head.visible) u.curve.getPoint(x,u.head.position);
    u.end.visible = reach === 1;
  });
  if (mobile() || !showLabel || w < .97) { tHub.style.opacity = '0'; return; }
  globe.updateWorldMatrix(true,true);
  globe.getWorldPosition(gC);
  const radius = globe.scale.x * orbit.scale.x / (camera.position.z * Math.tan(camera.fov * Math.PI / 360)) * innerHeight / 2;
  hubScreen.copy(gC).project(camera);
  globeControl.style.width = 2 * radius + 'px';
  globeControl.style.transform = `translate(${(hubScreen.x+1)*innerWidth/2-radius}px,${(1-hubScreen.y)*innerHeight/2-radius}px)`;
  globeControl.setAttribute('aria-label',window.xpsText('Rotate globe','تدوير الكرة الأرضية'));
  globeControl.setAttribute('aria-valuenow',Math.round(yawOffset*180/Math.PI));
  hubW.copy(globeHub).multiplyScalar(1.006).applyMatrix4(spin.matrixWorld);
  const facing = toCam.copy(camera.position).sub(hubW).normalize().dot(outN.copy(hubW).sub(gC).normalize());
  hubScreen.copy(hubW).project(camera);
  const x = (hubScreen.x + 1) * innerWidth / 2;
  const y = (1 - hubScreen.y) * innerHeight / 2;
  tHub.style.opacity = facing > .35 && x < innerWidth-128 && x > 128 && y > 162 ? '1' : '0';
  tHub.style.transform = `translate(${x}px,${y}px) translate(-50%,calc(-100% - 54px))`;
}

// Illustrative effects in board-local coordinates. The board face is the XY plane.
let performanceView;
let performanceMode = 'heat';

// Move a short section of the tube along the path. The head follows the
// chord behind its tip so it can turn without dipping through the board.
const raySegments = 160;
const raySides = 8;
const headAxis = new THREE.Vector3(0, 1, 0);
function movingHeatArrow(index) {
  const ray = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    [-.15, .43], [-.088, .215], [-.038, .055], [0, .008],
    [.038, .055], [.088, .215], [.15, .43]
  ].map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const ink = new THREE.MeshBasicMaterial({
    color: new THREE.Color(index === 1 ? '#ed8a1d' : '#d94b16').convertSRGBToLinear(),
    toneMapped: false, transparent: true, depthWrite: false
  });
  const tail = new THREE.Mesh(new THREE.TubeGeometry(curve, raySegments, .009, raySides), ink);
  const cone = new THREE.ConeGeometry(.029, .072, 20);
  cone.translate(0, -.036, 0);
  const head = new THREE.Mesh(cone, ink);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.78, 1, 40), ink.clone());
  ring.position.z = .002;
  ray.add(tail, head, ring);
  ray.userData.motion = { curve, tail, head, ring, offset: index * .16, back: new THREE.Vector3() };
  return ray;
}

function updateHeatArrows(heat, elapsed) {
  const still = motionQuery.matches || (paused && elapsed === 0);
  for (const ray of heat.children) {
    const { curve, tail, head, ring, offset, back } = ray.userData.motion;
    const cycle = (elapsed + 2.28 - offset) % 2.1;
    const progress = still ? .95 : clamp(cycle / 1.92, 0, 1);
    const opacity = still ? 1 : smooth(Math.min(1, progress / .09, (1 - progress) / .13));
    head.material.opacity = opacity;
    head.visible = opacity > 0;
    curve.getPointAt(progress, head.position);
    curve.getPointAt(Math.max(0, progress - .078), back);
    if (head.visible) head.quaternion.setFromUnitVectors(headAxis, back.subVectors(head.position, back).normalize());
    const start = still ? 0 : Math.max(0, Math.floor((progress - .32) * raySegments));
    const end = Math.max(start, Math.ceil((progress - .058) * raySegments));
    const stride = raySides * 6;
    tail.geometry.setDrawRange(start * stride, (end - start) * stride);
    const contact = (progress - .48) / .19;
    ring.visible = !still && contact > 0 && contact < 1;
    if (ring.visible) {
      ring.scale.setScalar(.015 + .073 * contact);
      ring.material.opacity = .9 * (1 - contact);
    }
  }
}

function createPerformanceView() {
  const group = new THREE.Group();
  product.add(group);
  const heat = new THREE.Group();
  const water = new THREE.Group();
  const load = new THREE.Group();
  group.add(heat, water, load);

  const ink = color => new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).convertSRGBToLinear(), toneMapped: false
  });
  const tip = new THREE.ConeGeometry(.023, .045, 16);
  tip.rotateX(-Math.PI / 2);
  const stem = new THREE.CylinderGeometry(.009, .009, .18, 12);
  stem.rotateX(Math.PI / 2);
  const stress = ink('#16306b');
  const plate = new THREE.Mesh(new THREE.BoxGeometry(.94, .43, .043),
    new THREE.MeshStandardMaterial({ color: '#303c49', roughness: .48, metalness: .5 }));
  load.add(plate);
  for (let i = -1; i <= 1; i++) {
    const ray = movingHeatArrow(i + 1);
    ray.position.set(i * .39, .145, 0);
    heat.add(ray);
  }
  for (let i = -2; i <= 2; i++) {
    const shaft = new THREE.Mesh(stem, stress);
    shaft.position.set(i * .19, 0, .19);
    const head = new THREE.Mesh(tip, stress);
    head.position.set(i * .19, 0, .08);
    load.add(shaft, head);
  }

  const bead = new THREE.SphereGeometry(1, 20, 12);
  const blue = new THREE.MeshPhongMaterial({
    color: '#065799', shininess: 90, specular: 0xffffff, transparent: true, opacity: .88
  });
  const ring = new THREE.RingGeometry(.95, 1, 40);
  for (const [x, y, radius] of [[-.42, .17, .04], [-.24, -.21, .052], [-.08, .18, .034],
    [.07, -.215, .058], [.23, .17, .046], [.39, -.19, .037], [.49, .15, .027]]) {
    const drop = new THREE.Mesh(bead, blue);
    drop.position.set(x, y, 0);
    drop.userData.radius = radius;
    const ripple = new THREE.Mesh(ring, ink('#e5f8ff'));
    ripple.material.transparent = true;
    ripple.position.set(x, y, .003);
    drop.userData.ripple = ripple;
    water.add(drop, ripple);
  }
  return { group, heat, water, load, drops: water.children.filter(child => child.geometry === bead) };
}

function updatePerformance(weight) {
  if (!performanceView && weight > .01) performanceView = createPerformanceView();
  if (!performanceView) return;
  const { group, heat, water, load, drops } = performanceView;
  group.visible = weight > .01;
  if (!group.visible || performanceMode !== 'heat') performanceView.heatStart = null;
  if (!group.visible) return;
  group.position.z = config.thickness / 2000 + .004;
  group.scale.setScalar(weight);
  heat.visible = performanceMode === 'heat';
  water.visible = performanceMode === 'water';
  load.visible = performanceMode === 'load';
  const phase = motionQuery.matches ? 0 : time;
  if (heat.visible) {
    if (!Number.isFinite(performanceView.heatStart)) performanceView.heatStart = phase;
    updateHeatArrows(heat, phase - performanceView.heatStart);
  } else if (water.visible) {
    drops.forEach((drop, index) => {
      const { radius, ripple } = drop.userData;
      const cycle = motionQuery.matches ? .7 : (phase * .39 + index * .37) % 1;
      const fall = Math.min(1, cycle / .4);
      const impact = clamp((cycle - .4) / .22, 0, 1);
      const spread = 1 + .33 * Math.sin(Math.PI * impact);
      const size = radius * smooth(Math.min(1, cycle * 10, (1 - cycle) * 6));
      drop.scale.set(size * spread, size * spread, size / (spread * spread));
      drop.position.z = .32 * (1 - fall * fall) + drop.scale.z * .55;
      ripple.scale.setScalar(radius * (1 + impact * 1.7));
      ripple.material.opacity = cycle < .4 ? 0 : 1 - impact;
    });
  } else {
    load.position.z = .022 + .095 * (1 - Math.cos(phase * 2.2)) ** 2 / 4;
  }
}

document.addEventListener('stayromax:performance', event => {
  performanceMode = event.detail;
  dirty = true;
});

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
  phoneLayout?.disconnect();
  phoneLayoutDirty = true;
  if (!mobile() || document.body.dataset.route !== 'home') {
    phoneSlots = [];
    phoneActive = phoneEnvelope = null;
  }
  chapters = [...document.querySelectorAll('.story-chapter[data-scene]')].map(element => ({
    name: element.dataset.scene,
    y: element.getBoundingClientRect().top + scrollY,
    height: element.getBoundingClientRect().height
  })).filter(chapter => poses[chapter.name]);
  cachedHeight = document.documentElement.scrollHeight;
  if (tHub) {
    tHub.textContent = window.xpsText('Dammam, Saudi Arabia','الدمام، السعودية');
    tHub.dataset.location = window.xpsText('Second Industrial City','المدينة الصناعية الثانية');
  }
  dirty = true;
}

// Scrub each handoff against the next section's real viewport position.
// The configurator can change height, and Arabic text can wrap differently.
const ramp = (value, start, end) => smooth(clamp((value - start) / (end - start), 0, 1));
const orbit = new THREE.Group();

function storyTravel(height) {
  const top = name => (chapters.find(c => c.name === name).y - scrollY) / height;
  const assembly = top('applications');
  if (assembly > .94) return null;
  const still = paused || motionQuery.matches;
  const progress = (value, start, end) => still ? Number(value < .5) : ramp(value, start, end);
  const arrive = progress(assembly, .87, .21);
  const leave = progress(top('products'), Math.min(1.09, top('products') - assembly - .04), .26);
  const launch = progress(top('manufacturing'), .77, .2);
  const exit = still ? Number(top('quality') < .86) : ramp(top('quality'), .92, .5);
  const finish = top('final');
  const world = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const width = world * camera.aspect;
  const side = document.documentElement.dir === 'rtl' ? -1 : 1;
  const compact = innerWidth < 1100;
  const incoming = arrive < 1;
  const pose = { ...(incoming ? poses.edges : poses.products) };
  pose.x *= side * (compact ? .7 : 1);
  pose.scale *= compact ? .85 : 1;
  if (!incoming) {
    pose.x = -side * width * .233;
    pose.scale = Math.min(2.45, width * .31);
  }
  pose.jointProgress = Number(incoming);
  pose.factoryLabel = launch > .95 && exit < .015;
  pose.travel = { arrive, leave, launch, exit, world, width, side, incoming };
  if (finish < 1) {
    const actions = document.querySelector('.final-chapter .actions').getBoundingClientRect();
    const bottom = document.querySelector('.final-chapter').getBoundingClientRect().bottom;
    const center = (actions.bottom + bottom) / (2 * height);
    const rise = still ? 1 : ramp(center, .88, .68);
    const float = still ? 0 : Math.sin(time * .82) * .024 * rise;
    Object.assign(pose, poses.final);
    pose.scale = Math.min(2.5, width * .32, (bottom - actions.bottom) * world / height * 1.04);
    pose.x = side * .34 * (1 - rise);
    pose.y = (.5 - center) * world - (1 - rise) * .05 + float;
    pose.rx = lerp(-1.54, pose.rx, rise);
    pose.ry = side * lerp(-.06, pose.ry, rise);
    pose.rz *= rise;
    pose.travel.final = true;
  }
  return pose;
}

// Match the explorer's camera angle in the fixed scene. The joint and the
// printed board both meet the same layer at its actual size and position.
const slotPoint = new THREE.Vector3(), slotSize = new THREE.Vector3();
const facing = new THREE.Quaternion(), slotRotation = new THREE.Quaternion();
const forward = new THREE.Vector3(0, 0, 1);
const flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);

function assembleLayers(travel, rect, halfHeight, vertical) {
  const { world, arrive, leave, incoming } = travel;
  const units = world / canvas.clientHeight;
  const scale = units * rect.height / (2 * halfHeight) * .93;
  const dock = incoming ? arrive : 1 - leave;
  const layers = envelopeModel.children.filter(child => child.userData.color);
  const insulation = layers[envelopeKey === 'foundation' || envelopeKey === 'specialized' ? 1 : 2];
  const fit = ramp(dock, .04, .81);
  const build = ramp(dock, .72, 1);
  envelopeModel.position.set((rect.left + rect.width / 2 - canvas.clientWidth / 2) * units,
    (canvas.clientHeight / 2 - rect.top - rect.height / 2) * units, 0);
  // Keep the layer in view between the two columns, including short screens.
  const centerY = envelopeModel.position.y;
  const limit = world * (incoming ? .14 : .19);
  envelopeModel.position.y = lerp(clamp(centerY, -limit, limit), centerY, build);
  facing.setFromUnitVectors(forward, slotPoint.copy(camera.position).sub(envelopeModel.position).normalize());
  envelopeModel.quaternion.copy(envelopeCamera.quaternion).invert().premultiply(facing);
  envelopeModel.scale.setScalar(scale);
  for (const layer of layers) {
    if (layer === insulation) {
      layer.visible = fit === 1;
      layer.material.color.lerp(panelMaterial.color, 1 - ramp(build, .16, 1));
      continue;
    }
    const step = ramp(build, Math.abs(layer.userData.rank) * .08, 1);
    layer.visible = step > 0;
    layer.scale.setScalar(step);
    const axis = vertical ? 'z' : 'y';
    layer.position[axis] += Math.sign(layer.userData.center - insulation.userData.center) * (1 - step) * .27;
  }
  const boardGroup = incoming ? product : morph;
  boardGroup.visible = fit < 1;
  if (incoming) {
    jointOffset.value *= 1 - fit;
    joint.children.forEach(sample => { sample.position.x *= 1 - fit; });
    joint.rotation.x *= 1 - fit;
    joint.rotation.y *= 1 - fit;
    joint.rotation.z *= 1 - fit;
  }
  const size = insulation.geometry.parameters;
  slotSize.set(size.width / (incoming ? .884 : 1.25),
    (vertical ? size.height : size.depth) / (incoming ? .444 : .6),
    (vertical ? size.depth : size.height) / (incoming ? .184 : config.thickness / 1000));
  slotRotation.copy(envelopeModel.quaternion);
  if (!vertical) slotRotation.multiply(flat);
  slotPoint.copy(insulation.position).applyQuaternion(envelopeModel.quaternion).multiplyScalar(scale).add(envelopeModel.position);
  if (!incoming && printMesh) printMesh.scale.y = ramp(1 - fit, 0, .24);
  boardGroup.position.lerp(slotPoint, fit);
  // Pass below the outgoing application copy before settling beside the form.
  if (!incoming) boardGroup.position.y -= world * .19 * Math.sin(Math.PI * fit);
  boardGroup.quaternion.slerp(slotRotation, fit);
  boardGroup.scale.lerp(slotSize.multiplyScalar(scale), fit);
  shadow.position.x = boardGroup.position.x;
  shadow.position.y = boardGroup.position.y - lerp(incoming ? .9 : 1.9, .65 * scale, fit);
  shadow.scale.multiplyScalar(1 - fit);
}

// A separate parent lets the board turn away behind the arriving globe.
// Scrolling backwards unwinds the same motion without restarting a tween.
function travelGlobe(travel, showLabel) {
  const { launch, exit, side, width, world, final } = travel;
  const size = Math.min(world * .294, width * .163);
  const reveal = ramp(launch, .29, .98);
  const depart = ramp(exit, .08, 1);
  if (globe.parent !== orbit) {
    scene.add(orbit);
    orbit.add(globe);
  }
  orbit.position.set(side * width * (.237 * reveal + .56 * depart),
    -.14 + world * .83 * depart, -2 * (1 - reveal));
  orbit.rotation.set(.42, -.78 - Math.atan2(orbit.position.x, camera.position.z) + side * (.42 * (1 - reveal) + depart * .45), 0, 'YXZ');
  orbit.scale.setScalar(size);
  orbit.updateMatrixWorld();
  updateGlobe(exit === 1 ? 0 : reveal, time, showLabel, exit);
  if (final) {
    shadow.position.y = morph.position.y - .35 * current.scale;
    shadow.scale.set(current.scale * .79, 1, current.scale * .31);
    return;
  }
  morph.visible = launch < 1;
  const cross = ramp(launch, .14, .92);
  morph.position.x = lerp(morph.position.x, side * width * .4, cross);
  morph.position.y -= .25 * Math.sin(launch * Math.PI);
  morph.position.z = -6 * launch;
  morph.rotateX(-1.18 * ramp(launch, 0, .64));
  morph.rotateZ(.26 * side * launch);
  shadow.position.x = morph.position.x;
  shadow.scale.multiplyScalar(1 - launch);
}

// The browser scrolls each section's last frame with its text. Only the active
// section borrows the shared WebGL renderer, just like the assembly explorer.
let phoneSlots = [], phoneLayoutDirty = true, phoneActive, phoneEnvelope;
let scrollUntil = 0, lastPaint = 0, lastScrollY = -1;
const phoneLayout = typeof ResizeObserver === 'function'
  ? new ResizeObserver(() => { phoneLayoutDirty = true; }) : null;

function measurePhoneSlots() {
  const y = scrollY;
  phoneSlots = [];
  phoneEnvelope = null;
  for (const chapter of document.querySelectorAll('.story-chapter')) {
    phoneLayout?.observe(chapter);
    const slot = chapter.querySelector('.mobile-board-slot');
    const name = chapter.dataset.scene;
    if (!slot || !poses[name]) continue;
    phoneLayout?.observe(slot);
    const { top, width, height } = slot.getBoundingClientRect();
    if (!width || !height) continue;
    phoneSlots.push({ slot, name, top: top + y, width, height });
  }
  const surface = envelopeView?.surface?.parentElement;
  if (surface?.isConnected) {
    const rect = surface.getBoundingClientRect();
    phoneEnvelope = { top: rect.top + y, bottom: rect.bottom + y };
    phoneLayout?.observe(surface);
  }
  phoneLayoutDirty = false;
  envelopeDirty = true;
  dirty = true;
}

function phonePose(now, active) {
  if (phoneLayoutDirty) measurePhoneSlots();
  const height = lastHeight || innerHeight;
  const y = scrollY;
  const moving = now < scrollUntil;
  const changed = lastScrollY !== y;
  lastScrollY = y;
  let selected, distance = Infinity;
  for (const item of phoneSlots) {
    const top = item.top - y;
    if (top + item.height <= 0 || top >= innerHeight) continue;
    const gap = Math.abs(top + item.height / 2 - innerHeight / 2);
    // Seed the incoming view while the previous section is still on screen.
    if (!item.context) { selected = item; break; }
    if (gap < distance) { distance = gap; selected = item; }
  }
  const switched = selected !== phoneActive;
  phoneActive = selected;
  diagnostics.chapter = selected?.name || '';
  if (!selected) return null;
  const { slot, name, width } = selected;
  const center = selected.top - y + selected.height / 2;
  const animated = name === 'engineering' || name === 'manufacturing' ||
    (name === 'hero' && now - entryStart < 1700) ||
    (name === 'edges' && ((!manualJoint && !jointClosed) ||
      closure !== Number(jointClosed) || jointFocus !== Number(mode === 'inspect')));
  const scrub = name === 'cells' || name === 'final';
  if (!switched && !dirty && !drag && !selected.refine && !(active && animated) && !(changed && scrub)) return null;
  if (!switched && moving && !dirty && !drag && now - lastPaint < 32) {
    selected.refine = true;
    return null;
  }
  if (!selected.context) {
    const view = slot.querySelector('canvas') || slot.appendChild(document.createElement('canvas'));
    view.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
    selected.context = view.getContext('2d');
  }
  selected.elapsed = switched ? 0 : Math.min(.05, (now - lastPaint) / 1000);
  lastPaint = now;
  selected.refine = moving && active && (animated || scrub);
  const world = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const pose = poses[name];
  const rise = name === 'final' && active ? ramp(center / height, 1, .68) : 1;
  return { ...pose, rx: lerp(-1.5, pose.rx, rise), cellFocus: smooth(clamp((height - center) / height, 0, 1)),
    heroWeight: Number(name === 'hero'), performanceWeight: Number(name === 'engineering'),
    x: 0, y: 0, scale: Math.min(1.7, world * width / height * .7, world * selected.height / height * .9),
    explode: 1, mobileSlot: true };
}

function paintPhoneSlot({ context, width, height, refine }) {
  const ratio = renderer.getPixelRatio();
  const scale = refine ? Math.min(1, 1 / ratio) : 1;
  const w = Math.round(width * ratio), h = Math.round(height * ratio);
  const sw = Math.round(w * scale), sh = Math.round(h * scale);
  const view = context.canvas;
  if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
  const vw = canvas.width * scale, vh = canvas.height * scale;
  // Crop a centered view without reallocating the WebGL buffer on scroll.
  renderer.setViewport((sw - vw) / (2 * ratio), (sh - vh) / (2 * ratio), vw / ratio, vh / ratio);
  renderer.setScissor(0, 0, sw / ratio, sh / ratio);
  renderer.setScissorTest(true);
  try {
    renderer.render(scene, camera);
    context.clearRect(0, 0, w, h);
    context.drawImage(canvas, 0, canvas.height - sh, sw, sh, 0, 0, w, h);
  } finally {
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, canvas.width / ratio, canvas.height / ratio);
  }
}

function targetPose() {
  const route = document.body.dataset.route || 'home';
  if (route !== 'product') canvas.style.clipPath = '';
  if (route === 'product') {
    const rect = document.querySelector('.product-visual')?.getBoundingClientRect();
    const height = canvas.clientHeight || innerHeight;
    diagnostics.chapter = route;
    if (!rect || rect.bottom < 0 || rect.top > height) {
      canvas.style.opacity = '0';
      canvas.style.clipPath = 'inset(50%)';
      return { ...poses.products, opacity: 0, explode: 1, mobileSlot: true };
    }
    const units = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / height;
    const width = canvas.clientWidth || innerWidth;
    canvas.style.opacity = '1';
    canvas.style.clipPath = `inset(${rect.top + 36}px ${width - rect.right}px ${height - rect.bottom + 56}px ${rect.left}px)`;
    return {
      ...poses.products, explode: 1, mobileSlot: true,
      x: (rect.left + (rect.width - width) / 2) * units,
      y: ((height - rect.height) / 2 - rect.top + 10) * units,
      scale: units * Math.min(rect.width * .64, (rect.height - 92) * (mode === 'inspect' ? .64 : .95))
    };
  }
  if (route !== 'home') {
    canvas.style.opacity = '0';
    diagnostics.chapter = route;
    return { ...poses.applications, opacity: 0, explode: 1 };
  }
  if (cachedHeight !== document.documentElement.scrollHeight || !chapters.length) refreshChapters();
  const viewportHeight = canvas.clientHeight || innerHeight;
  const y = Math.max(0, scrollY) + viewportHeight * .34;
  let index = 0;
  while (index < chapters.length - 1) {
    const next = chapters[index + 1];
    if (y < next.y + (next.name === 'edges' ? viewportHeight * .09 : 0)) break;
    index++;
  }
  const a = chapters[index] || { name: 'hero', y: 0, height: innerHeight };
  const b = chapters[Math.min(index + 1, chapters.length - 1)] || a;
  const toJoint = a.name === 'cells' && b.name === 'edges';
  const blendStart = a.y + (toJoint ? a.height * .46 : Math.max(a.height * .55, viewportHeight * .4));
  const blendEnd = b.y + (toJoint ? viewportHeight * .09 : 0);
  const blend = b === a ? 0 : smooth(clamp((y - blendStart) / Math.max(1, blendEnd - blendStart), 0, 1));
  diagnostics.chapter = blend > .5 ? b.name : a.name;
  const pose = {};
  for (const key of Object.keys(poses.hero)) pose[key] = lerp(poses[a.name][key], poses[b.name][key], blend);
  canvas.style.opacity = '1';
  const path = storyTravel(viewportHeight);
  if (path) return path;
  if (a.name === 'edges') Object.assign(pose, poses.edges);
  pose.house = 0;
  pose.jointProgress = toJoint ? blend : a.name === 'edges' ? 1 : 0;
  if (innerWidth < 1100) { pose.x *= .7; pose.scale *= .85; }

  if (a.name === 'hero') {
    // Fit the board into its half of the viewport, including tall desktop windows.
    const worldWidth = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    pose.heroWeight = 1 - blend;
    const size = Math.min(2.85, worldWidth * .312);
    const next = poses[b.name];
    pose.x = lerp(worldWidth * .228, next.x * (innerWidth < 1100 ? .7 : 1), blend);
    pose.scale = lerp(size, next.scale * (innerWidth < 1100 ? .85 : 1), blend);
  }
  if (a.name === 'cells') {
    const travel = (y - a.y) / a.height;
    pose.cellFocus = smooth(clamp((travel + .1) / .65, 0, 1)) * (1 - blend);
  }
  pose.performanceWeight = a.name === 'engineering' ? 1 - blend : b.name === 'engineering' ? blend : 0;
  if (document.documentElement.dir === 'rtl') pose.x *= -1;
  return pose;
}


let lastWidth = 0, lastHeight = 0;
function resize() {
  if (!renderer) return;
  const width = canvas.clientWidth || innerWidth;
  const height = canvas.clientHeight || innerHeight;
  if (mobile() && document.body.dataset.route === 'home' && initialized &&
      width === lastWidth && height === lastHeight) return;
  lastWidth = width; lastHeight = height;
  camera.aspect = width / height; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile() ? 1.25 : 1.5));
  renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false);
  if (morph) globeFormation();
  refreshChapters();
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  if (document.hidden || !initialized) return;
  const phone = mobile() && document.body.dataset.route === 'home';
  const dt = Math.min((now - (lastTime || now)) / 1000, .05); lastTime = now;
  // Sustained slow frames lower only render resolution, never scene geometry.
  slowFrameCount = dt > .028 ? slowFrameCount + 1 : Math.max(0, slowFrameCount - 1);
  if (!phone && slowFrameCount > 90 && renderer.getPixelRatio() > 1) {
    renderer.setPixelRatio(1); renderer.setSize(canvas.clientWidth || innerWidth, canvas.clientHeight || innerHeight, false); slowFrameCount = 0;
  }
  const active = !paused && !motionQuery.matches;
  if (active) time += dt;
  if (phone && canvas.style.opacity !== '0') canvas.style.opacity = '0';
  const target = phone ? phonePose(now, active) : targetPose();
  if (phone && phoneEnvelope && (envelopeDirty || envelopeSpread !== Number(envelopeView?.exploded) ||
      (active && ['heat', 'water', 'load'].includes(envelopeView?.mode))) &&
      phoneEnvelope.top < scrollY + innerHeight && phoneEnvelope.bottom > scrollY) {
    renderEnvelope(dt, !active);
  }
  const thickness = displayThickness();
  if (config.thickness !== thickness) {
    config.thickness = thickness;
    createBoard();
    if (morph) boardFormation();
  }
  if (!target) return;
  const entryT = active ? clamp((now - entryStart - 200) / 1400, 0, 1) : 1;
  const entering = diagnostics.chapter === 'hero' && !inspectPose && scrollY < 10;
  const lift = entering ? (1 - entryT) ** 3 : 0;
  const entryOffset = -1.65 * lift;
  const damping = paused || motionQuery.matches || target.mobileSlot || target.travel ? 1 : 1 - Math.exp(-dt * 7);
  let delta = 0;
  for (const key of Object.keys(current)) {
    const difference = target[key] - current[key];
    delta += Math.abs(difference);
    current[key] += difference * damping;
  }
  const desiredJoint = target.jointProgress ?? Number(diagnostics.chapter === 'edges');
  jointProgress += (desiredJoint - jointProgress) * damping;
  const inspect = mode === 'inspect';
  if (inspect !== inspectPose) { inspectPose = inspect; dirty = true; }
  const idle = active && !inspect && diagnostics.chapter === 'hero' ? Math.sin(time * .5) * .018 : 0;
  const boardY = current.y + (target.mobileSlot ? 0 : entryOffset + idle);
  product.position.set(current.x, boardY, 0);
  product.scale.setScalar(current.scale);
  const pitch = inspect ? manualX : pointer.y * .035;
  const yaw = inspect ? manualY : pointer.x * .045;
  euler.set(target.rx + pitch + .5 * lift, target.ry + yaw - .24 * lift, target.rz - .12 * lift);
  if (application === 'wall' && current.assembly > .5) euler.x *= .3;
  targetQuaternion.setFromEuler(euler); quaternion.slerp(targetQuaternion, damping);
  product.quaternion.copy(quaternion);
  const performanceWeight = smooth(clamp(((target.performanceWeight ?? 0) - .65) / .35, 0, 1));
  updatePerformance(performanceWeight);

  board.visible = current.opacity > .015;
  board.traverse(child => { if (child.isMesh) { child.material.transparent = child.material === stampMaterial || current.opacity < .999; child.material.opacity = child.material === stampMaterial ? current.opacity * .75 * (1 - current.assembly) : current.opacity; } });
  cells.scale.set(1, 1, 1);
  cells.visible = current.cells > .01;
  cells.material.opacity = smooth(current.cells) * current.opacity;
  if (document.body.dataset.route === 'home' && morph) {
    board.visible = false;
    // The animated panels share the product transform. Reveal the section above the ink.
    cells.position.z = config.thickness / 2000 + .004;
    const inkOpacity = (1 - current.cells) * Math.max(0, 1 - (current.house + current.globe) * 2);
    morph.position.set(current.x, boardY, 0);
    morph.scale.setScalar(current.scale);
    morph.quaternion.copy(quaternion);
    applyFormations(1 - current.house - current.globe, current.house, current.globe);
    if (stampMesh) {
      stampMesh.material.opacity = .75 * inkOpacity * current.opacity;
      stampMesh.visible = stampMesh.material.opacity > .01;
    }
    if (printMesh) {
      printMesh.scale.y = 1;
      printMesh.material.opacity = inkOpacity * .84;
      printMesh.visible = printMesh.material.opacity > .01;
    }
  }
  product.visible = true;
  if (morph) morph.visible = document.body.dataset.route === 'home';
  updateJoint(phone ? phoneActive.elapsed : dt, active, jointProgress);
  if (cells.visible) {
    const focus = active ? target.cellFocus ?? 0 : .67;
    cellZoom += (focus - cellZoom) * damping;
    renderCellSection(cellZoom);
  }
  // Keep the opening shadow close to the board and ease it away on scroll.
  const heroWeight = target.heroWeight ?? 0;
  shadow.position.x = current.x + .095 * heroWeight;
  const shadowHeight = lerp(.8 - .37 * heroWeight, .36, smooth(jointProgress));
  shadow.position.y = boardY - shadowHeight * current.scale;
  shadow.scale.set(current.scale * (.85 + .12 * heroWeight), current.scale * (.4 + .09 * heroWeight), current.scale * 1.28);
  shadow.material.opacity = current.opacity * (target.mobileSlot ? .28 : .45 + heroWeight * .32);
  if (target.travel?.launch > 0) {
    travelGlobe(target.travel, target.factoryLabel);
  } else {
    if (globe && globe.parent === orbit) morph.add(globe);
    updateGlobe(current.globe, time, target.factoryLabel);
  }
  const visible = current.opacity > .02 || current.globe > .01;
  stableFrames = delta < .0001 ? stableFrames + 1 : 0;
  if (phone) {
    paintPhoneSlot(phoneActive);
    diagnostics.frames++;
    canvas.dataset.chapter = diagnostics.chapter;
    dirty = false;
    return;
  }
  const renderedEnvelope = renderEnvelope(dt, !active, target.travel);
  if (!renderedEnvelope && !visible && !dirty && stableFrames > 2) return;
  if (!renderedEnvelope && !active && !dirty && stableFrames > 2 && !drag) return;
  renderer.render(scene, camera); diagnostics.frames++;
  canvas.dataset.chapter = diagnostics.chapter;
  dirty = false;
}

function initialize() {
  if (!canvas) return;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor(0xf4f7f8, 0);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .84;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, .1, 40); camera.position.set(0, 0, 8);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x91a5a8, .8));
    const key = new THREE.DirectionalLight(0xffffff, 1.45); key.position.set(-3.6, 5.4, 5.6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6;
    key.shadow.normalBias = .02; scene.add(key);
    const fill = new THREE.DirectionalLight(0xe4faff, .45); fill.position.set(5, -.5, 2); scene.add(fill);
    const foamColor = '#397fb4';
    materials = [new THREE.MeshStandardMaterial({
      color: foamColor, bumpMap: makeFoamTexture(),
      metalness: 0, roughness: .84, bumpScale: .0025
    })];
    const stampTexture = new THREE.TextureLoader().load('Logos/stayromax-vector- SVG.svg', () => { dirty = true; }, undefined, () => {
      stampMaterial.visible = false;
    });
    stampTexture.encoding = THREE.sRGBEncoding;
    textures.push(stampTexture);
    stampMaterial = new THREE.MeshBasicMaterial({ map: stampTexture, transparent: true, opacity: .75, depthWrite: false, toneMapped: false });
    materials.push(stampMaterial);
    product = new THREE.Group(); scene.add(product);
    cells = new THREE.Mesh(new THREE.PlaneGeometry(1.23, .58), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0, depthWrite: false }));
    product.add(cells); createBoard(); ensureStoryGroups(); makeShadow();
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
    if (document.body.dataset.route === 'product') loadBoardAsset().then(template => {
      if (!template || !initialized || boardTemplate === template) return;
      boardTemplate = template;
      createBoard();
    }).catch(error => {
      console.warn('STAYROMAX: GLB unavailable; using procedural board fallback.', error.message);
    });
  } catch (error) {
    diagnostics.state = 'failed'; document.body.dataset.webgl = 'failed'; canvas.dataset.state = 'failed';
    const sceneMessage = document.getElementById('scene-message');
    if (sceneMessage) sceneMessage.textContent = window.xpsText('3D view unavailable. You can still use the page content.','تعذر عرض المشهد ثلاثي الأبعاد. ما زال بإمكانك استخدام محتوى الصفحة.');
    console.warn('STAYROMAX: 3D unavailable; page content remains available.', error.message);
  }
}

const api = {
  setConfig(next = {}) {
    if (Number.isFinite(Number(next.thickness))) selectedThickness = clamp(Number(next.thickness), 25, 200);
    config.thickness = displayThickness();

    if (['shiplap', 'square'].includes(next.edge)) config.edge = next.edge;
    if (initialized) createBoard();
    if (morph) {
      const source = materials[0];
      panelMaterial.roughness = source.roughness;
      panelMaterial.map = source.map;
      panelMaterial.bumpMap = source.bumpMap;
      panelMaterial.bumpScale = source.bumpScale;
      boardFormation();
    }
  },
  setMode(next) {
    if (next !== 'inspect') { manualX = 0; manualY = 0; drag = null; }
    mode = next === 'inspect' ? 'inspect' : 'story';
    diagnostics.mode = mode; canvas.dataset.mode = mode;
    canvas.style.pointerEvents = mode === 'inspect' ? 'auto' : 'none';
    canvas.style.touchAction = mode === 'inspect' ? 'none' : 'auto';
    canvas.tabIndex = mode === 'inspect' ? 0 : -1;
    canvas.setAttribute('aria-hidden', mode === 'inspect' ? 'false' : 'true');
    canvas.setAttribute('aria-label', window.xpsText('3D product inspection. Drag or use arrow keys to rotate.','عرض المنتج ثلاثي الأبعاد. اسحب أو استخدم مفاتيح الأسهم للتدوير.'));
    dirty = true;
  },
  setApplication(next) {
    if (!['roof', 'wall', 'floor', 'foundation', 'specialized'].includes(next)) return;
    application = next; diagnostics.application = next;
    envelopeDirty = true;
    dirty = true;
  },
  pause(value) { paused = Boolean(value); dirty = true; },
  replay() { entryStart = performance.now(); paused = motionQuery.matches; dirty = true; },
  getState() { return { ...diagnostics, paused, reducedMotion: motionQuery.matches, dimensionsMM: [1250, 600, config.thickness], geometry: canvas?.dataset.model || 'procedural', pixelRatio: renderer?.getPixelRatio() || 0 }; }
};
window.StayromaxScene = api;
document.addEventListener('stayromax:config', event => api.setConfig(event.detail));
document.addEventListener('stayromax:mode', event => api.setMode(event.detail));
document.addEventListener('stayromax:application', event => api.setApplication(event.detail));
document.addEventListener('stayromax:envelope-view', ({ detail }) => {
  if (detail?.surface !== envelopeView?.surface) {
    setupPicking(detail?.surface);
    phoneLayoutDirty = true;
    envelopeContext = detail?.surface.getContext('2d');
    if (detail) envelopeSpread = Number(detail.exploded);
  }
  if(detail?.mode!=='building')buildingYaw=returnStart=0;
  envelopeView = detail;
  if (detail && detail.application !== application) api.setApplication(detail.application);
  envelopeDirty = true;
});
document.addEventListener('stayromax:pause', event => api.pause(event.detail));
document.addEventListener('stayromax:route', () => { ensureStoryGroups(); refreshChapters(); });
addEventListener('resize', resize, { passive: true });
addEventListener('scroll', () => {
  if (mobile() && document.body.dataset.route === 'home') scrollUntil = performance.now() + 145;
  else dirty = true;
}, { passive: true });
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
  if (joint) {
    joint.children[0].geometry.dispose();
    joint.children.forEach(sample => sample.material.dispose());
    joint = null;
  }
  if (cellView) {
    cellView.section.traverse(node => {
      node.geometry?.dispose();
      node.material?.dispose();
    });
    cellView.target.dispose();
    cellView = null;
  }
  renderer?.dispose(); materials.forEach(material => material.dispose()); textures.forEach(texture => texture.dispose());
  initialize();
});
initialize();

