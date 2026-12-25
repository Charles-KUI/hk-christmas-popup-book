// Spread 15: Flat Tabletop RPG Paper Board-Game Map with Folded Origami Standees!
// Pure heirloom illustrated SVG map + CSS 3D pop-up paper standees + 5 hopping paper character pawns.
// Zero tangled WebGL tubes, crystal-clear numbered stepping-stone path, full bidirectional book sync!

(() => {
  const BOARD_W = 820;
  const BOARD_H = 384;

  // Clean, geographically honest, non-overlapping plaza coordinates on the flat board!
  const HUBS = [
    {
      id: "luohu", label: "罗湖口岸", sub: "10:40 / 23:30", x: 410, y: 80, fixed: true, spread: 1,
      say: "过关搭东铁直达金钟", desc: "10:40 过关出发 · 24:00 闭关", items: [],
      standee: `<svg viewBox="0 0 88 76" fill="none"><rect x="16" y="24" width="12" height="44" rx="2" fill="#c75d4f" stroke="#453f39" stroke-width="2.2"/><rect x="60" y="24" width="12" height="44" rx="2" fill="#c75d4f" stroke="#453f39" stroke-width="2.2"/><path d="M8 22 Q44 4 80 22 L76 30 H12 Z" fill="#f7edda" stroke="#453f39" stroke-width="2.2" stroke-linejoin="round"/><rect x="28" y="24" width="32" height="14" rx="2" fill="#f2d58b" stroke="#453f39" stroke-width="1.8"/><text x="44" y="34.5" text-anchor="middle" font-size="9" fill="#5e2a20" font-family="ZCOOL KuaiLe, sans-serif">罗湖</text><path d="M68 12 V3" stroke="#453f39" stroke-width="2" stroke-linecap="round"/><path d="M68 4 H79 L75 8 L79 11 H68 Z" fill="#cf6c5d" stroke="#453f39" stroke-width="1.4"/></svg>`,
      sw: 78, sh: 67,
    },
    {
      id: "mongkok", label: "旺角 · 18:00", sub: "自助餐固定点", x: 298, y: 174, fixed: true, spread: 7,
      say: "18:00 准时开吃自助餐！", desc: "固定晚餐锚点 · MOKO 史迪仔 / 朗豪坊 KT", items: ["moko", "langham"],
      standee: `<svg viewBox="0 0 88 72" fill="none"><ellipse cx="44" cy="54" rx="30" ry="8" fill="#e8dcc4" stroke="#453f39" stroke-width="2.2"/><path d="M19 52 A25 26 0 0 1 69 52 Z" fill="#efd07e" stroke="#453f39" stroke-width="2.2"/><path d="M29 44 A16 17 0 0 1 46 31" stroke="#fff9e8" stroke-width="3" stroke-linecap="round" opacity="0.7"/><circle cx="44" cy="22" r="5" fill="#c96152" stroke="#453f39" stroke-width="2"/><path d="M63 26 l2 4 4 .6-3 3 .7 4-3.7-2-3.7 2 .7-4-3-3 4-.6z" fill="#f7df92" stroke="#453f39" stroke-width="1.2"/></svg>`,
      sw: 76, sh: 62,
    },
    {
      id: "westk", label: "西九", sub: "偏远备选", x: 118, y: 204, fixed: false, spread: 10,
      say: "绕路约 30 分，赶时间慎选", desc: "海滨大草坪圣诞树 · 备选支线", items: ["westk"],
      standee: `<svg viewBox="0 0 76 74" fill="none"><rect x="33" y="54" width="10" height="12" rx="1.5" fill="#8e6b4c" stroke="#453f39" stroke-width="2"/><path d="M38 14 L58 40 H18 Z" fill="#6b9676" stroke="#453f39" stroke-width="2" stroke-linejoin="round"/><path d="M38 24 L62 56 H14 Z" fill="#588264" stroke="#453f39" stroke-width="2" stroke-linejoin="round"/><circle cx="38" cy="12" r="4.5" fill="#f4d47c" stroke="#453f39" stroke-width="1.5"/><circle cx="31" cy="40" r="2.6" fill="#d97564"/><circle cx="46" cy="47" r="2.6" fill="#f6df90"/><circle cx="28" cy="50" r="2.4" fill="#fbf3e1"/></svg>`,
      sw: 62, sh: 60,
    },
    {
      id: "tst", label: "尖沙咀 / 尖东", sub: "20:15–22:25", x: 526, y: 184, fixed: false, spread: 8,
      say: "海港城+魔法猫+复古点唱机！22:25 返罗湖", desc: "海港城 · Mira复古小镇 · iSQUARE魔法猫 · LV树", items: ["harbour_city", "mira_groovy", "isquare_mewky", "k11_musea", "cheung_hing_kee"],
      standee: `<svg viewBox="0 0 98 76" fill="none"><rect x="14" y="20" width="22" height="48" rx="2" fill="#c76455" stroke="#453f39" stroke-width="2.2"/><path d="M11 20 L25 5 L39 20 Z" fill="#f6ecda" stroke="#453f39" stroke-width="2" stroke-linejoin="round"/><circle cx="25" cy="33" r="6" fill="#fbf3e2" stroke="#453f39" stroke-width="1.8"/><path d="M25 33 V29.5 M25 33 L28 34.5" stroke="#453f39" stroke-width="1.5" stroke-linecap="round"/><path d="M38 68 A25 25 0 0 1 88 68 Z" fill="#eef4f4" stroke="#453f39" stroke-width="2.2"/><path d="M38 68 H88" stroke="#453f39" stroke-width="2.2"/><circle cx="56" cy="52" r="2.5" fill="#d97a69"/><circle cx="69" cy="49" r="2.5" fill="#ecc466"/><circle cx="63" cy="60" r="2.5" fill="#7ba3b8"/><path d="M46 58 Q63 44 80 58" stroke="#7aa2b2" stroke-width="2" stroke-dasharray="3 3" fill="none"/></svg>`,
      sw: 86, sh: 67,
    },
    {
      id: "central", label: "中环", sub: "22米树 · 外星树", x: 210, y: 312, fixed: false, spread: 4,
      say: "22米树 + ifc + 大馆 + 摩天轮外星树", desc: "22米树、客运大楼、彩绘树与外星人圣诞树", items: ["central_tree", "central_globe", "ifc_central", "taikwun", "central_alien_tree"],
      standee: `<svg viewBox="0 0 92 78" fill="none"><rect x="14" y="18" width="24" height="52" rx="2" fill="#7694ad" stroke="#453f39" stroke-width="2.2"/><path d="M18 28 H34 M18 38 H34 M18 48 H34" stroke="#dbe9f2" stroke-width="2" stroke-linecap="round"/><path d="M58 14 L76 42 H40 Z" fill="#4f7c60" stroke="#453f39" stroke-width="2.1" stroke-linejoin="round"/><path d="M58 28 L80 62 H36 Z" fill="#3f6a50" stroke="#453f39" stroke-width="2.1" stroke-linejoin="round"/><rect x="53" y="62" width="10" height="8" rx="1" fill="#8b694a" stroke="#453f39" stroke-width="1.8"/><circle cx="58" cy="11" r="4.8" fill="#f6d87e" stroke="#453f39" stroke-width="1.5"/><circle cx="52" cy="48" r="2.6" fill="#d97564"/><circle cx="65" cy="52" r="2.6" fill="#f9e298"/><circle cx="57" cy="36" r="2.4" fill="#fbf3e1"/></svg>`,
      sw: 80, sh: 68,
    },
    {
      id: "wanchai", label: "湾仔 / 金钟", sub: "飘雪 · 白熊", x: 410, y: 318, fixed: false, spread: 3,
      say: "利东街飘雪 · 太古广场白熊", desc: "换乘站楼上可歇脚 · 晚间飘雪", items: ["leetung", "pacific_place"],
      standee: `<svg viewBox="0 0 88 74" fill="none"><path d="M16 66 V40 A28 24 0 0 1 72 40 V66" fill="#f9efe0" stroke="#453f39" stroke-width="2.2"/><path d="M44 17 C36 8 24 14 31 23 C36 28 44 21 44 21 C44 21 52 28 57 23 C64 14 52 8 44 17 Z" fill="#eec462" stroke="#453f39" stroke-width="1.8"/><circle cx="44" cy="49" r="13" fill="#fffaf0" stroke="#453f39" stroke-width="2"/><circle cx="34" cy="38" r="4.5" fill="#fffaf0" stroke="#453f39" stroke-width="1.8"/><circle cx="54" cy="38" r="4.5" fill="#fffaf0" stroke="#453f39" stroke-width="1.8"/><circle cx="39.5" cy="48" r="1.8" fill="#453f39"/><circle cx="48.5" cy="48" r="1.8" fill="#453f39"/><ellipse cx="44" cy="52" rx="2.6" ry="1.8" fill="#453f39"/><circle cx="36" cy="53" r="2.2" fill="#e8aba0" opacity="0.75"/><circle cx="52" cy="53" r="2.2" fill="#e8aba0" opacity="0.75"/></svg>`,
      sw: 78, sh: 65,
    },
    {
      id: "cwb", label: "铜锣湾", sub: "12:30 汇合", x: 618, y: 310, fixed: true, spread: 2,
      say: "5 人汇合！时代广场 + 蛋挞甜品圈", desc: "时代广场 · 利园区 · 米其林小吃扎堆", items: ["times_square", "cwb_elves", "bakehouse", "hashtag_b", "mammy_pancake", "danish_bakery", "via_tokyo", "shari_shari", "cong_sao", "kai_kai"],
      standee: `<svg viewBox="0 0 92 74" fill="none"><rect x="16" y="34" width="60" height="32" rx="3" fill="#fbf3e3" stroke="#453f39" stroke-width="2.2"/><path d="M10 34 L20 18 H72 L82 34 Z" fill="#d37563" stroke="#453f39" stroke-width="2.2" stroke-linejoin="round"/><path d="M26 18 L24 34 M46 18 V34 M66 18 L68 34" stroke="#fdf5e6" stroke-width="5"/><rect x="26" y="44" width="16" height="22" rx="2" fill="#92b4c5" stroke="#453f39" stroke-width="1.8"/><circle cx="60" cy="52" r="9.5" fill="#efd07e" stroke="#453f39" stroke-width="1.8"/><ellipse cx="60" cy="52" rx="6" ry="5" fill="#f7e2a0" stroke="#c98e46" stroke-width="1.3"/></svg>`,
      sw: 80, sh: 64,
    },
  ];
  const hubById = Object.fromEntries(HUBS.map((h) => [h.id, h]));

  const PRESET_ROUTES = {
    A: ["luohu", "cwb", "wanchai", "mongkok", "tst", "luohu"],
    B: ["luohu", "cwb", "mongkok", "central", "tst", "luohu"],
  };

  function computeFreeRoute(pickedIds) {
    const picked = new Set(pickedIds || []);
    const has = (hid) => hubById[hid].items.some((id) => picked.has(id));
    const seq = ["luohu", "cwb"];
    if (has("wanchai")) seq.push("wanchai");
    if (has("central") && !has("tst")) seq.push("central");
    seq.push("mongkok");
    if (has("westk")) seq.push("westk");
    if (has("central") && has("tst")) seq.push("central", "tst");
    else if (has("tst")) seq.push("tst");
    seq.push("luohu");
    return seq;
  }

  // Hand-drawn cute RPG paper-token pawns standing cleanly IN FRONT & BELOW hub tags!
  const PAWNS_META = [
    { color: "#7d9fb5", hat: "#c95e50", scarf: "#f5ead4", dx: -36, dy: 46, delay: "0s", isLocal: false },
    { color: "#e8be66", hat: "#c95e50", scarf: "#5c8266", dx: -18, dy: 49, delay: "-0.6s", isLocal: false },
    { color: "#cf7464", hat: "#c95e50", scarf: "#f5ead4", dx: 0,   dy: 47, delay: "-1.2s", isLocal: false },
    { color: "#5e8c6e", hat: "#3e694e", scarf: "#e8be66", dx: 18,  dy: 49, delay: "-1.8s", isLocal: true },
    { color: "#f6ebd4", hat: "#3e694e", scarf: "#cf6c5d", dx: 36,  dy: 46, delay: "-2.4s", isLocal: true },
  ];

  function pawnSvg(coat, hat, scarf) {
    return `<svg viewBox="0 0 30 40" fill="none">
      <path d="M8 33 Q8 20.5 15 20.5 Q22 20.5 22 33 Z" fill="${coat}" stroke="#453f39" stroke-width="1.9" stroke-linejoin="round"/>
      <ellipse cx="11.8" cy="34" rx="2.9" ry="2" fill="#4f4338"/>
      <ellipse cx="18.2" cy="34" rx="2.9" ry="2" fill="#4f4338"/>
      <path d="M10.5 21.6 Q15 24 19.5 21.6" stroke="${scarf}" stroke-width="3" stroke-linecap="round"/>
      <path d="M17.5 22.4 L19.8 27" stroke="${scarf}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="15" cy="15.5" r="6.6" fill="#fae6cf" stroke="#453f39" stroke-width="1.9"/>
      <circle cx="12.7" cy="15.5" r="1.15" fill="#453f39"/>
      <circle cx="17.3" cy="15.5" r="1.15" fill="#453f39"/>
      <circle cx="10.8" cy="17.4" r="1.25" fill="#e59e90" opacity="0.78"/>
      <circle cx="19.2" cy="17.4" r="1.25" fill="#e59e90" opacity="0.78"/>
      <path d="M13.6 18.2 Q15 19.4 16.4 18.2" stroke="#6c5240" stroke-width="1" stroke-linecap="round" fill="none"/>
      <path d="M8.3 11.4 L15 2.2 L21.7 11.4 Z" fill="${hat}" stroke="#453f39" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M8.3 11.4 H21.7" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="15" cy="2.2" r="2.3" fill="#fffaf0" stroke="#453f39" stroke-width="1.2"/>
    </svg>`;
  }

  const PLAY_ICON = `<svg viewBox="0 0 18 18" fill="none" style="width:13px;height:13px;flex-shrink:0;"><path d="M5 3.2 14.5 9 5 14.8Z" fill="#fff8ea" stroke="#fff8ea" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  const PAUSE_ICON = `<svg viewBox="0 0 18 18" fill="none" style="width:13px;height:13px;flex-shrink:0;"><rect x="4.5" y="3.5" width="3.2" height="11" rx="1" fill="#fff8ea"/><rect x="10.3" y="3.5" width="3.2" height="11" rx="1" fill="#fff8ea"/></svg>`;

  // Flat Illustrated Watercolor Board-Game Mat (100% aligned with hub coordinates!)
  function boardSvg() {
    return `
      <svg class="rpg-board-svg" viewBox="0 0 ${BOARD_W} ${BOARD_H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <pattern id="rpgGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M28 0H0V28" fill="none" stroke="rgba(94,78,58,0.10)" stroke-width="1"/>
          </pattern>
        </defs>
        <!-- Soft powder-blue Victoria Harbour watercolor background -->
        <rect width="${BOARD_W}" height="${BOARD_H}" fill="#cfe1e1"/>
        <rect width="${BOARD_W}" height="${BOARD_H}" fill="url(#rpgGrid)"/>
        <!-- Hand-drawn gentle harbour wave ripples -->
        <g stroke="rgba(255,252,244,0.68)" stroke-width="2.4" stroke-linecap="round" fill="none">
          <path d="M40 236 q18 -6 36 0 t36 0"/>
          <path d="M180 248 q18 -6 36 0 t36 0"/>
          <path d="M335 232 q20 -6 40 0 t40 0"/>
          <path d="M495 250 q18 -6 36 0 t36 0"/>
          <path d="M650 236 q18 -6 36 0 t36 0"/>
          <path d="M90 258 q14 -4 28 0"/>
          <path d="M585 224 q14 -4 28 0"/>
        </g>

        <!-- North Mainland & Kowloon Paper-Cut Landmass -->
        <path d="M26 0 H794 V166 Q730 198 630 192 Q545 212 455 196 Q380 218 286 202 Q198 228 110 226 Q52 224 26 196 Z"
          fill="#d9e5cf" stroke="#5d6e58" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M26 0 H794 V154 Q730 186 630 180 Q545 200 455 184 Q380 206 286 190 Q198 216 110 214 Q52 212 26 184 Z"
          fill="#e7efe0"/>

        <!-- Gentle pastel hills & subtle dashed border line for Shenzhen/Lo Wu -->
        <path d="M68 78 Q128 24 190 78" fill="#cde0c2" stroke="#6c8266" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M620 82 Q682 28 746 82" fill="#cde0c2" stroke="#6c8266" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M210 66 Q410 46 610 66" stroke="#a68a6e" stroke-width="1.4" stroke-dasharray="5 6" fill="none" opacity="0.6"/>
        <text x="64" y="26" text-anchor="start" font-size="11.5" fill="#7c6c5a" font-family="ZCOOL KuaiLe, sans-serif" letter-spacing="1.5">↑ 北 · 深圳方向</text>

        <!-- Tiny delicate East Rail track hint from Lo Wu down to Kowloon -->
        <path d="M410 80 C385 118, 326 138, 298 174" stroke="#8f725c" stroke-width="2.2" stroke-dasharray="4 5" fill="none" opacity="0.5"/>
        <path d="M298 174 Q420 198 526 184" stroke="#8f725c" stroke-width="2" stroke-dasharray="4 5" fill="none" opacity="0.4"/>

        <!-- Hong Kong Island South Paper-Cut Landmass -->
        <path d="M110 384 Q108 292 178 276 Q290 256 420 264 Q560 258 670 278 Q738 296 734 384 Z"
          fill="#d9e5cf" stroke="#5d6e58" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M118 384 Q118 298 184 282 Q292 264 420 272 Q558 266 664 284 Q726 300 726 384 Z"
          fill="#e7efe0"/>
        <!-- Soft decorative park hill mounds on HKI corners -->
        <path d="M138 370 Q176 332 214 370" fill="#cde0c2" stroke="#6c8266" stroke-width="1.3" opacity="0.8"/>
        <path d="M620 370 Q664 334 708 370" fill="#cde0c2" stroke="#6c8266" stroke-width="1.3" opacity="0.8"/>

        <!-- Decorative subtle Star Ferry dashed channel hint -->
        <path d="M266 266 Q388 228 486 210" stroke="rgba(82,118,136,0.45)" stroke-width="1.6" stroke-dasharray="4 5" fill="none"/>

        <!-- Tiny flat illustrated pine trees sprinkled cleanly in open corners -->
        ${[[166,112],[214,126],[596,118],[652,130],[68,162],[742,158],[154,328],[690,334],[498,354],[312,356]].map(([tx,ty]) => `
          <g transform="translate(${tx},${ty})" opacity="0.72">
            <rect x="-1.5" y="4" width="3" height="5" fill="#8b694a"/>
            <path d="M0 -10 L8 5 H-8 Z" fill="#7da384" stroke="#4f6452" stroke-width="1.2" stroke-linejoin="round"/>
          </g>`).join("")}

        <!-- Harbour label -->
        <text x="410" y="242" text-anchor="middle" font-size="13" fill="rgba(68,104,118,0.62)" font-family="ZCOOL KuaiLe, sans-serif" letter-spacing="5">维 多 利 亚 港</text>

        <!-- Dynamic RPG stepping-stone route path layer! -->
        <g id="rpgRouteSvg"></g>

        <!-- Subtle cream paper plaza pads under each hub -->
        ${HUBS.map((h) => `
          <g class="rpg-pad ${h.fixed ? "fixed" : ""}" data-pad="${h.id}">
            <ellipse cx="${h.x}" cy="${h.y + 8}" rx="${h.fixed ? 34 : 30}" ry="13" fill="${h.fixed ? "#fdeee7" : "#fbf5e6"}" stroke="${h.fixed ? "#b95c4e" : "#6c7b67"}" stroke-width="1.8" stroke-dasharray="4 3"/>
          </g>`).join("")}
      </svg>`;
  }

  let initialized = false;
  let state = {
    mode: "auto",
    routeSeq: [],
    playing: false,
    playTimer: null,
    playIdx: 0,
    currentHub: "cwb",
    tutorialSeen: false,
  };

  let hostEl = null;

  function getActiveMode() {
    if (state.mode === "A" || state.mode === "B" || state.mode === "free") return state.mode;
    const picked = window.__hkPickedIds ? window.__hkPickedIds() : [];
    return picked.length > 0 ? "free" : "A";
  }

  function legCurve(a, b, idx, isReturn) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    // Gently bow outward so return legs & harbour loops NEVER crowd each other!
    let bend = isReturn ? 24 : (idx % 2 === 0 ? -24 : 26);
    if (a.id === "luohu" && b.id === "cwb") bend = -175; // sweeping east-coast express arc clear of TST!
    if (a.id === "tst" && b.id === "luohu") bend = -18;    // clean north-center return along East Rail!
    const cx = mx - (dy / len) * bend;
    const cy = my + (dx / len) * bend;
    return `M ${a.x} ${a.y + 6} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x} ${b.y + 6}`;
  }

  function rebuildRoute() {
    if (!hostEl) return;
    const picked = window.__hkPickedIds ? window.__hkPickedIds() : [];
    const pickedSet = new Set(picked);
    const active = getActiveMode();
    state.routeSeq = active === "free" ? computeFreeRoute(picked) : PRESET_ROUTES[active];

    const routeSvg = hostEl.querySelector("#rpgRouteSvg");
    const routeColor = active === "free" ? "#cf6454" : active === "B" ? "#5a8ca6" : "#d69e3d";
    let pathsHtml = "";

    for (let i = 0; i < state.routeSeq.length - 1; i++) {
      const a = hubById[state.routeSeq[i]];
      const b = hubById[state.routeSeq[i + 1]];
      const isReturn = i === state.routeSeq.length - 2;
      const crossHarbour = (a.y < 210 && b.y > 260) || (a.y > 260 && b.y < 210);
      const d = legCurve(a, b, i, isReturn);
      const col = crossHarbour && active === "B" ? "#4e8ca4" : isReturn ? "#b9574a" : routeColor;
      pathsHtml += `
        <path d="${d}" fill="none" stroke="rgba(255,250,240,0.9)" stroke-width="8.5" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="${col}" stroke-width="3.4" stroke-dasharray="${isReturn ? "5 7" : "7 6"}" stroke-linecap="round" class="rpg-dash"/>`;
    }

    // Numbered stepping-stone step order pills rendered in HTML above standee shoulders (100% unoccluded!)
    const uniqueStops = state.routeSeq.slice(0, -1);
    routeSvg.innerHTML = pathsHtml;

    const badgeLayer = hostEl.querySelector("#rpgBadges");
    if (badgeLayer) {
      badgeLayer.innerHTML = uniqueStops.map((hid, idx) => {
        const h = hubById[hid];
        const bx = ((h.x - h.sw * 0.44) / BOARD_W) * 100;
        const by = ((h.y - h.sh * 0.72) / BOARD_H) * 100;
        const isAnchor = idx === 0 || hid === "mongkok" || hid === "cwb";
        return `<span class="rpg-step-badge ${isAnchor ? "anchor" : ""}" style="left:${bx.toFixed(2)}%;top:${by.toFixed(2)}%;">${idx + 1}</span>`;
      }).join("");
    }

    // Highlight active/picked standees on the board!
    hostEl.querySelectorAll(".rpg-standee").forEach((el) => {
      const hid = el.dataset.hub;
      const h = hubById[hid];
      const inRoute = state.routeSeq.includes(hid);
      const hasPick = h.items.some((id) => pickedSet.has(id));
      el.classList.toggle("in-route", inRoute || h.fixed);
      el.classList.toggle("has-pick", hasPick);
    });

    // Update mode tabs & summary strip
    hostEl.querySelectorAll("[data-rpg-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.rpgMode === active);
    });
    const seqNames = uniqueStops.map((id, i) => `${i + 1}.${hubById[id].label.split(" ")[0]}`).join(" → ");
    const st = hostEl.querySelector("#rpgStatus");
    if (st) st.textContent = `${seqNames} → 罗湖`;

    const warn = hostEl.querySelector("#rpgWarn");
    if (warn) {
      const hasWest = state.routeSeq.includes("westk");
      warn.textContent = hasWest ? "含西九 · 留意 22:25 返程" : "22:25 尖东进闸返罗湖";
      warn.classList.toggle("hot", hasWest);
    }
  }

  function movePawnsTo(hubId, showSpeech = true) {
    if (!hostEl) return;
    const h = hubById[hubId];
    if (!h) return;
    state.currentHub = hubId;
    const nodes = hostEl.querySelectorAll(".rpg-pawn");
    nodes.forEach((p, idx) => {
      const meta = PAWNS_META[idx];
      const px = ((h.x + meta.dx) / BOARD_W) * 100;
      const py = (Math.min(BOARD_H - 6, h.y + meta.dy) / BOARD_H) * 100;
      setTimeout(() => {
        p.style.left = `${px.toFixed(2)}%`;
        p.style.top = `${py.toFixed(2)}%`;
        p.classList.remove("hopping");
        void p.offsetWidth;
        p.classList.add("hopping");
      }, idx * 75);
    });

    const bubble = hostEl.querySelector("#rpgBubble");
    if (bubble && showSpeech) {
      bubble.textContent = h.say;
      if (hubId === "luohu") {
        // Place neatly to the right of Lo Wu gate so it never clips the top red flag!
        bubble.style.left = `${((h.x + 128) / BOARD_W) * 100}%`;
        bubble.style.top = `${((h.y - 18) / BOARD_H) * 100}%`;
      } else {
        bubble.style.left = `${(h.x / BOARD_W) * 100}%`;
        bubble.style.top = `${Math.max(10, (h.y - 68) / BOARD_H * 100)}%`;
      }
      bubble.classList.add("show");
      clearTimeout(movePawnsTo._t);
      movePawnsTo._t = setTimeout(() => bubble.classList.remove("show"), 2600);
    }
  }

  function placePawnsSplitInitial() {
    if (!hostEl) return;
    const luohu = hubById.luohu;
    const cwb = hubById.cwb;
    hostEl.querySelectorAll(".rpg-pawn").forEach((p, idx) => {
      const meta = PAWNS_META[idx];
      const base = meta.isLocal ? cwb : luohu;
      p.style.left = `${((base.x + meta.dx) / BOARD_W) * 100}%`;
      p.style.top = `${(Math.min(BOARD_H - 6, base.y + meta.dy) / BOARD_H) * 100}%`;
    });
  }

  // Tiny matte hand-drawn SVG icons at the end of each spot title (no emojis!)
  const ITEM_ICON = {
    xmas: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 2.5 L15.5 10.2 H4.5 Z" fill="#6b9676" stroke="#453f39" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 6.8 L16.8 15 H3.2 Z" fill="#4f7c60" stroke="#453f39" stroke-width="1.3" stroke-linejoin="round"/><rect x="8.5" y="15" width="3" height="3" rx="0.6" fill="#8b694a" stroke="#453f39" stroke-width="1.1"/><circle cx="10" cy="2.2" r="1.4" fill="#ecc064"/></svg>`,
    sweet: `<svg viewBox="0 0 20 20" fill="none"><rect x="3.5" y="10.8" width="13" height="5.4" rx="1.4" fill="#f7ebd5" stroke="#453f39" stroke-width="1.3"/><path d="M4 11 C5 7.4 15 7.4 16 11 Z" fill="#ecc981" stroke="#453f39" stroke-width="1.3"/><circle cx="10" cy="6.2" r="2" fill="#cb6355" stroke="#453f39" stroke-width="1.1"/></svg>`,
    savory: `<svg viewBox="0 0 20 20" fill="none"><path d="M3 10.5 H17 A7 6.5 0 0 1 3 10.5 Z" fill="#d9e3da" stroke="#453f39" stroke-width="1.3"/><path d="M6.5 8.5 Q7.5 6.2 6.5 4.5 M10 8.2 Q11 5.8 10 4.2 M13.5 8.5 Q14.5 6.2 13.5 4.5" stroke="#c96858" stroke-width="1.3" stroke-linecap="round"/></svg>`,
    market: `<svg viewBox="0 0 20 20" fill="none"><path d="M2.8 16 L10 4.2 L17.2 16 Z" fill="#fbf2e2" stroke="#453f39" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 4.2 L6.8 16 H13.2 Z" fill="#d37a69" stroke="#453f39" stroke-width="1.1"/></svg>`,
  };
  function itemMiniIcon(it) {
    if (it.kind === "xmas") return (it.moods || []).includes("market") ? ITEM_ICON.market : ITEM_ICON.xmas;
    return (it.moods || []).includes("savory") ? ITEM_ICON.savory : ITEM_ICON.sweet;
  }

  let hoverHideT = null;
  function showHoverCard(itemId, rowEl, hubId) {
    clearTimeout(hoverHideT);
    const card = hostEl?.querySelector("#rpgHoverCard");
    const pv = hostEl?.querySelector("#rpgPreview");
    const it = window.__hkItemById ? window.__hkItemById(itemId) : null;
    if (!card || !pv || !it) return;
    card.innerHTML = `
      <div class="rhc-photo">
        ${it.photo ? `<img src="${it.photo}" alt="${it.title}" />` : ""}
        ${it.cred ? `<span class="rhc-cred">${it.cred}</span>` : ""}
      </div>
      <div class="rhc-body">
        <div class="rhc-title"><span>${it.title}</span><i class="rpg-pi-ico">${itemMiniIcon(it)}</i></div>
        <div class="rhc-meta">${it.whereShort} · ${it.timeShort}</div>
        <div class="rhc-hook">${it.hook}</div>
      </div>
    `;
    card.classList.add("open");
    hostEl.querySelectorAll(".rpg-pi.is-hover").forEach((el) => el.classList.remove("is-hover"));
    rowEl?.classList.add("is-hover");

    // Position neatly beside the open preview slip (never overlapping or clipping off board!)
    const hW = hostEl.clientWidth || 850;
    const hH = hostEl.clientHeight || 490;
    const cW = card.offsetWidth || 236;
    const cH = card.offsetHeight || 256;
    const pLeft = pv.offsetLeft;
    const pW = pv.offsetWidth || 252;
    const rowRect = rowEl ? (pv.offsetTop + rowEl.offsetTop - pv.scrollTop) : pv.offsetTop;

    // Prefer left side if preview sits near right half; else right side!
    let cx = pLeft + pW + 12 + cW <= hW - 10 ? pLeft + pW + 12 : pLeft - cW - 12;
    if (cx < 12) cx = Math.min(hW - cW - 12, Math.max(12, pLeft + pW - cW * 0.45));
    let cy = rowRect - 36;
    cy = Math.max(46, Math.min(hH - cH - 48, cy));
    card.style.left = `${Math.round(cx)}px`;
    card.style.top = `${Math.round(cy)}px`;
  }
  function hideHoverCard(immediate = false) {
    clearTimeout(hoverHideT);
    const doHide = () => {
      hostEl?.querySelector("#rpgHoverCard")?.classList.remove("open");
      hostEl?.querySelectorAll(".rpg-pi.is-hover").forEach((el) => el.classList.remove("is-hover"));
    };
    if (immediate) doHide();
    else hoverHideT = setTimeout(doHide, 110);
  }

  let previewHideT = null;
  function scheduleClosePanels(ms = 220) {
    clearTimeout(previewHideT);
    previewHideT = setTimeout(() => {
      hideHoverCard(true);
      hostEl?.querySelector("#rpgPreview")?.classList.remove("open");
    }, ms);
  }
  function cancelClosePanels() {
    clearTimeout(previewHideT);
    clearTimeout(hoverHideT);
  }

  function openPreview(hubId) {
    cancelClosePanels();
    hideHoverCard(true);
    const h = hubById[hubId];
    const box = hostEl?.querySelector("#rpgPreview");
    if (!h || !box) return;
    const picked = new Set(window.__hkPickedIds ? window.__hkPickedIds() : []);
    const useGrid = h.items.length > 5;
    box.classList.toggle("wide", useGrid);
    const itemsHtml = h.items.length
      ? h.items.map((id) => {
          const it = window.__hkItemById ? window.__hkItemById(id) : null;
          if (!it) return "";
          const on = picked.has(id);
          return `
            <div class="rpg-pi ${on ? "is-picked" : ""}" data-rpg-hover="${id}" tabindex="0" role="button" aria-label="悬停预览「${it.title}」">
              <span class="rpg-pi-name">${on ? `<i class="rpg-dot" aria-hidden="true"></i>` : ""}${it.title}</span>
              <span class="rpg-pi-ico" aria-hidden="true">${itemMiniIcon(it)}</span>
            </div>`;
        }).join("")
      : `<div class="rpg-pi-empty">固定起点 · 过关搭东铁直达</div>`;

    box.innerHTML = `
      <div class="rpg-phead">
        <div>
          <h4>${h.label}</h4>
          <div class="rpg-pdesc">${h.items.length ? `${h.desc} · 悬停预览照片` : h.desc}</div>
        </div>
        <button class="rpg-pclose" id="rpgPClose" type="button" aria-label="收起">×</button>
      </div>
      <div class="rpg-plist ${useGrid ? "cols-2" : ""}">${itemsHtml}</div>
    `;
    box.classList.add("open");
    // Position dynamically right next to the clicked standee, clamped safely inside .gm-host!
    const board = hostEl.querySelector("#rpgBoard");
    if (board) {
      const bW = board.offsetWidth || 820;
      const bH = board.offsetHeight || 390;
      const hW = hostEl.clientWidth || 850;
      const hH = hostEl.clientHeight || 490;
      const hx = board.offsetLeft + (h.x / BOARD_W) * bW;
      const hy = board.offsetTop + (h.y / BOARD_H) * bH;
      const pw = box.offsetWidth || (useGrid ? 344 : 244);
      const ph = box.offsetHeight || 210;
      const gap = Math.max(46, h.sw * 0.62);
      let px = h.x > BOARD_W * 0.5 ? hx - pw - gap : hx + gap;
      let py = hy - ph * 0.54;
      px = Math.max(14, Math.min(hW - pw - 14, px));
      py = Math.max(48, Math.min(hH - ph - 52, py));
      box.style.right = "auto";
      box.style.left = `${Math.round(px)}px`;
      box.style.top = `${Math.round(py)}px`;
    }
    box.querySelector("#rpgPClose").addEventListener("click", (e) => {
      e.stopPropagation();
      cancelClosePanels();
      hideHoverCard(true);
      box.classList.remove("open");
    });
    box.onmouseenter = () => cancelClosePanels();
    box.onmouseleave = () => { hideHoverCard(false); scheduleClosePanels(240); };
    box.querySelectorAll("[data-rpg-hover]").forEach((row) => {
      const id = row.dataset.rpgHover;
      row.addEventListener("mouseenter", () => showHoverCard(id, row, hubId));
      row.addEventListener("focus", () => showHoverCard(id, row, hubId));
      row.addEventListener("click", (e) => { e.stopPropagation(); showHoverCard(id, row, hubId); });
    });
    if (!state.tutorialSeen) {
      state.tutorialSeen = true;
      const tip = hostEl.querySelector("#rpgTutorial");
      if (tip) tip.querySelector("span").textContent = "鼠标悬停点位直接看照片 · 不用翻页";
    }
  }

  function stopPlay() {
    state.playing = false;
    clearInterval(state.playTimer);
    hideHoverCard(true);
    const btn = hostEl?.querySelector("#rpgPlayBtn");
    if (btn) btn.innerHTML = `${PLAY_ICON}走一遍`;
  }

  function startPlay() {
    stopPlay();
    state.playing = true;
    state.playIdx = 0;
    hostEl.querySelector("#rpgPlayBtn").innerHTML = `${PAUSE_ICON}暂停`;
    hostEl.querySelector("#rpgPreview")?.classList.remove("open");
    movePawnsTo(state.routeSeq[0], true);
    state.playTimer = setInterval(() => {
      state.playIdx++;
      if (state.playIdx >= state.routeSeq.length) {
        stopPlay();
        return;
      }
      movePawnsTo(state.routeSeq[state.playIdx], true);
    }, 1700);
  }

  function initDom() {
    hostEl = document.getElementById("gameMapHost");
    if (!hostEl || initialized) return;
    initialized = true;

    const standeesHtml = HUBS.map((h) => `
      <button type="button" class="rpg-standee ${h.fixed ? "fixed" : ""}" data-hub="${h.id}"
        style="--hx:${(h.x / BOARD_W * 100).toFixed(2)}%;--hy:${(h.y / BOARD_H * 100).toFixed(2)}%;--sw:${h.sw}px;--sh:${h.sh}px;">
        <span class="rpg-cardboard">${h.standee}</span>
        <span class="rpg-tag ${h.fixed ? "fixed" : ""}">${h.label}</span>
      </button>`).join("");

    const pawnsHtml = PAWNS_META.map((m, i) => `
      <span class="rpg-pawn" data-p="${i}" style="--pd:${m.delay};" aria-hidden="true">
        <i class="pawn-shadow"></i>
        <span class="pawn-body">${pawnSvg(m.color, m.hat, m.scarf)}</span>
      </span>`).join("");

    hostEl.innerHTML = `
      <div class="rpg-topbar">
        <div class="rpg-modes">
          <button class="rpg-chip" data-rpg-mode="free" type="button">自由路线</button>
          <button class="rpg-chip" data-rpg-mode="A" type="button">参考 A · 省腿</button>
          <button class="rpg-chip" data-rpg-mode="B" type="button">参考 B · 双核</button>
        </div>
        <button class="rpg-tutorial" id="rpgTutorial" type="button"><span>悬停折纸立牌看各区 · 悬停点位直接看照片</span><em>×</em></button>
      </div>
      <div class="rpg-board" id="rpgBoard">
        ${boardSvg()}
        <!-- Gently gliding paper Star Ferry boat -->
        <div class="rpg-ferry" aria-hidden="true">
          <svg viewBox="0 0 46 28" fill="none"><path d="M5 18 H41 L37 25 H9 Z" fill="#4f8264" stroke="#453f39" stroke-width="1.6" stroke-linejoin="round"/><rect x="11" y="10" width="24" height="8" rx="1.5" fill="#fbf3e3" stroke="#453f39" stroke-width="1.5"/><rect x="19" y="5" width="7" height="5" rx="1" fill="#e9c46c" stroke="#453f39" stroke-width="1.4"/></svg>
        </div>
        <div class="rpg-standees">${standeesHtml}</div>
        <div class="rpg-pawns">${pawnsHtml}</div>
        <div class="rpg-badges" id="rpgBadges"></div>
        <div class="rpg-bubble" id="rpgBubble"></div>
      </div>
      <div class="rpg-bottom">
        <button class="wax-btn red rpg-play" id="rpgPlayBtn" type="button">${PLAY_ICON}走一遍</button>
        <div class="rpg-status" id="rpgStatus"></div>
        <div class="rpg-warn" id="rpgWarn">22:25 尖东进闸返罗湖</div>
        <button class="rpg-chip" id="rpgCopyBtn" type="button">复制路线</button>
      </div>
      <div class="rpg-preview" id="rpgPreview"></div>
      <div class="rpg-hover-card" id="rpgHoverCard"></div>
    `;

    hostEl.querySelectorAll("[data-rpg-mode]").forEach((b) => {
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        stopPlay();
        state.mode = b.dataset.rpgMode;
        rebuildRoute();
        movePawnsTo(state.routeSeq[1] || "cwb", true);
      });
    });
    hostEl.querySelectorAll(".rpg-standee").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        if (state.playing) return;
        cancelClosePanels();
        openPreview(el.dataset.hub);
      });
      el.addEventListener("mouseleave", () => scheduleClosePanels(240));
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        stopPlay();
        movePawnsTo(el.dataset.hub, false);
        openPreview(el.dataset.hub);
      });
    });
    hostEl.querySelector("#rpgBoard").addEventListener("click", (e) => {
      if (!e.target.closest(".rpg-standee, .rpg-preview, .rpg-hover-card")) {
        cancelClosePanels();
        hideHoverCard(true);
        hostEl.querySelector("#rpgPreview")?.classList.remove("open");
      }
    });
    const hcEl = hostEl.querySelector("#rpgHoverCard");
    if (hcEl) {
      hcEl.addEventListener("mouseenter", () => cancelClosePanels());
      hcEl.addEventListener("mouseleave", () => { hideHoverCard(false); scheduleClosePanels(240); });
    }
    hostEl.querySelector("#rpgTutorial").addEventListener("click", (e) => {
      e.stopPropagation();
      e.currentTarget.style.display = "none";
    });
    hostEl.querySelector("#rpgPlayBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.playing) stopPlay(); else startPlay();
    });
    hostEl.querySelector("#rpgCopyBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      const names = state.routeSeq.map((id) => hubById[id].label.split(" ")[0]).join(" → ");
      navigator.clipboard?.writeText(`12.26 香港圣诞路线\n${names}\n22:25 尖东进闸返罗湖`);
      window.__hkToast?.("路线已复制");
    });

    placePawnsSplitInitial();
    rebuildRoute();
  }

  window.GameMap3D = {
    init: initDom,
    sync() { if (initialized) rebuildRoute(); },
  };
})();
