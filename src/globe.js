import * as THREE from 'three';

// STAYROMAX Globe Module
// Adapted from SPF-XPS source with STAYROMAX brand palette

export class Globe {
  constructor(scene, camera, renderer) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.globe = null;
    this.spin = null;
    this.pulse = null;
    this.arcs = [];
    this.tHub = null;
    this.initialized = false;
    this.visible = false;

    // STAYROMAX palette
    this.colors = {
      base: new THREE.Color('#14252d'),      // --ink
      land: new THREE.Color('#00a6d6'),       // --cyan
      atmosphere: new THREE.Color('#e5f6fa'), // --pale
      accent: new THREE.Color('#00a6d6'),     // --cyan
      pulse: new THREE.Color('#00a6d6'),      // --cyan
    };

    // Dammam coordinates
    this.dammamLat = 26.43;
    this.dammamLon = 50.10;

    // Illustrative export destinations (NOT verified claims)
    this.destinations = [
      [25.2, 55.3],   // Dubai
      [29.4, 47.9],   // Kuwait
      [23.6, 58.4],   // Muscat
      [31.9, 35.9],   // Amman
      [30.0, 31.2],   // Cairo
      [33.9, 35.5],   // Beirut
      [41.0, 28.9],   // Istanbul
      [52.5, 13.4],   // Berlin
      [48.9, 2.4],    // Paris
      [40.4, -3.7],   // Madrid
      [45.5, 9.2],    // Milan
      [51.5, -0.1],   // London
    ];

    this.SEGS = 56;
    this.RAD = 5;
    this.reduceMotion = false;

