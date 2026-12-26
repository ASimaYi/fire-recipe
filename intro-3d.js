/* =========================================================
   FIRERECIPE — REAL WEBGL 3D INTRO ANIMATION (intro-3d.js)
   Three.js 0.169.0 ES module (lazy loaded with zero residual
   GPU/CPU load: 100% dispose + forceContextLoss on exit!)

   Shot Sheet (2.85s, natural eased motion, zero linear stiffness):
   1. 0.00–0.45s Ignition: Low hero angle -> eases in; gas burner
      ring ignites; warm under-glow PointLight swells with flicker.
   2. 0.35–1.55s Toss In: Skillet dips in anticipation, then lifts
      while 9 PBR 3D ingredients arc in with staggered parabolic
      trajectories, organic spin, soft bounce & butter squish.
   3. 1.55–2.25s Sizzle & Pullback: Gentle orbit pullback; tiny
      idle sizzle; rising steam plumes & warm embers in Exp2 fog.
   4. 1.95–2.85s Brand Reveal & Exit: Logo + wordmark + 2-line
      slogan spring in; splash fades out; full WebGL cleanup.
   ========================================================= */

let cachedThree = null;

async function loadThree() {
  if (cachedThree) return cachedThree;
  const mod = await import("https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js");
  cachedThree = mod;
  return mod;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function makeNoiseBumpTexture(THREE, size, contrast, scaleDots) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  const img = g.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = 128 + (Math.random() - 0.5) * contrast;
    d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(255, n));
    d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  if (scaleDots) {
    for (let k = 0; k < scaleDots; k++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 1 + Math.random() * 2.5;
      const v = 90 + Math.random() * 90;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeSoftGlowTexture(THREE, inner, mid, outer) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.45, mid);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function buildIngredientMesh(THREE, type, disposables) {
  const trackG = (geo) => { disposables.geos.push(geo); return geo; };
  const trackM = (mat) => { disposables.mats.push(mat); return mat; };
  const group = new THREE.Group();

  if (type === "salmon") {
    const geo = trackG(new THREE.BoxGeometry(0.68, 0.22, 0.42, 3, 2, 2));
    // Softly round edges for organic fillet look
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const bend = Math.sin(x * 3.0) * 0.03;
      const taper = 1 - Math.abs(x) * 0.35;
      pos.setY(i, y * (0.72 + taper * 0.32) + bend);
      pos.setZ(i, z * (0.78 + taper * 0.24));
    }
    geo.computeVertexNormals();
    const mat = trackM(new THREE.MeshPhysicalMaterial({
      color: 0xe86d42,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
      emissive: 0x3b1206,
      emissiveIntensity: 0.2
    }));
    const fillet = new THREE.Mesh(geo, mat);
    fillet.castShadow = true;
    fillet.receiveShadow = true;
    // Seared top crust stripes
    const stripeMat = trackM(new THREE.MeshStandardMaterial({ color: 0x8f3a18, roughness: 0.62 }));
    for (let s = -1; s <= 1; s++) {
      const st = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.05, 0.03, 0.32)), stripeMat);
      st.position.set(s * 0.16, 0.105, 0);
      st.rotation.y = 0.25;
      group.add(st);
    }
    group.add(fillet);
  } else if (type === "shrimp") {
    const geo = trackG(new THREE.TorusGeometry(0.18, 0.075, 10, 18, Math.PI * 1.45));
    const mat = trackM(new THREE.MeshPhysicalMaterial({
      color: 0xf48466,
      roughness: 0.32,
      clearcoat: 0.55,
      clearcoatRoughness: 0.25
    }));
    const body = new THREE.Mesh(geo, mat);
    body.rotation.x = Math.PI * 0.42;
    body.castShadow = true;
    group.add(body);
  } else if (type === "tomato") {
    const geo = trackG(new THREE.SphereGeometry(0.165, 16, 12));
    geo.scale(1.06, 0.88, 1.0);
    const mat = trackM(new THREE.MeshPhysicalMaterial({
      color: 0xcf291d,
      roughness: 0.18,
      clearcoat: 0.82,
      clearcoatRoughness: 0.14
    }));
    const t = new THREE.Mesh(geo, mat);
    t.castShadow = true;
    const stem = new THREE.Mesh(
      trackG(new THREE.ConeGeometry(0.055, 0.06, 5)),
      trackM(new THREE.MeshStandardMaterial({ color: 0x3b6e28, roughness: 0.7 }))
    );
    stem.position.y = 0.145;
    group.add(t, stem);
  } else if (type === "butter") {
    const geo = trackG(new THREE.BoxGeometry(0.28, 0.17, 0.24));
    const mat = trackM(new THREE.MeshPhysicalMaterial({
      color: 0xf6d877,
      roughness: 0.24,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
      emissive: 0x423004,
      emissiveIntensity: 0.12
    }));
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    group.add(m);
  } else if (type === "garlic") {
    const geo = trackG(new THREE.SphereGeometry(0.115, 12, 10));
    geo.scale(0.85, 1.15, 0.9);
    const mat = trackM(new THREE.MeshStandardMaterial({ color: 0xefe1c4, roughness: 0.52 }));
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    group.add(m);
  } else if (type === "mushroom") {
    const capGeo = trackG(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56));
    const capMat = trackM(new THREE.MeshStandardMaterial({ color: 0x8b674b, roughness: 0.72 }));
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.04;
    cap.castShadow = true;
    const stem = new THREE.Mesh(
      trackG(new THREE.CylinderGeometry(0.06, 0.075, 0.15, 10)),
      trackM(new THREE.MeshStandardMaterial({ color: 0xdccbb2, roughness: 0.78 }))
    );
    stem.position.y = -0.02;
    group.add(cap, stem);
  } else if (type === "pepper") {
    const geo = trackG(new THREE.TorusGeometry(0.15, 0.045, 8, 16));
    const mat = trackM(new THREE.MeshPhysicalMaterial({
      color: 0xe3b127,
      roughness: 0.25,
      clearcoat: 0.6
    }));
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    group.add(ring);
  } else if (type === "basil") {
    const geo = trackG(new THREE.PlaneGeometry(0.28, 0.18, 4, 2));
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, -Math.pow(x * 2.2, 2) * 0.04 + Math.abs(y) * 0.14);
      pos.setY(i, y * (1 - Math.abs(x) * 2.1));
    }
    geo.computeVertexNormals();
    const mat = trackM(new THREE.MeshStandardMaterial({
      color: 0x3b8a36,
      roughness: 0.45,
      side: THREE.DoubleSide
    }));
    const leaf = new THREE.Mesh(geo, mat);
    leaf.rotation.x = -Math.PI * 0.32;
    leaf.castShadow = true;
    group.add(leaf);
  } else {
    // Scallion ring
    const geo = trackG(new THREE.TorusGeometry(0.085, 0.032, 8, 12));
    const mat = trackM(new THREE.MeshStandardMaterial({ color: 0x5fb848, roughness: 0.48 }));
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    group.add(ring);
  }
  return group;
}

