// config.js — RUNTUH WORKS: every number the yard runs on.
// One job: constants, palette, materials, challenges. Nothing here moves.
export const W = 1280;
export const H = 800;
export const GRAVITY = 0.55;
export const AIR_DRAG = 0.999;
export const ITERATIONS = 3;

// The yard: left plateau, a gorge with a river, right plateau.
export const GROUND_Y = 640;
export const GORGE = { x1: 520, x2: 760, floorY: 778 };
export const RIVER_Y = 762;

// Ground segments the physics collides with: [x1, y1, x2, y2].
export const GROUND = [
  [0, GROUND_Y, GORGE.x1, GROUND_Y],
  [GORGE.x1, GROUND_Y, GORGE.x1 + 26, GORGE.floorY],
  [GORGE.x1 + 26, GORGE.floorY, GORGE.x2 - 26, GORGE.floorY],
  [GORGE.x2 - 26, GORGE.floorY, GORGE.x2, GROUND_Y],
  [GORGE.x2, GROUND_Y, W, GROUND_Y],
];

// Where the crane hangs, and where the cart starts.
export const CRANE = { x: 640, y: 92 };
export const CART_START = { x: 150, y: GROUND_Y - 13 };
export const TARGET = { x: 1060, y: GROUND_Y, r: 62 };

// Dusk palette: the yard at golden hour, Javanese hillside.
export const PALETTE = {
  skyTop: '#2e3a67', skyMid: '#b65c7a', skyLow: '#f2a65e',
  sun: '#ffd98a', sunGlow: 'rgba(255, 190, 110, 0.35)',
  hillFar: '#5d4a72', hillNear: '#43355a',
  ground: '#6b4a2f', groundTop: '#8a6a42', grass: '#7d9b4e',
  gorgeRock: '#4a3423', river: '#3f7d9e', riverLight: '#7fc4d8',
  shed: '#7a3b2e', shedRoof: '#4a2c22',
  wood: '#a9713d', woodDark: '#7d5027', woodLight: '#c98f52',
  steel: '#9aa7b5', steelDark: '#6d7a88',
  rope: '#d8c49a', rubber: '#2e2e33', crate: '#b58945',
  balloon: '#e2574c', bomb: '#22222a', fuse: '#f2c14e',
  dust: 'rgba(190, 160, 120, 0.55)', spark: '#ffd76a',
  toolbar: 'rgba(20, 18, 34, 0.88)', panel: 'rgba(20, 18, 34, 0.82)',
  ink: '#f5ead6', dim: '#cbbd9d', accent: '#ffb347', good: '#8fd694',
  danger: '#ff6b5e', steelBlue: '#8fb8d8',
};

// Materials: density (mass per point), break strain, look.
export const MATERIALS = {
  wood:  { mass: 1.0, breakStrain: 0.20, width: 7, color: PALETTE.wood, dark: PALETTE.woodDark },
  steel: { mass: 1.6, breakStrain: 0.14, width: 5, color: PALETTE.steel, dark: PALETTE.steelDark },
  rope:  { mass: 0.3, breakStrain: 0.50, width: 2, color: PALETTE.rope, dark: PALETTE.rope },
  plank: { mass: 1.2, breakStrain: 0.24, width: 10, color: PALETTE.woodLight, dark: PALETTE.woodDark },
};

// The three named challenges. Each has a live checker in challenges.js.
export const CHALLENGES = [
  {
    id: 'bridge', name: 'Jembatan Jurang', short: 'BRIDGE',
    goal: 'Span the gorge — run the cart across',
    reward: 500, detail: 'Cart must reach the far plateau',
  },
  {
    id: 'tower', name: 'Menara Senja', short: 'TOWER',
    goal: 'Build a tower 520px tall that stands 10s',
    reward: 400, detail: 'Tallest standing structure wins',
  },
  {
    id: 'catapult', name: 'Ketapel Karung', short: 'CATAPULT',
    goal: 'Launch a crate into the target ring',
    reward: 400, detail: 'Lever + weight = flight',
  },
];

// Toolbar tools, left to right. `kind` is what input.js does with a drag.
export const TOOLS = [
  { id: 'beam',    label: 'Beam',   hint: 'drag: wood beam' },
  { id: 'steel',   label: 'Steel',  hint: 'drag: steel beam' },
  { id: 'rope',    label: 'Rope',   hint: 'drag: rope (pull only)' },
  { id: 'plank',   label: 'Plank',  hint: 'drag: wide plank' },
  { id: 'ball',    label: 'Ball',   hint: 'click: drop a ball' },
  { id: 'wheel',   label: 'Wheel',  hint: 'click: drop a wheel' },
  { id: 'crate',   label: 'Crate',  hint: 'click: drop a crate' },
  { id: 'balloon', label: 'Balloon', hint: 'click: lift a balloon' },
  { id: 'bomb',    label: 'Bomb',   hint: 'click: TNT crate (boom!)' },
  { id: 'wreck',   label: 'Wreck',  hint: 'click: swing the wrecking ball' },
  { id: 'grab',    label: 'Grab',   hint: 'drag: pull parts around' },
  { id: 'erase',   label: 'Erase',  hint: 'click: remove a part' },
];

// Test buttons on the right of the toolbar.
export const TESTS = [
  { id: 'quake', label: 'Quake', hint: 'shake the yard 2s' },
  { id: 'wind',  label: 'Wind',  hint: 'gust across the yard' },
  { id: 'cart',  label: 'Run Cart', hint: 'drive the cart' },
  { id: 'reset', label: 'Reset', hint: 'clear the yard' },
];
