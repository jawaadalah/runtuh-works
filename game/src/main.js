// main.js — one job: the game loop and the glue.
// Owns the world, the tools, the challenges, the score and the mode.
// Shot scenes (?shot=start|build|collapse|result&seed=1) render once,
// deterministically, instead of looping — that is what screenshots use.
import { W, H, GROUND_Y, TOOLS } from './config.js';
import { createWorld } from './physics.js';
import { createParticles } from './particles.js';
import { createAudio } from './audio.js';
import { createChallenges } from './challenges.js';
import { createTools } from './tools.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { buildShot, bankAnchors } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = parseInt(params.get('seed') || '1', 10);

const particles = createParticles();
const audio = createAudio();
let world = createWorld();
let challenges = createChallenges(world);
let tools = createTools(world, particles, audio);
let renderer = createRenderer();

const game = {
  world, particles, challenges, tools,
  time: 0, score: 0, mode: 'title', banner: null,
  selected: 'beam', hint: 'drag: wood beam',
  get cartDrive() { return world.cartDrive; },
};

function handleBreak(x, y, mat) {
  particles.woodBreak(x, y);
  audio.snap();
  if (Math.random() < 0.3) audio.creak();
}
function handleExplode(x, y, radius) {
  particles.explosion(x, y);
  audio.boom();
}

world.onBreak = handleBreak;
world.onExplode = handleExplode;

function freshWorld() {
  world = createWorld();
  world.onBreak = handleBreak;
  world.onExplode = handleExplode;
  bankAnchors(world);
  world.spawnCart(150, GROUND_Y - 13);
  world.spawnWreck();
  challenges = createChallenges(world);
  tools = createTools(world, particles, audio);
  game.world = world;
  game.challenges = challenges;
  game.tools = tools;
  game.score = 0;
  game.banner = null;
}

function onWin(id, text, points) {
  game.score += points;
  game.banner = { text, points, at: game.time };
  audio.chime();
  const target = id === 'bridge' ? { x: 830, y: 500 } : id === 'tower' ? { x: 250, y: 300 } : { x: 1060, y: 520 };
  particles.celebrate(target.x, target.y);
}

function onTest(id) {
  if (id === 'quake') {
    world.quake = 120;
    audio.thud(0.2);
  } else if (id === 'wind') {
    world.windTarget = world.windTarget === 0 ? 2.2 : 0;
    audio.creak();
  } else if (id === 'cart') {
    world.cartDrive = true;
    game.cartUntil = game.time + 700;
    audio.putt();
  } else if (id === 'reset') {
    freshWorld();
  }
}

function onTool(id) {
  game.selected = id;
  const t = TOOLS.find((x) => x.id === id);
  game.hint = t ? t.hint : '';
}

game.onTest = onTest;
game.onTool = onTool;
game.cartUntil = 0;

const input = createInput(canvas, game);
game.selected = input.selected;

canvas.addEventListener('mousedown', () => {
  if (game.mode === 'title') game.mode = 'play';
});

// The game loop: step, settle particles, re-check the challenges.
function tick() {
  game.time++;
  world.step();
  particles.step();
  if (game.cartUntil && game.time > game.cartUntil) world.cartDrive = false;
  if (game.cartDrive && game.time % 24 === 0) audio.putt();
  if (game.time % 30 === 0) challenges.check(onWin);
  renderer.draw(ctx, game);
  requestAnimationFrame(tick);
}

if (shotName) {
  // Deterministic screenshot: build the scene, step it, draw once.
  const scene = buildShot(world, particles, shotName, seed);
  game.mode = scene.mode;
  game.time = 30; // banners render at full opacity from age 30
  if (scene.banner) game.banner = { ...scene.banner, at: 0 };
  for (let i = 0; i < scene.steps; i++) {
    world.step();
    particles.step();
  }
  challenges.check(onWin);
  // Any banner (scene's or a challenge win's) renders at full opacity.
  if (game.banner) game.banner.at = 0;
  renderer.draw(ctx, game);
  document.title = `RUNTUH WORKS — shot ${shotName}`;
} else {
  bankAnchors(world);
  world.spawnCart(150, GROUND_Y - 13);
  world.spawnWreck();
  requestAnimationFrame(tick);
}
