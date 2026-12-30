import * as THREE from 'three';
import {positions, triangles} from './block-insert.js';

const introduced = new Set();

// Project nominal extents, choosing the outermost readable edge on each axis.
function drawGuides(svg,model,camera,w,h) {
  const half = model.userData.half || [.625,.025,.3];
  const occupied = [];
  const project = p => {
    const v = new THREE.Vector3(...p).applyMatrix4(model.matrixWorld).project(camera);
    return [(v.x+1)*w/2,(1-v.y)*h/2];
  };
  const clamp = THREE.MathUtils.clamp;
  const group = [0,2,1].map(axis=>{
    const a=(axis+1)%3, b=(axis+2)%3;
    let best;
    for (const signA of [-1,1]) for (const signB of [-1,1]) {
      const p=half.slice();
      p[a]*=signA;
      p[b]*=signB;
      const [x,y]=project(p);
      p[axis]*=-1;
      const [u,v]=project(p);
      const mx=(x+u)/2, my=(y+v)/2;
      const length=Math.hypot(u-x,v-y);
      const leader=axis===1 || length<38;
      let nx=leader ? mx-w/2 : y-v, ny=leader ? my-h/2 : u-x;
      const distance=Math.hypot(nx,ny)||1;
      const direction=nx*(mx-w/2)+ny*(my-h/2)<0?-1:1;
      nx*=direction/distance; ny*=direction/distance;
      const offset=leader?37:26;
      const tx=clamp(mx+nx*offset,34,w-34), ty=clamp(my+ny*offset,13,h-13);
      const overlap=occupied.some(([cx,cy])=>Math.abs(tx-cx)<70 && Math.abs(ty-cy)<28);
      const score=(mx-w/2)*nx+(my-h/2)*ny + (tx-mx)*nx+(ty-my)*ny
        - (overlap?1000:0) + (axis===1?mx:axis===0?-my:-mx)*.12;
      if(!best || score>best.score) best={score,x,y,u,v,mx,my,tx,ty,nx,ny,leader};
    }
    const {x,y,u,v,mx,my,tx,ty,nx,ny,leader}=best;
    occupied.push([tx,ty]);
    const dx=nx*18, dy=ny*18;
    const path = leader ? 'M'+mx+' '+my+' L'+tx+' '+ty :
      'M'+x+' '+y+' l'+dx+' '+dy+' L'+(u+dx)+' '+(v+dy)+' L'+u+' '+v;
    const mm=Math.round(half[axis]*2000*(axis===1?model.scale.y:1));
    return '<path d="'+path+'"/><g transform="translate('+tx+' '+ty+')"><rect x="-32" y="-10" width="64" height="20" rx="4"/><text y="4">'+mm+' '+svg.dataset.unit+'</text></g>';
  });
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.innerHTML=group.join('');
}


