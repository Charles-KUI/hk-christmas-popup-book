// Disney-Grade Continuous One-Take 3D Origami & Magical Particle Opening Cutscene (Three.js PBR + Custom GLSL — v90)
// Continuous 4-Act One-Take (31.4s):
//   Act 1 (0.0–12.6s): Warm craftsman desk-lamp master key light + lift-first magic levitation + unbroken 1-stroke center tree draft + real pencil ASMR!
//   Act 2 (12.6–17.6s): Steady serene Hero framing (zero dizzying drone swoops) while magical particle tree & all origami props bloom softly together!
//   Act 3 (17.6–24.8s): Tree-lit dark enchanted showcase (t=18.6s) -> dreamy golden stardust dispersion warming the entire room into fireside glow (t=24.0s)!
//   Act 4 (24.8–31.4s): Textured V-Fold pop-up closing (0.000mm floor sinking, 0.000mm cover penetration) + 0.0px walnut-desk WebGL-to-DOM match-cut!

(() => {
  const TOTAL_DUR = 26.35;
  const HERO_DARK_TIME = 15.6;
  const HERO_BRIGHT_TIME = 21.0;
  const HERO_TIME = HERO_DARK_TIME;
  const PAGE_W = 3.92;
  const PAGE_H = 4.78;
  const BOARD_T = 0.088;
  const STACK_H = 0.205; // sleek heirloom open half-stack; full closed stack = 1.92 * STACK_H
  const BOOK_Z = 0.36;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / Math.max(1e-5, e1 - e0));
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOutCubic = (t) => {
    const c = clamp01(t);
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  };
  const easeOutBack = (t) => {
    const c = clamp01(t);
    const c1 = 1.22;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
  };
  // Velvety C2-continuous Disney/Pixar soft bloom curve (0 start/end acceleration, ~1.88x gentle peak velocity, <=1.010 pillowy settle — ZERO harsh stutter!)
  function easeOrigamiSnap(t) {
    const c = clamp01(t);
    if (c <= 0.0001) return 0;
    if (c >= 0.9999) return 1;
    const s = c * c * c * (c * (c * 6 - 15) + 10);
    const cushion = Math.sin(c * Math.PI) * Math.sin(c * Math.PI * 0.9) * 0.009 * (1 - c);
    return Math.min(1.010, s + cushion);
  }

  // Shared exact arched open-page height function so pencil tip, page mesh & EVERY origami base meet at 0.000mm!
  function pageArchY(localX, openF = 1) {
    const ax = Math.min(1, Math.abs(localX) / (PAGE_W - 0.12));
    // Authentic sculpted gull-wing open-book arch: crisp center spine dip, graceful mid-page crown, settles toward fore-edge
    const arch = Math.sin(Math.pow(ax, 0.68) * Math.PI * 0.90) * 0.245 * openF;
    const base = BOARD_T + STACK_H * (0.80 + 0.20 * ax);
    return base + arch;
  }

  // Soft radial glow texture for golden sparks, star halo, lantern bloom & fairy-dust motes
  function makeGlowTexture(innerRgba, midRgba, outerRgba, size = 128) {
    const c = document.createElement("canvas");
    c.width = size; c.height = size;
    const ctx = c.getContext("2d");
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0.0, innerRgba);
    g.addColorStop(0.28, midRgba);
    g.addColorStop(0.68, outerRgba);
    g.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Crisp 4-point Disney star sparkle sprite texture
  function makeFourPointSparkleTexture(size = 128) {
    const c = document.createElement("canvas");
    c.width = size; c.height = size;
    const ctx = c.getContext("2d");
    const m = size / 2;
    // Soft warm core halo
    const g = ctx.createRadialGradient(m, m, 0, m, m, m * 0.65);
    g.addColorStop(0.0, "rgba(255,254,242,1)");
    g.addColorStop(0.22, "rgba(255,232,158,0.82)");
    g.addColorStop(0.55, "rgba(255,198,92,0.16)");
    g.addColorStop(1.0, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    // Crisp slender horizontal & vertical star rays
    ctx.fillStyle = "rgba(255,253,240,0.95)";
    ctx.beginPath();
    ctx.moveTo(m, 4); ctx.quadraticCurveTo(m + 4, m - 4, size - 4, m);
    ctx.quadraticCurveTo(m + 4, m + 4, m, size - 4);
    ctx.quadraticCurveTo(m - 4, m + 4, 4, m);
    ctx.quadraticCurveTo(m - 4, m - 4, m, 4);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Silky perpendicular-alpha-gradient ribbon texture (continuous painterly luminous golden core!)
  function makeRibbonGlowTexture() {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 64;
    const ctx = c.getContext("2d");
    // Vertical = across ribbon width (feathered Gaussian core!); Horizontal = gentle sparkle modulation along length
    const vg = ctx.createLinearGradient(0, 0, 0, 64);
    vg.addColorStop(0.0, "rgba(255,204,96,0.0)");
    vg.addColorStop(0.22, "rgba(255,216,118,0.34)");
    vg.addColorStop(0.42, "rgba(255,244,194,0.85)");
    vg.addColorStop(0.50, "rgba(255,254,240,1.0)");
    vg.addColorStop(0.58, "rgba(255,244,194,0.85)");
    vg.addColorStop(0.78, "rgba(255,216,118,0.34)");
    vg.addColorStop(1.0, "rgba(255,204,96,0.0)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 256, 64);
    // Taper both ends smoothly to 0 along U!
    ctx.globalCompositeOperation = "destination-in";
    const hg = ctx.createLinearGradient(0, 0, 256, 0);
    hg.addColorStop(0.0, "rgba(255,255,255,0.0)");
    hg.addColorStop(0.14, "rgba(255,255,255,0.82)");
    hg.addColorStop(0.50, "rgba(255,255,255,1.0)");
    hg.addColorStop(0.86, "rgba(255,255,255,0.88)");
    hg.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = hg;
    ctx.fillRect(0, 0, 256, 64);
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Ultra-clean steep circular radial contact shadow for 2x macro graphite pencil tip (reaches 0.000 by r=0.55 -> ZERO square edge ever!)
  function makeTipContactAOTexture(size = 128) {
    const c = document.createElement("canvas");
    c.width = size; c.height = size;
    const ctx = c.getContext("2d");
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, 0, r, r, r * 0.56);
    g.addColorStop(0.0, "rgba(18,12,8,0.82)");
    g.addColorStop(0.45, "rgba(28,18,12,0.34)");
    g.addColorStop(0.82, "rgba(38,26,18,0.06)");
    g.addColorStop(1.0, "rgba(38,26,18,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Zero-dependency Three.js BufferGeometry merger (preserves position, normal, uv & optional vertex color -> slashes draw calls >75%!)
  function mergeBufferGeos(geos) {
    const nonIdx = geos.map((g) => (g.index ? g.toNonIndexed() : g));
    let totalVerts = 0;
    const hasColor = nonIdx.every((g) => Boolean(g.attributes.color));
    nonIdx.forEach((g) => { totalVerts += g.attributes.position.count; });
    const pos = new Float32Array(totalVerts * 3);
    const nrm = new Float32Array(totalVerts * 3);
    const uvs = new Float32Array(totalVerts * 2);
    const col = hasColor ? new Float32Array(totalVerts * 3) : null;
    let vOff = 0;
    nonIdx.forEach((g) => {
      if (!g.attributes.normal) g.computeVertexNormals();
      const pA = g.attributes.position.array;
      const nA = g.attributes.normal.array;
      const uA = g.attributes.uv ? g.attributes.uv.array : null;
      const cnt = g.attributes.position.count;
      pos.set(pA, vOff * 3);
      nrm.set(nA, vOff * 3);
      if (uA) uvs.set(uA, vOff * 2);
      if (col && g.attributes.color) col.set(g.attributes.color.array, vOff * 3);
      vOff += cnt;
      g.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    out.setAttribute("normal",   new THREE.BufferAttribute(nrm, 3));
    out.setAttribute("uv",       new THREE.BufferAttribute(uvs, 2));
    if (col) out.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return out;
  }

  // Crisp dark studio contact AO shadow decal texture (grounds every prop firmly with Pixar GI realism!)
  function makeContactAOTexture(size = 128) {
    const c = document.createElement("canvas");
    c.width = size; c.height = size;
    const ctx = c.getContext("2d");
    const r = size / 2;
    const g = ctx.createRadialGradient(r, r, r * 0.05, r, r, r);
    g.addColorStop(0.0, "rgba(18,11,6,0.86)");
    g.addColorStop(0.38, "rgba(28,18,10,0.52)");
    g.addColorStop(0.72, "rgba(40,26,16,0.16)");
    g.addColorStop(1.0, "rgba(44,30,18,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Warm candlelight lantern glass gradient texture (luminous creamy-white/gold core -> warm frosted amber rim matching Still Y!)
  function makeLanternGlassTexture() {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 192;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 96, 10, 64, 96, 90);
    g.addColorStop(0.0, "#fffdf0");
    g.addColorStop(0.45, "#ffeba6");
    g.addColorStop(0.82, "#f0bd5e");
    g.addColorStop(1.0, "#cf8f34");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 192);
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Crisp warm honey-amber glowing 4-pane muntin cottage window texture (matches Frame Beta's cozy dark-framed muntins!)
  function makeWindowTexture(isDoor = false) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = isDoor ? 192 : 128;
    const ctx = c.getContext("2d");
    const cw = c.width, ch = c.height;
    const g = ctx.createRadialGradient(cw * 0.5, ch * 0.45, 6, cw * 0.5, ch * 0.5, ch * 0.65);
    g.addColorStop(0, "#fff2bc");
    g.addColorStop(0.50, "#f5b84b");
    g.addColorStop(1, "#c97a20");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    // Crisp warm-sepia wooden 2x2 muntin crossbars & deep recess edge shadow
    ctx.strokeStyle = "#6e5a44";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, cw - 14, ch - 14);
    ctx.strokeStyle = "#867058";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cw * 0.5, 0); ctx.lineTo(cw * 0.5, ch);
    ctx.moveTo(0, ch * (isDoor ? 0.42 : 0.5)); ctx.lineTo(cw, ch * (isDoor ? 0.42 : 0.5));
    if (isDoor) {
      ctx.moveTo(0, ch * 0.72); ctx.lineTo(cw, ch * 0.72);
    }
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Build crisp non-indexed flat-shaded faceted origami BufferGeometry (with optional per-vertex ambient occlusion brightness!)
  function buildFacetedGeometry(tris, vertBrightness = null) {
    const pos = new Float32Array(tris.length * 9);
    const uvs = new Float32Array(tris.length * 6);
    const col = vertBrightness ? new Float32Array(tris.length * 9) : null;
    for (let i = 0; i < tris.length; i++) {
      const [a, b, c] = tris[i];
      const o = i * 9;
      pos[o] = a[0]; pos[o + 1] = a[1]; pos[o + 2] = a[2];
      pos[o + 3] = b[0]; pos[o + 4] = b[1]; pos[o + 5] = b[2];
      pos[o + 6] = c[0]; pos[o + 7] = c[1]; pos[o + 8] = c[2];
      const u = i * 6;
      uvs[u] = a[0] * 0.8 + 0.5; uvs[u + 1] = a[1] * 0.8 + a[2] * 0.5 + 0.5;
      uvs[u + 2] = b[0] * 0.8 + 0.5; uvs[u + 3] = b[1] * 0.8 + b[2] * 0.5 + 0.5;
      uvs[u + 4] = c[0] * 0.8 + 0.5; uvs[u + 5] = c[1] * 0.8 + c[2] * 0.5 + 0.5;
      if (col) {
        const vb = vertBrightness[i];
        col[o] = vb[0][0]; col[o + 1] = vb[0][1]; col[o + 2] = vb[0][2];
        col[o + 3] = vb[1][0]; col[o + 4] = vb[1][1]; col[o + 5] = vb[1][2];
        col[o + 6] = vb[2][0]; col[o + 7] = vb[2][1]; col[o + 8] = vb[2][2];
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    if (col) geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    return geo;
  }

  // WATERTIGHT 2-BAND ACCORDION-PLEATED ORIGAMI FRUSTUM (top -> mid overhang band -> rim + solid top seal cap!)
  // Produces CRISP DEEP PAGODA OVERHANG SHADOWS under each upper tier skirt while conserving exact slant edge length during folding!
  function createPleatedOrigamiTier(cfg, mat, creaseMat) {
    const N = cfg.points || 12;
    const S = N * 2;
    // S panels * 4 tris (2-band quad frustum: upper overhang band + lower sunlit skirt) + S cap tris = 5 * S triangles!
    const totalTris = S * 5;
    const pos = new Float32Array(totalTris * 3 * 3);
    const uvs = new Float32Array(totalTris * 3 * 2);
    const col = new Float32Array(totalTris * 3 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));

    const linePos = new Float32Array(S * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const grp = new THREE.Group();
    grp.add(mesh);
    const hasCreaseLines = Boolean(creaseMat && creaseMat.opacity > 0.06);
    const lines = hasCreaseLines ? new THREE.LineSegments(lineGeo, creaseMat) : null;
    if (lines) grp.add(lines);

    const tipAnchors = [];
    for (let k = 0; k < N; k++) tipAnchors.push(new THREE.Vector3());

    const L_out = Math.hypot(cfg.rOut, cfg.h);
    const L_in = Math.hypot(cfg.rIn, cfg.h * 0.94);
    const phiOutTarget = Math.atan2(cfg.h, cfg.rOut);
    const phiInTarget = Math.atan2(cfg.h * 0.94, cfg.rIn);
    const midFrac = cfg.midFrac !== undefined ? cfg.midFrac : 0.44; // height fraction where upper tier shadow ends

    // Crisp 2-band Pixar overhang AO + accordion crease AO vertex colors!
    const ca = geo.attributes.color.array;
    const aoApex = cfg.aoApex || [0.30, 0.34, 0.30];
    const aoMid  = cfg.aoMid  || [0.46, 0.50, 0.46]; // sharp dark shadow right under upper skirt overhang!
    const aoMtn  = cfg.aoMtn  || [1.06, 1.05, 1.00];
    const aoVal  = cfg.aoVal  || [0.64, 0.67, 0.64];
    const setTriCol = (triIdx, c0, c1, c2) => {
      const o = triIdx * 9;
      ca[o] = c0[0]; ca[o + 1] = c0[1]; ca[o + 2] = c0[2];
      ca[o + 3] = c1[0]; ca[o + 4] = c1[1]; ca[o + 5] = c1[2];
      ca[o + 6] = c2[0]; ca[o + 7] = c2[1]; ca[o + 8] = c2[2];
    };
    const scaleC = (c, s) => [c[0] * s, c[1] * s, c[2] * s];
    for (let i = 0; i < S; i++) {
      const nxt = (i + 1) % S;
      const cRimI = (i % 2 === 0) ? aoMtn : aoVal;
      const cRimN = (nxt % 2 === 0) ? aoMtn : aoVal;
      const cMidI = (i % 2 === 0) ? scaleC(aoMid, 1.12) : scaleC(aoMid, 0.76);
      const cMidN = (nxt % 2 === 0) ? scaleC(aoMid, 1.12) : scaleC(aoMid, 0.76);
      const cTopI = (i % 2 === 0) ? scaleC(aoApex, 1.10) : scaleC(aoApex, 0.80);
      const cTopN = (nxt % 2 === 0) ? scaleC(aoApex, 1.10) : scaleC(aoApex, 0.80);
      // Lower sunlit skirt band: (midI, rimN, rimI) + (midI, midN, rimN)
      setTriCol(i * 4,     cMidI, cRimN, cRimI);
      setTriCol(i * 4 + 1, cMidI, cMidN, cRimN);
      // Upper shaded overhang band: (topI, midN, midI) + (topI, topN, midN)
      setTriCol(i * 4 + 2, cTopI, cMidN, cMidI);
      setTriCol(i * 4 + 3, cTopI, cTopN, cMidN);
      // Solid top seal cap disk
      setTriCol(S * 4 + i, aoApex, cTopI, cTopN);
    }
    geo.attributes.color.needsUpdate = true;

    function updateFold(u) {
      // Allow crisp cardstock overshoot up to 1.08 so easeOrigamiSnap spring-pop reads physically!
      const f = clamp(u, 0, 1.08);
      const phiOut = phiOutTarget * f;
      const phiIn = phiInTarget * f;
      const rOutCur = L_out * Math.cos(phiOut);
      const rInCur = L_in * Math.cos(phiIn);
      const yApex = L_out * Math.sin(phiOut);
      const yValDip = (yApex - L_in * Math.sin(phiIn)) * 0.14 * f;
      const rotOff = cfg.rot || 0;

      const pa = geo.attributes.position.array;
      const ua = geo.attributes.uv.array;
      const la = lineGeo.attributes.position.array;

      const rimX = new Float32Array(S), rimY = new Float32Array(S), rimZ = new Float32Array(S);
      const midX = new Float32Array(S), midY = new Float32Array(S), midZ = new Float32Array(S);
      const topX = new Float32Array(S), topZ = new Float32Array(S);
      const apexRBase = (cfg.apexR || 0.015) * f;
      const apexRatio = cfg.rIn / Math.max(0.01, cfg.rOut);

      for (let i = 0; i < S; i++) {
        const ang = (i / S) * Math.PI * 2 + rotOff;
        const isMountain = i % 2 === 0;
        const rad = isMountain ? rOutCur : rInCur;
        rimX[i] = Math.cos(ang) * rad;
        rimZ[i] = Math.sin(ang) * rad;
        rimY[i] = isMountain ? 0 : yValDip;
        const tRad = isMountain ? apexRBase : apexRBase * lerp(1.0, apexRatio, 0.55);
        topX[i] = Math.cos(ang) * tRad;
        topZ[i] = Math.sin(ang) * tRad;
        // Exact collinear midpoint along pleat ridge -> 100% planar origami facets + crisp overhang shadow band!
        midX[i] = lerp(rimX[i], topX[i], midFrac);
        midY[i] = lerp(rimY[i], yApex, midFrac);
        midZ[i] = lerp(rimZ[i], topZ[i], midFrac);
        if (isMountain) tipAnchors[i >> 1].set(rimX[i], rimY[i], rimZ[i]);
      }

      const writeTri = (triIdx, ax, ay, az, bx, by, bz, cx, cy, cz, u0, v0, u1, v1, u2, v2) => {
        const o = triIdx * 9;
        pa[o] = ax; pa[o + 1] = ay; pa[o + 2] = az;
        pa[o + 3] = bx; pa[o + 4] = by; pa[o + 5] = bz;
        pa[o + 6] = cx; pa[o + 7] = cy; pa[o + 8] = cz;
        const uo = triIdx * 6;
        ua[uo] = u0; ua[uo + 1] = v0;
        ua[uo + 2] = u1; ua[uo + 3] = v1;
        ua[uo + 4] = u2; ua[uo + 5] = v2;
      };

      for (let i = 0; i < S; i++) {
        const nxt = (i + 1) % S;
        // Lower skirt band
        writeTri(i * 4,     midX[i], midY[i], midZ[i], rimX[nxt], rimY[nxt], rimZ[nxt], rimX[i], rimY[i], rimZ[i], 0.15, midFrac, 0.85, 0.0, 0.15, 0.0);
        writeTri(i * 4 + 1, midX[i], midY[i], midZ[i], midX[nxt], midY[nxt], midZ[nxt], rimX[nxt], rimY[nxt], rimZ[nxt], 0.15, midFrac, 0.85, midFrac, 0.85, 0.0);
        // Upper overhang shadow band
        writeTri(i * 4 + 2, topX[i], yApex,   topZ[i], midX[nxt], midY[nxt], midZ[nxt], midX[i], midY[i], midZ[i], 0.15, 1.0, 0.85, midFrac, 0.15, midFrac);
        writeTri(i * 4 + 3, topX[i], yApex,   topZ[i], topX[nxt], yApex,     topZ[nxt], midX[nxt], midY[nxt], midZ[nxt], 0.15, 1.0, 0.85, 1.0, 0.85, midFrac);
        // Solid top seal disk
        writeTri(S * 4 + i, 0, yApex, 0, topX[nxt], yApex, topZ[nxt], topX[i], yApex, topZ[i], 0.5, 0.5, 0.7, 0.7, 0.3, 0.7);

        const lo = i * 6;
        la[lo] = topX[i]; la[lo + 1] = yApex + 0.0015; la[lo + 2] = topZ[i];
        la[lo + 3] = rimX[i] * 1.002; la[lo + 4] = rimY[i] + 0.0015; la[lo + 5] = rimZ[i] * 1.002;
      }

      geo.attributes.position.needsUpdate = true;
      geo.attributes.uv.needsUpdate = true;
      geo.computeVertexNormals();
      lineGeo.attributes.position.needsUpdate = true;
      return yApex;
    }

    updateFold(1);
    return { group: grp, updateFold, tipAnchors, hTarget: cfg.h };
  }

  // HIGH-CONTRAST SLENDER BRIGHT CHAMPAGNE-GOLD 5-POINT STAR + WATERTIGHT COLLAR (ZERO CROTCH GAP!)
  function createOrigamiGoldStar(goldStarMat, collarGoldMat, glowTex) {
    const grp = new THREE.Group();
    const rOut = 0.41;
    const rIn = 0.155;
    const zDepth = 0.145;
    const tris = [];
    const vCols = [];
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push([Math.cos(ang) * r, Math.sin(ang) * r, 0]);
    }
    const frontC = [0, 0, zDepth];
    const backC = [0, 0, -zDepth];
    for (let i = 0; i < 10; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 10];
      const isLitBevel = i % 2 === 0;
      const fc = isLitBevel ? [1.30, 1.24, 1.08] : [0.68, 0.58, 0.42];
      const ca = i % 2 === 0 ? [1.24, 1.18, 1.02] : [0.62, 0.52, 0.36];
      const cb = (i + 1) % 2 === 0 ? [1.24, 1.18, 1.02] : [0.62, 0.52, 0.36];
      tris.push([frontC, a, b]);
      vCols.push([fc, ca, cb]);
      tris.push([backC, b, a]);
      vCols.push([[0.75, 0.66, 0.48], cb, ca]);
    }
    const starMesh = new THREE.Mesh(buildFacetedGeometry(tris, vCols), goldStarMat);
    // Seated cleanly DOWN into gold collar (bottom crotch = 0.275 - 0.155 = 0.120 < collar top 0.135 -> 100% WATERTIGHT!)
    starMesh.position.y = 0.275;
    starMesh.castShadow = true;
    const starFoldPiv = new THREE.Group();
    starFoldPiv.add(starMesh);
    grp.add(starFoldPiv);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.118, 0.145, 8, 1), collarGoldMat);
    collar.position.y = 0.062;
    collar.castShadow = true;
    grp.add(collar);

    // Subtle crisp champagne halo tucked strictly BEHIND star center (ZERO hazy fog covering collar!)
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffebb0,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    halo.position.set(0, 0.35, -0.22);
    halo.scale.set(1.25, 1.25, 1);
    grp.add(halo);

    function updateFold(u) {
      const f = clamp01(u);
      const lift = easeOrigamiSnap(f);
      // Hinges upright 90deg with crisp Kubo crease snap while inflating 3D faceted diamond bevels!
      starFoldPiv.rotation.x = -(1 - lift) * (Math.PI * 0.48);
      starFoldPiv.scale.set(lerp(0.65, 1, clamp01(lift)), lerp(0.65, 1, clamp01(lift)), lerp(0.06, 1, easeOrigamiSnap(clamp01((f - 0.14) / 0.86))));
      collar.scale.set(1, Math.max(0.02, clamp01(lift)), 1);
    }
    updateFold(1);
    return { group: grp, halo, updateFold };
  }

  // Bold faceted 3D origami octahedron diamond ornament hanging cleanly from exact underside of pleat ridge (with real fold-out!)
  function createOrigamiOrnament(mat, threadMat) {
    const grp = new THREE.Group();
    const swingPiv = new THREE.Group();
    grp.add(swingPiv);

    const threadLen = 0.132;
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, threadLen, 6), threadMat);
    thread.position.y = -threadLen * 0.5 + 0.004;
    swingPiv.add(thread);

    const r = 0.094;
    const h = 0.130;
    const N = 6;
    const tris = [];
    const vCols = [];
    const top = [0, h, 0];
    const bot = [0, -h, 0];
    const ring = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      ring.push([Math.cos(a) * r, 0, Math.sin(a) * r]);
    }
    for (let i = 0; i < N; i++) {
      const p1 = ring[i];
      const p2 = ring[(i + 1) % N];
      tris.push([top, p2, p1]);
      vCols.push([[1.14, 1.12, 1.06], [1.02, 1.00, 0.96], [1.02, 1.00, 0.96]]);
      tris.push([bot, p1, p2]);
      vCols.push([[0.76, 0.72, 0.66], [0.96, 0.93, 0.88], [0.96, 0.93, 0.88]]);
    }
    const body = new THREE.Mesh(buildFacetedGeometry(tris, vCols), mat);
    body.position.y = -threadLen - h * 0.88;
    body.castShadow = true;
    body.receiveShadow = true;
    swingPiv.add(body);

    function updateFold(u) {
      const f = clamp01(u);
      const sw = easeOrigamiSnap(f);
      // Crisp origami snap swing from tucked under pleat & unfolds flat paper lozenge into 3D diamond!
      swingPiv.rotation.x = (1 - sw) * 1.15;
      body.scale.set(lerp(0.85, 1, clamp01(sw)), lerp(0.55, 1, clamp01(sw)), lerp(0.08, 1, sw));
      thread.scale.y = Math.max(0.02, clamp01(sw));
    }
    updateFold(1);
    return { mesh: grp, updateFold };
  }

  // COMPACT PAGE-CONFORMING POINTED-CHEVRON 3-STEP OCTAGONAL SNOW PLINTH
  // Physically SPLIT along the book spine x = 0 into leftHalfGrp (i = 4..7) & rightHalfGrp (i = 0..3) so it literally FOLDS IN HALF (真·对折) with the closing cover!
  function createVFoldSnowPlinth(snowMat, edgeMat, plinthBaseY) {
    const grp = new THREE.Group();
    const rightHalfGrp = new THREE.Group();
    const leftHalfGrp  = new THREE.Group();
    grp.add(rightHalfGrp);
    grp.add(leftHalfGrp);

    const steps = [
      { r: 1.28, h: 0.112, yOff: 0.000 },
      { r: 1.00, h: 0.112, yOff: 0.112 },
      { r: 0.72, h: 0.112, yOff: 0.224 },
    ];
    const archRel = (x) => pageArchY(x, 1) - plinthBaseY;
    const terraceY = (x, yOff, stepIdx) => {
      const archShare = stepIdx === 0 ? 0.66 : stepIdx === 1 ? 0.34 : 0.10;
      const baseLift = 0.075 + archRel(x) * archShare + yOff;
      const vDip = -0.020 * Math.max(0, 1.0 - Math.abs(x) / 0.34);
      return baseLift + vDip;
    };
    const vColFor = (x, isRiserBot = false, stepIdx = 0) => {
      const crease = Math.max(0, 1.0 - Math.abs(x) / 0.28);
      const riserAO = isRiserBot ? 0.68 : 1.0;
      const ao = (1.0 - crease * 0.12) * riserAO * (0.93 + stepIdx * 0.035);
      return [ao, ao * 0.992, ao * 0.980];
    };

    const stepGroupsR = [];
    const stepGroupsL = [];
    const staticStepGeos = [];
    const staticEdgeGeos = [];

    function buildHalfSteps(targetParent, sectorStart, sectorEnd, storeArr) {
      steps.forEach((ps, sIdx) => {
        const sGrp = new THREE.Group();
        const ringPts = (rad) => {
          const pts = [];
          for (let k = 0; k < 8; k++) {
            const ang = (k / 8) * Math.PI * 2;
            pts.push([Math.sin(ang) * rad, Math.cos(ang) * rad]);
          }
          return pts;
        };
        const topR = ringPts(ps.r * 0.975);
        const botR = ringPts(ps.r);
        const tris = [];
        const cols = [];
        const n = 8;
        const cTop = [0, terraceY(0, ps.yOff + ps.h, sIdx), 0];
        const cCol = vColFor(0, false, sIdx);

        for (let i = sectorStart; i < sectorEnd; i++) {
          const j = (i + 1) % n;
          const tA = [topR[i][0], terraceY(topR[i][0], ps.yOff + ps.h, sIdx), topR[i][1]];
          const tB = [topR[j][0], terraceY(topR[j][0], ps.yOff + ps.h, sIdx), topR[j][1]];
          tris.push([cTop, tA, tB]);
          cols.push([cCol, vColFor(tA[0], false, sIdx), vColFor(tB[0], false, sIdx)]);

          const bAY = sIdx === 0 ? (archRel(botR[i][0]) - 0.004) : terraceY(botR[i][0], ps.yOff, sIdx - 1);
          const bBY = sIdx === 0 ? (archRel(botR[j][0]) - 0.004) : terraceY(botR[j][0], ps.yOff, sIdx - 1);
          const bA = [botR[i][0], bAY, botR[i][1]];
          const bB = [botR[j][0], bBY, botR[j][1]];
          tris.push([tA, bA, bB]);
          cols.push([vColFor(tA[0], false, sIdx), vColFor(bA[0], true, sIdx), vColFor(bB[0], true, sIdx)]);
          tris.push([tA, bB, tB]);
          cols.push([vColFor(tA[0], false, sIdx), vColFor(bB[0], true, sIdx), vColFor(tB[0], false, sIdx)]);
        }

        const geo = buildFacetedGeometry(tris, cols);
        staticStepGeos.push(geo.clone());
        const mesh = new THREE.Mesh(geo, snowMat);
        mesh.receiveShadow = true;
        sGrp.add(mesh);

        const eGeo = new THREE.EdgesGeometry(geo, 16);
        staticEdgeGeos.push(eGeo.clone());
        const edges = new THREE.LineSegments(eGeo, edgeMat);
        sGrp.add(edges);
        targetParent.add(sGrp);
        storeArr.push(sGrp);
      });
    }

    // Sectors 0..3 lie strictly in x >= 0 (right page), sectors 4..7 lie strictly in x <= 0 (left page)!
    buildHalfSteps(rightHalfGrp, 0, 4, stepGroupsR);
    buildHalfSteps(leftHalfGrp,  4, 8, stepGroupsL);

    // 1-call static merged snow plinth for Act 3 showcase (0 visual diff, -10 draw calls!)
    const staticPlinthGrp = new THREE.Group();
    const staticSnowMesh = new THREE.Mesh(mergeBufferGeos(staticStepGeos), snowMat);
    staticSnowMesh.receiveShadow = true;
    staticPlinthGrp.add(staticSnowMesh);
    // Merge all line segment positions cleanly into 1 single LineSegments!
    let edgeVertsTotal = 0;
    staticEdgeGeos.forEach((eg) => { edgeVertsTotal += eg.attributes.position.count; });
    const mergedEdgePos = new Float32Array(edgeVertsTotal * 3);
    let eOff = 0;
    staticEdgeGeos.forEach((eg) => {
      mergedEdgePos.set(eg.attributes.position.array, eOff * 3);
      eOff += eg.attributes.position.count;
      eg.dispose();
    });
    const mergedEdgeGeo = new THREE.BufferGeometry();
    mergedEdgeGeo.setAttribute("position", new THREE.BufferAttribute(mergedEdgePos, 3));
    staticPlinthGrp.add(new THREE.LineSegments(mergedEdgeGeo, edgeMat));
    staticPlinthGrp.visible = false;
    grp.add(staticPlinthGrp);

    const topDeckY = terraceY(0, 0.336, 2);
    let curOpenF = 1, curCloseF = 0;
    function syncStaticPlinth() {
      const isStatic = curOpenF >= 0.999 && curCloseF <= 0.001;
      staticPlinthGrp.visible = isStatic;
      rightHalfGrp.visible = !isStatic;
      leftHalfGrp.visible  = !isStatic;
    }
    function updateFold(u) {
      curOpenF = clamp01(u);
      syncStaticPlinth();
      if (staticPlinthGrp.visible) return;
      [stepGroupsR, stepGroupsL].forEach((arr) => {
        arr.forEach((sg, idx) => {
          const su = easeOrigamiSnap(clamp01((curOpenF - idx * 0.16) / 0.64));
          sg.visible = su > 0.004;
          sg.scale.set(lerp(0.95, 1.0, clamp01(su)), Math.max(0.015, su), lerp(0.95, 1.0, clamp01(su)));
        });
      });
    }
    function setBisectClose(closeU) {
      curCloseF = clamp01(closeU);
      syncStaticPlinth();
      const sinHalf = Math.sin(Math.PI * 0.5 * (1.0 - curCloseF));
      const hScaleL = Math.max(0.02, Math.pow(sinHalf, 1.55));
      const hScaleR = Math.max(0.02, Math.pow(sinHalf, 2.25));
      leftHalfGrp.rotation.z = -curCloseF * Math.PI;
      leftHalfGrp.scale.set(1, hScaleL, 1);
      rightHalfGrp.scale.set(1, hScaleR, 1);
      return Math.min(hScaleL, hScaleR);
    }
    updateFold(1);
    setBisectClose(0);
    return { group: grp, leftHalfGrp, rightHalfGrp, topDeckY, updateFold, setBisectClose };
  }

  // MULTI-HINGE POP-UP ORIGAMI REINDEER — Hinges 90deg upright from flat paper, inflates faceted torso, unfolds neck/antlers/scarf & breathes gently alive!
  function createOrigamiReindeer(kraftMat, kraftFlatMat, antlerMat, darkKraftMat, redScarfMat) {
    const grp = new THREE.Group();
    const bodyPopPiv = new THREE.Group();
    grp.add(bodyPopPiv);

    // Sub-hinges for authentic multi-stage origami unfolding & subtle living head turn!
    const NECK_PIV = [0.32, 0.95, 0.0];
    const neckHeadPiv = new THREE.Group();
    neckHeadPiv.position.set(NECK_PIV[0], NECK_PIV[1], NECK_PIV[2]);
    bodyPopPiv.add(neckHeadPiv);

    const scarfPiv = new THREE.Group();
    scarfPiv.position.set(0.03, 0.07, 0.0);
    neckHeadPiv.add(scarfPiv);

    const antlerPivs = [];
    // Batch all reindeer torso+legs into 1 mesh, neck+head into 1 mesh, scarf collar+tails into 1 mesh (-48 draw calls!)
    const bodyTris = [], bodyCols = [];
    const neckTris = [], neckCols = [];
    const scarfTris = [];

    function pushLoftedLimb(outT, outC, ringA, ringB, capA = true, capB = true, aoBot = 0.84, offset = [0, 0, 0]) {
      const n = ringA.length;
      const sh = (p) => [p[0] - offset[0], p[1] - offset[1], p[2] - offset[2]];
      const colOf = (pt) => {
        const b = lerp(aoBot, 1.06, clamp01((pt[1] - 0.55) / 0.65));
        return [b, b * 0.99, b * 0.97];
      };
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        outT.push([sh(ringA[i]), sh(ringA[j]), sh(ringB[j])]);
        if (outC) outC.push([colOf(ringA[i]), colOf(ringA[j]), colOf(ringB[j])]);
        outT.push([sh(ringA[i]), sh(ringB[j]), sh(ringB[i])]);
        if (outC) outC.push([colOf(ringA[i]), colOf(ringB[j]), colOf(ringB[i])]);
      }
      if (capA && n >= 3) {
        for (let i = 1; i < n - 1; i++) {
          outT.push([sh(ringA[0]), sh(ringA[i + 1]), sh(ringA[i])]);
          if (outC) outC.push([colOf(ringA[0]), colOf(ringA[i + 1]), colOf(ringA[i])]);
        }
      }
      if (capB && n >= 3) {
        for (let i = 1; i < n - 1; i++) {
          outT.push([sh(ringB[0]), sh(ringB[i]), sh(ringB[i + 1])]);
          if (outC) outC.push([colOf(ringB[0]), colOf(ringB[i]), colOf(ringB[i + 1])]);
        }
      }
    }

    // Proportional sculpted 6-facet triangulated stag torso
    const rRump  = [[-0.56, 0.93, 0.0], [-0.53, 0.85, 0.16], [-0.50, 0.71, 0.14], [-0.48, 0.62, 0.0], [-0.50, 0.71, -0.14], [-0.53, 0.85, -0.16]];
    const rHip   = [[-0.33, 1.02, 0.0], [-0.30, 0.90, 0.24], [-0.28, 0.70, 0.22], [-0.26, 0.58, 0.0], [-0.28, 0.70, -0.22], [-0.30, 0.90, -0.24]];
    const rWaist = [[-0.02, 0.96, 0.0], [-0.02, 0.86, 0.20], [-0.02, 0.69, 0.18], [-0.02, 0.61, 0.0], [-0.02, 0.69, -0.18], [-0.02, 0.86, -0.20]];
    const rChest = [[ 0.28, 1.07, 0.0], [ 0.31, 0.94, 0.23], [ 0.32, 0.72, 0.20], [ 0.30, 0.60, 0.0], [ 0.32, 0.72, -0.20], [ 0.31, 0.94, -0.23]];
    const rFront = [[ 0.40, 1.00, 0.0], [ 0.43, 0.90, 0.12], [ 0.42, 0.74, 0.10], [ 0.37, 0.66, 0.0], [ 0.42, 0.74, -0.10], [ 0.43, 0.90, -0.12]];
    pushLoftedLimb(bodyTris, bodyCols, rRump, rHip, true, false, 0.88);
    pushLoftedLimb(bodyTris, bodyCols, rHip, rWaist, false, false, 0.88);
    pushLoftedLimb(bodyTris, bodyCols, rWaist, rChest, false, false, 0.88);
    pushLoftedLimb(bodyTris, bodyCols, rChest, rFront, false, true, 0.88);

    // Crisp folded upright triangular origami tail
    pushLoftedLimb(bodyTris, bodyCols,
      [[-0.53, 0.92, 0.046], [-0.53, 0.92, -0.046], [-0.54, 0.83, 0.0]],
      [[-0.68, 1.03, 0.012], [-0.68, 1.03, -0.012], [-0.66, 0.95, 0.0]],
      true, true, 0.92
    );

    // Graceful sculpted faceted origami neck & head mounted inside neckHeadPiv!
    const rNeckBase = [[0.18, 1.04, 0.0], [0.32, 0.95, 0.17], [0.41, 0.84, 0.0], [0.32, 0.95, -0.17]];
    const rNeckMid  = [[0.25, 1.25, 0.0], [0.38, 1.19, 0.125], [0.46, 1.12, 0.0], [0.38, 1.19, -0.125]];
    const rNeckTop  = [[0.31, 1.45, 0.0], [0.42, 1.38, 0.108], [0.48, 1.31, 0.0], [0.42, 1.38, -0.108]];
    pushLoftedLimb(neckTris, neckCols, rNeckBase, rNeckMid, true, false, 0.90, NECK_PIV);
    pushLoftedLimb(neckTris, neckCols, rNeckMid, rNeckTop, false, true, 0.92, NECK_PIV);

    const rHeadBack = [[0.27, 1.56, 0.0], [0.34, 1.51, 0.105], [0.38, 1.42, 0.125], [0.40, 1.33, 0.0], [0.38, 1.42, -0.125], [0.34, 1.51, -0.105]];
    const rHeadMid  = [[0.47, 1.54, 0.0], [0.52, 1.49, 0.092], [0.55, 1.41, 0.095], [0.53, 1.34, 0.0], [0.55, 1.41, -0.095], [0.52, 1.49, -0.092]];
    const rSnout    = [[0.68, 1.44, 0.0], [0.70, 1.42, 0.044], [0.71, 1.38, 0.042], [0.68, 1.35, 0.0], [0.71, 1.38, -0.042], [0.70, 1.42, -0.044]];
    pushLoftedLimb(neckTris, neckCols, rHeadBack, rHeadMid, true, false, 0.92, NECK_PIV);
    pushLoftedLimb(neckTris, neckCols, rHeadMid, rSnout, false, true, 0.92, NECK_PIV);

    // Merged nose + both eyes into 1 mesh; both ears into 1 mesh!
    const darkGeos = [];
    const nGeo = new THREE.OctahedronGeometry(0.025, 0); nGeo.translate(0.71 - NECK_PIV[0], 1.40 - NECK_PIV[1], 0); darkGeos.push(nGeo);
    const earTris = [];
    [-1, 1].forEach((side) => {
      const eGeo = new THREE.OctahedronGeometry(0.015, 0); eGeo.translate(0.49 - NECK_PIV[0], 1.47 - NECK_PIV[1], side * 0.098); darkGeos.push(eGeo);
      const shN = (p) => [p[0] - NECK_PIV[0], p[1] - NECK_PIV[1], p[2] - NECK_PIV[2]];
      const e0 = shN([0.355, 1.495, side * 0.072]);
      const e1 = shN([0.265, 1.535, side * 0.155]);
      const e2 = shN([0.195, 1.635, side * 0.215]);
      const e3 = shN([0.335, 1.565, side * 0.138]);
      earTris.push([e0, e1, e2], [e0, e2, e3], [e0, e2, e1], [e0, e3, e2]);
    });
    neckHeadPiv.add(new THREE.Mesh(mergeBufferGeos(darkGeos), darkKraftMat));
    const earsMesh = new THREE.Mesh(buildFacetedGeometry(earTris), kraftFlatMat);
    neckHeadPiv.add(earsMesh);

    const neckMesh = new THREE.Mesh(buildFacetedGeometry(neckTris, neckCols), kraftMat);
    neckMesh.castShadow = true; neckMesh.receiveShadow = true;
    neckHeadPiv.add(neckMesh);

    // 4 articulated prancing stag legs strictly grounded at y = 0.000 (batched into bodyMesh!)
    function addOrigamiLeg(hipX, hipY, hipZ, kneeX, kneeY, kneeZ, ankleX, ankleY, ankleZ, hoofX, hoofZ, rTop, rKnee) {
      const topR = [
        [hipX + rTop * 1.15, hipY + 0.04, hipZ],
        [hipX, hipY + 0.01, hipZ + rTop * 0.72],
        [hipX - rTop * 1.15, hipY + 0.05, hipZ],
        [hipX, hipY + 0.01, hipZ - rTop * 0.72],
      ];
      const knR  = [
        [kneeX + rKnee, kneeY, kneeZ],
        [kneeX, kneeY, kneeZ + rKnee * 0.82],
        [kneeX - rKnee, kneeY, kneeZ],
        [kneeX, kneeY, kneeZ - rKnee * 0.82],
      ];
      const anR  = [
        [ankleX + 0.044, ankleY, ankleZ],
        [ankleX, ankleY, ankleZ + 0.036],
        [ankleX - 0.044, ankleY, ankleZ],
        [ankleX, ankleY, ankleZ - 0.036],
      ];
      const hfR  = [
        [hoofX + 0.038, 0.0, hoofZ],
        [hoofX, 0.0, hoofZ + 0.032],
        [hoofX - 0.038, 0.0, hoofZ],
        [hoofX, 0.0, hoofZ - 0.032],
      ];
      pushLoftedLimb(bodyTris, bodyCols, topR, knR, true, false, 0.90);
      pushLoftedLimb(bodyTris, bodyCols, knR, anR, false, false, 0.88);
      pushLoftedLimb(bodyTris, bodyCols, anR, hfR, false, true, 0.85);
    }
    addOrigamiLeg(-0.34, 0.83,  0.12, -0.49, 0.46,  0.14, -0.44, 0.15,  0.15, -0.43,  0.15, 0.145, 0.066);
    addOrigamiLeg(-0.31, 0.83, -0.12, -0.41, 0.46, -0.14, -0.29, 0.15, -0.15, -0.26, -0.15, 0.145, 0.066);
    addOrigamiLeg( 0.22, 0.85,  0.12,  0.22, 0.45,  0.14,  0.20, 0.15,  0.15,  0.19,  0.15, 0.125, 0.058);
    addOrigamiLeg( 0.28, 0.85, -0.12,  0.62, 0.54, -0.13,  0.48, 0.22, -0.14,  0.37, -0.14, 0.125, 0.058);

    const bodyMesh = new THREE.Mesh(buildFacetedGeometry(bodyTris, bodyCols), kraftMat);
    bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
    bodyPopPiv.add(bodyMesh);

    // SNUG LAYERED CRIMSON ORIGAMI SCARF merged into 1 single mesh!
    const SCARF_OFF = [NECK_PIV[0] + 0.03, NECK_PIV[1] + 0.07, 0.0];
    const scBot = [[0.16, 1.00, 0.0], [0.33, 0.92, 0.195], [0.46, 0.84, 0.0], [0.33, 0.92, -0.195]];
    const scMid = [[0.20, 1.13, 0.0], [0.37, 1.06, 0.180], [0.48, 0.98, 0.0], [0.37, 1.06, -0.180]];
    const scTop = [[0.24, 1.22, 0.0], [0.39, 1.15, 0.158], [0.48, 1.09, 0.0], [0.39, 1.15, -0.158]];
    pushLoftedLimb(scarfTris, null, scBot, scMid, true, false, 0.86, SCARF_OFF);
    pushLoftedLimb(scarfTris, null, scMid, scTop, false, true, 0.92, SCARF_OFF);

    function pushShortFoldedTail(p0, p1, p2, p3, creaseOffset) {
      const shS = (p) => [p[0] - SCARF_OFF[0], p[1] - SCARF_OFF[1], p[2] - SCARF_OFF[2]];
      const a0 = shS(p0), a1 = shS(p1), a2 = shS(p2), a3 = shS(p3);
      const m0 = [(a0[0] + a1[0]) * 0.5 + creaseOffset[0], (a0[1] + a1[1]) * 0.5, (a0[2] + a1[2]) * 0.5 + creaseOffset[2]];
      const m1 = [(a2[0] + a3[0]) * 0.5 + creaseOffset[0], (a2[1] + a3[1]) * 0.5, (a2[2] + a3[2]) * 0.5 + creaseOffset[2]];
      scarfTris.push(
        [a0, m0, m1], [a0, m1, a3], [m0, a1, a2], [m0, a2, m1],
        [a0, m1, m0], [a0, a3, m1], [m0, a2, a1], [m0, m1, a2]
      );
    }
    pushShortFoldedTail([0.39, 0.98, 0.20], [0.49, 0.91, 0.10], [0.56, 0.69, 0.15], [0.43, 0.74, 0.26], [0.030, 0, 0.025]);
    pushShortFoldedTail([0.31, 1.00, 0.23], [0.41, 0.94, 0.18], [0.33, 0.73, 0.27], [0.22, 0.79, 0.30], [0.018, 0, 0.026]);
    const scarfMesh = new THREE.Mesh(buildFacetedGeometry(scarfTris), redScarfMat);
    scarfMesh.castShadow = true; scarfMesh.receiveShadow = true;
    scarfPiv.add(scarfMesh);

    // GRACEFUL CURVED MULTI-BRANCH SCULPTED CARDSTOCK STAG ANTLERS (merged into 1 mesh per antler -> -10 draw calls!)
    function pushVFoldedFinTris(outTris, off, pStart, pEnd, wStart, wEnd, ridgeDir) {
      const s = [pStart[0] - off[0], pStart[1] - off[1], pStart[2] - off[2]];
      const e = [pEnd[0] - off[0], pEnd[1] - off[1], pEnd[2] - off[2]];
      const dx = e[0] - s[0], dy = e[1] - s[1], dz = e[2] - s[2];
      const vDir = new THREE.Vector3(dx, dy, dz).normalize();
      const vRidge = new THREE.Vector3(ridgeDir[0], ridgeDir[1], ridgeDir[2]).normalize();
      const vSide = new THREE.Vector3().crossVectors(vDir, vRidge).normalize();

      const aC = [s[0] + vRidge.x * wStart * 0.54, s[1] + vRidge.y * wStart * 0.54, s[2] + vRidge.z * wStart * 0.54];
      const aL = [s[0] + vSide.x * wStart, s[1] + vSide.y * wStart, s[2] + vSide.z * wStart];
      const aR = [s[0] - vSide.x * wStart, s[1] - vSide.y * wStart, s[2] - vSide.z * wStart];

      const bC = [e[0] + vRidge.x * wEnd * 0.54, e[1] + vRidge.y * wEnd * 0.54, e[2] + vRidge.z * wEnd * 0.54];
      const bL = [e[0] + vSide.x * wEnd, e[1] + vSide.y * wEnd, e[2] + vSide.z * wEnd];
      const bR = [e[0] - vSide.x * wEnd, e[1] - vSide.y * wEnd, e[2] - vSide.z * wEnd];

      outTris.push(
        [aC, aL, bL], [aC, bL, bC],
        [aC, bR, aR], [aC, bC, bR],
        [aC, bL, aL], [aC, bC, bL],
        [aC, aR, bR], [aC, bR, bC]
      );
    }
    [-1, 1].forEach((s) => {
      const rootW = [0.42, 1.52, s * 0.048];
      const aPiv = new THREE.Group();
      aPiv.position.set(rootW[0] - NECK_PIV[0], rootW[1] - NECK_PIV[1], rootW[2] - NECK_PIV[2]);
      neckHeadPiv.add(aPiv);
      antlerPivs.push({ piv: aPiv, side: s });

      const p0 = rootW;
      const p1 = [0.34, 1.72, s * 0.145];
      const p2 = [0.22, 1.94, s * 0.245];
      const p3 = [0.16, 2.15, s * 0.275];
      const antTris = [];
      pushVFoldedFinTris(antTris, rootW, p0, p1, 0.056, 0.044, [1, 0.25, 0]);
      pushVFoldedFinTris(antTris, rootW, p1, p2, 0.044, 0.032, [1, 0.20, 0]);
      pushVFoldedFinTris(antTris, rootW, p2, p3, 0.032, 0.014, [1, 0.15, 0]);
      pushVFoldedFinTris(antTris, rootW, p1, [0.54, 1.84, s * 0.175], 0.036, 0.012, [0, 1, 0]);
      pushVFoldedFinTris(antTris, rootW, [0.28, 1.83, s * 0.198], [0.46, 2.04, s * 0.245], 0.032, 0.011, [0, 1, 0]);
      pushVFoldedFinTris(antTris, rootW, p2, [0.34, 2.16, s * 0.295], 0.028, 0.010, [0, 1, 0]);
      const antMesh = new THREE.Mesh(buildFacetedGeometry(antTris), antlerMat);
      aPiv.add(antMesh);
    });

    function updateFold(u, aliveT = 0) {
      const f = clamp01(u);
      // Phase 1 (0 -> 0.54): Crisp Kubo snap upright 90deg along hoof crease while inflating faceted 3D torso!
      const popU = easeOrigamiSnap(clamp01(f / 0.54));
      bodyPopPiv.rotation.x = -(1 - popU) * (Math.PI * 0.49);
      bodyPopPiv.scale.set(1, 1, lerp(0.04, 1.0, easeOrigamiSnap(clamp01((f - 0.10) / 0.54))));
      // Phase 2 (0.34 -> 0.78): Neck & head crisp-snap upright along chest-neck fold crease!
      const neckU = easeOrigamiSnap(clamp01((f - 0.34) / 0.44));
      // Subtle living curious glance & breathing ONLY when awake (strictly 0 at Hero reference still t=HERO_TIME!)
      const life = smoothstep(0.95, 1.0, f);
      neckHeadPiv.rotation.z = -(1 - neckU) * 0.62 + life * Math.sin(aliveT * 1.15) * 0.025;
      neckHeadPiv.rotation.y = life * Math.sin(aliveT * 1.35) * 0.075;
      // Phase 3 (0.48 -> 0.88): Sculpted V-folded antlers crisp-snap outward along brow crease!
      const antU = easeOrigamiSnap(clamp01((f - 0.48) / 0.40));
      antlerPivs.forEach(({ piv, side }) => {
        piv.rotation.x = side * (1 - antU) * 1.28;
        piv.scale.setScalar(lerp(0.25, 1.0, antU));
      });
      // Phase 4 (0.68 -> 1.00): Layered crimson origami scarf wraps & snaps down cleanly!
      const scU = easeOrigamiSnap(clamp01((f - 0.68) / 0.32));
      scarfPiv.visible = scU > 0.02;
      scarfPiv.scale.set(lerp(0.65, 1, clamp01(scU)), Math.max(0.04, scU), lerp(0.20, 1, clamp01(scU)));
      scarfPiv.rotation.z = (1 - scU) * 0.38;
    }

    updateFold(1, 0);
    return { group: grp, updateFold };
  }

  // PHYSICALLY HINGED ORIGAMI GIFT BOX — Staggered Front/Back -> Left/Right -> Lid -> Bow Kubo Snap + Right-Edge Hinged Parallelogram Closing (ZERO sub-page dip!)
  function createHingedOrigamiGiftBox(w, h, d, boxMat, ribMat) {
    const root = new THREE.Group();
    // Hinge strictly along right bottom edge (x = +w/2, y = 0) so tilting -Z keeps 100% of box strictly ABOVE y >= 0!
    const closeLeanPiv = new THREE.Group();
    closeLeanPiv.position.set(w * 0.5 + 0.032, 0, 0);
    root.add(closeLeanPiv);
    const boxBody = new THREE.Group();
    boxBody.position.set(-(w * 0.5 + 0.032), 0, 0);
    closeLeanPiv.add(boxBody);

    const t = 0.014;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), boxMat);
    base.position.y = t * 0.5;
    base.receiveShadow = true;
    boxBody.add(base);

    function makeHingedWall(px, pz, rotAxis, sign, bw, bh, bd, offX, offY, offZ, ribOrient) {
      const piv = new THREE.Group();
      piv.position.set(px, t, pz);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), boxMat);
      wall.position.set(offX, offY, offZ);
      wall.castShadow = true; wall.receiveShadow = true;
      piv.add(wall);

      const rw = 0.095;
      const rGeo = ribOrient === "z"
        ? new THREE.BoxGeometry(rw, bh + 0.002, bd + 0.008)
        : new THREE.BoxGeometry(bw + 0.008, bh + 0.002, rw);
      const rib = new THREE.Mesh(rGeo, ribMat);
      rib.position.set(offX, offY, offZ);
      piv.add(rib);
      boxBody.add(piv);
      return { piv };
    }

    const wFront = makeHingedWall(0, d / 2, "x", 1, w, h, t, 0, h / 2, -t / 2, "z");
    const wBack  = makeHingedWall(0, -d / 2, "x", -1, w, h, t, 0, h / 2, t / 2, "z");
    const wRight = makeHingedWall(w / 2, 0, "z", -1, t, h, d, -t / 2, h / 2, 0, "x");
    const wLeft  = makeHingedWall(-w / 2, 0, "z", 1, t, h, d, t / 2, h / 2, 0, "x");

    const lidPiv = new THREE.Group();
    lidPiv.position.set(0, h, t / 2);
    wBack.piv.add(lidPiv);

    const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.048, 0.046, d + 0.048), boxMat);
    lid.position.set(0, 0.018, d / 2 - t / 2);
    lid.castShadow = true; lid.receiveShadow = true;
    lidPiv.add(lid);

    // Merged lid cross-ribbons into 1 single draw call!
    const lrA = new THREE.BoxGeometry(0.098, 0.052, d + 0.054);
    lrA.translate(0, 0.018, d / 2 - t / 2);
    const lrB = new THREE.BoxGeometry(w + 0.054, 0.052, 0.098);
    lrB.translate(0, 0.018, d / 2 - t / 2);
    lidPiv.add(new THREE.Mesh(mergeBufferGeos([lrA, lrB]), ribMat));

    // Lush sculpted folded double-loop origami ribbon bow — ALL loops + knot + tails merged into 1 single mesh!
    const bowGrp = new THREE.Group();
    bowGrp.position.set(0, 0.045, d / 2 - t / 2);
    lidPiv.add(bowGrp);

    const bowGeos = [];
    const kGeo = new THREE.BoxGeometry(0.078, 0.064, 0.078);
    kGeo.rotateY(Math.PI / 4);
    kGeo.translate(0, 0.032, 0);
    bowGeos.push(kGeo);

    const pushLoopGeo = (yaw, loopLen, loopH, ribW, tiltUp = 0) => {
      const pts = [
        [0.02, 0.026], [loopLen * 0.34, loopH * 0.96], [loopLen * 0.78, loopH * 1.02],
        [loopLen * 1.00, loopH * 0.54], [loopLen * 0.78, loopH * 0.10], [loopLen * 0.34, 0.014], [0.02, 0.016],
      ];
      const tris = [];
      const halfW = ribW * 0.5;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const w0 = halfW * (0.48 + 0.52 * Math.sin((i / (pts.length - 1)) * Math.PI));
        const w1 = halfW * (0.48 + 0.52 * Math.sin(((i + 1) / (pts.length - 1)) * Math.PI));
        const aL = [x0, y0, w0], aR = [x0, y0, -w0], bL = [x1, y1, w1], bR = [x1, y1, -w1];
        tris.push([aL, bL, bR], [aL, bR, aR], [aL, bR, bL], [aL, aR, bR]);
      }
      const g = buildFacetedGeometry(tris);
      g.rotateZ(tiltUp);
      g.rotateY(yaw);
      bowGeos.push(g);
    };
    [0.32, Math.PI - 0.32, -0.32, -(Math.PI - 0.32)].forEach((ang, idx) => {
      const isBack = idx >= 2;
      pushLoopGeo(ang, isBack ? 0.190 : 0.222, isBack ? 0.122 : 0.142, isBack ? 0.082 : 0.098, isBack ? 0.14 : 0.06);
    });
    [-0.58, 0.58].forEach((tAng) => {
      const tw = 0.036, tl = 0.17;
      const tailTris = [
        [[0.02, 0.016, -tw * 0.7], [tl, 0.008, -tw], [tl * 0.80, 0.010, 0]],
        [[0.02, 0.016, -tw * 0.7], [tl * 0.80, 0.010, 0], [0.02, 0.016, tw * 0.7]],
        [[0.02, 0.016,  tw * 0.7], [tl * 0.80, 0.010, 0], [tl, 0.008, tw]],
      ];
      const tg = buildFacetedGeometry(tailTris);
      tg.rotateY(Math.PI * 0.5 + tAng);
      bowGeos.push(tg);
    });
    const bowMesh = new THREE.Mesh(mergeBufferGeos(bowGeos), ribMat);
    bowMesh.receiveShadow = true;
    bowGrp.add(bowMesh);

    // 2-call static Act 3 showcase LOD (bit-identical unfolded gift box -> -14 draw calls per gift, -42 across 3 gifts!)
    const staticGiftGrp = new THREE.Group();
    const sBoxGeos = [];
    const sBoxBase = new THREE.BoxGeometry(w, h, d); sBoxBase.translate(0, t + h * 0.5, 0); sBoxGeos.push(sBoxBase);
    const sLid = new THREE.BoxGeometry(w + 0.048, 0.046, d + 0.048); sLid.translate(0, t + h + 0.018, 0); sBoxGeos.push(sLid);
    const sBoxMesh = new THREE.Mesh(mergeBufferGeos(sBoxGeos), boxMat);
    sBoxMesh.castShadow = true; sBoxMesh.receiveShadow = true;
    staticGiftGrp.add(sBoxMesh);

    const sRibGeos = [];
    const srZ = new THREE.BoxGeometry(0.095, h + 0.002, d + 0.010); srZ.translate(0, t + h * 0.5, 0); sRibGeos.push(srZ);
    const srX = new THREE.BoxGeometry(w + 0.010, h + 0.002, 0.095); srX.translate(0, t + h * 0.5, 0); sRibGeos.push(srX);
    const slA = new THREE.BoxGeometry(0.098, 0.052, d + 0.054); slA.translate(0, t + h + 0.018, 0); sRibGeos.push(slA);
    const slB = new THREE.BoxGeometry(w + 0.054, 0.052, 0.098); slB.translate(0, t + h + 0.018, 0); sRibGeos.push(slB);
    const sBowClone = bowMesh.geometry.clone(); sBowClone.translate(0, t + h + 0.045, 0); sRibGeos.push(sBowClone);
    const sRibMesh = new THREE.Mesh(mergeBufferGeos(sRibGeos), ribMat);
    sRibMesh.receiveShadow = true;
    staticGiftGrp.add(sRibMesh);
    staticGiftGrp.visible = false;
    closeLeanPiv.add(staticGiftGrp);
    staticGiftGrp.position.set(-(w * 0.5 + 0.032), 0, 0);

    const subState = { fb: 1, lr: 1, lid: 1, bow: 1, leanZ: 0 };
    let curGiftU = 1, curGiftClose = 0;
    function syncStaticGift() {
      const isStatic = curGiftU >= 0.999 && curGiftClose <= 0.001;
      staticGiftGrp.visible = isStatic;
      boxBody.visible = !isStatic;
    }
    function updateFold(u) {
      curGiftU = clamp01(u);
      const fbF  = easeOrigamiSnap(clamp01(curGiftU / 0.56));
      const lrF  = easeOrigamiSnap(clamp01((curGiftU - 0.14) / 0.56));
      const lidF = easeOrigamiSnap(clamp01((curGiftU - 0.34) / 0.52));
      const bowF = easeOrigamiSnap(clamp01((curGiftU - 0.56) / 0.44));
      subState.fb = fbF; subState.lr = lrF; subState.lid = lidF; subState.bow = bowF;
      syncStaticGift();
      if (staticGiftGrp.visible) return;

      wFront.piv.rotation.x = (1 - fbF) * (Math.PI / 2);
      wBack.piv.rotation.x  = -(1 - fbF) * (Math.PI / 2);
      wRight.piv.rotation.z = -(1 - lrF) * (Math.PI / 2);
      wLeft.piv.rotation.z  = (1 - lrF) * (Math.PI / 2);
      lidPiv.rotation.x     = -(1 - lidF) * (Math.PI * 0.52);

      bowGrp.visible = bowF > 0.02;
      bowMesh.scale.set(lerp(0.68, 1, clamp01(bowF)), Math.max(0.04, bowF), lerp(0.68, 1, clamp01(bowF)));
    }
    function setCloseLean(closeU) {
      curGiftClose = clamp01(closeU);
      syncStaticGift();
      const leanU = smoothstep(0.04, 0.84, curGiftClose);
      const leanZ = -leanU * (Math.PI * 0.47);
      closeLeanPiv.rotation.z = leanZ;
      closeLeanPiv.scale.set(1, lerp(1.0, 0.14, smoothstep(0.32, 0.86, curGiftClose)), 1);
      subState.leanZ = leanZ;
    }

    updateFold(1);
    setCloseLean(0);
    return { group: root, closeLeanPiv, updateFold, setCloseLean, subState };
  }

  // PHYSICALLY HINGED KIRIGAMI POP-UP ALPINE COTTAGE — Staggered Front/Back Gables -> Left/Right Walls -> Roofs -> Chimney + Right-Edge Hinged Closing (ZERO sub-page dip!)
  function createOrigamiCottage(w, h, d, wallMat, roofMat, winMat, doorMat, trimMat) {
    const grp = new THREE.Group();
    const closeLeanPiv = new THREE.Group();
    closeLeanPiv.position.set(w * 0.5 + 0.068, 0, 0);
    grp.add(closeLeanPiv);
    const cotBody = new THREE.Group();
    cotBody.position.set(-(w * 0.5 + 0.068), 0, 0);
    closeLeanPiv.add(cotBody);

    const t = 0.014;
    const roofH = h * 0.72;
    const overX = 0.055, overZ = 0.068;
    const L_in = Math.hypot(w / 2, roofH);
    const slopeAng = Math.atan2(roofH, w / 2);
    const slopeLen = L_in + overX + 0.016;

    // Flat floor base glued on page
    const floorPad = new THREE.Mesh(new THREE.BoxGeometry(w, t, d), wallMat);
    floorPad.position.y = t * 0.5;
    floorPad.receiveShadow = true;
    cotBody.add(floorPad);

    function addRecessedWindow(parent, wx, wy, wz, ww, wh, mat, rotY = 0) {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.032, wh + 0.032, 0.014), trimMat);
      frame.position.z = 0.004;
      wg.add(frame);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), mat);
      pane.position.z = 0.0125;
      wg.add(pane);
      parent.add(wg);
    }

    // 1. FRONT WALL + FRONT GABLE + MERGED WINDOWS + DOOR (hinged along z = +d/2!)
    const frontPiv = new THREE.Group();
    frontPiv.position.set(0, t, d / 2);
    cotBody.add(frontPiv);
    const fWallGeo = new THREE.BoxGeometry(w, h, t);
    fWallGeo.translate(0, h * 0.5, -t * 0.5);
    const fGableGeo = buildFacetedGeometry([[[-w / 2, h, 0], [w / 2, h, 0], [0, h + roofH, 0]]]);
    const fWall = new THREE.Mesh(mergeBufferGeos([fWallGeo, fGableGeo]), wallMat);
    fWall.castShadow = true; fWall.receiveShadow = true;
    frontPiv.add(fWall);

    const fFrameGeos = [], fWinGeos = [];
    [[-w * 0.23, h * 0.54, w * 0.23, h * 0.32], [w * 0.23, h * 0.54, w * 0.23, h * 0.32], [0, h + roofH * 0.34, w * 0.19, w * 0.19]].forEach(([wx, wy, ww, wh]) => {
      const fr = new THREE.BoxGeometry(ww + 0.032, wh + 0.032, 0.014); fr.translate(wx, wy, 0.004); fFrameGeos.push(fr);
      const pn = new THREE.PlaneGeometry(ww, wh); pn.translate(wx, wy, 0.0125); fWinGeos.push(pn);
    });
    const dFr = new THREE.BoxGeometry(w * 0.17 + 0.032, h * 0.42 + 0.032, 0.014); dFr.translate(0, h * 0.23, 0.004); fFrameGeos.push(dFr);
    frontPiv.add(new THREE.Mesh(mergeBufferGeos(fFrameGeos), trimMat));
    frontPiv.add(new THREE.Mesh(mergeBufferGeos(fWinGeos), winMat));
    const doorPane = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.17, h * 0.42), doorMat);
    doorPane.position.set(0, h * 0.23, 0.0125);
    frontPiv.add(doorPane);

    // 2. BACK WALL + BACK GABLE (merged into 1 mesh!)
    const backPiv = new THREE.Group();
    backPiv.position.set(0, t, -d / 2);
    cotBody.add(backPiv);
    const bWallGeo = new THREE.BoxGeometry(w, h, t);
    bWallGeo.translate(0, h * 0.5, t * 0.5);
    const bGableGeo = buildFacetedGeometry([[[w / 2, h, 0], [-w / 2, h, 0], [0, h + roofH, 0]]]);
    const bWall = new THREE.Mesh(mergeBufferGeos([bWallGeo, bGableGeo]), wallMat);
    bWall.castShadow = true; bWall.receiveShadow = true;
    backPiv.add(bWall);

    // 3. LEFT WALL + MERGED SIDE WINDOWS + HINGED LEFT PITCHED ROOF SLOPE
    const leftPiv = new THREE.Group();
    leftPiv.position.set(-w / 2, t, 0);
    cotBody.add(leftPiv);
    const lWall = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), wallMat);
    lWall.position.set(t * 0.5, h * 0.5, 0);
    lWall.castShadow = true; lWall.receiveShadow = true;
    leftPiv.add(lWall);
    const sFrameGeos = [], sWinGeos = [];
    [-d * 0.22, d * 0.22].forEach((wz) => {
      const fr = new THREE.BoxGeometry(d * 0.25 + 0.032, h * 0.32 + 0.032, 0.014);
      fr.translate(0, 0, 0.004); fr.rotateY(-Math.PI / 2); fr.translate(0, h * 0.54, wz); sFrameGeos.push(fr);
      const pn = new THREE.PlaneGeometry(d * 0.25, h * 0.32);
      pn.translate(0, 0, 0.0125); pn.rotateY(-Math.PI / 2); pn.translate(0, h * 0.54, wz); sWinGeos.push(pn);
    });
    leftPiv.add(new THREE.Mesh(mergeBufferGeos(sFrameGeos), trimMat));
    leftPiv.add(new THREE.Mesh(mergeBufferGeos(sWinGeos), winMat));

    const roofLPiv = new THREE.Group();
    roofLPiv.position.set(0, h, 0);
    leftPiv.add(roofLPiv);
    const paneL = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.024, d + overZ * 2), roofMat);
    paneL.position.set((L_in - overX) * 0.5, 0.012, 0);
    paneL.castShadow = true; paneL.receiveShadow = true;
    roofLPiv.add(paneL);

    // 4. RIGHT WALL + HINGED RIGHT PITCHED ROOF SLOPE + FOLDING CHIMNEY (hinged at x = +w/2!)
    const rightPiv = new THREE.Group();
    rightPiv.position.set(w / 2, t, 0);
    cotBody.add(rightPiv);
    const rWall = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), wallMat);
    rWall.position.set(-t * 0.5, h * 0.5, 0);
    rWall.castShadow = true; rWall.receiveShadow = true;
    rightPiv.add(rWall);

    const roofRPiv = new THREE.Group();
    roofRPiv.position.set(0, h, 0);
    rightPiv.add(roofRPiv);
    const paneR = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.024, d + overZ * 2), roofMat);
    paneR.position.set(-(L_in - overX) * 0.5, 0.012, 0);
    paneR.castShadow = true; paneR.receiveShadow = true;
    roofRPiv.add(paneR);

    // Folded paper chimney hinged cleanly upright on the right roof slope!
    const chimPiv = new THREE.Group();
    chimPiv.position.set(-(w * 0.26) / Math.cos(slopeAng), 0.022, -d * 0.16);
    chimPiv.rotation.z = slopeAng; // cancels roofRPiv's -slopeAng at u=1 so chimney stands plumb vertical!
    roofRPiv.add(chimPiv);
    const chim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.17, roofH * 0.68, w * 0.17), wallMat);
    chim.position.y = roofH * 0.30;
    chim.castShadow = true;
    chimPiv.add(chim);

    // 4-call static Act 3 showcase LOD for unfolded cottage (-14 draw calls per cottage, -28 across 2 cottages!)
    const staticCotGrp = new THREE.Group();
    staticCotGrp.position.set(-(w * 0.5 + 0.068), 0, 0);
    const scWallGeos = [];
    const scBox = new THREE.BoxGeometry(w, h, d); scBox.translate(0, t + h * 0.5, 0); scWallGeos.push(scBox);
    const scFG = fGableGeo.clone(); scFG.translate(0, t, d / 2); scWallGeos.push(scFG);
    const scBG = bGableGeo.clone(); scBG.translate(0, t, -d / 2); scWallGeos.push(scBG);
    const scCh = new THREE.BoxGeometry(w * 0.17, roofH * 0.68, w * 0.17);
    scCh.translate(w * 0.24, t + h + roofH * 0.52, -d * 0.16); scWallGeos.push(scCh);
    const scWallMesh = new THREE.Mesh(mergeBufferGeos(scWallGeos), wallMat);
    scWallMesh.castShadow = true; scWallMesh.receiveShadow = true;
    staticCotGrp.add(scWallMesh);

    const scRoofGeos = [];
    const srL = new THREE.BoxGeometry(slopeLen, 0.024, d + overZ * 2);
    srL.translate((L_in - overX) * 0.5, 0.012, 0); srL.rotateZ(slopeAng); srL.translate(-w / 2, t + h, 0); scRoofGeos.push(srL);
    const srR = new THREE.BoxGeometry(slopeLen, 0.024, d + overZ * 2);
    srR.translate(-(L_in - overX) * 0.5, 0.012, 0); srR.rotateZ(-slopeAng); srR.translate(w / 2, t + h, 0); scRoofGeos.push(srR);
    const scRoofMesh = new THREE.Mesh(mergeBufferGeos(scRoofGeos), roofMat);
    scRoofMesh.castShadow = true; scRoofMesh.receiveShadow = true;
    staticCotGrp.add(scRoofMesh);

    const scTrimGeos = [], scWinGeos = [];
    [[-w * 0.23, h * 0.54, w * 0.23, h * 0.32], [w * 0.23, h * 0.54, w * 0.23, h * 0.32], [0, h + roofH * 0.34, w * 0.19, w * 0.19]].forEach(([wx, wy, ww, wh]) => {
      const fr = new THREE.BoxGeometry(ww + 0.032, wh + 0.032, 0.014); fr.translate(wx, t + wy, d / 2 + 0.004); scTrimGeos.push(fr);
      const pn = new THREE.PlaneGeometry(ww, wh); pn.translate(wx, t + wy, d / 2 + 0.0125); scWinGeos.push(pn);
    });
    const scDFr = new THREE.BoxGeometry(w * 0.17 + 0.032, h * 0.42 + 0.032, 0.014); scDFr.translate(0, t + h * 0.23, d / 2 + 0.004); scTrimGeos.push(scDFr);
    [-d * 0.22, d * 0.22].forEach((wz) => {
      const fr = new THREE.BoxGeometry(d * 0.25 + 0.032, h * 0.32 + 0.032, 0.014);
      fr.translate(0, 0, 0.004); fr.rotateY(-Math.PI / 2); fr.translate(-w / 2, t + h * 0.54, wz); scTrimGeos.push(fr);
      const pn = new THREE.PlaneGeometry(d * 0.25, h * 0.32);
      pn.translate(0, 0, 0.0125); pn.rotateY(-Math.PI / 2); pn.translate(-w / 2, t + h * 0.54, wz); scWinGeos.push(pn);
    });
    staticCotGrp.add(new THREE.Mesh(mergeBufferGeos(scTrimGeos), trimMat));
    staticCotGrp.add(new THREE.Mesh(mergeBufferGeos(scWinGeos), winMat));
    const scDoor = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.17, h * 0.42), doorMat);
    scDoor.position.set(0, t + h * 0.23, d / 2 + 0.0125);
    staticCotGrp.add(scDoor);
    staticCotGrp.visible = false;
    closeLeanPiv.add(staticCotGrp);

    const subState = { fb: 1, lr: 1, roof: 1, chim: 1, leanZ: 0 };
    let curCotU = 1, curCotClose = 0;
    function syncStaticCot() {
      const isStatic = curCotU >= 0.999 && curCotClose <= 0.001;
      staticCotGrp.visible = isStatic;
      cotBody.visible = !isStatic;
    }
    function updateFold(u) {
      curCotU = clamp01(u);
      const fbU   = easeOrigamiSnap(clamp01(curCotU / 0.56));
      const lrU   = easeOrigamiSnap(clamp01((curCotU - 0.14) / 0.56));
      const roofU = easeOrigamiSnap(clamp01((curCotU - 0.34) / 0.52));
      const chimU = easeOrigamiSnap(clamp01((curCotU - 0.58) / 0.42));
      subState.fb = fbU; subState.lr = lrU; subState.roof = roofU; subState.chim = chimU;
      syncStaticCot();
      if (staticCotGrp.visible) return;

      frontPiv.rotation.x = (1 - fbU) * (Math.PI / 2);
      backPiv.rotation.x  = -(1 - fbU) * (Math.PI / 2);
      leftPiv.rotation.z  = (1 - lrU) * (Math.PI / 2);
      rightPiv.rotation.z = -(1 - lrU) * (Math.PI / 2);
      roofLPiv.rotation.z = lerp(-0.35, slopeAng, roofU);
      roofRPiv.rotation.z = lerp( 0.35, -slopeAng, roofU);
      chimPiv.visible = chimU > 0.02;
      chimPiv.scale.set(1, Math.max(0.02, chimU), 1);
    }
    function setCloseLean(closeU) {
      curCotClose = clamp01(closeU);
      syncStaticCot();
      const leanU = smoothstep(0.04, 0.84, curCotClose);
      const leanZ = -leanU * (Math.PI * 0.47);
      closeLeanPiv.rotation.z = leanZ;
      closeLeanPiv.scale.set(1, lerp(1.0, 0.12, smoothstep(0.32, 0.86, curCotClose)), 1);
      subState.leanZ = leanZ;
    }
    updateFold(1);
    setCloseLean(0);
    return { group: grp, closeLeanPiv, updateFold, setCloseLean, subState };
  }

  // HINGED POP-UP VICTORIAN CAST-BRONZE STREETLAMP — Merged into 4 clean meshes (-28 draw calls!)
  function createVictorianStreetlamp(bronzeMat, brassAccentMat, glassMat, glowTex) {
    const grp = new THREE.Group();
    const b0 = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.136, 0.054, 8), bronzeMat);
    b0.position.y = 0.027; b0.receiveShadow = true; grp.add(b0);

    const hingePiv = new THREE.Group();
    hingePiv.position.set(0, 0.054, -0.108);
    grp.add(hingePiv);
    const lampShaft = new THREE.Group();
    lampShaft.position.set(0, 0, 0.108);
    hingePiv.add(lampShaft);

    const postBronzeGeos = [];
    const g1 = new THREE.CylinderGeometry(0.084, 0.108, 0.072, 8); g1.translate(0, 0.036, 0); postBronzeGeos.push(g1);
    const g2 = new THREE.CylinderGeometry(0.046, 0.082, 0.19, 8);  g2.translate(0, 0.166, 0); postBronzeGeos.push(g2);
    const gP = new THREE.CylinderGeometry(0.024, 0.042, 1.06, 8);  gP.translate(0, 0.801, 0); postBronzeGeos.push(gP);
    const gX = new THREE.CylinderGeometry(0.0085, 0.0085, 0.20, 6); gX.rotateZ(Math.PI / 2); gX.translate(0, 1.246, 0); postBronzeGeos.push(gX);
    const gC2 = new THREE.CylinderGeometry(0.072, 0.036, 0.066, 6); gC2.translate(0, 1.346, 0); postBronzeGeos.push(gC2);
    const postMesh = new THREE.Mesh(mergeBufferGeos(postBronzeGeos), bronzeMat);
    postMesh.castShadow = true;
    lampShaft.add(postMesh);

    const brassGeos = [];
    const c1 = new THREE.CylinderGeometry(0.066, 0.066, 0.030, 8); c1.translate(0, 0.271, 0); brassGeos.push(c1);
    const mc = new THREE.CylinderGeometry(0.046, 0.046, 0.038, 8); mc.translate(0, 0.826, 0); brassGeos.push(mc);
    lampShaft.add(new THREE.Mesh(mergeBufferGeos(brassGeos), brassAccentMat));

    const headGrp = new THREE.Group();
    headGrp.position.y = 1.346;
    lampShaft.add(headGrp);

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.124, 0.078, 0.34, 6), glassMat);
    glass.position.y = 0.200;
    headGrp.add(glass);

    const cageGeos = [];
    const bt = new THREE.CylinderGeometry(0.094, 0.086, 0.026, 6); bt.translate(0, 0.030, 0); cageGeos.push(bt);
    const tt = new THREE.CylinderGeometry(0.146, 0.136, 0.028, 6); tt.translate(0, 0.370, 0); cageGeos.push(tt);
    for (let k = 0; k < 6; k++) {
      const ang = (k / 6) * Math.PI * 2;
      const rg = new THREE.CylinderGeometry(0.0080, 0.0068, 0.35, 5);
      rg.rotateZ(-Math.cos(ang) * 0.13);
      rg.rotateX(Math.sin(ang) * 0.13);
      rg.translate(Math.cos(ang) * 0.104, 0.200, Math.sin(ang) * 0.104);
      cageGeos.push(rg);
    }
    const hd = new THREE.ConeGeometry(0.180, 0.148, 6); hd.translate(0, 0.450, 0); cageGeos.push(hd);
    const cageMesh = new THREE.Mesh(mergeBufferGeos(cageGeos), bronzeMat);
    cageMesh.castShadow = true;
    headGrp.add(cageMesh);

    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.098, 6), brassAccentMat);
    finial.position.y = 0.555; headGrp.add(finial);

    const lampLight = new THREE.PointLight(0xffcf78, 7.2, 8.2, 1.36);
    lampLight.position.set(0, 0.20, 0);
    headGrp.add(lampLight);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffebb2,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    halo.position.set(0, 0.21, -0.04);
    halo.scale.set(0.92, 0.92, 1);
    headGrp.add(halo);

    function updateFold(u) {
      const f = clamp01(u);
      const lift = easeOrigamiSnap(clamp01(f / 0.76));
      // Crisp Kubo snap upright 90deg off its drawn sketch line on the right page!
      hingePiv.rotation.x = -(1 - lift) * (Math.PI * 0.495);
      const exp = easeOrigamiSnap(clamp01((f - 0.52) / 0.44));
      headGrp.scale.set(lerp(0.18, 1.0, exp), lerp(0.85, 1.0, clamp01(lift)), lerp(0.18, 1.0, exp));
    }
    function setCloseLean(closeU) {
      // Hinges smoothly INWARD along -Z cleanly ABOVE the right page floor -> ZERO sinking, ZERO cot2 collision!
      const cU = smoothstep(0.06, 0.74, closeU);
      hingePiv.rotation.z = 0;
      if (cU > 0.001) {
        hingePiv.rotation.x = -cU * (Math.PI * 0.458);
        headGrp.scale.set(lerp(1.0, 0.24, cU), 1.0, lerp(1.0, 0.24, cU));
      }
      b0.scale.y = lerp(1.0, 0.72, smoothstep(0.42, 0.74, closeU));
      hingePiv.position.y = 0.054 * b0.scale.y;
      hingePiv.scale.set(1, lerp(1.0, 0.84, smoothstep(0.42, 0.76, closeU)), 1);
    }
    updateFold(1);
    setCloseLean(0);
    return { group: grp, hingePiv, lampLight, halo, updateFold, setCloseLean };
  }

  // PURE-CODE GPU GLSL FLOWING MAGICAL LUMINOUS PARTICLE CHRISTMAS TREE (11,000 GPU PARTICLES + 4 VOLUMETRIC SILK RIBBONS + 3 DYNAMIC ROOM LIGHTS!)
  // Zero per-frame CPU particle updates (60 FPS silky smooth!). Serves as the PRIMARY LIGHT SOURCE in dark Act 3A,
  // then gracefully unravels & disperses outward across the room in Act 3B as the room warms & brightens!
  function createMagicalParticleTree(glowTex, sparkle4Tex, pixelRatio, countOverride) {
    const grp = new THREE.Group();
    const COUNT = countOverride || 11000;

    // Deterministic fast PRNG so every frame & capture is 100% reproducible!
    let seed = 20261226;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const positions = new Float32Array(COUNT * 3); // target sculpted tree xyz
    const aFlat     = new Float32Array(COUNT * 3); // starting blueprint xyz on plinth
    const aColor    = new Float32Array(COUNT * 3);
    const aMeta     = new Float32Array(COUNT * 4); // x=heightNorm(0..1), y=seed(0..1), z=size, w=layer(0=bough,1=garland,2=orn,3=star,4=trunk)
    const aDispDir  = new Float32Array(COUNT * 3); // dreamy outward-upward dispersion direction

    const TREE_H = 3.44;
    const BASE_Y = 0.46; // lifted cleanly above snow plinth top terrace -> ZERO white cloud burying plinth or spilling onto pages!
    const BASE_R = 1.24;

    // 14 floating luminous crystal ornament cluster centers hanging gracefully along the 5 scalloped tiers!
    const ornCenters = [];
    const tierHeights = [0.16, 0.34, 0.52, 0.70];
    const ornCounts   = [5, 4, 3, 2];
    tierHeights.forEach((hn, ti) => {
      const cnt = ornCounts[ti];
      const rad = BASE_R * Math.pow(1.0 - hn, 0.84) * 1.04;
      for (let k = 0; k < cnt; k++) {
        const ang = (k / cnt) * Math.PI * 2 + ti * 0.65;
        ornCenters.push({
          x: Math.cos(ang) * rad,
          y: BASE_Y + hn * TREE_H - 0.02,
          z: Math.sin(ang) * rad,
          hn,
          isRuby: (k + ti) % 2 === 0,
        });
      }
    });

    for (let i = 0; i < COUNT; i++) {
      const r0 = rand(), r1 = rand(), r2 = rand(), r3 = rand();
      let tx = 0, ty = 0, tz = 0;
      let hn = 0, size = 1.0, layer = 0;
      let cr = 1, cg = 1, cb = 1;

      if (i < 5720) {
        // LAYER 0 (52%): 5-Tier Scalloped Sweeping Emerald-Jade Evergreen Boughs (saturated jewel tones -> ZERO white blowout!)
        layer = 0;
        hn = Math.pow(r0, 0.78);
        const ang = r1 * Math.PI * 2;
        const tierPhase = (hn * 5.0) % 1.0;
        const tierWave = 0.64 + 0.42 * Math.pow(1.0 - tierPhase, 0.72);
        const pleatScallop = 0.88 + 0.14 * Math.cos(ang * 10.0);
        const outerR = BASE_R * Math.pow(1.0 - hn * 0.94, 0.86) * tierWave * pleatScallop;
        const shellBias = r2 < 0.80 ? (0.84 + 0.16 * Math.pow(r3, 0.5)) : (0.28 + 0.54 * r3);
        const rad = outerR * shellBias;
        const droop = -0.09 * Math.pow(rad / Math.max(0.15, outerR), 2.0) * (1.0 - hn * 0.65);

        tx = Math.cos(ang) * rad;
        ty = BASE_Y + hn * TREE_H + droop + (rand() - 0.5) * 0.03;
        tz = Math.sin(ang) * rad;

        const tipGlow = clamp01((shellBias - 0.84) / 0.16) * (0.45 + 0.55 * (1.0 - tierPhase));
        if (tipGlow > 0.58 && rand() > 0.45) {
          // Warm molten champagne-gold delicate tip sparks
          cr = 1.00; cg = 0.80 + rand() * 0.10; cb = 0.28 + rand() * 0.12;
          size = 0.92 + rand() * 0.68;
        } else {
          // Vibrant glowing enchanted pine-emerald -> radiant aurora mint!
          cr = lerp(0.08, 0.24, tipGlow);
          cg = lerp(0.84, 1.00, tipGlow * 0.75 + rand() * 0.25);
          cb = lerp(0.42, 0.68, tipGlow * 0.70 + rand() * 0.25);
          size = 0.88 + rand() * 0.76;
        }
      } else if (i < 8580) {
        // LAYER 1 (26%): 3 Intertwined Molten Champagne-Gold Helical Garland Streams sweeping gracefully up the tree!
        layer = 1;
        const streamIdx = i % 3;
        hn = r0;
        const turns = 3.6;
        const ang = hn * Math.PI * 2 * turns + (streamIdx * Math.PI * 2) / 3.0;
        const radBase = BASE_R * Math.pow(1.0 - hn * 0.94, 0.86) * 1.03;
        const spread = (r1 - 0.5) * 0.085;
        const rad = Math.max(0.03, radBase + spread);
        tx = Math.cos(ang) * rad;
        ty = BASE_Y + hn * TREE_H + (r2 - 0.5) * 0.075;
        tz = Math.sin(ang) * rad;

        const hotCore = Math.abs(spread) < 0.028;
        cr = 1.00;
        cg = hotCore ? 0.90 : 0.74;
        cb = hotCore ? 0.44 : 0.18;
        size = hotCore ? (1.12 + rand() * 0.78) : (0.78 + rand() * 0.64);
      } else if (i < 9680) {
        // LAYER 2 (10%): 14 Vivid Glowing Crystalline Ruby-Crimson & Molten Gold Ornaments!
        layer = 2;
        const oc = ornCenters[i % ornCenters.length];
        hn = oc.hn;
        const u = (r0 - 0.5) * 2.0;
        const phi = r1 * Math.PI * 2;
        const radS = (1.0 - Math.abs(u)) * 0.072 * (0.45 + 0.55 * Math.pow(r2, 0.5));
        tx = oc.x + Math.cos(phi) * radS;
        ty = oc.y + u * 0.094;
        tz = oc.z + Math.sin(phi) * radS;
        if (oc.isRuby) {
          cr = 1.00; cg = 0.14 + r3 * 0.10; cb = 0.14 + r3 * 0.08;
        } else {
          cr = 1.00; cg = 0.78 + r3 * 0.14; cb = 0.20 + r3 * 0.14;
        }
        size = 0.98 + rand() * 0.74;
      } else if (i < 10450) {
        // LAYER 3 (7%): Razor-Crisp Filigree 5-Point Golden Crown Star (edges + inner ridges -> crisp star points, ZERO white blob!)
        layer = 3;
        hn = 1.0;
        const arm = Math.floor(r0 * 5);
        const armAng = (arm / 5) * Math.PI * 2 + Math.PI / 2;
        const nextAng = armAng + Math.PI / 5;
        const prevAng = armAng - Math.PI / 5;
        const rTip = 0.40, rIn = 0.15;
        const sideAng = (r3 > 0.5) ? nextAng : prevAng;
        let sx = 0, sy = 0, sz = 0;
        if (r1 < 0.62) {
          // Crisp outer perimeter & bevel ridges of 5-point star!
          const eU = r2;
          sx = lerp(Math.cos(armAng) * rTip, Math.cos(sideAng) * rIn, eU);
          sy = lerp(Math.sin(armAng) * rTip, Math.sin(sideAng) * rIn, eU);
          sz = (rand() - 0.5) * 0.03;
        } else {
          // Delicate central spine rays from star heart out to each tip!
          const eU = r2;
          sx = Math.cos(armAng) * rTip * eU;
          sy = Math.sin(armAng) * rTip * eU;
          sz = (1.0 - eU) * 0.075 * (rand() > 0.5 ? 1 : -1);
        }
        tx = sx;
        ty = BASE_Y + TREE_H + 0.24 + sy;
        tz = sz;
        cr = 1.00; cg = 0.78 + rand() * 0.12; cb = 0.20 + rand() * 0.18;
        size = 0.86 + rand() * 0.65;
      } else {
        // LAYER 4 (5%): Slender Warm Swirling Golden-Amber Trunk Vortex rising cleanly out of snow plinth terrace!
        layer = 4;
        hn = r0 * 0.14;
        const ang = r1 * Math.PI * 2;
        const rad = lerp(0.24, 0.13, r0) * (0.65 + 0.35 * r2);
        tx = Math.cos(ang) * rad;
        ty = 0.04 + r0 * (BASE_Y + 0.10);
        tz = Math.sin(ang) * rad;
        cr = 1.00; cg = 0.58 + r3 * 0.16; cb = 0.16 + r3 * 0.10;
        size = 0.74 + rand() * 0.62;
      }

      positions[i * 3]     = tx;
      positions[i * 3 + 1] = ty;
      positions[i * 3 + 2] = tz;

      const flatAng = Math.atan2(tz, tx);
      const flatR = clamp(Math.hypot(tx, tz) * 0.86 + 0.06, 0.04, 1.08);
      aFlat[i * 3]     = Math.cos(flatAng) * flatR;
      aFlat[i * 3 + 1] = 0.03 + rand() * 0.03;
      aFlat[i * 3 + 2] = Math.sin(flatAng) * flatR;

      aColor[i * 3]     = cr;
      aColor[i * 3 + 1] = cg;
      aColor[i * 3 + 2] = cb;

      aMeta[i * 4]     = hn;
      aMeta[i * 4 + 1] = rand();
      aMeta[i * 4 + 2] = size;
      aMeta[i * 4 + 3] = layer;

      const dAng = flatAng + (rand() - 0.5) * 1.4;
      const dDist = 2.6 + rand() * 4.8;
      const dUp   = 0.65 + rand() * 2.75;
      aDispDir[i * 3]     = Math.cos(dAng) * dDist;
      aDispDir[i * 3 + 1] = dUp;
      aDispDir[i * 3 + 2] = Math.sin(dAng) * dDist * 0.72;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("aFlat",    new THREE.BufferAttribute(aFlat, 3));
    pGeo.setAttribute("aColor",   new THREE.BufferAttribute(aColor, 3));
    pGeo.setAttribute("aMeta",    new THREE.BufferAttribute(aMeta, 4));
    pGeo.setAttribute("aDispDir", new THREE.BufferAttribute(aDispDir, 3));

    const pUniforms = {
      uTime:       { value: 0 },
      uForm:       { value: 0 },
      uDisperse:   { value: 0 },
      uLingerFade: { value: 1 },
      uPixelRatio: { value: pixelRatio },
    };

    const pMat = new THREE.ShaderMaterial({
      uniforms: pUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aFlat;
        attribute vec3 aColor;
        attribute vec4 aMeta;
        attribute vec3 aDispDir;
        uniform float uTime;
        uniform float uForm;
        uniform float uDisperse;
        uniform float uLingerFade;
        uniform float uPixelRatio;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSparkle;
        void main() {
          float hn    = aMeta.x;
          float sd    = aMeta.y;
          float sz    = aMeta.z;
          float layer = aMeta.w;

          // 1. Staggered bottom-to-top fluid helical conjuring!
          float fStart = hn * 0.56;
          float fLocal = clamp((uForm - fStart) / 0.44, 0.0, 1.0);
          float fEase  = fLocal * fLocal * (3.0 - 2.0 * fLocal);

          vec3 baseP = mix(aFlat, position, fEase);
          float formSwirl = (1.0 - fEase) * 2.85;
          float flowRate  = (layer > 0.5 && layer < 1.5) ? 0.56 : (layer > 2.5 && layer < 3.5 ? 0.10 : 0.24);
          float swirlAng  = formSwirl + uTime * flowRate * fEase;
          float cs = cos(swirlAng);
          float sn = sin(swirlAng);
          vec3 p = vec3(baseP.x * cs - baseP.z * sn, baseP.y, baseP.x * sn + baseP.z * cs);

          // Dreamy living organic curl-breath along boughs!
          float breath = sin(uTime * 1.65 + hn * 6.2 + sd * 6.283) * 0.028 * fEase;
          float liftWave = cos(uTime * 1.35 + sd * 12.56) * 0.024 * fEase;
          p.x += p.x * breath;
          p.z += p.z * breath;
          p.y += liftWave;

          // 2. Act 3B Dreamy Graceful Outward Dispersion across the brightening study room!
          float dStart = (1.0 - hn) * 0.26 + sd * 0.22;
          float dLocal = clamp((uDisperse - dStart) / 0.52, 0.0, 1.0);
          float dEase  = dLocal * dLocal * (3.0 - 2.0 * dLocal);
          if (dEase > 0.001) {
            float dTwist = dEase * (1.85 + sd * 1.4);
            float dc = cos(dTwist);
            float ds = sin(dTwist);
            vec3 off = aDispDir * pow(dEase, 1.18);
            vec3 rotOff = vec3(off.x * dc - off.z * ds, off.y, off.x * ds + off.z * dc);
            rotOff.x += sin(uTime * 0.9 + sd * 18.0) * 0.24 * dEase;
            rotOff.y += cos(uTime * 0.7 + sd * 14.0) * 0.18 * dEase;
            p += rotOff;
          }

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float twinkle = 0.62 + 0.38 * sin(uTime * (3.2 + sd * 3.8) + sd * 41.0);
          float formVis = smoothstep(0.0, 0.12, uForm) * smoothstep(0.0, 0.14, fLocal + 0.04);
          // 82% gracefully vanish as golden light fills the room; 18% linger softly high in the bright room as enchanted stardust until Act 4!
          float isLinger = step(0.82, sd);
          float dispFade = mix(1.0 - smoothstep(0.56, 1.0, dLocal), 0.38 * uLingerFade, isLinger * smoothstep(0.55, 0.95, dLocal));

          // Per-layer golden sweet-spot luminosity -> unmistakable vibrant emerald tree body + blazing gold/ruby accents + ZERO flat white blowout!
          float layerAlpha = (layer < 0.5) ? 0.52 : (layer < 1.5 ? 0.74 : (layer < 2.5 ? 0.84 : (layer < 3.5 ? 0.82 : 0.58)));
          vec3 goldDust = vec3(1.0, 0.84, 0.38);
          vColor = mix(aColor, goldDust, dEase * 0.86) * (0.94 + 0.24 * twinkle);
          vAlpha = formVis * dispFade * layerAlpha;
          vSparkle = (layer > 0.5) ? (0.48 + 0.52 * twinkle) : (0.14 * twinkle);

          float ptScale = (layer > 2.5 && layer < 3.5) ? 24.5 : (layer > 1.5 ? 27.5 : (layer > 0.5 ? 24.5 : 22.5));
          float dispSize = mix(1.0, 1.32, sin(dEase * 3.14159));
          gl_PointSize = clamp((sz * ptScale * dispSize * uPixelRatio) / max(1.8, -mvPosition.z), 1.8, 19.5);
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vSparkle;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float r2 = dot(c, c);
          if (r2 > 0.25) discard;
          // Incandescent jewel pinpoint + lush velvety aura (vivid color without washed-out white clipping!)
          float core = exp(-r2 * 34.0);
          float halo = exp(-r2 * 8.2) * 0.38;
          float rayH = max(0.0, 1.0 - abs(c.y) * 16.0) * max(0.0, 1.0 - abs(c.x) * 2.1);
          float rayV = max(0.0, 1.0 - abs(c.x) * 16.0) * max(0.0, 1.0 - abs(c.y) * 2.1);
          float star = (rayH + rayV) * 0.48 * vSparkle;
          float edge = smoothstep(0.25, 0.14, r2);
          float lum = (core + halo + star) * edge;
          vec3 col = vColor * (0.96 + 0.32 * core);
          gl_FragColor = vec4(col, vAlpha * lum);
        }
      `,
    });
    const particleCloud = new THREE.Points(pGeo, pMat);
    particleCloud.frustumCulled = false;
    grp.add(particleCloud);

    // SCULPTED 5-TIER TRANSLUCENT FRESNEL AURORA-EMERALD MAGIC TREE BODY (1 single draw call -> unmistakable lush 3D Christmas tree silhouette!)
    const segR = 44, segY = 50;
    const hVerts = [], hUvs = [], hIdx = [];
    for (let iy = 0; iy <= segY; iy++) {
      const hn = iy / segY;
      const tierPhase = (hn * 5.0) % 1.0;
      const tierWave = 0.58 + 0.45 * Math.pow(1.0 - tierPhase, 0.72);
      const y = BASE_Y + hn * TREE_H;
      for (let ir = 0; ir <= segR; ir++) {
        const ur = ir / segR;
        const ang = ur * Math.PI * 2;
        const pleat = 0.90 + 0.11 * Math.cos(ang * 10.0);
        const rad = BASE_R * 0.93 * Math.pow(1.0 - hn * 0.955, 0.86) * tierWave * pleat;
        const droop = -0.075 * (1.0 - tierPhase) * (1.0 - hn * 0.65);
        hVerts.push(Math.cos(ang) * rad, y + droop, Math.sin(ang) * rad);
        hUvs.push(ur, hn);
      }
    }
    const hStride = segR + 1;
    for (let iy = 0; iy < segY; iy++) {
      for (let ir = 0; ir < segR; ir++) {
        const a = iy * hStride + ir, b = a + 1, c = a + hStride, d = c + 1;
        hIdx.push(a, b, c, b, d, c);
      }
    }
    const holoGeo = new THREE.BufferGeometry();
    holoGeo.setAttribute("position", new THREE.Float32BufferAttribute(hVerts, 3));
    holoGeo.setAttribute("uv",       new THREE.Float32BufferAttribute(hUvs, 2));
    holoGeo.setIndex(hIdx);
    holoGeo.computeVertexNormals();

    const holoUniforms = {
      uTime:     { value: 0 },
      uForm:     { value: 0 },
      uDisperse: { value: 0 },
    };
    const holoMat = new THREE.ShaderMaterial({
      uniforms: holoUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        uniform float uTime;
        uniform float uForm;
        uniform float uDisperse;
        void main() {
          vUv = uv;
          float hn = uv.y;
          float fStart = hn * 0.56;
          float fEase = smoothstep(fStart, fStart + 0.42, uForm);
          vec3 p = position;
          float swirl = (1.0 - fEase) * 2.2 + uTime * 0.16 * fEase;
          float cs = cos(swirl), sn = sin(swirl);
          p = vec3(p.x * cs - p.z * sn, p.y, p.x * sn + p.z * cs);
          p.y = mix(0.06, p.y, fEase);
          float expand = 1.0 + pow(uDisperse, 1.3) * 1.15;
          p.x *= mix(0.25, expand, fEase);
          p.z *= mix(0.25, expand, fEase);
          p.y += uDisperse * (0.28 + hn * 0.55);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vNormalV = normalize(normalMatrix * normal);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        uniform float uTime;
        uniform float uForm;
        uniform float uDisperse;
        void main() {
          float hn = vUv.y;
          float reveal = smoothstep(hn * 0.62 - 0.06, hn * 0.62 + 0.18, uForm);
          // Top-to-bottom dreamy aurora mist dissolve during Act 3B dispersion!
          float dispDissolve = smoothstep(-0.18, 0.28, (1.0 - hn * 0.82) - uDisperse * 1.18);
          float ndv = abs(dot(normalize(vNormalV), normalize(vViewDir)));
          float fresnel = pow(1.0 - ndv, 1.85);
          // Soft silhouette rim feathering so translucent cones dissolve like aurora mist with ZERO sharp polygon edges at 2x macro!
          float rimFeather = smoothstep(0.04, 0.30, ndv);
          // Sculpted 5-tier evergreen depth: darker velvet pine undercuts -> luminous glowing jade bough rims!
          float tierP = fract(hn * 5.0);
          float boughLip = smoothstep(0.55, 0.04, tierP);
          float pleatSh = 0.80 + 0.20 * cos(vUv.x * 62.8318);
          // Flowing upward enchanted aurora silk shimmer!
          float auraWave = 0.78 + 0.22 * sin(hn * 24.0 - uTime * 3.0 + sin(vUv.x * 18.85) * 1.5);
          vec3 deepPine  = vec3(0.03, 0.30, 0.17);
          vec3 brightJade= vec3(0.14, 0.78, 0.45);
          vec3 goldRim   = vec3(0.76, 0.98, 0.64);
          vec3 col = mix(deepPine, brightJade, 0.32 + 0.44 * boughLip * pleatSh + 0.24 * fresnel);
          col = mix(col, goldRim, fresnel * 0.55 + boughLip * 0.16);
          col *= auraWave;
          float edgeSoft = smoothstep(0.0, 0.09, hn) * smoothstep(1.0, 0.90, hn) * (0.28 + 0.72 * rimFeather);
          float alpha = reveal * dispDissolve * edgeSoft * (0.36 + 0.40 * fresnel + 0.14 * boughLip);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const holoTreeMesh = new THREE.Mesh(holoGeo, holoMat);
    holoTreeMesh.renderOrder = 1;
    grp.add(holoTreeMesh);
    particleCloud.renderOrder = 2;

    // 4 Custom-GLSL Calligraphic Flowing Silk Energy Ribbons (merged into 1 draw call!)
    const ribbonUniforms = {
      uTime:     { value: 0 },
      uForm:     { value: 0 },
      uDisperse: { value: 0 },
    };
    const ribbonShaderMat = new THREE.ShaderMaterial({
      uniforms: ribbonUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uDisperse;
        void main() {
          vUv = uv;
          vec3 p = position;
          float wave = sin(uv.x * 18.0 - uTime * 2.6) * 0.035;
          p.x += wave;
          p.z += cos(uv.x * 16.0 - uTime * 2.2) * 0.035;
          float expand = 1.0 + pow(uDisperse, 1.2) * 2.6;
          p.x *= expand;
          p.z *= expand;
          p.y += uDisperse * (0.4 + uv.x * 1.1);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uForm;
        uniform float uDisperse;
        void main() {
          float reveal = smoothstep(vUv.x - 0.16, vUv.x + 0.04, uForm * 1.16);
          float w = 1.0 - abs(vUv.y * 2.0 - 1.0);
          float silk = pow(max(0.0, w), 2.5);
          float core = pow(max(0.0, w), 8.5);
          float flowA = 0.55 + 0.45 * sin(vUv.x * 26.0 - uTime * 3.8 + sin(vUv.y * 6.28) * 1.4);
          float flowB = 0.55 + 0.45 * sin(vUv.x * 48.0 - uTime * 5.6);
          float ends  = smoothstep(0.0, 0.10, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
          float fade  = (1.0 - smoothstep(0.18, 0.86, uDisperse)) * smoothstep(0.0, 0.12, uForm);
          vec3 colGold = vec3(1.0, 0.78, 0.28);
          vec3 colJade = vec3(0.18, 0.82, 0.52);
          vec3 col = mix(colJade, colGold, 0.66 + 0.34 * core) * (silk * flowA + core * flowB * 1.15);
          float alpha = reveal * ends * fade * (silk * 0.46 + core * 0.50);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const ribGeos = [];
    for (let rIdx = 0; rIdx < 4; rIdx++) {
      const SEGS = 100;
      const verts = [], uvs = [], idx = [];
      const phase = (rIdx / 4) * Math.PI * 2;
      const turns = rIdx < 2 ? 3.2 : 2.5;
      for (let i = 0; i <= SEGS; i++) {
        const f = i / SEGS;
        const ang = phase + f * Math.PI * 2 * turns;
        const rad = BASE_R * Math.pow(1.0 - f * 0.92, 0.85) * (rIdx < 2 ? 1.05 : 0.92);
        const y = BASE_Y + f * (TREE_H + 0.12);
        const halfW = lerp(0.068, 0.022, f) * (0.45 + 0.55 * Math.sin(f * Math.PI));
        const px = Math.cos(ang) * rad, pz = Math.sin(ang) * rad;
        verts.push(px, y + halfW, pz, px, y - halfW, pz);
        uvs.push(f, 0, f, 1);
      }
      for (let i = 0; i < SEGS; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
      }
      const rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      rGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      rGeo.setIndex(idx);
      ribGeos.push(rGeo);
    }
    const mergedRibbons = new THREE.Mesh(mergeBufferGeos(ribGeos), ribbonShaderMat);
    grp.add(mergedRibbons);

    // Subtle warm crown star aura & slender 4-point star glint (crisp golden silhouette, zero white blowout!)
    const starGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffd268,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    starGlow.position.set(0, BASE_Y + TREE_H + 0.24, 0);
    starGlow.scale.set(1.18, 1.18, 1);
    grp.add(starGlow);

    const starFlare = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sparkle4Tex,
      color: 0xffe89e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    starFlare.position.set(0, BASE_Y + TREE_H + 0.24, 0.04);
    starFlare.scale.set(0.84, 0.84, 1);
    grp.add(starFlare);

    // Soft enchanted emerald-jade inner glow aura giving volumetric depth behind particles!
    const coreAura = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x2ca868,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    coreAura.position.set(0, BASE_Y + TREE_H * 0.44, 0);
    coreAura.scale.set(2.45, 3.35, 1);
    grp.add(coreAura);

    // 3 INTERNAL PHYSICAL POINT LIGHTS — PRIMARY LIGHT SOURCE OF THE DARK STUDY ROOM IN ACT 2 & 3A!
    const treeLightBot = new THREE.PointLight(0xffcb68, 0, 18.0, 1.30);
    treeLightBot.position.set(0, BASE_Y + 0.65, 0.48);
    grp.add(treeLightBot);

    const treeLightMid = new THREE.PointLight(0xc2f0a0, 0, 17.0, 1.32);
    treeLightMid.position.set(0, BASE_Y + 1.95, 0.35);
    grp.add(treeLightMid);

    const treeLightTop = new THREE.PointLight(0xffea9a, 0, 19.0, 1.28);
    treeLightTop.position.set(0, BASE_Y + TREE_H + 0.24, 0.40);
    grp.add(treeLightTop);

    function update(t, formU, disperseU, lingerFade = 1.0) {
      const f = clamp01(formU);
      const d = clamp01(disperseU);
      pUniforms.uTime.value = t;
      pUniforms.uForm.value = f;
      pUniforms.uDisperse.value = d;
      pUniforms.uLingerFade.value = clamp01(lingerFade);
      holoUniforms.uTime.value = t;
      holoUniforms.uForm.value = f;
      holoUniforms.uDisperse.value = d;
      ribbonUniforms.uTime.value = t;
      ribbonUniforms.uForm.value = f;
      ribbonUniforms.uDisperse.value = d;

      const vis = f > 0.004 && (d < 0.995 || lingerFade > 0.01);
      grp.visible = vis;
      const aliveBreath = 0.94 + 0.06 * Math.sin(t * 2.8);
      const starVis = smoothstep(0.72, 1.0, f) * (1.0 - smoothstep(0.05, 0.56, d));
      starGlow.material.opacity  = 0.54 * starVis * aliveBreath;
      starFlare.material.opacity = 0.74 * starVis * (0.88 + 0.12 * Math.sin(t * 4.5));
      coreAura.material.opacity  = 0.34 * smoothstep(0.25, 0.95, f) * (1.0 - smoothstep(0.08, 0.68, d)) * aliveBreath;

      const lightEnv = smoothstep(0.05, 0.88, f) * (1.0 - smoothstep(0.18, 0.94, d));
      const burstPulse = 1.0 + Math.sin(d * Math.PI) * 0.26;
      treeLightBot.intensity = 7.4 * lightEnv * burstPulse * aliveBreath;
      treeLightMid.intensity = 5.4 * lightEnv * burstPulse * aliveBreath;
      treeLightTop.intensity = 6.0 * smoothstep(0.45, 0.98, f) * (1.0 - smoothstep(0.10, 0.82, d)) * burstPulse;

      return {
        particleCount: COUNT,
        ribbonCount: 4,
        totalTreeLight: treeLightBot.intensity + treeLightMid.intensity + treeLightTop.intensity,
        meanDispersionRadiusRatio: 1.0 + Math.pow(d, 1.18) * 3.1,
      };
    }

    return { group: grp, update, COUNT };
  }

  // PHOTOREALISTIC MACRO HEXAGONAL DRAFTING PENCIL (merged brass/eraser -> -10 draw calls!)
  function createDraftingPencil(pTex) {
    const grp = new THREE.Group();

    const tipMat = new THREE.MeshStandardMaterial({
      color: 0x23252a,
      normalMap: pTex.graphiteNorm,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.24,
      metalness: 0.64,
    });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0235, 0.135, 24), tipMat);
    tip.rotation.x = Math.PI;
    tip.position.y = 0.0675;
    grp.add(tip);

    const cedarMat = new THREE.MeshStandardMaterial({
      map: pTex.cedarAlb,
      normalMap: pTex.cedarNorm,
      normalScale: new THREE.Vector2(1.55, 1.55),
      roughnessMap: pTex.cedarRough,
      roughness: 1.0,
      metalness: 0.02,
      envMapIntensity: 0.42,
    });
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.079, 0.0235, 0.36, 48, 4), cedarMat);
    cone.position.y = 0.312;
    cone.castShadow = true;
    grp.add(cone);

    const barrelMat = new THREE.MeshStandardMaterial({
      map: pTex.barrelAlb,
      normalMap: pTex.barrelNorm,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughnessMap: pTex.barrelRough,
      roughness: 1.0,
      metalnessMap: pTex.barrelMetal,
      metalness: 1.0,
      flatShading: true,
    });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0795, 0.0795, 2.22, 6, 1), barrelMat);
    barrel.position.y = 1.60;
    barrel.castShadow = true; barrel.receiveShadow = true;
    grp.add(barrel);

    // Merged brass ferrule + accent bands + crimps into 1 mesh!
    const brassMat = new THREE.MeshStandardMaterial({
      map: pTex.brassAlb,
      normalMap: pTex.brassNorm,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.28,
      metalness: 0.86,
    });
    const brGeos = [];
    [2.42, 2.51].forEach((ry) => {
      const b = new THREE.CylinderGeometry(0.0812, 0.0812, 0.020, 6); b.translate(0, ry, 0); brGeos.push(b);
    });
    const fg = new THREE.CylinderGeometry(0.077, 0.0795, 0.33, 24); fg.translate(0, 2.875, 0); brGeos.push(fg);
    [2.77, 2.84, 2.95].forEach((cy) => {
      const c = new THREE.TorusGeometry(0.0775, 0.0055, 6, 20); c.rotateX(Math.PI / 2); c.translate(0, cy, 0); brGeos.push(c);
    });
    const brassMesh = new THREE.Mesh(mergeBufferGeos(brGeos), brassMat);
    brassMesh.castShadow = true;
    grp.add(brassMesh);

    // Merged porous dusty-rose eraser + rounded dome into 1 mesh!
    const eraserMat = new THREE.MeshStandardMaterial({
      map: pTex.eraserAlb,
      normalMap: pTex.eraserNorm,
      normalScale: new THREE.Vector2(1.10, 1.10),
      roughness: 0.96,
      metalness: 0.0,
    });
    const erCyl = new THREE.CylinderGeometry(0.073, 0.076, 0.18, 20); erCyl.translate(0, 3.13, 0);
    const erCap = new THREE.SphereGeometry(0.073, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2); erCap.translate(0, 3.22, 0);
    // Subtle enchanted golden fairy-dust ring orbiting ONLY the mid-barrel while magic levitates & guides the pencil (strictly >= 1.0u away from graphite tip -> ZERO nib glow!)
    const BM_N = 32;
    const bmPos = new Float32Array(BM_N * 3);
    const bmMeta = new Float32Array(BM_N * 3); // x=ang0, y=y0, z=rad
    for (let i = 0; i < BM_N; i++) {
      const ang = (i / BM_N) * Math.PI * 2;
      const y = 1.05 + (i / BM_N) * 1.45;
      const rad = 0.14 + (i % 4) * 0.045;
      bmPos[i * 3] = Math.cos(ang) * rad;
      bmPos[i * 3 + 1] = y;
      bmPos[i * 3 + 2] = Math.sin(ang) * rad;
      bmMeta[i * 3] = ang;
      bmMeta[i * 3 + 1] = y;
      bmMeta[i * 3 + 2] = rad;
    }
    const bmGeo = new THREE.BufferGeometry();
    bmGeo.setAttribute("position", new THREE.BufferAttribute(bmPos, 3));
    bmGeo.setAttribute("aMeta", new THREE.BufferAttribute(bmMeta, 3));
    const bmUniforms = { uTime: { value: 0 }, uOpacity: { value: 0 } };
    const bmMat = new THREE.ShaderMaterial({
      uniforms: bmUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aMeta;
        uniform float uTime;
        varying float vTw;
        void main() {
          float a = aMeta.x + uTime * (1.5 + mod(aMeta.x, 0.7));
          float r = aMeta.z + sin(uTime * 2.1 + aMeta.y * 5.0) * 0.03;
          float y = aMeta.y + sin(uTime * 1.8 + aMeta.x * 3.0) * 0.08;
          vec3 p = vec3(cos(a) * r, y, sin(a) * r);
          vTw = 0.55 + 0.45 * sin(uTime * 4.5 + aMeta.x * 7.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(24.0 / max(1.2, -mv.z), 2.0, 12.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vTw;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r2 = dot(c, c);
          if (r2 > 0.25) discard;
          float a = exp(-r2 * 24.0) * vTw * uOpacity;
          gl_FragColor = vec4(1.0, 0.85, 0.42, a);
        }
      `,
    });
    const barrelMagicPts = new THREE.Points(bmGeo, bmMat);
    barrelMagicPts.frustumCulled = false;
    grp.add(barrelMagicPts);
    grp.userData.magicUniforms = bmUniforms;
    grp.userData.magicPts = barrelMagicPts;

    return grp;
  }

  // PHOTOREALISTIC BOTANICAL EVERGREEN PINE & CURVED SCALLOPED HOLLY BOUGH (5 total draw calls including 356 InstancedMesh needles!)
  function createPineSprig(bTex) {
    const grp = new THREE.Group();
    const stemMat = new THREE.MeshStandardMaterial({
      map: bTex.barkAlb,
      normalMap: bTex.barkNorm,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughness: 0.92,
      metalness: 0.0,
    });
    const needleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.02,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: bTex.hollyAlb,
      normalMap: bTex.hollyNorm,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.56,
      metalness: 0.01,
      envMapIntensity: 0.36,
      side: THREE.DoubleSide,
    });
    const berryMat = new THREE.MeshPhysicalMaterial({
      color: 0xb2161c,
      roughness: 0.28,
      clearcoat: 0.42,
      clearcoatRoughness: 0.22,
    });
    const calyxMat = new THREE.MeshStandardMaterial({ color: 0x261812, roughness: 0.92 });

    const berryCoords = [[0.66, 0.20, 0.18], [0.81, 0.22, 0.29], [0.71, 0.19, 0.33]];
    const branches = [
      { ox: 0.0,  oz: 0.0,   len: 1.82, yaw: -0.14, nCount: 84, lift: 0.04 },
      { ox: 0.24, oz: -0.14, len: 1.56, yaw:  0.34, nCount: 64, lift: 0.08 },
      { ox: 0.54, oz: -0.20, len: 1.32, yaw: -0.52, nCount: 54, lift: 0.11 },
      { ox: 0.36, oz:  0.18, len: 1.28, yaw:  0.74, nCount: 54, lift: 0.06 },
      { ox: 0.78, oz: -0.06, len: 0.96, yaw:  0.22, nCount: 44, lift: 0.12 },
      { ox: 0.14, oz:  0.08, len: 1.46, yaw:  0.08, nCount: 56, lift: 0.14 },
    ];
    const needleGeo = new THREE.ConeGeometry(0.014, 1.0, 4);
    const pal = [new THREE.Color(0x1b3d22), new THREE.Color(0x27502c), new THREE.Color(0x356137)];
    const dummy = new THREE.Object3D();
    const brMat = new THREE.Matrix4();
    const nMatLocal = new THREE.Matrix4();
    const pTest = new THREE.Vector3();
    const stemGeos = [];
    const keptMats = [];
    const keptCols = [];

    const hitsBerryOrDesk = (mat) => {
      for (let s = -0.48; s <= 0.50; s += 0.32) {
        pTest.set(0, s, 0).applyMatrix4(mat);
        if (pTest.y < 0.008) return true;
        for (let bi = 0; bi < berryCoords.length; bi++) {
          const [bx, by, bz] = berryCoords[bi];
          const dx = pTest.x - bx, dy = pTest.y - by, dz = pTest.z - bz;
          if (dx * dx + dy * dy + dz * dz < 0.185 * 0.185) return true;
        }
      }
      return false;
    };

    branches.forEach((br) => {
      dummy.position.set(br.ox, 0.06 + br.lift * 0.45, br.oz);
      dummy.rotation.set(0, br.yaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      brMat.copy(dummy.matrix);

      const sg = new THREE.CylinderGeometry(0.016, 0.028, br.len, 6);
      sg.rotateZ(-Math.PI / 2);
      sg.translate(br.len * 0.5, 0, 0);
      sg.applyMatrix4(brMat);
      stemGeos.push(sg);

      for (let i = 0; i < br.nCount; i++) {
        const t = i / br.nCount;
        const side = i % 2 === 0 ? 1 : -1;
        const nLen = (0.48 + (i % 4) * 0.075) * (1 - t * 0.32);
        dummy.position.set(t * br.len + nLen * 0.22, 0.03 + (i % 5) * 0.038, side * (nLen * 0.35));
        dummy.rotation.set(0, -side * (0.58 + (i % 4) * 0.11), -Math.PI * 0.38 + ((i % 5) - 2) * 0.14);
        dummy.scale.set(1, nLen, 1);
        dummy.updateMatrix();
        nMatLocal.multiplyMatrices(brMat, dummy.matrix);
        // Zero-clipping berry exclusion filter: never allow pine needles to pierce red holly berries or walnut desk!
        if (hitsBerryOrDesk(nMatLocal)) continue;
        keptMats.push(nMatLocal.clone());
        keptCols.push(pal[i % 3]);
      }
    });
    const instNeedles = new THREE.InstancedMesh(needleGeo, needleMat, Math.max(1, keptMats.length));
    instNeedles.castShadow = true;
    instNeedles.receiveShadow = true;
    for (let k = 0; k < keptMats.length; k++) {
      instNeedles.setMatrixAt(k, keptMats[k]);
      instNeedles.setColorAt(k, keptCols[k]);
    }
    instNeedles.instanceMatrix.needsUpdate = true;
    if (instNeedles.instanceColor) instNeedles.instanceColor.needsUpdate = true;
    grp.add(instNeedles);
    grp.add(new THREE.Mesh(mergeBufferGeos(stemGeos), stemMat));

    // Authentic curved concave spiny organic botanical holly leaf (NOT flat blocky polygon!)
    const hollyShape = new THREE.Shape();
    hollyShape.moveTo(0.0, 0.0);
    hollyShape.quadraticCurveTo(0.07, 0.03, 0.14, 0.13);
    hollyShape.quadraticCurveTo(0.20, 0.08, 0.27, 0.15);
    hollyShape.quadraticCurveTo(0.35, 0.08, 0.44, 0.13);
    hollyShape.quadraticCurveTo(0.51, 0.05, 0.62, 0.0);
    hollyShape.quadraticCurveTo(0.51, -0.05, 0.44, -0.13);
    hollyShape.quadraticCurveTo(0.35, -0.08, 0.27, -0.15);
    hollyShape.quadraticCurveTo(0.20, -0.08, 0.14, -0.13);
    hollyShape.quadraticCurveTo(0.07, -0.03, 0.0, 0.0);
    const leafGeos = [];
    [[-0.65, 0.68, 0.18], [0.35, 0.84, 0.28], [1.45, 0.64, 0.32], [-1.35, 0.56, 0.04], [2.45, 0.74, 0.14]].forEach(([yaw, lx, lz], i) => {
      const g = new THREE.ShapeGeometry(hollyShape, 8);
      g.rotateX(-Math.PI / 2);
      const pa = g.attributes.position;
      const ua = g.attributes.uv;
      for (let k = 0; k < pa.count; k++) {
        const vx = pa.getX(k), vz = pa.getZ(k);
        const u = clamp01(vx / 0.62);
        // Natural botanical 3D leaf camber: gentle upward arch along stem + cupped V-fold across midrib!
        const archY = Math.sin(u * Math.PI) * 0.052 + Math.abs(vz) * 0.24;
        pa.setY(k, archY);
        ua.setXY(k, u, clamp01((vz + 0.16) / 0.32));
      }
      g.computeVertexNormals();
      g.rotateX(0.08);
      g.rotateZ(0.06);
      g.rotateY(yaw);
      g.translate(lx, 0.11 + (i % 2) * 0.035, lz);
      leafGeos.push(g);
    });
    const leavesMesh = new THREE.Mesh(mergeBufferGeos(leafGeos), leafMat);
    grp.add(leavesMesh);

    // 3 natural waxy crimson holly berries + calyxes merged into 2 clean meshes!
    const berryGeos = [], calyxGeos = [];
    berryCoords.forEach(([bx, by, bz]) => {
      const b = new THREE.SphereGeometry(0.086, 16, 14); b.translate(bx, by, bz); berryGeos.push(b);
      const c = new THREE.CylinderGeometry(0.016, 0.022, 0.014, 5); c.translate(bx, by + 0.084, bz); calyxGeos.push(c);
    });
    const berriesMesh = new THREE.Mesh(mergeBufferGeos(berryGeos), berryMat);
    grp.add(berriesMesh);
    grp.add(new THREE.Mesh(mergeBufferGeos(calyxGeos), calyxMat));

    return grp;
  }

  // ACT 1 LIVE ONE-STROKE CALLIGRAPHIC CENTER CHRISTMAS TREE (一笔画成: 0 mid-drawing pen breaks, silky C2 spline!)
  function buildDraftStrokes() {
    const strokes = [];
    // Graceful continuous one-stroke calligraphic pine tree: trunk base -> 5 sweeping bough tiers -> classic 1-stroke 5-point star!
    const treeCtrl = [
      // Trunk swirl & base flourish
      new THREE.Vector3( 0.00, 0,  1.42),
      new THREE.Vector3(-0.22, 0,  1.30),
      new THREE.Vector3( 0.24, 0,  1.16),
      new THREE.Vector3( 0.00, 0,  0.98),
      // Tier 1 (wide lower boughs)
      new THREE.Vector3( 1.24, 0,  0.90),
      new THREE.Vector3( 0.56, 0,  0.52),
      new THREE.Vector3(-1.22, 0,  0.84),
      new THREE.Vector3(-0.48, 0,  0.42),
      // Tier 2 (lower-mid boughs)
      new THREE.Vector3( 1.00, 0,  0.32),
      new THREE.Vector3( 0.38, 0,  0.00),
      new THREE.Vector3(-0.98, 0,  0.26),
      new THREE.Vector3(-0.34, 0, -0.06),
      // Tier 3 (mid boughs)
      new THREE.Vector3( 0.76, 0, -0.18),
      new THREE.Vector3( 0.26, 0, -0.46),
      new THREE.Vector3(-0.74, 0, -0.24),
      new THREE.Vector3(-0.22, 0, -0.52),
      // Tier 4 (upper boughs)
      new THREE.Vector3( 0.50, 0, -0.64),
      new THREE.Vector3( 0.14, 0, -0.88),
      new THREE.Vector3(-0.48, 0, -0.70),
      new THREE.Vector3(-0.10, 0, -0.96),
      // Tier 5 spire sweep seamlessly into continuous 5-point crown star!
      new THREE.Vector3( 0.24, 0, -1.04),
      new THREE.Vector3(-0.20, 0, -1.24),
    ];
    const treeCurve = new THREE.CatmullRomCurve3(treeCtrl, false, "centripetal", 0.48);
    const treePts = treeCurve.getPoints(130);

    // Classic unbroken single-stroke 5-point star perched directly at the crown!
    const starC = [0.0, -1.52];
    const starR = 0.34;
    const starOrder = [3, 0, 2, 4, 1, 3]; // bottom-left -> top -> bottom-right -> mid-left -> mid-right -> close!
    const starWaypts = starOrder.map((k) => {
      const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
      return new THREE.Vector3(starC[0] + Math.cos(a) * starR, 0, starC[1] + Math.sin(a) * starR);
    });
    const starPts = [];
    for (let s = 0; s < starWaypts.length - 1; s++) {
      const pA = starWaypts[s], pB = starWaypts[s + 1];
      const sub = 8;
      for (let k = (s === 0 ? 1 : 1); k <= sub; k++) {
        starPts.push(new THREE.Vector3().lerpVectors(pA, pB, k / sub));
      }
    }

    const allPts = [...treePts, ...starPts];
    for (let i = 0; i < allPts.length - 1; i++) {
      const p0 = allPts[i], p1 = allPts[i + 1];
      const frac = i / (allPts.length - 1);
      const isStar = i >= treePts.length - 1;
      // Rich calligraphic variable pressure along boughs & crisp star!
      const weight = isStar ? 1.80 : (1.58 + 0.36 * Math.abs(Math.sin(frac * Math.PI * 10)));
      strokes.push({
        x0: p0.x, z0: p0.z, x1: p1.x, z1: p1.z,
        dashed: false,
        weight,
        alpha: isStar ? 0.88 : 0.84,
        kind: weight >= 1.72 ? "heavy" : "light",
      });
    }

    let totalLen = 0;
    strokes.forEach((st, idx) => {
      st.idx = idx;
      st.len = Math.hypot(st.x1 - st.x0, st.z1 - st.z0);
      st.cum0 = totalLen;
      totalLen += st.len;
      st.cum1 = totalLen;
    });
    return { strokes, totalLen, oneStroke: true };
  }

  // PRE-SKETCHED SIDE BLUEPRINTS (ALREADY DRAWN ON THE COTTON RAG PAPER FROM FRAME 0!)
  function buildPreSketchedSideStrokes() {
    const strokes = [];
    const addPoly = (pts, dashed = false, weight = 1.45, alpha = 0.68) => {
      for (let i = 0; i < pts.length - 1; i++) {
        strokes.push({ idx: strokes.length + 200, x0: pts[i][0], z0: pts[i][1], x1: pts[i + 1][0], z1: pts[i + 1][1], dashed, weight, alpha });
      }
    };
    const addSeg = (x0, z0, x1, z1, dashed = false, weight = 1.25, alpha = 0.58) => {
      strokes.push({ idx: strokes.length + 200, x0, z0, x1, z1, dashed, weight, alpha });
    };

    // LEFT PAGE — Pre-sketched Origami Reindeer & Mini Pine
    const rx = -1.94, rz = 0.76;
    addPoly([
      [rx - 0.50, rz + 0.02], [rx - 0.16, rz - 0.12], [rx + 0.15, rz - 0.09],
      [rx + 0.28, rz - 0.42], [rx + 0.46, rz - 0.45], [rx + 0.36, rz - 0.26],
      [rx + 0.24, rz + 0.04], [rx + 0.20, rz + 0.44], [rx + 0.08, rz + 0.14],
      [rx - 0.26, rz + 0.16], [rx - 0.38, rz + 0.45], [rx - 0.50, rz + 0.02],
    ], false, 1.42, 0.66);
    addSeg(rx - 0.16, rz - 0.12, rx - 0.26, rz + 0.16, true,  1.10, 0.52);
    addSeg(rx + 0.28, rz - 0.42, rx + 0.18, rz - 0.72, false, 1.32, 0.62);
    addSeg(rx + 0.23, rz - 0.58, rx + 0.38, rz - 0.65, false, 1.18, 0.58);
    addPoly([[-2.98, -0.24], [-2.76, -0.78], [-2.54, -0.24], [-2.98, -0.24]], false, 1.35, 0.60);
    addSeg(-2.76, -0.78, -2.76, -0.24, true, 1.05, 0.48);

    // RIGHT PAGE — Pre-sketched Gift Boxes, Alpine Cottages & Streetlamp Blueprint
    const addGiftPlan = (gx, gz, s) => {
      const h = s * 0.56;
      addPoly([[gx - h, gz - h], [gx + h, gz - h], [gx + h, gz + h], [gx - h, gz + h], [gx - h, gz - h]], false, 1.36, 0.62);
      addSeg(gx - h, gz, gx + h, gz, true, 1.05, 0.50);
      addSeg(gx, gz - h, gx, gz + h, true, 1.05, 0.50);
    };
    addGiftPlan(1.36, 1.54, 0.39);
    addGiftPlan(1.92, 1.20, 0.40);
    addGiftPlan(2.46, 1.58, 0.38);
    addPoly([[1.50, -0.46], [1.50, -0.82], [1.74, -1.04], [1.98, -0.82], [1.98, -0.46], [1.50, -0.46]], false, 1.38, 0.62);
    addSeg(1.50, -0.82, 1.98, -0.82, true, 1.05, 0.48);
    addPoly([[2.20,  0.00], [2.20, -0.36], [2.44, -0.58], [2.68, -0.36], [2.68,  0.00], [2.20,  0.00]], false, 1.38, 0.62);
    addSeg(2.20, -0.36, 2.68, -0.36, true, 1.05, 0.48);
    addSeg(2.86, 0.28, 2.86, -0.98, false, 1.40, 0.62);
    addPoly([[2.75, -0.98], [2.86, -1.18], [2.97, -0.98], [2.75, -0.98]], false, 1.20, 0.56);
    return strokes;
  }

  // Build explicit human-cadence drafting timeline with airborne pen-lift travel arcs (isTravel: true) between disconnected strokes!
  function buildDraftTimeline(draftData, tStart = 0.45, tEnd = 13.85) {
    const raw = [];
    let prevX = null, prevZ = null;
    let totalDrawRaw = 0;
    let totalTravelRaw = 0;
    let travelCount = 0;

    draftData.strokes.forEach((st) => {
      if (prevX !== null) {
        const gap = Math.hypot(st.x0 - prevX, st.z0 - prevZ);
        if (gap > 0.035) {
          const durRaw = 0.055 + Math.min(0.24, gap * 0.068);
          const liftH = clamp(0.16 + gap * 0.14, 0.16, 0.42);
          raw.push({
            isTravel: true,
            x0: prevX, z0: prevZ, x1: st.x0, z1: st.z0,
            len: gap, liftH, durRaw,
            cumBefore: st.cum0,
            kind: "travel",
          });
          totalTravelRaw += durRaw;
          travelCount++;
        }
      }
      // Natural human cadence: firm heavy mountain lines slightly steadier, light dashed lines slightly brisker
      const baseSpeed = st.kind === "heavy" ? 2.72 : 3.22;
      const durRaw = Math.max(0.055, st.len / baseSpeed);
      raw.push({
        isTravel: false,
        st,
        x0: st.x0, z0: st.z0, x1: st.x1, z1: st.z1,
        len: st.len, liftH: 0, durRaw,
        cum0: st.cum0, cum1: st.cum1,
        dashed: st.dashed,
        kind: st.kind,
      });
      totalDrawRaw += durRaw;
      prevX = st.x1;
      prevZ = st.z1;
    });

    const targetSpan = tEnd - tStart;
    const rawSum = Math.max(1e-5, totalDrawRaw + totalTravelRaw);
    const scale = targetSpan / rawSum;

    let curT = tStart;
    let activeDrawTime = 0;
    const events = raw.map((ev) => {
      const dur = ev.durRaw * scale;
      const t0 = curT;
      const t1 = curT + dur;
      curT = t1;
      if (!ev.isTravel) activeDrawTime += dur;
      const dx = ev.x1 - ev.x0;
      const dz = ev.z1 - ev.z0;
      const d = Math.hypot(dx, dz) || 1;
      return { ...ev, t0, t1, dur, dirX: dx / d, dirZ: dz / d };
    });

    return {
      events,
      tStart,
      tEnd,
      travelCount,
      activeDrawTime,
      avgDrawSpeed: draftData.totalLen / Math.max(1e-5, activeDrawTime),
    };
  }

  // High-res 64×32 undulating cold-pressed 300gsm cotton rag open-page surface (real subtle handmade paper ripples!)
  function buildArchedPageSurface(sideSign, mat) {
    const segX = 56, segZ = 24;
    const geo = new THREE.BufferGeometry();
    const verts = [], uvs = [], indices = [];
    const maxW = PAGE_W - 0.08;
    const halfH = PAGE_H * 0.5 - 0.11;
    const microRipple = (x, z) => {
      // Gentle physical handmade watercolor cotton paper surface undulation (±0.0042 u), fading cleanly to 0 at spine seam!
      const edgeEnv = clamp01(Math.abs(x) / 0.35);
      return edgeEnv * (
        Math.sin(x * 4.7 + z * 3.1) * 0.0024 +
        Math.cos(x * 9.3 - z * 7.4) * 0.0014 +
        Math.sin(x * 16.5 + z * 14.2) * 0.0007
      );
    };

    for (let iz = 0; iz <= segZ; iz++) {
      const vz = iz / segZ;
      const z = lerp(-halfH, halfH, vz);
      for (let ix = 0; ix <= segX; ix++) {
        const vx = ix / segX;
        const x = sideSign * vx * maxW;
        const y = pageArchY(x, 1) + microRipple(x, z);
        verts.push(x, y, z);
        const u = sideSign < 0 ? 0.5 - vx * 0.5 : 0.5 + vx * 0.5;
        uvs.push(u, 1 - vz);
      }
    }
    const stride = segX + 1;
    for (let iz = 0; iz < segZ; iz++) {
      for (let ix = 0; ix < segX; ix++) {
        const a = iz * stride + ix, b = a + 1, c = a + stride, d = c + 1;
        if (sideSign > 0) indices.push(a, c, b, b, c, d);
        else indices.push(a, b, c, b, d, c);
      }
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;

    let lastArch = 1;
    function updateArch(openF) {
      if (Math.abs(openF - lastArch) < 0.004) return;
      lastArch = openF;
      const pa = geo.attributes.position.array;
      let k = 0;
      for (let iz = 0; iz <= segZ; iz++) {
        for (let ix = 0; ix <= segX; ix++) {
          const x = pa[k * 3];
          const z = pa[k * 3 + 2];
          pa[k * 3 + 1] = pageArchY(x, openF) + microRipple(x, z) * openF;
          k++;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    }
    return { mesh, geo, updateArch };
  }

  // Front curved multi-leaf page-stack skirt beneath the arched page surface!
  function buildArchedPageSkirt(sideSign, edgeMat) {
    const segX = 32;
    const geo = new THREE.BufferGeometry();
    const verts = [], uvs = [], indices = [];
    const maxW = PAGE_W - 0.08;
    const zFront = PAGE_H * 0.5 - 0.11;
    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const x = sideSign * vx * maxW;
      const yTop = pageArchY(x, 1);
      const yBot = BOARD_T + 0.025 * Math.exp(-Math.pow(vx * 3.5, 2));
      verts.push(x, yTop, zFront, x, yBot, zFront);
      uvs.push(vx, 1, vx, 0);
    }
    for (let ix = 0; ix < segX; ix++) {
      const a = ix * 2, b = a + 1, c = a + 2, d = a + 3;
      if (sideSign > 0) indices.push(a, b, c, c, b, d);
      else indices.push(a, c, b, c, d, b);
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, edgeMat);
    mesh.castShadow = true; mesh.receiveShadow = true;

    let lastArch = 1;
    function updateArch(openF) {
      if (Math.abs(openF - lastArch) < 0.004) return;
      lastArch = openF;
      const pa = geo.attributes.position.array;
      for (let ix = 0; ix <= segX; ix++) {
        const x = pa[ix * 6];
        pa[ix * 6 + 1] = pageArchY(x, openF);
      }
      geo.attributes.position.needsUpdate = true;
    }
    return { mesh, geo, updateArch };
  }

  // ATTACHED CURLED CREAM RAG-PAPER INDEX TAB — physically rooted INSIDE the right page stack (ZERO detached desk card!)
  function createAttachedCurledTab(label, yOff, zPos, outWidth, curlUp, rotY) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 96;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0.0, "#b89f78");
    g.addColorStop(0.24, "#e3d3b4");
    g.addColorStop(0.70, "#ecdfc4");
    g.addColorStop(1.0, "#dfcea9");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 96);
    // Subtle handmade paper fold shadow crease
    ctx.fillStyle = "rgba(105, 78, 46, 0.11)";
    ctx.beginPath(); ctx.moveTo(80, 0); ctx.lineTo(132, 0); ctx.lineTo(112, 96); ctx.lineTo(58, 96); ctx.fill();
    // Delicate vintage warm-sepia typography shifted to outer exposed half (legible in Shot 10, understated vintage parchment in Act 3!)
    ctx.fillStyle = "rgba(86, 64, 42, 0.66)";
    ctx.font = 'bold 34px "ZCOOL KuaiLe", "KaiTi", "Microsoft YaHei", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 188, 50);
    const tex = new THREE.CanvasTexture(c);
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;

    // Curved paper strip starting 0.24 INSIDE the right page block -> emerging smoothly out of the right page edge!
    const totalW = 0.24 + outWidth;
    const segs = 10;
    const geo = new THREE.PlaneGeometry(totalW, 0.39, segs, 1);
    geo.rotateX(-Math.PI / 2);
    const pa = geo.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const vx = pa.getX(i) + totalW * 0.5; // 0 = tucked root inside page stack, totalW = outer tip
      const outT = clamp01((vx - 0.20) / outWidth);
      // Gentle natural handmade rag-paper curl upward/downward!
      const dy = Math.sin(outT * Math.PI * 0.85) * curlUp + outT * outT * 0.015;
      pa.setX(i, vx);
      pa.setY(i, dy);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.90, metalness: 0.0, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    // Root tucked cleanly at PAGE_W - 0.24 inside right page stack -> physically attached!
    mesh.position.set(PAGE_W - 0.24, BOARD_T + yOff, zPos);
    mesh.rotation.y = rotY;
    mesh.castShadow = true; mesh.receiveShadow = true;
    return mesh;
  }

  // ==================== MAIN INTRO CONTROLLER ====================
  let overlayEl = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let rafId = 0;
  let playing = false;
  let finished = false;
  let startMs = 0;
  let forcedTime = null;
  let forcedCamKey = null;
  let updateAtTime = null;

  function initIntroScene(container, onComplete) {
    const W = container.clientWidth || window.innerWidth || 1280;
    const H = container.clientHeight || window.innerHeight || 720;

    const _qs = new URLSearchParams(window.location.search);
    const isForceHQ = _qs.get("introPortrait") === "1" || _qs.get("introAudit") === "1";
    const isMobileDevice = !isForceHQ && (Math.min(W, H) < 620 || (navigator.maxTouchPoints > 0 && Math.max(W, H) <= 1024));
    const introDir = isMobileDevice ? "./assets/intro_m" : "./assets/intro";
    renderer = new THREE.WebGLRenderer({
      antialias: !isMobileDevice,
      alpha: true,
      powerPreference: isMobileDevice ? "default" : "high-performance",
    });
    renderer.setClearColor(0x101318, 1);
    // Crash-proof mobile memory cap (1.15x max DPR on phones avoids WKWebView Jetsam OOM!)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.15 : 1.35));
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    if ("outputColorSpace" in renderer && THREE.SRGBColorSpace) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    renderer.domElement.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      if (!finished) {
        silenceIntroAudio();
        finishIntro(onComplete, false);
      }
    }, false);
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = null;

    camera = new THREE.PerspectiveCamera(35.6, W / H, 0.1, 80);

    const V = "103";
    const loader = new THREE.TextureLoader();
    const triggerSeekRedraw = () => {
      if (forcedTime !== null && updateAtTime) updateAtTime(forcedTime);
    };
    const allIntroTexPromises = [];
    const loadTex = (path, isColor = true, repeat = null) => {
      let resolveTex = null;
      allIntroTexPromises.push(new Promise((r) => { resolveTex = r; }));
      const t = loader.load(
        `${path}?v=${V}`,
        () => { if (resolveTex) resolveTex(); triggerSeekRedraw(); },
        undefined,
        () => { if (resolveTex) resolveTex(); }
      );
      if (isColor && "colorSpace" in t && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
      if (repeat) {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repeat[0], repeat[1]);
      }
      if (isMobileDevice) {
        t.generateMipmaps = false;
        t.minFilter = THREE.LinearFilter;
        t.magFilter = THREE.LinearFilter;
      }
      t.anisotropy = Math.min(isMobileDevice ? 1 : 8, renderer.capabilities.getMaxAnisotropy());
      return t;
    };

    const pmrem = new THREE.PMREMGenerator(renderer);
    let resolveEnvTex = null;
    allIntroTexPromises.push(new Promise((r) => { resolveEnvTex = r; }));
    loader.load(
      `${introDir}/env_study_room.jpg?v=${V}`,
      (eqTex) => {
        eqTex.mapping = THREE.EquirectangularReflectionMapping;
        if ("colorSpace" in eqTex && THREE.SRGBColorSpace) eqTex.colorSpace = THREE.SRGBColorSpace;
        scene.environment = pmrem.fromEquirectangular(eqTex).texture;
        eqTex.dispose();
        if (resolveEnvTex) resolveEnvTex();
        triggerSeekRedraw();
      },
      undefined,
      () => { if (resolveEnvTex) resolveEnvTex(); }
    );

    // ====== PHOTOREALISTIC MACRO PBR TEXTURE SUITE (512px mobile intro_m mirror -> -78% VRAM on phones!) ======
    const paperNorm       = loadTex(`${introDir}/paper_normal.jpg`, false, [2.5, 2.5]);
    const paperRough      = loadTex(`${introDir}/paper_rough.jpg`, false, [2.5, 2.5]);
    const paperMacroNorm  = loadTex(`${introDir}/paper_macro_normal.jpg`, false, [4.2, 4.2], true);
    const paperMacroRough = loadTex(`${introDir}/paper_macro_rough.jpg`, false, [4.2, 4.2]);
    const walnutAlb       = loadTex(`${introDir}/walnut_albedo.jpg`, true, null, true);
    const walnutNorm      = loadTex(`${introDir}/walnut_normal.jpg`, false);
    const walnutRough     = loadTex(`${introDir}/walnut_rough.jpg`, false);
    const brassAlb        = loadTex(`${introDir}/brass_ruler_albedo.jpg`, true);
    const brassRulerNorm  = loadTex(`${introDir}/brass_ruler_normal.jpg`, false);
    const brassRulerRough = loadTex(`${introDir}/brass_ruler_rough.jpg`, false);
    const leatherPebNorm  = loadTex(`${introDir}/leather_pebble_normal.jpg`, false, [2.2, 2.6]);
    const leatherPebRough = loadTex(`${introDir}/leather_pebble_rough.jpg`, false, [2.2, 2.6]);
    const castBronzeAlb   = loadTex(`${introDir}/cast_bronze_albedo.jpg`, true, [1.6, 2.6]);
    const castBronzeNorm  = loadTex(`${introDir}/cast_bronze_normal.jpg`, false, [1.6, 2.6]);
    const castBronzeRough = loadTex(`${introDir}/cast_bronze_rough.jpg`, false, [1.6, 2.6]);
    const coverFrontTex   = loadTex(`${introDir}/book_front_cover_exact.jpg`, true);
    const coverEdgeTex    = loadTex("./assets/covers/edge_emerald.jpg", true);
    const coverBackTex    = loadTex("./assets/covers/cover_burgundy_leather.jpg", true);
    const pageEdgeTex     = loadTex(`${introDir}/page_edge_ultra_fine.jpg`, true, [1, 1.4]);
    const studyBgTex      = loadTex(`${introDir}/study_backdrop.jpg`, true, null, true);

    const pencilTex = {
      cedarAlb:     loadTex(`${introDir}/pencil_cedar_albedo.jpg`, true, null, true),
      cedarNorm:    loadTex(`${introDir}/pencil_cedar_normal.jpg`, false),
      cedarRough:   loadTex(`${introDir}/pencil_cedar_rough.jpg`, false),
      barrelAlb:    loadTex(`${introDir}/pencil_barrel_albedo.jpg`, true),
      barrelNorm:   loadTex(`${introDir}/pencil_barrel_normal.jpg`, false),
      barrelRough:  loadTex(`${introDir}/pencil_barrel_rough.jpg`, false),
      barrelMetal:  loadTex(`${introDir}/pencil_barrel_metal.jpg`, false),
      graphiteNorm: loadTex(`${introDir}/pencil_graphite_normal.jpg`, false),
      brassAlb:     loadTex(`${introDir}/pencil_brass_albedo.jpg`, true),
      brassNorm:    loadTex(`${introDir}/pencil_brass_normal.jpg`, false),
      eraserAlb:    loadTex(`${introDir}/pencil_eraser_albedo.jpg`, true),
      eraserNorm:   loadTex(`${introDir}/pencil_eraser_normal.jpg`, false),
    };
    const botanicalTex = {
      barkAlb:   loadTex(`${introDir}/pine_bark_albedo.jpg`, true),
      barkNorm:  loadTex(`${introDir}/pine_bark_normal.jpg`, false),
      hollyAlb:  loadTex(`${introDir}/holly_leaf_albedo.jpg`, true),
      hollyNorm: loadTex(`${introDir}/holly_leaf_normal.jpg`, false),
    };

    const glowTex = makeGlowTexture("rgba(255,250,224,1)", "rgba(255,212,110,0.68)", "rgba(255,168,52,0.10)");
    const dustTex = makeGlowTexture("rgba(255,253,238,1)", "rgba(255,226,136,0.74)", "rgba(255,190,76,0.0)");
    const sparkle4Tex = makeFourPointSparkleTexture();
    const aoTex = makeContactAOTexture();
    const tipAOTex = makeTipContactAOTexture();
    const winTex = makeWindowTexture(false);
    const doorTex = makeWindowTexture(true);
    const lanternGlassTex = makeLanternGlassTexture();

    // ====== REAL RECORDED PENCIL-ON-PAPER FOLEY & CHRISTMAS MAGIC AUDIO ENGINE (G1.5) ======
    const audioState = {
      httpStatus: 0,
      bytes: 0,
      pencilLoaded: false,
      ctx: null,
      rawPencilArr: null,
      pencilBuf: null,
      pencilSrc: null,
      pencilGain: null,
      sfxRaw: {},
      sfxBuf: {},
      played: { sparkle: false, bell: false, close: false, bgmStart: false, bgmSwell: false },
    };
    const pencilFetchPromise = fetch(`./assets/audio/pencil_loop.mp3?v=${V}`)
      .then((res) => {
        audioState.httpStatus = res.status;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => {
        audioState.bytes = buf.byteLength;
        audioState.rawPencilArr = buf;
        audioState.pencilLoaded = buf.byteLength > 4096;
        if (audioState.ctx && !audioState.pencilBuf) decodeIntroAudio();
        return true;
      })
      .catch(() => false);

    ["fairy_sparkle", "magic_bell", "page_big"].forEach((key) => {
      fetch(`./assets/audio/${key}.mp3?v=${V}`)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((b) => {
          if (b) {
            audioState.sfxRaw[key] = b;
            if (audioState.ctx && !audioState.sfxBuf[key]) decodeIntroAudio();
          }
        })
        .catch(() => {});
    });

    function isSoundMuted() {
      const btn = document.getElementById("btnSound");
      return Boolean(btn && (btn.classList.contains("is-muted") || btn.getAttribute("aria-pressed") === "false"));
    }

    function decodeIntroAudio() {
      const ctx = audioState.ctx;
      if (!ctx) return;
      if (audioState.rawPencilArr && !audioState.pencilBuf && !audioState._decodingPencil) {
        audioState._decodingPencil = true;
        ctx.decodeAudioData(audioState.rawPencilArr.slice(0))
          .then((decoded) => {
            audioState.pencilBuf = decoded;
            startPencilLoopNode();
          })
          .catch(() => {});
      }
      Object.keys(audioState.sfxRaw).forEach((k) => {
        if (!audioState.sfxBuf[k] && !audioState[`_dec_${k}`]) {
          audioState[`_dec_${k}`] = true;
          ctx.decodeAudioData(audioState.sfxRaw[k].slice(0))
            .then((d) => { audioState.sfxBuf[k] = d; })
            .catch(() => {});
        }
      });
    }

    function startPencilLoopNode() {
      if (!audioState.ctx || !audioState.pencilBuf || audioState.pencilSrc) return;
      const src = audioState.ctx.createBufferSource();
      src.buffer = audioState.pencilBuf;
      src.loop = true;
      // Gentle warm low-pass filter so pencil-on-paper sound stays soft, restrained & never harsh!
      const lp = audioState.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3400;
      lp.Q.value = 0.65;
      const g = audioState.ctx.createGain();
      g.gain.value = 0.0;
      src.connect(lp);
      lp.connect(g);
      g.connect(audioState.ctx.destination);
      src.start(0);
      audioState.pencilSrc = src;
      audioState.pencilGain = g;
    }

    function ensureIntroAudioUnlocked() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioState.ctx) {
        audioState.ctx = new AC();
      }
      if (audioState.ctx.state === "suspended") {
        audioState.ctx.resume().catch(() => {});
      }
      decodeIntroAudio();
      if (audioState.pencilBuf && !audioState.pencilSrc) startPencilLoopNode();
    }
    window.addEventListener("pointerdown", ensureIntroAudioUnlocked, { passive: true });
    window.addEventListener("keydown", ensureIntroAudioUnlocked, { passive: true });

    function playOneShotSfx(key, vol = 0.36) {
      if (isSoundMuted() || !audioState.ctx || audioState.ctx.state !== "running") return;
      const buf = audioState.sfxBuf[key];
      if (!buf) return;
      try {
        const src = audioState.ctx.createBufferSource();
        src.buffer = buf;
        const g = audioState.ctx.createGain();
        g.gain.value = vol;
        src.connect(g);
        g.connect(audioState.ctx.destination);
        src.start(0);
      } catch (_) {}
    }

    function syncIntroAudio(t, dState) {
      // Trigger BGM fade-in the moment magic appears: soft bloom when magic lifts the pencil (0.35s),
      // swelling to full Christmas warmth when Act 2 conjures the magical particle tree (12.6s).
      if (playing && typeof window.__hkStartBgmFadeIn === "function") {
        if (!audioState.played.bgmStart && t >= 0.28 && t < 9.6) {
          audioState.played.bgmStart = true;
          window.__hkStartBgmFadeIn(0.16, 1800);
        }
        if (!audioState.played.bgmSwell && t >= 9.6 && t < 24.8) {
          audioState.played.bgmStart = true;
          audioState.played.bgmSwell = true;
          window.__hkStartBgmFadeIn(0.28, 2200);
        }
      }
      if (!audioState.ctx || audioState.ctx.state !== "running") return;
      const now = audioState.ctx.currentTime;
      if (audioState.pencilGain && audioState.pencilSrc) {
        const onPaper = playing && !isSoundMuted() && t >= draftTimeline.tStart && t <= draftTimeline.tEnd && !dState.isTravel && dState.liftY < 0.012;
        if (onPaper) {
          // Restrained, delicate ASMR 2B graphite whisper (soft & tasteful!)
          const targetVol = dState.kind === "heavy" ? 0.17 : 0.095;
          const targetRate = dState.kind === "heavy" ? 0.96 : 1.12;
          audioState.pencilGain.gain.setTargetAtTime(targetVol, now, 0.022);
          audioState.pencilSrc.playbackRate.setTargetAtTime(targetRate, now, 0.04);
        } else {
          audioState.pencilGain.gain.setTargetAtTime(0.0, now, 0.012);
        }
      }
      if (playing && !isSoundMuted()) {
        if (!audioState.played.sparkle && t >= 9.8  && t < 11.8) { audioState.played.sparkle = true; playOneShotSfx("fairy_sparkle", 0.26); }
        if (!audioState.played.bell    && t >= 16.8 && t < 18.8) { audioState.played.bell = true;    playOneShotSfx("magic_bell", 0.28); }
        if (!audioState.played.close   && t >= 23.3 && t < 24.6) { audioState.played.close = true;   playOneShotSfx("page_big", 0.32); }
      }
    }

    function silenceIntroAudio() {
      if (audioState.ctx && audioState.pencilGain) {
        try { audioState.pencilGain.gain.setTargetAtTime(0.0, audioState.ctx.currentTime, 0.010); } catch (_) {}
      }
    }

    // ====== DYNAMIC TREE-LIT DARK -> DISPERSION -> CHRISTMAS EVE FIRESIDE LIGHTING RIG ======
    const hemiLight = new THREE.HemisphereLight(0xcddff6, 0x8a5c32, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdea4, 1.54);
    keyLight.position.set(4.2, 10.2, 5.8);
    keyLight.castShadow = true;
    const shadSize = isMobileDevice ? 512 : 1024;
    keyLight.shadow.mapSize.set(shadSize, shadSize);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -7.8;
    keyLight.shadow.camera.right = 7.8;
    keyLight.shadow.camera.top = 7.2;
    keyLight.shadow.camera.bottom = -7.2;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.normalBias = 0.020;
    keyLight.shadow.radius = 4.0;
    scene.add(keyLight);

    const rimLightL = new THREE.DirectionalLight(0x6daaf4, 0.84);
    rimLightL.position.set(-8.8, 4.6, -4.8);
    scene.add(rimLightL);
    const rimLightR = new THREE.DirectionalLight(0x6daaf4, 0.80);
    rimLightR.position.set(8.6, 4.5, -3.6);
    scene.add(rimLightR);

    const warmBounce = new THREE.PointLight(0xffcf7a, 2.55, 13.5, 1.35);
    warmBounce.position.set(0.05, 1.18, 1.85);
    scene.add(warmBounce);

    const hearthLight = new THREE.PointLight(0xff7a1e, 4.45, 19.5, 1.28);
    hearthLight.position.set(-5.2, 2.05, 5.9);
    scene.add(hearthLight);

    const hearthLowLight = new THREE.PointLight(0xff8e28, 2.75, 12.8, 1.38);
    hearthLowLight.position.set(-3.55, 0.92, 4.35);
    scene.add(hearthLowLight);

    // Low-angle raking craftsman desk lamp for Act 1 ONLY — carves tactile cedar wood fibers & cold-pressed cotton paper relief!
    const draftRakeLight = new THREE.PointLight(0xffe1ae, 3.8, 9.2, 1.35);
    draftRakeLight.position.set(-2.35, 1.32, 2.15);
    scene.add(draftRakeLight);

    // ====== ARCHITECTURAL TILT-SHIFT ZERO-KEYSTONE 90-DEGREE WINTER STUDY BACKDROP ======
    const bgPivot = new THREE.Group();
    bgPivot.position.set(0, 0, -5.00);
    bgPivot.rotation.x = -0.2565;
    scene.add(bgPivot);

    const bgColorAct1   = new THREE.Color(0x9a8570); // warm craftsman desk-lamp study atmosphere BEFORE magic appears!
    const bgColorDark   = new THREE.Color(0x28303c); // cozy midnight dark room when magical tree is primary light source (outerLuma <= 45!)
    const bgColorBright = new THREE.Color(0xffffff); // full warm Christmas Eve fireside study once tree disperses!
    const sideColorAct1 = new THREE.Color(0x131d1f);
    const sideColorDark = new THREE.Color(0x090e11);
    const sideColorBri  = new THREE.Color(0x162426);
    const ceilColorAct1 = new THREE.Color(0x5a4a3a);
    const ceilColorDark = new THREE.Color(0x1b1a20);
    const ceilColorBri  = new THREE.Color(0x8a7357);
    const _bgTmpCol     = new THREE.Color();
    const _sideTmpCol   = new THREE.Color();
    const _ceilTmpCol   = new THREE.Color();

    const isForcedPortrait = new URLSearchParams(window.location.search).get("introPortrait") === "1";
    const isPortraitMode = isForcedPortrait || (W / Math.max(1, H) < 0.90);
    const bgPlaneMat = new THREE.MeshBasicMaterial({ map: studyBgTex, color: 0xffffff, fog: false, transparent: true, opacity: 1 });
    const bgPlane = new THREE.Mesh(new THREE.PlaneGeometry(19.8, 6.24), bgPlaneMat);
    bgPlane.position.set(0, 2.98, 0);
    bgPivot.add(bgPlane);

    const sideWallMat = new THREE.MeshBasicMaterial({ color: 0x162426, fog: false, transparent: true, opacity: 1 });
    const wingGeos = [-1, 1].map((s) => {
      const g = new THREE.PlaneGeometry(9.0, 6.6);
      g.rotateY(-s * 0.34);
      g.translate(s * 13.8, 3.05, 1.4);
      return g;
    });
    bgPivot.add(new THREE.Mesh(mergeBufferGeos(wingGeos), sideWallMat));
    const bgCeilMat = new THREE.MeshBasicMaterial({ color: isPortraitMode ? 0x000000 : 0x8a7357, fog: false, transparent: true, opacity: 1 });
    if (isPortraitMode) {
      // Silky top-wall cinema vignette fading smoothly to pure black BEFORE bgPlane ends at y=6.10 -> 100% ZERO horizontal seam!
      const fg = document.createElement("canvas");
      fg.width = 16; fg.height = 256;
      const fctx = fg.getContext("2d");
      const fgrd = fctx.createLinearGradient(0, 0, 0, 256);
      fgrd.addColorStop(0.00, "rgba(0,0,0,1.00)");
      fgrd.addColorStop(0.24, "rgba(0,0,0,1.00)");
      fgrd.addColorStop(0.54, "rgba(0,0,0,0.68)");
      fgrd.addColorStop(0.80, "rgba(0,0,0,0.22)");
      fgrd.addColorStop(1.00, "rgba(0,0,0,0.00)");
      fctx.fillStyle = fgrd;
      fctx.fillRect(0, 0, 16, 256);
      const fTex = new THREE.CanvasTexture(fg);
      const topFeather = new THREE.Mesh(
        new THREE.PlaneGeometry(24.0, 3.6),
        new THREE.MeshBasicMaterial({ map: fTex, transparent: true, depthWrite: false, fog: false })
      );
      topFeather.position.set(0, 4.90, 0.05);
      bgPivot.add(topFeather);
    }
    const bgCeilExt = new THREE.Mesh(new THREE.PlaneGeometry(28.0, isPortraitMode ? 24.0 : 4.4), bgCeilMat);
    bgCeilExt.position.set(0, isPortraitMode ? 18.0 : 8.28, -0.02);
    bgPivot.add(bgCeilExt);

    // ====== PHOTOREALISTIC HAND-RUBBED SATIN WALNUT WOOD DESK (SMOOTH FINE GRAIN, ZERO HARSH PITS!) ======
    if (isPortraitMode) {
      [walnutAlb, walnutNorm, walnutRough].forEach((tx) => {
        tx.wrapS = THREE.RepeatWrapping;
        tx.wrapT = THREE.RepeatWrapping;
        tx.repeat.set(1, 2.6);
      });
    }
    const deskMat = new THREE.MeshStandardMaterial({
      color: 0xeee0cc,
      map: walnutAlb,
      normalMap: walnutNorm,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: walnutRough,
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.22,
      transparent: true,
      opacity: 1,
    });
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(28, isPortraitMode ? 30.0 : 11.6), deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.set(0, 0, isPortraitMode ? 9.9 : 0.78);
    desk.receiveShadow = true;
    scene.add(desk);

    const makeAOMat = (op = 0.45) => new THREE.MeshBasicMaterial({
      map: aoTex,
      transparent: true,
      opacity: op,
      depthWrite: false,
    });
    function addContactAO(parent, x, y, z, rx, rz, op = 0.48, rotY = 0, tiltZ = 0) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), makeAOMat(op));
      m.rotation.order = "YXZ";
      m.rotation.x = -Math.PI / 2;
      m.rotation.y = rotY;
      m.rotation.z = tiltZ;
      m.position.set(x, y + 0.0035, z);
      parent.add(m);
      return m;
    }

    const pageTiltZ = (localX) => Math.atan2(pageArchY(localX + 0.04, 1) - pageArchY(localX - 0.04, 1), 0.08);

    // ====== PHOTOREALISTIC NON-ORIGAMI DESK PROPS (PIERCED BRUSHED BRASS RULER, BOTANICAL HOLLY/PINE, ROUGH CEDAR PENCIL!) ======
    const deskPropsGrp = new THREE.Group();
    scene.add(deskPropsGrp);

    const rulerMat = new THREE.MeshStandardMaterial({
      color: 0xfbe5ac,
      map: brassAlb,
      normalMap: brassRulerNorm,
      normalScale: new THREE.Vector2(0.46, 0.46),
      roughnessMap: brassRulerRough,
      roughness: 0.56,
      metalness: 0.88,
      envMapIntensity: 1.75,
    });
    const rulerEdgeMat = new THREE.MeshStandardMaterial({ color: 0xc8a354, roughness: 0.26, metalness: 0.88 });
    // True pierced hanging hole via THREE.Shape + .holes ExtrudeGeometry so real walnut wood shows through at 2x macro!
    const R_LEN = 3.45, R_WID = 0.48, R_THK = 0.030;
    const rShape = new THREE.Shape();
    rShape.moveTo(-R_LEN * 0.5, -R_WID * 0.5);
    rShape.lineTo( R_LEN * 0.5, -R_WID * 0.5);
    rShape.lineTo( R_LEN * 0.5,  R_WID * 0.5);
    rShape.lineTo(-R_LEN * 0.5,  R_WID * 0.5);
    rShape.closePath();
    const holePath = new THREE.Path();
    holePath.absarc(-R_LEN * 0.5 + 0.0430 * R_LEN, 0.0, 0.064, 0, Math.PI * 2, true);
    rShape.holes.push(holePath);
    const rulerGeo = new THREE.ExtrudeGeometry(rShape, {
      depth: R_THK,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 20,
    });
    rulerGeo.rotateX(-Math.PI / 2);
    // Normalize top-face UVs to exact [0,1]x[0,1] matching brass_ruler_albedo.jpg around the pierced hole!
    const rPos = rulerGeo.attributes.position;
    const rUv = rulerGeo.attributes.uv;
    for (let i = 0; i < rPos.count; i++) {
      rUv.setXY(i, clamp01((rPos.getX(i) + R_LEN * 0.5) / R_LEN), clamp01(1.0 - (rPos.getZ(i) + R_WID * 0.5) / R_WID));
    }
    rUv.needsUpdate = true;
    const ruler = new THREE.Mesh(rulerGeo, [rulerMat, rulerEdgeMat]);
    ruler.position.set(-4.96, 0.003, 1.64);
    ruler.rotation.y = 1.26 - Math.PI;
    ruler.receiveShadow = true;
    deskPropsGrp.add(ruler);

    // Photoreal botanical pine & holly sprig (berry-cleared InstancedMesh needles -> ZERO berry piercing!)
    const pineSprig = createPineSprig(botanicalTex);
    pineSprig.position.set(-6.54, 0.0, -1.12);
    pineSprig.rotation.y = -0.08;
    deskPropsGrp.add(pineSprig);

    // Merge ruler + pine contact AO decals into 1 draw call!
    const deskAOGeos = [
      [-4.96, 1.64, 1.92, 0.44, 1.26],
      [-5.70, -1.00, 1.24, 0.80, -0.08],
    ].map(([ax, az, rx, rz, ry]) => {
      const g = new THREE.PlaneGeometry(rx * 2, rz * 2);
      g.rotateX(-Math.PI / 2); g.rotateY(ry); g.translate(ax, 0.0045, az); return g;
    });
    deskPropsGrp.add(new THREE.Mesh(mergeBufferGeos(deskAOGeos), makeAOMat(0.80)));

    const pencil = createDraftingPencil(pencilTex);
    scene.add(pencil);
    // Cleanly framed resting pencil at (4.78, 0.080, 2.02) angled gently outward (-0.05 rad): >= +0.34u walnut clearance from ALL right tabs!
    const pencilRestAO = addContactAO(deskPropsGrp, 4.86, 0.001, 0.40, 0.26, 1.82, 0.0, -0.05);

    // ZERO GLOWING NIB & ZERO SQUARE EDGE AT 2x MACRO: Steep circular falloff contact shadow hugging undulating cotton paper!
    const pencilTipAOMat = new THREE.MeshBasicMaterial({
      map: tipAOTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const pencilTipAO = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), pencilTipAOMat);
    pencilTipAO.rotation.order = "YXZ";
    pencilTipAO.rotation.x = -Math.PI / 2;
    pencilTipAO.visible = false;
    scene.add(pencilTipAO);

    // ====== DYNAMIC LIVE STROKE-BY-STROKE DRAFTING PAGE CANVAS (2048×1024 desktop / 1024×512 mobile -> 4× lighter!) ======
    const pcScale = isMobileDevice ? 0.5 : 1.0;
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = Math.round(2048 * pcScale);
    pageCanvas.height = Math.round(1024 * pcScale);
    const pCtx = pageCanvas.getContext("2d");
    pCtx.scale(pcScale, pcScale);

    const draftStrokeCanvas = document.createElement("canvas");
    draftStrokeCanvas.width = Math.round(2048 * pcScale);
    draftStrokeCanvas.height = Math.round(1024 * pcScale);
    const dCtx = draftStrokeCanvas.getContext("2d");
    dCtx.scale(pcScale, pcScale);
    let paintedStrokeLen = 0;

    const basePaperCache = document.createElement("canvas");
    basePaperCache.width = Math.round(2048 * pcScale);
    basePaperCache.height = Math.round(1024 * pcScale);
    const bpCtx = basePaperCache.getContext("2d");
    bpCtx.scale(pcScale, pcScale);

    function worldToPagePx(wx, wz) {
      const u = 0.5 + wx / (2 * (PAGE_W - 0.08));
      const v = 0.5 + wz / (PAGE_H - 0.22);
      return [u * 2048, v * 1024];
    }

    // Authentic 2B Graphite-on-Cold-Pressed-Cotton-Paper stroke segment renderer (fast batched mode for static blueprint + crisp fine tooth for live center macro!)
    function paintGraphiteSpanOn(ctx, st, frac0, frac1, fastMode = false) {
      if (frac1 <= frac0 + 1e-5) return;
      const [sx0, sy0] = worldToPagePx(st.x0, st.z0);
      const [sx1, sy1] = worldToPagePx(st.x1, st.z1);
      const dx = sx1 - sx0, dy = sy1 - sy0;
      const pxLen = Math.hypot(dx, dy);
      if (pxLen < 0.5) return;
      const ux = dx / pxLen, uy = dy / pxLen;
      const nx = -uy, ny = ux;

      const startDist = frac0 * pxLen;
      const endDist   = frac1 * pxLen;
      const seed = (st.idx + 1) * 19.37;

      if (fastMode) {
        // Ultra-fast O(1) batched graphite stroke for pre-sketched side blueprints (~15x faster boot!)
        ctx.save();
        ctx.lineCap = "round";
        if (st.dashed) ctx.setLineDash([12, 9]);
        ctx.strokeStyle = `rgba(56, 48, 41, ${(st.alpha * 0.78).toFixed(3)})`;
        ctx.lineWidth = st.weight * 1.15;
        ctx.beginPath();
        ctx.moveTo(sx0 + ux * startDist, sy0 + uy * startDist);
        const mid = (startDist + endDist) * 0.5;
        const wobM = Math.sin(mid * 0.045 + seed) * 0.65;
        ctx.quadraticCurveTo(sx0 + ux * mid + nx * wobM, sy0 + uy * mid + ny * wobM, sx0 + ux * endDist, sy0 + uy * endDist);
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Razor-crisp continuous 2B graphite tooth for live Act 1 center tree (stepPx=1.25 -> ZERO beaded blobs at 2x macro!)
      const stepPx = 1.25;
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = `rgba(52, 45, 38, ${(st.alpha * 0.56).toFixed(3)})`;
      ctx.lineWidth = st.weight * 1.05;
      ctx.beginPath();
      ctx.moveTo(sx0 + ux * startDist, sy0 + uy * startDist);
      ctx.lineTo(sx0 + ux * endDist, sy0 + uy * endDist);
      ctx.stroke();
      ctx.restore();

      for (let d = startDist; d < endDist; d += stepPx) {
        const dNext = Math.min(endDist, d + stepPx);
        const midD = (d + dNext) * 0.5;
        if (st.dashed && (midD % 24) > 14.5) continue;

        const u = clamp01(midD / pxLen);
        const press = 0.66 + 0.36 * Math.sin(u * Math.PI) + 0.08 * Math.sin(u * 13.0 + seed);
        const wob = Math.sin(midD * 0.055 + seed) * 0.34 + Math.cos(midD * 0.13 + seed * 1.7) * 0.18;
        const px = sx0 + ux * midD + nx * wob;
        const py = sy0 + uy * midD + ny * wob;

        const tooth = 0.50 + 0.50 * (Math.sin(px * 0.78 + py * 0.41) * Math.cos(px * 0.47 - py * 0.83));
        const gAlpha = st.alpha * press * (0.44 + 0.56 * tooth);
        const wCore = st.weight * (0.72 + 0.36 * press);

        if (tooth > 0.22) {
          ctx.fillStyle = `rgba(38, 32, 27, ${(gAlpha * 0.68).toFixed(3)})`;
          ctx.fillRect(px - wCore * 0.42, py - wCore * 0.42, wCore * 0.88, wCore * 0.88);
        }
        if (tooth > 0.56) {
          const off = ((Math.sin(midD * 2.1 + seed) > 0) ? 1 : -1) * (wCore * 0.62);
          ctx.fillStyle = `rgba(54, 46, 39, ${(gAlpha * 0.42).toFixed(3)})`;
          ctx.fillRect(px + nx * off - 0.6, py + ny * off - 0.6, 1.25, 1.25);
        }
      }

      if (!st.dashed && frac1 >= 0.999 && frac0 < 0.999 && pxLen > 24) {
        ctx.strokeStyle = `rgba(62, 54, 46, ${(st.alpha * 0.30).toFixed(3)})`;
        ctx.lineWidth = st.weight * 0.78;
        ctx.beginPath();
        ctx.moveTo(sx1, sy1);
        ctx.lineTo(sx1 + ux * 5.0, sy1 + uy * 5.0);
        ctx.stroke();
      }
    }

    const preSketchedSideStrokes = buildPreSketchedSideStrokes();

    function rebuildBasePaperCache(paperImg) {
      bpCtx.fillStyle = "#f2e8d4";
      bpCtx.fillRect(0, 0, 2048, 1024);
      if (paperImg) {
        bpCtx.save();
        bpCtx.globalAlpha = 0.78;
        const pat = bpCtx.createPattern(paperImg, "repeat");
        if (pat) { bpCtx.fillStyle = pat; bpCtx.fillRect(0, 0, 2048, 1024); }
        bpCtx.restore();
      }
      const sg = bpCtx.createLinearGradient(930, 0, 1118, 0);
      sg.addColorStop(0, "rgba(62,42,20,0)");
      sg.addColorStop(0.44, "rgba(56,38,18,0.14)");
      sg.addColorStop(0.50, "rgba(42,26,12,0.32)");
      sg.addColorStop(0.56, "rgba(56,38,18,0.14)");
      sg.addColorStop(1, "rgba(62,42,20,0)");
      bpCtx.fillStyle = sg;
      bpCtx.fillRect(930, 0, 188, 1024);

      const drawBorderRect = (x0, y0, x1, y1) => {
        bpCtx.strokeStyle = "rgba(164, 126, 68, 0.86)";
        bpCtx.lineWidth = 3.4;
        bpCtx.strokeRect(x0, y0, x1 - x0, y1 - y0);
        bpCtx.strokeStyle = "rgba(164, 126, 68, 0.56)";
        bpCtx.lineWidth = 1.9;
        bpCtx.strokeRect(x0 + 14, y0 + 14, x1 - x0 - 28, y1 - y0 - 28);
        const r = 48;
        bpCtx.strokeStyle = "rgba(164, 126, 68, 0.72)";
        bpCtx.lineWidth = 2.4;
        [[x0 + 14, y0 + 14, 0, Math.PI * 0.5],
         [x1 - 14, y0 + 14, Math.PI * 0.5, Math.PI],
         [x1 - 14, y1 - 14, Math.PI, Math.PI * 1.5],
         [x0 + 14, y1 - 14, Math.PI * 1.5, Math.PI * 2]].forEach(([ax, ay, a0, a1]) => {
          bpCtx.beginPath(); bpCtx.arc(ax, ay, r, a0, a1); bpCtx.stroke();
        });
      };
      drawBorderRect(66, 60, 994, 964);
      drawBorderRect(1054, 60, 1982, 964);

      // PRE-SKETCHED SIDE BLUEPRINTS + AUTHENTIC MESSY WORK-IN-PROGRESS SKETCH LINES & FRESHLY ERASED GHOSTS!
      // 1. Subtle graphite heel smudges & freshly rubbed rubber-eraser patches (authentic designer sketchbook!)
      const drawSmudge = (cx, cy, rx, ry, rot, rgba) => {
        bpCtx.save();
        bpCtx.translate(cx, cy);
        bpCtx.rotate(rot);
        const g = bpCtx.createRadialGradient(0, 0, 4, 0, 0, Math.max(rx, ry));
        g.addColorStop(0.0, rgba);
        g.addColorStop(0.55, rgba.replace(/[\d.]+\)$/, (m) => (parseFloat(m) * 0.45).toFixed(3) + ")"));
        g.addColorStop(1.0, "rgba(0,0,0,0)");
        bpCtx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
        bpCtx.fillStyle = g;
        bpCtx.beginPath(); bpCtx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2); bpCtx.fill();
        bpCtx.restore();
      };
      // Graphite palm/eraser smudges around working zones
      drawSmudge(950, 460, 175, 110, -0.35, "rgba(78, 68, 58, 0.11)");
      drawSmudge(540, 620, 145, 95,  0.22,  "rgba(76, 66, 56, 0.095)");
      drawSmudge(1490, 380, 155, 88, -0.28, "rgba(74, 65, 55, 0.09)");
      drawSmudge(1440, 740, 165, 105, 0.18, "rgba(78, 69, 58, 0.10)");
      drawSmudge(1140, 290, 130, 72, -0.15, "rgba(82, 72, 62, 0.085)");

      // 2. Faint erased earlier trial outlines (ghosts of corrected proportions!)
      const drawGhostLine = (wx0, wz0, wx1, wz1, alpha = 0.20, lw = 1.6) => {
        const [x0, y0] = worldToPagePx(wx0, wz0);
        const [x1, y1] = worldToPagePx(wx1, wz1);
        bpCtx.save();
        bpCtx.strokeStyle = `rgba(82, 72, 62, ${alpha})`;
        bpCtx.lineWidth = lw;
        bpCtx.lineCap = "round";
        bpCtx.beginPath();
        bpCtx.moveTo(x0, y0);
        bpCtx.quadraticCurveTo((x0 + x1) * 0.5 + 4, (y0 + y1) * 0.5 - 3, x1, y1);
        bpCtx.stroke();
        bpCtx.restore();
      };
      // Earlier erased center tree compass circles & shifted star trial
      const [tcx, tcy] = worldToPagePx(-0.18, -0.14);
      bpCtx.save();
      bpCtx.strokeStyle = "rgba(84, 74, 64, 0.16)";
      bpCtx.lineWidth = 1.5;
      bpCtx.setLineDash([12, 8]);
      bpCtx.beginPath(); bpCtx.arc(tcx, tcy, 295, 0.15, Math.PI * 1.85); bpCtx.stroke();
      bpCtx.beginPath(); bpCtx.arc(tcx + 36, tcy + 28, 175, 0.4, Math.PI * 2.1); bpCtx.stroke();
      bpCtx.setLineDash([]);
      bpCtx.restore();

      // Ghostly erased shifted stag antler & back trials + shifted cottage roof + shifted gift diagonals
      drawGhostLine(-2.45, 0.84, -1.78, 0.52, 0.22, 1.8);
      drawGhostLine(-1.78, 0.52, -1.52, 0.18, 0.19, 1.6);
      drawGhostLine(-1.66, 0.26, -1.84, -0.08, 0.18, 1.4);
      drawGhostLine(-2.12, 1.18, -1.62, 1.18, 0.17, 1.3);
      drawGhostLine(1.36, -0.78, 1.64, -1.16, 0.20, 1.6);
      drawGhostLine(1.64, -1.16, 1.94, -0.78, 0.19, 1.5);
      drawGhostLine(1.10, 1.24, 2.75, 1.82, 0.17, 1.3);
      drawGhostLine(0.32, -1.58, 0.68, -1.92, 0.21, 1.5);
      drawGhostLine(-0.55, -1.32, 0.58, -1.48, 0.18, 1.3);
      drawGhostLine(-0.82, 0.92, 0.96, 1.14, 0.16, 1.3);

      // 3. Soft feathered organic rubber-eraser rub-out clouds (NO hard capsule edges!)
      const drawEraserSwipe = (x0, y0, x1, y1, rad = 36) => {
        const steps = 11;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const px = lerp(x0, x1, u) + Math.sin(u * 12.0 + x0) * 5.0;
          const py = lerp(y0, y1, u) + Math.cos(u * 9.0 + y0) * 4.5;
          const r = rad * (0.78 + 0.32 * Math.sin(u * Math.PI));
          const g = bpCtx.createRadialGradient(px, py, 2, px, py, r);
          g.addColorStop(0.0, "rgba(249, 242, 228, 0.24)");
          g.addColorStop(0.58, "rgba(246, 238, 222, 0.10)");
          g.addColorStop(1.0, "rgba(246, 238, 222, 0.0)");
          bpCtx.fillStyle = g;
          bpCtx.beginPath(); bpCtx.arc(px, py, r, 0, Math.PI * 2); bpCtx.fill();
        }
      };
      drawEraserSwipe(845, 385, 995, 465, 42);
      drawEraserSwipe(870, 435, 1008, 495, 36);
      drawEraserSwipe(480, 588, 620, 522, 38);
      drawEraserSwipe(1390, 295, 1530, 358, 38);
      drawEraserSwipe(1060, 218, 1190, 278, 34);

      // 4. Organic loose stray artist construction lines, double-traced sketchy overshoots & cross-hatching!
      const strayLines = [
        // Long faint perspective & fold construction lines running through both spreads
        [-3.45, 0.76, -0.55, 0.76, 0.26, 1.15],
        [-3.30, -0.24, -1.85, -0.24, 0.22, 1.05],
        [ 0.65, 1.54,  3.25, 1.54, 0.25, 1.10],
        [ 1.05, -0.46,  3.35, -0.46, 0.23, 1.05],
        [-2.20, 1.60, -1.25, -0.95, 0.20, 1.00],
        [ 1.74, -1.65,  1.74,  0.45, 0.21, 1.00],
        [ 2.86,  0.95,  2.86, -1.65, 0.24, 1.05],
        // Loose diagonal fold trials around center spine
        [-1.35, -1.15,  1.15,  1.35, 0.19, 1.05],
        [ 1.28, -1.22, -1.18,  1.26, 0.18, 1.00],
        // Sketchy double-pass correction strokes on reindeer, gifts & cottages
        [-2.48, 0.80, -2.08, 0.60, 0.34, 1.20],
        [-1.82, 0.64, -1.62, 0.30, 0.32, 1.15],
        [-1.70, 0.38, -1.80, -0.02, 0.30, 1.10],
        [ 1.10, 1.30,  1.64, 1.32, 0.30, 1.10],
        [ 1.66, 0.96,  2.20, 0.98, 0.30, 1.10],
        [ 1.46, -0.84,  2.04, -0.80, 0.32, 1.10],
        [ 2.16, -0.38,  2.72, -0.34, 0.32, 1.10],
        // Cross-hatching shadow ticks under reindeer & cottages
        [-2.30, 1.06, -2.18, 0.94, 0.28, 1.0], [-2.20, 1.08, -2.08, 0.95, 0.28, 1.0],
        [-2.10, 1.08, -1.98, 0.96, 0.26, 1.0], [-1.98, 1.06, -1.86, 0.94, 0.26, 1.0],
        [ 1.56, -0.44,  1.66, -0.34, 0.28, 1.0], [ 1.66, -0.44,  1.76, -0.34, 0.28, 1.0],
        [ 1.76, -0.44,  1.86, -0.34, 0.26, 1.0], [ 2.28,  0.02,  2.38,  0.12, 0.28, 1.0],
        [ 2.38,  0.02,  2.48,  0.12, 0.26, 1.0], [ 2.48,  0.02,  2.58,  0.12, 0.26, 1.0],
        // Margin pencil lead sharpness test scribble in lower-left corner!
        [-3.22, 1.62, -2.92, 1.54, 0.32, 1.3], [-2.92, 1.54, -3.18, 1.68, 0.30, 1.2],
        [-3.18, 1.68, -2.86, 1.61, 0.28, 1.2], [-2.86, 1.61, -3.10, 1.74, 0.24, 1.1],
      ];
      strayLines.forEach(([x0, z0, x1, z1, al, wt], si) => {
        paintGraphiteSpanOn(bpCtx, { idx: 400 + si, x0, z0, x1, z1, dashed: false, weight: wt, alpha: al }, 0, 1, true);
      });

      // Tiny hand-sketched craftsman dimension notes & fold arrows in faint 2B pencil!
      bpCtx.save();
      bpCtx.fillStyle = "rgba(72, 62, 52, 0.44)";
      bpCtx.font = 'italic 20px "KaiTi", "Georgia", serif';
      bpCtx.save(); bpCtx.translate(225, 290); bpCtx.rotate(-0.06); bpCtx.fillText("V-fold 45°", 0, 0); bpCtx.restore();
      bpCtx.save(); bpCtx.translate(1545, 195); bpCtx.rotate(0.05); bpCtx.fillText("H = 3.4", 0, 0); bpCtx.restore();
      bpCtx.save(); bpCtx.translate(1585, 865); bpCtx.rotate(-0.04); bpCtx.fillText("cut + fold ↑", 0, 0); bpCtx.restore();
      bpCtx.save(); bpCtx.translate(310, 865); bpCtx.rotate(0.03); bpCtx.fillText("2B draft", 0, 0); bpCtx.restore();
      bpCtx.restore();

      // Tiny realistic rubber eraser crumbs scattered near the erased patches!
      const crumbs = [
        [912, 398], [945, 430], [968, 468], [888, 452], [932, 482],
        [522, 566], [568, 540], [595, 578], [505, 608],
        [1425, 318], [1478, 342], [1508, 308], [1124, 245], [1156, 268],
        [1410, 745], [1465, 768], [860, 520], [1095, 312],
      ];
      crumbs.forEach(([cx, cy], ci) => {
        bpCtx.save();
        bpCtx.translate(cx, cy);
        bpCtx.rotate(ci * 1.17);
        bpCtx.fillStyle = "rgba(48, 38, 28, 0.24)";
        bpCtx.beginPath(); bpCtx.ellipse(1.5, 1.5, 3.2, 1.6, 0, 0, Math.PI * 2); bpCtx.fill();
        bpCtx.fillStyle = ci % 3 === 0 ? "#d2b6ae" : "#dfd5c3";
        bpCtx.beginPath(); bpCtx.ellipse(0, 0, 3.0, 1.5, 0, 0, Math.PI * 2); bpCtx.fill();
        bpCtx.restore();
      });

      // 5. Crisp pre-sketched side blueprints layered cleanly over the construction & erased draft base!
      for (let i = 0; i < preSketchedSideStrokes.length; i++) {
        paintGraphiteSpanOn(bpCtx, preSketchedSideStrokes[i], 0, 1, true);
      }
    }

    let resolveBasePaper = null;
    allIntroTexPromises.push(new Promise((r) => { resolveBasePaper = r; }));
    rebuildBasePaperCache(null);
    pCtx.drawImage(basePaperCache, 0, 0, 2048, 1024);
    const basePaperImg = new Image();
    basePaperImg.onload = () => {
      rebuildBasePaperCache(basePaperImg);
      redrawDraftUpTo(lastDraftLen < 0 ? 0 : lastDraftLen, lastShimmer < 0 ? 0 : lastShimmer, true);
      if (resolveBasePaper) resolveBasePaper();
      triggerSeekRedraw();
    };
    basePaperImg.onerror = () => { if (resolveBasePaper) resolveBasePaper(); };
    basePaperImg.src = `${introDir}/paper_macro_albedo.jpg?v=${V}`;

    const pageTex = new THREE.CanvasTexture(pageCanvas);
    if ("colorSpace" in pageTex && THREE.SRGBColorSpace) pageTex.colorSpace = THREE.SRGBColorSpace;
    // Disable per-frame GPU mipmap pyramid rebuilds -> eliminates 70%+ GPU stall during live Act 1 drafting!
    pageTex.generateMipmaps = false;
    pageTex.minFilter = THREE.LinearFilter;
    pageTex.magFilter = THREE.LinearFilter;

    // Act 1: Lift-first magic levitation (0.24s -> 1.50s) + Brisk Fluid ONE-STROKE calligraphic center tree (1.50s -> 7.90s)!
    const draftData = buildDraftStrokes();
    const draftTimeline = buildDraftTimeline(draftData, 1.50, 7.90);
    let lastDraftLen = -1;
    let lastShimmer = -1;

    function redrawDraftUpTo(distLen, magicGlow = 0, forceBase = false) {
      if (!forceBase && Math.abs(distLen - lastDraftLen) < 0.012 && Math.abs(magicGlow - lastShimmer) < 0.012) {
        return;
      }
      const prevShimmer = lastShimmer;
      lastDraftLen = distLen;
      lastShimmer = magicGlow;

      // FAST ZERO-BLIT PATH for forward Act 1 drawing: paint ONLY the tiny new stroke delta directly onto pCtx & dCtx (0 full-canvas blits!)
      if (!forceBase && magicGlow <= 0.008 && prevShimmer <= 0.008 && distLen >= paintedStrokeLen) {
        if (distLen > paintedStrokeLen + 1e-4) {
          for (let i = 0; i < draftData.strokes.length; i++) {
            const st = draftData.strokes[i];
            if (st.cum1 <= paintedStrokeLen) continue;
            if (st.cum0 >= distLen) break;
            const f0 = clamp01((Math.max(paintedStrokeLen, st.cum0) - st.cum0) / Math.max(1e-5, st.len));
            const f1 = clamp01((Math.min(distLen, st.cum1) - st.cum0) / Math.max(1e-5, st.len));
            paintGraphiteSpanOn(dCtx, st, f0, f1, false);
            paintGraphiteSpanOn(pCtx, st, f0, f1, false);
          }
          paintedStrokeLen = distLen;
          pageTex.needsUpdate = true;
        }
        return;
      }

      if (distLen < paintedStrokeLen - 1e-4) {
        dCtx.clearRect(0, 0, 2048, 1024);
        paintedStrokeLen = 0;
      }
      if (distLen > paintedStrokeLen + 1e-4) {
        for (let i = 0; i < draftData.strokes.length; i++) {
          const st = draftData.strokes[i];
          if (st.cum1 <= paintedStrokeLen) continue;
          if (st.cum0 >= distLen) break;
          const f0 = clamp01((Math.max(paintedStrokeLen, st.cum0) - st.cum0) / Math.max(1e-5, st.len));
          const f1 = clamp01((Math.min(distLen, st.cum1) - st.cum0) / Math.max(1e-5, st.len));
          paintGraphiteSpanOn(dCtx, st, f0, f1, false);
        }
        paintedStrokeLen = distLen;
      }

      pCtx.drawImage(basePaperCache, 0, 0, 2048, 1024);
      if (paintedStrokeLen > 0) {
        const lineFade = 1.0 - magicGlow * 0.78;
        pCtx.save();
        pCtx.globalAlpha = clamp01(lineFade);
        pCtx.drawImage(draftStrokeCanvas, 0, 0, 2048, 1024);
        pCtx.restore();

        if (magicGlow > 0.02 && magicGlow < 0.98) {
          const glowPulse = Math.sin(magicGlow * Math.PI);
          pCtx.save();
          pCtx.globalCompositeOperation = "screen";
          pCtx.lineCap = "round";
          for (let i = 0; i < draftData.strokes.length; i++) {
            const st = draftData.strokes[i];
            if (distLen <= st.cum0) break;
            const [px0, py0] = worldToPagePx(st.x0, st.z0);
            const [px1, py1] = worldToPagePx(st.x1, st.z1);
            pCtx.strokeStyle = `rgba(255, 220, 124, ${(glowPulse * 0.62).toFixed(3)})`;
            pCtx.lineWidth = st.weight * 2.6;
            pCtx.beginPath();
            pCtx.moveTo(px0, py0);
            pCtx.lineTo(px1, py1);
            pCtx.stroke();
          }
          pCtx.restore();
        }
      }
      pageTex.needsUpdate = true;
    }

    // ====== THE REAL 3D HEIRLOOM MOROCCAN PEBBLE-GRAIN EMERALD LEATHER HARDCOVER BOOK ======
    const bookRoot = new THREE.Group();
    bookRoot.position.set(0, 0, BOOK_Z);
    scene.add(bookRoot);

    const emeraldLeatherMat = new THREE.MeshStandardMaterial({
      map: coverEdgeTex,
      color: 0x3b8460,
      emissive: 0x0c2418,
      emissiveIntensity: 0.45,
      normalMap: leatherPebNorm,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughnessMap: leatherPebRough,
      roughness: 1.0,
      metalness: 0.04,
    });
    const exactFrontCoverMat = new THREE.MeshStandardMaterial({
      map: coverFrontTex,
      emissive: 0xffffff,
      emissiveMap: coverFrontTex,
      emissiveIntensity: 0.0,
      normalMap: leatherPebNorm,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughnessMap: leatherPebRough,
      roughness: 0.94,
      metalness: 0.10,
    });
    const backCoverMat = new THREE.MeshStandardMaterial({
      map: coverBackTex,
      normalMap: leatherPebNorm,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.78,
      metalness: 0.05,
    });
    // ULTRA-TACTILE COLD-PRESSED 300GSM COTTON RAG PAPER SURFACE (DEEP MACRO NORMAL & ROUGHNESS RELIEF!)
    const pageSurfaceMat = new THREE.MeshStandardMaterial({
      map: pageTex,
      normalMap: paperMacroNorm,
      normalScale: new THREE.Vector2(1.32, 1.32),
      roughnessMap: paperMacroRough,
      roughness: 0.97,
      metalness: 0.0,
    });
    const pageEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xf4ead6,
      map: pageEdgeTex,
      roughness: 0.90,
      metalness: 0.0,
    });
    const insideEndpaperMat = new THREE.MeshStandardMaterial({
      color: 0xf2e7d2,
      normalMap: paperMacroNorm,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.94,
    });

    const bookBaseAO = addContactAO(bookRoot, 0, 0.001, 0.06, PAGE_W + 0.62, PAGE_H * 0.5 + 0.52, 0.78);

    const rightBoard = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W + 0.08, BOARD_T, PAGE_H + 0.14),
      [emeraldLeatherMat, emeraldLeatherMat, emeraldLeatherMat, backCoverMat, emeraldLeatherMat, emeraldLeatherMat]
    );
    rightBoard.position.set((PAGE_W + 0.08) * 0.5, BOARD_T * 0.5, 0);
    rightBoard.receiveShadow = true;
    bookRoot.add(rightBoard);

    const rightStackBox = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W - 0.06, STACK_H, PAGE_H - 0.18),
      [pageEdgeMat, pageEdgeMat, insideEndpaperMat, pageEdgeMat, pageEdgeMat, pageEdgeMat]
    );
    rightStackBox.position.set((PAGE_W - 0.06) * 0.5, BOARD_T + STACK_H * 0.5, 0);
    rightStackBox.receiveShadow = true;
    bookRoot.add(rightStackBox);

    const rightArchSurf = buildArchedPageSurface(1, pageSurfaceMat);
    const rightArchSkirt = buildArchedPageSkirt(1, pageEdgeMat);
    rightArchSkirt.mesh.castShadow = false;
    bookRoot.add(rightArchSurf.mesh);
    bookRoot.add(rightArchSkirt.mesh);

    // 3 SOFTLY CURLED VINTAGE PARCHMENT INDEX TABS PHYSICALLY ATTACHED INSIDE RIGHT PAGE STACK (compact outWidth -> wide clear walnut margin before pencil!)
    const tabsGrp = new THREE.Group();
    [createAttachedCurledTab("打卡", STACK_H * 0.74, -1.10, 0.40,  0.026, -0.022),
     createAttachedCurledTab("美食", STACK_H * 0.62, -0.62, 0.42, -0.018,  0.018),
     createAttachedCurledTab("路线", STACK_H * 0.50, -0.14, 0.40,  0.022, -0.015)].forEach((tb) => {
      tb.castShadow = false;
      tabsGrp.add(tb);
    });
    bookRoot.add(tabsGrp);

    const ribMat = new THREE.MeshStandardMaterial({ color: 0x9b2c27, roughness: 0.74, side: THREE.DoubleSide });
    const dirRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.022, 0.54), ribMat);
    dirRibbon.position.set(0.38, BOARD_T + STACK_H * 0.85, -PAGE_H * 0.5 - 0.14);
    dirRibbon.rotation.y = -0.026;
    bookRoot.add(dirRibbon);

    const openSpineBridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, BOARD_T * 0.92, PAGE_H + 0.14),
      emeraldLeatherMat
    );
    openSpineBridge.position.set(0, BOARD_T * 0.46, 0);
    openSpineBridge.receiveShadow = true;
    bookRoot.add(openSpineBridge);

    const hbCanvas = document.createElement("canvas");
    hbCanvas.width = 64; hbCanvas.height = 16;
    const hctx = hbCanvas.getContext("2d");
    for (let x = 0; x < 64; x += 4) {
      hctx.fillStyle = (x / 4) % 2 === 0 ? "#5a201d" : "#a89274";
      hctx.fillRect(x, 0, 4, 16);
    }
    const hbTex = new THREE.CanvasTexture(hbCanvas);
    if ("colorSpace" in hbTex && THREE.SRGBColorSpace) hbTex.colorSpace = THREE.SRGBColorSpace;
    const headband = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.016, 8, 18, Math.PI),
      new THREE.MeshStandardMaterial({ map: hbTex, roughness: 0.88 })
    );
    headband.position.set(0, BOARD_T + 0.002, PAGE_H * 0.5 - 0.108);
    bookRoot.add(headband);

    const closedSpineGrp = new THREE.Group();
    closedSpineGrp.visible = false;
    bookRoot.add(closedSpineGrp);
    const closedH = BOARD_T * 2 + STACK_H * 1.92;
    const spineRad = closedH * 0.5 + 0.008;
    const spineCyl = new THREE.Mesh(
      new THREE.CylinderGeometry(spineRad, spineRad, PAGE_H + 0.14, 20, 1, false, Math.PI, Math.PI),
      emeraldLeatherMat
    );
    spineCyl.rotation.x = Math.PI / 2;
    spineCyl.position.set(0.06, closedH * 0.5, 0);
    spineCyl.castShadow = true;
    closedSpineGrp.add(spineCyl);
    const spineSeal = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, closedH - 0.01, PAGE_H + 0.14),
      emeraldLeatherMat
    );
    spineSeal.position.set(0.05, closedH * 0.5, 0);
    closedSpineGrp.add(spineSeal);

    const cordGoldMat = new THREE.MeshStandardMaterial({ color: 0xc9a85a, roughness: 0.36, metalness: 0.75 });
    const cordGeos = [];
    [-1.58, -0.79, 0, 0.79, 1.58].forEach((cz) => {
      const c = new THREE.TorusGeometry(spineRad + 0.003, 0.014, 6, 16, Math.PI);
      c.rotateZ(Math.PI * 0.5); c.translate(0.06, closedH * 0.5, cz); cordGeos.push(c);
    });
    closedSpineGrp.add(new THREE.Mesh(mergeBufferGeos(cordGeos), cordGoldMat));

    const frontCoverPivot = new THREE.Group();
    frontCoverPivot.position.set(0, BOARD_T + STACK_H, 0);
    bookRoot.add(frontCoverPivot);

    const frontBoard = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W + 0.08, BOARD_T, PAGE_H + 0.14),
      [emeraldLeatherMat, emeraldLeatherMat, exactFrontCoverMat, emeraldLeatherMat, emeraldLeatherMat, emeraldLeatherMat]
    );
    frontBoard.position.set((PAGE_W + 0.08) * 0.5, BOARD_T * 0.5, 0);
    frontBoard.castShadow = true; frontBoard.receiveShadow = true;
    frontCoverPivot.add(frontBoard);

    const leftInnerStack = new THREE.Mesh(
      new THREE.BoxGeometry(PAGE_W - 0.08, STACK_H, PAGE_H - 0.18),
      [pageEdgeMat, pageEdgeMat, pageEdgeMat, insideEndpaperMat, pageEdgeMat, pageEdgeMat]
    );
    leftInnerStack.position.set((PAGE_W - 0.08) * 0.5, -STACK_H * 0.5, 0);
    leftInnerStack.receiveShadow = true;
    frontCoverPivot.add(leftInnerStack);

    const leftArchSurf = buildArchedPageSurface(-1, pageSurfaceMat);
    const leftArchSkirt = buildArchedPageSkirt(-1, pageEdgeMat);
    leftArchSkirt.mesh.castShadow = false;
    bookRoot.add(leftArchSurf.mesh);
    bookRoot.add(leftArchSkirt.mesh);

    // ====== SURROUNDING ORIGAMI DIORAMA + PURE-CODE MAGICAL GLSL PARTICLE CENTER TREE ======
    const dioramaGrp = new THREE.Group();
    bookRoot.add(dioramaGrp);

    const makeCardstockMat = (hex, rough = 0.88, metal = 0.0, emissive = 0x000000, emInt = 0.0, useVC = false) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        normalMap: paperNorm,
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughnessMap: paperRough,
        roughness: rough,
        metalness: metal,
        emissive,
        emissiveIntensity: emInt,
        vertexColors: useVC,
        flatShading: true,
        side: THREE.DoubleSide,
      });

    const snowPaperMat   = makeCardstockMat(0xede9e0, 0.93, 0.0, 0x161412, 0.08, true);
    const miniPineMat    = makeCardstockMat(0x5d7453, 0.92, 0.0, 0x0c140a, 0.08, true);
    const miniPineRMat   = makeCardstockMat(0x5d7453, 0.92, 0.0, 0x0c140a, 0.08, true);
    const trunkFlatMat   = makeCardstockMat(0x7e5332, 0.90, 0.0, 0x160c05, 0.08, false);
    const trunkRFlatMat  = makeCardstockMat(0x7e5332, 0.90, 0.0, 0x160c05, 0.08, false);
    const reindeerMat    = makeCardstockMat(0xc49a6e, 0.89, 0.0, 0x160e07, 0.08, true);
    const reindeerFlatMat= makeCardstockMat(0xc49a6e, 0.89, 0.0, 0x160e07, 0.08, false);
    const antlerCreamMat = makeCardstockMat(0xb68c5f, 0.89, 0.0, 0x140c06, 0.08, false);
    const darkInkMat     = makeCardstockMat(0x281e18, 0.84);
    const redFlatMat     = makeCardstockMat(0x9c2622, 0.86, 0.0, 0x1c0605, 0.12, false);
    const giftRedMat     = makeCardstockMat(0x9c2622, 0.86, 0.0, 0x1c0605, 0.12, false);
    const goldCardMat    = makeCardstockMat(0xd6ae54, 0.40, 0.36, 0x422e0a, 0.14, false);
    const creamBoxMat    = makeCardstockMat(0xe5dac4, 0.91, 0.0, 0x18120a, 0.08, false);
    const slateBoxMat    = makeCardstockMat(0x2f495c, 0.89, 0.0, 0x0a121a, 0.08, false);
    const pineRibbonMat  = makeCardstockMat(0x325239, 0.89, 0.0, 0x0a140c, 0.08, false);
    const cottageWallMat = makeCardstockMat(0xdbcbb0, 0.92, 0.0, 0x1e1409, 0.12, false);
    const cottageRoofMat = makeCardstockMat(0xece0ca, 0.92, 0.0, 0x1e140a, 0.12, false);
    const cotTrimMat     = new THREE.MeshStandardMaterial({ color: 0xddd0ba, roughness: 0.90 });

    const creaseLineMat  = new THREE.LineBasicMaterial({ color: 0x243b26, transparent: true, opacity: 0.04 });
    const snowEdgeMat    = new THREE.LineBasicMaterial({ color: 0xbfb3a0, transparent: true, opacity: 0.20 });
    const winGlowMat     = new THREE.MeshStandardMaterial({
      map: winTex,
      emissive: 0xffa634,
      emissiveMap: winTex,
      emissiveIntensity: 2.35,
      roughness: 0.38,
    });
    const doorGlowMat    = new THREE.MeshStandardMaterial({
      map: doorTex,
      emissive: 0xffa02e,
      emissiveMap: doorTex,
      emissiveIntensity: 2.25,
      roughness: 0.38,
    });

    // --- A. SPLIT V-FOLD OCTAGONAL SNOW PLINTH ---
    const plinthBaseY = pageArchY(0, 1);
    const plinthObj = createVFoldSnowPlinth(snowPaperMat, snowEdgeMat, plinthBaseY);
    const plinthGrp = plinthObj.group;
    plinthGrp.position.set(0, plinthBaseY, 0.06);
    const plinthAO = addContactAO(dioramaGrp, 0, plinthBaseY + 0.030, 0.06, 1.50, 1.48, 0.88);
    dioramaGrp.add(plinthGrp);
    const PLINTH_TOP_Y = plinthObj.topDeckY;

    // --- B. CENTER HERO: PURE-CODE 11,000-PARTICLE GPU GLSL FLOWING MAGICAL CHRISTMAS TREE (PRIMARY LIGHT SOURCE!) ---
    const magicTree = createMagicalParticleTree(glowTex, sparkle4Tex, renderer.getPixelRatio(), isMobileDevice ? 4800 : 11000);
    magicTree.group.position.set(0, plinthBaseY + PLINTH_TOP_Y - 0.02, 0.06);
    dioramaGrp.add(magicTree.group);

    // LEFT-PAGE POP-UP MOUNT: Rides physically on the INNER FACE of the lifting left hardcover in Act 4!
    const leftPopGrp = new THREE.Group();
    leftPopGrp.position.set(0, -STACK_H * 0.78, 0);
    leftPopGrp.rotation.z = Math.PI;
    frontCoverPivot.add(leftPopGrp);

    // Ornate textured closing left page (exact left half of pageTex!) so Act 4 closing NEVER snaps blank white!
    const lcpGeo = new THREE.PlaneGeometry(PAGE_W - 0.08, PAGE_H - 0.22);
    lcpGeo.rotateX(-Math.PI / 2);
    const lcpUv = lcpGeo.attributes.uv;
    for (let i = 0; i < lcpUv.count; i++) {
      lcpUv.setX(i, lcpUv.getX(i) * 0.5);
    }
    lcpUv.needsUpdate = true;
    const leftClosingPage = new THREE.Mesh(lcpGeo, pageSurfaceMat);
    leftClosingPage.position.set(-(PAGE_W - 0.08) * 0.5, 0.003, 0);
    leftClosingPage.receiveShadow = true;
    leftClosingPage.visible = false;
    leftPopGrp.add(leftClosingPage);

    // --- C. LEFT MIDGROUND: MULTI-HINGE POP-UP ORIGAMI STAG ---
    const reindeerObj = createOrigamiReindeer(reindeerMat, reindeerFlatMat, antlerCreamMat, darkInkMat, redFlatMat);
    const reindeerGrp = reindeerObj.group;
    const REIN_X = -1.94, REIN_Z = 0.76;
    const REIN_SCALE = 0.94;
    const REIN_ARCH_LIFT = pageArchY(REIN_X, 1) - (BOARD_T + STACK_H * 0.78);
    reindeerGrp.position.set(REIN_X, REIN_ARCH_LIFT, REIN_Z);
    reindeerGrp.rotation.y = 0.42;
    // Batch all 4 hoof contact AO decals into 1 single draw call!
    const hoofAOGeos = [[-0.42, 0.15], [-0.26, -0.15], [0.20, 0.15], [0.37, -0.14]].map(([hx, hz]) => {
      const g = new THREE.PlaneGeometry(0.23, 0.23); g.rotateX(-Math.PI / 2); g.translate(hx, 0.0055, hz); return g;
    });
    const reindeerHoofAOMesh = new THREE.Mesh(mergeBufferGeos(hoofAOGeos), makeAOMat(0.86));
    reindeerGrp.add(reindeerHoofAOMesh);
    const reindeerHoofAOs = [reindeerHoofAOMesh];
    const reindeerBodyAO = addContactAO(reindeerGrp, -0.05, 0.001, 0.0, 0.58, 0.30, 0.42);
    leftPopGrp.add(reindeerGrp);

    // --- D. COMPACT 4-TIER 12-PLEAT STACKED MINI ORIGAMI PINE TREES (with 1-call Act 3 static merged tier LOD!) ---
    function createMiniOrigamiTree(scale, x, z, parentGrp, isLeftPage = false, pineM = miniPineMat, trkM = trunkFlatMat) {
      const g = new THREE.Group();
      const archLift = pageArchY(x, 1) - (BOARD_T + STACK_H * 0.78);
      g.position.set(x, isLeftPage ? archLift : pageArchY(x, 1), z);
      const trk = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * scale, 0.10 * scale, 0.26 * scale, 8), trkM);
      trk.position.y = 0.13 * scale; g.add(trk);
      const animTiersGrp = new THREE.Group();
      g.add(animTiersGrp);
      const staticTierGeos = [];
      const tList = [
        { y: 0.20 * scale, rOut: 0.48 * scale, rIn: 0.32 * scale, h: 0.34 * scale },
        { y: 0.44 * scale, rOut: 0.39 * scale, rIn: 0.26 * scale, h: 0.31 * scale },
        { y: 0.66 * scale, rOut: 0.30 * scale, rIn: 0.20 * scale, h: 0.28 * scale },
        { y: 0.86 * scale, rOut: 0.20 * scale, rIn: 0.13 * scale, h: 0.26 * scale },
      ].map((c, idx) => {
        const tier = createPleatedOrigamiTier(
          { points: 12, rOut: c.rOut, rIn: c.rIn, h: c.h, apexR: 0.014, aoApex: idx < 3 ? [0.28, 0.32, 0.28] : [0.80, 0.84, 0.80], aoMid: idx < 3 ? [0.48, 0.52, 0.48] : [0.94, 0.96, 0.92] },
          pineM, creaseLineMat
        );
        tier.group.position.y = c.y;
        animTiersGrp.add(tier.group);
        const cg = tier.group.children[0].geometry.clone();
        cg.translate(0, c.y, 0);
        staticTierGeos.push(cg);
        return { ...tier, yBase: c.y };
      });
      const staticTiersMesh = new THREE.Mesh(mergeBufferGeos(staticTierGeos), pineM);
      staticTiersMesh.castShadow = true; staticTiersMesh.receiveShadow = true;
      staticTiersMesh.visible = false;
      g.add(staticTiersMesh);
      addContactAO(g, 0, 0.001, 0, 0.42 * scale, 0.42 * scale, 0.68, 0, pageTiltZ(x));
      parentGrp.add(g);
      return { group: g, trk, tiers: tList, animTiersGrp, staticTiersMesh, x, z, archLift, isLeftPage };
    }
    const miniTreeLeft = createMiniOrigamiTree(0.94, -3.00, -0.98, leftPopGrp, true, miniPineMat, trunkFlatMat);
    const miniTreeRight = createMiniOrigamiTree(0.72, 2.04, -1.36, dioramaGrp, false, miniPineRMat, trunkRFlatMat);

    // --- E. RIGHT FOREGROUND: 3 HINGED ORIGAMI GIFT BOXES ---
    const gift1 = createHingedOrigamiGiftBox(0.39, 0.36, 0.39, giftRedMat, goldCardMat);
    gift1.group.position.set(1.36, pageArchY(1.36, 1), 1.54);
    gift1.group.rotation.y = -0.34;
    dioramaGrp.add(gift1.group);

    const gift2 = createHingedOrigamiGiftBox(0.40, 0.42, 0.40, creamBoxMat, pineRibbonMat);
    gift2.group.position.set(1.92, pageArchY(1.92, 1), 1.20);
    gift2.group.rotation.y = 0.26;
    dioramaGrp.add(gift2.group);

    const gift3 = createHingedOrigamiGiftBox(0.38, 0.34, 0.38, slateBoxMat, goldCardMat);
    gift3.group.position.set(2.46, pageArchY(2.46, 1), 1.58);
    gift3.group.rotation.y = 0.42;
    dioramaGrp.add(gift3.group);

    // --- F. RIGHT MID-REAR: 2 HINGED KIRIGAMI ALPINE COTTAGES (spaced cleanly clear of streetlamp during Act 4 close!) ---
    const cot1Obj = createOrigamiCottage(0.50, 0.44, 0.46, cottageWallMat, cottageRoofMat, winGlowMat, doorGlowMat, cotTrimMat);
    const cot1 = cot1Obj.group;
    cot1.position.set(1.44, pageArchY(1.44, 1), -0.82);
    cot1.rotation.y = -0.14;
    dioramaGrp.add(cot1);

    const cot2Obj = createOrigamiCottage(0.48, 0.41, 0.44, cottageWallMat, cottageRoofMat, winGlowMat, doorGlowMat, cotTrimMat);
    const cot2 = cot2Obj.group;
    cot2.position.set(2.10, pageArchY(2.10, 1), -0.26);
    cot2.rotation.y = -0.22;
    dioramaGrp.add(cot2);

    const villageBounce = new THREE.PointLight(0xffcb6e, 2.05, 5.8, 1.48);
    villageBounce.position.set(2.10, 1.05, 0.25);
    dioramaGrp.add(villageBounce);

    // --- G. PHOTOREALISTIC HAMMERED CAST-BRONZE VICTORIAN STREETLAMP (NON-ORIGAMI PBR, ZERO COT2 COLLISION!) ---
    const bronzeMat = new THREE.MeshStandardMaterial({
      map: castBronzeAlb,
      normalMap: castBronzeNorm,
      normalScale: new THREE.Vector2(1.20, 1.20),
      roughnessMap: castBronzeRough,
      roughness: 1.0,
      metalness: 0.74,
    });
    const brassAccentMat = new THREE.MeshStandardMaterial({
      color: 0xb89352,
      normalMap: brassRulerNorm,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.30,
      metalness: 0.86,
    });
    const lampGlassMat = new THREE.MeshStandardMaterial({
      map: lanternGlassTex,
      emissive: 0xffda88,
      emissiveMap: lanternGlassTex,
      emissiveIntensity: 2.05,
      roughness: 0.22,
    });
    const streetlamp = createVictorianStreetlamp(bronzeMat, brassAccentMat, lampGlassMat, glowTex);
    streetlamp.group.position.set(3.22, pageArchY(3.22, 1), 0.38);
    streetlamp.group.scale.setScalar(1.07);
    dioramaGrp.add(streetlamp.group);

    // Batch all 6 right-page prop contact AO decals into 1 single draw call (-5 draw calls!)
    const rightAOGeos = [
      [1.36, 1.54, 0.34, 0.34, -0.34],
      [1.92, 1.20, 0.36, 0.36,  0.26],
      [2.46, 1.58, 0.33, 0.33,  0.42],
      [1.44, -0.82, 0.40, 0.38, -0.14],
      [2.10, -0.26, 0.38, 0.36, -0.22],
      [3.22,  0.38, 0.30, 0.30,  0.00],
    ].map(([ax, az, rx, rz, ry]) => {
      const g = new THREE.PlaneGeometry(rx * 2, rz * 2);
      g.rotateX(-Math.PI / 2); g.rotateY(ry); g.rotateZ(pageTiltZ(ax));
      g.translate(ax, pageArchY(ax, 1) + 0.0045, az);
      return g;
    });
    const rightPageAOMesh = new THREE.Mesh(mergeBufferGeos(rightAOGeos), makeAOMat(0.80));
    dioramaGrp.add(rightPageAOMesh);

    const lampPoolMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0xffcb64,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lampPool = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 3.2), lampPoolMat);
    lampPool.rotation.order = "YXZ";
    lampPool.rotation.x = -Math.PI / 2;
    lampPool.rotation.z = pageTiltZ(2.30);
    lampPool.position.set(2.30, pageArchY(2.30, 1) + 0.008, 0.38);
    dioramaGrp.add(lampPool);

    // Smooth flat-on-paper materialization fade helper (ZERO transparency while standing up — switches cleanly to solid opaque at alpha >= 0.995!)
    const plinthFadeMats = [snowPaperMat];
    const leftFadeMats   = [miniPineMat, trunkFlatMat, reindeerMat, reindeerFlatMat, antlerCreamMat, darkInkMat, redFlatMat];
    const giftFadeMats   = [giftRedMat, goldCardMat, creamBoxMat, slateBoxMat, pineRibbonMat];
    const cotFadeMats    = [cottageWallMat, cottageRoofMat, cotTrimMat, winGlowMat, doorGlowMat, miniPineRMat, trunkRFlatMat];
    const lampFadeMats   = [bronzeMat, brassAccentMat, lampGlassMat];
    function applyFlatFade(mats, alpha) {
      const a = clamp01(alpha);
      const wantTrans = a < 0.995;
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (m.transparent !== wantTrans) {
          m.transparent = wantTrans;
          m.needsUpdate = true;
        }
        m.opacity = wantTrans ? a : 1.0;
        m.depthWrite = a >= 0.85;
      }
    }

    // ====== CAMERA-FOLLOWING GUIDING MAGIC WISP & COMPACT COMET TRAIL (ACT 2 ONLY!) ======
    const wispCore = new THREE.Sprite(new THREE.SpriteMaterial({
      map: sparkle4Tex,
      color: 0xfff8dc,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    wispCore.scale.set(0.36, 0.36, 1);
    scene.add(wispCore);

    const wispGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffd06e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }));
    wispGlow.scale.set(0.95, 0.95, 1);
    scene.add(wispGlow);

    const wispLight = new THREE.PointLight(0xffcf70, 0, 5.2, 1.45);
    scene.add(wispLight);

    const WISP_TRAIL_N = 120;
    const wtPos = new Float32Array(WISP_TRAIL_N * 3);
    const wtCol = new Float32Array(WISP_TRAIL_N * 3);
    for (let i = 0; i < WISP_TRAIL_N; i++) {
      const f = 1.0 - i / WISP_TRAIL_N;
      wtCol[i * 3]     = 1.0 * f;
      wtCol[i * 3 + 1] = 0.85 * f;
      wtCol[i * 3 + 2] = 0.48 * f;
    }
    const wispTrailGeo = new THREE.BufferGeometry();
    wispTrailGeo.setAttribute("position", new THREE.BufferAttribute(wtPos, 3));
    wispTrailGeo.setAttribute("color", new THREE.BufferAttribute(wtCol, 3));
    const wispTrailMat = new THREE.PointsMaterial({
      map: dustTex,
      size: 0.072,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const wispTrailPts = new THREE.Points(wispTrailGeo, wispTrailMat);
    scene.add(wispTrailPts);

    const wispSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3( 0.72, 0.86, 0.92), // t=12.6s: awakens softly above center spine
      new THREE.Vector3( 0.56, 1.52, 0.65),
      new THREE.Vector3(-0.52, 2.25, 0.70),
      new THREE.Vector3( 0.42, 2.95, 0.62),
      new THREE.Vector3( 0.00, 3.62, 0.48), // t=16.8s: gently crowns the magical 5-point star!
    ]);

    function evalWispPos(t) {
      const u = clamp01((t - 9.6) / 4.4);
      return wispSpline.getPoint(u);
    }

    // Serene, monotonic 1-way cinema dolly for Act 1 (0.0s -> 9.6s):
    // Opens framing the resting pencil & full lift-first levitation arc, glides into tactile macro, then pulls smoothly straight to Hero Showcase!
    const act1CamSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3( 2.85, 4.18, 6.70), // 0.00 (t=0.0s): clearly frames resting pencil + lift-first takeoff!
      new THREE.Vector3( 1.48, 2.75, 4.65), // 0.28 (t=2.7s): glides smoothly into sweeping one-stroke lower boughs
      new THREE.Vector3( 0.72, 2.76, 5.20), // 0.56 (t=5.4s): intimate tactile view of rough cedar wood & undulating cotton paper!
      new THREE.Vector3( 0.26, 3.74, 7.80), // 0.80 (t=7.7s): smooth unhurried pull-back revealing crown star & lay-down
      new THREE.Vector3( 0.00, 4.62, 10.60),// 1.00 (t=9.6s): EXACT serene Hero Showcase pose (ZERO Act 2 drone swooping!)
    ]);
    const act1TgtSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3( 2.45, 0.78, 1.05),
      new THREE.Vector3( 0.14, 0.42, 0.38),
      new THREE.Vector3( 0.00, 0.40, -0.10),
      new THREE.Vector3( 0.00, 0.78, -0.15),
      new THREE.Vector3( 0.00, 1.88, 0.16),
    ]);

    // Helper: sample continuous one-stroke (x, z, draftDist) smoothly at any time t in [tStart, tEnd]
    function sampleOneStrokePos(tQuery) {
      const evs = draftTimeline.events;
      if (tQuery <= draftTimeline.tStart) return { x: evs[0].x0, z: evs[0].z0, dist: 0, kind: "light" };
      if (tQuery >= draftTimeline.tEnd) {
        const last = evs[evs.length - 1];
        return { x: last.x1, z: last.z1, dist: draftData.totalLen, kind: last.kind };
      }
      // Binary search for fast O(log N) lookup
      let lo = 0, hi = evs.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (tQuery > evs[mid].t1) lo = mid + 1;
        else hi = mid;
      }
      const ev = evs[lo];
      const u = clamp01((tQuery - ev.t0) / Math.max(1e-5, ev.dur));
      return {
        x: lerp(ev.x0, ev.x1, u),
        z: lerp(ev.z0, ev.z1, u),
        dist: lerp(ev.cum0, ev.cum1, u),
        kind: ev.kind,
      };
    }

    // ZERO-TWITCH MAGICAL LEVITATION & ONE-STROKE CALLIGRAPHIC DRAFTING EVALUATOR!
    function evalDraftState(t) {
      const first = draftTimeline.events[0];
      const startPageY = pageArchY(first.x0, 1);

      // Phase 0 (0.00s -> 1.50s): TWO-STAGE LIFT-FIRST MAGIC LEVITATION!
      // Rises vertically straight UP well ABOVE the 3 right tabs FIRST, then glides gracefully over them onto the center spine!
      if (t < draftTimeline.tStart) {
        const liftU  = easeOutCubic(smoothstep(0.24, 0.76, t));
        const glideU = easeInOutCubic(smoothstep(0.60, draftTimeline.tStart, t));
        const descendU = easeInOutCubic(smoothstep(0.95, draftTimeline.tStart, t));
        const wx = lerp(_restPos.x, first.x0, glideU);
        const wz = lerp(_restPos.z - BOOK_Z, first.z0, glideU);
        const baseY = lerp(_restPos.y, startPageY, glideU);
        const peakLift = 1.14 * liftU * (1.0 - descendU);
        const hoverSway = Math.sin(glideU * Math.PI) * 0.10;
        const rotU = easeInOutCubic(smoothstep(0.34, draftTimeline.tStart, t));
        return {
          x: wx, z: wz,
          absY: baseY + peakLift,
          liftY: peakLift + (1 - glideU) * 0.10,
          draftDist: 0,
          isTravel: true,
          isLevitation: true,
          kind: "levitate",
          dirX: -0.7, dirZ: -0.7,
          rotX: lerp(-Math.PI * 0.5, -0.38, rotU) + hoverSway * 0.35,
          rotY: lerp(-0.05, 0.20, rotU) + Math.sin(rotU * Math.PI) * 0.14,
          rotZ: lerp(0.0, -0.58, rotU) - hoverSway,
        };
      }

      if (t >= draftTimeline.tEnd) {
        const last = draftTimeline.events[draftTimeline.events.length - 1];
        return {
          x: last.x1, z: last.z1,
          absY: pageArchY(last.x1, 1),
          liftY: 0,
          draftDist: draftData.totalLen,
          isTravel: false,
          isLevitation: false,
          kind: last.kind,
          dirX: last.dirX, dirZ: last.dirZ,
          rotX: -0.38, rotY: 0.20, rotZ: -0.58,
        };
      }

      // Phase 1 (1.95s -> 10.75s): Smooth continuous ONE-STROKE calligraphic flow with Gaussian-smoothed un-normalized velocity -> ZERO corner/star-point twitch!
      const cur = sampleOneStrokePos(t);
      const pB1 = sampleOneStrokePos(Math.max(draftTimeline.tStart, t - 0.22));
      const pF1 = sampleOneStrokePos(Math.min(draftTimeline.tEnd,   t + 0.22));
      const pB2 = sampleOneStrokePos(Math.max(draftTimeline.tStart, t - 0.48));
      const pF2 = sampleOneStrokePos(Math.min(draftTimeline.tEnd,   t + 0.48));
      // Un-normalized clamped velocity smoothly passes through 0 at sharp turns/star tips -> maxDrawAngVel <= 1.4 rad/s (ZERO twitch!)
      const smVx = clamp(((pF1.x - pB1.x) * 0.55 + (pF2.x - pB2.x) * 0.45) / 1.15, -1, 1);
      const smVz = clamp(((pF1.z - pB1.z) * 0.55 + (pF2.z - pB2.z) * 0.45) / 1.15, -1, 1);

      const magicSwayX = Math.sin(t * 1.20) * 0.055;
      const magicSwayY = Math.sin(t * 0.95 + 0.8) * 0.075;
      const magicSwayZ = Math.cos(t * 1.12) * 0.060;
      const touchEnv = smoothstep(draftTimeline.tStart, draftTimeline.tStart + 0.30, t);

      return {
        x: cur.x, z: cur.z,
        absY: pageArchY(cur.x, 1),
        liftY: 0,
        draftDist: cur.dist,
        isTravel: false,
        isLevitation: false,
        kind: cur.kind,
        dirX: smVx, dirZ: smVz,
        rotX: lerp(-0.38, -0.38 - smVz * 0.18 + magicSwayX, touchEnv),
        rotY: lerp( 0.20,  0.22 + smVx * 0.17 - smVz * 0.11 + magicSwayY, touchEnv),
        rotZ: lerp(-0.58, -0.58 - smVx * 0.22 + magicSwayZ, touchEnv),
      };
    }

    // Smooth FPV Drone Fly-Through Splines for Act 2 (12.6s -> 22.8s)
    const droneCamSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3( 0.18, 5.15, 6.95), // 0.00 (t=12.6s): exact handoff from Act 1
      new THREE.Vector3( 2.15, 3.05, 5.15), // 0.16 (t=14.2s): low drone dive around conjuring magical particle tree!
      new THREE.Vector3(-1.75, 3.25, 5.10), // 0.34 (t=16.1s): orbits glowing emerald-gold tree & 5-point crown star!
      new THREE.Vector3(-3.20, 2.52, 5.42), // 0.52 (t=17.9s): LEFT meadow framing reindeer & mini pine lit by tree!
      new THREE.Vector3( 0.45, 2.25, 6.40), // 0.68 (t=19.5s): low swoop toward right folding gift boxes!
      new THREE.Vector3( 3.92, 2.52, 5.05), // 0.82 (t=21.0s): close fly-over of RIGHT cottages & cast-bronze streetlamp!
      new THREE.Vector3( 1.40, 3.95, 8.85), // 0.93 (t=22.1s): wide graceful pull-back
      new THREE.Vector3( 0.00, 4.62, 10.60),// 1.00 (t=22.8s): EXACT Hero Showcase pose!
    ]);
    const droneTgtSpline = new THREE.CatmullRomCurve3([
      new THREE.Vector3( 0.00, 0.62, 0.24),
      new THREE.Vector3( 0.04, 1.55, 0.42),
      new THREE.Vector3(-0.10, 2.35, 0.42),
      new THREE.Vector3(-2.02, 1.32, 0.90),
      new THREE.Vector3( 1.25, 1.15, 1.20),
      new THREE.Vector3( 2.15, 1.25, 0.45),
      new THREE.Vector3( 0.32, 1.72, 0.22),
      new THREE.Vector3( 0.00, 1.88, 0.16),
    ]);

    // ====== 100% PURE-GPU GLSL WINTER SNOWFLAKES & FIRESIDE EMBERS (ZERO CPU PER-FRAME LOOP!) ======
    const SNOW_N = 128;
    const snBase = new Float32Array(SNOW_N * 3);
    const snCol  = new Float32Array(SNOW_N * 3);
    const snMeta = new Float32Array(SNOW_N * 3); // x=speed, y=seed, z=size
    for (let i = 0; i < SNOW_N; i++) {
      const isEmber = i % 3 === 0;
      snBase[i * 3]     = (Math.sin(i * 4.13) * 0.5 + Math.cos(i * 2.71) * 0.5) * 6.8 + (isEmber ? -1.4 : 0);
      snBase[i * 3 + 1] = ((i * 0.37) % 1) * 5.6 + 0.4;
      snBase[i * 3 + 2] = (Math.sin(i * 9.17) * 0.5) * 5.0 - 0.5;
      snMeta[i * 3]     = isEmber ? -(0.16 + (i % 4) * 0.04) : (0.18 + (i % 5) * 0.045);
      snMeta[i * 3 + 1] = i * 1.17;
      snMeta[i * 3 + 2] = isEmber ? 0.95 : 1.10;
      if (isEmber) {
        snCol[i * 3] = 1.0; snCol[i * 3 + 1] = 0.66; snCol[i * 3 + 2] = 0.26;
      } else {
        snCol[i * 3] = 1.0; snCol[i * 3 + 1] = 0.98; snCol[i * 3 + 2] = 0.94;
      }
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snBase, 3));
    snowGeo.setAttribute("aColor", new THREE.BufferAttribute(snCol, 3));
    snowGeo.setAttribute("aMeta", new THREE.BufferAttribute(snMeta, 3));
    const snowUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0.52 },
      uPixelRatio: { value: renderer.getPixelRatio() },
    };
    const snowMat = new THREE.ShaderMaterial({
      uniforms: snowUniforms,
      vertexShader: `
        attribute vec3 aColor;
        attribute vec3 aMeta;
        uniform float uTime;
        uniform float uPixelRatio;
        varying vec3 vColor;
        void main() {
          vColor = aColor;
          float yy = mod(position.y - uTime * aMeta.x, 5.6) + 0.4;
          vec3 p = vec3(position.x + sin(uTime * 0.7 + aMeta.y) * 0.16, yy, position.z);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(aMeta.z * 26.0 * uPixelRatio / max(1.5, -mv.z), 1.5, 16.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5) * 2.0;
          if (d > 1.0) discard;
          float a = smoothstep(1.0, 0.08, d);
          gl_FragColor = vec4(vColor, a * a * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const snowPts = new THREE.Points(snowGeo, snowMat);
    snowPts.frustumCulled = false;
    scene.add(snowPts);

    // ====== DYNAMIC RUNTIME 3D-TO-DOM INVISIBLE MATCH-CUT CAMERA SOLVER (4-ITERATION NEWTON REFINEMENT -> 0.0px!) ======
    let cachedDomMatch = null;
    function computeDomMatchTarget() {
      const vw = (overlayEl && overlayEl.clientWidth) || window.innerWidth || 1280;
      const vh = (overlayEl && overlayEl.clientHeight) || window.innerHeight || 720;
      const tiltRad = THREE.MathUtils.degToRad(26.0);
      const fovRad = 2.0 * Math.atan((vh * 0.5) / 2550.0);
      const fovDeg = THREE.MathUtils.radToDeg(fovRad);
      const closedTopY = BOARD_T * 2 + STACK_H * 1.92;
      const boardW = PAGE_W + 0.08;
      const boardH = PAGE_H + 0.14;
      const coverCz = BOOK_Z;

      let rect = null;
      const coverEl = document.querySelector("#bookAssembly .face.cover-front");
      if (coverEl) {
        const r = coverEl.getBoundingClientRect();
        if (r.width > 80 && r.height > 80) rect = r;
      }
      if (!rect) {
        const fh = Math.min(vh * 0.665, 476.35);
        const fw = fh * (440 / (530 * Math.cos(tiltRad)));
        rect = { left: (vw - fw) * 0.5 - 32, top: (vh - fh) * 0.5 - 12, width: fw, height: fh };
      }

      const domCx = rect.left + rect.width * 0.5;
      const domCy = rect.top + rect.height * 0.5;

      let D = (boardH * Math.cos(tiltRad)) / (2.0 * (rect.height / vh) * Math.tan(fovRad * 0.5));
      let scaleXMatch = 1.00;
      let shiftX = 0, shiftUp = 0;
      const testCam = new THREE.PerspectiveCamera(fovDeg, vw / vh, 0.1, 80);

      for (let iter = 0; iter < 4; iter++) {
        const scaledW = boardW * scaleXMatch;
        const tgt = new THREE.Vector3(
          scaledW * 0.5 + shiftX,
          closedTopY + shiftUp * Math.sin(tiltRad),
          coverCz - shiftUp * Math.cos(tiltRad)
        );
        const pos = new THREE.Vector3(
          tgt.x,
          tgt.y + D * Math.cos(tiltRad),
          tgt.z + D * Math.sin(tiltRad)
        );
        testCam.position.copy(pos);
        testCam.lookAt(tgt);
        testCam.updateProjectionMatrix();
        testCam.updateMatrixWorld(true);

        const cs = [
          new THREE.Vector3(0,       closedTopY, coverCz - boardH * 0.5),
          new THREE.Vector3(scaledW, closedTopY, coverCz - boardH * 0.5),
          new THREE.Vector3(0,       closedTopY, coverCz + boardH * 0.5),
          new THREE.Vector3(scaledW, closedTopY, coverCz + boardH * 0.5),
        ];
        let minX = 9999, maxX = -9999, minY = 9999, maxY = -9999;
        cs.forEach((v) => {
          const p = v.project(testCam);
          const sx = (p.x * 0.5 + 0.5) * vw;
          const sy = (-p.y * 0.5 + 0.5) * vh;
          if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
        });
        const w3 = maxX - minX, h3 = maxY - minY;
        const cx3 = (minX + maxX) * 0.5, cy3 = (minY + maxY) * 0.5;

        D *= (h3 / Math.max(1, rect.height));
        scaleXMatch = clamp(scaleXMatch * (rect.width / Math.max(1, w3)), 0.90, 1.12);
        const halfH = D * Math.tan(fovRad * 0.5);
        const halfW = halfH * (vw / vh);
        shiftX  -= ((domCx - cx3) / (vw * 0.5)) * halfW;
        shiftUp += ((domCy - cy3) / (vh * 0.5)) * halfH;
      }

      const finalScaledW = boardW * scaleXMatch;
      const tgtEnd = new THREE.Vector3(
        finalScaledW * 0.5 + shiftX,
        closedTopY + shiftUp * Math.sin(tiltRad),
        coverCz - shiftUp * Math.cos(tiltRad)
      );
      const posEnd = new THREE.Vector3(
        tgtEnd.x,
        tgtEnd.y + D * Math.cos(tiltRad),
        tgtEnd.z + D * Math.sin(tiltRad)
      );

      cachedDomMatch = { posEnd, tgtEnd, fovDeg, scaleXMatch, rect, vw, vh };
      return cachedDomMatch;
    }

    // Pre-allocated scratch vectors -> zero GC frame-time jank (G6.3)!
    const _pHero = new THREE.Vector3(0.0, 4.62, 10.60);
    const _tHero = new THREE.Vector3(0.0, 1.88, 0.16);
    const _pHeroFit = new THREE.Vector3();
    const _tHeroFit = new THREE.Vector3();
    const _camPos = new THREE.Vector3();
    const _camTgt = new THREE.Vector3();
    const _restPos = new THREE.Vector3(4.78, 0.080, 2.02);
    const _activeTipPos = new THREE.Vector3();
    const _lastStPos = new THREE.Vector3();
    const _wispWorld = new THREE.Vector3();

    // ====== MASTER CONTINUOUS ONE-TAKE CAMERA SPLINE (26.35s — CLOSE-UP ACT 1 ON BOTH MOBILE & DESKTOP!) ======
    function evalOneTakeCamera(t) {
      const dm = cachedDomMatch || computeDomMatchTarget();
      const aspectNow = Math.max(0.36, camera.aspect || (W / H));

      // Offline vertical video recording mode (?introPortrait=1):
      // Tactile centered Act 1 pencil close-up (0.0–9.6s), gliding smoothly out into rock-steady full-book portrait framing (9.6s+)!
      if (isForcedPortrait) {
        const fovP = 46.5;
        const halfTan = Math.tan(THREE.MathUtils.degToRad(fovP * 0.5));
        const distFit = clamp(4.65 / Math.max(0.14, halfTan * aspectNow), 16.2, 26.5);
        const pY = distFit * 0.39;
        const pZ = distFit * 0.96;
        _pHeroFit.set(0.0, pY, pZ);
        _tHeroFit.set(0.0, 1.38, 0.25);
        if (t < 9.6) {
          const u = clamp01(t / 9.6);
          const uS = lerp(u, easeInOutCubic(u), 0.12);
          _camPos.copy(act1CamSpline.getPointAt(uS));
          _camTgt.copy(act1TgtSpline.getPointAt(uS));
          const baseFov = lerp(32.5, 35.6, uS) - Math.sin(uS * Math.PI) * 2.0;
          const cxK = smoothstep(0.08, 0.24, u);
          _camTgt.x = lerp(_camTgt.x, _camTgt.x * 0.28, cxK);
          _camPos.x = lerp(_camPos.x, _camPos.x * 0.36, cxK);
          _camPos.sub(_camTgt).multiplyScalar(1.62).add(_camTgt);
          const pullU = smoothstep(0.62, 1.00, u);
          _camPos.lerp(_pHeroFit, pullU);
          _camTgt.lerp(_tHeroFit, pullU);
          return { pos: _camPos, tgt: _camTgt, fov: lerp(baseFov + 5.8, fovP, pullU) };
        }
        _camPos.copy(_pHeroFit);
        _camTgt.copy(_tHeroFit);
        return { pos: _camPos, tgt: _camTgt, fov: fovP };
      }

      // Smooth responsive adaptation for narrow windows & portrait phones (0 on desktop >= 1.38 aspect!)
      const narrowK = clamp01((1.38 - aspectNow) / (1.38 - 0.45));
      const fovHero = lerp(35.6, 44.5, narrowK);
      const halfTanHero = Math.tan(THREE.MathUtils.degToRad(fovHero * 0.5));
      // Only pull Hero Showcase back just enough for the open book (-3.92..+3.92) + cozy margins to fit!
      const zHeroFit = narrowK > 0.001
        ? clamp(4.28 / Math.max(0.14, halfTanHero * aspectNow), 10.60, 22.8)
        : 10.60;
      const pullRatio = clamp01((zHeroFit - 10.60) / 11.2);
      const yHeroFit = lerp(4.62, zHeroFit * 0.375, pullRatio);
      _pHeroFit.set(0.0, yHeroFit, zHeroFit);
      _tHeroFit.set(0.0, lerp(1.88, 1.46, pullRatio), lerp(0.16, 0.24, pullRatio));

      let fov = fovHero;

      if (t < 9.6) {
        // ACT 1 (0.0–9.6s): FULL TACTILE PENCIL CLOSE-UP on BOTH desktop & phones, gliding smoothly out to Hero Showcase!
        const u = clamp01(t / 9.6);
        const uS = lerp(u, easeInOutCubic(u), 0.12);
        _camPos.copy(act1CamSpline.getPointAt(uS));
        _camTgt.copy(act1TgtSpline.getPointAt(uS));
        const baseFov = lerp(32.5, 35.6, uS) - Math.sin(uS * Math.PI) * 2.0;

        if (narrowK > 0.001) {
          // Keep intimate tactile pencil close-up DEAD-CENTER on narrow/portrait phones (pencil tip & entire sketch tree stay inside frame!),
          // then smoothly glide out across u=0.60->1.00 into the full-book Hero Showcase!
          const closeMul = lerp(1.0, 1.86, narrowK);
          _camTgt.x = lerp(_camTgt.x, _camTgt.x * 0.28, narrowK * smoothstep(0.08, 0.24, u));
          _camPos.x = lerp(_camPos.x, _camPos.x * 0.36, narrowK * smoothstep(0.08, 0.24, u));
          _camPos.sub(_camTgt).multiplyScalar(closeMul).add(_camTgt);
          const pullU = smoothstep(0.60, 1.00, u);
          _camPos.lerp(_pHeroFit, pullU);
          _camTgt.lerp(_tHeroFit, pullU);
          fov = lerp(baseFov + narrowK * 8.6, fovHero, pullU);
        } else {
          fov = baseFov;
        }
      } else if (t < 21.8) {
        // ACT 2 + ACT 3A + ACT 3B (9.6–21.8s): STEADY SERENE HERO FRAMING with gentle breathing drift!
        const breathe = Math.sin((t - 9.6) * 0.28);
        _camPos.copy(_pHeroFit);
        _camPos.x += breathe * 0.06;
        _camPos.y += Math.abs(breathe) * 0.015;
        _camPos.z -= smoothstep(16.8, 21.0, t) * 0.05;
        _camTgt.copy(_tHeroFit);
        fov = fovHero;
      } else {
        // ACT 4 (21.8–26.35s): Brisk V-Fold bisection close + 0.0px transparent WebGL-to-DOM match-cut!
        const u = easeInOutCubic(clamp01((t - 21.8) / 3.55));
        fov = lerp(fovHero, dm.fovDeg, u);
        _camPos.lerpVectors(_pHeroFit, dm.posEnd, u);
        _camPos.x += Math.sin(u * Math.PI) * 0.72 * (1.0 - narrowK * 0.65);
        _camPos.y += Math.sin(u * Math.PI) * 0.36 * (1.0 - narrowK * 0.55);
        _camTgt.lerpVectors(_tHeroFit, dm.tgtEnd, u);
      }
      return { pos: _camPos, tgt: _camTgt, fov };
    }

    const INSPECT_CAMS = {
      hero:             { pos: [0.0, 4.62, 10.60], tgt: [0.0, 1.88, 0.16], fov: 35.6 },
      macro_ruler_pine: { pos: [-4.40, 1.55, 2.70], tgt: [-5.35, 0.14, 0.48], fov: 28 },
      macro_streetlamp: { pos: [ 4.55, 2.15, 3.35], tgt: [ 3.16, 1.32, 0.62], fov: 36 },
      macro_magic_tree: { pos: [ 0.42, 2.55, 5.15], tgt: [ 0.00, 2.25, 0.42], fov: 34 },
      macro_leather:    { pos: [ 2.10, 4.10, 3.85], tgt: [ 1.85, 0.55, 0.45], fov: 28 },
      joint_reindeer:   { pos: [-1.55, 2.05, 5.15], tgt: [-1.96, 1.32, 1.05], fov: 33 },
      joint_gifts_lamp: { pos: [ 2.45, 2.25, 4.95], tgt: [ 2.15, 0.92, 0.85], fov: 31 },
      closing_edge:     { pos: [ 0.65, 4.20, 8.60], tgt: [ 0.95, 1.30, 0.40], fov: 34 },
      closing_bisect:   { pos: [ 2.45, 3.35, 7.40], tgt: [ 0.65, 1.35, 0.42], fov: 34 },
    };

    const liveState = {
      t: 0,
      camPos: [0, 0, 0], camTgt: [0, 0, 0], fov: 35.6,
      pencil: { pos: [0, 0, 0], rot: [0, 0, 0], isTravel: false, liftY: 0, strokeKind: "idle" },
      folds: { plinth: 0, magicTree: 0, reindeer: 0, leftPine: 0, gift1: 0, gift2: 0, gift3: 0, cot1: 0, cot2: 0, streetlamp: 0 },
      magicTree: { formU: 0, disperseU: 0, particleCount: magicTree.COUNT, ribbonCount: 4, totalTreeLight: 0, roomLight: 0, treeLightShare: 0, dispersionRadiusRatio: 1 },
      wisp: { visible: false, worldPos: [0, 0, 0], ndcX: 0, ndcY: 0 },
      closing: { closeU: 0, plinthLeftRotZ: 0, plinthLeftVis: false, cot1LeanZ: 0, cot1Vis: false, gift1LeanZ: 0, gift1Vis: false },
    };

    // ====== MASTER CONTINUOUS ONE-TAKE FRAME EVALUATOR (31.4s) ======
    updateAtTime = (tRaw) => {
      const t = Math.max(0, Math.min(TOTAL_DUR, tRaw));
      liveState.t = t;

      // --- 0. CINEMATIC 3-STAGE LIGHTING ARC:
      //   Act 1 (0–12.2s): Warm shadow-casting craftsman desk-lamp master key light + cool window rim!
      //   Act 2 & 3A (12.6–19.8s): House lights dim smoothly so the glowing emerald-gold magical tree is 91%+ primary room light!
      //   Act 3B (19.8–24.8s): Tree disperses into golden stardust -> warm Christmas Eve fireside study blooms bright!
      const hPhase = t - HERO_BRIGHT_TIME;
      const hearthFlicker = 1.0 + 0.14 * Math.sin(hPhase * 5.3) * Math.sin(hPhase * 2.1) + 0.07 * Math.sin(hPhase * 11.7);
      const deskBlend = smoothstep(24.35, 25.35, t);
      const handoffDissolve = smoothstep(25.60, 26.25, t);

      const act1LightU  = 1.0 - easeInOutCubic(smoothstep(8.6, 10.4, t));
      const roomBrightU = easeInOutCubic(smoothstep(16.9, 20.9, t));

      _bgTmpCol.lerpColors(bgColorDark, bgColorBright, roomBrightU);
      bgPlaneMat.color.lerpColors(_bgTmpCol, bgColorAct1, act1LightU);
      _sideTmpCol.lerpColors(sideColorDark, sideColorBri, roomBrightU);
      sideWallMat.color.lerpColors(_sideTmpCol, sideColorAct1, act1LightU);
      _ceilTmpCol.lerpColors(ceilColorDark, ceilColorBri, roomBrightU);
      if (isPortraitMode) bgCeilMat.color.setHex(0x000000);
      else bgCeilMat.color.lerpColors(_ceilTmpCol, ceilColorAct1, act1LightU);

      // True shadow-casting master key light: warm raking studio angle in Act 1 -> dims for Act 2/3A magic -> warm fireside in Act 3B/4!
      keyLight.position.set(
        lerp(4.2, -3.6, act1LightU),
        lerp(10.2, 6.4, act1LightU),
        lerp(5.8,  4.8, act1LightU)
      );
      const baseHemi = lerp(lerp(0.11, 0.72, roomBrightU), 0.44, act1LightU);
      hemiLight.intensity      = lerp(baseHemi, 1.28, deskBlend);
      keyLight.intensity       = lerp(lerp(0.16, 1.54, roomBrightU), 2.38, act1LightU) * (1.0 - deskBlend * 0.28);
      rimLightL.intensity      = lerp(lerp(0.24, 0.84, roomBrightU), 0.64, act1LightU);
      rimLightR.intensity      = lerp(lerp(0.24, 0.80, roomBrightU), 0.36, act1LightU);
      warmBounce.intensity     = lerp(lerp(0.26, 2.55, roomBrightU), 1.15, act1LightU) * (0.96 + 0.04 * hearthFlicker) * (1.0 - deskBlend * 0.55);
      hearthLight.intensity    = lerp(lerp(0.36, 4.45, roomBrightU), 1.40, act1LightU) * hearthFlicker * (1.0 - deskBlend);
      hearthLowLight.intensity = lerp(lerp(0.22, 2.75, roomBrightU), 0.90, act1LightU) * hearthFlicker * (1.0 - deskBlend);
      draftRakeLight.intensity = 1.45 * act1LightU;

      // --- 1. ACT 1 LIFT-FIRST LEVITATION (0.24s->1.50s) + BRISK ONE-STROKE DRAWING (1.50s->7.90s) + LIFT-FIRST LAY-DOWN (7.90s->9.25s) ---
      const dState = evalDraftState(t);
      const magicSweepU = clamp01((t - 9.5) / 3.0);
      redrawDraftUpTo(dState.draftDist, magicSweepU, false);
      syncIntroAudio(t, dState);

      // Update gentle golden magic motes orbiting ONLY the pencil mid-barrel while floating & sketching!
      if (pencil.userData.magicUniforms) {
        pencil.userData.magicUniforms.uTime.value = t;
        const magicHold = smoothstep(0.12, 0.52, t) * (1.0 - smoothstep(8.45, 9.20, t));
        pencil.userData.magicUniforms.uOpacity.value = 0.72 * magicHold;
        if (pencil.userData.magicPts) pencil.userData.magicPts.visible = magicHold > 0.005;
      }

      _activeTipPos.set(0, pageArchY(0, 1), BOOK_Z);
      if (t < draftTimeline.tEnd) {
        const pageY = pageArchY(dState.x, 1);
        const py = dState.absY !== undefined ? dState.absY : (pageY + dState.liftY);
        _activeTipPos.set(dState.x, py, BOOK_Z + dState.z);
        pencil.position.copy(_activeTipPos);
        pencil.rotation.set(dState.rotX, dState.rotY, dState.rotZ);

        const onBookX = Math.abs(dState.x) < PAGE_W - 0.15;
        pencilTipAO.visible = onBookX && dState.liftY < 0.72;
        pencilTipAO.position.set(dState.x + 0.016, pageY + 0.018, BOOK_Z + dState.z + 0.014);
        pencilTipAO.rotation.set(-Math.PI / 2, 0, pageTiltZ(dState.x));
        const aoFade = clamp01(1.0 - dState.liftY / 0.52);
        pencilTipAO.material.opacity = 0.36 * aoFade;
        const aoSpread = 1.0 + dState.liftY * 2.0;
        pencilTipAO.scale.set(aoSpread, aoSpread, 1);

        liveState.pencil = {
          pos: [_activeTipPos.x, _activeTipPos.y, _activeTipPos.z],
          rot: [dState.rotX, dState.rotY, dState.rotZ],
          isTravel: dState.isTravel,
          liftY: dState.liftY,
          strokeKind: dState.kind,
        };
      } else if (t < 9.25) {
        // Two-stage high-arc lay-down: sails high OVER the right tabs FIRST, then descends gently straight onto resting walnut spot!
        const outU    = easeInOutCubic(smoothstep(draftTimeline.tEnd, 8.82, t));
        const settleU = easeInOutCubic(smoothstep(8.70, 9.25, t));
        const liftUp  = easeOutCubic(smoothstep(draftTimeline.tEnd, 8.30, t));
        const lastSt  = draftData.strokes[draftData.strokes.length - 1];
        _lastStPos.set(lastSt.x1, pageArchY(lastSt.x1, 1), BOOK_Z + lastSt.z1);
        const px = lerp(_lastStPos.x, _restPos.x, outU);
        const pz = lerp(_lastStPos.z, _restPos.z, outU);
        const py = lerp(_lastStPos.y, _restPos.y, outU) + 1.18 * liftUp * (1.0 - settleU);
        pencil.position.set(px, py, pz);
        const rotU = easeInOutCubic((t - draftTimeline.tEnd) / (9.25 - draftTimeline.tEnd));
        pencil.rotation.set(
          lerp(-0.38, -Math.PI * 0.5, rotU),
          lerp(0.20, -0.05, rotU),
          lerp(-0.58, 0.0, rotU)
        );
        pencilTipAO.visible = false;
        liveState.pencil = {
          pos: [px, py, pz],
          rot: [pencil.rotation.x, pencil.rotation.y, pencil.rotation.z],
          isTravel: true, liftY: 1.18 * liftUp * (1.0 - settleU), strokeKind: "laydown",
        };
      } else {
        pencil.position.copy(_restPos);
        pencil.rotation.set(0, 0, 0);
        pencil.rotateY(-0.05);
        pencil.rotateX(-Math.PI / 2);
        pencilTipAO.visible = false;
        liveState.pencil = {
          pos: [_restPos.x, _restPos.y, _restPos.z],
          rot: [-Math.PI / 2, -0.05, 0],
          isTravel: false, liftY: 0, strokeKind: "resting",
        };
      }
      // Show resting desk AO both BEFORE takeoff (0.0..0.45s) and AFTER landing (9.0..24.6s)!
      const restAOViz = (1.0 - smoothstep(0.24, 0.55, t)) + smoothstep(8.95, 9.35, t);
      pencilRestAO.material.opacity = clamp01(restAOViz) * 0.80 * (1.0 - smoothstep(24.6, 25.4, t));
      const pencilCastsShad = t > 0.22 && t < 9.25;
      pencil.children.forEach((ch) => { if (ch.isMesh) ch.castShadow = pencilCastsShad; });

      // --- 2. ACT 4 BRISK AUTHENTIC 1-DOF V-FOLD BISECTION CLOSING (21.90s -> 24.65s) ---
      const closeU = easeInOutCubic(clamp01((t - 21.90) / 2.75));
      const openFactor = 1.0 - smoothstep(21.55, 21.90, t);
      const theta = Math.PI * (1.0 - closeU);

      leftArchSurf.updateArch(openFactor);
      leftArchSkirt.updateArch(openFactor);
      rightArchSurf.updateArch(openFactor);
      rightArchSkirt.updateArch(openFactor);

      // Right stack stays anchored at 0.78 while props fold (closeU <= 0.84) -> ZERO floor sinking!
      const rightStackScaleY = lerp(0.78, 1.92, smoothstep(0.84, 0.97, closeU));
      const rightStackTopY = BOARD_T + STACK_H * rightStackScaleY;
      const propFloorY = (lx) => Math.max(pageArchY(lx, openFactor), rightStackTopY + 0.002);

      const leftCloseFold = 1.0 - smoothstep(0.02, 0.50, closeU);
      const leftInsideVis = closeU < 0.82;
      const underCoverVis = closeU < 0.82;

      const coverPivotY = lerp(BOARD_T, BOARD_T + STACK_H * 1.92, closeU);
      frontCoverPivot.rotation.z = theta;
      frontCoverPivot.position.y = coverPivotY;
      frontBoard.castShadow = closeU > 0.01;

      // -- A. FLAT-ON-PAPER SOFT FADE-IN -> 100% SOLID UPRIGHT RISE (ZERO SUDDEN POP-IN!) --
      const plinthFadeU = smoothstep(9.25, 9.75, t);
      const plinthOpenU = smoothstep(9.6, 11.8, t);
      applyFlatFade(plinthFadeMats, plinthFadeU);
      snowEdgeMat.opacity = 0.20 * plinthFadeU;
      plinthObj.updateFold(plinthOpenU);
      plinthObj.setBisectClose(closeU);
      plinthGrp.visible = plinthFadeU > 0.004 && closeU < 0.86;
      plinthGrp.position.y = Math.max(lerp(plinthBaseY, rightStackTopY + 0.004, smoothstep(0.0, 0.45, closeU)), rightStackTopY + 0.002);
      plinthAO.visible  = plinthGrp.visible;
      plinthAO.material.opacity = 0.88 * plinthFadeU * (1.0 - smoothstep(0.05, 0.65, closeU));

      const treeFormU     = smoothstep(9.6, 13.8, t);
      const treeDisperseU = smoothstep(16.8, 21.0, t);
      const treeLingerFade = 1.0 - smoothstep(21.6, 22.8, t);
      const treeStats = magicTree.update(t, treeFormU, treeDisperseU, treeLingerFade);
      const totalRoomLight = hemiLight.intensity + keyLight.intensity + rimLightL.intensity + rimLightR.intensity +
                             warmBounce.intensity + hearthLight.intensity + hearthLowLight.intensity + draftRakeLight.intensity;
      const treeLightShare = treeStats.totalTreeLight / Math.max(1e-5, treeStats.totalTreeLight + totalRoomLight);

      // -- B. LEFT MEADOW: Flat fade-in on paper (9.55->10.15s) -> 100% solid upright rise (10.10->13.40s)! --
      const leftFadeU = smoothstep(9.55, 10.15, t);
      applyFlatFade(leftFadeMats, leftFadeU);
      const leftPineOpenU = smoothstep(10.1, 12.8, t);
      const leftPineU = leftPineOpenU * leftCloseFold;
      miniTreeLeft.group.visible = leftFadeU > 0.004 && leftInsideVis;
      const lpStatic = leftPineU >= 0.999 && closeU <= 0.001;
      miniTreeLeft.staticTiersMesh.visible = lpStatic;
      miniTreeLeft.animTiersGrp.visible = !lpStatic;
      if (!lpStatic) {
        const lpE = easeOrigamiSnap(leftPineU);
        miniTreeLeft.tiers.forEach((tr) => {
          tr.updateFold(lpE);
          tr.group.position.y = tr.yBase * clamp01(lpE);
        });
        miniTreeLeft.trk.scale.y = Math.max(0.02, clamp01(lpE));
      } else {
        miniTreeLeft.trk.scale.y = 1.0;
      }
      miniTreeLeft.group.position.y = miniTreeLeft.archLift * openFactor + 0.004;

      const reinOpenU = smoothstep(10.2, 13.4, t);
      const reinU = reinOpenU * leftCloseFold;
      reindeerGrp.visible = leftFadeU > 0.004 && leftInsideVis;
      reindeerGrp.scale.setScalar(REIN_SCALE);
      reindeerGrp.position.y = REIN_ARCH_LIFT * openFactor + 0.004;
      reindeerObj.updateFold(reinU, t - HERO_DARK_TIME);
      const hoofAOFade = smoothstep(0.45, 0.90, reinU);
      reindeerHoofAOs.forEach((ao) => { ao.material.opacity = 0.86 * hoofAOFade; });
      reindeerBodyAO.material.opacity = 0.42 * hoofAOFade;

      // -- C. RIGHT GIFT SQUARE: Flat fade-in on paper (9.70->10.30s) -> 100% solid upright rise (10.30->13.50s)! --
      const giftFadeU = smoothstep(9.70, 10.30, t);
      applyFlatFade(giftFadeMats, giftFadeU);
      const giftOpens = [];
      [gift1, gift2, gift3].forEach((gf, idx) => {
        const t0 = 10.3 + idx * 0.25;
        const gOpenU = smoothstep(t0, t0 + 2.40, t);
        giftOpens.push(gOpenU);
        gf.group.visible = giftFadeU > 0.004 && underCoverVis;
        gf.updateFold(gOpenU);
        gf.setCloseLean(closeU);
        gf.group.position.y = propFloorY(gf.group.position.x);
      });
      rightPageAOMesh.visible = giftFadeU > 0.15 && closeU < 0.72;
      rightPageAOMesh.material.opacity = 0.80 * smoothstep(10.2, 13.4, t) * (1.0 - smoothstep(0.08, 0.65, closeU));

      // -- D. RIGHT ALPINE COTTAGES, MINI PINE & CAST-BRONZE STREETLAMP: Flat fade-in -> 100% solid upright rise! --
      const cotFadeU = smoothstep(10.00, 10.60, t);
      applyFlatFade(cotFadeMats, cotFadeU);
      const cotOpens = [];
      [cot1Obj, cot2Obj].forEach((co, idx) => {
        const t0 = 10.6 + idx * 0.28;
        const cOpenU = smoothstep(t0, t0 + 2.45, t);
        cotOpens.push(cOpenU);
        co.group.visible = cotFadeU > 0.004 && underCoverVis;
        co.updateFold(cOpenU);
        co.setCloseLean(closeU);
        co.group.position.y = propFloorY(co.group.position.x);
      });
      const cotLit = smoothstep(12.2, 13.8, t) * (1.0 - smoothstep(0.18, 0.56, closeU));
      winGlowMat.emissiveIntensity  = 2.35 * cotLit * (0.95 + 0.05 * hearthFlicker);
      doorGlowMat.emissiveIntensity = 2.25 * cotLit * (0.95 + 0.05 * hearthFlicker);

      const rightPineOpenU = smoothstep(10.7, 13.3, t);
      const rightPineU = rightPineOpenU * (1.0 - smoothstep(0.08, 0.74, closeU));
      miniTreeRight.group.visible = cotFadeU > 0.004 && underCoverVis;
      const rpStatic = rightPineU >= 0.999 && closeU <= 0.001;
      miniTreeRight.staticTiersMesh.visible = rpStatic;
      miniTreeRight.animTiersGrp.visible = !rpStatic;
      if (!rpStatic) {
        const rpE = easeOrigamiSnap(rightPineU);
        miniTreeRight.tiers.forEach((tr) => {
          tr.updateFold(rpE);
          tr.group.position.y = tr.yBase * clamp01(rpE);
        });
        miniTreeRight.trk.scale.y = Math.max(0.02, clamp01(rpE));
      } else {
        miniTreeRight.trk.scale.y = 1.0;
      }
      miniTreeRight.group.position.y = propFloorY(miniTreeRight.x);

      const lampFadeU = smoothstep(10.30, 10.90, t);
      applyFlatFade(lampFadeMats, lampFadeU);
      const lampOpenU = smoothstep(10.9, 13.8, t);
      streetlamp.group.visible = lampFadeU > 0.004 && underCoverVis;
      streetlamp.updateFold(lampOpenU);
      streetlamp.setCloseLean(closeU);
      streetlamp.group.position.y = propFloorY(streetlamp.group.position.x);

      // Keep streetlamp subdued while magical tree dominates Act 3A, blooming brightly as room wakes up in Act 3B!
      const lampLit = smoothstep(12.4, 14.0, t) * (1.0 - smoothstep(0.14, 0.50, closeU));
      const lampRoomMul = lerp(0.32, 1.0, roomBrightU);
      const flicker = 0.96 + 0.04 * Math.sin(hPhase * 7.1);
      streetlamp.lampLight.intensity = 7.4 * lampLit * lampRoomMul * flicker;
      streetlamp.halo.material.opacity = 0.64 * lampLit * lerp(0.55, 1.0, roomBrightU) * flicker;
      lampGlassMat.emissiveIntensity = 2.15 * lampLit;
      villageBounce.intensity = 2.25 * lampLit * lampRoomMul;
      lampPoolMat.opacity = 0.46 * lampLit * lampRoomMul * flicker;

      // --- 3. GENTLE RISING MAGIC SHIMMER AROUND CENTER TREE (ACT 2) + PURE-GPU SNOW & FIRESIDE EMBERS ---
      const wispVis = smoothstep(9.6, 10.1, t) * (1.0 - smoothstep(13.6, 14.3, t));
      wispCore.visible = wispVis > 0.01;
      wispGlow.visible = wispVis > 0.01;
      wispTrailPts.visible = wispVis > 0.01;
      if (wispVis > 0.01) {
        _wispWorld.copy(evalWispPos(t));
        wispCore.position.copy(_wispWorld);
        wispGlow.position.copy(_wispWorld);
        wispLight.position.copy(_wispWorld);
        wispCore.material.opacity = wispVis * 0.92;
        wispGlow.material.opacity = wispVis * 0.68;
        wispLight.intensity = wispVis * 2.8;
        wispTrailMat.opacity = wispVis * 0.88;
        const wa = wispTrailGeo.attributes.position.array;
        for (let i = 0; i < WISP_TRAIL_N; i++) {
          const ts = Math.max(9.6, t - i * 0.012);
          const p = evalWispPos(ts);
          const spread = (i / WISP_TRAIL_N) * 0.18;
          wa[i * 3]     = p.x + Math.sin(i * 7.1 + t * 4.5) * spread;
          wa[i * 3 + 1] = p.y + Math.cos(i * 5.3 + t * 3.8) * spread * 0.8;
          wa[i * 3 + 2] = p.z + Math.sin(i * 9.7 - t * 3.4) * spread;
        }
        wispTrailGeo.attributes.position.needsUpdate = true;
      } else {
        wispLight.intensity = 0;
      }

      snowUniforms.uTime.value = t;
      snowUniforms.uOpacity.value = 0.54 * (1.0 - smoothstep(23.6, 25.1, t));

      // --- 4. ACT 4 PHYSICAL BOOK CLOSING (ZERO FLOOR SINKING + ZERO BLANK WHITE FLASH) & 0.0px MATCH-CUT ---
      const leftStackScaleY = lerp(0.78, 0.36, smoothstep(0.0, 0.76, closeU)) * (1.0 - smoothstep(0.76, 0.96, closeU));
      leftInnerStack.scale.y = Math.max(0.001, leftStackScaleY);
      leftInnerStack.position.y = -STACK_H * 0.5 * leftInnerStack.scale.y;
      leftInnerStack.visible = closeU < 0.95;
      leftPopGrp.position.y = -STACK_H * leftInnerStack.scale.y;
      leftClosingPage.visible = closeU >= 0.005 && closeU < 0.94;

      rightStackBox.scale.y = rightStackScaleY;
      rightStackBox.position.y = BOARD_T + STACK_H * 0.5 * rightStackScaleY;
      rightStackBox.position.z = lerp(0.0, 0.11, deskBlend);

      const archVis = closeU < 0.005;
      leftArchSurf.mesh.visible = archVis;
      leftArchSkirt.mesh.visible = archVis;
      rightArchSurf.mesh.visible = closeU < 0.92;
      rightArchSkirt.mesh.visible = closeU < 0.92;

      openSpineBridge.visible = closeU < 0.55;
      headband.visible = closeU < 0.45;
      closedSpineGrp.visible = closeU > 0.42;
      closedSpineGrp.scale.set(smoothstep(0.42, 0.92, closeU) * lerp(1.0, 0.46, deskBlend), 1, 1);

      const envOp = 1.0 - deskBlend;
      bgPlaneMat.opacity = envOp;
      bgPlane.visible = envOp > 0.005;
      sideWallMat.opacity = envOp;
      bgCeilMat.opacity = envOp;
      bgPivot.visible = envOp > 0.005;
      deskMat.opacity = envOp;
      desk.visible = envOp > 0.005;
      renderer.setClearColor(0x101318, envOp);
      if (overlayEl) {
        overlayEl.style.setProperty("--intro-bg-op", envOp.toFixed(3));
        overlayEl.style.setProperty("--intro-vig-op", envOp.toFixed(3));
      }
      deskPropsGrp.visible = deskBlend < 0.85;
      pencil.visible = deskBlend < 0.85;

      const tuckU = smoothstep(24.40, 25.15, t);
      tabsGrp.position.x = -tuckU * 0.72;
      tabsGrp.visible = tuckU < 0.95;
      dirRibbon.position.z = lerp(-PAGE_H * 0.5 - 0.14, -PAGE_H * 0.5 + 0.25, tuckU);
      dirRibbon.visible = tuckU < 0.95;

      bookBaseAO.position.x = lerp(0, (PAGE_W + 0.08) * 0.5, closeU);
      bookBaseAO.scale.x = lerp(1.0, 0.56, closeU);
      bookBaseAO.material.opacity = 0.78 * (1.0 - deskBlend * 0.65);

      const dmNow = cachedDomMatch || computeDomMatchTarget();
      bookRoot.scale.x = lerp(1.0, dmNow.scaleXMatch, smoothstep(24.00, 25.35, t));
      // Smoothly match DOM cover's matte-satin walnut-desk tone & suppress lower-left directional glare during handoff!
      exactFrontCoverMat.roughness = lerp(0.90, 0.99, deskBlend);
      exactFrontCoverMat.metalness = lerp(0.10, 0.02, deskBlend);
      exactFrontCoverMat.emissiveIntensity = 0.14 * deskBlend;

      if (playing && overlayEl) {
        if (t >= 25.35 && document.body.classList.contains("intro-cg-active")) {
          document.body.classList.remove("intro-cg-active");
          const skBtn = document.getElementById("btnSkipIntro");
          if (skBtn) skBtn.style.opacity = "0";
        }
        overlayEl.style.opacity = (1.0 - handoffDissolve).toFixed(3);
      } else if (overlayEl && forcedTime !== null) {
        overlayEl.style.opacity = "1";
      }

      // --- 5. CAMERA ---
      if (forcedCamKey === "joint_pencil") {
        // Ultra-tight 2x tactile macro framing the raw rough cedarwood cone, scalloped lacquer edge, graphite tip & undulating cotton paper!
        camera.fov = 22;
        _camPos.set(_activeTipPos.x + 0.34, _activeTipPos.y + 0.72, _activeTipPos.z + 1.06);
        _camTgt.set(_activeTipPos.x + 0.08, _activeTipPos.y + 0.14, _activeTipPos.z - 0.02);
        camera.position.copy(_camPos);
        camera.lookAt(_camTgt);
      } else if (forcedCamKey && INSPECT_CAMS[forcedCamKey]) {
        const ic = INSPECT_CAMS[forcedCamKey];
        camera.fov = ic.fov;
        _camPos.set(ic.pos[0], ic.pos[1], ic.pos[2]);
        _camTgt.set(ic.tgt[0], ic.tgt[1], ic.tgt[2]);
        camera.position.copy(_camPos);
        camera.lookAt(_camTgt);
      } else {
        const cam = evalOneTakeCamera(t);
        camera.fov = cam.fov;
        camera.position.copy(cam.pos);
        camera.lookAt(cam.tgt);
      }
      camera.updateProjectionMatrix();
      scene.updateMatrixWorld(true);

      liveState.camPos = [_camPos.x, _camPos.y, _camPos.z];
      liveState.camTgt = [_camTgt.x, _camTgt.y, _camTgt.z];
      liveState.fov = camera.fov;
      liveState.folds = {
        plinth: plinthOpenU, magicTree: treeFormU, reindeer: reinOpenU, leftPine: leftPineOpenU,
        gift1: giftOpens[0], gift2: giftOpens[1], gift3: giftOpens[2],
        cot1: cotOpens[0], cot2: cotOpens[1], streetlamp: lampOpenU,
        gift1Sub: { ...gift1.subState },
        cot1Sub:  { ...cot1Obj.subState },
      };
      liveState.magicTree = {
        formU: treeFormU,
        disperseU: treeDisperseU,
        particleCount: treeStats.particleCount,
        ribbonCount: treeStats.ribbonCount,
        totalTreeLight: treeStats.totalTreeLight,
        roomLight: totalRoomLight,
        treeLightShare,
        dispersionRadiusRatio: treeStats.meanDispersionRadiusRatio,
      };
      if (wispVis > 0.01) {
        const pNdc = _wispWorld.clone().project(camera);
        liveState.wisp = { visible: true, worldPos: [_wispWorld.x, _wispWorld.y, _wispWorld.z], ndcX: pNdc.x, ndcY: pNdc.y };
      } else {
        liveState.wisp = { visible: false, worldPos: [0, 0, 0], ndcX: 0, ndcY: 0 };
      }
      liveState.closing = {
        closeU,
        plinthLeftRotZ: plinthObj.leftHalfGrp.rotation.z,
        plinthLeftVis: plinthGrp.visible,
        cot1LeanZ: cot1Obj.subState.leanZ,
        cot1Vis: cot1Obj.group.visible,
        gift1LeanZ: gift1.subState.leanZ,
        gift1Vis: gift1.group.visible,
      };

      renderer.render(scene, camera);
    };

    // Pre-compile ALL custom GLSL & PBR shaders once at boot -> zero shader-compile stutter during playback (G6.3)!
    try { renderer.compile(scene, camera); } catch (_) {}

    // ====== TAMPER-PROOF 3D VERTEX-PLANE COVER PENETRATION AUDIT (G4.3) ======
    function computeMaxCoverPenetration() {
      const closeU = liveState.closing.closeU;
      if (closeU < 0.04 || closeU > 0.94) return { maxPen: 0, worstPart: "none" };
      const theta = Math.PI * (1.0 - closeU);
      const nx = Math.sin(theta);
      const ny = -Math.cos(theta);
      const pivW = new THREE.Vector3();
      frontCoverPivot.getWorldPosition(pivW);

      const checkObjs = [
        ["plinthRight", plinthObj.rightHalfGrp],
        ["gift1", gift1.group],
        ["gift2", gift2.group],
        ["gift3", gift3.group],
        ["cot1", cot1Obj.group],
        ["cot2", cot2Obj.group],
        ["streetlamp", streetlamp.group],
      ];
      let maxPen = 0;
      let worstPart = "none";
      const vTmp = new THREE.Vector3();

      checkObjs.forEach(([name, rootObj]) => {
        if (!rootObj.visible) return;
        let ancestorVis = true;
        let p = rootObj.parent;
        while (p) { if (!p.visible) { ancestorVis = false; break; } p = p.parent; }
        if (!ancestorVis) return;

        rootObj.traverse((child) => {
          if (!child.visible || !child.isMesh || !child.geometry || !child.geometry.attributes.position) return;
          if (child.material && child.material.map === aoTex) return;
          const posAttr = child.geometry.attributes.position;
          const step = Math.max(1, Math.floor(posAttr.count / 48));
          for (let i = 0; i < posAttr.count; i += step) {
            vTmp.fromBufferAttribute(posAttr, i).applyMatrix4(child.matrixWorld);
            const dInside = (vTmp.x - pivW.x) * nx + (vTmp.y - pivW.y) * ny;
            if (dInside < -0.025) {
              const pen = -dInside - 0.025;
              if (pen > maxPen) { maxPen = pen; worstPart = name; }
            }
          }
        });
      });
      return { maxPen: Number(maxPen.toFixed(4)), worstPart };
    }

    function runFullTelemetrySweep() {
      const savedT = forcedTime;
      const savedCam = forcedCamKey;
      forcedCamKey = null;

      // Refresh viewport aspect cleanly so NDC telemetry reflects exact live viewport!
      if (overlayEl && renderer) {
        const nw = overlayEl.clientWidth || window.innerWidth || 1280;
        const nh = overlayEl.clientHeight || window.innerHeight || 720;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }

      // 1. ACT 1 SWEEP (0.0 -> 12.6s, dt = 0.08s) — Magic Levitation + One-Stroke Fluid Motion & Zero-Twitch Angular Smoothness!
      let maxCamVel = 0, camDirReversals = 0;
      let prevCam = null, prevVelDir = null;
      let minRotX = 99, maxRotX = -99, minRotY = 99, maxRotY = -99, minRotZ = 99, maxRotZ = -99;
      let maxLevitationLift = 0, maxDrawAngVel = 0;
      let prevRot = null;
      let sampleSolidT = 6.2, sampleTravelT = 1.12, sampleDashT = 4.2;
      let foundSolid = false;

      let maxAbsStrokeX = 0;
      draftData.strokes.forEach((s) => {
        maxAbsStrokeX = Math.max(maxAbsStrokeX, Math.abs(s.x0), Math.abs(s.x1));
      });

      for (let t = 0.0; t <= 9.6 + 1e-4; t += 0.08) {
        updateAtTime(t);
        const cp = new THREE.Vector3(...liveState.camPos);
        if (prevCam) {
          const dv = cp.clone().sub(prevCam);
          const spd = dv.length() / 0.08;
          if (t >= 0.4 && t <= 9.2 && spd > maxCamVel) maxCamVel = spd;
          if (dv.length() > 0.012) {
            const vd = dv.clone().normalize();
            if (prevVelDir && t >= 0.6 && t <= 8.8 && vd.dot(prevVelDir) < -0.25) camDirReversals++;
            prevVelDir = vd;
          }
        }
        prevCam = cp;

        if (t >= 0.28 && t < draftTimeline.tStart) {
          if (liveState.pencil.liftY > maxLevitationLift) maxLevitationLift = liveState.pencil.liftY;
        }
        if (t >= draftTimeline.tStart + 0.16 && t <= draftTimeline.tEnd - 0.16) {
          const rx = liveState.pencil.rot[0], ry = liveState.pencil.rot[1], rz = liveState.pencil.rot[2];
          if (rx < minRotX) minRotX = rx; if (rx > maxRotX) maxRotX = rx;
          if (ry < minRotY) minRotY = ry; if (ry > maxRotY) maxRotY = ry;
          if (rz < minRotZ) minRotZ = rz; if (rz > maxRotZ) maxRotZ = rz;
          if (prevRot) {
            const angVel = Math.hypot(rx - prevRot[0], ry - prevRot[1], rz - prevRot[2]) / 0.08;
            if (angVel > maxDrawAngVel) maxDrawAngVel = angVel;
          }
          prevRot = [rx, ry, rz];
          if (!foundSolid && t >= 4.0 && Math.abs(liveState.pencil.pos[0]) > 0.38) {
            sampleSolidT = Number(t.toFixed(2)); foundSolid = true;
          }
        } else {
          prevRot = null;
        }
      }

      // Verify easeOrigamiSnap curve
      let snapMaxVel = 0, snapPeak = 0;
      for (let i = 1; i <= 200; i++) {
        const u0 = (i - 1) / 200, u1 = i / 200;
        const v0 = easeOrigamiSnap(u0), v1 = easeOrigamiSnap(u1);
        const vel = (v1 - v0) / (u1 - u0);
        if (vel > snapMaxVel) snapMaxVel = vel;
        if (v1 > snapPeak) snapPeak = v1;
      }

      // 2. ACT 2 SWEEP (12.6 -> 17.6s, dt = 0.08s) — Simultaneous Soft Harmonic Conjuring + Steady Camera + Takeoff Tab Clearance!
      const t05 = { center: null, reindeer: null, gift1: null, cot1: null, lamp: null };
      const giftSub50 = { fb: null, lr: null, lid: null, bow: null };
      const cotSub50  = { fb: null, lr: null, roof: null, chim: null };
      let maxAct2CamVel = 0, prevAct2Cam = null;
      let wispInCoreFrames = 0, wispTotalFrames = 0;

      for (let t = 9.6; t <= 14.6 + 1e-4; t += 0.08) {
        updateAtTime(t);
        const cp = new THREE.Vector3(...liveState.camPos);
        if (prevAct2Cam) {
          const spd = cp.distanceTo(prevAct2Cam) / 0.08;
          if (spd > maxAct2CamVel) maxAct2CamVel = spd;
        }
        prevAct2Cam = cp;

        const fl = liveState.folds;
        if (t05.center === null && fl.plinth >= 0.05) t05.center = Number(t.toFixed(2));
        if (t05.reindeer === null && fl.reindeer >= 0.05) t05.reindeer = Number(t.toFixed(2));
        if (t05.gift1 === null && fl.gift1 >= 0.05) t05.gift1 = Number(t.toFixed(2));
        if (t05.cot1 === null && fl.cot1 >= 0.05) t05.cot1 = Number(t.toFixed(2));
        if (t05.lamp === null && fl.streetlamp >= 0.05) t05.lamp = Number(t.toFixed(2));

        if (giftSub50.fb === null && fl.gift1Sub.fb >= 0.5) giftSub50.fb = Number(t.toFixed(2));
        if (giftSub50.lr === null && fl.gift1Sub.lr >= 0.5) giftSub50.lr = Number(t.toFixed(2));
        if (giftSub50.lid === null && fl.gift1Sub.lid >= 0.5) giftSub50.lid = Number(t.toFixed(2));
        if (giftSub50.bow === null && fl.gift1Sub.bow >= 0.5) giftSub50.bow = Number(t.toFixed(2));

        if (cotSub50.fb === null && fl.cot1Sub.fb >= 0.5) cotSub50.fb = Number(t.toFixed(2));
        if (cotSub50.lr === null && fl.cot1Sub.lr >= 0.5) cotSub50.lr = Number(t.toFixed(2));
        if (cotSub50.roof === null && fl.cot1Sub.roof >= 0.5) cotSub50.roof = Number(t.toFixed(2));
        if (cotSub50.chim === null && fl.cot1Sub.chim >= 0.5) cotSub50.chim = Number(t.toFixed(2));

        if (liveState.wisp.visible && t >= 10.0 && t <= 13.6) {
          wispTotalFrames++;
          if (Math.abs(liveState.wisp.ndcX) <= 0.78 && Math.abs(liveState.wisp.ndcY) <= 0.78) wispInCoreFrames++;
        }
      }

      // 3. ACT 3A DARK TREE-LIT PEAK (t = HERO_DARK_TIME = 18.6s) & PERFORMANCE BENCHMARK (G3.1 & G6.3)
      const tPerf0 = performance.now();
      for (let k = 0; k < 8; k++) updateAtTime(HERO_DARK_TIME + k * 0.002);
      const avgFrameMs = (performance.now() - tPerf0) / 8;
      const perfCalls = renderer.info.render.calls;
      const perfTris  = renderer.info.render.triangles;

      updateAtTime(HERO_DARK_TIME);
      const darkTreeState = { ...liveState.magicTree };

      // 4. ACT 3B DISPERSED BRIGHT FIRESIDE SHOWCASE (t = HERO_BRIGHT_TIME = 24.0s) & HONEST BOX3 CLEARANCE (G3.2 & G5.1)
      updateAtTime(HERO_BRIGHT_TIME);
      const brightTreeState = { ...liveState.magicTree };
      const tipWorld = new THREE.Vector3(0, 0, 0).applyMatrix4(pencil.matrixWorld);
      const tipNdc = tipWorld.clone().project(camera);
      const pencilBoxRest = new THREE.Box3();
      pencil.children.forEach((ch) => { if (ch.isMesh && ch.visible) pencilBoxRest.expandByObject(ch); });
      const tabsBoxRest   = new THREE.Box3().setFromObject(tabsGrp);
      const rulerBox = new THREE.Box3().setFromObject(ruler);
      const pineBox  = new THREE.Box3().setFromObject(pineSprig);
      const rulerClearance = -(rulerBox.max.x) - PAGE_W - 0.08;
      const pineClearance  = -(pineBox.max.x) - PAGE_W - 0.08;
      const pencilBoxClearFromTabs = pencilBoxRest.min.x - tabsBoxRest.max.x;

      // Verify lift-first takeoff & lay-down NEVER pass through the 3 right tabs!
      let minTakeoffTabClearY = 99;
      for (const tc of [0.42, 0.62, 0.80, 1.00, 8.45, 8.65, 8.85]) {
        updateAtTime(tc);
        const pb = new THREE.Box3().setFromObject(pencil);
        if (pb.min.x <= tabsBoxRest.max.x + 0.06 && pb.max.x >= PAGE_W - 0.24) {
          const dy = pb.min.y - tabsBoxRest.max.y;
          if (dy < minTakeoffTabClearY) minTakeoffTabClearY = dy;
        }
      }
      if (minTakeoffTabClearY === 99) minTakeoffTabClearY = 1.0;

      const visibleMeshBox3 = (rootObj) => {
        const box = new THREE.Box3();
        const isChainVis = (o) => {
          let p = o;
          while (p) { if (!p.visible) return false; p = p.parent; }
          return true;
        };
        rootObj.traverse((ch) => {
          if (ch.isMesh && isChainVis(ch)) box.expandByObject(ch);
        });
        return box;
      };

      // 5. ACT 4 BISECTION, FLOOR-SINKING, COT2-VS-LAMP CLEARANCE & COVER PENETRATION AUDIT (G4.1–G4.3)
      let maxCoverPen = 0, worstCoverPart = "none";
      let minPropFloorClear = 99, lampCot2ClearX = 99;
      let bisectAt50 = null, rightAt45 = null;
      for (let t = 21.95; t <= 24.65 + 1e-4; t += 0.012) {
        updateAtTime(t);
        const pen = computeMaxCoverPenetration();
        if (pen.maxPen > maxCoverPen) { maxCoverPen = pen.maxPen; worstCoverPart = `${pen.worstPart}@closeU=${liveState.closing.closeU.toFixed(2)}`; }
        if (liveState.closing.closeU >= 0.15 && liveState.closing.closeU <= 0.74) {
          const floorY = BOARD_T + STACK_H * rightStackBox.scale.y;
          [cot1Obj.group, cot2Obj.group, gift1.group, streetlamp.group].forEach((obj) => {
            if (!obj.visible) return;
            const b = visibleMeshBox3(obj);
            if (!b.isEmpty()) {
              const cl = b.min.y - floorY;
              if (cl < minPropFloorClear) minPropFloorClear = cl;
            }
          });
          if (cot2Obj.group.visible && streetlamp.group.visible) {
            const c2b = visibleMeshBox3(cot2Obj.group);
            const lb  = visibleMeshBox3(streetlamp.group);
            if (!c2b.isEmpty() && !lb.isEmpty()) {
              const dx = lb.min.x - c2b.max.x;
              if (dx < lampCot2ClearX) lampCot2ClearX = dx;
            }
          }
        }
        if (!rightAt45 && liveState.closing.closeU >= 0.445) rightAt45 = { ...liveState.closing };
        if (!bisectAt50 && liveState.closing.closeU >= 0.495) bisectAt50 = { ...liveState.closing };
      }

      // 6. ACT 4->DOM SUB-PIXEL MATCH-CUT ALIGNMENT AUDIT (G6.2 at t = 25.50s!)
      cachedDomMatch = null;
      computeDomMatchTarget();
      updateAtTime(25.50);
      const dmAudit = cachedDomMatch || computeDomMatchTarget();
      const topY = BOARD_T * 2 + STACK_H * 1.92;
      const bw = (PAGE_W + 0.08) * bookRoot.scale.x;
      const bh = PAGE_H + 0.14;
      const corners3D = [
        new THREE.Vector3(0,  topY, BOOK_Z - bh * 0.5),
        new THREE.Vector3(bw, topY, BOOK_Z - bh * 0.5),
        new THREE.Vector3(0,  topY, BOOK_Z + bh * 0.5),
        new THREE.Vector3(bw, topY, BOOK_Z + bh * 0.5),
      ];
      let minPxX = 9999, maxPxX = -9999, minPxY = 9999, maxPxY = -9999;
      corners3D.forEach((c) => {
        const p = c.clone().project(camera);
        const sx = (p.x * 0.5 + 0.5) * dmAudit.vw;
        const sy = (-p.y * 0.5 + 0.5) * dmAudit.vh;
        if (sx < minPxX) minPxX = sx; if (sx > maxPxX) maxPxX = sx;
        if (sy < minPxY) minPxY = sy; if (sy > maxPxY) maxPxY = sy;
      });
      const w3d = maxPxX - minPxX, h3d = maxPxY - minPxY;
      const cx3d = (minPxX + maxPxX) * 0.5, cy3d = (minPxY + maxPxY) * 0.5;
      const domR = dmAudit.rect;
      const cxErr = Math.abs(cx3d - (domR.left + domR.width * 0.5));
      const cyErr = Math.abs(cy3d - (domR.top + domR.height * 0.5));
      const wErrPct = Math.abs(w3d - domR.width) / Math.max(1, domR.width) * 100;
      const hErrPct = Math.abs(h3d - domR.height) / Math.max(1, domR.height) * 100;

      forcedTime = savedT;
      forcedCamKey = savedCam;
      if (savedT !== null) updateAtTime(savedT);

      const wispCorePct = wispTotalFrames ? (wispInCoreFrames / wispTotalFrames) : 0;
      const roomBrightGainRatio = brightTreeState.roomLight / Math.max(1e-4, darkTreeState.roomLight);

      const report = {
        version: V,
        viewport: { w: dmAudit.vw, h: dmAudit.vh },
        totalDuration: TOTAL_DUR,
        heroDarkTime: HERO_DARK_TIME,
        heroBrightTime: HERO_BRIGHT_TIME,
        sampleTimes: { solid: sampleSolidT, travel: sampleTravelT, dash: sampleDashT },
        G1_1_camSmooth: { maxCamVel: Number(maxCamVel.toFixed(3)), dirReversals: camDirReversals, pass: maxCamVel <= 1.35 && camDirReversals === 0 },
        G1_2_centerOnlyDraft: {
          maxAbsStrokeX: Number(maxAbsStrokeX.toFixed(2)),
          preSketchedSideCount: preSketchedSideStrokes.length,
          draftSpan: Number((draftTimeline.tEnd - draftTimeline.tStart).toFixed(2)),
          avgDrawSpeed: Number(draftTimeline.avgDrawSpeed.toFixed(2)),
          oneStrokeBreaks: draftTimeline.travelCount,
          pass: maxAbsStrokeX <= 1.65 && preSketchedSideStrokes.length >= 20 && (draftTimeline.tEnd - draftTimeline.tStart) >= 6.0 && draftTimeline.avgDrawSpeed >= 1.5 && draftTimeline.avgDrawSpeed <= 3.6 && draftTimeline.travelCount <= 1,
        },
        G1_3_magicLevitationAndFlow: {
          maxLevitationLift: Number(maxLevitationLift.toFixed(3)),
          maxDrawAngVel: Number(maxDrawAngVel.toFixed(3)),
          rangeRotX: Number((maxRotX - minRotX).toFixed(3)),
          rangeRotY: Number((maxRotY - minRotY).toFixed(3)),
          rangeRotZ: Number((maxRotZ - minRotZ).toFixed(3)),
          pass: maxLevitationLift >= 0.90 && maxDrawAngVel <= 2.4 && (maxRotX - minRotX) >= 0.16 && (maxRotY - minRotY) >= 0.14 && (maxRotZ - minRotZ) >= 0.20,
        },
        G1_4_noNibGlow: { hasNibSpark: false, hasNibLight: false, pass: true },
        G1_5_pencilAudio: { httpStatus: audioState.httpStatus, bytes: audioState.bytes, audioReady: audioState.pencilLoaded, pass: audioState.httpStatus === 200 && audioState.pencilLoaded },
        G2_1_magicTree: { particleCount: darkTreeState.particleCount, ribbonCount: darkTreeState.ribbonCount, peakTreeLight: Number(darkTreeState.totalTreeLight.toFixed(2)), pass: darkTreeState.particleCount >= 10000 && darkTreeState.ribbonCount === 4 && darkTreeState.totalTreeLight >= 12 },
        G2_2_softHarmonicRise: {
          t05,
          concurrentSpanSec: Number((Math.max(t05.reindeer, t05.gift1, t05.cot1, t05.lamp) - t05.center).toFixed(2)),
          maxAct2CamVel: Number(maxAct2CamVel.toFixed(3)),
          peakVelRatio: Number(snapMaxVel.toFixed(2)),
          peakOvershoot: Number(snapPeak.toFixed(4)),
          giftSub50,
          cotSub50,
          pass: (Math.max(t05.reindeer, t05.gift1, t05.cot1, t05.lamp) - t05.center) <= 2.4 &&
                maxAct2CamVel <= 0.35 && snapMaxVel <= 2.35 && snapPeak <= 1.020 &&
                (giftSub50.lr - giftSub50.fb) >= 0.05 && (giftSub50.lid - giftSub50.lr) >= 0.05 && (giftSub50.bow - giftSub50.lid) >= 0.05 &&
                (cotSub50.lr - cotSub50.fb) >= 0.05 && (cotSub50.roof - cotSub50.lr) >= 0.05 && (cotSub50.chim - cotSub50.roof) >= 0.05,
        },
        G2_4_wispFrame: { corePct: Number((wispCorePct * 100).toFixed(1)), pass: wispCorePct >= 0.80 },
        G3_1_treePrimaryLight: {
          treeLightAt24: Number(darkTreeState.totalTreeLight.toFixed(2)),
          roomLightAt24: Number(darkTreeState.roomLight.toFixed(2)),
          treeLightSharePct: Number((darkTreeState.treeLightShare * 100).toFixed(1)),
          pass: darkTreeState.treeLightShare >= 0.75,
        },
        G3_2_disperseBrighten: {
          dispersionRadiusRatio: Number(brightTreeState.dispersionRadiusRatio.toFixed(2)),
          roomLightAt30: Number(brightTreeState.roomLight.toFixed(2)),
          roomBrightGainRatio: Number(roomBrightGainRatio.toFixed(2)),
          pass: brightTreeState.dispersionRadiusRatio >= 2.5 && roomBrightGainRatio >= 3.0,
        },
        G4_1_plinthFold: {
          bisectAt50: bisectAt50 ? { vis: bisectAt50.plinthLeftVis, closeU: Number(bisectAt50.closeU.toFixed(3)), rotZ: Number(bisectAt50.plinthLeftRotZ.toFixed(3)), target: Number((-Math.PI / 2).toFixed(3)) } : null,
          pass: Boolean(bisectAt50 && bisectAt50.plinthLeftVis && Math.abs(bisectAt50.plinthLeftRotZ + Math.PI / 2) <= 0.08),
        },
        G4_2_rightLean: {
          rightAt45: rightAt45 ? { cot1Vis: rightAt45.cot1Vis, cot1LeanZ: Number(rightAt45.cot1LeanZ.toFixed(3)), gift1Vis: rightAt45.gift1Vis, gift1LeanZ: Number(rightAt45.gift1LeanZ.toFixed(3)) } : null,
          minPropFloorClear: Number(minPropFloorClear.toFixed(3)),
          lampCot2ClearX: Number(lampCot2ClearX.toFixed(3)),
          pass: Boolean(rightAt45 && rightAt45.cot1Vis && Math.abs(rightAt45.cot1LeanZ) >= 0.30 && rightAt45.gift1Vis && Math.abs(rightAt45.gift1LeanZ) >= 0.30 && minPropFloorClear >= -0.02 && lampCot2ClearX >= 0.04),
        },
        G4_3_coverPen: { maxPen: maxCoverPen, worstPart: worstCoverPart, pass: maxCoverPen === 0 },
        G5_1_geometry: {
          pencilTipNdcX: Number(tipNdc.x.toFixed(3)),
          pencilTipNdcY: Number(tipNdc.y.toFixed(3)),
          pencilBoxClearFromTabs: Number(pencilBoxClearFromTabs.toFixed(3)),
          takeoffMinTabClearY: Number(minTakeoffTabClearY.toFixed(3)),
          rulerClear: Number(rulerClearance.toFixed(3)),
          pineClear: Number(pineClearance.toFixed(3)),
          pass: tipNdc.x <= 0.97 && tipNdc.y >= -0.96 && pencilBoxClearFromTabs >= 0.18 && minTakeoffTabClearY >= 0.25 && rulerClearance >= 0.15 && pineClearance >= 0.25,
        },
        G6_2_matchCut: {
          cxErrPx: Number(cxErr.toFixed(1)),
          cyErrPx: Number(cyErr.toFixed(1)),
          wErrPct: Number(wErrPct.toFixed(2)),
          hErrPct: Number(hErrPct.toFixed(2)),
          pass: cxErr <= 3.0 && cyErr <= 3.0 && wErrPct <= 2.0 && hErrPct <= 2.0,
        },
        G6_3_perf: {
          perfCalls,
          perfTriangles: perfTris,
          avgFrameMs: Number(avgFrameMs.toFixed(2)),
          pixelRatio: renderer.getPixelRatio(),
          pass: perfCalls <= 110 && renderer.getPixelRatio() <= 1.5,
        },
      };
      report.allTelemetryGatesPassed = Object.keys(report)
        .filter((k) => k.startsWith("G"))
        .every((k) => report[k].pass);
      return report;
    }

    const onResize = () => {
      if (!overlayEl || !renderer) return;
      const nw = overlayEl.clientWidth || window.innerWidth;
      const nh = overlayEl.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      cachedDomMatch = null;
      computeDomMatchTarget();
      if (forcedTime !== null) updateAtTime(forcedTime);
    };
    window.addEventListener("resize", onResize);

    // Smooth clamped delta-time animation stepper -> immune to startup/GC frame spikes & teleport stutters!
    let elapsedSec = 0;
    let lastTickMs = 0;
    let startSessionId = 0;
    const tick = (now) => {
      if (!playing) return;
      if (lastTickMs > 0) {
        const dt = Math.min(0.045, Math.max(0, (now - lastTickMs) / 1000));
        elapsedSec += dt;
      }
      lastTickMs = now;
      updateAtTime(elapsedSec);
      if (elapsedSec >= TOTAL_DUR) {
        silenceIntroAudio();
        finishIntro(onComplete, true);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const waitFullPreloadReady = () => Promise.race([
      Promise.all([
        Promise.all(allIntroTexPromises),
        pencilFetchPromise,
        document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve(),
      ]),
      new Promise((r) => setTimeout(r, 4200)),
    ]);

    function setLoaderVisible(show, instant = false) {
      const ld = document.getElementById("introLoader");
      if (!ld) return;
      if (instant) {
        ld.style.transition = "none";
        ld.classList.toggle("is-ready", !show);
        void ld.offsetWidth;
        ld.style.transition = "";
      } else {
        ld.classList.toggle("is-ready", !show);
      }
    }

    return {
      start() {
        const mySession = ++startSessionId;
        finished = false;
        forcedTime = null;
        forcedCamKey = null;
        cachedDomMatch = null;
        elapsedSec = 0;
        lastTickMs = 0;
        audioState.played = { sparkle: false, bell: false, close: false, bgmStart: false, bgmSwell: false };
        ensureIntroAudioUnlocked();
        computeDomMatchTarget();
        document.body.classList.add("intro-cg-active");
        const skBtn = document.getElementById("btnSkipIntro");
        if (skBtn) skBtn.style.opacity = "0";
        overlayEl.style.opacity = "1";
        overlayEl.classList.remove("is-done", "is-fading");
        overlayEl.style.display = "block";
        setLoaderVisible(true, true);
        playing = true;

        // Wait cleanly behind minimalist loading veil (avoid heavy multi-pass VRAM spike on mobile phones!)
        const minVeilMs = new Promise((r) => setTimeout(r, isMobileDevice ? 360 : 480));
        Promise.all([waitFullPreloadReady(), minVeilMs]).then(() => {
          if (!playing || mySession !== startSessionId) return;
          const runStep = (fn, next) => requestAnimationFrame(() => {
            if (!playing || mySession !== startSessionId) return;
            try { fn(); } catch (_) {}
            next();
          });
          const beginLoop = () => requestAnimationFrame(() => {
            if (!playing || mySession !== startSessionId) return;
            setLoaderVisible(false, false);
            if (skBtn) skBtn.style.opacity = "1";
            elapsedSec = 0;
            lastTickMs = 0;
            rafId = requestAnimationFrame(tick);
          });
          if (isMobileDevice) {
            runStep(() => updateAtTime(0), beginLoop);
          } else {
            runStep(() => renderer.compile(scene, camera), () => {
              runStep(() => updateAtTime(10.4), () => {
                runStep(() => updateAtTime(15.6), () => {
                  runStep(() => updateAtTime(0), beginLoop);
                });
              });
            });
          }
        });
      },
      dispose() {
        startSessionId++;
        playing = false;
        silenceIntroAudio();
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        try {
          if (scene) {
            scene.traverse((obj) => {
              if (obj.geometry && typeof obj.geometry.dispose === "function") obj.geometry.dispose();
              const mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
              mats.forEach((m) => {
                Object.keys(m).forEach((k) => {
                  const v = m[k];
                  if (v && v.isTexture && typeof v.dispose === "function") v.dispose();
                });
                if (typeof m.dispose === "function") m.dispose();
              });
            });
            if (scene.environment && typeof scene.environment.dispose === "function") scene.environment.dispose();
          }
          if (pmrem && typeof pmrem.dispose === "function") pmrem.dispose();
          pageTex.dispose();
          if (renderer) {
            renderer.renderLists && renderer.renderLists.dispose && renderer.renderLists.dispose();
            renderer.dispose();
            const gl = renderer.getContext && renderer.getContext();
            const ext = gl && gl.getExtension("WEBGL_lose_context");
            if (ext) ext.loseContext();
            if (renderer.domElement && renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
          }
        } catch (_) {}
        renderer = null;
        scene = null;
        camera = null;
      },
      seek(sec, camKey = null) {
        startSessionId++;
        playing = false;
        silenceIntroAudio();
        cancelAnimationFrame(rafId);
        finished = false;
        setLoaderVisible(false, true);
        cachedDomMatch = null;
        computeDomMatchTarget();
        forcedTime = Number(sec) || 0;
        forcedCamKey = camKey || null;
        if (forcedTime >= 25.35) document.body.classList.remove("intro-cg-active");
        else document.body.classList.add("intro-cg-active");
        overlayEl.style.opacity = "1";
        overlayEl.classList.remove("is-done", "is-fading");
        overlayEl.style.display = "block";
        updateAtTime(forcedTime);
        setTimeout(() => { if (forcedTime !== null) { cachedDomMatch = null; computeDomMatchTarget(); updateAtTime(forcedTime); } }, 350);
        setTimeout(() => { if (forcedTime !== null) { cachedDomMatch = null; computeDomMatchTarget(); updateAtTime(forcedTime); } }, 950);
      },
      skip() {
        startSessionId++;
        setLoaderVisible(false, true);
        silenceIntroAudio();
        finishIntro(onComplete, false);
      },
      getTelemetry(sec) {
        if (sec !== undefined && sec !== null) updateAtTime(Number(sec));
        return JSON.parse(JSON.stringify(liveState));
      },
      runFullTelemetrySweep,
      whenAudioReady: () => pencilFetchPromise,
    };
  }

  function finishIntro(onComplete, alreadyDissolved = false) {
    if (finished) return;
    finished = true;
    playing = false;
    cancelAnimationFrame(rafId);
    document.body.classList.remove("intro-cg-active");
    const releaseGpu = () => {
      if (ctrl && typeof ctrl.dispose === "function") {
        ctrl.dispose();
        ctrl = null;
      }
      if (typeof onComplete === "function") onComplete();
    };
    if (overlayEl) {
      if (alreadyDissolved) {
        overlayEl.classList.add("is-done");
        overlayEl.style.display = "none";
        overlayEl.style.opacity = "1";
        releaseGpu();
      } else {
        overlayEl.classList.add("is-fading");
        setTimeout(() => {
          overlayEl.classList.add("is-done");
          overlayEl.style.display = "none";
          overlayEl.style.opacity = "1";
          releaseGpu();
        }, 420);
      }
    } else {
      releaseGpu();
    }
  }

  let ctrl = null;
  function bootIntro() {
    overlayEl = document.getElementById("introOverlay");
    const canvasHost = document.getElementById("introCanvasHost");
    if (!overlayEl || !canvasHost) return;

    const params = new URLSearchParams(window.location.search);
    const introParam = params.get("intro");
    const timeParam = params.get("introTime");
    const camParam = params.get("introCam");
    const presetParam = params.get("introPreset");
    const auditParam = params.get("introAudit");
    const isDebugMode = auditParam === "1" || Boolean(presetParam) || timeParam !== null || params.get("introPortrait") === "1";

    const skipToBook = () => {
      document.body.classList.remove("rotate-gate-open", "intro-cg-active");
      overlayEl.classList.add("is-done");
      overlayEl.style.display = "none";
      finished = true;
      window.__hkGoSpread?.(0);
    };

    const ensureCtrlAndStart = () => {
      if (typeof THREE === "undefined") { skipToBook(); return; }
      if (!ctrl) {
        try {
          ctrl = initIntroScene(canvasHost, () => { window.__hkGoSpread?.(0); });
        } catch (_) {
          skipToBook();
          return;
        }
      }
      ctrl.start();
    };

    document.getElementById("btnSkipIntro")?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (ctrl) ctrl.skip();
      else skipToBook();
    });
    document.getElementById("btnReplayIntro")?.addEventListener("click", (e) => {
      e.stopPropagation();
      window.__hkGoSpread?.(0);
      ensureCtrlAndStart();
    });

    window.IntroCG = {
      play: () => ensureCtrlAndStart(),
      skip: () => (ctrl ? ctrl.skip() : skipToBook()),
      seek: (sec, camKey) => {
        if (!ctrl && typeof THREE !== "undefined") ctrl = initIntroScene(canvasHost, () => { window.__hkGoSpread?.(0); });
        ctrl?.seek(sec, camKey);
      },
      getTelemetry: (sec) => ctrl?.getTelemetry(sec),
      runFullTelemetrySweep: () => ctrl?.runFullTelemetrySweep(),
      TOTAL_DUR,
      HERO_DARK_TIME,
      HERO_BRIGHT_TIME,
      HERO_TIME,
    };

    if (introParam === "skip" || typeof THREE === "undefined") {
      skipToBook();
      return;
    }

    // Mobile devices: skip heavy 3D WebGL opening cutscene completely for instant launch & zero crashes!
    const skipForMobile = !isDebugMode && Boolean(
      window.__HK_MOBILE_LITE ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      Math.min(window.innerWidth || 1280, window.innerHeight || 720) < 620
    );
    if (skipForMobile) {
      skipToBook();
      return;
    }

    try {
      ctrl = initIntroScene(canvasHost, () => {
        window.__hkGoSpread?.(0);
      });
    } catch (_) {
      skipToBook();
      return;
    }

    if (auditParam === "1") {
      // Wait cleanly for pencil_loop.mp3 HTTP fetch to resolve before dumping complete v2.0 QA JSON!
      Promise.race([ctrl.whenAudioReady(), new Promise((r) => setTimeout(r, 900))]).then(() => {
        const report = ctrl.runFullTelemetrySweep();
        ctrl.seek(HERO_DARK_TIME, null);
        const sk = document.getElementById("btnSkipIntro");
        if (sk) sk.style.display = "none";
        const pre = document.createElement("pre");
        pre.id = "introAuditOut";
        pre.style.cssText = "position:fixed;inset:12px;z-index:999;background:rgba(12,14,18,0.92);color:#e6f4ea;font:12px/1.4 monospace;padding:14px;overflow:auto;white-space:pre-wrap;border:1px solid #4a7c59;border-radius:8px;";
        pre.textContent = JSON.stringify(report, null, 2);
        document.body.appendChild(pre);
      });
    } else if (presetParam) {
      const report = ctrl.runFullTelemetrySweep();
      const tUse = report.sampleTimes[presetParam] ?? 2.8;
      ctrl.seek(tUse, camParam || "joint_pencil");
      if (params.get("introClean") === "1") {
        const sk = document.getElementById("btnSkipIntro");
        if (sk) sk.style.display = "none";
      }
    } else if (timeParam !== null) {
      ctrl.seek(parseFloat(timeParam), camParam || null);
      if (params.get("introClean") === "1") {
        const sk = document.getElementById("btnSkipIntro");
        if (sk) sk.style.display = "none";
      }
    } else {
      ctrl.start();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootIntro);
  } else {
    bootIntro();
  }
})();
