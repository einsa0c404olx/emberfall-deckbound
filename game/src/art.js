// Emberfall Deckbound — every picture in the game is drawn here as SVG.
// No image files, no fonts, no network: gradients, silhouettes and glyphs.

export function backdropSvg() {
  return `
  <svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1c0a18"/><stop offset=".42" stop-color="#4a1420"/>
        <stop offset=".72" stop-color="#8a2c14"/><stop offset="1" stop-color="#2a0d08"/>
      </linearGradient>
      <radialGradient id="sun" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#ffe9b0"/><stop offset=".55" stop-color="#ffb45e"/>
        <stop offset="1" stop-color="#ff7a2c" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="lava" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffb45e"/><stop offset=".4" stop-color="#f06414"/>
        <stop offset="1" stop-color="#7a1e06"/>
      </linearGradient>
      <radialGradient id="vig" cx=".5" cy=".42" r=".85">
        <stop offset=".55" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".55"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    ${starField()}
    <circle cx="880" cy="300" r="250" fill="url(#sun)" opacity=".85"/>
    <circle cx="880" cy="300" r="84" fill="#ffd98a" opacity=".92"/>
    <circle cx="880" cy="300" r="84" fill="none" stroke="#fff3c0" stroke-width="3" opacity=".5"/>
    <path d="M0 478 L150 356 L268 438 L408 322 L540 446 L676 340 L812 452 L958 336 L1104 444 L1280 352 L1280 720 L0 720 Z" fill="#3d1424" opacity=".8"/>
    <path d="M408 322 L436 352 L414 358 L446 398" stroke="#ff8a3c" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M958 336 L986 368 L962 374 L992 412" stroke="#ff8a3c" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/>
    <path d="M0 552 L196 446 L372 540 L560 436 L748 548 L928 452 L1108 544 L1280 462 L1280 720 L0 720 Z" fill="#22101a"/>
    <path d="M196 446 L224 478 L200 484 L232 524 M748 548 L776 512 L800 540" stroke="#f06414" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M0 720 L0 648 Q300 600 620 638 Q940 676 1280 632 L1280 720 Z" fill="#15080c"/>
    <path d="M-10 706 Q240 664 470 692 Q720 722 960 688 Q1120 666 1290 690" stroke="url(#lava)" stroke-width="10" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M-10 706 Q240 664 470 692 Q720 722 960 688 Q1120 666 1290 690" stroke="#ffd98a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M120 720 L196 664 L252 720Z M1030 720 L1108 658 L1172 720Z" fill="#0e0509"/>
    ${emberDots()}
    <rect width="1280" height="720" fill="url(#vig)"/>
  </svg>`;
}

function starField() {
  let out = "";
  let seed = 31;
  const next = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 70; i++) {
    const x = Math.round(next() * 1280);
    const y = Math.round(next() * 300);
    out += `<circle cx="${x}" cy="${y}" r="${(0.7 + next() * 1.4).toFixed(1)}" fill="#ffe9c4" opacity="${(0.2 + next() * 0.55).toFixed(2)}"/>`;
  }
  return out;
}

function emberDots() {
  let out = "";
  let seed = 7;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 90; i++) {
    const x = Math.round(next() * 1280);
    const y = Math.round(120 + next() * 560);
    const r = (1 + next() * 2.6).toFixed(1);
    const o = (0.25 + next() * 0.65).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb45e" opacity="${o}"/>`;
  }
  return out;
}

