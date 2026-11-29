// physics.js — one job: the verlet world. Points, sticks, balls, breaks.
// No drawing here; render.js reads this world. Deterministic: same
// inputs, same steps, same yard — the shots rely on it.
import { GRAVITY, AIR_DRAG, ITERATIONS, GROUND, MATERIALS } from './config.js';

let nextId = 1;

export function createWorld() {
  const world = {
    points: [], sticks: [], balls: [], boxes: [],
    time: 0, wind: 0, windTarget: 0, quake: 0, cartDrive: false,
    cart: null, wreck: null, broken: 0, score: 0,
  };

  // ---- construction ----
  function addPoint(x, y, opts = {}) {
    const p = {
      id: nextId++, x, y, px: x, py: y,
      pinned: !!opts.pinned, r: opts.r || 0,
      mass: opts.mass || 1, tag: opts.tag || '',
      isBall: !!opts.isBall, dead: false,
    };
    world.points.push(p);
    return p;
  }

  function addStick(a, b, mat) {
    const m = MATERIALS[mat] || MATERIALS.wood;
    const rest = Math.hypot(b.x - a.x, b.y - a.y);
    const s = { id: nextId++, a, b, rest, mat, broken: false, strain: 0, width: m.width };
    world.sticks.push(s);
    return s;
  }

  function addBall(x, y, r, opts = {}) {
    const p = addPoint(x, y, { r, mass: opts.mass || 2, isBall: true, tag: opts.tag || 'ball' });
    world.balls.push(p);
    return p;
  }

  // A rigid-ish box: 4 corner points, 4 edges, 1 diagonal. Returns the box.
  function addBox(x, y, w, h, mat, tag) {
    const hw = w / 2, hh = h / 2;
    const pts = [
      addPoint(x - hw, y - hh, { mass: 1.4, tag }),
      addPoint(x + hw, y - hh, { mass: 1.4, tag }),
      addPoint(x + hw, y + hh, { mass: 1.4, tag }),
      addPoint(x - hw, y + hh, { mass: 1.4, tag }),
    ];
    const sticks = [
      addStick(pts[0], pts[1], mat), addStick(pts[1], pts[2], mat),
      addStick(pts[2], pts[3], mat), addStick(pts[3], pts[0], mat),
      addStick(pts[0], pts[2], mat),
    ];
    const box = { points: pts, sticks, tag: tag || 'crate', w, h, mat };
    world.boxes.push(box);
    return box;
  }

  // The cart: a flatbed box on two wheels. `y` is the wheel-center height:
  // wheels sit ON the ground (y = GROUND_Y - 13), the bed rides above
  // them, and the axles are long enough not to snap on a bump.
  function spawnCart(x, y) {
    const body = addBox(x, y - 30, 40, 26, 'wood', 'cart');
    // Wheels carry the same mass as the body points: gravity here scales
    // with mass, so mismatched masses stretch the axles until they snap.
    const w1 = addBall(x - 20, y, 13, { mass: 1.4, tag: 'wheel' });
    const w2 = addBall(x + 20, y, 13, { mass: 1.4, tag: 'wheel' });
    addStick(body.points[3], w1, 'steel');
    addStick(body.points[2], w2, 'steel');
    world.cart = { body, wheels: [w1, w2] };
    return world.cart;
  }

  // The wrecking ball: heavy ball on a rope from the crane tip.
  function spawnWreck() {
    const anchor = addPoint(640, 92, { pinned: true, tag: 'crane' });
    const ball = addBall(640, 380, 26, { mass: 22, tag: 'wreck' });
    const rope = addStick(anchor, ball, 'rope');
    rope.width = 3;
    world.wreck = { anchor, ball, rope };
    return world.wreck;
  }

  // ---- queries used by tools / challenges ----
  function nearestPoint(x, y, maxDist) {
    let best = null, bestD = maxDist;
    for (const p of world.points) {
      if (p.dead || p.pinned) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  function snapPoint(x, y, maxDist) {
    let best = null, bestD = maxDist;
    for (const p of world.points) {
      if (p.dead) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  function nearestStick(x, y, maxDist) {
    let best = null, bestD = maxDist;
    for (const s of world.sticks) {
      if (s.broken) continue;
      const d = distToSegment(x, y, s.a.x, s.a.y, s.b.x, s.b.y);
      if (d < bestD) { bestD = d; best = s; }
    }
    return best;
  }

  function removeStick(s) {
    s.broken = true;
    world.sticks = world.sticks.filter((t) => t !== s);
  }

  function removePoint(p) {
    p.dead = true;
    for (const s of world.sticks.filter((t) => t.a === p || t.b === p)) removeStick(s);
    world.points = world.points.filter((q) => q !== p);
    world.balls = world.balls.filter((q) => q !== p);
  }

  // ---- the step ----
  function step() {
    world.time++;
    // Wind eases toward its target; gusts breathe with time.
    world.wind += (world.windTarget - world.wind) * 0.02;
    const gust = world.wind * (0.7 + 0.3 * Math.sin(world.time / 47));
    const quakeX = world.quake > 0 ? Math.sin(world.time / 3) * 0.9 : 0;
    if (world.quake > 0) world.quake--;

    for (const p of world.points) {
      if (p.pinned || p.dead) continue;
      const vx = (p.x - p.px) * AIR_DRAG;
      const vy = (p.y - p.py) * AIR_DRAG;
      p.px = p.x; p.py = p.y;
      p.x += vx + gust * 0.02 + quakeX;
      p.y += vy + GRAVITY * p.mass * 0.5;
      // Balloons rise: a point tagged balloon pulls up.
      if (p.tag === 'balloon') p.y -= 0.55;
    }

    // Cart drive: push the wheels forward while the run lasts.
    if (world.cartDrive && world.cart) {
      for (const w of world.cart.wheels) {
        if (!w.dead) { w.x += 0.9; }
      }
    }

    // Bombs are checked on raw impact speed, BEFORE the ground collision
    // damps it away — a hard landing must still set them off.
    detonateBombs();

    for (let i = 0; i < ITERATIONS; i++) {
      solveSticks();
      collideGround();
      collideBalls();
    }
    breakSticks();
  }

  function solveSticks() {
    for (const s of world.sticks) {
      if (s.broken) continue;
      const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const diff = (dist - s.rest) / dist;
      // Rope only pulls when stretched, never pushes.
      if (s.mat === 'rope' && diff < 0) continue;
      s.strain = Math.abs(diff);
      const wa = s.a.pinned ? 0 : 1 / s.a.mass;
      const wb = s.b.pinned ? 0 : 1 / s.b.mass;
      const sum = wa + wb;
      if (sum === 0) continue;
      // Textbook verlet correction: split by inverse mass, exact in 1 pass.
      if (!s.a.pinned) { s.a.x += dx * diff * (wa / sum); s.a.y += dy * diff * (wa / sum); }
      if (!s.b.pinned) { s.b.x -= dx * diff * (wb / sum); s.b.y -= dy * diff * (wb / sum); }
    }
  }

  function collideGround() {
    for (const p of world.points) {
      if (p.pinned || p.dead) continue;
      const r = p.r || 3;
      for (const [x1, y1, x2, y2] of GROUND) {
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 0.0001;
        // Outward normal: up out of the earth (plateau), out of the wall
        // (gorge sides). One-sided on purpose: a point that tunnels a few
        // px under the surface is pushed back UP, never further down.
        const nx = dy / len, ny = -dx / len;
        // Signed distance of the current and previous position along it.
        const sd = (p.x - x1) * nx + (p.y - y1) * ny;
        const psd = (p.px - x1) * nx + (p.py - y1) * ny;
        // Closest point on the segment, for the near-end check.
        let t = ((p.x - x1) * dx + (p.y - y1) * dy) / (len * len);
        t = Math.max(0, Math.min(1, t));
        const cx = x1 + t * dx, cy = y1 + t * dy;
        const d = Math.hypot(p.x - cx, p.y - cy);
        // Touching, or it crossed the surface this step (fast fall).
        if (sd < r && (d < r + 8 || (psd >= 0 && sd < 0))) {
          const push = r - sd;
          p.x += nx * push; p.y += ny * push;
          // Kill the inward velocity so it settles instead of jittering.
          const vx = p.x - p.px, vy = p.y - p.py;
          const vn = vx * nx + vy * ny;
          if (vn < 0) { p.px += nx * vn; p.py += ny * vn; }
        }
      }
      if (p.y > 795) { p.y = 795; p.py = p.y; }
      if (p.x < 4) { p.x = 4; }
      if (p.x > 1276) { p.x = 1276; }
    }
  }

  function collideBalls() {
    const bs = world.balls.filter((b) => !b.dead);
    for (let i = 0; i < bs.length; i++) {
      for (let j = i + 1; j < bs.length; j++) {
        const a = bs[i], b = bs[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.0001;
        const min = a.r + b.r;
        if (dist < min) {
          const push = (min - dist) / 2;
          const nx = dx / dist, ny = dy / dist;
          if (!a.pinned) { a.x -= nx * push; a.y -= ny * push; }
          if (!b.pinned) { b.x += nx * push; b.y += ny * push; }
        }
      }
    }
    // Balls against sticks: treat each stick as a capsule. The push is
    // shared by inverse mass — a heavy wrecking ball shoves the stick's
    // endpoints hard (that is how a tower gets smashed), a light ball
    // mostly bounces off. Without this the ball only ever deflected.
    for (const b of bs) {
      for (const s of world.sticks) {
        if (s.broken) continue;
        if (s.a === b || s.b === b) continue;
        const { d, nx, ny, t } = pointSegment(b.x, b.y, s.a.x, s.a.y, s.b.x, s.b.y);
        const min = b.r + s.width / 2;
        if (d < min) {
          const push = min - d;
          const invBall = b.pinned ? 0 : 1 / b.mass;
          const invA = s.a.pinned ? 0 : (1 / s.a.mass) * (1 - t);
          const invB = s.b.pinned ? 0 : (1 / s.b.mass) * t;
          const total = invBall + invA + invB;
          if (total <= 0) continue;
          b.x += nx * push * invBall / total;
          b.y += ny * push * invBall / total;
          s.a.x -= nx * push * invA / total;
          s.a.y -= ny * push * invA / total;
          s.b.x -= nx * push * invB / total;
          s.b.y -= ny * push * invB / total;
        }
      }
    }
  }

  function breakSticks() {
    for (const s of [...world.sticks]) {
      if (s.broken) continue;
      const m = MATERIALS[s.mat] || MATERIALS.wood;
      const len = Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
      if (len > s.rest * (1 + m.breakStrain)) {
        s.broken = true;
        world.broken++;
        world.sticks = world.sticks.filter((t) => t !== s);
        if (world.onBreak) world.onBreak((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2, s.mat);
      }
    }
  }

  // TNT goes off on a hard landing: any bomb point moving faster than
  // 7 px/step sets it off. Lives here (not in main.js) so shot scenes
  // — which step the world directly — detonate too.
  function detonateBombs() {
    for (const box of [...world.boxes]) {
      if (box.tag !== 'bomb') continue;
      let fast = false;
      let cx = 0, cy = 0;
      for (const p of box.points) {
        cx += p.x / 4; cy += p.y / 4;
        if (Math.hypot(p.x - p.px, p.y - p.py) > 7) fast = true;
      }
      if (fast) {
        for (const p of box.points) removePoint(p);
        world.boxes = world.boxes.filter((b) => b !== box);
        explode(cx, cy, 170, 16);
      }
    }
  }

  // TNT: a radial shove plus a flash. Returns how many points it moved.
  function explode(x, y, radius, power) {
    let moved = 0;
    for (const p of world.points) {
      if (p.pinned || p.dead) continue;
      const dx = p.x - x, dy = p.y - y;
      const d = Math.hypot(dx, dy) || 0.0001;
      if (d < radius) {
        const f = (1 - d / radius) * power;
        p.x += (dx / d) * f; p.y += (dy / d) * f - f * 0.4;
        moved++;
      }
    }
    if (world.onExplode) world.onExplode(x, y, radius);
    return moved;
  }

  function distToSegment(px, py, x1, y1, x2, y2) {
    return pointSegment(px, py, x1, y1, x2, y2).d;
  }

  function pointSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 0.0001;
    let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    const cx = x1 + t * dx, cy = y1 + t * dy;
    const ex = px - cx, ey = py - cy;
    const d = Math.hypot(ex, ey) || 0.0001;
    return { d, nx: ex / d, ny: ey / d, cx, cy, t };
  }

  // Attach the methods to the world itself (never spread it: the arrays
  // are reassigned on breaks/removals, and readers must see the live one).
  Object.assign(world, {
    addPoint, addStick, addBall, addBox, spawnCart, spawnWreck,
    nearestPoint, snapPoint, nearestStick, removeStick, removePoint,
    step, explode,
  });
  return world;
}
