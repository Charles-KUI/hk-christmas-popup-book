// 13 Bespoke Multi-Plane Origami Pop-Up Dioramas — every spread has its OWN layered
// background curtains / glowing fairy-light festoons / architectural side wings / awning eaves
// individually matched to its hand-painted watercolor artwork (zero tape, zero cookie-cutter repeats!).
(() => {
  // ===== LAYER 1B: Multi-Plane Lifted Background Curtains, Festoon Lights & Eave Flaps =====
  const LAYERS = {
    // Spread 2: Twin warm Edison bulb festoon lifted slightly above stage_02's wire
    //           + left terracotta rooftop chimney wing + right mint-sage scalloped awning shadow lip
    s2_festoon: () => `
      <svg viewBox="0 0 880 185" fill="none" preserveAspectRatio="none">
        <path d="M-8 66 Q102 108 228 12 Q348 118 468 128 Q610 132 678 86 Q764 134 888 112" stroke="#5b432f" stroke-width="2" fill="none" opacity="0.62"/>
        ${[
          [32,79],[80,82],[132,70],[182,46],[228,15],[270,52],[320,86],[368,108],[416,120],[468,128],
          [522,126],[576,118],[632,102],[694,104],[756,122],[824,120],
        ].map(([x, y], i) => `
          <circle class="edison-halo" style="animation-delay:${(-i*0.35).toFixed(2)}s" cx="${x}" cy="${y+7}" r="14" fill="#ffe090" opacity="0.52"/>
          <rect x="${x-2.2}" y="${y}" width="4.4" height="4.5" rx="1" fill="#70543a"/>
          <circle cx="${x}" cy="${y+7}" r="4.6" fill="#fff6d4" stroke="#d8a852" stroke-width="0.9"/>
        `).join("")}
      </svg>`,
    s2_side_left: () => `
      <svg viewBox="0 0 60 366" fill="none" preserveAspectRatio="none">
        <path d="M0 0 H48 L30 68 L40 144 L26 226 L38 298 L22 366 H0 Z" fill="#4f5460" stroke="#f7f0e0" stroke-width="2"/>
        <rect x="7" y="46" width="14" height="22" rx="2" fill="#f7e3a8" opacity="0.72"/>
        <rect x="7" y="146" width="13" height="20" rx="2" fill="#f7e3a8" opacity="0.58"/>
        <rect x="7" y="246" width="14" height="22" rx="2" fill="#f7e3a8" opacity="0.68"/>
      </svg>`,
    s2_eave_right: () => `
      <svg viewBox="0 0 420 52" fill="none" preserveAspectRatio="none">
        <defs><linearGradient id="s2eave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2c4438" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#2c4438" stop-opacity="0"/>
        </linearGradient></defs>
        <rect x="0" y="0" width="420" height="52" fill="url(#s2eave)"/>
      </svg>`,

    // Spread 3: Layered paper-cut misty starry cloud valance (top) + rear pine ridge + foreground snowbank!
    s3_cloud_valance: () => `
      <svg viewBox="0 0 880 86" fill="none" preserveAspectRatio="none">
        <path d="M0 0 H880 V28 Q820 56 762 32 Q694 64 624 30 Q548 58 474 26 Q408 58 336 28 Q262 62 192 28 Q118 58 56 30 Q24 44 0 34 Z" fill="#465e73" opacity="0.76"/>
        <path d="M0 0 H880 V18 Q814 42 748 20 Q676 46 604 18 Q528 40 448 16 Q368 42 288 18 Q214 44 140 20 Q68 44 0 22 Z" fill="#354b5e" stroke="#f4ebd8" stroke-width="1.4" opacity="0.86"/>
        <g stroke="#f5ecd6" stroke-width="1.2" opacity="0.78">
          <line x1="158" y1="22" x2="158" y2="54"/><polygon points="158,48 161,54 167,56 161,58 158,64 155,58 149,56 155,54" fill="#f5d57d"/>
          <line x1="726" y1="24" x2="726" y2="56"/><polygon points="726,50 729,56 735,58 729,60 726,66 723,60 717,58 723,56" fill="#f5d57d"/>
        </g>
      </svg>`,
    s3_fore_snow: () => `
      <svg viewBox="0 0 880 56" fill="none" preserveAspectRatio="none">
        <path d="M0 56 V28 Q110 8 230 28 Q350 42 440 22 Q540 4 660 28 Q770 42 880 22 V56 Z" fill="#efe6d4" stroke="#fcf9f0" stroke-width="2.2"/>
        <path d="M0 56 V36 Q130 22 280 38 Q440 50 580 34 Q730 20 880 36 V56 Z" fill="#f9f5eb"/>
      </svg>`,

    // Spread 4: Midnight shimmering hanging star drops (zero crossing double-wire!) + slim navy/gold piers
    s4_garland: () => `
      <svg viewBox="0 0 880 96" fill="none" preserveAspectRatio="none">
        ${[[110,44],[268,62],[392,38],[496,42],[622,60],[766,46]].map(([x, len], i) => `
          <line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#f2dca0" stroke-width="1.2" opacity="0.58"/>
          <circle class="edison-halo" style="animation-delay:${(-i*0.42).toFixed(2)}s" cx="${x}" cy="${len+4}" r="11" fill="#ffe18c" opacity="0.46"/>
          <polygon points="${x},${len-3} ${x+3},${len+3} ${x+8},${len+5} ${x+3},${len+7} ${x},${len+13} ${x-3},${len+7} ${x-8},${len+5} ${x-3},${len+3}" fill="#fff4d0"/>
        `).join("")}
      </svg>`,
    s4_pier_l: () => `
      <svg viewBox="0 0 42 480" fill="none">
        <path d="M0 0 H40 V54 Q18 110 18 240 V480 H0 Z" fill="#1e3144" stroke="#d8b566" stroke-width="1.8" opacity="0.92"/>
        <line x1="11" y1="0" x2="11" y2="480" stroke="#e4c57a" stroke-width="1" opacity="0.45" stroke-dasharray="6 5"/>
      </svg>`,
    s4_pier_r: () => `
      <svg viewBox="0 0 42 480" fill="none">
        <path d="M42 0 H2 V54 Q24 110 24 240 V480 H42 Z" fill="#1e3144" stroke="#d8b566" stroke-width="1.8" opacity="0.92"/>
        <line x1="31" y1="0" x2="31" y2="480" stroke="#e4c57a" stroke-width="1" opacity="0.45" stroke-dasharray="6 5"/>
      </svg>`,

    // Spread 5: TRUE 3D pleated crimson velvet theater curtains & tasseled gold valance!
    s5_velvet_theater: () => `
      <svg viewBox="0 0 880 460" fill="none" preserveAspectRatio="none">
        <defs>
          <linearGradient id="velL" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#6b1f19"/><stop offset="48%" stop-color="#9e362c"/><stop offset="100%" stop-color="#7c251d"/>
          </linearGradient>
          <linearGradient id="velV" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#75231b"/><stop offset="72%" stop-color="#9f372d"/><stop offset="100%" stop-color="#6c1f18"/>
          </linearGradient>
        </defs>
        <!-- Left & right gathered pleated stage drapes -->
        <path d="M0 0 H158 Q106 108 42 204 Q30 326 48 460 H0 Z" fill="url(#velL)" stroke="#e4c274" stroke-width="1.6"/>
        <path d="M880 0 H722 Q774 108 838 204 Q850 326 832 460 H880 Z" fill="url(#velL)" stroke="#e4c274" stroke-width="1.6"/>
        <path d="M32 0 Q26 112 18 198 M76 0 Q60 98 28 196 M124 0 Q96 92 42 188" stroke="rgba(42,10,8,0.34)" stroke-width="3" fill="none"/>
        <path d="M848 0 Q854 112 862 198 M804 0 Q820 98 852 196 M756 0 Q784 92 838 188" stroke="rgba(42,10,8,0.34)" stroke-width="3" fill="none"/>
        <!-- Top scalloped gold-trimmed valance -->
        <path d="M0 0 H880 V26 Q770 58 660 28 Q550 58 440 28 Q330 58 220 28 Q110 58 0 28 Z" fill="url(#velV)" stroke="#e8c776" stroke-width="2.2"/>
        <!-- Suspended pearl light strand -->
        <path d="M138 38 Q440 94 742 38" stroke="#e9c87a" stroke-width="1.4" fill="none" stroke-dasharray="2 4" opacity="0.88"/>
        ${[190,260,330,400,480,550,620,690].map((x, i) => {
          const u = (x - 138) / 604;
          const y = 38 + Math.sin(u * Math.PI) * 28;
          return `<circle class="edison-halo" style="animation-delay:${(-i*0.4).toFixed(2)}s" cx="${x}" cy="${y}" r="8" fill="#ffe7a6" opacity="0.45"/>
                  <circle cx="${x}" cy="${y}" r="2.8" fill="#fffaf0"/>`;
        }).join("")}
        <!-- Gold tie-back tassels -->
        <circle cx="42" cy="204" r="5.5" fill="#e6c370" stroke="#5e2418" stroke-width="1.2"/>
        <path d="M42 209 L36 228 H48 Z" fill="#e6c370"/>
        <circle cx="838" cy="204" r="5.5" fill="#e6c370" stroke="#5e2418" stroke-width="1.2"/>
        <path d="M838 209 L832 228 H844 Z" fill="#e6c370"/>
      </svg>`,

    // Spread 6: Spruce pine garland valance + gentle glowing stars (no crossing extra wire!)
    s6_pine_valance: () => `
      <svg viewBox="0 0 880 68" fill="none" preserveAspectRatio="none">
        <path d="M0 0 H880 V18 Q760 48 640 20 Q520 46 440 22 Q360 46 240 20 Q120 48 0 18 Z" fill="#3a5948" stroke="#e5edd9" stroke-width="1.2" opacity="0.82"/>
        ${[138,298,582,742].map((x, i) => `
          <circle class="edison-halo" style="animation-delay:${(-i*0.55).toFixed(2)}s" cx="${x}" cy="${30}" r="10" fill="#ffe194" opacity="0.48"/>
          <circle cx="${x}" cy="${30}" r="3.2" fill="#fff7dc"/>
        `).join("")}
      </svg>`,
    s6_cloud_l: () => `
      <svg viewBox="0 0 92 48" fill="none">
        <path d="M0 40 H84 Q90 22 66 20 Q56 2 32 10 Q14 4 0 18 Z" fill="#cbbad0" stroke="#f5ecf0" stroke-width="1.5" opacity="0.78"/>
      </svg>`,
    s6_cloud_r: () => `
      <svg viewBox="0 0 92 48" fill="none">
        <path d="M92 40 H8 Q2 22 26 20 Q36 2 60 10 Q78 4 92 18 Z" fill="#cbbad0" stroke="#f5ecf0" stroke-width="1.5" opacity="0.78"/>
      </svg>`,

    // Spread 7: Hanging golden harbour lanterns (zero crossing double-wire!)
    s7_festoon: () => `
      <svg viewBox="0 0 880 92" fill="none" preserveAspectRatio="none">
        ${[[142,40],[312,56],[568,56],[738,40]].map(([x, len], i) => `
          <line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#f2dca0" stroke-width="1.2" opacity="0.55"/>
          <circle class="edison-halo" style="animation-delay:${(-i*0.5).toFixed(2)}s" cx="${x}" cy="${len+6}" r="12" fill="#ffe18c" opacity="0.46"/>
          <circle cx="${x}" cy="${len+6}" r="3.8" fill="#fff8da"/>
        `).join("")}
      </svg>`,
    s7_pier_l: () => `
      <svg viewBox="0 0 38 460" fill="none">
        <path d="M0 0 H34 V46 Q14 96 14 210 V460 H0 Z" fill="#2e4a5c" stroke="#e6d2a4" stroke-width="1.5" opacity="0.88"/>
      </svg>`,
    s7_pier_r: () => `
      <svg viewBox="0 0 38 460" fill="none">
        <path d="M38 0 H4 V46 Q24 96 24 210 V460 H38 Z" fill="#2e4a5c" stroke="#e6d2a4" stroke-width="1.5" opacity="0.88"/>
      </svg>`,

    // Spread 8: Translucent layered teal-gold aurora corners + slim champagne-gold stage side drapes
    s8_aurora_top: () => `
      <svg viewBox="0 0 880 100" fill="none" preserveAspectRatio="none">
        <defs><linearGradient id="aur8" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#5a9e96" stop-opacity="0.46"/>
          <stop offset="50%" stop-color="#e8cf86" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#5a9e96" stop-opacity="0.46"/>
        </linearGradient></defs>
        <path d="M0 0 H880 V24 Q720 68 560 18 Q440 0 320 18 Q160 68 0 24 Z" fill="url(#aur8)"/>
        <path d="M0 24 Q160 68 320 18 M560 18 Q720 68 880 24" stroke="#f6e6b8" stroke-width="1.4" opacity="0.58"/>
      </svg>`,
    s8_drape_l: () => `
      <svg viewBox="0 0 36 460" fill="none">
        <path d="M0 0 H34 Q14 140 16 260 L20 460 H0 Z" fill="#2a4756" stroke="#dfc175" stroke-width="1.5" opacity="0.9"/>
      </svg>`,
    s8_drape_r: () => `
      <svg viewBox="0 0 36 460" fill="none">
        <path d="M36 0 H2 Q22 140 20 260 L16 460 H36 Z" fill="#2a4756" stroke="#dfc175" stroke-width="1.5" opacity="0.9"/>
      </svg>`,

    // Spread 9: Left-only soft harbour star drops & subtle translucent hill crest (zero hard edge!)
    s9_left_lights: () => `
      <svg viewBox="0 0 440 86" fill="none" preserveAspectRatio="none">
        ${[[76,42],[182,58],[336,48]].map(([x, len], i) => `
          <line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#f2dca0" stroke-width="1.2" opacity="0.55"/>
          <circle class="edison-halo" style="animation-delay:${(-i*0.55).toFixed(2)}s" cx="${x}" cy="${len+4}" r="10" fill="#ffe194" opacity="0.46"/>
          <circle cx="${x}" cy="${len+4}" r="3.2" fill="#fff7da"/>
        `).join("")}
      </svg>`,
    s9_hill_left: () => `
      <svg viewBox="0 0 440 50" fill="none" preserveAspectRatio="none">
        <path d="M0 50 V34 Q96 14 218 30 Q332 42 440 22 V50 Z" fill="#3a6650" opacity="0.52"/>
        <path d="M0 34 Q96 14 218 30 Q332 42 440 22" stroke="#dce8d6" stroke-width="1.4" fill="none" opacity="0.58"/>
      </svg>`,

    // Spreads 10–14: Seamless awning drop-shadow lip + under-awning linen side drapes + soft lamp glows
    cafe_eave: (leftOnly = false) => `
      <svg viewBox="0 0 880 44" fill="none" preserveAspectRatio="none">
        <defs><linearGradient id="cfSh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3c2618" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#3c2618" stop-opacity="0"/>
        </linearGradient></defs>
        <rect x="0" y="0" width="${leftOnly ? 440 : 880}" height="44" fill="url(#cfSh)"/>
      </svg>`,
    cafe_drapes: (lColor = "#efe3cd", rColor = "#efe3cd", trim = "#b45948", leftOnly = false) => `
      <svg viewBox="0 0 880 306" fill="none" preserveAspectRatio="none">
        <path d="M0 0 H42 Q22 104 20 198 L30 306 H0 Z" fill="${lColor}" stroke="${trim}" stroke-width="1.6" opacity="0.92"/>
        <line x1="12" y1="0" x2="12" y2="306" stroke="${trim}" stroke-width="1.1" opacity="0.38" stroke-dasharray="5 5"/>
        ${leftOnly ? "" : `
          <path d="M880 0 H838 Q858 104 860 198 L850 306 H880 Z" fill="${rColor}" stroke="${trim}" stroke-width="1.6" opacity="0.92"/>
          <line x1="868" y1="0" x2="868" y2="306" stroke="${trim}" stroke-width="1.1" opacity="0.38" stroke-dasharray="5 5"/>
        `}
      </svg>`,
    // Spread 6 (Full-Spread Observation Wheel + Alien Tree): soft wheel halo + bunting + flying paper UFO!
    s6_ferris_glow: () => `
      <svg viewBox="0 0 880 530" fill="none" preserveAspectRatio="none">
        <circle class="edison-halo" cx="196" cy="222" r="118" fill="#ffe6a4" opacity="0.34"/>
        <circle class="edison-halo" cx="196" cy="222" r="56" fill="#fff4cf" opacity="0.38"/>
      </svg>`,
    s6_bunting: () => `
      <svg viewBox="0 0 880 78" fill="none" preserveAspectRatio="none">
        <path d="M540 0 Q710 64 882 14" stroke="#f2dca4" stroke-width="1.5" fill="none" opacity="0.65"/>
        <polygon points="598,20 620,27 606,46" fill="#c95d4c" stroke="#f7ebd6" stroke-width="1.2"/>
        <polygon points="646,31 670,35 656,56" fill="#e6c46a" stroke="#f7ebd6" stroke-width="1.2"/>
        <polygon points="698,35 722,35 710,56" fill="#4f826b" stroke="#f7ebd6" stroke-width="1.2"/>
        <polygon points="750,33 774,29 764,51" fill="#c95d4c" stroke="#f7ebd6" stroke-width="1.2"/>
        <polygon points="802,26 826,20 818,42" fill="#e6c46a" stroke="#f7ebd6" stroke-width="1.2"/>
      </svg>`,
    cafe_lamps: (xs = [208, 672], y = 196) => `
      <svg viewBox="0 0 880 530" fill="none" preserveAspectRatio="none">
        ${xs.map((x, i) => `
          <circle class="edison-halo" style="animation-delay:${(-i*1.1).toFixed(2)}s" cx="${x}" cy="${y}" r="54" fill="#ffe194" opacity="0.28"/>
          <circle class="edison-halo" style="animation-delay:${(-i*1.1).toFixed(2)}s" cx="${x}" cy="${y}" r="22" fill="#fff4c8" opacity="0.36"/>
        `).join("")}
      </svg>`,
  };

  // Subtle palette-matched standing paper-cut wing accents
  const ACCENTS = {
    snow_pine_wing: () => `
      <svg viewBox="0 0 110 130" fill="none">
        <path d="M22 126 L46 58 L70 126 Z" fill="#5b7d69" stroke="#f7f0e0" stroke-width="2" stroke-linejoin="round"/>
        <path d="M52 126 L72 72 L92 126 Z" fill="#486655" stroke="#f7f0e0" stroke-width="2" stroke-linejoin="round"/>
        <path d="M46 58 L36 86 Q46 80 56 86 Z" fill="#f7f1e3"/>
        <path d="M72 72 L64 94 Q72 89 80 94 Z" fill="#f7f1e3"/>
      </svg>`,
    harbour_lighthouse: () => `
      <svg viewBox="0 0 70 126" fill="none">
        <path d="M18 118 L24 38 H46 L52 118 Z" fill="#f5eddc" stroke="#3c4654" stroke-width="2" stroke-linejoin="round"/>
        <rect x="21" y="60" width="28" height="12" fill="#c76454"/>
        <rect x="19" y="88" width="32" height="12" fill="#c76454"/>
        <rect x="26" y="24" width="18" height="14" rx="2" fill="#ffeca8" stroke="#3c4654" stroke-width="1.8"/>
        <path d="M22 24 L35 10 L48 24 Z" fill="#b95142" stroke="#f5eddc" stroke-width="1.8" stroke-linejoin="round"/>
        <circle class="lamp-halo" cx="35" cy="31" r="16" fill="#fce395" opacity="0.45"/>
      </svg>`,
    harbour_wave: () => `
      <svg viewBox="0 0 180 42" fill="none">
        <path d="M4 38 Q36 10 76 28 Q118 6 176 34 V40 H4 Z" fill="#527b85" stroke="#f7efde" stroke-width="1.8" opacity="0.9"/>
        <path d="M22 30 Q48 16 74 30 M106 28 Q134 14 162 30" stroke="#e9f2f0" stroke-width="1.6" stroke-linecap="round" opacity="0.72"/>
      </svg>`,
  };

  // Bespoke Hand-Cut Interactive Paper-Craft Ornaments (short pins anchored INSIDE page!)
  const ORN = {
    pinStar: `<svg viewBox="0 0 42 66" fill="none">
      <circle cx="21" cy="3.5" r="2.8" fill="#ecc462" stroke="#453f39" stroke-width="1.2"/>
      <line x1="21" y1="6" x2="21" y2="20" stroke="#f7ebd2" stroke-width="1.6" stroke-dasharray="2 2"/>
      <polygon points="21,16 26,30 40,35 26,40 21,54 16,40 2,35 16,30" fill="#f2cc6c" stroke="#453f39" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="21,23 24,32 32,35 24,38 21,47 18,38 10,35 18,32" fill="#fff2c4" opacity="0.82"/>
      <circle cx="21" cy="35" r="2.6" fill="#d36a5a"/>
    </svg>`,
    freeStar: `<svg viewBox="0 0 40 40" fill="none">
      <polygon points="20,2 25,15 38,20 25,25 20,38 15,25 2,20 15,15" fill="#f5d376" stroke="#453f39" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="20,9 23,17 31,20 23,23 20,31 17,23 9,20 17,17" fill="#fff6d6" opacity="0.85"/>
      <circle cx="20" cy="20" r="2.4" fill="#c95b4c"/>
    </svg>`,
    pinBell: `<svg viewBox="0 0 46 66" fill="none">
      <circle cx="23" cy="3.5" r="2.8" fill="#ecc462" stroke="#453f39" stroke-width="1.2"/>
      <line x1="23" y1="6" x2="23" y2="18" stroke="#f7ebd2" stroke-width="1.6"/>
      <path d="M11 44 Q11 18 23 18 Q35 18 35 44 L40 50 H6 Z" fill="#ecc462" stroke="#453f39" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M17 22 Q16 36 14 44" stroke="#fff6d4" stroke-width="2.2" stroke-linecap="round" opacity="0.78"/>
      <circle cx="23" cy="52" r="4.2" fill="#b44a3d" stroke="#453f39" stroke-width="1.6"/>
      <path d="M15 18 C9 10 16 6 23 14 C30 6 37 10 31 18 Z" fill="#c95b4c" stroke="#453f39" stroke-width="1.4"/>
    </svg>`,
    pinSnow: `<svg viewBox="0 0 42 54" fill="none">
      <circle cx="21" cy="3.5" r="2.6" fill="#ecc462" stroke="#453f39" stroke-width="1.1"/>
      <line x1="21" y1="6" x2="21" y2="16" stroke="rgba(255,250,238,0.88)" stroke-width="1.5" stroke-dasharray="2 2"/>
      <g transform="translate(21 33)" stroke="#fffaf0" stroke-width="2.3" stroke-linecap="round">
        <path d="M0 -15 V15 M-15 0 H15 M-10.5 -10.5 L10.5 10.5 M10.5 -10.5 L-10.5 10.5"/>
        <circle cx="0" cy="0" r="3.4" fill="#d8edf0" stroke="#453f39" stroke-width="1.2"/>
      </g>
    </svg>`,
    pinBow: `<svg viewBox="0 0 54 56" fill="none">
      <circle cx="27" cy="4" r="3" fill="#ecc462" stroke="#453f39" stroke-width="1.2"/>
      <path d="M27 20 C15 6 2 12 10 25 C15 33 24 25 27 20 Z" fill="#c94b42" stroke="#453f39" stroke-width="1.8"/>
      <path d="M27 20 C39 6 52 12 44 25 C39 33 30 25 27 20 Z" fill="#c94b42" stroke="#453f39" stroke-width="1.8"/>
      <path d="M23 24 L15 48 L23 43 L27 50 M31 24 L39 48 L31 43 L27 50" fill="#a83b32" stroke="#453f39" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="27" cy="20" r="4.6" fill="#ecc462" stroke="#453f39" stroke-width="1.5"/>
    </svg>`,
    freeNote: `<svg viewBox="0 0 42 46" fill="none">
      <path d="M14 34 V10 L34 5 V29" stroke="#f8e8c6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="9.5" cy="35" rx="6" ry="4.5" fill="#ecc462" stroke="#453f39" stroke-width="1.6"/>
      <ellipse cx="29.5" cy="30" rx="6" ry="4.5" fill="#d36a5a" stroke="#453f39" stroke-width="1.6"/>
    </svg>`,
    hangBalloon: `<svg viewBox="0 0 58 96" fill="none">
      <path d="M10 34 C10 6 48 6 48 34 C48 50 34 58 32 64 H26 C24 58 10 50 10 34 Z" fill="#f7eed9" stroke="#453f39" stroke-width="1.8"/>
      <path d="M29 10 C19 12 17 46 26 64 H32 C41 46 39 12 29 10 Z" fill="#c95b4c" stroke="#453f39" stroke-width="1.4"/>
      <path d="M29 10 V64" stroke="#ecc462" stroke-width="2"/>
      <path d="M24 64 L22 74 M34 64 L36 74" stroke="#453f39" stroke-width="1.5"/>
      <rect x="20" y="74" width="18" height="13" rx="2.5" fill="#9c724c" stroke="#453f39" stroke-width="1.7"/>
      <path d="M20 79 H38" stroke="#ecc462" stroke-width="1.5"/>
    </svg>`,
    hangPlane: `<svg viewBox="0 0 68 42" fill="none">
      <path d="M4 22 L62 6 L44 36 L30 24 Z" fill="#fbf4e6" stroke="#453f39" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M30 24 L62 6 L36 28 Z" fill="#e5d7be" stroke="#453f39" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M30 24 L36 28 L33 36 Z" fill="#c95b4c" stroke="#453f39" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M8 22 L2 25 M12 17 L6 16" stroke="#ecc462" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>
    </svg>`,
    propGift: (box = "#b94c40", rib = "#f1cf7a") => `<svg viewBox="0 0 58 62" fill="none">
      <g class="gift-lid">
        <rect x="6" y="16" width="46" height="12" rx="2.5" fill="${box}" stroke="#fbf3e3" stroke-width="2.2"/>
        <rect x="24" y="16" width="10" height="12" fill="${rib}"/>
        <path d="M29 16 C22 4 12 8 18 16 Z M29 16 C36 4 46 8 40 16 Z" fill="${rib}" stroke="#453f39" stroke-width="1.5"/>
      </g>
      <rect x="10" y="28" width="38" height="28" rx="2.5" fill="${box}" stroke="#fbf3e3" stroke-width="2.2"/>
      <rect x="24" y="28" width="10" height="28" fill="${rib}"/>
    </svg>`,
    propLamp: `<svg viewBox="0 0 46 96" fill="none">
      <circle class="lamp-halo" cx="23" cy="24" r="21" fill="#fce496" opacity="0.5"/>
      <path d="M18 90 H28 L25 84 H21 Z" fill="#4f565e" stroke="#fbf3e3" stroke-width="1.6"/>
      <rect x="21" y="34" width="4" height="50" rx="2" fill="#4f565e" stroke="#fbf3e3" stroke-width="1"/>
      <path d="M14 18 H32 L28 34 H18 Z" fill="#ffeaa8" stroke="#453f39" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M12 18 L23 8 L34 18 Z" fill="#4f565e" stroke="#fbf3e3" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="23" cy="25" r="4" fill="#fffaf0"/>
    </svg>`,
    propPine: `<svg viewBox="0 0 54 78" fill="none">
      <rect x="22" y="58" width="10" height="14" rx="2" fill="#7c5b3e" stroke="#fbf3e3" stroke-width="1.6"/>
      <path d="M27 28 L49 60 H5 Z" fill="#4d7a5c" stroke="#fbf3e3" stroke-width="2" stroke-linejoin="round"/>
      <path d="M27 12 L44 40 H10 Z" fill="#5e8c6c" stroke="#fbf3e3" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="27" cy="11" r="4.2" fill="#f3cd6e" stroke="#453f39" stroke-width="1.4"/>
      <circle cx="21" cy="33" r="2.6" fill="#d36a5a"/><circle cx="34" cy="48" r="2.8" fill="#f5de96"/>
    </svg>`,
    propLantern: `<svg viewBox="0 0 44 68" fill="none">
      <circle class="lamp-halo" cx="22" cy="36" r="19" fill="#fce192" opacity="0.5"/>
      <path d="M16 14 Q22 6 28 14" stroke="#f7ebd2" stroke-width="2" fill="none"/>
      <rect x="13" y="16" width="18" height="5" rx="1.5" fill="#8b3b30" stroke="#fbf3e3" stroke-width="1.4"/>
      <ellipse cx="22" cy="36" rx="13" ry="16" fill="#d96754" stroke="#fbf3e3" stroke-width="1.8"/>
      <ellipse cx="22" cy="36" rx="6" ry="14" fill="#fbe094" opacity="0.65"/>
      <rect x="14" y="50" width="16" height="5" rx="1.5" fill="#8b3b30" stroke="#fbf3e3" stroke-width="1.4"/>
      <path d="M22 55 V64" stroke="#ecc462" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
    propBoat: `<svg viewBox="0 0 64 50" fill="none">
      <path d="M32 6 V32" stroke="#453f39" stroke-width="2"/>
      <path d="M32 7 L52 30 H32 Z" fill="#fbf5e8" stroke="#453f39" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M32 11 L15 30 H32 Z" fill="#e8d8bd" stroke="#453f39" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M6 32 H58 L48 44 H16 Z" fill="#c96858" stroke="#fbf3e3" stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 46 Q32 41 54 46" stroke="rgba(255,252,244,0.8)" stroke-width="2" fill="none" stroke-linecap="round"/>
    </svg>`,
    propHolly: `<svg viewBox="0 0 62 40" fill="none">
      <path d="M31 20 Q18 6 4 14 Q14 32 31 24 Z" fill="#4f7b5d" stroke="#fbf3e3" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M31 20 Q44 6 58 14 Q48 32 31 24 Z" fill="#5e8d6b" stroke="#fbf3e3" stroke-width="1.8" stroke-linejoin="round"/>
      <circle cx="26" cy="22" r="4.5" fill="#c94f42" stroke="#453f39" stroke-width="1.4"/>
      <circle cx="36" cy="22" r="4.5" fill="#c94f42" stroke="#453f39" stroke-width="1.4"/>
      <circle cx="31" cy="15" r="4.5" fill="#d95f52" stroke="#453f39" stroke-width="1.4"/>
    </svg>`,
    propCup: `<svg viewBox="0 0 54 58" fill="none">
      <path d="M18 16 Q15 10 19 4 M27 14 Q24 8 28 2 M36 16 Q33 10 37 4" stroke="rgba(255,250,238,0.85)" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <path d="M40 26 C49 26 49 42 40 42" stroke="#fbf3e3" stroke-width="4" fill="none"/>
      <path d="M12 22 H42 L38 48 Q27 52 16 48 Z" fill="#c95b4c" stroke="#fbf3e3" stroke-width="2" stroke-linejoin="round"/>
      <ellipse cx="27" cy="22" rx="15" ry="4" fill="#704a32" stroke="#fbf3e3" stroke-width="1.4"/>
      <circle cx="24" cy="22" r="2.6" fill="#fffaf0"/><circle cx="31" cy="21" r="2.2" fill="#fffaf0"/>
    </svg>`,
    propSleigh: `<svg viewBox="0 0 72 46" fill="none">
      <path d="M6 38 Q12 42 22 40 H60 Q68 40 66 32" stroke="#c89e4e" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M18 36 V26 M52 36 V26" stroke="#c89e4e" stroke-width="2.6"/>
      <path d="M14 28 L12 14 Q24 14 28 20 H54 L60 12 Q64 20 56 28 Z" fill="#b94c40" stroke="#fbf3e3" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="34" cy="14" r="6" fill="#4f7b5d" stroke="#fbf3e3" stroke-width="1.4"/>
      <rect x="42" y="10" width="10" height="10" rx="1.5" fill="#f1cf7a" stroke="#453f39" stroke-width="1.2"/>
    </svg>`,
    propUFO: `<svg viewBox="0 0 68 44" fill="none">
      <path d="M24 22 L14 42 H54 L44 22 Z" fill="rgba(232,248,196,0.22)"/>
      <ellipse cx="34" cy="20" rx="14" ry="11" fill="#a8d5ba" stroke="#f7f1df" stroke-width="1.8"/>
      <ellipse cx="34" cy="22" rx="28" ry="8" fill="#5e7688" stroke="#f7f1df" stroke-width="2"/>
      <circle cx="20" cy="22" r="2.4" fill="#ffe894"/><circle cx="34" cy="24" r="2.4" fill="#f0826c"/><circle cx="48" cy="22" r="2.4" fill="#ffe894"/>
      <circle cx="30" cy="16" r="2.4" fill="#2c3e35"/><circle cx="38" cy="16" r="2.4" fill="#2c3e35"/>
    </svg>`,
    propCookie: `<svg viewBox="0 0 54 52" fill="none">
      <circle cx="27" cy="28" r="19" fill="#d9a166" stroke="#fbf3e3" stroke-width="2"/>
      <circle cx="27" cy="28" r="13" fill="#c78b4e" opacity="0.5"/>
      <circle cx="21" cy="23" r="2.8" fill="#5e3e28"/><circle cx="34" cy="25" r="2.6" fill="#5e3e28"/>
      <circle cx="26" cy="34" r="2.8" fill="#5e3e28"/><circle cx="32" cy="36" r="2" fill="#5e3e28"/>
      <path d="M22 10 L27 3 L32 10" stroke="#b94c40" stroke-width="2.6" stroke-linecap="round" fill="none"/>
    </svg>`,
  };

  // Every spread (2..14) is choreographed as its own multi-plane pop-up theater stage!
  const SCENE_DECOR = {
    2: {
      layers: [
        { svg: LAYERS.s2_festoon(), top: "0", left: "0", width: "100%", height: "185px", z: 10 },
        { svg: LAYERS.s2_side_left(), bottom: "74px", left: "0", width: "50px", height: "366px", z: 12 },
        { svg: LAYERS.s2_eave_right(), top: "84px", left: "53%", width: "47%", height: "52px", z: 11 },
      ],
      decor: [
        { type: "pinBell",  svg: ORN.pinBell,  lx: "47.5%", top: "108px", w: "34px", anim: "sway", sfx: "sleigh", fx: "gold", tip: "叮叮电车铃" },
        { type: "propLamp", svg: ORN.propLamp, lx: "5.2%",  by: "72px",   w: "38px", anim: "glow", sfx: "bell",   fx: "gold", toggleGlow: true, tip: "铜锣湾街灯" },
        { type: "propGift", svg: ORN.propGift("#b94c40", "#f1cf7a"), lx: "94.5%", by: "72px", w: "42px", anim: "bob", sfx: "happy", fx: "confetti", tip: "市集礼盒" },
      ],
    },
    3: {
      layers: [
        { svg: LAYERS.s3_cloud_valance(), top: "0", left: "0", width: "100%", height: "86px", z: 11 },
        { svg: LAYERS.s3_fore_snow(), bottom: "48px", left: "0", width: "100%", height: "38px", z: 14, kind: "ground" },
      ],
      wings: [
        { svg: ACCENTS.snow_pine_wing(), lx: "4.6%", bottom: "106px", w: "68px" },
      ],
      decor: [
        { type: "freeStar",   svg: ORN.freeStar,   lx: "91%",  top: "74px", w: "30px", anim: "float", sfx: "sparkle", fx: "snow", tip: "月下星芒" },
        { type: "propSleigh", svg: ORN.propSleigh, lx: "50%",  by: "76px",  w: "58px", anim: "rock",  sfx: "sleigh",  fx: "snow", tip: "雪橇出发" },
        { type: "propLamp",   svg: ORN.propLamp,   lx: "4.6%", by: "72px",  w: "36px", anim: "glow",  sfx: "bell",    fx: "gold", toggleGlow: true, tip: "点亮雪灯" },
        { type: "propGift",   svg: ORN.propGift("#4c795c", "#ecc462"), lx: "94.5%", by: "72px", w: "42px", anim: "bob", sfx: "happy", fx: "confetti", tip: "礼物弹窗" },
      ],
    },
    4: {
      layers: [
        { svg: LAYERS.s4_garland(), top: "0", left: "0", width: "100%", height: "120px", z: 10 },
        { svg: LAYERS.s4_pier_l(), top: "0", left: "0", width: "36px", height: "90%", z: 13 },
        { svg: LAYERS.s4_pier_r(), top: "0", right: "0", width: "36px", height: "90%", z: 13 },
      ],
      decor: [
        { type: "hangBalloon", svg: ORN.hangBalloon, lx: "34.5%", top: "78px", w: "38px", anim: "float", sfx: "magic",   fx: "stars", tip: "坐热气球" },
        { type: "pinStar",     svg: ORN.pinStar,     lx: "87%",   top: "52px", w: "30px", anim: "sway",  sfx: "bell",    fx: "gold",  tip: "北极星" },
        { type: "propPine",    svg: ORN.propPine,    lx: "4.8%",  by: "72px",  w: "36px", anim: "none",  sfx: "sparkle", fx: "snow",  tip: "抖雪花" },
        { type: "propLamp",    svg: ORN.propLamp,    lx: "94.5%", by: "72px",  w: "38px", anim: "glow",  sfx: "bell",    fx: "gold", toggleGlow: true, tip: "亮灯" },
      ],
    },
    5: {
      layers: [
        { svg: LAYERS.s5_velvet_theater(), top: "0", left: "0", width: "100%", height: "88%", z: 14 },
      ],
      decor: [
        { type: "hangPlane",   svg: ORN.hangPlane,   lx: "49%",  top: "78px", w: "54px", anim: "glide", sfx: "sparkle", fx: "stars", tip: "起飞啦" },
        { type: "propLantern", svg: ORN.propLantern, lx: "93.5%", by: "70px", w: "38px", anim: "sway",  sfx: "magic",   fx: "gold", toggleGlow: true, tip: "大馆红灯笼" },
        { type: "propGift",    svg: ORN.propGift("#b94c40", "#fbf3e3"), lx: "5.5%", by: "70px", w: "42px", anim: "bob", sfx: "happy", fx: "confetti", tip: "圣诞礼盒" },
      ],
    },
    // Spread 6: ★ Full-Spread Giant Panorama — Central Harbourfront Ferris Wheel & Alien Christmas Tree!
    6: {
      layers: [
        { svg: LAYERS.s6_ferris_glow(), top: "0", left: "0", width: "100%", height: "100%", z: 6, blend: "glow" },
        { svg: LAYERS.s6_bunting(), top: "0", left: "0", width: "100%", height: "78px", z: 11 },
      ],
      decor: [
        { type: "propUFO",     svg: ORN.propUFO,     lx: "59%",  top: "68px", w: "54px", anim: "glide", sfx: "magic",   fx: "stars", tip: "外星飞碟" },
        { type: "freeStar",    svg: ORN.freeStar,    lx: "36%",  top: "62px", w: "28px", anim: "float", sfx: "sparkle", fx: "gold",  tip: "海滨星光" },
        { type: "propLantern", svg: ORN.propLantern, lx: "5.2%", by: "72px",  w: "36px", anim: "sway",  sfx: "bell",    fx: "gold", toggleGlow: true, tip: "海滨灯笼" },
        { type: "propLantern", svg: ORN.propLantern, lx: "94.8%", by: "72px", w: "36px", anim: "sway",  sfx: "bell",    fx: "gold", toggleGlow: true, tip: "嘉年华灯笼" },
      ],
    },
    7: {
      layers: [
        { svg: LAYERS.s6_pine_valance(), top: "0", left: "0", width: "100%", height: "96px", z: 11 },
        { svg: LAYERS.s6_cloud_l(), top: "146px", left: "0", width: "86px", z: 9 },
        { svg: LAYERS.s6_cloud_r(), top: "152px", right: "0", width: "86px", z: 9 },
      ],
      decor: [
        { type: "pinBow",    svg: ORN.pinBow,   lx: "50%",   top: "58px", w: "38px", anim: "sway", sfx: "bell",   fx: "hearts", tip: "蝴蝶结" },
        { type: "freeStar",  svg: ORN.freeStar, lx: "90%",   top: "72px", w: "28px", anim: "float", sfx: "magic", fx: "gold",   tip: "粉紫星光" },
        { type: "propGift",  svg: ORN.propGift("#8cb0c2", "#f6ebd4"), lx: "5.2%", by: "72px", w: "40px", anim: "bob", sfx: "happy", fx: "confetti", tip: "拆礼物" },
        { type: "propHolly", svg: ORN.propHolly, lx: "94.5%", by: "78px", w: "40px", anim: "none", sfx: "sleigh", fx: "holly", tip: "冬青果" },
      ],
    },
    8: {
      layers: [
        { svg: LAYERS.s7_festoon(), top: "0", left: "0", width: "100%", height: "112px", z: 10 },
        { svg: LAYERS.s7_pier_l(), top: "0", left: "0", width: "32px", height: "88%", z: 12 },
        { svg: LAYERS.s7_pier_r(), top: "0", right: "0", width: "32px", height: "88%", z: 12 },
      ],
      wings: [
        { svg: ACCENTS.harbour_lighthouse(), lx: "4.6%", bottom: "110px", w: "44px" },
      ],
      decor: [
        { type: "pinBell",  svg: ORN.pinBell,  lx: "50%",  top: "78px", w: "34px", anim: "sway",  sfx: "sleigh",  fx: "gold",  tip: "摇铃铛" },
        { type: "freeNote", svg: ORN.freeNote, lx: "92%",  top: "72px", w: "32px", anim: "float", sfx: "magic",   fx: "stars", tip: "点唱机旋律" },
        { type: "propPine", svg: ORN.propPine, lx: "94.5%", by: "72px", w: "38px", anim: "none",  sfx: "sparkle", fx: "snow",  tip: "小雪松" },
      ],
    },
    9: {
      layers: [
        { svg: LAYERS.s8_aurora_top(), top: "0", left: "0", width: "100%", height: "100px", z: 9 },
        { svg: LAYERS.s8_drape_l(), top: "0", left: "0", width: "30px", height: "86%", z: 12 },
        { svg: LAYERS.s8_drape_r(), top: "0", right: "0", width: "30px", height: "86%", z: 12 },
      ],
      wings: [
        { svg: ACCENTS.harbour_wave(), lx: "51.5%", bottom: "108px", w: "110px" },
      ],
      decor: [
        { type: "freeStar", svg: ORN.freeStar, lx: "50%",   top: "52px", w: "28px", anim: "float", sfx: "bell",    fx: "gold",  tip: "金色星光" },
        { type: "freeNote", svg: ORN.freeNote, lx: "93%",   top: "88px", w: "30px", anim: "float", sfx: "magic",   fx: "stars", tip: "圣诞八音盒" },
        { type: "propBoat", svg: ORN.propBoat, lx: "51.5%", by: "74px",  w: "46px", anim: "rock",  sfx: "sparkle", fx: "snow",  tip: "维港纸船" },
        { type: "propGift", svg: ORN.propGift("#c69641", "#fbf3e3"), lx: "4.8%", by: "72px", w: "38px", anim: "bob", sfx: "happy", fx: "confetti", tip: "金色礼盒" },
      ],
    },
    10: {
      layers: [
        { svg: LAYERS.s9_left_lights(), top: "0", left: "0", width: "50%", height: "86px", z: 10 },
        { svg: LAYERS.s9_hill_left(), bottom: "86px", left: "0", width: "50%", height: "46px", z: 10, kind: "ground" },
      ],
      decor: [
        { type: "freeStar",    svg: ORN.freeStar,    lx: "9.5%",  top: "82px", w: "28px", anim: "float", sfx: "sparkle", fx: "gold", tip: "海滨星光" },
        { type: "propBoat",    svg: ORN.propBoat,    lx: "3.8%",  by: "72px",  w: "38px", anim: "rock",  sfx: "sparkle", fx: "snow", tip: "海滨纸船" },
        { type: "propLantern", svg: ORN.propLantern, lx: "47.2%", by: "72px",  w: "34px", anim: "sway",  sfx: "magic",   fx: "gold", toggleGlow: true, tip: "海风灯笼" },
      ],
    },
    11: {
      layers: [
        { svg: LAYERS.cafe_eave(false), top: "114px", left: "0", width: "100%", height: "44px", z: 10 },
        { svg: LAYERS.cafe_drapes("#f6eedd", "#f6eedd", "#b45948"), top: "112px", left: "0", width: "100%", height: "304px", z: 11 },
        { svg: LAYERS.cafe_lamps([208, 672], 196), top: "0", left: "0", width: "100%", height: "100%", z: 8, blend: "glow" },
      ],
      decor: [
        { type: "pinBell",    svg: ORN.pinBell,    lx: "50%",   top: "104px", w: "34px", anim: "sway", sfx: "sleigh", fx: "gold", tip: "出炉铃" },
        { type: "propCup",    svg: ORN.propCup,    lx: "50%",   by: "72px",   w: "44px", anim: "bob",  sfx: "bell",   fx: "stars", tip: "热可可" },
        { type: "propCookie", svg: ORN.propCookie, lx: "94.5%", by: "72px",   w: "40px", anim: "bob",  sfx: "happy",  fx: "gold", tip: "酥香曲奇" },
      ],
    },
    12: {
      layers: [
        { svg: LAYERS.cafe_eave(false), top: "114px", left: "0", width: "100%", height: "44px", z: 10 },
        { svg: LAYERS.cafe_drapes("#eef2ea", "#eef2ea", "#6c8c72"), top: "112px", left: "0", width: "100%", height: "304px", z: 11 },
        { svg: LAYERS.cafe_lamps([208, 672], 196), top: "0", left: "0", width: "100%", height: "100%", z: 8, blend: "glow" },
      ],
      decor: [
        { type: "freeStar", svg: ORN.freeStar, lx: "50%", top: "108px", w: "28px", anim: "float", sfx: "bell",  fx: "gold", tip: "米其林星" },
        { type: "propCup",  svg: ORN.propCup,  lx: "94%", by: "72px",   w: "42px", anim: "bob",   sfx: "bell",  fx: "stars", tip: "暖热饮" },
        { type: "propGift", svg: ORN.propGift("#4f7b5d", "#fbf3e3"), lx: "50%", by: "72px", w: "38px", anim: "bob", sfx: "happy", fx: "confetti", tip: "蛋仔礼袋" },
      ],
    },
    13: {
      layers: [
        { svg: LAYERS.cafe_eave(false), top: "114px", left: "0", width: "100%", height: "44px", z: 10 },
        { svg: LAYERS.cafe_drapes("#f6ebe6", "#e6f2ec", "#7ca390"), top: "112px", left: "0", width: "100%", height: "304px", z: 11 },
        { svg: LAYERS.cafe_lamps([208, 672], 196), top: "0", left: "0", width: "100%", height: "100%", z: 8, blend: "glow" },
      ],
      decor: [
        { type: "pinSnow",    svg: ORN.pinSnow,    lx: "50%", top: "104px", w: "30px", anim: "sway", sfx: "sparkle", fx: "snow", tip: "雪花冰" },
        { type: "propCookie", svg: ORN.propCookie, lx: "50%", by: "72px",   w: "38px", anim: "bob",  sfx: "bell",    fx: "gold", tip: "抹茶甜点" },
        { type: "propGift",   svg: ORN.propGift("#548266", "#fbf3e3"), lx: "94%", by: "72px", w: "40px", anim: "bob", sfx: "happy", fx: "confetti", tip: "甜品礼" },
      ],
    },
    14: {
      layers: [
        { svg: LAYERS.cafe_eave(false), top: "114px", left: "0", width: "100%", height: "44px", z: 10 },
        { svg: LAYERS.cafe_drapes("#e7f2ed", "#f5eedc", "#9da88b"), top: "112px", left: "0", width: "100%", height: "304px", z: 11 },
        { svg: LAYERS.cafe_lamps([208, 672], 196), top: "0", left: "0", width: "100%", height: "100%", z: 8, blend: "glow" },
      ],
      decor: [
        { type: "freeStar", svg: ORN.freeStar, lx: "50%",  top: "108px", w: "28px", anim: "float", sfx: "magic", fx: "gold", tip: "甜品星光" },
        { type: "propCup",  svg: ORN.propCup,  lx: "50%",  by: "72px",   w: "42px", anim: "bob",   sfx: "bell",  fx: "stars", tip: "热芝麻糊" },
        { type: "propPine", svg: ORN.propPine, lx: "5.2%", by: "72px",   w: "36px", anim: "none",  sfx: "sparkle", fx: "snow", tip: "冬日小松" },
      ],
    },
    15: {
      layers: [
        { svg: LAYERS.cafe_eave(true), top: "114px", left: "0", width: "100%", height: "44px", z: 10 },
        { svg: LAYERS.cafe_drapes("#f3ebdd", "#f3ebdd", "#b5a289", true), top: "112px", left: "0", width: "100%", height: "304px", z: 11 },
        { svg: LAYERS.cafe_lamps([208], 196), top: "0", left: "0", width: "100%", height: "100%", z: 8, blend: "glow" },
      ],
      decor: [
        { type: "propCup", svg: ORN.propCup, lx: "5.5%", by: "72px", w: "42px", anim: "bob", sfx: "bell", fx: "stars", tip: "热茶解腻" },
      ],
    },
  };

  window.OrigamiDiorama = { SCENE_DECOR };
})();
