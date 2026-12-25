// Hybrid Diorama Engine:
//  - Three.js 3D WebGL (ONE shared renderer):
//      • space_dome: Spread 6 HK Space Museum frosted-glass snowglobe
//      • lv_tree:    Spread 8 K11 MUSEA dazzling golden spiral LV tree + 4 orbiting 3D train cars
//  - Flat Folded-Paper Storybook 2D Canvas (beloved matte picture-book look!):
//      • central_22m_tree: Spread 4 stacked folded-paper emerald cone tree
//      • taikwun_prism:    Spread 5 faceted stained-glass kaleidoscope origami tree
//      • lv_tree:          Spread 8 flat folded-paper pine & matte gold ribbon LV tree + tiny paper train
//      • dome_snow:        Spread 4 live falling micro-snow inside real reindeer snowglobe

(() => {
  const hasThree = Boolean(window.THREE);
  const THREE = window.THREE;
  const _qs3 = new URLSearchParams(window.location.search);
  const _forceHQ3 = _qs3.get("introPortrait") === "1" || _qs3.get("introAudit") === "1";
  const isMobile3D = !_forceHQ3 && Boolean(
    window.__HK_MOBILE_LITE ||
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
    Math.min(window.innerWidth || 1280, window.innerHeight || 720) < 620
  );
  let renderer = null;
  function ensureRenderer() {
    // Zero WebGL contexts on mobile lite mode -> prevents pinch-zoom/Jetsam crashes completely!
    if (isMobile3D || renderer || !hasThree) return renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "default" });
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping; // keep warm pastel storybook colors faithful!
    } catch (_) {
      renderer = null;
    }
    return renderer;
  }

  // ---- Shared Handmade Storybook Toon & Ink-Outline Helpers ----
  const INK_HEX = 0x453f39;
  const INK_MAT = hasThree ? new THREE.MeshBasicMaterial({ color: INK_HEX, side: THREE.BackSide }) : null;
  let toonRamp = null;
  function getToonRamp() {
    if (toonRamp) return toonRamp;
    // Soft 3-band pastel picture-book ramp (no harsh black shadows!)
    const data = new Uint8Array([
      192, 182, 174, 255,
      228, 222, 212, 255,
      255, 252, 244, 255,
    ]);
    toonRamp = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    toonRamp.minFilter = THREE.NearestFilter;
    toonRamp.magFilter = THREE.NearestFilter;
    toonRamp.needsUpdate = true;
    return toonRamp;
  }
  function toonMat(color, opts = {}) {
    return new THREE.MeshToonMaterial({
      color,
      gradientMap: getToonRamp(),
      ...opts,
    });
  }
  function addInkHull(mesh, scale = 1.055) {
    const hull = new THREE.Mesh(mesh.geometry, INK_MAT);
    hull.scale.setScalar(scale);
    mesh.add(hull);
    return mesh;
  }
  function makeSparkleTex() {
    const c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,252,232,1)");
    g.addColorStop(0.35, "rgba(255,226,142,0.88)");
    g.addColorStop(1, "rgba(255,226,142,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    // Crisp 4-point hand-drawn sparkle star center
    ctx.fillStyle = "#fffaf0";
    ctx.beginPath();
    ctx.moveTo(32, 4); ctx.lineTo(36, 28); ctx.lineTo(60, 32); ctx.lineTo(36, 36);
    ctx.lineTo(32, 60); ctx.lineTo(28, 36); ctx.lineTo(4, 32); ctx.lineTo(28, 28);
    ctx.closePath();
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function makeSnowDotTex() {
    const c = document.createElement("canvas");
    c.width = 32; c.height = 32;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "rgba(255, 252, 245, 0.96)";
    ctx.beginPath(); ctx.arc(16, 16, 11, 0, Math.PI * 2); ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function makeStitchedBandTex(bg = "#517087", dash = "#f9f1df") {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 32;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 256, 32);
    ctx.strokeStyle = dash; ctx.lineWidth = 2.4; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(256, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(256, 26); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(2, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  let pointerX = 0;
  window.addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
  }, { passive: true });

  function makeBaseLighting(scene) {
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3b4d68, 1.35));
    const key = new THREE.DirectionalLight(0xffe9c2, 1.85);
    key.position.set(4.5, 6.5, 5.5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xa4d0d8, 0.85);
    rim.position.set(-5, 3.5, -3);
    scene.add(rim);
    const fill = new THREE.PointLight(0xffd28a, 1.2, 12);
    fill.position.set(0, 1.2, 3.2);
    scene.add(fill);
  }

  function makeStarMesh(radius = 0.28, color = 0xfce08b, emissive = 0xe8b548) {
    const shape = new THREE.Shape();
    const pts = 5;
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.44;
      const a = (i * Math.PI) / pts + Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2 });
    geo.center();
    const mat = toonMat(color, { emissive, emissiveIntensity: 0.45 });
    return addInkHull(new THREE.Mesh(geo, mat), 1.07);
  }

  // ---- MODEL 1: Space Museum Handmade Clay/Paper Snowglobe (Spread 6) ----
  function buildSpaceDome() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 300 / 260, 0.1, 40);
    camera.position.set(0, 1.75, 5.45);
    camera.lookAt(0, 0.52, 0);
    makeBaseLighting(scene);

    const root = new THREE.Group();
    scene.add(root);

    // Matte stitched storybook slate-blue pedestal base with cream rim & wooden ink contour!
    const baseMat = toonMat(0xffffff, { map: makeStitchedBandTex("#547288", "#fbf2df") });
    const trimMat = toonMat(0xefe4ce);
    const plinth = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.56, 0.34, 40), baseMat), 1.03);
    plinth.position.y = -0.14;
    root.add(plinth);
    const rimBot = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.055, 10, 40), trimMat), 1.035);
    rimBot.rotation.x = Math.PI / 2;
    rimBot.position.y = -0.3;
    root.add(rimBot);
    const rimTop = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.06, 12, 40), trimMat), 1.035);
    rimTop.rotation.x = Math.PI / 2;
    rimTop.position.y = 0.03;
    root.add(rimTop);

    // Matte cream painted wooden beads around base
    const goldBeadMat = toonMat(0xe8c474);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const bead = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), i % 2 === 0 ? trimMat : goldBeadMat), 1.12);
      bead.position.set(Math.cos(a) * 1.49, -0.14, Math.sin(a) * 1.49);
      root.add(bead);
    }

    // Soft matte cotton-snow floor inside dome
    const snowMat = toonMat(0xfbf6ea);
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.37, 1.37, 0.14, 36), snowMat);
    floor.position.y = 0.07;
    root.add(floor);

    // Cozy hand-painted wooden alpine cabins with soft ink edges & glowing cream windows!
    const cabinWood = toonMat(0xb6865e);
    const cabinRoof = toonMat(0xc96959);
    const winMat = new THREE.MeshBasicMaterial({ color: 0xffebb0 });
    const cabinCoords = [[-0.66, 0.25, 0.4], [0.64, 0.18, -0.35], [-0.42, -0.46, 0.8], [0.46, -0.48, -0.7]];
    cabinCoords.forEach(([x, z, ry]) => {
      const g = new THREE.Group();
      const body = addInkHull(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.28), cabinWood), 1.07);
      body.position.y = 0.12;
      g.add(body);
      const roof = addInkHull(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.2, 4), cabinRoof), 1.08);
      roof.position.y = 0.34;
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.285, 0.085, 4), snowMat);
      snowCap.position.y = 0.4;
      snowCap.rotation.y = Math.PI / 4;
      g.add(snowCap);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.095, 0.095), winMat);
      win.position.set(0, 0.13, 0.146);
      g.add(win);
      const winFrame = new THREE.LineSegments(new THREE.EdgesGeometry(win.geometry), new THREE.LineBasicMaterial({ color: INK_HEX }));
      win.add(winFrame);
      g.position.set(x, 0.12, z);
      g.rotation.y = ry;
      root.add(g);
    });

    // Cute folded-paper sage-green pine trees behind cabins
    const pineMat = toonMat(0x638c70);
    [[-0.9, -0.25, 0.85], [0.88, -0.1, 0.78], [-0.08, -0.82, 0.96], [0.22, -0.76, 0.72], [-0.52, -0.68, 0.65]].forEach(([x, z, sc]) => {
      const tree = new THREE.Group();
      for (let t = 0; t < 3; t++) {
        const cone = addInkHull(new THREE.Mesh(new THREE.ConeGeometry(0.21 - t * 0.045, 0.26, 8), pineMat), 1.07);
        cone.position.y = 0.22 + t * 0.16;
        tree.add(cone);
      }
      tree.scale.setScalar(sc);
      tree.position.set(x, 0.06, z);
      root.add(tree);
    });

    // Adorable matte-clay storybook snowman with warm ink outline!
    const sm = new THREE.Group();
    const b1 = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 18), snowMat), 1.055);
    b1.position.y = 0.36;
    sm.add(b1);
    const b2 = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 18), snowMat), 1.06);
    b2.position.y = 0.78;
    sm.add(b2);
    // Warm blush cheeks!
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xe8a496 });
    [-0.105, 0.105].forEach((cx) => {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), cheekMat);
      ch.scale.set(1.1, 0.75, 0.5);
      ch.position.set(cx, 0.76, 0.195);
      sm.add(ch);
    });
    // Carrot nose
    const nose = addInkHull(new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.18, 10), toonMat(0xdf824e)), 1.09);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.79, 0.26);
    sm.add(nose);
    // Charcoal-ink bead eyes
    const coal = new THREE.MeshBasicMaterial({ color: INK_HEX });
    [-0.072, 0.072].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), coal);
      eye.position.set(ex, 0.85, 0.19);
      sm.add(eye);
    });
    // Felt tilted top hat with crimson ribbon band
    const hatMat = toonMat(0x4c627a);
    const hatGroup = new THREE.Group();
    hatGroup.add(addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.038, 18), hatMat), 1.06));
    const hatTop = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.22, 18), hatMat), 1.07);
    hatTop.position.y = 0.12;
    hatGroup.add(hatTop);
    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.144, 0.144, 0.048, 18), toonMat(0xc95e50));
    hatBand.position.y = 0.05;
    hatGroup.add(hatBand);
    hatGroup.position.set(0.04, 0.96, 0);
    hatGroup.rotation.z = -0.22;
    sm.add(hatGroup);
    root.add(sm);

    // Iconic red-and-cream hand-knitted candy scarf wrapping around lower belly/back (leaves snowman face fully clear!)
    const scarfPts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const a = Math.PI * 0.65 + u * Math.PI * 1.7;
      const r = 0.56 - Math.sin(u * Math.PI) * 0.14;
      const y = 0.24 + u * 0.32;
      scarfPts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const scarfCurve = new THREE.CatmullRomCurve3(scarfPts);
    const scarfGeo = new THREE.TubeGeometry(scarfCurve, 52, 0.062, 10, false);
    const scarfCanvas = document.createElement("canvas");
    scarfCanvas.width = 64; scarfCanvas.height = 16;
    const sctx = scarfCanvas.getContext("2d");
    for (let x = 0; x < 64; x += 8) {
      sctx.fillStyle = (x / 8) % 2 === 0 ? "#c85b4c" : "#fcf4e4";
      sctx.fillRect(x, 0, 8, 16);
    }
    const scarfTex = new THREE.CanvasTexture(scarfCanvas);
    scarfTex.wrapS = THREE.RepeatWrapping; scarfTex.repeat.set(7, 1);
    scarfTex.colorSpace = THREE.SRGBColorSpace;
    const scarf = new THREE.Mesh(scarfGeo, toonMat(0xffffff, { map: scarfTex }));
    root.add(scarf);
    // Concentric BackSide ink outline along tube normals (zero shifted silhouette bug!)
    root.add(new THREE.Mesh(new THREE.TubeGeometry(scarfCurve, 52, 0.074, 10, false), INK_MAT));

    // Soft round paper-snow dots swirling inside dome (no harsh square pixels!)
    const snowCount = 72;
    const pos = new Float32Array(snowCount * 3);
    const speeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      const rr = Math.cbrt(Math.random()) * 1.15;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI * 0.48;
      pos[i * 3] = rr * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = 0.16 + rr * Math.cos(ph);
      pos[i * 3 + 2] = rr * Math.sin(ph) * Math.sin(th);
      speeds[i] = 0.15 + Math.random() * 0.22;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({
      map: makeSnowDotTex(), size: 0.1, transparent: true, opacity: 0.92, depthWrite: false,
    }));
    root.add(snowPts);

    // Frosted cream-aqua bell-jar glass dome with hand-drawn storybook arch contour!
    const domeGeo = new THREE.SphereGeometry(1.4, 40, 26, 0, Math.PI * 2, 0, Math.PI * 0.515);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0xe6f4f7, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 0.04;
    root.add(dome);

    const glowRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.4, 0.028, 8, 64, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xfbf2de, transparent: true, opacity: 0.85 })
    );
    glowRim.position.y = 0.05;
    root.add(glowRim);
    // Tiny cute curved white paper-shine highlight on left shoulder of bell jar
    const shine = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.032, 6, 20, 0.55),
      new THREE.MeshBasicMaterial({ color: 0xfffaf0, transparent: true, opacity: 0.65 })
    );
    shine.position.set(0, 0.2, 0.58);
    shine.rotation.z = 2.05;
    root.add(shine);

    let last = performance.now();
    return {
      scene, camera,
      update(t) {
        const dt = Math.min((performance.now() - last) / 1000, 0.05);
        last = performance.now();
        root.rotation.y = Math.sin(t * 0.42) * 0.42 + pointerX * 0.35;
        const p = snowGeo.attributes.position;
        for (let i = 0; i < snowCount; i++) {
          let y = p.getY(i) - speeds[i] * dt;
          let x = p.getX(i) + Math.sin(t * 1.4 + i) * 0.0025;
          if (y < 0.14) y = 1.25;
          p.setXY(i, x, y);
        }
        p.needsUpdate = true;
      },
    };
  }

  // ---- MODEL 2: Central 22m Lush Sculpted Pine Tree (Spread 4) ----
  function buildCentralTree() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 180 / 260, 0.1, 40);
    camera.position.set(0, 1.55, 5.25);
    camera.lookAt(0, 1.28, 0);
    makeBaseLighting(scene);

    const root = new THREE.Group();
    scene.add(root);

    // Cream stone + brass plinth
    const stone = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.22, 32), new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.85 }));
    stone.position.y = 0.11;
    root.add(stone);
    const goldBand = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.032, 10, 32), new THREE.MeshStandardMaterial({ color: 0xdcb45c, metalness: 0.8, roughness: 0.3 }));
    goldBand.rotation.x = Math.PI / 2; goldBand.position.y = 0.21;
    root.add(goldBand);

    // 9 organic ruffled/scalloped emerald-to-sage pine branch tiers!
    const pineColors = [0x234733, 0x2c563f, 0x35644a, 0x274e38];
    const tiers = 9;
    for (let k = 0; k < tiers; k++) {
      const f = k / tiers;
      const r = 0.94 * (1 - f * 0.78);
      const th = 0.56 - f * 0.22;
      const geo = new THREE.ConeGeometry(r, th, 16, 1);
      // Gently ruffle bottom vertices like real pine boughs!
      const pos = geo.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const y = pos.getY(v);
        if (y < -th * 0.4) {
          const ang = Math.atan2(pos.getZ(v), pos.getX(v));
          const wave = 1.0 + 0.14 * Math.sin(ang * 8);
          pos.setX(v, pos.getX(v) * wave);
          pos.setZ(v, pos.getZ(v) * wave);
          pos.setY(v, y - 0.04 * Math.cos(ang * 8));
        }
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: pineColors[k % pineColors.length], roughness: 0.82, flatShading: false });
      const cone = new THREE.Mesh(geo, mat);
      cone.position.y = 0.48 + f * 2.02;
      cone.rotation.y = k * 0.38;
      root.add(cone);
    }

    // Spiraling warm golden fairy-light garland
    const gPts = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const a = u * Math.PI * 2 * 4.5;
      const r = 0.92 * (1 - u * 0.82) + 0.05;
      gPts.push(new THREE.Vector3(Math.cos(a) * r, 0.35 + u * 2.24, Math.sin(a) * r));
    }
    const garland = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gPts), 140, 0.018, 6, false),
      new THREE.MeshStandardMaterial({ color: 0xf7da8a, emissive: 0xe6b54f, emissiveIntensity: 0.9, roughness: 0.3 })
    );
    root.add(garland);

    // Matte baubles (brick red, champagne gold, pearl cream)
    const bMats = [
      new THREE.MeshStandardMaterial({ color: 0xc24c40, roughness: 0.32, metalness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0xe8c46c, roughness: 0.28, metalness: 0.72 }),
      new THREE.MeshStandardMaterial({ color: 0xfbf4e4, roughness: 0.35, metalness: 0.2 }),
    ];
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfff0be, emissive: 0xffd066, emissiveIntensity: 1.9 });
    for (let i = 0; i < 42; i++) {
      const u = (i + 0.5) / 42;
      const a = i * 2.39996;
      const r = 0.92 * (1 - u * 0.82) + 0.06;
      const isBulb = i % 3 === 0;
      const s = new THREE.Mesh(new THREE.SphereGeometry(isBulb ? 0.036 : 0.056, 10, 10), isBulb ? bulbMat : bMats[i % bMats.length]);
      s.position.set(Math.cos(a) * r, 0.36 + u * 2.2, Math.sin(a) * r);
      root.add(s);
    }

    const star = makeStarMesh(0.24);
    star.position.y = 2.86;
    root.add(star);

    return {
      scene, camera,
      update(t) {
        root.rotation.y = t * 0.38 + pointerX * 0.3;
        star.rotation.y = -t * 0.6;
        bulbMat.emissiveIntensity = 1.45 + 0.6 * Math.sin(t * 3.0);
      },
    };
  }

  // ---- MODEL 3: Tai Kwun 2026 Stained-Glass Kaleidoscope Tree (Spread 5) ----
  function buildPrismTree() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 240 / 300, 0.1, 40);
    camera.position.set(0, 1.55, 5.2);
    camera.lookAt(0, 1.28, 0);
    makeBaseLighting(scene);

    const root = new THREE.Group();
    scene.add(root);

    // Dark walnut circular plinth + brass trim
    const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.24, 32), new THREE.MeshStandardMaterial({ color: 0x5c3e2e, roughness: 0.72 }));
    wood.position.y = 0.12;
    root.add(wood);
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6bf6c, metalness: 0.85, roughness: 0.25 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.032, 10, 32), brassMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.24;
    root.add(ring);

    // Warm inner candle core shining through translucent glass panes!
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0, transparent: true, opacity: 0.42 });
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.2, 12), coreMat);
    core.position.y = 1.38;
    root.add(core);

    const glassPalette = [0xcc6556, 0xe8b55a, 0x5e9c83, 0x5f85ad, 0xd99a74];
    const tiers = 5;
    for (let k = 0; k < tiers; k++) {
      const f = k / tiers;
      const sides = Math.max(6, 10 - k);
      const rBot = 0.92 * (1 - f * 0.72);
      const rTop = 0.92 * (1 - (f + 0.9) / tiers * 0.76);
      const th = 0.54;
      const yMid = 0.52 + f * 1.98;
      // Individual jewel-toned faceted glass frustum with brass wireframe edges!
      const geo = new THREE.CylinderGeometry(Math.max(0.06, rTop * 0.9), rBot, th, sides, 1, false);
      const mat = new THREE.MeshPhysicalMaterial({
        color: glassPalette[k % glassPalette.length],
        emissive: glassPalette[k % glassPalette.length],
        emissiveIntensity: 0.22,
        transparent: true, opacity: 0.84, roughness: 0.14, metalness: 0.08,
        flatShading: true, side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = yMid;
      mesh.rotation.y = k * 0.35;
      root.add(mesh);

      const edges = new THREE.EdgesGeometry(geo);
      const wire = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xf7e1a2 }));
      mesh.add(wire);
    }

    const star = makeStarMesh(0.24, 0xfbe5a2, 0xe8bc54);
    star.position.y = 2.74;
    root.add(star);

    return {
      scene, camera,
      update(t) {
        root.rotation.y = t * 0.48 + pointerX * 0.35;
        coreMat.opacity = 0.36 + 0.14 * Math.sin(t * 2.4);
      },
    };
  }

  // ---- MODEL 4: K11 MUSEA LV 3D Spiral Tree — EXTRA DAZZLING & SPARKLING! (Spread 8) ----
  function buildLVTree() {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 260 / 320, 0.1, 40);
    camera.position.set(0, 1.65, 5.55);
    camera.lookAt(0, 1.32, 0);
    makeBaseLighting(scene);
    // Extra warm chandelier sparkle lights!
    const sparklePt1 = new THREE.PointLight(0xffdf82, 2.2, 10);
    sparklePt1.position.set(1.8, 2.1, 2.8);
    scene.add(sparklePt1);
    const sparklePt2 = new THREE.PointLight(0xfff4cf, 1.6, 8);
    sparklePt2.position.set(-1.6, 1.2, 2.2);
    scene.add(sparklePt2);

    const root = new THREE.Group();
    scene.add(root);

    const goldMat = toonMat(0xf4d278, { emissive: 0xd9a138, emissiveIntensity: 0.42 });
    const brightGoldMat = toonMat(0xfff0b2, { emissive: 0xf2c252, emissiveIntensity: 0.72 });
    const velvetMat = toonMat(0x2e5842);

    // Soft glowing warm ring aura under the plinth!
    const baseGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe494, transparent: true, opacity: 0.34, side: THREE.DoubleSide });
    const baseGlow = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.38, 48), baseGlowMat);
    baseGlow.rotation.x = -Math.PI / 2;
    baseGlow.position.y = 0.015;
    root.add(baseGlow);

    // 2-tier handmade gilded foil & forest-felt plinth pedestal
    const p1 = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.15, 0.2, 36), goldMat), 1.03);
    p1.position.y = 0.1;
    root.add(p1);
    const p2 = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.0, 0.12, 36), velvetMat), 1.035);
    p2.position.y = 0.26;
    root.add(p2);

    // 7 stepped emerald-felt storybook tiers + gleaming gold-foil rims + twinkling stars & LED bulbs!
    const tiers = 7;
    const ledBulbs = [];
    for (let k = 0; k < tiers; k++) {
      const f0 = k / tiers;
      const f1 = (k + 1) / tiers;
      const rBot = 0.94 * (1 - f0 * 0.78);
      const rTop = 0.94 * (1 - f1 * 0.86);
      const th = 0.34;
      const yMid = 0.45 + f0 * 2.1;
      const seg = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, th, 20), k % 2 === 0 ? velvetMat : toonMat(0x3a6a50)), 1.035);
      seg.position.y = yMid;
      root.add(seg);

      const trim = new THREE.Mesh(new THREE.TorusGeometry(rBot + 0.015, k === 1 ? 0.042 : 0.028, 10, 32), brightGoldMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = yMid - th * 0.46;
      root.add(trim);

      // Dense sparkling studs + glowing warm fairy-light bulbs!
      const cnt = Math.max(7, 16 - k * 2);
      for (let s = 0; s < cnt; s++) {
        const a = (s / cnt) * Math.PI * 2 + k * 0.45;
        const rr = rBot * 0.94 + 0.028;
        const isLed = s % 2 === 0;
        if (isLed) {
          const lm = new THREE.MeshBasicMaterial({ color: s % 4 === 0 ? 0xfff8dc : 0xffdf80 });
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), lm);
          bulb.position.set(Math.cos(a) * rr, yMid + (s % 4 === 0 ? 0.06 : -0.05), Math.sin(a) * rr);
          root.add(bulb);
          ledBulbs.push({ mesh: bulb, phase: s * 0.9 + k * 1.4 });
        } else {
          const stud = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), brightGoldMat);
          stud.position.set(Math.cos(a) * rr, yMid, Math.sin(a) * rr);
          root.add(stud);
        }
      }
    }

    // Gleaming raised gilded-foil helical track ribbon!
    const turns = 2.8;
    const hPts = [];
    for (let i = 0; i <= 180; i++) {
      const u = i / 180;
      const a = u * Math.PI * 2 * turns;
      const r = 0.97 * (1 - u * 0.72) + 0.095;
      hPts.push(new THREE.Vector3(Math.cos(a) * r, 0.42 + u * 1.98, Math.sin(a) * r));
    }
    const spiralCurve = new THREE.CatmullRomCurve3(hPts);
    const track = new THREE.Mesh(new THREE.TubeGeometry(spiralCurve, 180, 0.034, 8, false), brightGoldMat);
    root.add(track);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(spiralCurve, 180, 0.044, 8, false), INK_MAT));

    // Hand-drawn 4-point sparkling gold star-dust sprites around the whole tree!
    const dustCount = 54;
    const dPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const u = Math.random();
      const ang = Math.random() * Math.PI * 2;
      const r = (1.12 * (1 - u * 0.65)) + 0.14 + Math.random() * 0.28;
      dPos[i * 3] = Math.cos(ang) * r;
      dPos[i * 3 + 1] = 0.28 + u * 2.55;
      dPos[i * 3 + 2] = Math.sin(ang) * r;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    const dustMat = new THREE.PointsMaterial({
      map: makeSparkleTex(), color: 0xfff5cc, size: 0.26, transparent: true, opacity: 0.95,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const dustPts = new THREE.Points(dustGeo, dustMat);
    root.add(dustPts);

    // 4 linked cute wooden-toy red-terracotta train carriages with matte ink outlines!
    const cars = [];
    const winM = new THREE.MeshBasicMaterial({ color: 0xfff4c8 });
    for (let i = 0; i < 4; i++) {
      const car = new THREE.Group();
      const bodyMat = toonMat(i === 0 ? 0xc24c3e : 0xd97d56);
      const body = addInkHull(new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.25), bodyMat), 1.09);
      body.position.y = 0.09;
      car.add(body);
      const roof = addInkHull(new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.036, 0.27), brightGoldMat), 1.08);
      roof.position.y = 0.18;
      car.add(roof);
      [-0.077, 0.077].forEach((sx) => {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.065), winM);
        w.position.set(sx, 0.105, 0);
        w.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        car.add(w);
      });
      if (i === 0) {
        const stack = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.09, 8), toonMat(0x4a3b30)), 1.12);
        stack.position.set(0, 0.22, 0.065);
        car.add(stack);
      }
      root.add(car);
      cars.push(car);
    }

    // Dual-layer radiant starburst crown topper!
    const starGroup = new THREE.Group();
    starGroup.position.y = 2.66;
    const starMain = makeStarMesh(0.28, 0xfff3ba, 0xf2c24e);
    const starBack = makeStarMesh(0.2, 0xffe494, 0xffd058);
    starBack.rotation.z = Math.PI / 5;
    starGroup.add(starMain);
    starGroup.add(starBack);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xffefb4, transparent: true, opacity: 0.45 });
    starGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), haloMat));
    root.add(starGroup);

    return {
      scene, camera,
      update(t) {
        root.rotation.y = t * 0.24 + pointerX * 0.25;
        starMain.rotation.y = -t * 0.65;
        starBack.rotation.y = t * 0.9;
        const pulse = 1 + 0.12 * Math.sin(t * 3.8);
        starGroup.scale.setScalar(pulse);
        haloMat.opacity = 0.28 + 0.22 * Math.sin(t * 4.2);
        baseGlowMat.opacity = 0.26 + 0.12 * Math.sin(t * 2.5);
        dustMat.opacity = 0.72 + 0.28 * Math.sin(t * 3.2);
        dustPts.rotation.y = -t * 0.18;
        sparklePt1.intensity = 2.0 + 0.9 * Math.sin(t * 3.5);
        for (const lb of ledBulbs) {
          const s = 0.75 + 0.55 * (0.5 + 0.5 * Math.sin(t * 4.6 + lb.phase));
          lb.mesh.scale.setScalar(s);
        }
        const baseU = (t * 0.085) % 1;
        for (let i = 0; i < cars.length; i++) {
          const u = ((baseU - i * 0.042) % 1 + 1) % 1;
          const pt = spiralCurve.getPointAt(u);
          const next = spiralCurve.getPointAt((u + 0.01) % 1);
          cars[i].position.copy(pt);
          cars[i].lookAt(root.localToWorld(next.clone()));
        }
      },
    };
  }

  // ---- Flat Storybook Folded-Paper Star Helper ----
  function drawStar2D(ctx, cx, cy, outerR, innerR, pts, fill, stroke) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / pts - Math.PI / 2;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
  }

  // ---- Origami Crease-Unfolding Helpers ----
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeOutBackSoft = (x) => {
    const t = clamp01(x);
    const c1 = 0.85;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };
  const seg = (u, start, end) => clamp01((u - start) / Math.max(0.001, end - start));

  // ---- Flat Paper-Cut Central 22m Tree (Spread 4 — unfolds bottom-to-top along center crease!) ----
  function drawFlatCentralTree(ctx, w, h, t, openU = 1) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, baseY = h * 0.9, topY = h * 0.13, treeH = baseY - topY;
    const auraU = easeOutCubic(seg(openU, 0.35, 1.0));
    const bg = ctx.createRadialGradient(cx, baseY - treeH * 0.45, 10, cx, baseY - treeH * 0.45, w * 0.48);
    bg.addColorStop(0, `rgba(246, 212, 130, ${(0.30 * auraU).toFixed(3)})`);
    bg.addColorStop(1, "rgba(246, 212, 130, 0)");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // Scored base valley fold line peeking out as the tree rises
    if (openU < 0.98) {
      const fAlpha = (1 - openU) * 0.55;
      ctx.save();
      ctx.strokeStyle = `rgba(249, 241, 223, ${fAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.4; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx - w * 0.38, baseY + 2); ctx.lineTo(cx + w * 0.38, baseY + 2); ctx.stroke();
      ctx.restore();
    }

    const tiers = 6;
    for (let k = 0; k < tiers; k++) {
      const st = k * 0.085;
      const tU = seg(openU, st, st + 0.44);
      if (tU <= 0.005) continue;
      const rise = easeOutCubic(seg(tU, 0, 0.72));
      const wing = Math.sin(clamp01(seg(tU, 0.12, 1.0)) * Math.PI * 0.5);
      const wingScale = 0.05 + 0.95 * wing;
      const foldShade = 0.76 + 0.24 * wing; // slightly darker while pitched steeply away from light

      const f = k / tiers;
      const targetBot = baseY - f * treeH * 0.78;
      const targetTop = targetBot - treeH * 0.27;
      // Rise up from the scored base line like a real accordion V-fold pop-up!
      const yBot = baseY - (baseY - targetBot) * rise;
      const yTop = yBot - (targetBot - targetTop) * (0.28 + 0.72 * rise);
      const hw = w * 0.36 * (1 - f * 0.72) * wingScale;
      const vLift = (1 - wing) * 11; // outer corners bow slightly up before pressing flat

      // Left folded wing (hinges out from center crease cx)
      ctx.fillStyle = k % 2 === 0 ? "#2d523e" : "#355e48";
      ctx.beginPath(); ctx.moveTo(cx, yTop); ctx.lineTo(cx - hw, yBot - vLift); ctx.lineTo(cx, yBot + 7 * rise); ctx.closePath(); ctx.fill();
      if (wing < 0.99) {
        ctx.fillStyle = `rgba(12, 24, 18, ${((1 - foldShade) * 0.75).toFixed(2)})`;
        ctx.fill();
      }
      // Right folded wing (hinges out from center crease cx)
      ctx.fillStyle = k % 2 === 0 ? "#3f6f54" : "#497d60";
      ctx.beginPath(); ctx.moveTo(cx, yTop); ctx.lineTo(cx, yBot + 7 * rise); ctx.lineTo(cx + hw, yBot - vLift); ctx.closePath(); ctx.fill();

      // Subtle crisp center fold spine highlight while unfolding & delicate persistent paper crease
      ctx.strokeStyle = `rgba(249, 241, 223, ${(0.18 + (1 - wing) * 0.65).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(cx, yTop); ctx.lineTo(cx, yBot + 7 * rise); ctx.stroke();

      // Crisp die-cut ivory edges
      ctx.strokeStyle = "#f9f1df"; ctx.lineWidth = 1.8; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(cx - hw, yBot - vLift); ctx.lineTo(cx, yTop); ctx.lineTo(cx + hw, yBot - vLift); ctx.stroke();

      const orbU = easeOutBackSoft(seg(tU, 0.56, 1.0));
      if (orbU > 0.02) {
        const cnt = 5 - Math.floor(k * 0.6);
        for (let b = 0; b < cnt; b++) {
          const u = cnt === 1 ? 0.5 : b / (cnt - 1);
          const bx = cx - hw * 0.74 + u * hw * 1.48;
          const by = yBot - vLift * Math.abs(u - 0.5) * 1.4 - 6 - Math.sin(u * Math.PI) * 5;
          const p = 0.5 + 0.5 * Math.sin(t * 2.8 + k * 1.7 + b * 2.1);
          ctx.fillStyle = b % 2 === 0 ? `rgba(255, 224, 144, ${(0.55 + p * 0.45).toFixed(2)})` : `rgba(218, 108, 92, ${(0.55 + p * 0.45).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(bx, by, (2.8 + p * 1.1) * orbU, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    const starU = easeOutBackSoft(seg(openU, 0.72, 1.0));
    if (starU > 0.02) {
      ctx.save(); ctx.translate(cx, topY + (1 - starU) * 14);
      ctx.rotate((1 - starU) * -0.6);
      ctx.scale(starU, starU);
      ctx.shadowColor = "rgba(252, 222, 128, 0.9)"; ctx.shadowBlur = 12 * starU;
      drawStar2D(ctx, 0, 0, 14, 6, 5, "#fbe192", "#fff9e8");
      ctx.restore();
    }
  }

  // ---- Flat Faceted Stained-Glass Origami Tree (Spread 5 — 4-panel pleated fan unfold!) ----
  function drawFlatPrismTree(ctx, w, h, t, openU = 1) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5, baseY = h * 0.88, topY = h * 0.14, treeH = baseY - topY;
    const baseU = easeOutCubic(seg(openU, 0, 0.34));
    const sh = ctx.createRadialGradient(cx, baseY + 4, 6, cx, baseY + 4, Math.max(8, w * 0.34 * baseU));
    sh.addColorStop(0, "rgba(48, 30, 18, 0.3)"); sh.addColorStop(1, "rgba(48, 30, 18, 0)");
    ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(cx, baseY + 5, w * 0.34 * baseU, 11 * baseU, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5c4230"; ctx.fillRect(cx - 10 * baseU, baseY - 12 * baseU, 20 * baseU, 14 * baseU);

    const palette = [[196,102,86],[226,184,96],[104,150,132],[108,138,168],[212,144,108]];
    const tiers = 5, sway = Math.sin(t * 0.9) * 2.5 * clamp01(openU);
    for (let k = tiers - 1; k >= 0; k--) {
      const st = (tiers - 1 - k) * 0.085;
      // Actually unfold bottom tier (k=0) FIRST, top tier (k=4) LAST, while keeping painter order back-to-front!
      const ord = k * 0.085;
      const tU = seg(openU, ord, ord + 0.48);
      if (tU <= 0.005) continue;
      const rise = easeOutCubic(seg(tU, 0, 0.65));
      // Inner 2 facets unfold from center crease first; outer 2 wing facets hinge out from inner crease edges!
      const innerOpen = Math.sin(clamp01(seg(tU, 0.08, 0.68)) * Math.PI * 0.5);
      const outerOpen = Math.sin(clamp01(seg(tU, 0.34, 1.0)) * Math.PI * 0.5);

      const f0 = k / tiers;
      const targetBot = baseY - 10 - f0 * treeH * 0.78;
      const targetTop = targetBot - treeH * 0.28;
      const yBot = baseY - 6 - (baseY - 6 - targetBot) * rise;
      const yTop = yBot - (targetBot - targetTop) * (0.24 + 0.76 * rise);
      const fullHalfW = w * 0.35 * (1 - f0 * 0.68);
      const panelW = fullHalfW * 0.5;
      const innerX = panelW * (0.08 + 0.92 * innerOpen);
      const outerX = innerX + panelW * outerOpen;
      // Hinge perspective lift on outer wings while still unfolding
      const iLift = (1 - innerOpen) * 7;
      const oLift = (1 - outerOpen) * 14 + iLift;
      const apexX = cx + sway * (f0 + 0.2);

      // Compute exact folded x boundaries for panels 0..3 left-to-right:
      // 0: [cx - outerX, cx - innerX], 1: [cx - innerX, cx], 2: [cx, cx + innerX], 3: [cx + innerX, cx + outerX]
      const xs = [cx - outerX, cx - innerX, cx, cx + innerX, cx + outerX];
      const lifts = [oLift, iLift, 0, iLift, oLift];

      for (let i = 0; i < 4; i++) {
        const isOuter = i === 0 || i === 3;
        if (isOuter && outerOpen < 0.02) continue;
        const xl = xs[i];
        const xr = xs[i + 1];
        const c = palette[(k * 2 + i) % palette.length];
        const angleLight = isOuter ? (0.72 + 0.28 * outerOpen) : (0.78 + 0.22 * innerOpen);
        const glow = (0.86 + 0.14 * Math.sin(t * 2.1 + k * 0.9 + i * 1.4)) * angleLight;
        const dyL = (i === 0 || i === 3 ? -4 : 6) - lifts[i];
        const dyR = (i === 2 ? 6 : -4) - lifts[i + 1];
        ctx.fillStyle = `rgba(${Math.round(c[0]*glow)}, ${Math.round(c[1]*glow)}, ${Math.round(c[2]*glow)}, 0.92)`;
        ctx.strokeStyle = "#f9f1df"; ctx.lineWidth = 2.2; ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(apexX, yTop);
        ctx.lineTo(xl, yBot + dyL);
        ctx.lineTo(xr, yBot + dyR);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        const pOpen = isOuter ? outerOpen : innerOpen;
        if (pOpen > 0.55) {
          const dm = easeOutCubic(seg(pOpen, 0.55, 1.0));
          const mx = (xl + xr) * 0.5, my = (yBot + (dyL + dyR) * 0.5 + yTop) * 0.55;
          ctx.fillStyle = `rgba(255, 248, 224, ${(0.38 * dm).toFixed(2)})`;
          ctx.beginPath(); ctx.moveTo(mx, my - 9 * dm); ctx.lineTo(mx + 6 * dm, my); ctx.lineTo(mx, my + 9 * dm); ctx.lineTo(mx - 6 * dm, my); ctx.closePath(); ctx.fill();
        }
      }
      void st;
    }
    const starU = easeOutBackSoft(seg(openU, 0.72, 1.0));
    if (starU > 0.02) {
      ctx.save(); ctx.translate(cx + sway * 1.2, topY + 2 + (1 - starU) * 16);
      ctx.rotate(Math.sin(t * 1.2) * 0.08 + (1 - starU) * 0.7);
      ctx.scale(starU, starU);
      drawStar2D(ctx, 0, 0, 15, 6.5, 8, "#f8de96", "#453f39");
      ctx.restore();
    }
  }

  // ---- Lightweight 2D Snow Overlay for real photo snowglobe cutout on Spread 4 ----
  function drawDomeSnow2D(ctx, w, h, t) {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.62, w * 0.44, h * 0.56, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < 18; i++) {
      const px = ((i * 53 + Math.sin(t * 0.8 + i) * 14) % w + w) % w;
      const py = (t * (14 + (i % 4) * 5) + i * 33) % (h * 0.82);
      ctx.fillStyle = `rgba(255, 253, 246, ${(0.45 + (i % 3) * 0.16).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---- Flat Folded-Paper LV Ribbon & Train Tree (Spread 9 — crease-by-crease unfold + ribbon unroll!) ----
  function drawFlatLVTree(ctx, w, h, t, openU = 1) {
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const baseY = h * 0.895;
    const topY = h * 0.14;
    const treeH = baseY - topY;
    const auraU = easeOutCubic(seg(openU, 0.38, 1.0));

    // Soft warm paper aura (subtle, non-neon!)
    const aura = ctx.createRadialGradient(cx, baseY - treeH * 0.48, 8, cx, baseY - treeH * 0.48, w * 0.46);
    aura.addColorStop(0, `rgba(244, 214, 144, ${(0.24 * auraU).toFixed(3)})`);
    aura.addColorStop(1, "rgba(244, 214, 144, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, w, h);

    // Cream & antique-gold paper stepped pedestal unfolds outward from center crease first!
    const pedU = easeOutCubic(seg(openU, 0, 0.28));
    if (pedU > 0.02) {
      ctx.fillStyle = `rgba(24, 20, 14, ${(0.24 * pedU).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, baseY + 6, w * 0.34 * pedU, 10 * pedU, 0, 0, Math.PI * 2);
      ctx.fill();

      const pw = w * 0.48 * pedU;
      ctx.fillStyle = "#efe4ce";
      ctx.strokeStyle = "#f9f3e6";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(cx - pw * 0.5, baseY - 12 * pedU, pw, 14 * pedU, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#c9ab62";
      ctx.fillRect(cx - pw * 0.5, baseY - 14 * pedU, pw, 4 * pedU);
    }

    // 5 crisp folded-paper pine tiers unfolding bottom-to-top along the central spine crease!
    const tiers = 5;
    const tierColors = [
      ["#25483a", "#325f4d"],
      ["#2a5141", "#386854"],
      ["#2e5947", "#3f725d"],
      ["#34624e", "#457b64"],
      ["#396a55", "#4c846b"],
    ];
    for (let k = 0; k < tiers; k++) {
      const st = 0.06 + k * 0.095;
      const tU = seg(openU, st, st + 0.42);
      if (tU <= 0.005) continue;
      const rise = easeOutCubic(seg(tU, 0, 0.72));
      const wing = Math.sin(clamp01(seg(tU, 0.14, 1.0)) * Math.PI * 0.5);
      const wingScale = 0.05 + 0.95 * wing;
      const vLift = (1 - wing) * 12;

      const f = k / tiers;
      const targetBot = baseY - 12 - f * treeH * 0.74;
      const targetTop = targetBot - treeH * 0.285;
      const yBot = baseY - 10 - (baseY - 10 - targetBot) * rise;
      const yTop = yBot - (targetBot - targetTop) * (0.28 + 0.72 * rise);
      const hw = w * 0.355 * (1 - f * 0.69) * wingScale;

      // Shaded left origami facet
      ctx.fillStyle = tierColors[k][0];
      ctx.beginPath();
      ctx.moveTo(cx, yTop);
      ctx.lineTo(cx - hw, yBot - vLift);
      ctx.lineTo(cx, yBot + 6 * rise);
      ctx.closePath();
      ctx.fill();
      if (wing < 0.99) {
        ctx.fillStyle = `rgba(10, 22, 16, ${((1 - wing) * 0.24).toFixed(2)})`;
        ctx.fill();
      }

      // Sunlit right origami facet
      ctx.fillStyle = tierColors[k][1];
      ctx.beginPath();
      ctx.moveTo(cx, yTop);
      ctx.lineTo(cx, yBot + 6 * rise);
      ctx.lineTo(cx + hw, yBot - vLift);
      ctx.closePath();
      ctx.fill();

      // Center crease seam highlight (glows softly while folding, settles crisp!)
      ctx.strokeStyle = `rgba(247, 239, 220, ${(0.18 + (1 - wing) * 0.62).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, yTop);
      ctx.lineTo(cx, yBot + 6 * rise);
      ctx.stroke();

      // Delicate die-cut ivory cotton edge + gold bottom trim
      ctx.strokeStyle = "#f7efdc";
      ctx.lineWidth = 1.8;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - hw, yBot - vLift);
      ctx.lineTo(cx, yTop);
      ctx.lineTo(cx + hw, yBot - vLift);
      ctx.stroke();

      ctx.strokeStyle = `rgba(218, 186, 108, ${(0.85 * clamp01(wing + 0.15)).toFixed(2)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cx - hw * 0.96, yBot - vLift - 1);
      ctx.quadraticCurveTo(cx, yBot + 10 * rise, cx + hw * 0.96, yBot - vLift - 1);
      ctx.stroke();

      // Tiny matte ivory-gold quatrefoil/diamond paper ornaments pop out flat after wing opens!
      const dOpen = easeOutBackSoft(seg(tU, 0.54, 1.0));
      if (dOpen > 0.02) {
        const dCnt = Math.max(2, 5 - k);
        for (let d = 0; d < dCnt; d++) {
          const u = dCnt === 1 ? 0.5 : (d + 0.5) / dCnt;
          const dx = cx - hw * 0.72 + u * hw * 1.44;
          const dy = yBot - vLift * Math.abs(u - 0.5) * 1.2 - 12 - Math.sin(u * Math.PI) * 7;
          const pulse = 0.72 + 0.28 * Math.sin(t * 2.2 + k * 1.4 + d * 1.8);
          ctx.fillStyle = d % 2 === 0
            ? `rgba(240, 212, 138, ${pulse.toFixed(2)})`
            : `rgba(250, 240, 214, ${pulse.toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(dx, dy - 4.2 * dOpen);
          ctx.lineTo(dx + 3.4 * dOpen, dy);
          ctx.lineTo(dx, dy + 4.2 * dOpen);
          ctx.lineTo(dx - 3.4 * dOpen, dy);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Sweeping flat matte gold-foil diagonal ribbons unroll along their curved path!
    const ribbons = [
      { y0: 0.78, y1: 0.65, w0: 0.34, w1: 0.26, st: 0.42 },
      { y0: 0.57, y1: 0.44, w0: 0.25, w1: 0.17, st: 0.52 },
      { y0: 0.37, y1: 0.27, w0: 0.16, w1: 0.09, st: 0.62 },
    ];
    const drawQuadPartial = (xL, yL, cX, cY, xR, yR, frac) => {
      const steps = 20;
      const n = Math.max(1, Math.round(steps * frac));
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const u = (i / steps);
        const inv = 1 - u;
        const px = inv * inv * xL + 2 * inv * u * cX + u * u * xR;
        const py = inv * inv * yL + 2 * inv * u * cY + u * u * yR;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    ribbons.forEach((rb, ri) => {
      const rU = easeOutCubic(seg(openU, rb.st, rb.st + 0.32));
      if (rU <= 0.02) return;
      const yL = topY + treeH * rb.y0;
      const yR = topY + treeH * rb.y1;
      const xL = cx - w * rb.w0;
      const xR = cx + w * rb.w1;
      const cY = (yL + yR) * 0.5 + 11;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#f7eed8";
      ctx.lineWidth = ri === 0 ? 7.5 : 5.8;
      drawQuadPartial(xL, yL, cx, cY, xR, yR, rU);

      ctx.strokeStyle = "#d9ba6a";
      ctx.lineWidth = ri === 0 ? 4.4 : 3.2;
      drawQuadPartial(xL, yL, cx, cY, xR, yR, rU);
    });

    // Cute flat folded-paper miniature train glides smoothly once lower track finishes unrolling!
    const trainAlpha = easeOutCubic(seg(openU, 0.72, 0.94));
    if (trainAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = trainAlpha;
      const p = (t * 0.18) % 1;
      const xL = cx - w * 0.34, yL = topY + treeH * 0.78;
      const xR = cx + w * 0.26, yR = topY + treeH * 0.65;
      const qPt = (u) => {
        const inv = 1 - u;
        return {
          x: inv * inv * xL + 2 * inv * u * cx + u * u * xR,
          y: inv * inv * yL + 2 * inv * u * ((yL + yR) * 0.5 + 11) + u * u * yR,
        };
      };
      const ping = p < 0.5 ? p * 2 : 2 - p * 2;
      const dir = p < 0.5 ? 1 : -1;
      for (let c = 0; c < 3; c++) {
        const u = Math.max(0.08, Math.min(0.92, ping - dir * c * 0.13));
        const pt = qPt(u);
        const cw = 20, ch = 13;
        ctx.save();
        ctx.translate(pt.x, pt.y - ch * 0.65);
        ctx.rotate(-0.14);
        ctx.fillStyle = c === 0 ? "#b85446" : "#ce7a62";
        ctx.strokeStyle = "#faf2e2";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-cw * 0.5, -ch * 0.5, cw, ch, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e7cc83";
        ctx.fillRect(-cw * 0.5 - 1, -ch * 0.5 - 2.5, cw + 2, 3.2);
        ctx.fillStyle = "#fff6d6";
        ctx.fillRect(-5, -2.2, 4.5, 4.5);
        ctx.fillRect(1.5, -2.2, 4.5, 4.5);
        if (c === 0) {
          ctx.fillStyle = "#5c4a3c";
          ctx.fillRect(dir > 0 ? 4 : -8, -ch * 0.5 - 8, 4, 6);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Subtle floating ivory paper star-dots fade in near finish
    const dotAlpha = easeOutCubic(seg(openU, 0.65, 1.0));
    if (dotAlpha > 0.02) {
      for (let i = 0; i < 9; i++) {
        const sx = cx + Math.sin(i * 2.1 + 0.5) * w * 0.36;
        const sy = topY + 26 + ((i * 34) % (treeH * 0.72));
        const twinkle = (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.5))) * dotAlpha;
        ctx.globalAlpha = twinkle;
        drawStar2D(ctx, sx, sy, 4.8, 1.8, 4, "#f7e3a4", null);
        ctx.globalAlpha = 1;
      }
    }

    // Flat layered paper 8-point crown star topper snaps open at the finale!
    const starU = easeOutBackSoft(seg(openU, 0.76, 1.0));
    if (starU > 0.02) {
      const starSway = Math.sin(t * 1.1) * 0.06;
      ctx.save();
      ctx.translate(cx, topY + 2 + (1 - starU) * 16);
      ctx.rotate(starSway + (1 - starU) * -0.55);
      ctx.scale(starU, starU);
      drawStar2D(ctx, 0, 0, 17, 7, 8, "#ecd07b", "#faf4e6");
      drawStar2D(ctx, 0, 0, 9.5, 4.2, 4, "#fff7db", null);
      ctx.restore();
    }
  }

  const FACTORIES = hasThree ? {
    space_dome: buildSpaceDome,
  } : {};
  const DRAWERS_2D = {
    central_22m_tree: drawFlatCentralTree,
    taikwun_prism: drawFlatPrismTree,
    lv_tree: drawFlatLVTree,
    dome_snow: drawDomeSnow2D,
  };

  let entries = [];
  function scan() {
    entries = [...document.querySelectorAll("canvas[data-origami]")].map((el) => {
      const kind = el.dataset.origami;
      const dpr = isMobile3D ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 2);
      const w = Number(el.getAttribute("width")) || 260;
      const h = Number(el.getAttribute("height")) || 300;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      const ctx = el.getContext("2d");
      return { el, kind, ctx, w, h, dpr, model: null, modelTried: false, wasActive: false, openAt: 0, forcedU: null, lastDraw: 0 };
    });
  }

  const UNFOLD_MS = 1050;
  const UNFOLD_DELAY_MS = 110;
  const start = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.body.classList.contains("intro-cg-active")) return;
    const t = (now - start) / 1000;
    for (const e of entries) {
      const sceneEl = e.el.closest(".pano-scene");
      const active = Boolean(sceneEl && sceneEl.classList.contains("active"));
      if (!active) {
        e.wasActive = false;
        continue;
      }
      if (!e.modelTried) {
        e.modelTried = true;
        if (!isMobile3D && FACTORIES[e.kind] && ensureRenderer()) {
          e.model = FACTORIES[e.kind]();
        }
      }
      if (!e.wasActive) {
        e.wasActive = true;
        e.openAt = now;
        e.forcedU = null;
        e.lastDraw = 0;
      }
      if (isMobile3D && e.lastDraw > 0) {
        const settling = (now - e.openAt) < (UNFOLD_MS + UNFOLD_DELAY_MS + 180);
        if (!settling) {
          if (now - e.lastDraw < 140) continue; // calm ~7fps idle on mobile!
        } else if (now - e.lastDraw < 40) {
          continue; // smooth ~25fps unfold on mobile!
        }
      }
      e.lastDraw = now;
      const openU = e.forcedU !== null
        ? e.forcedU
        : clamp01((now - e.openAt - UNFOLD_DELAY_MS) / UNFOLD_MS);
      if (e.model && renderer) {
        const pw = e.el.width;
        const ph = e.el.height;
        if (renderer.domElement.width !== pw || renderer.domElement.height !== ph) {
          renderer.setSize(pw, ph, false);
        }
        e.model.camera.aspect = e.w / e.h;
        e.model.camera.updateProjectionMatrix();
        e.model.update(t);
        renderer.render(e.model.scene, e.model.camera);
        e.ctx.clearRect(0, 0, pw, ph);
        e.ctx.drawImage(renderer.domElement, 0, 0, pw, ph);
      } else if (DRAWERS_2D[e.kind]) {
        e.ctx.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
        DRAWERS_2D[e.kind](e.ctx, e.w, e.h, t, openU);
      }
    }
  }

  window.Origami3D = {
    init() { scan(); requestAnimationFrame(tick); },
    rescan: scan,
    replay(kind) {
      const now = performance.now();
      for (const e of entries) {
        if (!kind || e.kind === kind) { e.openAt = now; e.forcedU = null; }
      }
    },
    setProgress(u, kind) {
      for (const e of entries) {
        if (!kind || e.kind === kind) {
          e.forcedU = u === null ? null : clamp01(u);
          if (u === null) e.openAt = performance.now();
        }
      }
    },
  };
})();
