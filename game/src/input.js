// input.js — one job: mouse + keyboard, and nothing else.
// It translates screen events into tool calls and toolbar clicks.
// Toolbar geometry lives here so render.js draws the same rects.
import { W, TOOLS, TESTS } from './config.js';

export const TOOLBAR = { x: 0, y: 0, h: 64 };
export const TOOL_W = 78;
export const TEST_W = 86;

export function toolRect(i) {
  return { x: 10 + i * TOOL_W, y: 8, w: TOOL_W - 6, h: 48 };
}
export function testRect(i) {
  return { x: W - 10 - (TESTS.length - i) * TEST_W, y: 8, w: TEST_W - 6, h: 48 };
}
function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function createInput(canvas, game) {
  let mouse = { x: 0, y: 0, down: false };
  let selected = 'beam';

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }

  canvas.addEventListener('mousedown', (e) => {
    const p = pos(e);
    mouse = { ...p, down: true };
    // Toolbar clicks first.
    for (let i = 0; i < TOOLS.length; i++) {
      if (inRect(p.x, p.y, toolRect(i))) {
        selected = TOOLS[i].id;
        game.onTool(selected);
        return;
      }
    }
    for (let i = 0; i < TESTS.length; i++) {
      if (inRect(p.x, p.y, testRect(i))) {
        game.onTest(TESTS[i].id);
        return;
      }
    }
    if (p.y < TOOLBAR.h + 4) return; // dead zone under the toolbar.
    game.tools.begin(selected, p.x, p.y);
  });

  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    mouse = { ...p, down: mouse.down };
    if (mouse.down) game.tools.move(p.x, p.y);
  });

  window.addEventListener('mouseup', (e) => {
    if (!mouse.down) return;
    mouse.down = false;
    const p = pos(e);
    game.tools.end(p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ') { e.preventDefault(); game.onTest('cart'); }
    if (k === 'q') game.onTest('quake');
    if (k === 'w') game.onTest('wind');
    if (k === 'r') game.onTest('reset');
    const idx = ['1', '2', '3', '4', '5', '6', '7', '8', '9'].indexOf(k);
    if (idx >= 0 && idx < TOOLS.length) {
      selected = TOOLS[idx].id;
      game.onTool(selected);
    }
  });

  return {
    get selected() { return selected; },
    set selected(t) { selected = t; game.onTool(t); },
    get mouse() { return mouse; },
  };
}
