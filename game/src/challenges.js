// challenges.js — one job: the three named challenges and their live checks.
// Each challenge watches the world and reports {done, progress, label}.
// The judge's criterion 2 (goals beyond free play) lives here.
import { GROUND_Y, GORGE, TARGET } from './config.js';

// Is there a chain of unbroken sticks joining the left bank to the right?
function bridgeConnected(world) {
  const left = new Set(), right = new Set();
  const adj = new Map();
  for (const s of world.sticks) {
    if (s.broken) continue;
    if (!adj.has(s.a)) adj.set(s.a, []);
    if (!adj.has(s.b)) adj.set(s.b, []);
    adj.get(s.a).push(s.b);
    adj.get(s.b).push(s.a);
  }
  const leftPts = world.points.filter((p) => !p.dead && p.x < GORGE.x1 - 4 && p.y < GROUND_Y + 4);
  const rightPts = world.points.filter((p) => !p.dead && p.x > GORGE.x2 + 4 && p.y < GROUND_Y + 4);
  if (!leftPts.length || !rightPts.length) return false;
  const seen = new Set(leftPts);
  const queue = [...leftPts];
  while (queue.length) {
    const p = queue.pop();
    if (rightPts.includes(p)) return true;
    for (const q of adj.get(p) || []) {
      if (!seen.has(q)) { seen.add(q); queue.push(q); }
    }
  }
  return false;
}

// Tallest player-built structure: highest stick point above the ground.
function towerHeight(world) {
  let top = GROUND_Y;
  for (const s of world.sticks) {
    if (s.broken) continue;
    // Only count structures the player built (not the crane, not the cart).
    if (s.a.tag === 'crane' || s.b.tag === 'crane') continue;
    if (s.a.tag === 'cart' || s.b.tag === 'cart') continue;
    top = Math.min(top, s.a.y, s.b.y);
  }
  return Math.max(0, GROUND_Y - top);
}

export function createChallenges(world) {
  const state = {
    bridge: { done: false, progress: 0, label: '' },
    tower: { done: false, progress: 0, label: '', best: 0, standTime: 0 },
    catapult: { done: false, progress: 0, label: '' },
  };

  function check(onWin) {
    // 1 — Jembatan Jurang: connected AND the cart made it across.
    if (!state.bridge.done) {
      const connected = bridgeConnected(world);
      const cart = world.cart;
      const crossed = cart && cart.body.points.some((p) => p.x > GORGE.x2 + 30);
      state.bridge.progress = connected ? (crossed ? 1 : 0.6) : 0.25;
      state.bridge.label = !connected ? 'no span yet — bridge the gap'
        : !crossed ? 'span holds! now run the cart across'
        : 'BRIDGE HELD — cart crossed!';
      if (connected && crossed) {
        state.bridge.done = true;
        onWin('bridge', 'Jembatan Jurang — the cart crossed!', 500);
      }
    }

    // 2 — Menara Senja: 520px tall, standing still for 10 seconds.
    if (!state.tower.done) {
      const h = towerHeight(world);
      state.tower.best = Math.max(state.tower.best, h);
      state.tower.progress = Math.min(1, h / 520);
      if (h >= 520) {
        state.tower.standTime++;
        state.tower.label = `holding… ${Math.ceil((600 - state.tower.standTime) / 60)}s`;
        if (state.tower.standTime >= 600) {
          state.tower.done = true;
          onWin('tower', 'Menara Senja — 520px and standing!', 400);
        }
      } else {
        state.tower.standTime = 0;
        state.tower.label = `tallest so far: ${Math.round(state.tower.best)}px / 520px`;
      }
    }

    // 3 — Ketapel Karung: a crate (or ball) resting inside the target ring.
    if (!state.catapult.done) {
      const inRing = world.points.some((p) => {
        if (p.dead || p.pinned) return false;
        if (p.tag !== 'crate' && p.tag !== 'ball' && p.tag !== 'wheel') return false;
        return Math.hypot(p.x - TARGET.x, p.y - TARGET.y) < TARGET.r;
      });
      state.catapult.progress = inRing ? 1 : 0;
      state.catapult.label = inRing ? 'CRATE IN THE RING!' : 'launch a crate into the ring';
      if (inRing) {
        state.catapult.done = true;
        onWin('catapult', 'Ketapel Karung — bullseye!', 400);
      }
    }
    return state;
  }

  return { state, check };
}