export function heroSvg(size = 240) {
  return `
  <svg width="${size}" height="${size}" viewBox="0 0 240 240">
    <defs>
      <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7a2436"/><stop offset="1" stop-color="#33101e"/>
      </linearGradient>
      <radialGradient id="lantern" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff3c0"/><stop offset=".6" stop-color="#ffb45e"/>
        <stop offset="1" stop-color="#ff7a2c" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="118" cy="222" rx="72" ry="13" fill="#000" opacity=".5"/>
    <path d="M118 38 C84 52 70 96 76 150 L64 218 L96 204 L118 220 L142 204 L174 218 L160 146 C166 94 152 52 118 38Z" fill="url(#cloak)"/>
    <path d="M118 38 C96 48 88 74 92 98 L144 98 C148 72 140 48 118 38Z" fill="#4a1626"/>
    <circle cx="118" cy="76" r="21" fill="#f0c8a0"/>
    <path d="M96 72 Q118 46 140 72 L136 58 Q118 44 100 58Z" fill="#2a0d16"/>
    <circle cx="110" cy="76" r="2.6" fill="#241016"/><circle cx="127" cy="76" r="2.6" fill="#241016"/>
    <path d="M118 98 L118 196" stroke="#ffb45e" stroke-width="4" stroke-linecap="round"/>
    <path d="M84 150 Q60 160 52 188" stroke="#5a1a2c" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M154 148 Q186 138 196 112" stroke="#5a1a2c" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="200" cy="104" r="42" fill="url(#lantern)"/>
    <rect x="188" y="84" width="25" height="36" rx="6" fill="#2a1408" stroke="#ffb45e" stroke-width="3"/>
    <path d="M200 92 q9 12 0 22 q-9 -10 0 -22Z" fill="#ffd98a"/>
    <path d="M76 218 L96 204 L118 220 L142 204 L174 218 L170 228 L70 228Z" fill="#1d0a12"/>
    <path d="M92 176 q26 14 52 0" stroke="#ff8a3c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M88 118 Q82 160 88 202 M148 118 Q154 160 148 202" stroke="#241016" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>
    <path d="M96 104 Q118 118 140 104 L136 122 Q118 132 100 122Z" fill="#e05a1a"/>
    <path d="M132 116 q14 22 8 44 l-12 -6 q6 -20 4 -38Z" fill="#c94e12"/>
    <rect x="92" y="158" width="52" height="11" rx="5" fill="#2a1408"/>
    <rect x="110" y="156" width="16" height="15" rx="3" fill="none" stroke="#ffb45e" stroke-width="3"/>
    <circle cx="118" cy="140" r="7" fill="#ffd98a"/>
    <path d="M118 132 q6 8 0 16 q-6 -8 0 -16Z" fill="#f06414"/>
    <path d="M100 92 q18 8 36 0" stroke="#d9a878" stroke-width="3" fill="none" opacity=".7"/>
  </svg>`;
}

