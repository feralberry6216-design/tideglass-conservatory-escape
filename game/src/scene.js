// scene.js — draws the whole conservatory as one inline SVG frame.
// One room, everything visible at once: bookshelf, clock, tide chart,
// arched window, painting, telescope orrery, plant, floor vent, and the
// triple-locked door (keyhole + keypad + three dials). Hotspots are
// <g data-hotspot="..."> groups the main module wires to puzzle logic.

import { DIAL_SYMBOLS } from "./state.js";

function stars() {
  const pts = [
    [560, 120], [610, 86], [668, 140], [720, 96], [782, 128], [590, 196],
    [760, 196], [700, 170], [640, 230], [800, 240], [545, 260], [735, 262],
  ];
  return pts.map(([x, y], i) =>
    `<circle class="twinkle" style="animation-delay:${(i % 5) * 0.6}s" cx="${x}" cy="${y}" r="${i % 3 === 0 ? 3 : 2}" fill="#fff3c4"/>`
  ).join("");
}

function booksOnShelf() {
  const palette = ["#7a3b2e", "#2e5d50", "#31456e", "#6e5631", "#54386e", "#7a5a2e", "#37594a"];
  let out = "";
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 196 + shelf * 118;
    for (let i = 0; i < 7; i++) {
      const x = 58 + i * 26;
      const h = 74 + ((i * 13 + shelf * 7) % 22);
      out += `<rect x="${x}" y="${y + 92 - h}" width="21" height="${h}" rx="3" fill="${palette[(i + shelf * 2) % palette.length]}"/>`;
      out += `<rect x="${x + 3}" y="${y + 100 - h}" width="15" height="4" fill="rgba(255,233,184,.55)"/>`;
    }
    out += `<rect x="48" y="${y + 92}" width="196" height="10" rx="3" fill="#4a3220"/>`;
  }
  return out;
}

function clockHands(state) {
  const hAng = ((state.clock.hour % 12) + state.clock.minute / 60) * 30;
  const mAng = state.clock.minute * 6;
  const hand = (ang, len, w, color) => {
    const rad = (ang - 90) * Math.PI / 180;
    const x = 342 + Math.cos(rad) * len;
    const y = 196 + Math.sin(rad) * len;
    return `<line x1="342" y1="196" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  };
  let ticks = "";
  for (let i = 0; i < 12; i++) {
    const rad = i * 30 * Math.PI / 180;
    ticks += `<line x1="${342 + Math.sin(rad) * 52}" y1="${196 - Math.cos(rad) * 52}" x2="${342 + Math.sin(rad) * 60}" y2="${196 - Math.cos(rad) * 60}" stroke="#8a6a34" stroke-width="3"/>`;
  }
  return ticks + hand(hAng, 38, 7, "#2c2110") + hand(mAng, 56, 5, "#2c2110")
    + `<circle cx="342" cy="196" r="7" fill="#c9a24f"/>`;
}

function doorLocks(state) {
  const lamp = (x, open) =>
    `<circle cx="${x}" cy="176" r="11" fill="${open ? "#57d977" : "#e0524d"}" stroke="#1c1410" stroke-width="3"/>`
    + (open ? `<circle cx="${x}" cy="176" r="20" fill="rgba(87,217,119,.22)"/>` : "");
  const dial = (x, idx) =>
    `<circle cx="${x}" cy="248" r="27" fill="#173c47" stroke="#c9a24f" stroke-width="4"/>`
    + `<text x="${x}" y="260" text-anchor="middle" font-size="30" fill="#ffe9b8">${DIAL_SYMBOLS[state.dials[idx]]}</text>`;
  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => {
    const x = 1096 + (i % 3) * 34;
    const y = 392 + Math.floor(i / 3) * 34;
    return `<rect x="${x}" y="${y}" width="28" height="28" rx="6" fill="#0e2f39" stroke="#3d7d8a"/>`
      + `<text x="${x + 14}" y="${y + 20}" text-anchor="middle" font-size="16" fill="#ffe9b8">${n}</text>`;
  }).join("");
  return `
    ${lamp(1078, state.locks.key)}${lamp(1130, state.locks.keypad)}${lamp(1182, state.locks.dials)}
    <text x="1130" y="152" text-anchor="middle" font-size="15" letter-spacing="3" fill="#ffe9b8">THREE LOCKS</text>
    ${dial(1078, 0)}${dial(1130, 1)}${dial(1182, 2)}
    <circle cx="1064" cy="352" r="17" fill="#c9a24f" stroke="#6e5220" stroke-width="3"/>
    <circle cx="1064" cy="347" r="6" fill="#241703"/>
    <rect x="1060" y="347" width="8" height="15" rx="3" fill="#241703"/>
    <text x="1064" y="392" text-anchor="middle" font-size="13" fill="#d8c9a0">keyhole</text>
    <rect x="1088" y="322" width="112" height="178" rx="12" fill="#102f39" stroke="#c9a24f" stroke-width="3"/>
    <rect x="1098" y="334" width="92" height="38" rx="7" fill="#071c24" stroke="#2c5a63"/>
    <text x="1144" y="361" text-anchor="middle" font-size="24" letter-spacing="4" fill="${state.locks.keypad ? "#57d977" : "#ffd98a"}">${state.locks.keypad ? "OPEN" : (state.keypadEntry.padEnd(4, "·"))}</text>
    ${keys}
    <text x="1144" y="518" text-anchor="middle" font-size="13" fill="#d8c9a0">keypad</text>`;
}