// Map the cut faces in the original millimetre coordinates, before view scaling.
// The first UV component runs across a single face, never across a triangle seam.
function finishInsert(form, foam) {
  const {position,normal} = form.attributes;
  const uv = [];
  const grain = [];
  for (let i=0; i<position.count; i+=3) {
    const nx=Math.abs(normal.getX(i)), ny=Math.abs(normal.getY(i));
    const cap=Math.abs(normal.getZ(i))>.99;
    const recess=ny>.99 && Math.abs(position.getY(i))<26;
    const flank=!cap && nx>.01 && ny>.01;
    const xs=[0,1,2].map(k=>position.getX(i+k));
    const lo=Math.min(...xs), hi=Math.max(...xs);
    for (let k=i;k<i+3;k++) {
      const x=position.getX(k), y=position.getY(k), z=position.getZ(k);
      // Distance to the dovetail edges and open ends controls ambient occlusion.
      const endKey=flank && Math.abs(x)>=195;
      const across=recess ? (x-lo)/(hi-lo) : endKey ? (Math.abs(x)-195)/5 : (Math.abs(y)-25.77137)/15;
      uv.push(recess || flank ? across : 0, z/200+.5);
      grain.push(cap ? x : ny>.99 ? x : y, cap ? y : z, recess ? 1 : flank ? 2 : 0);
    }
  }
  form.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  form.setAttribute('faceData',new THREE.Float32BufferAttribute(grain,3));
  foam.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute vec3 faceData; varying vec3 cutFace; varying vec2 faceUV;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        cutFace = faceData;
        faceUV = uv;`);
    shader.fragmentShader = 'varying vec3 cutFace; varying vec2 faceUV;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        float u = faceUV.x;
        float v = faceUV.y;
        float openEnd = exp(-min(v,1.0-v)*13.0);
        float shade = 1.0;
        if (cutFace.z > 1.5) {
          shade = mix(0.22,0.95,smoothstep(0.0,1.0,u));
        } else if (cutFace.z > 0.5) {
          shade = 0.76 - 0.55*exp(-u*6.0) - 0.48*exp(-(1.0-u)*7.0);
        }
        shade = mix(shade,1.0,0.65*openEnd);
        // Subtle matte foam grain anchored to the model during rotation.
        vec3 seed = fract(floor(cutFace.xyx * 1.5) * vec3(.1031,.1030,.0973));
        seed += dot(seed, seed.yzx + 33.33);
        float grain = fract((seed.x+seed.y)*seed.z) - 0.5;
        diffuseColor.rgb *= shade * (1.0 + grain * 0.13);`);
  };
}