const ENEMY_ART = {
  imp: (s) => `
    <ellipse cx="110" cy="196" rx="58" ry="11" fill="#000" opacity=".5"/>
    <path d="M62 70 Q30 30 52 12 Q78 34 84 62Z" fill="#8a2c14"/>
    <path d="M158 70 Q190 30 168 12 Q142 34 136 62Z" fill="#8a2c14"/>
    <ellipse cx="110" cy="128" rx="62" ry="66" fill="#c94e1e"/>
    <ellipse cx="110" cy="150" rx="38" ry="42" fill="#f0a868"/>
    <circle cx="86" cy="104" r="13" fill="#fff3d0"/><circle cx="134" cy="104" r="13" fill="#fff3d0"/>
    <circle cx="88" cy="106" r="6" fill="#241016"/><circle cx="132" cy="106" r="6" fill="#241016"/>
    <path d="M82 140 Q110 160 138 140 L128 156 L116 144 L104 156 L92 144Z" fill="#fff3d0"/>
    <path d="M52 132 Q18 150 26 182" stroke="#a03a14" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M168 132 Q202 118 196 84" stroke="#a03a14" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M110 34 q16 22 0 40 q-16 -18 0 -40Z" fill="#ffd98a"/>
    <path d="M84 192 l-8 14 M136 192 l8 14" stroke="#8a2c14" stroke-width="13" stroke-linecap="round"/>`,
  bat: () => `
    <ellipse cx="110" cy="196" rx="52" ry="10" fill="#000" opacity=".5"/>
    <path d="M96 96 Q30 40 8 84 Q38 92 30 122 Q62 118 78 142Z" fill="#4a2438"/>
    <path d="M124 96 Q190 40 212 84 Q182 92 190 122 Q158 118 142 142Z" fill="#4a2438"/>
    <ellipse cx="110" cy="122" rx="40" ry="50" fill="#6e3550"/>
    <path d="M86 82 L78 48 L102 70Z" fill="#6e3550"/><path d="M134 82 L142 48 L118 70Z" fill="#6e3550"/>
    <circle cx="94" cy="112" r="9" fill="#ffd98a"/><circle cx="126" cy="112" r="9" fill="#ffd98a"/>
    <circle cx="94" cy="113" r="4" fill="#241016"/><circle cx="126" cy="113" r="4" fill="#241016"/>
    <path d="M94 140 L102 156 L110 142 L118 156 L126 140" fill="#fff3d0"/>
    <path d="M110 160 q14 20 0 34 q-14 -14 0 -34Z" fill="#ff8a3c"/>
    <path d="M92 96 Q56 66 26 78 M128 96 Q164 66 194 78 M84 118 Q52 104 34 112 M136 118 Q168 104 186 112" stroke="#2c1626" stroke-width="4" fill="none" opacity=".7"/>
    <path d="M88 76 L84 56 L98 68Z M132 76 L136 56 L122 68Z" fill="#e88aa8"/>
    <ellipse cx="110" cy="140" rx="22" ry="28" fill="#8a4a68"/>
    <path d="M96 166 l-4 12 M124 166 l4 12" stroke="#4a2438" stroke-width="6" stroke-linecap="round"/>
    <circle cx="110" cy="128" r="4" fill="#e88aa8"/>`,
  wraith: () => `
    <ellipse cx="110" cy="200" rx="56" ry="11" fill="#000" opacity=".5"/>
    <path d="M110 18 C66 34 52 92 62 150 L48 206 L78 184 L96 210 L114 182 L132 208 L148 182 L172 204 L158 146 C168 90 152 34 110 18Z" fill="#3d3a52" opacity=".96"/>
    <path d="M110 18 C84 30 74 66 80 100 L140 100 C146 64 136 30 110 18Z" fill="#232136"/>
    <ellipse cx="110" cy="76" rx="27" ry="31" fill="#cfd4e8"/>
    <ellipse cx="99" cy="74" rx="6" ry="10" fill="#14121f"/><ellipse cx="121" cy="74" rx="6" ry="10" fill="#14121f"/>
    <ellipse cx="110" cy="96" rx="7" ry="11" fill="#14121f"/>
    <path d="M64 138 Q28 150 22 182" stroke="#3d3a52" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M156 138 Q192 126 198 94" stroke="#3d3a52" stroke-width="16" fill="none" stroke-linecap="round"/>
    <circle cx="200" cy="86" r="17" fill="#9fd8ff" opacity=".85"/>
    <path d="M84 150 q26 16 52 0" stroke="#9fd8ff" stroke-width="4" fill="none" opacity=".7"/>`,
  golem: () => `
    <ellipse cx="110" cy="202" rx="74" ry="12" fill="#000" opacity=".55"/>
    <path d="M48 84 L76 40 L144 40 L174 84 L166 178 L54 178Z" fill="#33302e"/>
    <path d="M48 84 L76 40 L110 62 L96 120 L54 132Z" fill="#45413c"/>
    <path d="M174 84 L144 40 L110 62 L128 124 L166 132Z" fill="#27241f"/>
    <rect x="82" y="66" width="56" height="40" rx="9" fill="#1d1a16"/>
    <circle cx="97" cy="84" r="7" fill="#ffb45e"/><circle cx="123" cy="84" r="7" fill="#ffb45e"/>
    <path d="M92 98 h36" stroke="#ff8a3c" stroke-width="5" stroke-linecap="round"/>
    <path d="M110 118 q18 24 0 46 q-18 -22 0 -46Z" fill="#ff7a2c"/>
    <path d="M50 96 Q12 120 22 168 L58 158Z" fill="#33302e"/>
    <path d="M170 96 Q208 120 198 168 L162 158Z" fill="#33302e"/>
    <path d="M74 178 h30 v24 h-34Z M118 178 h30 l4 24 h-34Z" fill="#27241f"/>
    <path d="M64 52 l18 -22 M156 52 l-14 -24" stroke="#ff8a3c" stroke-width="6" stroke-linecap="round"/>`,
  serpent: () => `
    <ellipse cx="110" cy="202" rx="76" ry="12" fill="#000" opacity=".5"/>
    <path d="M34 196 Q70 150 118 178 Q176 210 186 158 Q192 116 150 108" stroke="#7a4a1e" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M34 196 Q70 150 118 178 Q176 210 186 158" stroke="#a86a2c" stroke-width="18" fill="none" stroke-linecap="round"/>
    <path d="M150 108 Q140 58 176 34 Q214 52 204 96 Q196 128 164 126Z" fill="#a86a2c"/>
    <circle cx="182" cy="72" r="10" fill="#fff3d0"/><circle cx="184" cy="73" r="5" fill="#241016"/>
    <path d="M196 96 q22 6 30 -8 M226 88 l12 -10 M226 88 l14 2" stroke="#e0452c" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M186 104 l6 16 l8 -14" fill="#fff3d0"/>
    <path d="M158 44 q-16 -26 -38 -22 q16 22 30 34Z" fill="#e05a1a"/>
    <path d="M70 168 q10 -18 26 -20 M118 184 q12 -16 28 -16" stroke="#ffd98a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  knight: () => `
    <ellipse cx="110" cy="204" rx="66" ry="12" fill="#000" opacity=".55"/>
    <path d="M70 78 L150 78 L162 186 L58 186Z" fill="#4a3a34"/>
    <path d="M70 78 L110 96 L150 78 L146 140 L74 140Z" fill="#6e5648"/>
    <path d="M110 18 L142 44 L138 84 L82 84 L78 44Z" fill="#8a7466"/>
    <path d="M110 18 q4 -18 26 -22 q-6 16 -16 26Z" fill="#e05a1a"/>
    <rect x="88" y="54" width="44" height="9" rx="4" fill="#1d1008"/>
    <circle cx="100" cy="58" r="3.5" fill="#ffb45e"/><circle cx="120" cy="58" r="3.5" fill="#ffb45e"/>
    <path d="M110 104 q16 20 0 40 q-16 -20 0 -40Z" fill="#ff8a3c"/>
    <path d="M66 92 Q30 110 36 152 L66 146Z" fill="#5a463c"/>
    <path d="M154 92 Q190 78 196 42" stroke="#5a463c" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M196 42 L206 8 L215 14 L205 50Z" fill="#cfd4dc"/>
    <path d="M36 118 h44 v58 q-22 18 -44 0Z" fill="#7a2436" stroke="#ffb45e" stroke-width="4"/>
    <path d="M58 128 q12 16 0 32 q-12 -16 0 -32Z" fill="#ffd98a"/>
    <path d="M80 186 h24 v20 h-28Z M118 186 h24 l4 20 h-28Z" fill="#33261f"/>
    <path d="M62 84 Q110 66 158 84 L150 104 Q110 90 70 104Z" fill="#8a7466"/>
    <circle cx="72" cy="92" r="15" fill="#6e5648" stroke="#ffb45e" stroke-width="3"/>
    <circle cx="150" cy="92" r="15" fill="#6e5648" stroke="#ffb45e" stroke-width="3"/>
    <path d="M84 150 h52 M88 164 h44" stroke="#33261f" stroke-width="5" stroke-linecap="round"/>
    <circle cx="88" cy="122" r="3.5" fill="#ffd98a"/><circle cx="132" cy="122" r="3.5" fill="#ffd98a"/>
    <path d="M110 16 q10 -16 30 -18 q-4 18 -18 28Z" fill="#ff8a3c"/>
    <path d="M196 42 L206 8 L215 14 L205 50Z" fill="#ffe2a0" opacity=".45"/>`,
  hound: () => `
    <ellipse cx="110" cy="200" rx="74" ry="11" fill="#000" opacity=".5"/>
    <path d="M36 150 Q30 96 92 88 L150 92 Q196 100 192 140 Q188 176 140 180 L70 180 Q40 176 36 150Z" fill="#4a2c20"/>
    <path d="M150 92 Q196 62 216 88 Q224 116 192 132 L158 128Z" fill="#5e3826"/>
    <path d="M158 78 L146 44 L178 62Z" fill="#4a2c20"/>
    <circle cx="192" cy="96" r="8" fill="#ffd98a"/><circle cx="194" cy="97" r="4" fill="#241016"/>
    <path d="M196 122 l8 18 l10 -14 l8 12" fill="#fff3d0"/>
    <path d="M40 120 Q6 104 10 70" stroke="#4a2c20" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M10 70 q-4 -20 12 -28 q6 18 -2 30Z" fill="#ff8a3c"/>
    <path d="M66 180 v22 M150 180 v22" stroke="#3a2115" stroke-width="16" stroke-linecap="round"/>
    <path d="M70 104 q14 -22 34 -24 M104 100 q16 -20 34 -18" stroke="#ff8a3c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  monarch: () => `
    <circle cx="110" cy="112" r="102" fill="#ff7a2c" opacity=".13"/>
    <circle cx="110" cy="112" r="102" fill="none" stroke="#ffb45e" stroke-width="2" opacity=".3" stroke-dasharray="4 10"/>
    <ellipse cx="110" cy="206" rx="82" ry="13" fill="#000" opacity=".6"/>
    <path d="M110 34 C64 52 48 118 58 182 L40 214 L82 196 L110 216 L138 196 L180 214 L162 178 C172 116 156 52 110 34Z" fill="#241428"/>
    <path d="M110 34 C82 46 70 82 76 118 L144 118 C150 80 138 46 110 34Z" fill="#160a1c"/>
    <ellipse cx="110" cy="88" rx="30" ry="36" fill="#e8ddc8"/>
    <ellipse cx="98" cy="84" rx="6" ry="11" fill="#0e0614"/><ellipse cx="122" cy="84" rx="6" ry="11" fill="#0e0614"/>
    <circle cx="98" cy="82" r="2.4" fill="#ffb45e"/><circle cx="122" cy="82" r="2.4" fill="#ffb45e"/>
    <path d="M96 112 Q110 104 124 112" stroke="#0e0614" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M72 52 L60 8 L92 34 L110 2 L128 34 L160 8 L148 52 Q110 66 72 52Z" fill="#c9973c" stroke="#ffe2a0" stroke-width="3"/>
    <circle cx="110" cy="40" r="8" fill="#e0452c"/>
    <path d="M58 140 Q20 156 16 196" stroke="#241428" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M162 140 Q192 126 194 88" stroke="#241428" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M194 88 L194 38" stroke="#c9973c" stroke-width="7" stroke-linecap="round"/>
    <circle cx="194" cy="30" r="21" fill="#ffb45e" opacity=".35"/>
    <circle cx="194" cy="30" r="13" fill="#ff8a3c"/>
    <circle cx="190" cy="26" r="4" fill="#ffe9b0"/>
    <path d="M110 136 q18 24 0 48 q-18 -24 0 -48Z" fill="#ff7a2c"/>
    <path d="M76 128 Q110 144 144 128" stroke="#c9973c" stroke-width="5" fill="none"/>
    <circle cx="88" cy="136" r="5" fill="#e0452c"/><circle cx="110" cy="142" r="6" fill="#ffb45e"/><circle cx="132" cy="136" r="5" fill="#9fd8ff"/>
    <path d="M84 160 Q78 186 84 206 M136 160 Q142 186 136 206" stroke="#0e0614" stroke-width="5" fill="none" opacity=".6"/>
    <path d="M92 58 l6 14 M128 58 l-6 14" stroke="#b8a888" stroke-width="3" stroke-linecap="round"/>
    <circle cx="78" cy="44" r="5" fill="#9fd8ff"/><circle cx="142" cy="44" r="5" fill="#9fd8ff"/>`,
};

export function enemySvg(art, size = 220) {
  const draw = ENEMY_ART[art] || ENEMY_ART.imp;
  return `<svg width="${size}" height="${size}" viewBox="0 0 220 220">${draw(size)}</svg>`;
}

const ICON_PATHS = {
  sword: '<path d="M70 18 L96 12 L90 38 L44 84 L34 74Z" fill="#e8edf5"/><path d="M34 74 L22 86 M30 66 L46 82" stroke="#7a4a1e" stroke-width="8" stroke-linecap="round"/>',
  shield: '<path d="M55 12 L92 24 V56 Q92 88 55 100 Q18 88 18 56 V24Z" fill="#9fd8ff" stroke="#2c5a7a" stroke-width="5"/><path d="M55 24 V88 M30 40 Q55 52 80 40" stroke="#2c5a7a" stroke-width="5" fill="none"/>',
  flame: '<path d="M55 8 Q84 44 78 70 Q72 98 48 98 Q22 96 26 66 Q28 44 44 30 Q42 48 54 54 Q48 28 55 8Z" fill="#ff8a3c"/><path d="M55 52 Q70 70 62 86 Q54 98 42 88 Q34 74 46 60 Q48 70 55 70 Q50 60 55 52Z" fill="#ffd98a"/>',
  arc: '<path d="M14 84 Q55 8 96 84" stroke="#ffd98a" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M14 84 Q55 34 96 84" stroke="#ff7a2c" stroke-width="7" fill="none" stroke-linecap="round"/>',
  sparks: '<path d="M34 14 L46 46 L78 40 L52 60 L64 92 L38 70 L14 88 L24 54 L4 34 L36 38Z" fill="#ffd98a"/><circle cx="82" cy="78" r="12" fill="#ff8a3c"/>',
  wall: '<rect x="12" y="30" width="86" height="58" rx="6" fill="#8a97a8"/><path d="M12 49 h86 M12 68 h86 M38 30 v19 M68 30 v19 M52 49 v19 M82 49 v19 M38 68 v20 M68 68 v20" stroke="#46536a" stroke-width="5"/>',
  smoke: '<path d="M24 88 Q10 58 38 48 Q30 24 58 18 Q88 14 88 40 Q106 52 92 72 Q104 92 76 94 L34 96 Q18 96 24 88Z" fill="#cfd8dc" opacity=".92"/>',
  crack: '<path d="M55 8 L46 38 L66 52 L48 76 L60 102" stroke="#ffd98a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M46 38 L22 30 M66 52 L90 44 M48 76 L24 84" stroke="#ff8a3c" stroke-width="6" stroke-linecap="round"/>',
  eye: '<path d="M6 55 Q55 8 104 55 Q55 102 6 55Z" fill="#f3e5cf"/><circle cx="55" cy="55" r="19" fill="#54307e"/><circle cx="55" cy="55" r="8" fill="#14081f"/>',
  forge: '<path d="M20 92 h70 l-8 -34 h-54Z" fill="#5a463c"/><path d="M55 14 Q76 38 68 56 Q60 70 46 62 Q32 52 42 34 Q46 44 54 44 Q48 28 55 14Z" fill="#ff8a3c"/>',
  wind: '<path d="M14 38 h58 q16 0 12 -14 M10 58 h72 q18 0 14 16 M18 80 h44" stroke="#bfefff" stroke-width="9" fill="none" stroke-linecap="round"/>',
  lance: '<path d="M84 8 L98 34 L40 92 L28 80Z" fill="#ffb45e"/><path d="M28 80 L12 98 M36 70 L52 86" stroke="#7a2c08" stroke-width="8" stroke-linecap="round"/><circle cx="84" cy="24" r="10" fill="#ffe2a0"/>',
  veil: '<path d="M55 8 Q92 30 86 66 Q80 98 55 104 Q30 98 24 66 Q18 30 55 8Z" fill="#c9a2ff" opacity=".8"/><path d="M55 30 q14 20 0 40 q-14 -20 0 -40Z" fill="#fff0ff"/>',
  heart: '<path d="M55 96 Q8 62 20 32 Q30 10 55 28 Q80 10 90 32 Q102 62 55 96Z" fill="#e0455a"/><path d="M30 48 h16 l6 -12 l8 22 l6 -10 h14" stroke="#fff0f0" stroke-width="5" fill="none" stroke-linecap="round"/>',
  wildfire: '<path d="M22 98 Q8 58 34 40 Q30 62 44 66 Q40 30 62 10 Q66 36 82 48 Q102 68 88 90 Q74 106 48 104Z" fill="#f06414"/><path d="M50 98 Q36 74 54 58 Q58 76 68 76 Q84 88 70 100Z" fill="#ffd98a"/>',
  phoenix: '<path d="M55 96 Q30 66 44 40 Q26 44 16 30 Q40 28 50 14 Q58 30 78 26 Q66 40 70 56 Q84 72 68 90Z" fill="#ffb45e"/><circle cx="60" cy="44" r="5" fill="#7a2c08"/>',
  avalanche: '<path d="M8 96 L44 26 L66 62 L82 34 L104 96Z" fill="#dfe9f2"/><path d="M44 26 L56 50 L44 62 L34 46Z" fill="#ffffff"/><circle cx="26" cy="84" r="9" fill="#c8d6e4"/><circle cx="88" cy="88" r="11" fill="#c8d6e4"/>',
  dagger: '<path d="M72 10 L92 16 L50 72 L38 60Z" fill="#bfefff" opacity=".9"/><path d="M38 60 L20 84 M34 52 L52 70" stroke="#2c5a6e" stroke-width="8" stroke-linecap="round"/>',
  rhythm: '<circle cx="36" cy="80" r="15" fill="#ffd98a"/><circle cx="82" cy="70" r="15" fill="#ff9ad5"/><path d="M50 80 V26 L96 16 V70 M50 40 L96 30" stroke="#f3e5cf" stroke-width="7" fill="none"/>',
  root: '<path d="M55 8 v44 M55 52 Q34 62 28 92 M55 52 Q76 62 84 92 M55 52 v48 M40 34 Q24 30 16 16 M70 34 Q86 30 94 16" stroke="#7fae6b" stroke-width="9" fill="none" stroke-linecap="round"/>',
  backdraft: '<path d="M14 70 Q40 30 78 38 Q96 42 92 58 Q88 72 72 66 Q84 54 70 50 Q40 44 28 78Z" fill="#ff8a3c"/><path d="M22 92 Q52 62 92 74" stroke="#ffd98a" stroke-width="8" fill="none" stroke-linecap="round"/>',
  held: '<path d="M28 78 Q55 96 82 78 L74 60 Q55 72 36 60Z" fill="#f0c8a0"/><path d="M55 16 Q78 44 70 62 Q62 76 48 68 Q34 58 42 38 Q46 50 55 50 Q48 32 55 16Z" fill="#ffb45e"/>',
  inferno: '<circle cx="55" cy="58" r="34" fill="#f06414"/><path d="M55 6 Q66 30 88 34 Q70 44 74 64 Q92 60 96 78 Q76 74 66 92 Q58 74 40 80 Q48 62 30 56 Q48 48 44 28 Q54 40 55 6Z" fill="#ff8a3c"/><circle cx="55" cy="58" r="15" fill="#ffe9b0"/>',
  rekindle: '<path d="M30 88 Q14 58 36 40 Q34 58 48 60 Q44 30 64 14 Q68 38 84 48 Q98 68 82 86 Q64 100 44 96Z" fill="#ffb45e"/><path d="M55 96 Q40 76 54 60 Q60 74 68 72 Q80 84 66 96Z" fill="#fff3c0"/>',
  dance: '<path d="M55 10 Q70 34 62 52 Q84 44 92 62 Q74 64 72 84 Q60 70 46 80 Q48 62 30 58 Q46 50 42 32 Q52 44 55 10Z" fill="#ff9ad5"/><circle cx="28" cy="88" r="7" fill="#ffd98a"/><circle cx="86" cy="92" r="6" fill="#ffd98a"/>',
};

export function cardArtSvg(icon, hue) {
  const path = ICON_PATHS[icon] || ICON_PATHS.flame;
  return `
  <svg viewBox="0 0 110 110" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cg${hue}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 65% 30%)"/>
      <stop offset="1" stop-color="hsl(${hue + 24} 80% 14%)"/>
    </linearGradient></defs>
    <rect width="110" height="110" fill="url(#cg${hue})"/>
    <circle cx="86" cy="20" r="26" fill="hsl(${hue} 90% 65%)" opacity=".35"/>
    <circle cx="55" cy="56" r="40" fill="hsl(${hue} 95% 70%)" opacity=".16"/>
    <path d="M0 96 L26 66 L48 88 L72 60 L110 92 L110 110 L0 110Z" fill="#14070b" opacity=".55"/>
    <g transform="translate(0 2)">${path}</g>
    <circle cx="16" cy="18" r="2.4" fill="#ffe9c4" opacity=".8"/>
    <circle cx="96" cy="52" r="2" fill="#ffe9c4" opacity=".7"/>
    <circle cx="24" cy="52" r="1.8" fill="#ffe9c4" opacity=".6"/>
    <rect x="3" y="3" width="104" height="104" fill="none" stroke="hsl(${hue} 85% 72%)" stroke-width="2" opacity=".45"/>
  </svg>`;
}