function painting(state) {
  const revealed = state.orreryWound;
  return `
    <rect x="862" y="104" width="138" height="182" rx="8" fill="#5a4020"/>
    <rect x="872" y="114" width="118" height="162" rx="4" fill="${revealed ? "#1d3a5e" : "#274b57"}"/>
    <circle cx="905" cy="152" r="17" fill="#f4e3b2"/>
    <circle cx="898" cy="147" r="14" fill="${revealed ? "#1d3a5e" : "#274b57"}"/>
    <text x="905" y="205" text-anchor="middle" font-size="26" fill="#ffe9b8">☾</text>
    <text x="931" y="205" text-anchor="middle" font-size="24" fill="#ffe9b8">★</text>
    <text x="957" y="205" text-anchor="middle" font-size="24" fill="#ffd98a">☀</text>
    <path d="M872 246 Q 905 226 931 244 T 990 240 L990 276 L872 276 Z" fill="#123c47"/>
    ${revealed
      ? `<text x="931" y="150" text-anchor="middle" font-size="27" letter-spacing="5" fill="#bfe9ff" style="text-shadow:0 0 8px #7fd4ff">3814</text>`
      : `<path d="M884 150 q14 -12 28 0 q14 12 28 0 q14 -12 28 0" stroke="rgba(255,233,184,.5)" stroke-width="3" fill="none"/>`}
    <text x="931" y="306" text-anchor="middle" font-size="14" font-style="italic" fill="#d8c9a0">“Moon, Star, Sun”</text>`;
}

function hotspot(id, label, x, y, w, h, inner) {
  return `<g class="hotspot" data-hotspot="${id}" tabindex="0" role="button" aria-label="${label}">
    <rect class="halo" x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="16"
      fill="rgba(255,217,138,.10)" stroke="#ffd98a" stroke-width="2.5" stroke-dasharray="7 6"/>
    <g class="lift">${inner}</g>
    <text class="tag" x="${x + w / 2}" y="${y - 14}" text-anchor="middle">${label}</text>
  </g>`;
}

