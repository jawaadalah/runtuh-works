// shots.js — one job: the four deterministic screenshot scenes.
// Each builds the yard from fixed blueprints (seeded jitter only),
// steps the physics a fixed number of frames, and stops. Same seed,
// same pixels — the dossier's determinism check depends on it.
import { GROUND_Y, GORGE, CRANE } from './config.js';
import { mulberry32, jitter } from './random.js';

// Bank anchors: pinned points at both gorge edges so beams can snap on.
export function bankAnchors(world) {
  const a = world.addPoint(GORGE.x1, GROUND_Y, { pinned: true, tag: 'bank' });
  const b = world.addPoint(GORGE.x2, GROUND_Y, { pinned: true, tag: 'bank' });
  return [a, b];
}

// A triangulated truss: deck + top chord + verticals + diagonals.
// Unlike a bare chain of sticks, a truss holds its shape across a span.
function truss(world, x0, x1, deckY, topY, mat, rng) {
  const stepX = 40;
  const deckPts = [], topPts = [];
  for (let x = x0; x <= x1; x += stepX) {
    deckPts.push(world.addPoint(x, deckY + jitter(rng, 1), {}));
    topPts.push(world.addPoint(x, topY + jitter(rng, 1), {}));
  }
  for (let i = 0; i < deckPts.length; i++) {
    world.addStick(deckPts[i], topPts[i], mat);
    if (i > 0) {
      world.addStick(deckPts[i - 1], deckPts[i], mat);
      world.addStick(topPts[i - 1], topPts[i], mat);
      world.addStick(deckPts[i - 1], topPts[i], mat);
    }
  }
  return { deckPts, topPts };
}

// A braced post: upright + diagonal back-stay to a pinned anchor behind,
// so rope stays from its top cannot topple it.
function bracedPost(world, x, topY) {
  const foot = world.addPoint(x, GROUND_Y, { pinned: true, tag: 'bank' });
  const top = world.addPoint(x, topY, {});
  const back = world.addPoint(x - 70, GROUND_Y, { pinned: true, tag: 'bank' });
  world.addStick(foot, top, 'wood');
  world.addStick(back, top, 'rope');
  return top;
}

// A small tower of crates + beams on the left plateau.
function crateTower(world, x, levels) {
  let y = GROUND_Y - 22;
  for (let i = 0; i < levels; i++) {
    world.addBox(x, y, 44, 44, 'wood', 'crate');
    y -= 46;
  }
  return y;
}

// A beam tower: storeys of X-braced wood. Returns its top point.
function beamTower(world, x, baseY, storeys) {
  const w = 70, h = 64;
  let prevL = null, prevR = null;
  for (let s = 0; s < storeys; s++) {
    const y0 = baseY - s * h, y1 = baseY - (s + 1) * h;
    const l0 = prevL || world.addPoint(x - w / 2, y0, {});
    const r0 = prevR || world.addPoint(x + w / 2, y0, {});
    const l1 = world.addPoint(x - w / 2, y1, {});
    const r1 = world.addPoint(x + w / 2, y1, {});
    world.addStick(l0, r0, 'wood');
    world.addStick(l0, l1, 'wood');
    world.addStick(r0, r1, 'wood');
    world.addStick(l1, r1, 'wood');
    world.addStick(l0, r1, 'wood');
    world.addStick(r0, l1, 'wood');
    prevL = l1; prevR = r1;
  }
  return prevL;
}

export function buildShot(world, particles, name, seed) {
  const rng = mulberry32(seed);
  const [bankL, bankR] = bankAnchors(world);
  world.spawnCart(150, GROUND_Y - 13);
  world.spawnWreck();

  if (name === 'start') {
    // Empty yard, title on: nothing else. The cart + crane tell the story.
    return { steps: 30, mode: 'title' };
  }

  if (name === 'build') {
    // Bridge half-built: a truss from the left bank to mid-gorge, held by
    // steel stays from a braced post; planks and a ball wait on the bank.
    const post = bracedPost(world, 470, GROUND_Y - 120);
    const { deckPts } = truss(world, 470, 640, GROUND_Y, GROUND_Y - 44, 'wood', rng);
    // Anchor the near end to the bank so the truss cannot slide.
    world.addStick(bankL, deckPts[1], 'wood');
    world.addStick(bankL, deckPts[2], 'wood');
    for (const p of deckPts.slice(2)) world.addStick(post, p, 'steel');
    world.addBox(240, GROUND_Y - 22, 44, 44, 'wood', 'crate');
    world.addBox(290, GROUND_Y - 22, 44, 44, 'wood', 'crate');
    world.addBall(420, GROUND_Y - 30, 14, { mass: 2 });
    return { steps: 90, mode: 'play' };
  }

  if (name === 'collapse') {
    // A tall beam tower under the crane's arc, a TNT crate on its crown,
    // and the wrecking ball already swinging in with speed.
    beamTower(world, 600, GROUND_Y, 5);
    world.addBox(600, GROUND_Y - 340, 40, 40, 'wood', 'bomb');
    const w = world.wreck;
    // On the rope's circle (288 from the crane tip), moving left-down hard.
    w.ball.x = 400; w.ball.y = 250;
    w.ball.px = 426; w.ball.py = 240;
    crateTower(world, 880, 2);
    for (let i = 0; i < 240; i++) world.step();
    particles.step();
    return { steps: 0, mode: 'play' };
  }

  if (name === 'result') {
    // The finished bridge: a full truss across the gorge, anchored to both
    // banks, steel stays from two braced posts; cart across, tower standing.
    const postL = bracedPost(world, 460, GROUND_Y - 120);
    const postR = bracedPost(world, 830, GROUND_Y - 120);
    const { deckPts, topPts } = truss(world, 470, 810, GROUND_Y, GROUND_Y - 44, 'wood', rng);
    world.addStick(bankL, deckPts[1], 'wood');
    world.addStick(bankR, deckPts[deckPts.length - 2], 'wood');
    for (const p of deckPts.slice(2, 5)) world.addStick(postL, p, 'steel');
    for (const p of deckPts.slice(-5, -2)) world.addStick(postR, p, 'steel');
    crateTower(world, 250, 3);
    // Cart drove across: move it into the target ring and pin its wheels
    // so it stands still for the shot instead of creeping away.
    const cart = world.cart;
    for (const p of cart.body.points) { p.x += 900; p.px = p.x; }
    for (const wh of cart.wheels) { wh.x += 900; wh.px = wh.x; wh.pinned = true; }
    // A balloon celebrates over the tower.
    const bp = world.addPoint(250, GROUND_Y - 260, { mass: 0.4, r: 22, isBall: true, tag: 'balloon' });
    world.balls.push(bp);
    particles.celebrate(850, 420);
    void topPts;
    return { steps: 150, mode: 'play', banner: { text: 'JEMBATAN TAHAN — CART CROSSED!', points: 500 } };
  }

  return { steps: 30, mode: 'play' };
}
