(() => {
  const STORAGE_KEY = "hk_xmas_menu_picked_v3";
  const _qs = new URLSearchParams(window.location.search);
  const _forceHQ = _qs.get("introPortrait") === "1" || _qs.get("introAudit") === "1";
  const IS_MOBILE_LITE = !_forceHQ && (
    (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
    Math.min(window.innerWidth || 1280, window.innerHeight || 720) < 620
  );
  window.__HK_MOBILE_LITE = IS_MOBILE_LITE;
  if (IS_MOBILE_LITE && document.body) document.body.classList.add("is-mobile-lite");
  let pickedIds = new Set();
  let mobileSide = "L"; // "L" (left half) or "R" (right half) for single-page mobile reader!
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) pickedIds = new Set(saved);
  } catch {}

  const IMG_VER = "76";
  let suppressClickUntil = 0;
  let isDraggingPage = false;
  const imgUrl = (u) => (!u || u.includes("?")) ? u : `${u}?v=${IMG_VER}`;
  const itemById = Object.fromEntries(MENU_ITEMS.map((m) => [m.id, m.photo ? { ...m, photo: imgUrl(m.photo), gallery: (m.gallery || []).map((g) => ({ ...g, src: imgUrl(g.src) })) } : m]));

  // ====== Hand-Drawn Matte Sticker SVG Icons (matching Phase 1 handmade paper aesthetic!) ======
  const IC = {
    pin: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20V5"/><path d="M7 6h10l-2.6 4L17 14H7Z" fill="#7c9c86"/></svg>`,
    flagRed: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20V5"/><path d="M7 6h10l-2.6 4L17 14H7Z" fill="#cf6c5d"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.1S4.4 15.1 4.4 9.3A4.3 4.3 0 0 1 12 6.6a4.3 4.3 0 0 1 7.6 2.7c0 5.8-7.6 10.8-7.6 10.8Z" fill="#f7efe1"/></svg>`,
    sound: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9.8h3.8L13.6 6v12l-4.8-3.8H5Z" fill="#8eb2c4"/><path d="M16.8 9.2a3.8 3.8 0 0 1 0 5.6" stroke="#7c9c86"/><circle cx="19.5" cy="12" r="1" fill="#c96858" stroke="none"/></svg>`,
    mute: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9.8h3.8L13.6 6v12l-4.8-3.8H5Z" fill="#d9cfc0"/><path d="m16.6 9.5 4.2 5m0-5-4.2 5" stroke="#c45c4e"/></svg>`,
    cube: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 4.5 7.7 12 11.9l7.5-4.2L12 3.5Z" fill="#edd08a"/><path d="M4.5 7.7v8.2l7.5 4.6v-8.6L4.5 7.7Z" fill="#a2bda9"/><path d="M19.5 7.7v8.2L12 20.5v-8.6l7.5-4.2Z" fill="#e9d8be"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.2 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17.1 6.6 20l1-6.1-4.4-4.3 6.1-.9L12 3.2Z" fill="#ecc064"/></svg>`,
    spark: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 2 L12.2 7.8 L18 10 L12.2 12.2 L10 18 L7.8 12.2 L2 10 L7.8 7.8 Z" fill="#d8806d" opacity="0.88"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.6 14.3A7 7 0 0 1 9.7 5.4a7.2 7.2 0 1 0 8.9 8.9Z" fill="#edd082"/><circle cx="17.2" cy="7.2" r="1.2" fill="#c96858" stroke="none"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 10.5V19h11.6v-8.5" fill="#fbf3e3"/><path d="M3.8 11.2 12 4.4l8.2 6.8" fill="#cf7564"/><rect x="10.2" y="13.5" width="3.6" height="5.5" rx="0.8" fill="#8eb2c4"/></svg>`,
    cake: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="13.2" width="15" height="6" rx="1.8" fill="#f7ebd5"/><path d="M5 13.5c1.1-4.2 12.9-4.2 14 0Z" fill="#ecc981"/><circle cx="12" cy="7.8" r="2.2" fill="#cb6355"/></svg>`,
    bowl: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 11.8h15.6a7.8 7.8 0 0 1-15.6 0Z" fill="#92b4c5"/><path d="M8.8 8.3c0-1.4 1.1-2 .1-3.5M12.2 8c0-1.4 1.1-2 .1-3.5M15.6 8.3c0-1.4 1.1-2 .1-3.5" stroke="#c96858"/></svg>`,
    leaf: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 18.8c1.6-8.6 6.4-12.6 13-13.6-1 6.7-5 11.7-13 13.6Z" fill="#84a68b"/><path d="M5.5 18.8c3.6-3.4 6.5-6.5 9.2-9.2"/></svg>`,
    tent: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 19 12 5.2 20.5 19H3.5Z" fill="#fbf2e2"/><path d="M12 5.2 8.2 19h7.6L12 5.2Z" fill="#d37a69"/><path d="M12 12.2V19"/></svg>`,
    coin: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.8" fill="#efd07d"/><path d="M9.4 10h5.2M9.4 13.8h5.2M12 8.2v7.6"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.8" fill="#e59c8d"/><path d="M12 8.2v4.8"/><circle cx="12" cy="15.8" r="1" fill="#453f39" stroke="none"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.8" fill="#fbf2e0"/><path d="M12 7.8v4.6l3.2 1.9" stroke="#c45c4e"/></svg>`,
    quill: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 4.8c-5.6.9-10.2 5.5-11.4 11.4l3.7 3.7c5.9-1.2 10.5-5.8 11.4-11.4L19.5 4.8Z" fill="#a2bfa8" transform="translate(-2.4 -1.4) scale(0.95)"/><path d="M4.5 19.5 8.8 15.2"/></svg>`,
    note: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 16.5V6.6l9.5-2v9.4"/><ellipse cx="7.2" cy="17" rx="2.7" ry="2.2" fill="#ecc064"/><ellipse cx="16.7" cy="14.7" rx="2.7" ry="2.2" fill="#d37a69"/></svg>`,
    skewer: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 19 18 5"/><circle cx="15" cy="8.5" r="2.6" fill="#d5876b"/><circle cx="11.5" cy="12.5" r="2.4" fill="#ecc981"/><circle cx="8.2" cy="16.2" r="2.1" fill="#89a87f"/></svg>`,
    dessert: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12h15a7.5 7.5 0 0 1-15 0Z" fill="#f3e6cf"/><path d="M6.5 12c1.2-2.6 9.8-2.6 11 0Z" fill="#5e4b3c"/><path d="M13 10.5 17.5 6" stroke="#c96858"/><circle cx="18" cy="5.5" r="1.4" fill="#c96858" stroke="none"/></svg>`,
    noodle: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.2h15a7.5 7.5 0 0 1-15 0Z" fill="#d9e3da"/><path d="M7 10.4c1.5-2.5 3.2-2.5 4.5 0m1.2 0c1.4-2.5 3.1-2.5 4.5 0" stroke="#c98e46"/><path d="M14 9 19 4.5m-2.5 6L20.5 6.8" stroke="#6c523c"/></svg>`,
    miniStarGold: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 1.8 L12.3 7.1 L18 7.6 L13.7 11.4 L15 17 L10 14 L5 17 L6.3 11.4 L2 7.6 L7.7 7.1 Z" fill="#ecc164" stroke="#453f39" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
    ban: `<svg viewBox="0 0 24 24" fill="none" stroke="#8f3026" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7.8" fill="#fae6de"/><path d="m7.2 7.2 9.6 9.6"/></svg>`,
    replay: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12a6.5 6.5 0 1 1 1.7 4.4" stroke="#365743"/><path d="M5.5 6.8v5.2h5.2" fill="#ecc064"/><path d="m11.2 9.6 4.2 2.4-4.2 2.4Z" fill="#c96858"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="#453f39" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h3l1.6-2.4h6.8L17 8.5h3a1.8 1.8 0 0 1 1.8 1.8v8.2A1.8 1.8 0 0 1 20 20.3H4a1.8 1.8 0 0 1-1.8-1.8v-8.2A1.8 1.8 0 0 1 4 8.5Z" fill="#f3e8d2"/><circle cx="12" cy="14.2" r="3.4" fill="#d7c29e"/></svg>`,
  };

  // Bespoke storytelling props ONLY where they belong in the real scene!
  const PROP_SNOW_MOUND = `<svg viewBox="0 0 320 68" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 68 Q62 8 148 34 Q236 6 320 46 V68 Z" fill="#fbf5e8" stroke="#dfd3bf" stroke-width="2"/><path d="M36 46 Q92 26 168 42" stroke="#e4d8c3" stroke-width="2" fill="none"/></svg>`;
  const PROP_GIFT_BASE = `<svg viewBox="0 0 210 96" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="18" y="22" width="174" height="68" rx="6" fill="#9f3e34" stroke="#f8efe0" stroke-width="3"/><rect x="10" y="10" width="190" height="22" rx="4" fill="#b84d41" stroke="#f8efe0" stroke-width="2.5"/><rect x="92" y="10" width="26" height="80" fill="#e8c87e"/><path d="M18 36 H192" stroke="rgba(48,18,14,0.22)" stroke-width="4"/></svg>`;
  const PROP_PEARLS = `<svg viewBox="0 0 300 40" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="28" cy="24" r="7" fill="#fcf6ea" stroke="#c8ab7a" stroke-width="1.5"/><circle cx="76" cy="16" r="5" fill="#fcf6ea" stroke="#c8ab7a" stroke-width="1.5"/><circle cx="132" cy="28" r="6" fill="#fcf6ea" stroke="#c8ab7a" stroke-width="1.5"/><circle cx="198" cy="18" r="5.5" fill="#fcf6ea" stroke="#c8ab7a" stroke-width="1.5"/><circle cx="256" cy="26" r="7.5" fill="#fcf6ea" stroke="#c8ab7a" stroke-width="1.5"/></svg>`;
  const PROP_CLEAR_NOODLE = `<svg viewBox="0 0 180 120" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="90" cy="48" rx="66" ry="26" fill="#f7e8cb" stroke="#453f39" stroke-width="3"/><path d="M24 48 C24 98 156 98 156 48 Z" fill="#fcf6ea" stroke="#453f39" stroke-width="3"/><path d="M40 72 Q90 88 140 72" stroke="#7c9c86" stroke-width="5" stroke-linecap="round"/><ellipse cx="72" cy="46" rx="11" ry="9" fill="#f0d192" stroke="#453f39" stroke-width="2"/><ellipse cx="106" cy="42" rx="13" ry="10" fill="#e9e1d2" stroke="#453f39" stroke-width="2"/><ellipse cx="90" cy="54" rx="10" ry="8" fill="#89a87f" stroke="#453f39" stroke-width="2"/><path d="M126 30 L166 10 M132 36 L172 18" stroke="#453f39" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  const PROP_CONDIMENTS = `<svg viewBox="0 0 84 96" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="34" width="24" height="52" rx="5" fill="#c65d4f" stroke="#453f39" stroke-width="2.5"/><path d="M24 34 V20 L28 14 L32 20 V34" fill="#d97a6b" stroke="#453f39" stroke-width="2"/><rect x="46" y="44" width="22" height="42" rx="4" fill="#f6ecda" stroke="#453f39" stroke-width="2.5"/><rect x="46" y="44" width="22" height="11" rx="2" fill="#87a690" stroke="#453f39" stroke-width="2"/></svg>`;
  const PROP_VINEGAR = `<svg viewBox="0 0 88 54" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="44" cy="30" rx="34" ry="16" fill="#fcf6ea" stroke="#453f39" stroke-width="2.5"/><ellipse cx="44" cy="28" rx="22" ry="9" fill="#5e3a28"/><path d="M34 25 Q44 21 54 25" stroke="rgba(255,244,224,0.45)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  const PROP_TRAIN = `<svg class="fx-train-car" viewBox="0 0 92 34" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="10" width="34" height="18" rx="4" fill="#b5483a" stroke="#fffaf0" stroke-width="2"/><rect x="40" y="6" width="44" height="22" rx="4" fill="#3f664d" stroke="#fffaf0" stroke-width="2"/><rect x="68" y="0" width="8" height="9" rx="2" fill="#3a2a1e"/><circle cx="14" cy="29" r="4" fill="#d5a646"/><circle cx="28" cy="29" r="4" fill="#d5a646"/><circle cx="52" cy="29" r="4" fill="#d5a646"/><circle cx="72" cy="29" r="4" fill="#d5a646"/><rect x="46" y="11" width="10" height="8" rx="2" fill="#fff3d2"/><rect x="60" y="11" width="10" height="8" rx="2" fill="#fff3d2"/></svg>`;
  const DEER_SVG = `<svg viewBox="0 0 260 156" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M62 78 Q94 50 132 54 Q158 46 174 22 L188 20 Q180 38 184 52 Q168 68 144 76 L156 108 M124 76 L108 112 M92 74 L64 112 M82 78 L48 98" stroke="#fbe39c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M174 22 L162 4 M174 22 L182 3 M182 12 L194 7" stroke="#fbe39c" stroke-width="3.5" stroke-linecap="round"/><circle cx="192" cy="40" r="3" fill="#fff6d4"/><circle cx="52" cy="42" r="2.5" fill="#fff6d4"/><path d="M126 18 L129 26 L137 26 L131 31 L133 39 L126 34 L119 39 L121 31 L115 26 L123 26 Z" fill="#fce4a0"/></svg>`;

  function buildFx(fx) {
    if (!fx) return "";
    if (fx.type === "snow") {
      return [8,19,31,44,57,70,82,92].map((l,i)=>`<span class="fx-dot" style="left:${l}%;font-size:${12+(i%3)*4}px;animation-duration:${5+i*0.6}s;animation-delay:${-i*0.9}s;">•</span>`).join("");
    }
    if (fx.type === "notes") {
      return (fx.spots || []).map((s,i)=>`<span class="fx-note-svg" style="--nl:${s.l};--nb:${s.b};animation-delay:${-i*1.1}s;">${IC.note}</span>`).join("");
    }
    if (fx.type === "steam") {
      return (fx.spots || []).map((s,i)=>`<span class="fx-steam-wisp" style="--sl:${s.l};--sb:${s.b};animation-delay:${-i*0.8}s;"></span>`).join("");
    }
    if (fx.type === "mintSteam") {
      return (fx.ice || []).map((s,i)=>`<span class="fx-ice-glint" style="--il:${s.l};--ib:${s.b};animation-delay:${-i*0.7}s;">${IC.spark}</span>`).join("")
        + (fx.steam || []).map((s,i)=>`<span class="fx-steam-wisp" style="--sl:${s.l};--sb:${s.b};animation-delay:${-i*0.8}s;"></span>`).join("");
    }
    return "";
  }

  // ====== 13 COHESIVE PURE-DISTRICT STORYBOOK + 3D ORIGAMI SPREADS (V26) ======
  const PANO_SCENES = {
    2: {
      stamp: "铜锣湾",
      stage: "./assets/stages/stage_02.jpg",
      fx: { type: "snow" },
      notes: [
        { text: "21 棵灯树 · 睡着圣诞老人", x: "26%", y: "30.5%", rot: "-2.3deg", cls: "sky" },
        { text: "利园区 · 精灵圣诞市集", x: "75%", y: "22%", rot: "1.9deg", cls: "scrap-hand" },
      ],
      items: [
        { kind: "arch", src: "./assets/gallery/times_square/01.jpg", itemId: "times_square", lx: "26%", by: "88px", w: "316px", ar: "3/2", z: 18, rx: "-12deg", rot: "-0.7deg", delay: "0.04s" },
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/cwb_elves/01.jpg", itemId: "cwb_elves", lx: "74%", by: "90px", w: "304px", ar: "4/3", z: 22, rx: "-13deg", rot: "0.85deg", delay: "0.09s" },
      ],
      labels: [
        { id: "times_square", text: "时代广场灯树", lx: "26%" },
        { id: "cwb_elves", text: "利园区市集", lx: "74%" },
      ],
    },
    3: {
      stamp: "湾仔 · 金钟",
      stage: "./assets/stages/stage_03.jpg",
      fx: { type: "snow" },
      notes: [
        { text: "200 米礼物长廊 · 晚间飘雪", x: "25.5%", y: "23.5%", rot: "-1.9deg", cls: "sky" },
        { text: "6 米月亮与白熊童话村", x: "73.5%", y: "26%", rot: "1.7deg", cls: "sky" },
      ],
      items: [
        { kind: "arch", src: "./assets/gallery/leetung/01.jpg", itemId: "leetung", lx: "26%", by: "96px", w: "322px", ar: "4/3", z: 16, rx: "-12deg", rot: "-0.75deg", delay: "0.04s" },
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/pacific_place/01.jpg", itemId: "pacific_place", lx: "73%", by: "96px", w: "316px", ar: "16/10", z: 18, rx: "-12deg", rot: "0.8deg", delay: "0.09s" },
      ],
      props: [
        { svg: PROP_SNOW_MOUND, lx: "73%", by: "72px", w: "326px", z: 32, rx: "-4deg" },
      ],
      labels: [
        { id: "leetung", text: "利东街飘雪", lx: "26%" },
        { id: "pacific_place", text: "太古广场大熊", lx: "73%" },
      ],
    },
    4: {
      stamp: "中环 · 户外",
      stage: "./assets/stages/stage_04.jpg",
      fx: { type: "snow" },
      train: { tl: "6%", tr: "6%", tb: "104px", td: "11s" },
      notes: [
        { text: "全港最高 22 米树", x: "50%", y: "22.5%", rot: "-1.9deg", cls: "sky" },
      ],
      items: [
        { kind: "arch", src: "./assets/gallery/central_tree/01.jpg", itemId: "central_tree", lx: "22%", by: "104px", w: "280px", ar: "16/10", z: 16, rx: "-12deg", rot: "-0.85deg", delay: "0.04s" },
        { kind: "origami", origami: "central_22m_tree", cw: 170, ch: 254, itemId: "central_tree", lx: "50%", by: "92px", w: "170px", z: 24, rx: "-10deg", rot: "0deg", delay: "0.08s" },
        { kind: "cut", domeSnow: true, src: "./assets/cutouts_v5/central_globe_cut.png", itemId: "central_globe", lx: "78%", by: "92px", w: "238px", z: 22, rx: "-12deg", rot: "0deg", delay: "0.12s" },
      ],
      labels: [
        { id: "central_tree", text: "中环 22 米树", lx: "22%" },
        { id: "central_globe", text: "驯鹿雪球火车", lx: "78%" },
      ],
    },
    5: {
      stamp: "中环 · 必逛",
      stage: "./assets/stages/stage_05.jpg",
      notes: [
        { text: "9 米复古指挥塔 · 动物机组", x: "30%", y: "24%", rot: "-1.7deg", cls: "tape" },
        { text: "百年红砖 × 彩绘玻璃树", x: "71%", y: "18%", rot: "1.8deg", cls: "tape" },
      ],
      items: [
        { kind: "arch", src: "./assets/gallery/ifc_central/01.jpg", itemId: "ifc_central", lx: "27%", by: "96px", w: "324px", ar: "3/2", z: 18, rx: "-12deg", rot: "-0.7deg", delay: "0.04s" },
        { kind: "origami", origami: "taikwun_prism", cw: 244, ch: 312, itemId: "taikwun", lx: "73%", by: "74px", w: "244px", z: 22, rx: "-12deg", rot: "0deg", delay: "0.1s" },
      ],
      labels: [
        { id: "ifc_central", text: "ifc 圣诞客运大楼", lx: "27%" },
        { id: "taikwun", text: "大馆彩绘树", lx: "73%" },
      ],
    },
    // Spread 6: ★ Full-Spread Giant Panorama — Central Ferris Wheel & Die-Cut Alien Standees!
    6: {
      stamp: "中环 · 外星树",
      stage: "./assets/stages/stage_alien_ferris.jpg",
      fx: { type: "snow" },
      notes: [
        { text: "全港最抽象圣诞树", x: "25%", y: "19.5%", rot: "-2.3deg", cls: "sky" },
        { text: "树顶特写 · 彩绘外星人", x: "79%", y: "24%", rot: "1.9deg", cls: "sky" },
      ],
      items: [
        { kind: "cut", src: "./assets/cutouts_v5/alien_green_cut.png", itemId: "central_alien_tree", lx: "16.5%", by: "76px", w: "148px", z: 22, rx: "-10deg", rot: "0deg", delay: "0.08s" },
        { kind: "arch", src: "./assets/gallery/central_alien_tree/01.jpg", itemId: "central_alien_tree", lx: "50%", by: "70px", w: "238px", ar: "3/4", pos: "center 18%", z: 26, rx: "-10deg", rot: "-0.6deg", delay: "0.04s" },
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/central_alien_tree/03.jpg", itemId: "central_alien_tree", lx: "81.5%", by: "76px", w: "162px", ar: "3/4", pos: "center 22%", z: 24, rx: "-10deg", rot: "1.6deg", delay: "0.12s" },
      ],
      labels: [
        { id: "central_alien_tree", text: "摩天轮外星人树", lx: "50%" },
      ],
    },
    7: {
      stamp: "旺角 · 饭前",
      stage: "./assets/stages/stage_08.jpg",
      fx: { type: "snow" },
      notes: [
        { text: "薄荷朱古力旋转木马树", x: "25.5%", y: "26.5%", rot: "-2deg", cls: "sky" },
        { text: "5 米红丝绒双蝴蝶结", x: "74.5%", y: "26%", rot: "1.8deg", cls: "sky" },
      ],
      items: [
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/moko/01.jpg", itemId: "moko", lx: "26%", by: "94px", w: "302px", ar: "4/3", z: 20, rx: "-12deg", rot: "-0.85deg", delay: "0.04s" },
        { kind: "polaroid", src: "./assets/gallery/langham/01.jpg", itemId: "langham", lx: "74%", by: "94px", w: "296px", ar: "4/3", pos: "center 20%", z: 22, rx: "-12deg", rot: "0.9deg", delay: "0.09s" },
      ],
      props: [
        { svg: PROP_PEARLS, lx: "50%", by: "82px", w: "240px", z: 26, rx: "0deg" },
      ],
      labels: [
        { id: "moko", text: "MOKO 史迪仔", lx: "26%" },
        { id: "langham", text: "朗豪坊 KT", lx: "74%" },
      ],
    },
    8: {
      stamp: "尖沙咀",
      stage: "./assets/stages/stage_06.jpg",
      fx: { type: "snow" },
      notes: [
        { text: "40 米车站与 30 只小熊", x: "25.5%", y: "27%", rot: "-1.8deg", cls: "sky" },
        { text: "80 年代复古餐厅 · 点唱机树", x: "73.5%", y: "27.5%", rot: "1.7deg", cls: "sky" },
      ],
      items: [
        { kind: "arch", src: "./assets/gallery/harbour_city/01.jpg", itemId: "harbour_city", lx: "26%", by: "90px", w: "300px", ar: "4/3", z: 16, rx: "-12deg", rot: "-0.75deg", delay: "0.04s" },
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/mira_groovy/01.jpg", itemId: "mira_groovy", lx: "73%", by: "94px", w: "320px", ar: "16/10", z: 20, rx: "-12deg", rot: "0.8deg", delay: "0.09s" },
      ],
      labels: [
        { id: "harbour_city", text: "海港城车站", lx: "26%" },
        { id: "mira_groovy", text: "Mira 复古小镇", lx: "73%" },
      ],
    },
    9: {
      stamp: "尖沙咀 · K11",
      stage: "./assets/stages/stage_07.jpg",
      fx: { type: "notes", spots: [{ l: "26%", b: "260px" }, { l: "46%", b: "280px" }] },
      notes: [
        { text: "5 米魔法猫 · 奇幻裁缝店", x: "25%", y: "24%", rot: "-1.8deg", cls: "sky" },
        { text: "红火车绕着金树开", x: "74.5%", y: "18.5%", rot: "2deg", cls: "sky" },
      ],
      items: [
        { kind: "card", src: "./assets/gallery/isquare_mewky/01.jpg", itemId: "isquare_mewky", lx: "25.5%", by: "96px", w: "294px", ar: "4/3", z: 18, rx: "-12deg", rot: "-0.85deg", delay: "0.04s" },
        { kind: "origami", origami: "lv_tree", cw: 274, ch: 326, itemId: "k11_musea", lx: "74%", by: "72px", w: "274px", z: 26, rx: "-8deg", rot: "0deg", delay: "0.1s" },
      ],
      labels: [
        { id: "isquare_mewky", text: "iSQUARE 魔法猫", lx: "25.5%" },
        { id: "k11_musea", text: "LV 旋转树", lx: "74%" },
      ],
    },
    10: {
      stamp: "西九 · 备选",
      stage: "./assets/stages/stage_09.jpg",
      leftOnlyStage: true,
      rightTextOnly: true,
      fx: { type: "snow" },
      notes: [
        { text: "维港日落 + 海滨市集", x: "25.5%", y: "28%", rot: "-1.8deg", cls: "sky" },
      ],
      items: [
        { kind: "arch", src: "./assets/gallery/westk/01.jpg", itemId: "westk", lx: "26%", by: "102px", w: "330px", ar: "16/10", z: 18, rx: "-12deg", rot: "-0.7deg", delay: "0.04s" },
      ],
      labels: [
        { id: "westk", text: "西九圣诞树", lx: "26%" },
      ],
    },
    11: {
      stamp: "铜锣湾美食",
      stampFood: true,
      stage: "./assets/stages/stage_10.jpg",
      fx: { type: "steam", spots: [{ l: "22%", b: "180px" }, { l: "30%", b: "186px" }, { l: "73%", b: "152px" }, { l: "80%", b: "156px" }] },
      notes: [
        { text: "前四季酒店总厨", x: "25.5%", y: "24.5%", rot: "-1.8deg", cls: "tape" },
        { text: "27 层花朵酥皮", x: "74.5%", y: "25.5%", rot: "1.7deg", cls: "tape" },
      ],
      items: [
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/bakehouse/01.jpg", itemId: "bakehouse", lx: "26%", by: "74px", w: "210px", ar: "4/5", z: 20, rx: "-10deg", rot: "-0.85deg", delay: "0.04s" },
        { kind: "polaroid", src: "./assets/gallery/hashtag_b/01.jpg", itemId: "hashtag_b", lx: "74%", by: "82px", w: "314px", ar: "16/10", z: 22, rx: "-10deg", rot: "0.75deg", delay: "0.09s" },
      ],
      labels: [
        { id: "bakehouse", text: "Bakehouse 蛋挞", lx: "26%" },
        { id: "hashtag_b", text: "Hashtag B", lx: "74%" },
      ],
    },
    12: {
      stamp: "铜锣湾美食",
      stampFood: true,
      stage: "./assets/stages/stage_11.jpg",
      fx: { type: "steam", spots: [{ l: "26%", b: "200px" }, { l: "74%", b: "200px" }] },
      notes: [
        { text: "连拿 6 年米其林推介", x: "25.5%", y: "26.5%", rot: "-1.5deg", cls: "tape" },
        { text: "1971 年 · 55 年老字号", x: "74.3%", y: "26.5%", rot: "1.6deg", cls: "tape" },
      ],
      items: [
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/mammy_pancake/01.jpg", itemId: "mammy_pancake", lx: "27%", by: "78px", w: "238px", ar: "1/1", z: 20, rx: "-10deg", rot: "0.85deg", delay: "0.04s" },
        { kind: "polaroid", src: "./assets/gallery/danish_bakery/01.jpg", itemId: "danish_bakery", lx: "73%", by: "78px", w: "268px", ar: "4/3", z: 22, rx: "-10deg", rot: "-0.75deg", delay: "0.09s" },
      ],
      labels: [
        { id: "mammy_pancake", text: "妈咪鸡蛋仔", lx: "27%" },
        { id: "danish_bakery", text: "丹麦饼店热狗", lx: "73%" },
      ],
    },
    13: {
      stamp: "铜锣湾甜品",
      stampFood: true,
      stage: "./assets/stages/stage_12.jpg",
      fx: { type: "mintSteam", ice: [{ l: "19%", b: "240px" }, { l: "33%", b: "255px" }, { l: "66%", b: "245px" }, { l: "81%", b: "255px" }], steam: [] },
      notes: [
        { text: "2013 创立 · 宇治抹茶元老", x: "24.5%", y: "26.5%", rot: "-1.5deg", cls: "tape" },
        { text: "日本净水雪花山", x: "75.3%", y: "26.5%", rot: "1.6deg", cls: "tape" },
      ],
      items: [
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/via_tokyo/01.jpg", itemId: "via_tokyo", lx: "26%", by: "78px", w: "276px", ar: "4/3", z: 22, rx: "-14deg", rot: "-0.8deg", delay: "0.04s" },
        { kind: "polaroid", src: "./assets/gallery/shari_shari/01.jpg", itemId: "shari_shari", lx: "74%", by: "78px", w: "226px", ar: "1/1", z: 22, rx: "-14deg", rot: "0.9deg", delay: "0.09s" },
      ],
      labels: [
        { id: "via_tokyo", text: "Via Tokyo 抹茶", lx: "26%" },
        { id: "shari_shari", text: "Shari Shari 冰屋", lx: "74%" },
      ],
    },
    14: {
      stamp: "铜锣湾甜品",
      stampFood: true,
      stage: "./assets/stages/stage_13.jpg",
      fx: { type: "mintSteam", ice: [{ l: "16%", b: "250px" }, { l: "33%", b: "260px" }], steam: [{ l: "72%", b: "220px" }, { l: "79%", b: "230px" }] },
      notes: [
        { text: "刘德华亲笔题字", x: "24.5%", y: "26.5%", rot: "-1.8deg", cls: "tape" },
        { text: "米其林必比登 · 周润发爱店", x: "75.3%", y: "26.5%", rot: "1.4deg", cls: "tape" },
      ],
      items: [
        { kind: "cut", extraCls: "in-plate", sy: "0.68", src: "./assets/cutouts_v5/congsao_bowl.png", itemId: "cong_sao", lx: "24%", by: "82px", w: "198px", z: 24, rx: "-14deg", rot: "0deg", delay: "0.04s" },
        { kind: "polaroid", src: "./assets/gallery/kai_kai/01.jpg", itemId: "kai_kai", lx: "74%", by: "78px", w: "278px", ar: "4/3", z: 22, rx: "-12deg", rot: "-0.85deg", delay: "0.09s" },
      ],
      labels: [
        { id: "cong_sao", text: "聪嫂龙眼冰", lx: "24%" },
        { id: "kai_kai", text: "佳佳甜品芝麻糊", lx: "74%" },
      ],
    },
    15: {
      stamp: "尖沙咀美食",
      stampFood: true,
      stage: "./assets/stages/stage_14.jpg",
      leftOnlyStage: true,
      rightTextOnly: true,
      fx: { type: "steam", spots: [{ l: "22%", b: "196px" }, { l: "29%", b: "202px" }] },
      notes: [
        { text: "米其林必比登推荐", x: "23.5%", y: "26.5%", rot: "-1.6deg", cls: "tape" },
      ],
      items: [
        { kind: "polaroid", tape: "sage", src: "./assets/gallery/cheung_hing_kee/01.jpg", itemId: "cheung_hing_kee", lx: "23%", by: "84px", w: "276px", ar: "4/3", z: 22, rx: "-10deg", rot: "-0.8deg", delay: "0.04s" },
      ],
      props: [
        { svg: PROP_VINEGAR, lx: "43.5%", by: "82px", w: "58px", z: 26, rx: "-8deg" },
      ],
      labels: [
        { id: "cheung_hing_kee", text: "祥兴记生煎", lx: "23%" },
      ],
    },
    16: { fullGameMap: true },
  };

  // Thumbnail map for lookup mat & wishlist ticket (using clean V5 photos/cutouts!)
  const THUMB_MAP = Object.fromEntries(MENU_ITEMS.map((m) => [m.id, imgUrl(m.photo)]));

  // 18 Leaves = 19 Spreads (0 = Front Cover .. 18 = Back Cover, including Spread 6 Alien Tree Panorama!)
  const LEAF_SPECS = [
    { front: { type: "cover" }, back: { type: "timeline" } },
    { front: { type: "lookup" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "westkGuide" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "panoBase" } },
    { front: { type: "extraFood" }, back: { type: "panoBase" } },
    { front: { type: "panoBase" }, back: { type: "tips" } },
    { front: { type: "backNote" }, back: { type: "backCover" } },
  ];
  const TOTAL_LEAVES = LEAF_SPECS.length;

  const itemSpreadMap = {};
  Object.entries(PANO_SCENES).forEach(([sp, cfg]) => {
    (cfg.labels || []).forEach((lb) => { itemSpreadMap[lb.id] = Number(sp); });
  });

  // Only 3 essential folded-cardstock index tabs clustered cleanly at upper-right!
  const INDEX_TABS = [
    { label: "打卡", spread: 2, cls: "t-xmas" },
    { label: "美食", spread: 11, cls: "t-food" },
    { label: "路线", spread: 16, cls: "t-plan" },
  ];

  let currentSpread = 0;
  let soundOn = true;
  let musicOn = false;
  let audioCtx = null;

  // ====== Real Sampled Royalty-Free Christmas & Cardstock Audio Engine (Mixkit MP3s) ======
  const SFX_PATHS = {
    pageBig:    "./assets/audio/page_big.mp3",
    pageSingle: "./assets/audio/page_single.mp3",
    sleigh:     "./assets/audio/sleigh_short.mp3",
    magic:      "./assets/audio/magic_bell.mp3",
    reveal:     "./assets/audio/xmas_reveal_trim.mp3",
    bell:       "./assets/audio/bell_chime.mp3",
    sparkle:    "./assets/audio/fairy_sparkle.mp3",
    happy:      "./assets/audio/happy_bells.mp3",
  };
  const sfxCache = {};
  let sfxPreloaded = false;
  function warmSfxCache() {
    if (sfxPreloaded) return;
    sfxPreloaded = true;
    Object.entries(SFX_PATHS).forEach(([k, src]) => {
      const a = new Audio(src);
      a.preload = "auto";
      sfxCache[k] = a;
    });
  }
  window.__hkWarmBookSfx = warmSfxCache;
  // Defer book-flip SFX preloading until first user gesture (avoids mobile boot RAM spike!)
  if (typeof window !== "undefined") {
    window.addEventListener("pointerdown", warmSfxCache, { once: true, passive: true });
    window.addEventListener("keydown", warmSfxCache, { once: true, passive: true });
  }
  const bgmAudio = new Audio(`./assets/audio/xmas_bgm.mp3?v=${IMG_VER}`);
  bgmAudio.loop = true;
  bgmAudio.volume = 0.28;
  bgmAudio.preload = "none";
  let userPausedBgm = false;
  let bgmFadeRaf = 0;
  let bgmDesiredVol = 0.28;
  let bgmPendingUnlock = false;
  let bgmPendingFadeMs = 2200;
  let bgmUnlockArmed = false;

  function fadeBgmTo(targetVol, durationMs = 2000) {
    if (bgmFadeRaf) cancelAnimationFrame(bgmFadeRaf);
    const clampedTarget = Math.max(0.0, Math.min(0.45, targetVol));
    const startVol = bgmAudio.volume;
    const t0 = performance.now();
    const dur = Math.max(120, durationMs);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const ease = k * k * (3 - 2 * k);
      bgmAudio.volume = Math.max(0.0, Math.min(0.45, startVol + (clampedTarget - startVol) * ease));
      if (k < 1 && !bgmAudio.paused) {
        bgmFadeRaf = requestAnimationFrame(step);
      } else {
        bgmFadeRaf = 0;
      }
    };
    bgmFadeRaf = requestAnimationFrame(step);
  }

  function armBgmUnlockOnce() {
    if (bgmUnlockArmed) return;
    bgmUnlockArmed = true;
    const onGesture = () => {
      bgmUnlockArmed = false;
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      if (bgmPendingUnlock && !userPausedBgm) {
        window.__hkStartBgmFadeIn?.(bgmDesiredVol, Math.min(bgmPendingFadeMs, 1400));
      }
    };
    window.addEventListener("pointerdown", onGesture, { passive: true });
    window.addEventListener("keydown", onGesture, { passive: true });
  }

  window.__hkStartBgmFadeIn = (targetVol = 0.28, fadeMs = 2200) => {
    if (userPausedBgm) return { started: false, reason: "user-paused" };
    bgmDesiredVol = Math.max(0.02, Math.min(0.45, targetVol));
    bgmPendingFadeMs = fadeMs;
    const bmEl = document.getElementById("btnMusic");
    if (!bgmAudio.paused) {
      musicOn = true;
      if (bmEl) bmEl.classList.add("playing");
      fadeBgmTo(bgmDesiredVol, fadeMs);
      return { started: true, swelling: true, targetVol: bgmDesiredVol };
    }
    try {
      bgmAudio.volume = 0.002;
      const playPromise = bgmAudio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            musicOn = true;
            bgmPendingUnlock = false;
            if (bmEl) bmEl.classList.add("playing");
            fadeBgmTo(bgmDesiredVol, bgmPendingFadeMs);
          })
          .catch(() => {
            bgmPendingUnlock = true;
            armBgmUnlockOnce();
          });
      } else {
        musicOn = true;
        if (bmEl) bmEl.classList.add("playing");
        fadeBgmTo(bgmDesiredVol, fadeMs);
      }
      return { started: true, pendingUnlock: bgmPendingUnlock, targetVol: bgmDesiredVol };
    } catch {
      bgmPendingUnlock = true;
      armBgmUnlockOnce();
      return { started: false, pendingUnlock: true };
    }
  };
  window.__hkGetBgmState = () => ({
    musicOn,
    userPausedBgm,
    paused: bgmAudio.paused,
    volume: Number(bgmAudio.volume.toFixed(3)),
    desiredVol: bgmDesiredVol,
    pendingUnlock: bgmPendingUnlock,
    readyState: bgmAudio.readyState,
    src: bgmAudio.src,
  });

  function playSfx(name, vol = 0.34, delayMs = 0) {
    if (!soundOn) return;
    if (!sfxPreloaded) warmSfxCache();
    const base = sfxCache[name];
    if (!base) return;
    const fire = () => {
      try {
        const inst = base.cloneNode(true);
        inst.volume = Math.max(0.02, Math.min(0.85, vol));
        inst.play().catch(() => {});
      } catch {}
    };
    if (delayMs > 0) setTimeout(fire, delayMs);
    else fire();
  }

  function playFlipSound(targetSpread = currentSpread, rapid = false, fromCover = false) {
    if (!soundOn) return;
    if (fromCover && targetSpread === 1 && !rapid) {
      playSfx("pageBig", 0.36);
      playSfx("reveal", 0.26, 360);
      return;
    }
    playSfx(rapid ? "pageSingle" : "pageBig", rapid ? 0.3 : 0.4);
    if (rapid) return;
    if (targetSpread === 1 || targetSpread === 16) {
      playSfx("reveal", 0.24, 150);
    } else if (targetSpread >= 2 && targetSpread <= 10) {
      playSfx(targetSpread % 2 === 0 ? "sleigh" : "sparkle", 0.16, 150);
    } else if (targetSpread >= 11 && targetSpread <= 15) {
      playSfx("bell", 0.14, 160);
    } else if (targetSpread === 17) {
      playSfx("happy", 0.22, 140);
    }
  }

  function showToast(msg) {
    const t = document.getElementById("inkToast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._id);
    showToast._id = setTimeout(() => t.classList.remove("show"), 1500);
  }

  function playChime() {
    playSfx("happy", 0.28);
  }

  // 4 distinct randomized handmade Christmas paper-craft burst effects!
  let lastBurstIdx = -1;
  const BURST_SHAPES = {
    ribbon: (c) => `<svg viewBox="0 0 28 14" fill="none"><path d="M2 7 Q7 1 14 7 T26 7" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/></svg>`,
    confetti: (c) => `<svg viewBox="0 0 14 14" fill="none"><rect x="2" y="3" width="10" height="8" rx="2.5" fill="${c}" stroke="#453f39" stroke-width="0.9"/></svg>`,
    star: (c) => `<svg viewBox="0 0 20 20" fill="none"><path d="M10 1.5 L12.2 7.6 L18.5 10 L12.2 12.4 L10 18.5 L7.8 12.4 L1.5 10 L7.8 7.6 Z" fill="${c}" stroke="#453f39" stroke-width="0.9" stroke-linejoin="round"/></svg>`,
    snow: () => `<svg viewBox="0 0 20 20" fill="none" stroke="#fffdf7" stroke-width="1.9" stroke-linecap="round"><path d="M10 2V18M2 10H18M4.3 4.3L15.7 15.7M15.7 4.3L4.3 15.7"/></svg>`,
    holly: () => `<svg viewBox="0 0 24 20" fill="none"><path d="M3 14 Q9 4 21 6 Q15 16 3 14Z" fill="#5c8767" stroke="#453f39" stroke-width="1.2" stroke-linejoin="round"/><circle cx="7" cy="14" r="3.1" fill="#c95b4c" stroke="#453f39" stroke-width="0.9"/></svg>`,
    berry: (c) => `<svg viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="4.6" fill="${c}" stroke="#453f39" stroke-width="0.9"/><circle cx="5.5" cy="5.5" r="1.2" fill="rgba(255,250,240,0.75)"/></svg>`,
    heart: (c) => `<svg viewBox="0 0 20 20" fill="none"><path d="M10 17S3.2 12.6 3.2 7.6A3.6 3.6 0 0 1 10 5.4a3.6 3.6 0 0 1 6.8 2.2c0 5-6.8 9.4-6.8 9.4Z" fill="${c}" stroke="#453f39" stroke-width="1"/></svg>`,
    candy: () => `<svg viewBox="0 0 18 18" fill="none"><path d="M6 15V6.5a3 3 0 0 1 6 0" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/><path d="M6 15V6.5a3 3 0 0 1 6 0" stroke="#c95b4c" stroke-width="3.6" stroke-dasharray="2.4 2.4" stroke-linecap="round"/></svg>`,
  };
  const BURST_THEMES = [
    { // 1. Festive paper streamers & confetti fountain
      count: 22, up: 120, spread: 130, dur: 980,
      pick: (i) => {
        const cols = ["#c95e4f", "#527c60", "#ecc164", "#fbf3e3", "#8cb0c2"];
        const c = cols[i % cols.length];
        return i % 2 === 0 ? { html: BURST_SHAPES.ribbon(c), s: 18 + (i % 3) * 5 } : { html: BURST_SHAPES.confetti(c), s: 9 + (i % 3) * 3 };
      },
    },
    { // 2. Snowflake & golden 4-pt star shower
      count: 18, up: 95, spread: 120, dur: 1120,
      pick: (i) => i % 2 === 0
        ? { html: BURST_SHAPES.snow(), s: 12 + (i % 3) * 4 }
        : { html: BURST_SHAPES.star(i % 4 === 1 ? "#ecc164" : "#fbf4e2"), s: 12 + (i % 3) * 4 },
    },
    { // 3. Holly leaves, berries & warm ribbons
      count: 18, up: 100, spread: 115, dur: 1080,
      pick: (i) => i % 3 === 0
        ? { html: BURST_SHAPES.holly(), s: 18 + (i % 2) * 5 }
        : i % 3 === 1
          ? { html: BURST_SHAPES.berry("#c95b4c"), s: 9 + (i % 3) * 2 }
          : { html: BURST_SHAPES.ribbon("#e8be5e"), s: 18 },
    },
    { // 4. Paper hearts, mini candy canes & sparkles
      count: 20, up: 112, spread: 124, dur: 1060,
      pick: (i) => i % 3 === 0
        ? { html: BURST_SHAPES.heart(i % 2 === 0 ? "#cf6455" : "#e9a598"), s: 13 + (i % 3) * 3 }
        : i % 3 === 1
          ? { html: BURST_SHAPES.candy(), s: 15 + (i % 2) * 3 }
          : { html: BURST_SHAPES.star("#ecc164"), s: 11 + (i % 2) * 4 },
    },
  ];

  function spawnXmasBurst(el, forcedIdx = -1, silent = false) {
    const layer = document.getElementById("xmasBurstLayer");
    if (!layer || !el) return;
    const r = el.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height / 2;
    let idx = forcedIdx >= 0 ? (forcedIdx % BURST_THEMES.length) : Math.floor(Math.random() * BURST_THEMES.length);
    if (forcedIdx < 0 && idx === lastBurstIdx) idx = (idx + 1) % BURST_THEMES.length;
    lastBurstIdx = idx;
    const theme = BURST_THEMES[idx];

    for (let i = 0; i < theme.count; i++) {
      const p = theme.pick(i);
      const node = document.createElement("span");
      node.className = "xb-piece";
      node.style.width = `${p.s}px`;
      node.style.height = `${p.s}px`;
      node.style.left = `${ox - p.s / 2}px`;
      node.style.top = `${oy - p.s / 2}px`;
      node.innerHTML = p.html;
      layer.appendChild(node);

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.15;
      const dist = 54 + Math.random() * theme.spread;
      const dx = Math.cos(angle) * dist;
      const peakY = Math.sin(angle) * (theme.up * (0.65 + Math.random() * 0.55));
      const dropY = peakY + 62 + Math.random() * 58;
      const rot0 = (Math.random() - 0.5) * 50;
      const rot1 = rot0 + (Math.random() - 0.5) * 360;
      const dur = theme.dur + Math.random() * 320;

      node.animate([
        { transform: `translate(0px, 0px) rotate(${rot0}deg) scale(0.35)`, opacity: 1 },
        { transform: `translate(${(dx * 0.65).toFixed(1)}px, ${peakY.toFixed(1)}px) rotate(${((rot0 + rot1) * 0.5).toFixed(0)}deg) scale(1.12)`, opacity: 1, offset: 0.42 },
        { transform: `translate(${dx.toFixed(1)}px, ${dropY.toFixed(1)}px) rotate(${rot1.toFixed(0)}deg) scale(0.75)`, opacity: 0 },
      ], { duration: dur, easing: "cubic-bezier(0.18, 0.72, 0.34, 1)", fill: "forwards" })
        .onfinish = () => node.remove();
    }
    el.classList.remove("pop-bounce");
    void el.offsetWidth;
    el.classList.add("pop-bounce");
    if (!silent) playChime();
  }

  // ====== Handmade Cut-Paper Fireworks Burst on Opening the Front Cover (0 -> 1)! ======
  const fwTimers = [];
  function paperRosetteSvg(fill, inner) {
    let pts = "";
    const n = 12;
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 === 0 ? 28 : 17;
      const a = (i * Math.PI) / n;
      pts += `${(32 + Math.cos(a) * r).toFixed(1)},${(32 + Math.sin(a) * r).toFixed(1)} `;
    }
    return `<svg viewBox="0 0 64 64" fill="none"><polygon points="${pts.trim()}" fill="${fill}" stroke="#fbf4e4" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="32" r="10" fill="${inner}" stroke="#fbf4e4" stroke-width="1.6"/></svg>`;
  }
  function paperPetalSvg(fill, dart = false) {
    return dart
      ? `<svg viewBox="0 0 28 12" fill="none"><path d="M2 6 L12 1.5 L26 6 L12 10.5 Z" fill="${fill}" stroke="#fbf4e4" stroke-width="1.1" stroke-linejoin="round"/></svg>`
      : `<svg viewBox="0 0 26 14" fill="none"><path d="M2 7 Q9 1 20 3 Q25 7 20 11 Q9 13 2 7 Z" fill="${fill}" stroke="#fbf4e4" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
  }
  function paperDiamondSvg(fill) {
    return `<svg viewBox="0 0 14 14" fill="none"><polygon points="7,1 13,7 7,13 1,7" fill="${fill}" stroke="#453f39" stroke-width="0.8"/></svg>`;
  }
  function fireOnePaperBloom(layer, ox, oy, cfg) {
    // 1. Expanding matte origami sunburst medallion core
    const core = document.createElement("span");
    core.className = "xb-piece fw-rosette";
    const cs = cfg.coreSize || 64;
    core.style.width = `${cs}px`;
    core.style.height = `${cs}px`;
    core.style.left = `${ox - cs / 2}px`;
    core.style.top = `${oy - cs / 2}px`;
    core.innerHTML = paperRosetteSvg(cfg.colors[0], cfg.colors[1]);
    layer.appendChild(core);
    core.animate([
      { transform: "scale(0.12) rotate(-24deg)", opacity: 0 },
      { transform: "scale(1.06) rotate(10deg)", opacity: 0.96, offset: 0.24 },
      { transform: "scale(1.38) rotate(22deg)", opacity: 0 },
    ], { duration: 920, easing: "cubic-bezier(0.18, 0.72, 0.3, 1)", fill: "forwards" })
      .onfinish = () => core.remove();

    // 2. Radial cut-paper petals (outer + inner rings!)
    for (let i = 0; i < cfg.count; i++) {
      const a = (i / cfg.count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const isInner = i % 2 === 1;
      const rad = cfg.radius * (isInner ? 0.62 : 1.0) * (0.88 + Math.random() * 0.22);
      const col = cfg.colors[i % cfg.colors.length];
      const pw = isInner ? 20 : 26;
      const ph = isInner ? 11 : 13;
      const el = document.createElement("span");
      el.className = "xb-piece fw-petal";
      el.style.width = `${pw}px`;
      el.style.height = `${ph}px`;
      el.style.left = `${ox - pw / 2}px`;
      el.style.top = `${oy - ph / 2}px`;
      el.innerHTML = paperPetalSvg(col, cfg.dart);
      layer.appendChild(el);

      const deg = (a * 180) / Math.PI;
      const dx1 = Math.cos(a) * rad;
      const dy1 = Math.sin(a) * rad;
      const driftX = dx1 + Math.cos(a) * 14 + (Math.random() - 0.5) * 24;
      const dropY = dy1 + 78 + Math.random() * 54;
      const flutter = deg + (Math.random() - 0.5) * 95;
      const dur = 1280 + Math.random() * 440;

      el.animate([
        { transform: `translate(0px, 0px) rotate(${deg}deg) scale(0.2)`, opacity: 0 },
        { transform: `translate(${(dx1 * 0.85).toFixed(1)}px, ${(dy1 * 0.85).toFixed(1)}px) rotate(${deg}deg) scale(1.08)`, opacity: 1, offset: 0.28 },
        { transform: `translate(${dx1.toFixed(1)}px, ${(dy1 + 14).toFixed(1)}px) rotate(${(deg + 10).toFixed(0)}deg) scale(0.98)`, opacity: 0.96, offset: 0.52 },
        { transform: `translate(${driftX.toFixed(1)}px, ${dropY.toFixed(1)}px) rotate(${flutter.toFixed(0)}deg) scale(0.76)`, opacity: 0 },
      ], { duration: dur, easing: "cubic-bezier(0.16, 0.72, 0.34, 1)", fill: "forwards" })
        .onfinish = () => el.remove();
    }

    // 3. Fluttering cut-paper ribbon streamers & gold-foil diamond flecks
    for (let j = 0; j < cfg.ribbons; j++) {
      const a = Math.random() * Math.PI * 2;
      const d = cfg.radius * (0.45 + Math.random() * 0.75);
      const isRib = j % 2 === 0;
      const col = cfg.colors[(j + 1) % cfg.colors.length];
      const sz = isRib ? 24 : 11;
      const el = document.createElement("span");
      el.className = "xb-piece fw-petal";
      el.style.width = `${sz}px`;
      el.style.height = `${isRib ? 12 : 11}px`;
      el.style.left = `${ox - sz / 2}px`;
      el.style.top = `${oy - 6}px`;
      el.innerHTML = isRib ? BURST_SHAPES.ribbon(col) : paperDiamondSvg(col);
      layer.appendChild(el);

      const dx = Math.cos(a) * d;
      const dy = Math.sin(a) * d;
      const r0 = Math.random() * 180;
      const r1 = r0 + (Math.random() > 0.5 ? 260 : -260);
      el.animate([
        { transform: `translate(0px, 0px) rotate(${r0}deg) scale(0.3)`, opacity: 0 },
        { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${((r0 + r1) * 0.45).toFixed(0)}deg) scale(1)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${(dx + (Math.random() - 0.5) * 44).toFixed(1)}px, ${(dy + 110 + Math.random() * 68).toFixed(1)}px) rotate(${r1.toFixed(0)}deg) scale(0.75)`, opacity: 0 },
      ], { duration: 1580 + Math.random() * 520, easing: "cubic-bezier(0.2, 0.7, 0.34, 1)", fill: "forwards" })
        .onfinish = () => el.remove();
    }
  }
  function spawnPaperFireworks() {
    const layer = document.getElementById("xmasBurstLayer");
    const asm = document.getElementById("bookAssembly");
    if (!layer || !asm) return;
    while (fwTimers.length) clearTimeout(fwTimers.pop());
    const bursts = [
      { delay: 420, dx: -175, dy: 28,  count: 18, radius: 106, ribbons: 12, dart: false, coreSize: 56, colors: ["#c95345", "#f5cf5e", "#fbf3e2", "#df8a78"], sfx: "sparkle" },
      { delay: 690, dx: 185,  dy: 14,  count: 18, radius: 102, ribbons: 12, dart: true,  coreSize: 54, colors: ["#4e7d5f", "#fbf3e2", "#ecc456", "#8ab0c2"], sfx: "bell" },
      { delay: 960, dx: 8,    dy: -34, count: 24, radius: 132, ribbons: 16, dart: false, coreSize: 70, colors: ["#f0c444", "#fff4b8", "#c85244", "#4f7d5f", "#fbf3e2"], sfx: "magic" },
    ];
    bursts.forEach((b) => {
      fwTimers.push(setTimeout(() => {
        const lr = asm.getBoundingClientRect();
        const bx = lr.left + lr.width * 0.5 + b.dx;
        const by = Math.max(82, lr.top + 38 + b.dy);
        playSfx(b.sfx, b.sfx === "magic" ? 0.2 : 0.16);
        fireOnePaperBloom(layer, bx, by, b);
      }, b.delay));
    });
  }
  window.__hkFireworks = spawnPaperFireworks;

  function triggerPaperFlex(leafIdx) {
    const leaf = document.querySelector(`#leavesHost .leaf[data-idx="${leafIdx}"]`);
    if (!leaf) return;
    leaf.classList.remove("paper-flex-anim");
    void leaf.offsetWidth;
    leaf.classList.add("paper-flex-anim");
  }

  function savePicked() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...pickedIds])); } catch {}
    syncHearts();
    window.GameMap3D?.sync();
  }

  function togglePick(id, anchorEl) {
    if (pickedIds.has(id)) {
      pickedIds.delete(id);
    } else {
      pickedIds.add(id);
      if (anchorEl) spawnXmasBurst(anchorEl);
    }
    savePicked();
  }

  function syncHearts() {
    document.querySelectorAll("[data-pick-id]").forEach((b) => {
      b.classList.toggle("picked", pickedIds.has(b.dataset.pickId));
    });
  }

  function initDeskSnow() {
    const host = document.getElementById("deskSnow");
    if (!host) return;
    const count = IS_MOBILE_LITE ? 10 : 18;
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "desk-flake";
      s.textContent = i % 2 === 0 ? "•" : "·";
      s.style.left = `${(i * (100 / count) + 3) % 100}vw`;
      s.style.fontSize = `${(IS_MOBILE_LITE ? 12 : 14) + (i % 4) * 4}px`;
      s.style.animationDuration = `${12 + (i % 5) * 2.6}s`;
      s.style.animationDelay = `${-i * 1.2}s`;
      host.appendChild(s);
    }
  }

  function buildFace(spec, side) {
    const face = document.createElement("div");
    face.className = `face face-${side}`;

    if (spec.type === "cover") {
      face.classList.add("cover-front");
      face.innerHTML = `
        <div class="cover-sheen" aria-hidden="true"></div>
        <div class="cover-frame cover-minimal">
          <div class="cover-cameo">
            <img src="./assets/covers/cameo_tree_plate.png?v=${IMG_VER}" alt="圣诞树" />
          </div>
          <div class="cover-title-block">
            <div class="foil-wrap foil-title-wrap">
              <img class="foil-img foil-title" src="./assets/covers/foil_title_front.png?v=${IMG_VER}" alt="香港圣诞" />
              <span class="foil-glint" style="-webkit-mask-image:url('./assets/covers/foil_title_front.png?v=${IMG_VER}');mask-image:url('./assets/covers/foil_title_front.png?v=${IMG_VER}');" aria-hidden="true"></span>
            </div>
            <img class="foil-img foil-rule-img" src="./assets/covers/foil_rule_front.png?v=${IMG_VER}" alt="" aria-hidden="true" />
            <div class="foil-wrap foil-date-wrap">
              <img class="foil-img foil-date-img" src="./assets/covers/foil_date_front.png?v=${IMG_VER}" alt="2026 · 12 · 26" />
              <span class="foil-glint" style="-webkit-mask-image:url('./assets/covers/foil_date_front.png?v=${IMG_VER}');mask-image:url('./assets/covers/foil_date_front.png?v=${IMG_VER}');" aria-hidden="true"></span>
            </div>
          </div>
        </div>`;
      return face;
    }

    if (spec.type === "backCover") {
      face.classList.add("cover-back");
      face.innerHTML = `
        <div class="cover-sheen" aria-hidden="true"></div>
        <div class="cover-frame cover-minimal">
          <div class="foil-wrap back-colophon-wrap">
            <img class="foil-img back-colophon-img" src="./assets/covers/back_colophon_emblem.png?v=${IMG_VER}" alt="星徽" />
            <span class="foil-glint" style="-webkit-mask-image:url('./assets/covers/back_colophon_emblem.png?v=${IMG_VER}');mask-image:url('./assets/covers/back_colophon_emblem.png?v=${IMG_VER}');" aria-hidden="true"></span>
          </div>
          <div class="cover-title-block">
            <div class="foil-wrap foil-title-sm-wrap">
              <img class="foil-img foil-title foil-title-sm" src="./assets/covers/foil_title_back.png?v=${IMG_VER}" alt="香港见" />
              <span class="foil-glint" style="-webkit-mask-image:url('./assets/covers/foil_title_back.png?v=${IMG_VER}');mask-image:url('./assets/covers/foil_title_back.png?v=${IMG_VER}');" aria-hidden="true"></span>
            </div>
            <img class="foil-img foil-rule-img" src="./assets/covers/foil_rule_back.png?v=${IMG_VER}" alt="" aria-hidden="true" />
            <img class="foil-img foil-date-img foil-date-sm" src="./assets/covers/foil_date_back.png?v=${IMG_VER}" alt="12 · 26" />
          </div>
        </div>`;
      return face;
    }

    const border = `<div class="inner-border"></div>`;

    if (spec.type === "panoBase") {
      face.innerHTML = border;
      return face;
    }

    if (spec.type === "timeline") {
      face.classList.add("kraft-grid");
      face.innerHTML = `${border}
        <div class="story-head"><h2>这一天</h2></div>
        <div class="journey-wrap">
          <svg class="journey-path" viewBox="0 0 360 360" fill="none" aria-hidden="true">
            <path d="M84 36 C168 50, 224 68, 206 112 C188 154, 84 146, 108 196 C132 246, 224 228, 206 276 C190 318, 126 308, 120 338" stroke="#6d5640" stroke-width="2.4" stroke-dasharray="6 7" stroke-linecap="round" opacity="0.58"/>
            <circle cx="84" cy="36" r="5" fill="#b44b3e" stroke="#453f39" stroke-width="1.5"/>
            <circle cx="206" cy="112" r="5" fill="#52785f" stroke="#453f39" stroke-width="1.5"/>
            <circle cx="108" cy="196" r="6" fill="#d59f41" stroke="#453f39" stroke-width="1.6"/>
            <circle cx="206" cy="276" r="5" fill="#56768f" stroke="#453f39" stroke-width="1.5"/>
            <circle cx="120" cy="338" r="5.5" fill="#b44b3e" stroke="#453f39" stroke-width="1.5"/>
          </svg>
          <div class="j-note" style="--jx:4%;--jy:2%;--jr:-0.9deg;">
            <span class="j-time red">10:40</span><span class="j-txt">罗湖出发 · 东铁直达</span>
          </div>
          <div class="j-note" style="--jx:15%;--jy:22%;--jr:0.8deg;">
            <span class="j-time pine">12:30</span><span class="j-txt">铜锣湾 · 5人汇合吃逛</span>
          </div>
          <div class="j-note pop-tab anchor-stand" style="--jx:6%;--jy:42%;--jr:-0.7deg;">
            <span class="j-time gold">18:00</span><span class="j-txt">旺角自助餐 · 固定</span>
          </div>
          <div class="j-note" style="--jx:17%;--jy:63%;--jr:0.95deg;">
            <span class="j-time slate">20:15</span><span class="j-txt">维港夜灯 · 随意逛</span>
          </div>
          <div class="j-note pop-tab warn-stand" style="--jx:8%;--jy:82%;--jr:-0.8deg;">
            <span class="j-time red">23:30</span><span class="j-txt">回罗湖口岸 · 24:00 闭</span>
          </div>
        </div>`;
      return face;
    }

    if (spec.type === "lookup") {
      face.innerHTML = `${border}
        <div class="story-head"><h2>寻宝目录</h2></div>
        <div class="lookup-section">
          <div class="lookup-label">${IC.pin}<span>去哪儿</span></div>
          <div class="wax-row">
            <button class="wax-pill area" data-jump="2" type="button">铜锣湾</button>
            <button class="wax-pill area" data-jump="3" type="button">湾仔金钟</button>
            <button class="wax-pill area" data-jump="4" type="button">中环</button>
            <button class="wax-pill area" data-jump="7" type="button">旺角</button>
            <button class="wax-pill area" data-jump="8" type="button">尖沙咀</button>
            <button class="wax-pill area" data-jump="10" type="button">西九</button>
          </div>
        </div>
        <div class="lookup-section">
          <div class="lookup-label">${IC.star}<span>想干嘛</span></div>
          <div class="wax-row">
            <button class="wax-pill mood" data-mood="night" type="button">${IC.moon}<span>夜灯</span></button>
            <button class="wax-pill mood" data-mood="indoor" type="button">${IC.home}<span>室内</span></button>
            <button class="wax-pill mood" data-mood="sweet" type="button">${IC.cake}<span>甜口</span></button>
            <button class="wax-pill mood" data-mood="savory" type="button">${IC.bowl}<span>咸口</span></button>
            <button class="wax-pill mood" data-mood="nospicy" type="button">${IC.leaf}<span>不辣</span></button>
            <button class="wax-pill mood" data-mood="market" type="button">${IC.tent}<span>市集</span></button>
            <button class="wax-pill mood" data-query="避坑 末班" type="button">${IC.alert}<span>避坑</span></button>
          </div>
        </div>
        <div class="library-card">
          <div class="lib-line">
            ${IC.quill}
            <input id="libInput" type="text" placeholder="写个词：蛋挞 / 芝麻糊 / 22:25" autocomplete="off" />
            <button id="libBtn" type="button">找</button>
          </div>
        </div>`;
      face.querySelectorAll("[data-jump]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); goSpread(Number(b.dataset.jump)); }));
      face.querySelectorAll("[data-mood]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); openMoodLookup(b.dataset.mood, b.innerText.trim()); }));
      face.querySelectorAll("[data-query]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); openKeywordLookup(b.dataset.query, "避坑 / 末班"); }));
      const inp = face.querySelector("#libInput");
      const btn = face.querySelector("#libBtn");
      ["click", "pointerdown", "mousedown"].forEach((ev) => inp.addEventListener(ev, (e) => e.stopPropagation()));
      btn.addEventListener("click", (e) => { e.stopPropagation(); openKeywordLookup(inp.value, inp.value.trim()); });
      inp.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") openKeywordLookup(inp.value, inp.value.trim()); });
      return face;
    }

    if (spec.type === "westkGuide") {
      face.classList.add("kraft-grid");
      face.innerHTML = `${border}
        <div class="story-head"><h2>西九去不去？</h2><span class="hand-sub">海风 · 日落 · 怎么挑更顺路</span></div>
        <div class="scrap-stack spaced">
          <div class="scrap-note cream tape-sage" style="--rot:-0.6deg;--ml:2px;">
            <span class="sn-ico">${IC.moon}</span>
            <div class="sn-body">
              <div class="sn-name">日落前半小时最出片</div>
              <div class="sn-sub">海滨大草坪 + 金色圣诞树，配维港夕阳很电影感</div>
            </div>
          </div>
          <div class="scrap-note butter tape-gold" style="--rot:0.6deg;--ml:6px;">
            <span class="sn-ico">${IC.clock}</span>
            <div class="sn-body">
              <div class="sn-name">想少走点路</div>
              <div class="sn-sub">从九龙站还要走 12 分钟，优先中环与铜锣湾更省脚力</div>
            </div>
          </div>
          <div class="scrap-note mint tape-rose" style="--rot:-0.5deg;--ml:2px;">
            <span class="sn-ico">${IC.home}</span>
            <div class="sn-body">
              <div class="sn-name">怕冷想在室内逛</div>
              <div class="sn-sub">太古广场、ifc、MOKO、朗豪坊都暖暖的</div>
            </div>
          </div>
          <div class="scrap-note cream tape-sage" style="--rot:0.5deg;--ml:5px;">
            <span class="sn-ico">${IC.pin}</span>
            <div class="sn-body">
              <div class="sn-name">晚间收尾最顺路</div>
              <div class="sn-sub">尖东海滨看完灯海，直接从尖东站进闸回罗湖</div>
            </div>
          </div>
        </div>`;
      return face;
    }

    if (spec.type === "extraFood") {
      face.classList.add("kraft-grid");
      face.innerHTML = `${border}
        <div class="story-head food"><h2>顺路小吃</h2><span class="hand-sub">吃撑前顺脚带一份</span></div>
        <div class="scrap-stack">
          <div class="scrap-note cream tape-sage" style="--rot:-1.8deg;--ml:2px;">
            <span class="sn-ico">${IC.skewer}</span>
            <div class="sn-body">
              <div class="sn-name">旺角 · 肥姐小食店</div>
              <div class="sn-sub">登打士街 55 号 · 米其林推荐冷卤串</div>
            </div>
          </div>
          <div class="scrap-note butter tape-rose" style="--rot:1.5deg;--ml:12px;">
            <span class="sn-ico">${IC.noodle}</span>
            <div class="sn-body">
              <div class="sn-name">铜锣湾 · 荣记粉面</div>
              <div class="sn-sub">糖街 27A · 老字号车仔面</div>
            </div>
          </div>
          <div class="scrap-note mint tape-gold" style="--rot:-1deg;--ml:4px;">
            <span class="sn-ico">${IC.bowl}</span>
            <div class="sn-body">
              <div class="sn-name">铜锣湾 · 永年士多</div>
              <div class="sn-sub">谢斐道 482 号 · 清汤不辣备选</div>
            </div>
          </div>
          <div class="sheet-doodle"><img src="./assets/sticker_train_eastrail.png" alt="列车" loading="lazy" decoding="async" /></div>
        </div>`;
      return face;
    }

    if (spec.type === "routeA") {
      face.innerHTML = `${border}
        <div class="story-head"><h2>方案 A · 省腿</h2></div>
        <div class="route-sheet">
          <div class="r-row"><b>12:30</b><span>铜锣湾吃逛</span></div>
          <div class="r-row"><b>15:00</b><span>利东街 / 太古</span></div>
          <div class="r-row"><b>18:00</b><span>旺角自助餐</span></div>
          <div class="r-row"><b>20:15</b><span>尖沙咀连拍</span></div>
          <div class="r-row"><b>22:25</b><span>尖东返罗湖</span></div>
          <div class="sheet-doodle"><img src="./assets/sticker_train_island.png" alt="港岛线" loading="lazy" decoding="async" /></div>
        </div>`;
      return face;
    }

    if (spec.type === "routeB") {
      face.innerHTML = `${border}
        <div class="story-head"><h2>方案 B · 双核</h2></div>
        <div class="route-sheet">
          <div class="r-row alt"><b>12:30</b><span>铜锣湾吃逛</span></div>
          <div class="r-row alt"><b>18:00</b><span>旺角自助餐</span></div>
          <div class="r-row alt"><b>20:00</b><span>中环光影市集</span></div>
          <div class="r-row alt"><b>21:00</b><span>天星小轮</span></div>
          <div class="r-row alt"><b>22:25</b><span>尖东返罗湖</span></div>
          <div class="sheet-doodle"><img src="./assets/sticker_train_eastrail.png" alt="东铁线" loading="lazy" decoding="async" /></div>
        </div>`;
      return face;
    }

    if (spec.type === "tips") {
      face.classList.add("kraft-grid");
      face.innerHTML = `${border}
        <div class="story-head"><h2>出发锦囊</h2><span class="hand-sub">12.26 当天实用小提醒</span></div>
        <div class="scrap-stack">
          <div class="scrap-note warn-paper pop-tab tape-red" style="--rot:-1.6deg;--ml:4px;">
            <span class="sn-ico">${IC.clock}</span>
            <div class="sn-body">
              <div class="sn-name">22:25 尖东进闸</div>
              <div class="sn-sub">罗湖 24:00 闭关 · 留够返程余量</div>
            </div>
            <span class="stamp-closed">最晚</span>
          </div>
          <div class="scrap-note cream tape-sage" style="--rot:1.3deg;--ml:10px;">
            <span class="sn-ico">${IC.home}</span>
            <div class="sn-body">
              <div class="sn-name">海风偏凉 · 带防风外套</div>
              <div class="sn-sub">尖东 / 西九海边晚上吹风挺冷的</div>
            </div>
          </div>
          <div class="scrap-note butter tape-gold" style="--rot:-1.1deg;--ml:2px;">
            <span class="sn-ico">${IC.star}</span>
            <div class="sn-body">
              <div class="sn-name">带好充电宝</div>
              <div class="sn-sub">从早拍到晚圣诞树，电量满格才安心</div>
            </div>
          </div>
          <div class="scrap-note mint tape-rose" style="--rot:1.1deg;--ml:8px;">
            <span class="sn-ico">${IC.camera}</span>
            <div class="sn-body">
              <div class="sn-name">帮忙拍照免费</div>
              <div class="sn-sub">删照片50（bushi</div>
            </div>
          </div>
          <div class="sheet-doodle"><img src="./assets/sticker_tree.png" style="height:60px;" alt="圣诞树" loading="lazy" decoding="async" /></div>
        </div>`;
      return face;
    }

    if (spec.type === "backNote") {
      face.classList.add("kraft-grid");
      face.innerHTML = `${border}
        <div class="story-head food"><h2>圣诞快乐</h2><span class="hand-sub">12 · 26 香港见</span></div>
        <div class="closing-card">
          <img src="./assets/sticker_tree.png" alt="圣诞树" loading="lazy" decoding="async" />
          <div class="closing-note">
            一路吃逛开心，多拍点好看的灯海和圣诞树照片。<br/>点书页上的小爱心，还会有不同的圣诞彩带特效哦。
          </div>
          <div class="closing-stamp">12 · 26 · MERRY XMAS</div>
        </div>`;
      return face;
    }

    return face;
  }

  function renderStageItem(a) {
    const style = `--lx:${a.lx};--by:${a.by};--w:${a.w};--z:${a.z}px;--rx:${a.rx || "-14deg"};--rot:${a.rot || "0deg"};--delay:${a.delay || "0.06s"};${a.ar ? `--ar:${a.ar};` : ""}${a.pos ? `--pos:${a.pos};` : ""}${a.sy ? `--sy:${a.sy};` : ""}`;
    const title = itemById[a.itemId]?.title || "";
    const extra = a.extraCls ? ` ${a.extraCls}` : "";
    if (a.kind === "cut") {
      const snowOv = a.domeSnow ? `<canvas class="dome-snow-canvas" data-origami="dome_snow" width="320" height="220"></canvas>` : "";
      return `<div class="stage-item kind-cut${extra}" data-item="${a.itemId}" style="${style}"><img data-src="${imgUrl(a.src)}" alt="${title}" decoding="async" />${snowOv}</div>`;
    }
    if (a.kind === "origami") {
      return `<div class="stage-item kind-origami${extra}" data-item="${a.itemId}" style="${style}"><canvas data-origami="${a.origami}" width="${a.cw || 220}" height="${a.ch || 280}"></canvas></div>`;
    }
    if (a.kind === "deer") {
      return `<div class="stage-item kind-deer${extra}" data-item="${a.itemId}" style="${style}">${DEER_SVG}</div>`;
    }
    const tapeCls = a.tape ? `tape-${a.tape}` : "";
    return `
      <div class="stage-item kind-${a.kind} ${tapeCls}${extra}" data-item="${a.itemId}" style="${style}">
        <div class="frame-box"><div class="frame-img"><img data-src="${imgUrl(a.src)}" alt="${title}" decoding="async" /></div></div>
      </div>`;
  }

  function buildPanoScenes() {
    const theater = document.getElementById("panoTheater");
    theater.innerHTML = "";
    Object.entries(PANO_SCENES).forEach(([sp, cfg]) => {
      const scene = document.createElement("div");
      scene.className = "pano-scene";
      scene.dataset.spread = sp;

      if (cfg.fullGameMap) {
        scene.innerHTML = `<div class="gm-host" id="gameMapHost"></div>`;
        theater.appendChild(scene);
        return;
      }
      const itemsHtml = (cfg.items || []).map(renderStageItem).join("");
      const propsHtml = (cfg.props || []).map((p) => `
        <div class="stage-prop" style="--lx:${p.lx};--by:${p.by};--w:${p.w};--z:${p.z}px;--rx:${p.rx || "0deg"};">${p.svg}</div>
      `).join("");
      const notesHtml = (cfg.notes || []).map((n) => `
        <div class="whisper-note ${n.cls || ""}" style="--nx:${n.x};--ny:${n.y};--nrot:${n.rot || "0deg"};">${n.text}</div>
      `).join("");

      const trainHtml = cfg.train
        ? `<div class="fx-train-wrap" style="--tl:${cfg.train.tl};--tr:${cfg.train.tr};--tb:${cfg.train.tb};--td:${cfg.train.td};">${PROP_TRAIN}</div>`
        : "";

      const labelsHtml = (cfg.labels || []).map((lb) => {
        const picked = pickedIds.has(lb.id);
        return `
          <div class="p-tag" data-item="${lb.id}" style="--tx:${lb.lx || "50%"};">
            <span class="p-tag-name">${lb.text}</span>
            <button class="ink-heart-btn ${picked ? "picked" : ""}" data-pick-id="${lb.id}" type="button" aria-label="收藏">${IC.heart}</button>
          </div>`;
      }).join("");

      const dio = window.OrigamiDiorama;
      const dCfg = dio?.SCENE_DECOR?.[sp] || null;
      const layersHtml = (dCfg?.layers || []).map((ly) => {
        const st = [
          ly.top !== undefined ? `top:${ly.top}` : "",
          ly.bottom !== undefined ? `bottom:${ly.bottom}` : "",
          ly.left !== undefined ? `left:${ly.left}` : "",
          ly.right !== undefined ? `right:${ly.right}` : "",
          ly.width ? `width:${ly.width}` : "",
          ly.height ? `height:${ly.height}` : "",
          `--z:${ly.z ?? 11}px`,
        ].filter(Boolean).join(";");
        return `<div class="stage-layer ${ly.kind === "ground" ? "is-ground-layer" : ""} ${ly.blend === "glow" ? "is-lamp-glow" : ""}" style="${st}" aria-hidden="true">${ly.svg}</div>`;
      }).join("");
      const wingsHtml = (dCfg?.wings || []).map((w) => `
        <div class="stage-wing" style="--lx:${w.lx};--by:${w.bottom};--w:${w.w};" aria-hidden="true">${w.svg}</div>
      `).join("");
      const decorHtml = (dCfg?.decor || []).map((dc, di) => {
        const isHang = Boolean(dc.top);
        const posStyle = isHang
          ? `--lx:${dc.lx};--top:${dc.top};--w:${dc.w};--z:${dc.z}px;--ddelay:${(0.2 + di * 0.045).toFixed(2)}s;`
          : `--lx:${dc.lx};--by:${dc.by};--w:${dc.w};--z:${dc.z}px;--ddelay:${(0.2 + di * 0.045).toFixed(2)}s;`;
        return `<button class="stage-decor ${isHang ? "is-hang" : "is-ground"} anim-${dc.anim || "none"}" type="button" aria-label="${dc.tip || "互动装饰"}" title="${dc.tip || ""}" data-sfx="${dc.sfx || "bell"}" data-fx="${dc.fx || "gold"}" ${dc.toggleGlow ? 'data-glow="1"' : ""} style="${posStyle};border:none;background:transparent;padding:0;"><span class="stage-decor-inner" style="animation-delay:${(-di * 0.85).toFixed(2)}s;">${dc.svg}</span></button>`;
      }).join("");

      scene.innerHTML = `
        <div class="stage-bg ${cfg.leftOnlyStage ? "left-only" : ""}"><img data-src="${cfg.stage}" alt="" decoding="async" /><div class="stage-patina" aria-hidden="true"></div></div>
        ${layersHtml}
        ${wingsHtml}
        <div class="stage-fx ${cfg.leftOnlyStage ? "left-only" : ""}">${buildFx(cfg.fx)}</div>
        <div class="pano-stamp ${cfg.stampFood ? "food" : ""}">
          ${cfg.stampFood ? IC.flagRed : IC.pin}
          <span>${cfg.stamp}</span>
          <i class="sd sd-spark" aria-hidden="true">${IC.spark}</i>
          <i class="sd sd-star" aria-hidden="true">${IC.miniStarGold}</i>
        </div>
        ${itemsHtml}
        ${propsHtml}
        ${decorHtml}
        ${notesHtml}
        ${trainHtml}
        <div class="pano-labels ${cfg.rightTextOnly ? "left-only" : ""}">${labelsHtml}</div>
      `;

      const FX_THEME = { confetti: 0, snow: 1, stars: 1, gold: 1, holly: 2, hearts: 3 };
      scene.querySelectorAll(".stage-decor").forEach((orn) => {
        orn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (orn.dataset.glow) orn.classList.toggle("is-lit");
          orn.classList.remove("orn-ping");
          void orn.offsetWidth;
          orn.classList.add("orn-ping");
          playSfx(orn.dataset.sfx || "bell", 0.34);
          spawnXmasBurst(orn, FX_THEME[orn.dataset.fx] ?? 1, true);
        });
      });

      scene.querySelectorAll(".stage-item").forEach((el) => {
        el.addEventListener("click", (e) => {
          if (performance.now() < suppressClickUntil) { e.stopPropagation(); return; }
          e.stopPropagation();
          const it = itemById[el.dataset.item];
          if (it) openPostcard(it);
        });
      });
      scene.querySelectorAll(".p-tag").forEach((el) => {
        el.addEventListener("click", (e) => {
          if (performance.now() < suppressClickUntil) { e.stopPropagation(); return; }
          if (e.target.closest("[data-pick-id]")) return;
          e.stopPropagation();
          const it = itemById[el.dataset.item];
          if (it) openPostcard(it);
        });
      });
      scene.querySelectorAll("[data-pick-id]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          togglePick(btn.dataset.pickId, btn);
        });
      });
      theater.appendChild(scene);
    });
  }

  function renderBookWishMini() {
    const el = document.getElementById("bookWishMini");
    if (!el) return;
    const list = MENU_ITEMS.filter((m) => pickedIds.has(m.id));
    if (!list.length) {
      el.innerHTML = `<div style="text-align:center;color:#9b8672;padding:30px 10px;font-size:15px;">点爱心即可收藏</div>`;
      return;
    }
    el.innerHTML = list.slice(0, 6).map((it) => `
      <div class="t-item">
        ${THUMB_MAP[it.id] ? `<img src="${THUMB_MAP[it.id]}" alt="${it.title}" />` : ""}
        <div><strong>${it.title}</strong><small>${it.area}</small></div>
      </div>`).join("");
  }

  function buildBook() {
    const host = document.getElementById("leavesHost");
    host.innerHTML = "";
    LEAF_SPECS.forEach((spec, idx) => {
      const leaf = document.createElement("div");
      leaf.className = "leaf";
      leaf.dataset.idx = idx;
      leaf.style.setProperty("--z", TOTAL_LEAVES - idx);
      leaf.style.setProperty("--z-flip", idx + 1);
      const frontFace = buildFace(spec.front, "front");
      const backFace = buildFace(spec.back, "back");
      // Print each spread's painted gouache artwork directly onto the turning paper leaf itself!
      // Open spread s uses left = leaf[s-1].back, right = leaf[s].front -> ZERO blank flash mid-flip!
      const rightScene = PANO_SCENES[idx];
      if (rightScene && rightScene.stage && !rightScene.rightTextOnly && spec.front.type === "panoBase") {
        frontFace.classList.add("printed-stage");
        frontFace.dataset.bg = rightScene.stage;
      }
      const leftScene = PANO_SCENES[idx + 1];
      if (leftScene && leftScene.stage && spec.back.type === "panoBase") {
        backFace.classList.add("printed-stage");
        backFace.dataset.bg = leftScene.stage;
      }
      leaf.appendChild(frontFace);
      leaf.appendChild(backFace);
      // Add true physical 3D 8px leather-wrapped hardcover board thickness edges to front & back cover slabs!
      if (idx === 0 || idx === TOTAL_LEAVES - 1) {
        const isFrontCover = idx === 0;
        leaf.classList.add(isFrontCover ? "cover-leaf-front" : "cover-leaf-back");
        ["be-right", "be-top", "be-bottom", "be-left"].forEach((ec) => {
          const edge = document.createElement("div");
          edge.className = `board-edge ${ec} ${isFrontCover ? "emerald" : "burgundy"}`;
          edge.setAttribute("aria-hidden", "true");
          leaf.appendChild(edge);
        });
      }
      leaf.addEventListener("click", (e) => {
        if (IS_MOBILE_LITE) return;
        if (performance.now() < suppressClickUntil) return;
        if (e.target.closest("button, input, label, a, .library-card, .wax-row, .stage-item, .p-tag")) return;
        if (leaf.classList.contains("flipped")) { if (currentSpread === idx + 1) goSpread(idx); }
        else { if (currentSpread === idx) goSpread(idx + 1); }
      });
      host.appendChild(leaf);
    });

    buildPanoScenes();

    document.getElementById("indexTabs").innerHTML = "";
    const tabs = document.getElementById("indexTabs");
    INDEX_TABS.forEach((tb) => {
      const b = document.createElement("button");
      b.className = `itab ${tb.cls}`;
      b.type = "button";
      b.textContent = tb.label;
      b.dataset.spread = tb.spread;
      b.addEventListener("click", (e) => { e.stopPropagation(); goSpread(tb.spread); });
      tabs.appendChild(b);
    });
    const mobNav = document.getElementById("mobTopnav");
    if (mobNav) {
      mobNav.innerHTML = "";
      const dirBtn = document.createElement("button");
      dirBtn.className = "mob-tab is-dir";
      dirBtn.type = "button";
      dirBtn.textContent = "目录";
      dirBtn.dataset.spread = "1";
      dirBtn.addEventListener("click", (e) => { e.stopPropagation(); goSpread(1, "L"); });
      mobNav.appendChild(dirBtn);
      INDEX_TABS.forEach((tb) => {
        const b = document.createElement("button");
        b.className = "mob-tab";
        b.type = "button";
        b.textContent = tb.label;
        b.dataset.spread = String(tb.spread);
        b.addEventListener("click", (e) => { e.stopPropagation(); goSpread(tb.spread, "L"); });
        mobNav.appendChild(b);
      });
    }

    document.getElementById("btnSound").innerHTML = IC.sound;
    const bm = document.getElementById("btnMusic");
    if (bm) bm.innerHTML = IC.note;
    const br = document.getElementById("btnReplayIntro");
    if (br) br.innerHTML = IC.replay;
    window.__hkPickedIds = () => [...pickedIds];
    window.__hkTogglePick = (id) => togglePick(id);
    window.__hkItemById = (id) => itemById[id] || null;
    window.__hkGoSpread = (sp, side = "L") => goSpread(sp, side);
    window.__hkStepMobile = (d) => stepMobilePage(d);
    window.__hkGoToItem = (id) => {
      const sp = itemSpreadMap[id];
      if (typeof sp === "number") goSpread(sp);
    };
    window.__hkToast = (msg) => showToast(msg);
    updateBook(false);
    window.Origami3D?.init();
    window.GameMap3D?.init();
  }

  function autoTiltFor(sp) {
    if (sp === 16) return 21;     // Flat tabletop RPG board game so origami standees stand UP cleanly!
    if (sp === 0 || sp === TOTAL_LEAVES) return 22;
    if (sp === 1 || sp === 17) return 16;
    return 28;                    // Flat-on-desk dramatic 3D pop-up showcase angle!
  }

  function fitBookToViewport() {
    const bw = document.getElementById("bookWorld");
    if (!bw) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    if (IS_MOBILE_LITE) {
      const scale = Math.max(0.45, Math.min((vw - 24) / 440, (vh - 182) / 530, 1.0));
      bw.style.setProperty("--book-fit-scale", scale.toFixed(4));
      bw.style.setProperty("--book-fit-x", "0px");
      bw.style.setProperty("--mob-neg-mb", `${((scale - 1) * 530).toFixed(1)}px`);
      return;
    }
    if (vw >= 1020 && vh >= 660) {
      bw.style.setProperty("--book-fit-scale", "1");
      bw.style.setProperty("--book-fit-x", "0px");
      return;
    }
    const isFront = currentSpread === 0;
    const isBack = currentSpread === TOTAL_LEAVES;
    let scale, fitX;
    if (isFront) {
      scale = Math.min((vw - 32) / 548, (vh - 156) / 572, 0.94);
      fitX = -27 * scale;
    } else if (isBack) {
      scale = Math.min((vw - 36) / 486, (vh - 156) / 572, 0.94);
      fitX = 0;
    } else {
      scale = Math.min((vw - 24) / 976, (vh - 140) / 576, 0.96);
      fitX = -34 * scale;
    }
    bw.style.setProperty("--book-fit-scale", Math.max(0.28, scale).toFixed(4));
    bw.style.setProperty("--book-fit-x", `${fitX.toFixed(1)}px`);
  }

  function stepMobilePage(delta) {
    if (delta > 0) {
      if (currentSpread === 0) { mobileSide = "L"; goSpread(1, "L"); }
      else if (currentSpread >= TOTAL_LEAVES) return;
      else if (mobileSide === "L") { mobileSide = "R"; updateBook(true, false); }
      else { mobileSide = "L"; goSpread(currentSpread + 1, "L"); }
    } else if (delta < 0) {
      if (currentSpread <= 0) return;
      else if (currentSpread === TOTAL_LEAVES) { mobileSide = "R"; goSpread(TOTAL_LEAVES - 1, "R"); }
      else if (mobileSide === "R") { mobileSide = "L"; updateBook(true, false); }
      else if (currentSpread === 1) { mobileSide = "L"; goSpread(0, "L"); }
      else { mobileSide = "R"; goSpread(currentSpread - 1, "R"); }
    }
  }

  function hydrateNearbySpreads(center) {
    if (IS_MOBILE_LITE) {
      const lLeaf = center > 0 ? document.querySelector(`#leavesHost .leaf[data-idx="${center - 1}"]`) : null;
      const rLeaf = center < TOTAL_LEAVES ? document.querySelector(`#leavesHost .leaf[data-idx="${center}"]`) : null;
      [lLeaf, rLeaf].forEach((lf) => {
        if (!lf) return;
        lf.querySelectorAll("[data-bg]").forEach((el) => {
          if (!el.style.backgroundImage) el.style.backgroundImage = `url("${el.dataset.bg}")`;
        });
      });
      const sc = document.querySelector(`#panoTheater .pano-scene[data-spread="${center}"]`);
      if (sc) {
        sc.querySelectorAll("img[data-src]").forEach((img) => {
          if (!img.getAttribute("src")) img.src = img.dataset.src;
        });
      }
      return;
    }
    const lo = Math.max(0, center - 1);
    const hi = Math.min(TOTAL_LEAVES, center + 1);
    for (let idx = lo; idx <= hi; idx++) {
      const leaf = document.querySelector(`#leavesHost .leaf[data-idx="${idx}"]`);
      if (leaf) {
        leaf.querySelectorAll("[data-bg]").forEach((el) => {
          if (!el.style.backgroundImage) el.style.backgroundImage = `url("${el.dataset.bg}")`;
        });
      }
      const sc = document.querySelector(`#panoTheater .pano-scene[data-spread="${idx}"]`);
      if (sc) {
        sc.querySelectorAll("img[data-src]").forEach((img) => {
          if (!img.getAttribute("src")) img.src = img.dataset.src;
        });
      }
    }
  }

  function updateBook(snd = true, fromCover = false) {
    const asm = document.getElementById("bookAssembly");
    asm.classList.toggle("state-closed-front", currentSpread === 0);
    asm.classList.toggle("state-closed-back", currentSpread === TOTAL_LEAVES);
    fitBookToViewport();
    hydrateNearbySpreads(currentSpread);
    if (IS_MOBILE_LITE) {
      const tilt = document.getElementById("bookTilt");
      if (tilt) {
        tilt.style.setProperty("--tilt-x", `${autoTiltFor(currentSpread)}deg`);
        tilt.style.setProperty("--tilt-y", "0deg");
      }
    }

    if (IS_MOBILE_LITE) {
      // Strictly keep ONLY current spread leaves in DOM; evict all others for zero zoom-crash memory!
      const isClosed = currentSpread === 0 || currentSpread === TOTAL_LEAVES;
      document.querySelectorAll("#leavesHost .leaf").forEach((leaf) => {
        const idx = Number(leaf.dataset.idx);
        const fFront = leaf.querySelector(".face-front");
        const fBack = leaf.querySelector(".face-back");
        if (currentSpread === 0 && idx === 0) {
          leaf.style.display = "block"; leaf.style.left = "0px";
          fFront.style.display = "flex"; fFront.classList.add("is-open");
          fBack.style.display = "none"; fBack.classList.remove("is-open");
        } else if (currentSpread === TOTAL_LEAVES && idx === TOTAL_LEAVES - 1) {
          leaf.style.display = "block"; leaf.style.left = "0px";
          fBack.style.display = "flex"; fBack.classList.add("is-open");
          fFront.style.display = "none"; fFront.classList.remove("is-open");
        } else if (!isClosed && idx === currentSpread - 1) {
          leaf.style.display = "block"; leaf.style.left = "0px";
          fBack.style.display = "flex"; fBack.classList.add("is-open");
          fFront.style.display = "none"; fFront.classList.remove("is-open");
        } else if (!isClosed && idx === currentSpread) {
          leaf.style.display = "block"; leaf.style.left = "440px";
          fFront.style.display = "flex"; fFront.classList.add("is-open");
          fBack.style.display = "none"; fBack.classList.remove("is-open");
        } else {
          leaf.style.display = "none";
          fFront.classList.remove("is-open"); fBack.classList.remove("is-open");
          leaf.querySelectorAll("[data-bg]").forEach((el) => { if (el.style.backgroundImage) el.style.backgroundImage = ""; });
        }
      });
      document.querySelectorAll("#panoTheater .pano-scene").forEach((sc) => {
        const sp = Number(sc.dataset.spread);
        if (sp !== currentSpread) {
          sc.querySelectorAll("img[data-src]").forEach((img) => { if (img.getAttribute("src")) img.removeAttribute("src"); });
        }
      });
      asm.style.transform = (!isClosed && mobileSide === "R") ? "translateX(-440px)" : "translateX(0px)";
    } else {
      document.querySelectorAll("#leavesHost .leaf").forEach((leaf) => {
        const idx = Number(leaf.dataset.idx);
        const flipped = idx < currentSpread;
        leaf.classList.toggle("flipped", flipped);
        leaf.style.zIndex = flipped ? idx + 1 : TOTAL_LEAVES - idx;
        leaf.querySelector(".face-front").classList.toggle("is-open", !flipped && idx === currentSpread);
        leaf.querySelector(".face-back").classList.toggle("is-open", flipped && idx === currentSpread - 1);
      });
    }

    document.querySelectorAll("#panoTheater .pano-scene").forEach((sc) => {
      sc.classList.toggle("active", Number(sc.dataset.spread) === currentSpread);
    });
    if (currentSpread === 16) window.GameMap3D?.sync();
    // Tilt is smoothly interpolated by initParallax() rAF lerp (zero snap jumps!)

    const fEl = document.getElementById("deskFolio");
    if (IS_MOBILE_LITE) {
      fEl.textContent = currentSpread === 0 ? "封面" : currentSpread === TOTAL_LEAVES ? "封底" : `${(currentSpread - 1) * 2 + (mobileSide === "L" ? 1 : 2)} / ${(TOTAL_LEAVES - 1) * 2}`;
    } else {
      fEl.textContent = currentSpread === 0 ? "封面" : currentSpread === TOTAL_LEAVES ? "封底" : `${currentSpread} / ${TOTAL_LEAVES - 1}`;
    }
    document.getElementById("btnPrev").disabled = currentSpread === 0;
    document.getElementById("btnNext").disabled = currentSpread === TOTAL_LEAVES;

    let activeTab = 1;
    INDEX_TABS.forEach((t) => { if (currentSpread >= t.spread) activeTab = t.spread; });
    document.querySelectorAll("#indexTabs .itab").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.spread) === activeTab && currentSpread > 0 && currentSpread < TOTAL_LEAVES);
    });
    document.querySelectorAll("#mobTopnav .mob-tab").forEach((el) => {
      const sp = Number(el.dataset.spread);
      const isActive = (sp === 1 && currentSpread === 1) || (sp > 1 && sp === activeTab && currentSpread >= sp && currentSpread < TOTAL_LEAVES);
      el.classList.toggle("active", isActive);
    });
    if (snd) playFlipSound(currentSpread, document.getElementById("bookAssembly")?.classList.contains("rapid-flip"), fromCover);
  }

  let flipTimerA = null;
  let lastFlipAt = 0;
  function goSpread(n, side = "L") {
    const target = Math.max(0, Math.min(TOTAL_LEAVES, n));
    if (IS_MOBILE_LITE) {
      mobileSide = (target === 0 || target === TOTAL_LEAVES) ? "L" : side;
      if (target === currentSpread) { updateBook(true, false); return; }
      currentSpread = target;
      const bw = document.getElementById("bookWorld");
      const asm = document.getElementById("bookAssembly");
      if (bw) {
        bw.classList.remove("mob-spread-in");
        void bw.offsetWidth;
        bw.classList.add("mob-spread-in");
      }
      if (asm) {
        asm.classList.remove("mob-pop-enter");
        void asm.offsetWidth;
        asm.classList.add("mob-pop-enter");
      }
      updateBook(true, false);
      return;
    }
    if (target === currentSpread) return;
    const prev = currentSpread;
    const asm = document.getElementById("bookAssembly");
    const now = performance.now();
    const rapid = now - lastFlipAt < 420;
    const far = Math.abs(target - currentSpread) > 2;
    const openingFirst = prev === 0 && target === 1 && !far;
    const closingFirst = prev === 1 && target === 0 && !far;
    const closingBack = prev === TOTAL_LEAVES - 1 && target === TOTAL_LEAVES && !far;
    const openingBack = prev === TOTAL_LEAVES && target === TOTAL_LEAVES - 1 && !far;
    lastFlipAt = now;
    clearTimeout(flipTimerA);

    asm.classList.toggle("rapid-flip", rapid && !far && !openingFirst && !closingFirst && !closingBack && !openingBack);
    asm.classList.toggle("opening-cover", openingFirst);
    asm.classList.toggle("closing-front", closingFirst);
    asm.classList.toggle("closing-back", closingBack);
    asm.classList.toggle("opening-back", openingBack);

    if (far) {
      asm.classList.add("instant-jump");
      asm.classList.add("is-turning");
      currentSpread = target;
      updateBook(true, false);
      void asm.offsetWidth;
      asm.classList.remove("instant-jump");
      flipTimerA = setTimeout(() => {
        asm.classList.remove("is-turning", "rapid-flip", "opening-cover", "closing-front", "closing-back", "opening-back");
      }, 36);
      return;
    }

    // Immediate zero-lag supple physical leaf flip with gentle bend arc!
    asm.classList.add("is-turning");
    const turnLeafIdx = target > prev ? prev : target;
    triggerPaperFlex(turnLeafIdx);
    currentSpread = target;
    updateBook(true, openingFirst);
    if (openingFirst) spawnPaperFireworks();
    const settleMs = openingFirst ? 1280 : closingBack ? 680 : closingFirst ? 560 : openingBack ? 860 : rapid ? 310 : 760;
    flipTimerA = setTimeout(() => {
      asm.classList.remove("is-turning", "rapid-flip", "opening-cover", "closing-front", "closing-back", "opening-back");
      document.querySelectorAll("#leavesHost .leaf.paper-flex-anim").forEach((l) => l.classList.remove("paper-flex-anim"));
    }, settleMs);
  }

  // Critically-damped rAF lerp tilt — ZERO UI-boundary pointerleave twitch or elastic overshoot!
  function initParallax() {
    const tilt = document.getElementById("bookTilt");
    const theater = document.getElementById("panoTheater");
    const base = () => autoTiltFor(currentSpread);
    if (IS_MOBILE_LITE) {
      if (tilt) {
        tilt.style.setProperty("--tilt-x", `${base()}deg`);
        tilt.style.setProperty("--tilt-y", "0deg");
      }
      return;
    }
    let tNx = 0, tNy = 0, cNx = 0, cNy = 0;
    let cTiltX = base();
    let rafActive = true;
    window.addEventListener("pointermove", (e) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      tNx = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      tNy = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => {
      tNx = 0; tNy = 0;
    });
    function step() {
      if (!rafActive) return;
      const isClosedCover = currentSpread === 0 || currentSpread === TOTAL_LEAVES;
      const k = currentSpread === 16 ? 0.35 : isClosedCover ? 1.48 : 0.65;
      const damp = isDraggingPage ? 0.025 : 0.085;
      cNx += (tNx - cNx) * damp;
      cNy += (tNy - cNy) * damp;
      const targetTiltX = base() - cNy * (isClosedCover ? 3.2 : 2.1) * k;
      cTiltX += (targetTiltX - cTiltX) * (isDraggingPage ? 0.035 : 0.095);
      const tiltY = cNx * (isClosedCover ? 3.8 : 2.5) * k;
      tilt.style.setProperty("--tilt-x", `${cTiltX.toFixed(3)}deg`);
      tilt.style.setProperty("--tilt-y", `${tiltY.toFixed(3)}deg`);
      tilt.style.setProperty("--sheen-x", cNx.toFixed(3));
      tilt.style.setProperty("--sheen-y", cNy.toFixed(3));
      if (theater) {
        theater.style.setProperty("--px", (cNx * 0.68).toFixed(3));
        theater.style.setProperty("--py", (cNy * 0.68).toFixed(3));
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function openFindOverlay(title, items, notes = []) {
    document.getElementById("findTitle").textContent = title;
    const box = document.getElementById("findCards");
    box.innerHTML = "";
    notes.forEach((nt) => {
      const d = document.createElement("div");
      d.className = `slip-note ${nt.warn ? "warn" : ""}`;
      const ico = IC[nt.icon] || IC.alert;
      d.innerHTML = `<span class="slip-note-ico">${ico}</span><div><strong>${nt.title}</strong><div style="margin-top:3px;color:#5c4734;">${nt.detail}</div></div>`;
      d.addEventListener("click", () => { document.getElementById("findOverlay").classList.remove("open"); goSpread(nt.goto); });
      box.appendChild(d);
    });
    if (!items.length && !notes.length) {
      box.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:#6e5946;padding:28px;">换个词试试</div>`;
    }
    items.forEach((it) => {
      const c = document.createElement("div");
      c.className = "slip-card";
      const thumb = THUMB_MAP[it.id];
      c.innerHTML = `
        ${thumb ? `<img src="${thumb}" alt="${it.title}" />` : `<div style="height:112px;display:flex;align-items:center;justify-content:center;background:#263452;color:#fbe39c;border-radius:4px;">金鹿纸雕</div>`}
        <strong>${it.title}</strong>
        <span>${it.area}</span>`;
      c.addEventListener("click", () => {
        document.getElementById("findOverlay").classList.remove("open");
        const sp = itemSpreadMap[it.id];
        if (typeof sp === "number") goSpread(sp);
      });
      box.appendChild(c);
    });
    document.getElementById("findOverlay").classList.add("open");
  }

  function openMoodLookup(mood, label) {
    const items = MENU_ITEMS.filter((m) => (m.moods || []).includes(mood));
    const notes = mood === "cash" ? QUICK_NOTES.filter((n) => n.key.includes("现金")) : [];
    openFindOverlay(label, items, notes);
  }

  function openKeywordLookup(raw, title) {
    const q = (raw || "").trim().toLowerCase();
    if (!q) { showToast("先写个词"); return; }
    const tokens = q.split(/\s+/).filter(Boolean);
    const items = MENU_ITEMS.filter((m) => {
      const hay = [m.title, m.name, m.area, m.areaGroup, m.whereShort, m.hook, m.highlight, m.tips, m.address, ...(m.keywords || [])]
        .filter(Boolean).join(" ").toLowerCase();
      return tokens.every((tk) => hay.includes(tk));
    });
    const notes = QUICK_NOTES.filter((n) => tokens.some((tk) => `${n.key} ${n.title} ${n.detail}`.toLowerCase().includes(tk)));
    openFindOverlay(title || q, items, notes);
  }

  // Short honest caveat inside postcard (only shown when truly helpful!)
  const SHORT_NOTE = {
    central_alien_tree: "免费拍 · 入夜亮灯最魔性，旁边连着 AIA 嘉年华",
    cong_sao: "配图为重开店「聰。C Dessert」实拍参考",
    via_tokyo: "距丹麦饼店步行 2 分钟",
    shari_shari: "雪花冰 30 秒内开吃，5 人分 1–2 座",
    westk: "位置偏远、海边晚风大，赶 23:30 建议作为备选",
    isquare_mewky: "逛完可步行去 K11 MUSEA 或尖东站返程",
    leetung: "晚间飘雪，出发前可瞄一眼官方 IG",
    cheung_hing_kee: "咬开小心爆烫汤汁",
  };

  let pcGalleryIdx = 0;
  let pcGalleryLen = 0;
  function updatePcCarousel(idx) {
    if (!pcGalleryLen) return;
    pcGalleryIdx = ((idx % pcGalleryLen) + pcGalleryLen) % pcGalleryLen;
    const track = document.getElementById("pcTrack");
    if (track) track.style.transform = `translateX(-${pcGalleryIdx * 100}%)`;
    const dots = document.querySelectorAll("#pcDots .pc-dot");
    dots.forEach((d, i) => d.classList.toggle("active", i === pcGalleryIdx));
    const capEl = document.getElementById("pcCap");
    const cntEl = document.getElementById("pcCount");
    const slide = document.querySelectorAll("#pcTrack .pc-slide")[pcGalleryIdx];
    if (capEl && slide) capEl.textContent = slide.dataset.cap || "";
    if (cntEl) cntEl.textContent = `${pcGalleryIdx + 1} / ${pcGalleryLen}`;
  }

  function openPostcard(it) {
    playSfx("bell", 0.22);
    const picked = pickedIds.has(it.id);
    const box = document.getElementById("postcardContent");
    const note = SHORT_NOTE[it.id];
    const gallery = Array.isArray(it.gallery) && it.gallery.length
      ? it.gallery
      : it.photo ? [{ src: it.photo, cap: it.title }] : [];
    pcGalleryIdx = 0;
    pcGalleryLen = gallery.length;

    const slidesHtml = gallery.map((g, i) => `
      <div class="pc-slide" data-cap="${g.cap || ""}">
        <img src="${g.src}" alt="${it.title} ${i + 1}" />
      </div>`).join("");
    const multi = gallery.length > 1;
    const navHtml = multi ? `
      <button class="pc-nav prev" id="pcPrev" type="button" aria-label="上一张">‹</button>
      <button class="pc-nav next" id="pcNext" type="button" aria-label="下一张">›</button>` : "";
    const barHtml = gallery.length ? `
      <div class="pc-gallery-bar">
        <span id="pcCap">${gallery[0].cap || ""}</span>
        <span style="display:inline-flex;align-items:center;gap:8px;">
          ${multi ? `<span class="pc-dots" id="pcDots">${gallery.map((_, i) => `<button class="pc-dot ${i === 0 ? "active" : ""}" data-gi="${i}" type="button" aria-label="第${i+1}张"></button>`).join("")}</span>` : ""}
          <span id="pcCount">1 / ${gallery.length}</span>
        </span>
      </div>` : "";

    box.innerHTML = `
      <div class="pc-grid">
        <div class="pc-photo">
          <div class="pc-viewport" id="pcViewport">
            <div class="pc-track" id="pcTrack">${slidesHtml}</div>
            ${navHtml}
          </div>
          ${barHtml}
        </div>
        <div class="pc-info">
          <div class="pc-stamp">12 · 26</div>
          <h3>${it.title}</h3>
          ${it.cred ? `<div class="pc-badge-line">${it.cred}</div>` : ""}
          <div class="pc-chip">${IC.pin}<span>${it.whereShort}</span></div>
          <div class="pc-chip">${IC.clock}<span>${it.timeShort}</span></div>
          <div class="pc-chip">${IC.star}<span>${it.hook}</span></div>
          ${note ? `<div class="pc-note-quiet">${note}</div>` : ""}
          <button class="wax-btn ${picked ? "picked" : "muted"} pc-like-btn" id="pcPick" type="button">${IC.heart}<span>${picked ? "已点亮喜欢" : "点个小爱心"}</span></button>
        </div>
      </div>`;

    if (multi) {
      box.querySelector("#pcPrev").addEventListener("click", (e) => { e.stopPropagation(); updatePcCarousel(pcGalleryIdx - 1); });
      box.querySelector("#pcNext").addEventListener("click", (e) => { e.stopPropagation(); updatePcCarousel(pcGalleryIdx + 1); });
      box.querySelectorAll("[data-gi]").forEach((d) => {
        d.addEventListener("click", (e) => { e.stopPropagation(); updatePcCarousel(Number(d.dataset.gi)); });
      });
      const vp = box.querySelector("#pcViewport");
      let sx = 0, swiping = false;
      vp.addEventListener("pointerdown", (e) => {
        if (e.target.closest(".pc-nav")) return;
        sx = e.clientX; swiping = true;
      });
      vp.addEventListener("pointerup", (e) => {
        if (!swiping) return;
        swiping = false;
        const dx = e.clientX - sx;
        if (dx < -38) updatePcCarousel(pcGalleryIdx + 1);
        else if (dx > 38) updatePcCarousel(pcGalleryIdx - 1);
      });
      vp.addEventListener("pointercancel", () => { swiping = false; });
    }

    box.querySelector("#pcPick").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      togglePick(it.id, btn);
      const p = pickedIds.has(it.id);
      btn.className = `wax-btn ${p ? "picked" : "muted"} pc-like-btn`;
      btn.querySelector("span").textContent = p ? "已点亮喜欢" : "点个小爱心";
    });
    document.getElementById("postcardOverlay").classList.add("open");
  }

  function bindEvents() {
    document.getElementById("ribLookup")?.addEventListener("click", (e) => { e.stopPropagation(); goSpread(1); });

    document.getElementById("btnPrev").addEventListener("click", () => IS_MOBILE_LITE ? stepMobilePage(-1) : goSpread(currentSpread - 1));
    document.getElementById("btnNext").addEventListener("click", () => IS_MOBILE_LITE ? stepMobilePage(1) : goSpread(currentSpread + 1));
    document.getElementById("btnSound").addEventListener("click", (e) => {
      soundOn = !soundOn;
      e.currentTarget.innerHTML = soundOn ? IC.sound : IC.mute;
      e.currentTarget.classList.toggle("is-muted", !soundOn);
      e.currentTarget.setAttribute("aria-pressed", String(soundOn));
      showToast(soundOn ? "圣诞音效已开启" : "已静音");
    });
    const bm = document.getElementById("btnMusic");
    if (bm) {
      bm.addEventListener("click", () => {
        musicOn = !musicOn;
        bm.classList.toggle("playing", musicOn);
        if (musicOn) {
          userPausedBgm = false;
          bgmPendingUnlock = false;
          if (bgmFadeRaf) { cancelAnimationFrame(bgmFadeRaf); bgmFadeRaf = 0; }
          bgmAudio.volume = 0.28;
          if (bgmAudio.ended) bgmAudio.currentTime = 0;
          bgmAudio.play().catch(() => {});
          showToast("圣诞八音盒播放中");
        } else {
          userPausedBgm = true;
          bgmPendingUnlock = false;
          if (bgmFadeRaf) { cancelAnimationFrame(bgmFadeRaf); bgmFadeRaf = 0; }
          bgmAudio.pause();
          showToast("已暂停背景乐");
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "Escape") { document.querySelectorAll(".table-overlay.open").forEach((el) => el.classList.remove("open")); return; }
      if (document.getElementById("postcardOverlay").classList.contains("open") && pcGalleryLen > 1) {
        if (e.key === "ArrowRight") updatePcCarousel(pcGalleryIdx + 1);
        if (e.key === "ArrowLeft") updatePcCarousel(pcGalleryIdx - 1);
        return;
      }
      if (document.querySelector(".table-overlay.open")) return;
      if (e.key === "ArrowRight") goSpread(currentSpread + 1);
      if (e.key === "ArrowLeft") goSpread(currentSpread - 1);
    });

    ["findOverlay", "postcardOverlay"].forEach((id) => {
      document.getElementById(id).addEventListener("click", (e) => { if (e.target.id === id) e.currentTarget.classList.remove("open"); });
    });
    document.getElementById("btnCloseFind").addEventListener("click", () => document.getElementById("findOverlay").classList.remove("open"));
    document.getElementById("btnClosePostcard").addEventListener("click", () => document.getElementById("postcardOverlay").classList.remove("open"));
    window.addEventListener("resize", fitBookToViewport);
    window.addEventListener("orientationchange", () => setTimeout(fitBookToViewport, 160));
    fitBookToViewport();
  }

  // ====== Realistic Mouse & Touch Swipe/Drag-to-Turn Page Scrubbing ======
  function initSwipeFlip() {
    const asm = document.getElementById("bookAssembly");
    if (!asm) return;
    if (IS_MOBILE_LITE) {
      // Lightweight pure-2D single-page swipe + edge tap (ZERO 3D transforms, 100% pinch-zoom safe!)
      const activePts = new Set();
      let sx = 0, sy = 0, valid = false;
      asm.addEventListener("pointerdown", (e) => {
        activePts.add(e.pointerId);
        if (activePts.size >= 2) { valid = false; return; }
        if (document.querySelector(".table-overlay.open")) { valid = false; return; }
        if (e.target.closest("button, input, textarea, select, a, label, .stage-item, .p-tag, .stage-decor, .rpg-standee, .rpg-chip, .wax-pill, .library-card, .ink-heart-btn")) {
          valid = false; return;
        }
        sx = e.clientX; sy = e.clientY; valid = true;
      }, { passive: true });
      window.addEventListener("pointerup", (e) => {
        activePts.delete(e.pointerId);
        if (!valid || activePts.size > 0) { valid = false; return; }
        valid = false;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.abs(dy) > 48 && Math.abs(dy) > Math.abs(dx)) return;
        if (dx < -38) { stepMobilePage(1); return; }
        if (dx > 38) { stepMobilePage(-1); return; }
        if (Math.hypot(dx, dy) < 10) {
          const bw = document.getElementById("bookWorld")?.getBoundingClientRect();
          if (bw) {
            const relX = (e.clientX - bw.left) / Math.max(1, bw.width);
            if (relX < 0.34) stepMobilePage(-1);
            else if (relX > 0.66) stepMobilePage(1);
          }
        }
      }, { passive: true });
      window.addEventListener("pointercancel", (e) => { activePts.delete(e.pointerId); valid = false; }, { passive: true });
      return;
    }
    const leaves = () => [...document.querySelectorAll("#leavesHost .leaf")];
    let drag = null;
    let peekFaces = [];
    let cleanupT = null;

    const clearPeeks = () => {
      peekFaces.forEach((f) => f.classList.remove("drag-peek"));
      peekFaces = [];
    };

    const applyDragFrame = (d, p) => {
      const cp = Math.max(0, Math.min(1, p));
      d.p = cp;
      const deg = d.dir === 1 ? -cp * 180 : -180 + cp * 180;
      const bow = Math.sin(cp * Math.PI);
      const isCoverBoard = d.idx === 0 || d.idx === TOTAL_LEAVES - 1;
      const skew = isCoverBoard ? 0 : (d.dir === 1 ? -1 : 1) * bow * 4.2;
      const arcScale = isCoverBoard ? 1 : (1 - bow * 0.04);
      const zPx = (TOTAL_LEAVES + 4) * 1.3 + (isCoverBoard ? 3 : 0);
      d.curTransform = `translateZ(${zPx.toFixed(1)}px) rotateY(${deg.toFixed(2)}deg) skewY(${skew.toFixed(2)}deg) scaleX(${arcScale.toFixed(4)})`;
      d.leaf.style.transform = d.curTransform;
      d.leaf.style.setProperty("--turn-p", cp.toFixed(3));
      d.leaf.style.setProperty("--turn-op", (bow * 0.84).toFixed(3));

      const halfW = (asm.offsetWidth || 880) * 0.25;
      if (currentSpread === 0 && d.dir === 1) {
        asm.style.transform = `translateX(${(-halfW * (1 - cp)).toFixed(1)}px)`;
      } else if (currentSpread === 1 && d.dir === -1) {
        asm.style.transform = `translateX(${(-halfW * cp).toFixed(1)}px)`;
      } else if (currentSpread === TOTAL_LEAVES - 1 && d.dir === 1) {
        asm.style.transform = `translateX(${(halfW * cp).toFixed(1)}px)`;
      } else if (currentSpread === TOTAL_LEAVES && d.dir === -1) {
        asm.style.transform = `translateX(${(halfW * (1 - cp)).toFixed(1)}px)`;
      }
    };

    const beginDrag = (dir) => {
      const list = leaves();
      const idx = dir === 1 ? currentSpread : currentSpread - 1;
      const leaf = list[idx];
      if (!leaf) return null;
      clearTimeout(flipTimerA);
      clearTimeout(cleanupT);
      clearPeeks();

      const facesToReveal = [];
      if (dir === 1) {
        facesToReveal.push(leaf.querySelector(".face-back"));
        facesToReveal.push(list[idx + 1]?.querySelector(".face-front"));
      } else {
        facesToReveal.push(leaf.querySelector(".face-front"));
        facesToReveal.push(list[idx - 1]?.querySelector(".face-back"));
      }
      facesToReveal.forEach((f) => {
        if (f) { f.classList.add("drag-peek"); peekFaces.push(f); }
      });

      isDraggingPage = true;
      asm.classList.remove("is-turning", "rapid-flip", "opening-cover", "opening-back");
      asm.classList.toggle("closing-front", currentSpread === 1 && dir === -1);
      asm.classList.toggle("closing-back", currentSpread === TOTAL_LEAVES - 1 && dir === 1);
      asm.classList.toggle("opening-back", currentSpread === TOTAL_LEAVES && dir === -1);
      asm.classList.add("is-dragging");
      leaf.classList.add("is-drag-leaf");
      const now = performance.now();
      return { dir, leaf, idx, p: 0, lastX: 0, lastT: now, vx: 0, committed: true };
    };

    const finishDrag = (d, complete) => {
      if (!d || !d.leaf) return;
      isDraggingPage = false;
      suppressClickUntil = performance.now() + 260;

      const finLeaf = d.leaf;
      const prevSp = currentSpread;
      const openingFirst = complete && prevSp === 0 && d.dir === 1;
      const closingFirst = complete && prevSp === 1 && d.dir === -1;
      const closingBack = complete && prevSp === TOTAL_LEAVES - 1 && d.dir === 1;
      const openingBack = complete && prevSp === TOTAL_LEAVES && d.dir === -1;
      const durMs = openingFirst ? 1280 : (closingBack || openingBack) ? 980 : 380;
      const startTf = d.curTransform || finLeaf.style.transform || (d.dir === 1 ? "translateZ(24px) rotateY(0deg) skewY(0deg) scaleX(1)" : "translateZ(24px) rotateY(-180deg) skewY(0deg) scaleX(1)");
      const endFlipped = complete ? (d.dir === 1) : (d.dir === -1);
      const endDeg = endFlipped ? -180 : 0;
      const isCoverBoard = d.idx === 0 || d.idx === TOTAL_LEAVES - 1;
      const boardZOff = isCoverBoard ? (d.idx === 0 ? (endFlipped ? -4 : 4) : (endFlipped ? 4 : -4)) : 0;
      const endZ = (endFlipped ? d.idx + 1 : TOTAL_LEAVES - d.idx) * 1.3 + boardZOff;
      const endTf = `translateZ(${endZ.toFixed(1)}px) rotateY(${endDeg}deg) skewY(0deg) scaleX(1)`;

      finLeaf.classList.remove("is-drag-leaf");
      asm.classList.remove("is-dragging");
      finLeaf.style.transform = "";
      finLeaf.style.removeProperty("--turn-p");
      finLeaf.style.removeProperty("--turn-op");
      asm.style.transform = "";

      asm.classList.toggle("opening-cover", openingFirst);
      asm.classList.toggle("closing-front", closingFirst);
      asm.classList.toggle("closing-back", closingBack);
      asm.classList.toggle("opening-back", openingBack);
      asm.classList.toggle("rapid-flip", !openingFirst && !closingBack && !openingBack);
      asm.classList.add("is-turning");

      if (complete) {
        currentSpread = Math.max(0, Math.min(TOTAL_LEAVES, currentSpread + d.dir));
        lastFlipAt = performance.now();
        updateBook(true, openingFirst);
        if (openingFirst) spawnPaperFireworks();
      } else {
        updateBook(false, false);
      }

      finLeaf.style.zIndex = String(TOTAL_LEAVES + 4);
      let settled = false;
      const finalize = () => {
        if (settled) return;
        settled = true;
        clearTimeout(cleanupT);
        clearPeeks();
        finLeaf.style.zIndex = "";
        asm.classList.remove("is-turning", "rapid-flip", "opening-cover", "closing-front", "closing-back", "opening-back");
      };

      // Drive the remaining settle arc explicitly with WAAPI (100% immune to compositor transition stalls!)
      if (finLeaf.animate) {
        const anim = finLeaf.animate(
          [{ transform: startTf }, { transform: endTf }],
          { duration: durMs, easing: "cubic-bezier(0.22, 0.68, 0.24, 1)", fill: "none" }
        );
        anim.onfinish = finalize;
        anim.oncancel = finalize;
      }
      cleanupT = setTimeout(finalize, durMs + 60);
    };

    const activePointers = new Set();
    asm.addEventListener("dragstart", (e) => e.preventDefault());

    asm.addEventListener("pointerdown", (e) => {
      activePointers.add(e.pointerId);
      if (activePointers.size >= 2) {
        if (drag && drag.committed) { const d = drag; drag = null; finishDrag(d, false); }
        else if (drag) drag.cancelled = true;
        return;
      }
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (document.querySelector(".table-overlay.open")) return;
      if (e.target.closest("button, input, textarea, select, a, label, .index-tabs, .ribbon-rack, .rpg-preview, .rpg-hover-card, .rpg-standee, .rpg-chip, .stage-decor, .wax-pill, .library-card, .desk-turn, .desk-footer, .ink-heart-btn")) return;
      const now = performance.now();
      drag = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastT: now,
        vx: 0,
        committed: false,
        cancelled: false,
      };
    });

    window.addEventListener("pointermove", (e) => {
      if (activePointers.size >= 2) {
        if (drag && drag.committed) { const d = drag; drag = null; finishDrag(d, false); }
        return;
      }
      if (!drag || e.pointerId !== drag.pointerId || drag.cancelled) return;
      if (e.pointerType === "mouse" && e.buttons === 0 && drag.committed) {
        const d = drag; drag = null; finishDrag(d, d.p >= 0.28); return;
      }
      const now = performance.now();
      const dt = Math.max(8, now - drag.lastT);
      drag.vx = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.committed) {
        if (Math.hypot(dx, dy) < 9) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.1) { drag.cancelled = true; return; }
        const dir = dx < 0 ? 1 : -1;
        if ((dir === 1 && currentSpread >= TOTAL_LEAVES) || (dir === -1 && currentSpread <= 0)) {
          drag.cancelled = true; return;
        }
        const active = beginDrag(dir);
        if (!active) { drag.cancelled = true; return; }
        Object.assign(drag, active);
        drag.startX = e.clientX;
        drag.lastX = e.clientX;
        drag.lastT = now;
      }
      const span = Math.max(240, Math.min(440, (asm.offsetWidth || 880) * 0.44));
      const p = drag.dir === 1 ? -(e.clientX - drag.startX) / span : (e.clientX - drag.startX) / span;
      applyDragFrame(drag, p);
    }, { passive: true });

    const onEnd = (e) => {
      activePointers.delete(e.pointerId);
      if (!drag || e.pointerId !== drag.pointerId) return;
      const d = drag;
      drag = null;
      if (!d.committed) return;
      const fastFlick = d.dir === 1 ? d.vx < -0.42 : d.vx > 0.42;
      const complete = e.type !== "pointercancel" && (d.p >= 0.28 || (d.p >= 0.12 && fastFlick));
      finishDrag(d, complete);
    };
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);

    // Helper for deterministic preview/verification of halfway drag angles
    window.__hkDragPreview = (dir, p) => {
      if (!drag || !drag.committed) {
        const active = beginDrag(dir === -1 ? -1 : 1);
        if (!active) return false;
        drag = { ...active, pointerId: -99, startX: 0, startY: 0, cancelled: false };
      }
      applyDragFrame(drag, p);
      return true;
    };
    window.__hkDragEnd = (commit = false) => {
      if (!drag) return;
      const d = drag;
      drag = null;
      finishDrag(d, commit);
    };
  }

  initDeskSnow();
  buildBook();
  initParallax();
  initSwipeFlip();
  bindEvents();
})();