window.FireRecipeIntro3D = {
  /**
   * Plays the real WebGL PBR skillet intro on the given <canvas>.
   * Resolves true if WebGL played cleanly, false if fallback is needed.
   */
  async play({ canvas, logoHud, reducedMotion = false, isCancelled = () => false, onReveal = () => {}, onComplete = () => {} }) {
    let THREE;
    try {
      THREE = await loadThree();
    } catch (_) {
      return false;
    }
    if (isCancelled()) return true;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power"
      });
    } catch (_) {
      return false;
    }

    const disposables = { geos: [], mats: [], texs: [] };
    const trackG = (g) => { disposables.geos.push(g); return g; };
    const trackM = (m) => { disposables.mats.push(m); return m; };
    const trackT = (t) => { disposables.texs.push(t); return t; };

    let rafId = 0;
    let disposed = false;

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      disposables.geos.forEach((g) => g.dispose?.());
      disposables.mats.forEach((m) => m.dispose?.());
      disposables.texs.forEach((t) => t.dispose?.());
      try {
        renderer.dispose();
        renderer.forceContextLoss?.();
      } catch (_) {}
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x130906);
    scene.fog = new THREE.FogExp2(0x180b07, 0.068);

    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 40);
    camera.position.set(0, 1.9, 7.6);

    const setSize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(w, h, false);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const onResize = () => setSize();
    const onVis = () => {
      if (document.hidden && !disposed) {
        cleanup();
        onComplete();
      }
    };
    setSize();
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);

    // --- 3-Point + Burner Fire Lighting Rig ---
    const hemi = new THREE.HemisphereLight(0xffe1c2, 0x26120b, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffdcb3, 2.35);
    keyLight.position.set(3.8, 6.2, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const dCam = 3.6;
    keyLight.shadow.camera.left = -dCam;
    keyLight.shadow.camera.right = dCam;
    keyLight.shadow.camera.top = dCam;
    keyLight.shadow.camera.bottom = -dCam;
    keyLight.shadow.bias = -0.0015;
    scene.add(keyLight);

    const warmRim = new THREE.DirectionalLight(0xff8032, 2.1);
    warmRim.position.set(-4.2, 2.8, -3.5);
    scene.add(warmRim);

    const coolRim = new THREE.DirectionalLight(0x7caad8, 0.72);
    coolRim.position.set(2.5, 3.0, -5.0);
    scene.add(coolRim);

    const burnerLight = new THREE.PointLight(0xff6b1f, 0, 7.5, 1.6);
    burnerLight.position.set(0, -0.15, 0.35);
    scene.add(burnerLight);

    // --- Honed Slate Countertop (matte PBR grounded plane) ---
    const slateBump = trackT(makeNoiseBumpTexture(THREE, 128, 36, 40));
    const floorMat = trackM(new THREE.MeshStandardMaterial({
      color: 0x1d1411,
      roughness: 0.92,
      metalness: 0.08,
      bumpMap: slateBump,
      bumpScale: 0.025
    }));
    const floor = new THREE.Mesh(trackG(new THREE.CircleGeometry(14, 36)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.58;
    floor.receiveShadow = true;
    scene.add(floor);

    // --- Cast-Iron Gas Burner Grate ---
    const grateMat = trackM(new THREE.MeshStandardMaterial({
      color: 0x161211,
      roughness: 0.78,
      metalness: 0.65
    }));
    const burnerRing = new THREE.Mesh(trackG(new THREE.TorusGeometry(1.18, 0.055, 8, 32)), grateMat);
    burnerRing.rotation.x = Math.PI / 2;
    burnerRing.position.y = -0.32;
    burnerRing.receiveShadow = true;
    scene.add(burnerRing);

    const blueFlameRingMat = trackM(new THREE.MeshBasicMaterial({
      color: 0x3ea8ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const blueFlameRing = new THREE.Mesh(trackG(new THREE.TorusGeometry(1.06, 0.065, 8, 32)), blueFlameRingMat);
    blueFlameRing.rotation.x = Math.PI / 2;
    blueFlameRing.position.y = -0.26;
    scene.add(blueFlameRing);

    // --- PBR Cast-Iron Skillet Assembly (grounded firmly on grate) ---
    const skilletGroup = new THREE.Group();
    skilletGroup.position.y = 0.0;
    scene.add(skilletGroup);

    const ironBump = trackT(makeNoiseBumpTexture(THREE, 128, 52, 160));
    const ironMat = trackM(new THREE.MeshStandardMaterial({
      color: 0x221d1c,
      metalness: 0.74,
      roughness: 0.44,
      bumpMap: ironBump,
      bumpScale: 0.018
    }));
    const oilSheenMat = trackM(new THREE.MeshPhysicalMaterial({
      color: 0x2b1f18,
      metalness: 0.35,
      roughness: 0.2,
      clearcoat: 0.7,
      clearcoatRoughness: 0.22
    }));

    // Lathe profile for authentic flared cast-iron skillet
    const pts = [
      new THREE.Vector2(0, -0.22),
      new THREE.Vector2(1.24, -0.22),
      new THREE.Vector2(1.48, -0.02),
      new THREE.Vector2(1.56, 0.28),
      new THREE.Vector2(1.46, 0.30),
      new THREE.Vector2(1.36, 0.02),
      new THREE.Vector2(1.18, -0.14),
      new THREE.Vector2(0, -0.14)
    ];
    const panMesh = new THREE.Mesh(trackG(new THREE.LatheGeometry(pts, 36)), ironMat);
    panMesh.castShadow = true;
    panMesh.receiveShadow = true;
    skilletGroup.add(panMesh);

    // Oiled inner sear disc
    const oilDisc = new THREE.Mesh(trackG(new THREE.CircleGeometry(1.17, 32)), oilSheenMat);
    oilDisc.rotation.x = -Math.PI / 2;
    oilDisc.position.y = -0.132;
    oilDisc.receiveShadow = true;
    skilletGroup.add(oilDisc);

    // Riveted ergonomic handle extending left
    const handleGroup = new THREE.Group();
    const handleMesh = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.65, 0.09, 0.24)), ironMat);
    handleMesh.position.set(-2.22, 0.21, 0);
    handleMesh.rotation.z = -0.16;
    handleMesh.castShadow = true;
    handleGroup.add(handleMesh);

    const brassMat = trackM(new THREE.MeshStandardMaterial({ color: 0xd4a45c, metalness: 0.92, roughness: 0.28 }));
    for (let r = -1; r <= 1; r += 2) {
      const rivet = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10)), brassMat);
      rivet.position.set(-1.53, 0.16, r * 0.065);
      rivet.rotation.z = -0.16;
      handleGroup.add(rivet);
    }
    skilletGroup.add(handleGroup);

    // --- Soft Flame Tongues (Additive billboard planes licking skillet sides) ---
    const flameTex = trackT(makeSoftGlowTexture(THREE, "rgba(255,232,148,0.92)", "rgba(255,108,24,0.68)", "rgba(180,32,8,0)"));
    const flames = [];
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rad = 1.05 + (i % 2) * 0.22;
      const mat = trackM(new THREE.SpriteMaterial({
        map: flameTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      const sp = new THREE.Sprite(mat);
      const baseH = 0.85 + Math.random() * 0.55;
      sp.position.set(Math.cos(ang) * rad, -0.05 + baseH * 0.34, Math.sin(ang) * rad);
      sp.scale.set(0.62, baseH, 1);
      scene.add(sp);
      flames.push({ sp, mat, ang, rad, baseH, phase: Math.random() * Math.PI * 2, speed: 3.8 + Math.random() * 2.2 });
    }

    // --- Rising Steam Plumes & Warm Embers ---
    const steamTex = trackT(makeSoftGlowTexture(THREE, "rgba(255,244,232,0.22)", "rgba(255,236,216,0.09)", "rgba(255,236,216,0)"));
    const steams = [];
    for (let i = 0; i < 10; i++) {
      const mat = trackM(new THREE.SpriteMaterial({
        map: steamTex,
        transparent: true,
        opacity: 0,
        depthWrite: false
      }));
      const sp = new THREE.Sprite(mat);
      const r0 = 0.9 + Math.random() * 0.6;
      sp.scale.set(r0, r0, 1);
      sp.position.set((Math.random() - 0.5) * 1.4, 0.1 + Math.random() * 1.8, (Math.random() - 0.5) * 0.9);
      scene.add(sp);
      steams.push({ sp, mat, y: sp.position.y, x0: sp.position.x, z0: sp.position.z, speed: 0.55 + Math.random() * 0.45, phase: Math.random() * Math.PI * 2 });
    }

    const emberCount = 42;
    const emberGeo = trackG(new THREE.BufferGeometry());
    const emberPos = new Float32Array(emberCount * 3);
    const emberVel = [];
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 3.4;
      emberPos[i * 3 + 1] = -0.3 + Math.random() * 3.2;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
      emberVel.push(0.7 + Math.random() * 1.2);
    }
    emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
    const emberTex = trackT(makeSoftGlowTexture(THREE, "rgba(255,236,160,1)", "rgba(255,130,36,0.75)", "rgba(255,80,10,0)"));
    const emberMat = trackM(new THREE.PointsMaterial({
      size: 0.11,
      map: emberTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    const embers = new THREE.Points(emberGeo, emberMat);
    scene.add(embers);

    // --- 9 Staggered 3D Ingredients (strictly clamped inside pan radius <= 0.92!) ---
    const foodSpecs = [
      { type: "salmon", launch: 0.30, dur: 0.56, sx: -2.4, sy: 2.9, sz: 0.8, tx: -0.26, ty: -0.02, tz: 0.08, rx: 0.12, ry: 0.24, rz: 0.06 },
      { type: "shrimp", launch: 0.42, dur: 0.54, sx: 2.3, sy: 2.6, sz: -0.5, tx: 0.52, ty: -0.05, tz: 0.22, rx: 0.0, ry: -0.8, rz: 0.0 },
      { type: "tomato", launch: 0.52, dur: 0.52, sx: -1.6, sy: 3.1, sz: -1.1, tx: -0.68, ty: 0.0, tz: -0.35, rx: 0.1, ry: 0.3, rz: 0.0 },
      { type: "butter", launch: 0.62, dur: 0.50, sx: 0.2, sy: 3.3, sz: 0.6, tx: 0.18, ty: -0.05, tz: -0.32, rx: 0.0, ry: 0.4, rz: 0.0 },
      { type: "garlic", launch: 0.72, dur: 0.50, sx: 1.9, sy: 2.7, sz: 1.0, tx: 0.04, ty: -0.04, tz: 0.54, rx: 0.1, ry: 1.2, rz: 0.0 },
      { type: "mushroom", launch: 0.84, dur: 0.52, sx: -2.5, sy: 2.4, sz: 0.9, tx: 0.62, ty: -0.04, tz: -0.36, rx: 0.2, ry: -0.5, rz: 0.1 },
      { type: "pepper", launch: 0.96, dur: 0.50, sx: 2.2, sy: 2.8, sz: -0.8, tx: -0.44, ty: -0.06, tz: 0.52, rx: 0.0, ry: 0.6, rz: 0.0 },
      { type: "basil", launch: 1.08, dur: 0.54, sx: -0.8, sy: 3.0, sz: 1.1, tx: -0.14, ty: 0.11, tz: 0.06, rx: 0.08, ry: -0.3, rz: -0.1 },
      { type: "scallion", launch: 1.18, dur: 0.48, sx: 1.1, sy: 3.0, sz: 0.3, tx: 0.28, ty: 0.02, tz: 0.36, rx: 0.0, ry: 0.2, rz: 0.0 }
    ];

    const foods = foodSpecs.map((spec) => {
      const mesh = buildIngredientMesh(THREE, spec.type, disposables);
      mesh.visible = false;
      skilletGroup.add(mesh);
      return { ...spec, mesh };
    });

    const startTime = performance.now();
    let logoRevealed = false;
    const totalDur = reducedMotion ? 1.1 : 2.85;

    const tick = (now) => {
      if (disposed || isCancelled()) {
        cleanup();
        return;
      }
      const elapsed = reducedMotion ? 2.1 : (now - startTime) / 1000;

      // 1. Eased Camera Arc (low ignition -> subtle orbit -> hero reveal)
      const tIgnite = easeOutCubic(clamp01(elapsed / 0.55));
      const tOrbit = easeInOutCubic(clamp01((elapsed - 0.35) / 1.35));
      const tPull = easeInOutCubic(clamp01((elapsed - 1.55) / 0.85));
      const camX = tIgnite * 0.38 - tOrbit * 0.64 + tPull * 0.26;
      const camY = 1.9 + tIgnite * 0.68 + tOrbit * 0.28 + tPull * 0.18;
      const camZ = 7.6 - tIgnite * 1.35 - tOrbit * 0.52 + tPull * 0.85;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, -0.32 + tPull * 0.04, 0);

      // 2. Gas burner ignition + realistic flicker
      const ign = easeOutCubic(clamp01(elapsed / 0.42));
      const flicker = 0.88 + Math.sin(elapsed * 19.3) * 0.07 + Math.sin(elapsed * 31.7) * 0.05;
      burnerLight.intensity = ign * 5.8 * flicker;
      blueFlameRingMat.opacity = ign * 0.62 * flicker;

      // 3. Skillet anticipation dip -> toss tilt -> gentle settle
      const dip = elapsed >= 0.28 && elapsed < 0.65 ? Math.sin(clamp01((elapsed - 0.28) / 0.37) * Math.PI) * -0.10 : 0;
      const toss = elapsed >= 1.25 && elapsed < 1.72 ? Math.sin(clamp01((elapsed - 1.25) / 0.47) * Math.PI) * 0.12 : 0;
      const sizzleY = elapsed > 1.55 ? Math.sin(elapsed * 22) * 0.004 : 0;
      skilletGroup.position.y = dip + toss * 0.65 + sizzleY;
      skilletGroup.rotation.z = toss * 0.055;
      skilletGroup.rotation.x = Math.sin(elapsed * 0.9) * 0.015;

      // 4. Staggered parabolic 3D ingredients with soft bounce & butter melt
      foods.forEach((f, idx) => {
        const lt = (elapsed - f.launch) / f.dur;
        if (lt <= 0) {
          f.mesh.visible = false;
          return;
        }
        f.mesh.visible = true;
        if (lt < 1) {
          const p = easeOutCubic(lt);
          const arc = Math.sin(lt * Math.PI) * 1.45;
          const x = f.sx + (f.tx - f.sx) * p;
          const z = f.sz + (f.tz - f.sz) * p;
          const y = f.sy * (1 - p) + f.ty * p + arc;
          f.mesh.position.set(x, y, z);
          const spin = 1 - p;
          f.mesh.rotation.set(f.rx + spin * 2.4, f.ry + spin * 3.1, f.rz + spin * 1.6);
          f.mesh.scale.setScalar(1);
        } else {
          // Soft settle bounce + squash-and-stretch
          const after = elapsed - (f.launch + f.dur);
          const bounce = Math.exp(-after * 6.5) * Math.abs(Math.sin(after * 16)) * 0.14;
          const jitter = Math.sin(elapsed * 18 + idx * 1.7) * 0.006;
          f.mesh.position.set(f.tx, f.ty + bounce + jitter, f.tz);
          f.mesh.rotation.set(f.rx, f.ry, f.rz + jitter * 2);
          if (f.type === "butter") {
            const melt = clamp01(after / 1.1);
            f.mesh.scale.set(1 + melt * 0.34, Math.max(0.32, 1 - melt * 0.56), 1 + melt * 0.34);
          } else {
            const sq = Math.exp(-after * 8) * Math.sin(after * 18) * 0.1;
            f.mesh.scale.set(1 + sq, Math.max(0.82, 1 - sq), 1 + sq);
          }
        }
      });

      // 5. Layered soft flame tongues
      flames.forEach((fl) => {
        const pulse = 0.85 + Math.sin(elapsed * fl.speed + fl.phase) * 0.18;
        const h = fl.baseH * ign * pulse;
        fl.sp.scale.set(0.62 + ign * 0.16, Math.max(0.05, h), 1);
        fl.sp.position.y = -0.14 + h * 0.38;
        fl.mat.opacity = ign * (0.48 + 0.22 * pulse);
      });

      // 6. Rising aromatic steam
      const steamAlpha = clamp01((elapsed - 0.55) / 0.75);
      steams.forEach((st) => {
        if (!reducedMotion) st.y += st.speed * 0.016;
        if (st.y > 2.4) st.y = 0.12;
        st.sp.position.set(
          st.x0 + Math.sin(elapsed * 1.4 + st.phase) * 0.24,
          st.y,
          st.z0 + Math.cos(elapsed * 1.1 + st.phase) * 0.16
        );
        const fade = Math.sin(clamp01(st.y / 2.4) * Math.PI);
        st.mat.opacity = steamAlpha * fade * 0.42;
      });

      // 7. Rising warm embers
      const ePos = emberGeo.attributes.position;
      for (let i = 0; i < emberCount; i++) {
        let ey = ePos.getY(i);
        if (!reducedMotion) ey += emberVel[i] * 0.018;
        if (ey > 3.2) ey = -0.25;
        const ex = ePos.getX(i) + Math.sin(elapsed * 2.2 + i) * 0.004;
        ePos.setXY(i, ex, ey);
      }
      ePos.needsUpdate = true;

      renderer.render(scene, camera);

      if (!logoRevealed && elapsed >= 1.9) {
        logoRevealed = true;
        logoHud?.classList.add("visible");
        onReveal();
      }

      if (elapsed >= totalDur) {
        cleanup();
        onComplete();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return true;
  }
};
