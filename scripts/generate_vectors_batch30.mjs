import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const W = 3000;
const H = 2000;
const OUT_DIR = path.resolve('02_production/vector_batch_30');
fs.mkdirSync(OUT_DIR, { recursive: true });

const CHROME_PATH = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((p) => fs.existsSync(p));

function wrapSvg(defs, body) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
${defs}
  </defs>
${body}
</svg>
`;
}

// ============================================================================
// LOCKED MASTER STYLE BIBLE — "MODERN ROMANCE" GEOMETRIC FLAT COLLECTION
// (100% Isolated Pure Editable Assets — 0 Patterns — 0 Text Tags!)
// ============================================================================
const C = {
  plum: '#2B1429',      // Primary structural dark anchor
  plumMid: '#4A2146',   // Secondary deep tone
  crimson: '#D6334E',   // Hero romantic accent
  blush: '#F28CA2',     // Soft dusty rose
  coral: '#E56B4E',     // Warm editorial terracotta-coral
  cream: '#FAF3E8',     // Clean gallery cream neutral
  creamDark: '#EDE0CE', // Soft warm sand
  sage: '#2D7A62',      // Fresh botanical contrast
  sageLight: '#5BA38A', // Secondary botanical highlight
  gold: '#F4B942',      // Celebratory spark accent
  skinLight: '#F3C7AE',
  skinWarm: '#D69676',
};

function flatHeart(cx, cy, s, fillLeft, fillRight = null, rotDeg = 0) {
  const r = fillRight || fillLeft;
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rotDeg}) scale(${(s / 100).toFixed(3)})">
    <path d="M 0 -22 C 0 -62, -52 -78, -76 -42 C -98 -8, -72 42, 0 88 Z" fill="${fillLeft}"/>
    <path d="M 0 -22 C 0 -62, 52 -78, 76 -42 C 98 -8, 72 42, 0 88 Z" fill="${r}"/>
  </g>`;
}

function flatStar(cx, cy, r, fill) {
  const ir = r * 0.25;
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy - ir} ${cx + r} ${cy} Q ${cx} ${cy + ir} ${cx} ${cy + r} Q ${cx} ${cy + ir} ${cx - r} ${cy} Q ${cx} ${cy - ir} ${cx} ${cy - r} Z" fill="${fill}"/>`;
}

function flatRose(cx, cy, r, cOuter = C.crimson, cMid = C.blush, cCore = C.gold) {
  return `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)})">
    <circle cx="0" cy="0" r="${r}" fill="${cOuter}"/>
    <path d="M ${(-r * 0.85).toFixed(1)} 0 A ${(r * 0.85).toFixed(1)} ${(r * 0.85).toFixed(1)} 0 0 1 ${(r * 0.85).toFixed(1)} 0 Z" fill="${cMid}"/>
    <circle cx="0" cy="${(r * 0.12).toFixed(1)}" r="${(r * 0.56).toFixed(1)}" fill="${cOuter}"/>
    <path d="M 0 ${(-r * 0.42).toFixed(1)} A ${(r * 0.42).toFixed(1)} ${(r * 0.42).toFixed(1)} 0 1 0 0 ${(r * 0.42).toFixed(1)} Z" fill="${cMid}"/>
    <circle cx="0" cy="0" r="${(r * 0.24).toFixed(1)}" fill="${cCore}"/>
  </g>`;
}