// A sample uses its own canvas so dragging never takes control of page scrolling outside it.
class XpsSample extends HTMLElement {
  async connectedCallback() {
    const canvas = this.querySelector('canvas');
    const insert = this.getAttribute('kind') === 'insert';
    const geofoam = this.getAttribute('kind') === 'geofoam';
    const board = !insert && !geofoam;
    // Leave the matching still in place until the printed face can render.
    let print;
    if (board) {
      try {
        print = await new THREE.TextureLoader().loadAsync('assets/images/back-print.png');
      } catch {
        return;
      }
      if (!this.isConnected) { print.dispose(); return; }
    }
    const context = canvas.getContext('webgl2', {alpha:true, antialias:!insert}) ||
      canvas.getContext('webgl', {alpha:true, antialias:!insert});
    if (!context) { print?.dispose(); return; }
    const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:!insert});
    renderer.outputEncoding = THREE.sRGBEncoding;
    // Match the homepage foam rendering, including its filmic highlight response.
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .84;
    renderer.setPixelRatio(innerWidth <= 850 ? Math.min(window.devicePixelRatio || 1, 1.5) : 2);
    const scene = new THREE.Scene();
    const camera = insert
      ? new THREE.OrthographicCamera(-1,1,1,-1,.1,20)
      : new THREE.PerspectiveCamera(15,1,.1,20);
    camera.position.z = geofoam ? 8 : 4;
    const model = new THREE.Group();
    scene.add(model);
    const key = new THREE.DirectionalLight(0xffffff, 1.45);
    key.position.set(-3,5.4,insert ? 6 : 4.7);
    const fill = new THREE.DirectionalLight(0xe4faff,.45);
    fill.position.set(5,-.5,2);
    scene.add(key, fill, new THREE.HemisphereLight(0xffffff,0x91a5a8,.8));
    const foam = new THREE.MeshStandardMaterial({color:0x397fb4,roughness:insert ? .97 : .84});
    const add = (geometry, material, x,y,z) => {
      const part = new THREE.Mesh(geometry,material);
      part.position.set(x,y,z);
      model.add(part);
      return part;
    };
    const guides = this.querySelector('.sample-guides');
    const measure = this.querySelector('[data-measure]');
    const render = () => {
      // Keep steep views inside the frame without shrinking the normal viewing angle.
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const bounds = new THREE.Box3().setFromObject(model);
      if (insert) {
        const span = Math.max(1.49, Math.max(1.02,bounds.max.y*2.14)*w/h);
        Object.assign(camera,{left:-span/2,right:span/2,top:span*h/w/2,bottom:-span*h/w/2});
      } else {
        // Fit the nearest face even when the thickest sample is turned upright.
        camera.aspect = w/h;
        const scale = geofoam ? 2 : 1;
        const span = (guides.hasAttribute('hidden') ? 1 : 1.27)*Math.max(1.08*scale,1.62*scale/camera.aspect,
          bounds.max.y*2.14/(1-bounds.max.z/camera.position.z));
        camera.fov = THREE.MathUtils.radToDeg(2*Math.atan(span/(2*camera.position.z)));
      }
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      if (guides && !guides.hasAttribute('hidden')) drawGuides(guides,model,camera,w,h);
    };
    const skins = [];
    let square;
    if (geofoam) {
      const [length,width,height] = window.spfProducts.geofoam.blockMm;
      const size = [length,height,width].map(mm => mm/1000);
      model.userData.half = size.map(value => value/2);
      add(new THREE.BoxGeometry(...size),foam,0,0,0);
    } else if (insert) {
      const form = new THREE.BufferGeometry();
      // Split shared vertices for flat shading along the dovetails and end keys.
      const coords = triangles.flatMap(i => positions.slice(3*i,3*i+3));
      form.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
      form.computeVertexNormals();
      finishInsert(form,foam);
      form.rotateX(-Math.PI/2);
      form.scale(.00285,.00285,.00285);
      add(form,foam,0,0,0);
    } else {
      for (const side of [-1,1]) {
        skins.push(add(new THREE.BoxGeometry(1.238,.025,.588),foam,side*.006,side*.0125,-side*.006));
      }
      square = add(new THREE.BoxGeometry(1.25,.05,.6),foam,0,0,0);
      print.encoding = THREE.sRGBEncoding;
      print.anisotropy = Math.min(16,renderer.capabilities.getMaxAnisotropy());
      add(new THREE.PlaneGeometry(1,print.image.height/print.image.width),new THREE.MeshBasicMaterial({map:print,transparent:true,toneMapped:false}),0,.0255,0).rotation.x = -Math.PI/2;
    }
    // The two skins total 50 mm at unit scale. Scale their local thickness
    // together with the print so a rotated board keeps the same footprint.
    const updateBoard = ({detail}) => {
      model.scale.y = detail.thickness / 50;
      square.visible = detail.edge === 'square';
      skins.forEach(skin => { skin.visible = !square.visible; });
      render();
    };
    if (board) {
      updateBoard({detail:window.StayromaxApp.getConfig()});
      document.addEventListener('stayromax:config',updateBoard);
    }
    if (measure) {
      measure.onclick = () => {
        guides.toggleAttribute('hidden');
        measure.setAttribute('aria-pressed',String(!guides.hasAttribute('hidden')));
        render();
      };
    }
    const reset = () => model.rotation.set(geofoam ? .48 : insert ? .58 : THREE.MathUtils.degToRad(50),geofoam ? -.45 : insert ? -.53 : -.19,0,'XYZ');
    reset();
    this.querySelector('.sample-fallback').hidden = true;
    this.querySelector('.sample-tools').hidden = canvas.hidden = false;
    const fit = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;

      renderer.setSize(w,h,false);
      render();
    };
    const setFallback = visible => {
      this.querySelector('.sample-fallback').hidden = !visible;
      this.querySelector('.sample-tools').hidden = canvas.hidden = visible;
      if (!visible) fit();
    };
    const lost = event => { event.preventDefault(); setFallback(true); };
    const restored = () => setFallback(false);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    const observer = new ResizeObserver(fit);
    observer.observe(canvas);
    fit();
    const hint = this.querySelector('.sample-tools span');
    const restore = this.querySelector('[data-turn="reset"]');
    const kind = this.getAttribute('kind');
    let frame = 0;
    const stopIntro = () => {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      reset();
      render();
    };
    const pauseIntro = event => { if (event.detail) { stopIntro(); returning=false; } };
    document.addEventListener('stayromax:pause', pauseIntro);
    if (!introduced.has(kind) && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
        document.getElementById('motion-control')?.getAttribute('aria-pressed') !== 'true') {
      introduced.add(kind);
      const restingYaw = model.rotation.y;
      const start = performance.now();
      const preview = now => {
        const t = Math.min(1, Math.max(0, (now - start) / 1650));
        model.rotation.y = restingYaw + Math.PI/15 * Math.sin(Math.PI*t)**2;
        render();
        frame = t < 1 ? requestAnimationFrame(preview) : 0;
      };
      frame = requestAnimationFrame(preview);
    }
    const homePose = model.quaternion.clone();
    let idleTimer, last, returning = false;
    const cancelReturn = () => {
      clearTimeout(idleTimer);
      cancelAnimationFrame(frame);
      frame = 0;
      returning = false;
    };
    const interact = () => {
      cancelReturn();
      hint.hidden = true;
      restore.hidden = false;
    };
    const resetView = (manual=false) => {
      cancelReturn();
      if (manual || document.activeElement===restore) canvas.focus({preventScroll:true});
      restore.hidden = true;
      hint.hidden = false;
      if (manual || matchMedia('(prefers-reduced-motion: reduce)').matches ||
          document.getElementById('motion-control')?.getAttribute('aria-pressed')==='true') {
        reset();
        render();
        return;
      }
      const from = model.quaternion.clone();
      const start = performance.now();
      returning = true;
      const settle = now => {
        const t = Math.min(1, Math.max(0, (now-start)/420));
        model.quaternion.slerpQuaternions(from,homePose,1-(1-t)**3);
        if (t===1) {
          reset();
          returning = false;
          frame = 0;
        } else frame = requestAnimationFrame(settle);
        render();
      };
      frame = requestAnimationFrame(settle);
    };
    const scheduleReturn = () => {
      clearTimeout(idleTimer);
      if (!last && !restore.hidden) idleTimer = setTimeout(resetView,3000);
    };
    let previousScroll = window.scrollY;
    const onScroll = () => {
      const down = window.scrollY > previousScroll;
      previousScroll = window.scrollY;
      if (!down || returning || (restore.hidden && !frame)) return;
      last=null;
      resetView();
    };
    window.addEventListener('scroll',onScroll,{passive:true});
    restore.onclick = () => resetView(true);
    canvas.onpointerdown = e => {
      if (!e.isPrimary || e.button!==0) return;
      clearTimeout(idleTimer);
      if (returning) interact();
      canvas.setPointerCapture(e.pointerId);
      last = e;
    };
    canvas.onpointermove = e => {
      if (!last || last.pointerId!==e.pointerId) return;
      if (last.clientX===e.clientX && last.clientY===e.clientY) return;
      interact();
      model.rotation.y += (e.clientX-last.clientX)*Math.PI*2/canvas.clientWidth;
      model.rotation.x += (e.clientY-last.clientY)*Math.PI/canvas.clientHeight;
      last=e;
      render();
    };
    canvas.onlostpointercapture = () => { last=null; scheduleReturn(); };
    canvas.onkeydown = e => {
      if (e.key==='Home') { e.preventDefault(); resetView(true); return; }
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
      e.preventDefault();
      interact();
      scheduleReturn();
      if (e.key==='ArrowUp' || e.key==='ArrowDown') model.rotation.x += e.key==='ArrowUp'?-.32:.32;
      else model.rotation.y += e.key==='ArrowLeft'?-Math.PI/6:Math.PI/6;
      render();
    };
    this.release = () => {
      cancelReturn();
      window.removeEventListener('scroll',onScroll);
      document.removeEventListener('stayromax:pause',pauseIntro);
      document.removeEventListener('stayromax:config',updateBoard);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      observer.disconnect();
      model.children.forEach(mesh=>{
        mesh.geometry.dispose();
        mesh.material.map?.dispose();
        mesh.material.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }
  disconnectedCallback() { this.release?.(); }
}
customElements.define('xps-sample',XpsSample);
