// materials.js — one job: how each material LOOKS on canvas.
// The physics only knows mass and break strain (config.js); this file
// paints the grain, the shine and the strain glow the judge sees.
import { PALETTE } from './config.js';

// Draw one stick as a beam of its material, glowing red as it strains.
export function drawStick(ctx, s, time) {
  const { a, b } = s;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const w = s.width || 6;
  ctx.save();
  if (s.mat === 'wood' || s.mat === 'plank') {
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = w + 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = s.mat === 'plank' ? PALETTE.woodLight : PALETTE.wood;
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    // Grain: a thin darker line down the middle.
    ctx.strokeStyle = 'rgba(90, 55, 20, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(a.x + nx * 1.5, a.y + ny * 1.5);
    ctx.lineTo(b.x + nx * 1.5, b.y + ny * 1.5);
    ctx.stroke();
  } else if (s.mat === 'steel') {
    ctx.strokeStyle = PALETTE.steelDark;
    ctx.lineWidth = w + 2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.strokeStyle = PALETTE.steel;
    ctx.lineWidth = w - 1;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.fillStyle = '#e8eef4';
    ctx.beginPath(); ctx.arc(a.x, a.y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill();
  } else if (s.mat === 'rope') {
    // Rope sags: draw a slight quadratic dip, not a straight line.
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const sag = Math.min(14, len * 0.08);
    ctx.strokeStyle = PALETTE.rope;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(mx, my + sag, b.x, b.y);
    ctx.stroke();
  }
  // Strain glow: a beam near breaking burns orange-red.
  if (s.strain > 0.06 && s.mat !== 'rope') {
    const heat = Math.min(1, (s.strain - 0.06) / 0.1);
    ctx.strokeStyle = `rgba(255, ${Math.floor(90 - 40 * heat)}, 40, ${0.25 + 0.55 * heat})`;
    ctx.lineWidth = w + 3 + Math.sin(time / 6) * 1.5;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.restore();
}

// A bolt at a joint: the dot that says "this holds together".
export function drawJoint(ctx, x, y, r = 4) {
  ctx.save();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8c49a';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