function flatLeaf(x, y, len, wid, rotDeg, fillLeft = C.sage, fillRight = C.sageLight) {
  return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rotDeg})">
    <path d="M 0 0 C ${(-wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(-wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillLeft}"/>
    <path d="M 0 0 C ${(wid).toFixed(1)} ${(-len * 0.3).toFixed(1)}, ${(wid * 0.9).toFixed(1)} ${(-len * 0.78).toFixed(1)}, 0 ${(-len).toFixed(1)} Z" fill="${fillRight}"/>
  </g>`;
}

function flatNote(cx, cy, s, fill) {
  return `<g transform="translate(${cx},${cy}) scale(${(s / 100).toFixed(3)})">
    <ellipse cx="-26" cy="48" rx="34" ry="24" transform="rotate(-18 -26 48)" fill="${fill}"/>
    <ellipse cx="44" cy="34" rx="34" ry="24" transform="rotate(-18 44 34)" fill="${fill}"/>
    <rect x="-6" y="-62" width="16" height="106" fill="${fill}"/>
    <rect x="64" y="-76" width="16" height="106" fill="${fill}"/>
    <polygon points="-6,-62 80,-78 80,-52 -6,-36" fill="${fill}"/>
  </g>`;
}

// ============================================================================
// S146: SMARTPHONE POPPING OUT LOVE CHAT BUBBLES & FLOATING HEARTS HERO
// ============================================================================
function buildS146() {
  const body = `
  <g id="valentine_geometric_flat_smartphone_love_chat_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="760" ry="50" fill="${C.creamDark}"/>

    <!-- Flanking Botanical Leaves -->
    ${flatLeaf(1035, 1625, 295, 72, -46, C.sage, C.sageLight)}
    ${flatLeaf(1965, 1625, 295, 72, 46, C.sage, C.sageLight)}
    ${flatRose(1015, 1665, 82, C.crimson, C.blush, C.gold)}

    <!-- Generic Sleek Smartphone Chassis (Center) -->
    <g id="smartphone_body" transform="translate(1500, 1025)">
      <!-- Outer Plum Frame -->
      <rect x="-355" y="-695" width="710" height="1390" rx="82" fill="${C.plum}"/>
      <!-- Subtle Gold Inner Bezel -->
      <rect x="-332" y="-672" width="664" height="1344" rx="68" fill="${C.plumMid}"/>
      <!-- Warm Cream Screen -->
      <rect x="-305" y="-642" width="610" height="1284" rx="52" fill="${C.cream}"/>
      <!-- Top Header Bar (Blush) -->
      <path d="M -305 -590 Q -305 -642 -253 -642 L 253 -642 Q 305 -642 305 -590 L 305 -485 L -305 -485 Z" fill="${C.blush}"/>
      <circle cx="-195" cy="-560" r="44" fill="${C.plum}"/>
      ${flatHeart(-195, -557, 28, C.gold, C.coral)}
      <rect x="-125" y="-582" width="225" height="22" rx="11" fill="${C.cream}"/>
      <rect x="-125" y="-545" width="145" height="16" rx="8" fill="${C.plumMid}"/>

      <!-- In-Screen Chat Bubbles -->
      <!-- Incoming Left Bubble -->
      <rect x="-255" y="-425" width="385" height="135" rx="34" fill="${C.creamDark}"/>
      <rect x="-215" y="-382" width="275" height="20" rx="10" fill="${C.plumMid}"/>
      <rect x="-215" y="-342" width="185" height="20" rx="10" fill="${C.blush}"/>

      <!-- Outgoing Right Crimson Heart Bubble -->
      <rect x="-115" y="-235" width="370" height="185" rx="38" fill="${C.crimson}"/>
      ${flatHeart(70, -138, 72, C.cream, C.gold)}

      <!-- Incoming Left Bubble 2 -->
      <rect x="-255" y="10" width="365" height="135" rx="34" fill="${C.blush}"/>
      <rect x="-215" y="52" width="255" height="20" rx="10" fill="${C.cream}"/>
      <rect x="-215" y="92" width="165" height="20" rx="10" fill="${C.cream}"/>

      <!-- Outgoing Right Gold Voice/Media Bubble -->
      <rect x="-135" y="205" width="390" height="135" rx="34" fill="${C.gold}"/>
      <circle cx="-75" cy="272" r="34" fill="${C.plum}"/>
      <polygon points="-85,256 -55,272 -85,288" fill="${C.cream}"/>
      <rect x="-18" y="254" width="18" height="36" rx="9" fill="${C.plum}"/>
      <rect x="16" y="240" width="18" height="64" rx="9" fill="${C.plum}"/>
      <rect x="50" y="250" width="18" height="44" rx="9" fill="${C.plum}"/>
      <rect x="84" y="236" width="18" height="72" rx="9" fill="${C.plum}"/>
      <rect x="118" y="252" width="18" height="40" rx="9" fill="${C.plum}"/>
      <rect x="152" y="260" width="18" height="24" rx="9" fill="${C.plum}"/>

      <!-- Bottom Input Bar & Heart Send Button -->
      <rect x="-255" y="455" width="395" height="96" rx="48" fill="${C.creamDark}"/>
      <rect x="-215" y="492" width="215" height="22" rx="11" fill="${C.plumMid}" opacity="0.45"/>
      <circle cx="205" cy="503" r="52" fill="${C.crimson}"/>
      ${flatHeart(205, 506, 36, C.cream, C.gold)}
    </g>

    <!-- Popping Floating 3D-Layered Chat Bubbles Outside Phone -->
    <g id="popping_bubble_left" transform="translate(885, 745) rotate(-8)">
      <rect x="-185" y="-115" width="370" height="215" rx="44" fill="${C.coral}"/>
      <polygon points="105,95 165,148 165,65" fill="${C.coral}"/>
      ${flatHeart(0, -6, 86, C.cream, C.gold)}
    </g>

    <g id="popping_bubble_right" transform="translate(2125, 1025) rotate(8)">
      <rect x="-185" y="-105" width="370" height="205" rx="44" fill="${C.plum}"/>
      <polygon points="-105,95 -165,145 -165,65" fill="${C.plum}"/>
      ${flatHeart(-68, -2, 54, C.blush, C.crimson)}
      <rect x="12" y="-26" width="122" height="20" rx="10" fill="${C.gold}"/>
      <rect x="12" y="14" width="88" height="20" rx="10" fill="${C.cream}"/>
    </g>

    <!-- Floating Hearts & Sparkles -->
    ${flatHeart(2085, 565, 92, C.crimson, C.blush, 14)}
    ${flatHeart(965, 425, 64, C.gold, C.coral, -14)}
    ${flatStar(1500, 215, 52, C.gold)}
    ${flatStar(745, 1085, 44, C.gold)}
    ${flatStar(2285, 1345, 44, C.gold)}
    <circle cx="1925" cy="365" r="18" fill="${C.blush}"/>
    <circle cx="1115" cy="315" r="16" fill="${C.crimson}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S147: LAPTOP LONG-DISTANCE ROMANCE VIDEO CALL HERO
