// tools.js — one job: what each toolbar tool DOES to the world.
// input.js decides where the mouse is; this file decides what happens.
import { GROUND_Y } from './config.js';

export function createTools(world, particles, audio) {
  // Drag state for beam/rope/plank/grab tools.
  let drag = null; // {tool, start, cur, a}

  function begin(tool, x, y) {
    drag = { tool, start: { x, y }, cur: { x, y }, a: null };
    if (tool === 'beam' || tool === 'steel' || tool === 'rope' || tool === 'plank') {
      drag.a = world.snapPoint(x, y, 16) || world.addPoint(x, y, {});
    } else if (tool === 'grab') {
      drag.a = world.nearestPoint(x, y, 30);
    } else if (tool === 'ball') {
      world.addBall(x, y, 14, { mass: 2 });
      audio.thud(0.08);
    } else if (tool === 'wheel') {
      world.addBall(x, y, 16, { mass: 3, tag: 'wheel' });
      audio.thud(0.08);
    } else if (tool === 'crate') {
      world.addBox(x, y, 44, 44, 'wood', 'crate');
      audio.thud(0.1);
    } else if (tool === 'balloon') {
      const p = world.addPoint(x, y, { mass: 0.4, r: 22, isBall: true, tag: 'balloon' });
      world.balls.push(p);
      audio.chime();
    } else if (tool === 'bomb') {
      const box = world.addBox(x, y, 40, 40, 'wood', 'bomb');
      box.tag = 'bomb';
      for (const p of box.points) p.tag = 'bomb';
      audio.thud(0.1);
    } else if (tool === 'wreck') {
      aimWreck(x, y);
    } else if (tool === 'erase') {
      eraseAt(x, y);
    }
  }

  function move(x, y) {
    if (!drag) return;
    drag.cur = { x, y };
    if (drag.tool === 'grab' && drag.a) {
      // Drag a point around: pin it to the cursor while held.
      drag.a.x = x; drag.a.y = y;
      drag.a.px = x; drag.a.py = y;
    }
  }

  function end(x, y) {
    if (!drag) return;
    const { tool, a, start } = drag;
    drag = null;
    if (tool === 'beam' || tool === 'steel' || tool === 'rope' || tool === 'plank') {
      const dist = Math.hypot(x - start.x, y - start.y);
      if (dist < 18) return; // a click, not a drag — no beam.
      const b = world.snapPoint(x, y, 16) || world.addPoint(x, y, {});
      if (a === b) return;
      const mat = tool === 'steel' ? 'steel' : tool === 'rope' ? 'rope' : tool === 'plank' ? 'plank' : 'wood';
      world.addStick(a, b, mat);
      audio.thud(0.1);
      // Planks get a parallel twin so they read as a wide board.
      if (tool === 'plank') {
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const nx = -(b.y - a.y) / dist, ny = (b.x - a.x) / dist;
        const a2 = world.addPoint(a.x + nx * 12, a.y + ny * 12, {});
        const b2 = world.addPoint(b.x + nx * 12, b.y + ny * 12, {});
        world.addStick(a2, b2, 'plank');
        world.addStick(a, a2, 'wood');
        world.addStick(b, b2, 'wood');
      }
    }
  }

  function eraseAt(x, y) {
    const s = world.nearestStick(x, y, 18);
    if (s) {
      const mx = (s.a.x + s.b.x) / 2, my = (s.a.y + s.b.y) / 2;
      world.removeStick(s);
      particles.woodBreak(mx, my);
      audio.snap();
      return;
    }
    const p = world.nearestPoint(x, y, 18);
    if (p && !p.pinned) {
      world.removePoint(p);
      particles.dust(p.x, p.y, 6);
    }
  }

  // Swing the wrecking ball: pick it up, drag, release — it keeps velocity.
  function aimWreck(x, y) {
    const w = world.wreck;
    if (!w) return;
    const ball = w.ball;
    ball.x = x; ball.y = y;
    ball.px = x; ball.py = y;
    audio.creak();
  }

  function cancel() { drag = null; }

  function isDragging() { return !!drag; }
  function dragState() { return drag; }

  return { begin, move, end, cancel, isDragging, dragState, eraseAt, aimWreck };
}