export function renderScene(state) {
  const won = state.won;
  const waterY = 468 - Math.min(46, state.seconds / 14);
  return `<svg viewBox="0 0 1280 720" role="img" aria-label="The Tideglass Conservatory: one locked room with a triple-locked door">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1b4753"/><stop offset=".62" stop-color="#12343f"/><stop offset="1" stop-color="#0c2831"/>
    </linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${won ? "#f7c873" : "#0a2748"}"/>
      <stop offset=".7" stop-color="${won ? "#f2a65e" : "#123a5e"}"/>
      <stop offset="1" stop-color="${won ? "#e8835a" : "#17506e"}"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4d3822"/><stop offset="1" stop-color="#2e2013"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="rgba(255,214,130,.5)"/><stop offset="1" stop-color="rgba(255,214,130,0)"/>
    </radialGradient>
    <clipPath id="windowClip"><path d="M516 512 L516 236 Q516 92 672 92 Q828 92 828 236 L828 512 Z"/></clipPath>
  </defs>

  <rect width="1280" height="720" fill="url(#wall)"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 220 - 40}" y="0" width="104" height="566" fill="rgba(255,255,255,.025)"/>`).join("")}
  <rect y="548" width="1280" height="20" fill="#0a222b"/>
  <rect y="568" width="1280" height="152" fill="url(#floor)"/>
  ${[0, 1, 2, 3].map(i => `<line x1="0" y1="${606 + i * 34}" x2="1280" y2="${606 + i * 34}" stroke="rgba(0,0,0,.35)" stroke-width="3"/>`).join("")}
  <ellipse cx="640" cy="648" rx="330" ry="46" fill="#5e2f35"/>
  <ellipse cx="640" cy="648" rx="292" ry="36" fill="none" stroke="#c9a24f" stroke-width="3" stroke-dasharray="12 9"/>
  <text x="640" y="656" text-anchor="middle" font-size="19" letter-spacing="6" fill="rgba(255,233,184,.75)">☾ ★ ☀</text>

  <circle cx="342" cy="120" r="150" fill="url(#lampGlow)"/>
  <circle cx="931" cy="196" r="130" fill="url(#lampGlow)"/>

  <!-- arched window, moon and rising tide -->
  ${hotspot("window", "Arched window — the tide outside", 500, 78, 344, 448, `
    <path d="M516 512 L516 236 Q516 92 672 92 Q828 92 828 236 L828 512 Z" fill="url(#sky)"/>
    <g clip-path="url(#windowClip)">
      ${won ? `<circle cx="672" cy="330" r="58" fill="#fff0c0"/><circle cx="672" cy="330" r="96" fill="rgba(255,220,150,.35)"/>`
            : `${stars()}<circle cx="742" cy="168" r="42" fill="#f6e7bc"/><circle cx="724" cy="156" r="36" fill="#0d2c4e"/>
               <g class="drift"><ellipse cx="612" cy="150" rx="86" ry="20" fill="rgba(190,220,235,.20)"/></g>`}
      <g class="waterline">
        <path d="M500 ${waterY} Q 580 ${waterY - 16} 660 ${waterY} T 850 ${waterY} L850 530 L500 530 Z" fill="rgba(38,140,160,.72)"/>
        <path d="M500 ${waterY + 26} Q 600 ${waterY + 10} 700 ${waterY + 26} T 850 ${waterY + 22} L850 530 L500 530 Z" fill="rgba(22,96,120,.8)"/>
      </g>
    </g>
    <path d="M516 512 L516 236 Q516 92 672 92 Q828 92 828 236 L828 512" fill="none" stroke="#6e5220" stroke-width="14"/>
    <line x1="672" y1="96" x2="672" y2="512" stroke="#6e5220" stroke-width="9"/>
    <line x1="516" y1="308" x2="828" y2="308" stroke="#6e5220" stroke-width="8"/>
    <rect x="498" y="506" width="348" height="18" rx="6" fill="#4a3220"/>`)}

  <!-- bookshelf with a safe behind the books -->
  ${hotspot("books", "Bookshelf — three books look loose", 36, 104, 220, 462, `
    <rect x="36" y="104" width="220" height="462" rx="10" fill="#3a2817"/>
    <rect x="46" y="114" width="200" height="442" rx="7" fill="#241708"/>
    ${booksOnShelf()}
    ${state.safeOpen ? `<rect x="96" y="440" width="100" height="84" rx="8" fill="#173c47" stroke="#c9a24f" stroke-width="3"/>
      <text x="146" y="490" text-anchor="middle" font-size="30">${state.keyTaken ? "·" : "🗝️"}</text>` : ""}
    <text x="146" y="92" text-anchor="middle" font-size="15" letter-spacing="3" fill="#d8c9a0">THE GARDENER'S SHELF</text>`)}

  <!-- stopped clock -->
  ${hotspot("clock", state.clock.solved ? "Clock — ticking true at 7:42" : "Stopped clock — click to set its hands", 272, 118, 142, 168, `
    <rect x="316" y="262" width="52" height="34" rx="6" fill="#4a3220"/>
    <circle cx="342" cy="196" r="74" fill="#5a4020"/>
    <circle cx="342" cy="196" r="65" fill="#f3e5c0"/>
    ${clockHands(state)}
    ${state.clock.solved ? `<circle class="pulse" cx="342" cy="196" r="80" fill="none" stroke="#ffd98a" stroke-width="3"/>` : ""}`)}

  <!-- tide chart: the clue in plain sight -->
  ${hotspot("chart", "Tide chart — read it", 408, 118, 96, 128, `
    <rect x="412" y="122" width="88" height="120" rx="5" fill="#f0e0b8" transform="rotate(-2 456 182)"/>
    <text x="456" y="148" text-anchor="middle" font-size="14" font-weight="bold" fill="#3d2c10">TIDE CHART</text>
    <path d="M424 196 Q 444 168 456 192 T 490 186" stroke="#17506e" stroke-width="4" fill="none"/>
    <text x="456" y="222" text-anchor="middle" font-size="21" font-weight="bold" fill="#7a2e22">7:42</text>
    <text x="456" y="238" text-anchor="middle" font-size="11.5" fill="#3d2c10">high tide</text>`)}

  <!-- desk with the gardener's note -->
  ${hotspot("desk", "Potting desk — a note is pinned here", 272, 420, 216, 150, `
    <rect x="280" y="452" width="200" height="20" rx="6" fill="#5a4020"/>
    <rect x="296" y="472" width="18" height="96" fill="#3a2817"/>
    <rect x="446" y="472" width="18" height="96" fill="#3a2817"/>
    <rect x="330" y="478" width="104" height="52" rx="6" fill="#4a3220"/>
    <circle cx="382" cy="504" r="7" fill="#c9a24f"/>
    <rect x="318" y="404" width="86" height="52" rx="4" fill="#f7ecd0" transform="rotate(-4 361 430)"/>
    <text x="361" y="426" text-anchor="middle" font-size="13" fill="#3d2c10">climbs · glows</text>
    <text x="361" y="445" text-anchor="middle" font-size="13" fill="#3d2c10">· floods</text>
    <path d="M428 452 q4 -34 26 -44 M440 452 q-2 -28 -18 -38" stroke="#3f7d4e" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="456" cy="404" r="11" fill="#c65d8a"/><circle cx="420" cy="410" r="9" fill="#e0a83e"/>
    <path d="M424 452 h40 l-6 26 h-28 Z" fill="#8a4b32"/>`)}

  <!-- telescope orrery -->
  ${hotspot("telescope", state.orreryWound ? "Orrery — moonlight is doing something" : "Telescope orrery — a crank is missing", 596, 356, 196, 216, `
    <g transform="rotate(-24 694 420)">
      <rect x="606" y="402" width="176" height="38" rx="17" fill="#8a6a34"/>
      <rect x="606" y="402" width="44" height="38" rx="17" fill="#5a4020"/>
      <rect x="742" y="396" width="42" height="50" rx="12" fill="#c9a24f"/>
      <circle cx="784" cy="421" r="15" fill="#bfe9ff"/>
    </g>
    <circle cx="694" cy="462" r="34" fill="#173c47" stroke="#c9a24f" stroke-width="4"/>
    <circle cx="694" cy="462" r="9" fill="#ffd98a"/>
    <circle cx="694" cy="434" r="7" fill="#f4e3b2"/>
    <circle cx="720" cy="478" r="6" fill="#8fd0c2"/>
    ${state.orreryWound ? `<circle class="pulse" cx="694" cy="462" r="46" fill="none" stroke="#bfe9ff" stroke-width="3"/>
      <path d="M760 386 L880 300 L906 330 L782 420 Z" fill="rgba(160,220,255,.20)"/>` : ""}
    <path d="M694 496 L640 574 M694 496 L694 574 M694 496 L750 574" stroke="#4a3220" stroke-width="11" stroke-linecap="round"/>`)}

  <!-- painting: dial order, and a hidden code -->
  ${hotspot("painting", "Painting — “Moon, Star, Sun”", 856, 98, 150, 218, painting(state))}

  <!-- monstera and the floor vent beneath it -->
  ${hotspot("plant", "Monstera — something glints in the soil", 826, 368, 150, 204, `
    <g class="sway">
      <path d="M901 500 q-58 -70 -88 -66 q34 52 76 78 M901 500 q-16 -92 -52 -112 q6 66 40 116 M901 500 q20 -96 62 -118 q-2 70 -48 122 M901 500 q56 -62 88 -58 q-30 52 -76 72" fill="#2e6b45"/>
      <path d="M901 500 q-6 -70 8 -118" stroke="#3f7d4e" stroke-width="8" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M856 500 h92 l-12 72 h-68 Z" fill="#8a4b32"/>
    <rect x="850" y="492" width="104" height="18" rx="6" fill="#a55c3e"/>`)}
  ${hotspot("vent", state.ventOpen ? "Open vent" : "Floor vent — four screws", 838, 596, 128, 58, `
    <rect x="842" y="600" width="120" height="50" rx="9" fill="${state.ventOpen ? "#05141b" : "#33565f"}" stroke="#6e5220" stroke-width="4"/>
    ${state.ventOpen
      ? (state.crankTaken ? `<text x="902" y="634" text-anchor="middle" font-size="15" fill="#7fa3a0">empty</text>`
                          : `<text x="902" y="638" text-anchor="middle" font-size="30">🕹️</text>`)
      : [0, 1, 2, 3].map(i => `<line x1="${858 + i * 28}" y1="610" x2="${858 + i * 28}" y2="640" stroke="#0e2f39" stroke-width="7" stroke-linecap="round"/>`).join("")
        + [[852, 610], [952, 610], [852, 640], [952, 640]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#c9a24f"/>`).join("")}`)}

  <!-- the triple-locked door -->
  ${hotspot("door", "The door — three locks", 1018, 84, 224, 492, `
    <rect x="1022" y="88" width="216" height="488" rx="16" fill="${won ? "#f7c873" : "#2c1d10"}"/>
    ${won
      ? `<path d="M1040 576 L1040 120 L1210 170 L1210 576 Z" fill="#ffe3a1"/>
         <circle cx="1140" cy="300" r="52" fill="#fff6d8"/>
         <path d="M1040 500 Q 1120 452 1210 496 L1210 576 L1040 576 Z" fill="#2e7d8c"/>
         <text x="1130" y="150" text-anchor="middle" font-size="21" letter-spacing="3" fill="#6e3a10">DAWN</text>`
      : `<rect x="1036" y="102" width="188" height="460" rx="12" fill="#3d2a16"/>
         <rect x="1050" y="116" width="160" height="432" rx="9" fill="none" stroke="rgba(255,217,138,.28)" stroke-width="3"/>
         ${doorLocks(state)}`}`)}

  <text x="640" y="44" text-anchor="middle" font-size="17" letter-spacing="5" fill="rgba(255,233,184,.8)">✦ &nbsp;THE TIDEGLASS CONSERVATORY&nbsp; ✦</text>
</svg>`;
}