// ============================================================================
function buildS147() {
  const body = `
  <g id="valentine_geometric_flat_laptop_video_call_romance_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="955" ry="52" fill="${C.creamDark}"/>

    <!-- Flanking Botanicals -->
    ${flatLeaf(665, 1615, 295, 72, -46, C.sage, C.sageLight)}
    ${flatLeaf(2335, 1615, 295, 72, 46, C.sage, C.sageLight)}

    <!-- OPEN LAPTOP CHASSIS -->
    <g id="laptop_video_call" transform="translate(1500, 1145)">
      <!-- Screen Lid Frame -->
      <rect x="-665" y="-545" width="1330" height="895" rx="48" fill="${C.plum}"/>
      <!-- Webcam Dot -->
      <circle cx="0" cy="-512" r="12" fill="${C.gold}"/>
      <!-- Warm Cream Video Call Screen -->
      <rect x="-615" y="-482" width="1230" height="782" rx="24" fill="${C.cream}"/>

      <!-- Soft Arch Backdrop Inside Video Call -->
      <path d="M -325 300 L -325 -145 A 325 325 0 0 1 325 -145 L 325 300 Z" fill="${C.blush}" opacity="0.38"/>

      <!-- Main Video-Call Partner Portrait (Editorial Flat Character) -->
      <g id="video_call_partner" transform="translate(-45, 55)">
        <!-- Shoulders Sweater (Coral / Crimson) -->
        <path d="M -235 245 C -235 75, -145 15, 0 15 C 145 15, 235 75, 235 245 Z" fill="${C.coral}"/>
        <path d="M 0 15 C 145 15, 235 75, 235 245 L 0 245 Z" fill="${C.crimson}"/>
        <!-- Waving Hand Greeting on Screen -->
        <path d="M 165 135 C 235 65, 265 15, 255 -35" fill="none" stroke="${C.crimson}" stroke-width="54" stroke-linecap="round"/>
        <circle cx="255" cy="-45" r="36" fill="${C.skinLight}"/>
        <!-- Hair Back & Neck -->
        <path d="M -135 -185 C -165 -35, -115 25, 0 25 C 115 25, 165 -35, 135 -185 Z" fill="${C.plum}"/>
        <rect x="-34" y="-85" width="68" height="105" rx="28" fill="${C.skinLight}"/>
        <!-- Head & Bangs -->
        <circle cx="0" cy="-185" r="118" fill="${C.skinLight}"/>
        <path d="M -118 -205 C -98 -315, 98 -315, 118 -205 C 62 -232, -18 -238, -118 -205 Z" fill="${C.plum}"/>
        <!-- Happy Eyes, Blush & Smile -->
        <circle cx="-42" cy="-182" r="11" fill="${C.plum}"/>
        <circle cx="42" cy="-182" r="11" fill="${C.plum}"/>
        <circle cx="-68" cy="-152" r="22" fill="${C.blush}" opacity="0.72"/>
        <circle cx="68" cy="-152" r="22" fill="${C.blush}" opacity="0.72"/>
        <path d="M -28 -142 Q 0 -116 28 -142" fill="none" stroke="${C.plum}" stroke-width="10" stroke-linecap="round"/>
      </g>

      <!-- Picture-in-Picture Self-View Card (Top-Right of Screen) -->
      <g id="pip_self_view" transform="translate(415, -315)">
        <rect x="-155" y="-125" width="310" height="250" rx="24" fill="${C.plum}"/>
        <rect x="-142" y="-112" width="284" height="224" rx="18" fill="${C.creamDark}"/>
        <path d="M -85 112 C -85 35, 85 35, 85 112 Z" fill="${C.sage}"/>
        <circle cx="0" cy="-18" r="52" fill="${C.skinWarm}"/>
        <path d="M -52 -24 C -48 -82, 42 -84, 54 -28 C 22 -38, -22 -42, -52 -24 Z" fill="${C.plum}"/>
        ${flatHeart(92, -68, 28, C.crimson, C.coral)}
      </g>

      <!-- Bottom Call Control Dock -->
      <rect x="-245" y="185" width="490" height="92" rx="46" fill="${C.plum}"/>
      <circle cx="-135" cy="231" r="30" fill="${C.gold}"/>
      <circle cx="0" cy="231" r="34" fill="${C.crimson}"/>
      ${flatHeart(0, 234, 24, C.cream, C.cream)}
      <circle cx="135" cy="231" r="30" fill="${C.sageLight}"/>

      <!-- Laptop Keyboard Deck Base -->
      <path d="M -825 350 L 825 350 L 765 445 C 745 475, 705 485, 655 485 L -655 485 C -705 485, -745 475, -765 445 Z" fill="${C.plumMid}"/>
      <rect x="-825" y="350" width="1650" height="36" rx="18" fill="${C.gold}"/>
      <rect x="-145" y="350" width="290" height="24" rx="12" fill="${C.plum}"/>
    </g>

    <!-- Floating Long-Distance Heart Connection Arc Above Laptop -->
    <g id="ldr_heart_connection">
      <path d="M 965 565 Q 1500 265 2035 565" fill="none" stroke="${C.gold}" stroke-width="14" stroke-dasharray="22 22" stroke-linecap="round"/>
      ${flatHeart(1500, 385, 108, C.crimson, C.coral)}
      ${flatHeart(1025, 485, 62, C.blush, C.crimson, -16)}
      ${flatHeart(1975, 485, 62, C.gold, C.coral, 16)}
      ${flatStar(1245, 315, 44, C.gold)}
      ${flatStar(1755, 315, 44, C.gold)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S148: RETRO MIXTAPE CASSETTE, HEADPHONES & LOVE SOUNDWAVES HERO
// ============================================================================
function buildS148() {
  const body = `
  <g id="valentine_geometric_flat_retro_cassette_headphones_love_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1765" rx="845" ry="52" fill="${C.creamDark}"/>

    <!-- Rhythmic Background Geometric Audio Equalizer Bars -->
    <g id="audio_equalizer_bars" opacity="0.85">
      <rect x="745" y="965" width="38" height="225" rx="19" fill="${C.blush}"/>
      <rect x="815" y="845" width="38" height="345" rx="19" fill="${C.gold}"/>
      <rect x="885" y="915" width="38" height="275" rx="19" fill="${C.coral}"/>
      <rect x="2077" y="915" width="38" height="275" rx="19" fill="${C.coral}"/>
      <rect x="2147" y="845" width="38" height="345" rx="19" fill="${C.gold}"/>
      <rect x="2217" y="965" width="38" height="225" rx="19" fill="${C.blush}"/>
    </g>

    <!-- OVER-EAR WIRELESS HEADPHONES ARCHING OVER CASSETTE -->
    <g id="geometric_headphones" transform="translate(1500, 1025)">
      <!-- Outer Gold Headband Arch -->
      <path d="M -545 145 L -545 -125 A 545 545 0 0 1 545 -125 L 545 145" fill="none" stroke="${C.gold}" stroke-width="64" stroke-linecap="round"/>
      <!-- Soft Plum Top Cushion -->
      <path d="M -295 -595 A 545 545 0 0 1 295 -595" fill="none" stroke="${C.plum}" stroke-width="86" stroke-linecap="round"/>

      <!-- Left Earcup (Crimson / Coral + Plum Pad) -->
      <rect x="-615" y="45" width="145" height="345" rx="72" fill="${C.crimson}"/>
      <rect x="-505" y="65" width="88" height="305" rx="44" fill="${C.plum}"/>
      <circle cx="-555" cy="218" r="36" fill="${C.gold}"/>

      <!-- Right Earcup (Coral / Crimson + Plum Pad) -->
      <rect x="470" y="45" width="145" height="345" rx="72" fill="${C.coral}"/>
      <rect x="417" y="65" width="88" height="305" rx="44" fill="${C.plum}"/>
      <circle cx="555" cy="218" r="36" fill="${C.gold}"/>
    </g>

    <!-- RETRO VALENTINE MIXTAPE CASSETTE (Centered Hero Foreground) -->
    <g id="retro_love_cassette" transform="translate(1500, 1295)">
      <!-- Outer Plum Cassette Shell -->
      <rect x="-415" y="-265" width="830" height="530" rx="44" fill="${C.plum}"/>
      <!-- Corner Screw Dots -->
      <circle cx="-365" cy="-215" r="14" fill="${C.gold}"/>
      <circle cx="365" cy="-215" r="14" fill="${C.gold}"/>
      <circle cx="-365" cy="215" r="14" fill="${C.gold}"/>
      <circle cx="365" cy="215" r="14" fill="${C.gold}"/>

      <!-- Warm Cream Sticker Label with Retro Stripes -->
      <rect x="-345" y="-205" width="690" height="335" rx="22" fill="${C.cream}"/>
      <rect x="-345" y="-205" width="690" height="68" rx="16" fill="${C.crimson}"/>
      <rect x="-345" y="-137" width="690" height="28" fill="${C.blush}"/>
      <rect x="-345" y="-109" width="690" height="18" fill="${C.gold}"/>

      <!-- Center Tape Window & Twin Rotating Gold Reels -->
      <rect x="-255" y="-58" width="510" height="152" rx="76" fill="${C.plumMid}"/>
      <!-- Left Reel -->
      <circle cx="-145" cy="18" r="58" fill="${C.gold}"/>
      <circle cx="-145" cy="18" r="24" fill="${C.plum}"/>
      <!-- Right Reel -->
      <circle cx="145" cy="18" r="58" fill="${C.gold}"/>
      <circle cx="145" cy="18" r="24" fill="${C.plum}"/>
      <!-- Center Heart Window Emblem -->
      ${flatHeart(0, 22, 48, C.crimson, C.blush)}

      <!-- Bottom Trapezoid Tape Housing -->
      <polygon points="-255,265 -215,165 215,165 255,265" fill="${C.plumMid}"/>
      <circle cx="-135" cy="218" r="18" fill="${C.gold}"/>
      <circle cx="135" cy="218" r="18" fill="${C.gold}"/>
      <rect x="-55" y="205" width="110" height="26" rx="13" fill="${C.coral}"/>
    </g>

    <!-- Floating Musical Notes, Hearts & Sparkles -->
    ${flatHeart(1500, 745, 118, C.crimson, C.coral)}
    ${flatNote(1165, 685, 115, C.plum)}
    ${flatNote(1835, 685, 115, C.sage)}
    ${flatStar(1500, 245, 54, C.gold)}
    ${flatStar(915, 565, 44, C.gold)}
    ${flatStar(2085, 565, 44, C.gold)}
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S149: SET OF 6 DIGITAL LOVE & MODERN DATING UI ICONS (3x2 MEDALLIONS)
// ============================================================================
function buildS149() {
  const body = `
  <g id="valentine_geometric_flat_digital_love_ui_pack_set">
    <!-- ITEM 1 (Top-Left: 560, 540): Heart Notification Bell -->
    <g id="ui_01_heart_notification_bell" transform="translate(560, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <circle cx="0" cy="142" r="38" fill="${C.plum}"/>
      <path d="M -135 125 L 135 125 C 125 65, 108 25, 108 -35 A 108 108 0 0 0 -108 -35 C -108 25, -125 65, -135 125 Z" fill="${C.gold}"/>
      <path d="M 0 -143 A 108 108 0 0 1 108 -35 C 108 25, 125 65, 135 125 L 0 125 Z" fill="${C.coral}"/>
      <rect x="-155" y="108" width="310" height="32" rx="16" fill="${C.plum}"/>
      <circle cx="0" cy="-152" r="24" fill="${C.plum}"/>
      <!-- Crimson Heart Notification Badge -->
      <circle cx="105" cy="-105" r="64" fill="${C.crimson}"/>
      ${flatHeart(105, -101, 42, C.cream, C.gold)}
      ${flatStar(-165, -135, 28, C.gold)}
    </g>

    <!-- ITEM 2 (Top-Center: 1500, 540): Overlapping Love Chat Bubbles -->
    <g id="ui_02_love_chat_bubbles" transform="translate(1500, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Back Plum Chat Bubble -->
      <g transform="translate(55, -52)">
        <rect x="-145" y="-95" width="290" height="175" rx="38" fill="${C.plum}"/>
        <polygon points="65,75 115,125 115,52" fill="${C.plum}"/>
        <rect x="-92" y="-32" width="184" height="18" rx="9" fill="${C.gold}"/>
        <rect x="-92" y="8" width="128" height="18" rx="9" fill="${C.blush}"/>
      </g>
      <!-- Front Blush Heart Chat Bubble -->
      <g transform="translate(-52, 65)">
        <rect x="-148" y="-95" width="296" height="178" rx="38" fill="${C.blush}"/>
        <polygon points="-65,75 -118,125 -118,52" fill="${C.blush}"/>
        ${flatHeart(0, -4, 62, C.crimson, C.cream)}
      </g>
      ${flatStar(-165, -145, 28, C.gold)}
    </g>

    <!-- ITEM 3 (Top-Right: 2440, 540): Fanned Dating Match Cards -->
    <g id="ui_03_dating_match_cards" transform="translate(2440, 550)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Back Left Tilted Card -->
      <g transform="translate(-58, -12) rotate(-14)">
        <rect x="-105" y="-145" width="210" height="290" rx="26" fill="${C.plum}"/>
        <circle cx="0" cy="-22" r="54" fill="${C.gold}"/>
        <rect x="-65" y="65" width="130" height="18" rx="9" fill="${C.blush}"/>
      </g>
      <!-- Front Right Tilted Match Card -->
      <g transform="translate(52, 12) rotate(10)">
        <rect x="-105" y="-145" width="210" height="290" rx="26" fill="${C.crimson}"/>
        <rect x="-82" y="-122" width="164" height="164" rx="18" fill="${C.cream}"/>
        ${flatHeart(0, -36, 62, C.crimson, C.coral)}
        <rect x="-62" y="72" width="124" height="18" rx="9" fill="${C.gold}"/>
      </g>
      ${flatStar(165, -145, 30, C.gold)}
    </g>

    <!-- ITEM 4 (Bottom-Left: 560, 1460): Voice Note Love Audio Pill -->
    <g id="ui_04_voice_note_wave" transform="translate(560, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <rect x="-215" y="-88" width="430" height="165" rx="82" fill="${C.plum}"/>
      <!-- Crimson Play Circle -->
      <circle cx="-128" cy="-5" r="56" fill="${C.crimson}"/>
      <polygon points="-144,-32 -98,-5 -144,22" fill="${C.cream}"/>
      <!-- Soundwave Bars -->
      <rect x="-42" y="-28" width="20" height="46" rx="10" fill="${C.gold}"/>
      <rect x="-6" y="-52" width="20" height="94" rx="10" fill="${C.blush}"/>
      <rect x="30" y="-36" width="20" height="62" rx="10" fill="${C.gold}"/>
      <rect x="66" y="-58" width="20" height="106" rx="10" fill="${C.coral}"/>
      <rect x="102" y="-32" width="20" height="54" rx="10" fill="${C.gold}"/>
      <rect x="138" y="-20" width="20" height="30" rx="10" fill="${C.blush}"/>
      ${flatHeart(0, -148, 52, C.crimson, C.coral)}
    </g>

    <!-- ITEM 5 (Bottom-Center: 1500, 1460): Location Heart Pin on Map -->
    <g id="ui_05_location_heart_pin" transform="translate(1500, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Folded Sage Map Base -->
      <polygon points="-185,155 -65,112 65,155 185,112 185,205 65,235 -65,195 -185,235" fill="${C.sage}"/>
      <polygon points="-65,112 65,155 65,235 -65,195" fill="${C.sageLight}"/>
      <!-- Sculpted Crimson/Coral Map Pin -->
      <path d="M 0 135 C -95 45, -135 -18, -135 -82 A 135 135 0 0 1 135 -82 C 135 -18, 95 45, 0 135 Z" fill="${C.crimson}"/>
      <path d="M 0 -217 A 135 135 0 0 1 135 -82 C 135 -18, 95 45, 0 135 Z" fill="${C.coral}"/>
      <circle cx="0" cy="-82" r="76" fill="${C.cream}"/>
      ${flatHeart(0, -78, 52, C.plum, C.crimson)}
    </g>

    <!-- ITEM 6 (Bottom-Right: 2440, 1460): Digital Love Inbox Tray -->
    <g id="ui_06_email_love_inbox" transform="translate(2440, 1470)">
      <circle cx="0" cy="-10" r="245" fill="${C.cream}" opacity="0.85"/>
      <!-- Flying Love Message Card Rising Out -->
      <rect x="-125" y="-165" width="250" height="215" rx="22" fill="${C.creamDark}"/>
      ${flatHeart(0, -75, 58, C.crimson, C.coral)}
      <!-- Front Geometric Inbox Tray -->
      <path d="M -185 15 L -75 15 C -65 65, 65 65, 75 15 L 185 15 L 185 158 C 185 182, 165 198, 142 198 L -142 198 C -165 198, -185 182, -185 158 Z" fill="${C.plum}"/>
      <rect x="-185" y="158" width="370" height="22" rx="11" fill="${C.gold}"/>
      ${flatStar(-165, -145, 28, C.gold)}
      ${flatStar(165, -135, 24, C.crimson)}
    </g>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// S150: FLOATING LOVE SONG PLAYLIST MUSIC PLAYER CARD HERO (0 <text> TAGS)
// ============================================================================
function buildS150() {
  const body = `
  <g id="valentine_geometric_flat_love_playlist_player_hero">
    <!-- Ground Shadow -->
    <ellipse cx="1500" cy="1775" rx="795" ry="50" fill="${C.creamDark}"/>

    <!-- Flanking Botanical Leaves & Bauhaus Roses -->
    <g id="player_botanicals">
      ${flatLeaf(945, 1465, 315, 76, -48, C.sage, C.sageLight)}
      ${flatLeaf(2055, 1465, 315, 76, 48, C.sage, C.sageLight)}
      ${flatLeaf(995, 785, 245, 60, -38, C.sageLight, C.sage)}
      ${flatLeaf(2005, 785, 245, 60, 38, C.sageLight, C.sage)}
      ${flatRose(895, 1525, 92, C.crimson, C.blush, C.gold)}
      ${flatRose(2105, 1525, 92, C.coral, C.blush, C.gold)}
    </g>

    <!-- FLOATING EDITORIAL MUSIC PLAYER CARD -->
    <g id="love_playlist_card" transform="translate(1500, 1005)">
      <!-- Outer Plum Card Frame -->
      <rect x="-465" y="-695" width="930" height="1390" rx="64" fill="${C.plum}"/>
      <!-- Inner Warm Cream Card Surface -->
      <rect x="-428" y="-658" width="856" height="1316" rx="48" fill="${C.cream}"/>

      <!-- Bauhaus Editorial Album Cover Square -->
      <g id="album_cover_art" transform="translate(0, -215)">
        <rect x="-365" y="-365" width="730" height="730" rx="36" fill="${C.blush}"/>
        <!-- Sunset Arch & Golden Sun Inside Album Art -->
        <path d="M -365 365 L -365 65 A 365 365 0 0 1 365 65 L 365 365 Z" fill="${C.plum}"/>
        <circle cx="0" cy="-65" r="205" fill="${C.gold}"/>
        ${flatHeart(0, -55, 138, C.crimson, C.coral)}
        ${flatLeaf(-165, 315, 185, 48, -32, C.sage, C.sageLight)}
        ${flatLeaf(165, 315, 185, 48, 32, C.sage, C.sageLight)}
        ${flatStar(-245, -245, 38, C.cream)}
        ${flatStar(245, -245, 38, C.cream)}
      </g>

      <!-- Track Title Bars & Heart Like Button (Pure Geometric, 0 Text Tags) -->
      <rect x="-355" y="215" width="445" height="32" rx="16" fill="${C.plum}"/>
      <rect x="-355" y="268" width="285" height="22" rx="11" fill="${C.coral}"/>
      ${flatHeart(315, 255, 58, C.crimson, C.blush)}

      <!-- Audio Progress Scrubber Bar -->
      <rect x="-355" y="365" width="710" height="22" rx="11" fill="${C.creamDark}"/>
      <rect x="-355" y="365" width="445" height="22" rx="11" fill="${C.crimson}"/>
      <circle cx="90" cy="376" r="26" fill="${C.gold}"/>
      <circle cx="90" cy="376" r="12" fill="${C.plum}"/>

      <!-- Playback Controls (Prev / Hero Play Circle / Next) -->
      <!-- Previous -->
      <g transform="translate(-215, 515)">
        <rect x="-38" y="-36" width="16" height="72" rx="8" fill="${C.plum}"/>
        <polygon points="34,-36 -22,0 34,36" fill="${C.plum}"/>
      </g>
      <!-- Center Play Circle -->
      <circle cx="0" cy="515" r="88" fill="${C.plum}"/>
      <circle cx="0" cy="515" r="72" fill="${C.gold}"/>
      <polygon points="-22,475 42,515 -22,555" fill="${C.plum}"/>
      <!-- Next -->
      <g transform="translate(215, 515)">
        <polygon points="-34,-36 22,0 -34,36" fill="${C.plum}"/>
        <rect x="22" y="-36" width="16" height="72" rx="8" fill="${C.plum}"/>
      </g>
    </g>

    <!-- Floating Musical Notes & Sparkles -->
    ${flatNote(865, 545, 115, C.crimson)}
    ${flatNote(2135, 545, 115, C.plum)}
    ${flatStar(1500, 195, 54, C.gold)}
    ${flatStar(765, 1025, 46, C.gold)}
    ${flatStar(2235, 1025, 46, C.gold)}
    <circle cx="1015" cy="325" r="18" fill="${C.blush}"/>
    <circle cx="1985" cy="325" r="18" fill="${C.gold}"/>
  </g>`;

  return wrapSvg('', body);
}

// ============================================================================
// ASSET MANIFEST & GATE 1 AUTOMATED AUDIT + PUPPETEER VISUAL QC RENDERER
// ============================================================================
const ASSETS = [
  { id: 'S146', file: 'S146_valentine_geometric_flat_smartphone_love_chat_hero_vector.svg', build: buildS146 },
  { id: 'S147', file: 'S147_valentine_geometric_flat_laptop_video_call_romance_hero_vector.svg', build: buildS147 },
  { id: 'S148', file: 'S148_valentine_geometric_flat_retro_cassette_headphones_love_hero_vector.svg', build: buildS148 },
  { id: 'S149', file: 'S149_valentine_geometric_flat_digital_love_ui_pack_set_vector.svg', build: buildS149 },
  { id: 'S150', file: 'S150_valentine_geometric_flat_love_playlist_player_hero_vector.svg', build: buildS150 },
];

const FORBIDDEN = /<(image|filter|feGaussianBlur|feDropShadow|script|foreignObject|text|tspan|style|pattern)\b/i;

async function main() {
  const filterArgs = process.argv.slice(2).map((a) => a.toUpperCase());
  const targets = filterArgs.length ? ASSETS.filter((a) => filterArgs.includes(a.id)) : ASSETS;

  console.log(`Generating ${targets.length} pure editable SVGs in ${OUT_DIR}...`);
  for (const a of targets) {
    const svg = a.build();
    const outPath = path.join(OUT_DIR, a.file);
    fs.writeFileSync(outPath, svg, 'utf8');

    const bad = svg.match(FORBIDDEN);
    const kb = (Buffer.byteLength(svg, 'utf8') / 1024).toFixed(1);
    const mp = ((W * H) / 1e6).toFixed(2);
    if (bad) {
      throw new Error(`GATE 1 FAIL on ${a.id}: forbidden tag <${bad[1]}> found!`);
    }
    console.log(`[GATE 1 PASS] ${a.id} -> ${a.file} (${kb} KB | ${W}x${H} = ${mp} MP | 0 forbidden/pattern tags)`);
  }

  if (!CHROME_PATH) {
    console.warn('Chrome/Edge not found; skipping QC PNG render.');
    return;
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    pipe: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 1 });

    for (const a of targets) {
      const svgContent = fs.readFileSync(path.join(OUT_DIR, a.file), 'utf8');
      await page.setContent(`<!DOCTYPE html>
<html><head><style>
  html, body { margin: 0; padding: 0; width: 1500px; height: 1000px; background: #ffffff; overflow: hidden; }
  svg { width: 1500px; height: 1000px; display: block; }
</style></head><body>${svgContent}</body></html>`);
      const pngPath = path.join(OUT_DIR, `qc_preview_${a.id}.png`);
      await page.screenshot({ path: pngPath, type: 'png' });
      console.log(`[QC PREVIEW] ${a.id} -> ${pngPath}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