    // Vectors for label positioning
    this.hubW = new THREE.Vector3();
    this.gC = new THREE.Vector3();
    this.toCam = new THREE.Vector3();
    this.outN = new THREE.Vector3();
    this.v = new THREE.Vector3();
  }

  // Convert lat/lon to 3D vector
  toVec(lat, lon, r = 1) {
    const a = lat * Math.PI / 180;
    const b = lon * Math.PI / 180;
    return new THREE.Vector3(
      Math.cos(a) * Math.sin(b) * r,
      Math.sin(a) * r,
      Math.cos(a) * Math.cos(b) * r
    );
  }

  // Place mesh on sphere surface
  onSurface(mesh, p, lift = 1.003) {
    mesh.position.copy(p).multiplyScalar(lift);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      p.clone().normalize()
    );
    return mesh;
  }

  // Initialize globe (call once)
  init() {
    if (this.initialized) return;

    this.globe = new THREE.Group();
    this.spin = new THREE.Group();
    this.globe.add(this.spin);
    this.globe.visible = false;
    this.scene.add(this.globe);

    // Base sphere
    const baseGeo = new THREE.SphereGeometry(0.995, 64, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: this.colors.base,
      emissive: this.colors.base.clone().multiplyScalar(0.3),
      emissiveIntensity: 0.2,
      roughness: 0.95,
      metalness: 0,
    });
    this.spin.add(new THREE.Mesh(baseGeo, baseMat));

    // Land dots (procedural - simplified for performance)
    this.createLandDots();

    // Atmosphere glow
    this.createAtmosphere();

    // Dammam marker
    this.createDammamMarker();

    // Pulse ring
    this.createPulseRing();

    // Export arcs
    this.createArcs();

    // DOM label for Dammam
    this.createLabel();

    this.initialized = true;
  }

  createLandDots() {
    // Procedural land dots - simplified version
    // In production, could use Natural Earth data like SPF-XPS
    const dotCount = 800;
    const dots = new THREE.InstancedMesh(
      new THREE.CircleGeometry(0.006, 6),
      new THREE.MeshBasicMaterial({ color: this.colors.land, toneMapped: false }),
      dotCount
    );

    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const one = new THREE.Vector3(1, 1, 1);
    const zAxis = new THREE.Vector3(0, 0, 1);

    // Generate dots clustered in continental shapes (simplified)
    for (let i = 0; i < dotCount; i++) {
      // Simple procedural continents using noise
      const u = (i / dotCount) * Math.PI * 2;
      const v = (i % 40) / 40 * Math.PI - Math.PI / 2;
      // Add some noise for natural look
      const noise = Math.sin(u * 7) * Math.cos(v * 5) * 0.3;
      const lat = v + noise;
      const lon = u + Math.sin(v * 3) * 0.2;

      // Only place dots on "land" areas (simplified)
      if (this.isLand(lat, lon)) {
        const p = this.toVec(lat * 180 / Math.PI, lon * 180 / Math.PI, 1.001);
        m4.compose(p, q.setFromUnitVectors(zAxis, p.clone().normalize()), one);
        dots.setMatrixAt(i, m4);
      } else {
        // Hide ocean dots
        m4.makeScale(0, 0, 0);
        dots.setMatrixAt(i, m4);
      }
    }

    dots.instanceMatrix.needsUpdate = true;
    this.spin.add(dots);
    this.landDots = dots;
  }

  // Simplified land detection
  isLand(lat, lon) {
    // Very simplified continental shapes
    const latDeg = lat * 180 / Math.PI;
    const lonDeg = lon * 180 / Math.PI;

    // North America
    if (latDeg > 15 && latDeg < 70 && lonDeg > -170 && lonDeg < -50) return true;
    // South America
    if (latDeg > -55 && latDeg < 15 && lonDeg > -85 && lonDeg < -30) return true;
    // Europe
    if (latDeg > 35 && latDeg < 70 && lonDeg > -10 && lonDeg < 40) return true;
    // Africa
    if (latDeg > -35 && latDeg < 37 && lonDeg > -20 && lonDeg < 55) return true;
    // Asia
    if (latDeg > 5 && latDeg < 75 && lonDeg > 40 && lonDeg < 180) return true;
    // Australia
    if (latDeg > -45 && latDeg < -10 && lonDeg > 110 && lonDeg < 155) return true;
    // Antarctica
    if (latDeg < -60) return true;
    // Greenland
    if (latDeg > 60 && latDeg < 85 && lonDeg > -75 && lonDeg < -15) return true;

    return false;
  }

  createAtmosphere() {
    const atmGeo = new THREE.SphereGeometry(1.2, 64, 48);
    const atmMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: {
        c: { value: this.colors.atmosphere },
      },
      vertexShader: `
        varying vec3 n;
        void main() {
          n = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 c;
        varying vec3 n;
        void main() {
          float d = clamp(-n.z, 0.0, 1.0);
          gl_FragColor = vec4(c, pow(d, 2.2) * 0.35);
        }
      `,
    });
    this.globe.add(new THREE.Mesh(atmGeo, atmMat));
  }

  createDammamMarker() {
    const accentMat = new THREE.MeshBasicMaterial({
      color: this.colors.accent,
      toneMapped: false,
    });
    const dammamPos = this.toVec(this.dammamLat, this.dammamLon);
    const marker = this.onSurface(
      new THREE.Mesh(new THREE.CircleGeometry(0.03, 24), accentMat),
      dammamPos,
      1.004
    );
    this.spin.add(marker);
    this.dammamMarker = marker;
  }

  createPulseRing() {
    const pulseMat = new THREE.MeshBasicMaterial({
      color: this.colors.pulse,
      toneMapped: false,
      transparent: true,
      depthWrite: false,
    });
    const dammamPos = this.toVec(this.dammamLat, this.dammamLon);
    this.pulse = this.onSurface(
      new THREE.Mesh(new THREE.RingGeometry(0.034, 0.042, 40), pulseMat),
      dammamPos,
      1.005
    );
    this.spin.add(this.pulse);
    this.pulseMat = pulseMat;
  }

  createArcs() {
    const accentMat = new THREE.MeshBasicMaterial({
      color: this.colors.accent,
      toneMapped: false,
    });

    const dammamPos = this.toVec(this.dammamLat, this.dammamLon);

    this.arcs = this.destinations.map(([la, lo], i) => {
      const a = dammamPos.clone();
      const b = this.toVec(la, lo);
      const ang = a.angleTo(b);
      const h = 0.03 + ang * 0.17;
      const sn = Math.sin(ang);
      const pts = [];

      for (let s = 0; s <= this.SEGS; s++) {
        const t = s / this.SEGS;
        const w1 = Math.sin((1 - t) * ang) / sn;
        const w2 = Math.sin(t * ang) / sn;
        pts.push(
          a.clone().multiplyScalar(w1)
            .add(b.clone().multiplyScalar(w2))
            .multiplyScalar(1.004 + h * Math.sin(Math.PI * t))
        );
      }

      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, this.SEGS, 0.0045, this.RAD, false),
        accentMat
      );
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 12, 8),
        accentMat
      );
      const end = this.onSurface(
        new THREE.Mesh(new THREE.CircleGeometry(0.014, 16), accentMat),
        b,
        1.004
      );

      this.spin.add(tube, head, end);
      tube.userData = { curve, head, end, phase: (i * 0.618) % 1 };
      return tube;
    });
  }

  createLabel() {
    // Create DOM label element
    this.tHub = document.createElement('div');
    this.tHub.id = 'globe-dammam-label';
    this.tHub.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: 10;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--ink);
      background: var(--paper);
      padding: 6px 10px;
      border-radius: 4px;
      box-shadow: 0 4px 16px rgba(20,37,45,0.15);
      border: 1px solid var(--line);
      white-space: nowrap;
      opacity: 0;
      transition: opacity 0.3s;
    `;
    this.tHub.textContent = 'Dammam';
    document.body.appendChild(this.tHub);
  }

  // Update globe animation (call each frame)
  update(progress, time) {
    if (!this.initialized) this.init();

    const w = progress;
    this.globe.visible = w > 0.01;

    if (!this.globe.visible) {
      if (this.tHub) this.tHub.style.opacity = 0;
      return;
    }

    this.visible = true;

    const m = window.innerWidth < 760;
    const side = document.documentElement.lang === 'ar' ? -1 : 1;

    // Position and scale
    this.globe.position.set(m ? 0 : 2.35 * side, m ? 2.05 : 0.05, 0);
    this.globe.scale.setScalar((m ? 0.9 : 1.72) * this.ease(Math.min(1, w * 1.15)));
    this.globe.rotation.set(0.42, 0, 0);

    // Slow rotation
    this.spin.rotation.set(
      0,
      -0.8 + (this.reduceMotion ? 0 : Math.sin(time * 0.16) * 0.26),
      0
    );

    // Pulse ring animation
    const ph = (time * 0.55) % 1;
    this.pulse.scale.setScalar(1 + ph * 2.4);
    this.pulseMat.opacity = this.reduceMotion ? 0 : 1 - ph;

    // Animate arcs
    this.arcs.forEach(tube => {
      const u = tube.userData;
      const x = this.reduceMotion ? 0.5 : (time / 3.8 + u.phase) % 1;
      const head = Math.min(1, x / 0.42);
      const tail = Math.max(0, (x - 0.62) / 0.38);
      const s0 = Math.floor(tail * this.SEGS);
      const s1 = Math.ceil(head * this.SEGS);
      tube.geometry.setDrawRange(s0 * this.RAD * 6, Math.max(0, s1 - s0) * this.RAD * 6);
      u.head.visible = head > 0 && head < 1;
      if (u.head.visible) u.head.position.copy(u.curve.getPoint(head));
      u.end.scale.setScalar(head >= 1 && tail < 1 ? 1 : 0.001);
    });

    // Update Dammam label position
    this.globe.updateMatrixWorld();
    this.hubW.copy(this.toVec(this.dammamLat, this.dammamLon)).multiplyScalar(1.02);
    this.spin.localToWorld(this.hubW);
    this.globe.getWorldPosition(this.gC);

    const facing = this.toCam.copy(this.camera.position).sub(this.hubW).normalize()
      .dot(this.outN.copy(this.hubW).sub(this.gC).normalize());

    const op = facing > 0.15 ? Math.min(1, w * 1.4) : 0;
    if (this.tHub) {
      this.tHub.style.opacity = op.toFixed(3);
      if (op > 0.01) {
        this.v.copy(this.hubW).project(this.camera);
        this.tHub.style.transform = `translate(${(this.v.x + 1) / 2 * window.innerWidth}px,${(1 - this.v.y) / 2 * window.innerHeight - 10}px) translate(-50%,-100%)`;
      }
    }
  }

  // Easing function
  ease(t) {
    return t * t * (3 - 2 * t);
  }

  // Set reduced motion preference
  setReducedMotion(reduced) {
    this.reduceMotion = reduced;
  }

  // Dispose resources
  dispose() {
    if (!this.initialized) return;

    // Dispose Three.js objects
    this.globe.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
    this.globe.removeFromParent();

    // Remove DOM label
    if (this.tHub && this.tHub.parentNode) {
      this.tHub.parentNode.removeChild(this.tHub);
    }

    this.initialized = false;
    this.visible = false;
  }
}

export function createGlobe(scene, camera, renderer) {
  return new Globe(scene, camera, renderer);
}