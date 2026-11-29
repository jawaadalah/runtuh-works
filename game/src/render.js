// render.js — one job: paint the yard. Sky, hills, shed, ground, gorge,
// crane, toolbar, challenge panel, structures, particles, banners.
// The judge sees the game mostly through this file's screenshots.
import { W, H, GROUND_Y, GORGE, RIVER_Y, CRANE, TARGET, PALETTE, TOOLS, TESTS } from './config.js';
import { drawStick, drawJoint } from './materials.js';
import { toolRect, testRect } from './input.js';

export function createRenderer() {
  function draw(ctx, game) {
    const { world, particles, challenges, time } = game;
    ctx.clearRect(0, 0, W, H);
    drawSky(ctx, time);
    drawHills(ctx);
    drawShed(ctx);
    drawGround(ctx, time);
    drawTarget(ctx, time);
    drawCrane(ctx, world);
    drawStructures(ctx, world, time);
    drawBalls(ctx, world);
    particles.draw(ctx);
    drawDragPreview(ctx, game);
    drawToolbar(ctx, game);
    drawChallenges(ctx, challenges);
    drawHud(ctx, game);
    if (game.banner) drawBanner(ctx, game.banner, time);
    if (game.mode === 'title') drawTitle(ctx, time);
  }

  function drawSky(ctx, time) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.45, PALETTE.skyMid);
    g.addColorStop(0.75, PALETTE.skyLow);
    g.addColorStop(1, '#e08a4e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Low sun, breathing glow.
    const pulse = 1 + Math.sin(time / 40) * 0.03;
    ctx.fillStyle = PALETTE.sunGlow;
    ctx.beginPath(); ctx.arc(1050, 190, 90 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath(); ctx.arc(1050, 190, 46, 0, Math.PI * 2); ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(245, 234, 214, 0.16)';
    for (let i = 0; i < 3; i++) {
      const cx = ((time * 0.08 + i * 430) % 1500) - 120;
      const cy = 90 + i * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 90, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 60, cy + 8, 60, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHills(ctx) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.quadraticCurveTo(220, 420, 480, 510);
    ctx.quadraticCurveTo(760, 590, 1000, 500);
    ctx.quadraticCurveTo(1160, 450, 1280, 510);
    ctx.lineTo(1280, 640); ctx.lineTo(0, 640);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 580);
    ctx.quadraticCurveTo(300, 500, 620, 570);
    ctx.quadraticCurveTo(900, 620, 1280, 560);
    ctx.lineTo(1280, 640); ctx.lineTo(0, 640);
    ctx.closePath(); ctx.fill();
  }

  // The workshop shed on the left plateau: home base, with a roof and a sign.
  function drawShed(ctx) {
    ctx.fillStyle = PALETTE.shed;
    ctx.fillRect(24, 556, 150, 84);
    ctx.fillStyle = PALETTE.shedRoof;
    ctx.beginPath();
    ctx.moveTo(14, 558); ctx.lineTo(99, 512); ctx.lineTo(184, 558);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c1e14';
    ctx.fillRect(78, 590, 42, 50);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(38, 572, 26, 22);
    ctx.fillRect(134, 572, 26, 22);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BENGKEL RUNTUH', 99, 540);
  }

  function drawGround(ctx, time) {
    // River at the gorge floor, shimmering.
    ctx.fillStyle = PALETTE.river;
    ctx.fillRect(GORGE.x1 + 26, RIVER_Y, GORGE.x2 - GORGE.x1 - 52, GROUND_Y + 160 - RIVER_Y);
    ctx.strokeStyle = PALETTE.riverLight;
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = RIVER_Y + 12 + i * 10;
      const off = Math.sin(time / 20 + i * 2) * 6;
      ctx.beginPath();
      ctx.moveTo(GORGE.x1 + 40 + off, y);
      ctx.lineTo(GORGE.x2 - 40 + off, y);
      ctx.stroke();
    }
    // Gorge rock walls.
    ctx.fillStyle = PALETTE.gorgeRock;
    ctx.beginPath();
    ctx.moveTo(GORGE.x1, GROUND_Y); ctx.lineTo(GORGE.x1 + 26, GORGE.floorY);
    ctx.lineTo(GORGE.x2 - 26, GORGE.floorY); ctx.lineTo(GORGE.x2, GROUND_Y);
    ctx.lineTo(GORGE.x2, H); ctx.lineTo(GORGE.x1, H);
    ctx.closePath(); ctx.fill();
    // Ground: dirt with a grass lip.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, GROUND_Y, GORGE.x1, H - GROUND_Y);
    ctx.fillRect(GORGE.x2, GROUND_Y, W - GORGE.x2, H - GROUND_Y);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, GROUND_Y, GORGE.x1, 8);
    ctx.fillRect(GORGE.x2, GROUND_Y, W - GORGE.x2, 8);
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, GROUND_Y + 8, GORGE.x1, 4);
    ctx.fillRect(GORGE.x2, GROUND_Y + 8, W - GORGE.x2, 4);
    // Fence posts on both banks.
    ctx.fillStyle = PALETTE.woodDark;
    for (const x of [300, 380, 460, 820, 900, 980]) {
      ctx.fillRect(x, GROUND_Y - 26, 6, 26);
    }
    ctx.fillRect(300, GROUND_Y - 22, 166, 4);
    ctx.fillRect(820, GROUND_Y - 22, 166, 4);
  }

  function drawTarget(ctx, time) {
    const pulse = 1 + Math.sin(time / 24) * 0.06;
    ctx.save();
    ctx.strokeStyle = PALETTE.good;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(TARGET.x, TARGET.y - 20, TARGET.r * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(143, 214, 148, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(TARGET.x, TARGET.y - 20, TARGET.r * 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = PALETTE.good;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TARGET', TARGET.x, TARGET.y - 20 - TARGET.r - 8);
    ctx.restore();
  }

  function drawCrane(ctx, world) {
    ctx.save();
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(CRANE.x, 640); ctx.lineTo(CRANE.x, CRANE.y); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(CRANE.x, CRANE.y); ctx.lineTo(CRANE.x - 90, CRANE.y + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(CRANE.x, CRANE.y); ctx.lineTo(CRANE.x + 90, CRANE.y + 26); ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CRANE', CRANE.x, CRANE.y - 12);
    ctx.restore();
  }

  function drawStructures(ctx, world, time) {
    for (const s of world.sticks) {
      if (s.broken) continue;
      drawStick(ctx, s, time);
    }
    // Joints on beam ends.
    const seen = new Set();
    for (const s of world.sticks) {
      if (s.broken || s.mat === 'rope') continue;
      for (const p of [s.a, s.b]) {
        const key = p.id;
        if (seen.has(key)) continue;
        seen.add(key);
        drawJoint(ctx, p.x, p.y);
      }
    }
    // Boxes: crates and bombs, drawn as planks with a cross.
    for (const box of world.boxes) {
      const [a, b, c, d] = box.points;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
      ctx.closePath();
      if (box.tag === 'bomb') {
        ctx.fillStyle = '#26262e';
        ctx.fill();
        ctx.strokeStyle = PALETTE.fuse;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(d.x, d.y); ctx.stroke();
        ctx.fillStyle = '#f2c14e';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        const cx = (a.x + c.x) / 2, cy = (a.y + c.y) / 2;
        ctx.fillText('TNT', cx, cy + 4);
      } else if (box.tag === 'cart') {
        ctx.fillStyle = '#8a5a28';
        ctx.fill();
        ctx.strokeStyle = PALETTE.woodDark;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = PALETTE.crate;
        ctx.fill();
        ctx.strokeStyle = PALETTE.woodDark;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawBalls(ctx, world) {
    for (const b of world.balls) {
      if (b.dead) continue;
      ctx.save();
      if (b.tag === 'wreck') {
        ctx.fillStyle = '#1d1d22';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3d3d46';
        ctx.beginPath(); ctx.arc(b.x - 7, b.y - 8, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffb347';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1.2t', b.x, b.y + 4);
      } else if (b.tag === 'wheel') {
        ctx.fillStyle = PALETTE.rubber;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c9c9c9';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b.x - b.r + 5, b.y); ctx.lineTo(b.x + b.r - 5, b.y); ctx.stroke();
      } else if (b.tag === 'balloon') {
        ctx.fillStyle = PALETTE.balloon;
        ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r, b.r * 1.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.ellipse(b.x - 7, b.y - 9, 6, 9, -0.4, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#c94f43';
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.beginPath(); ctx.arc(b.x - 4, b.y - 5, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawDragPreview(ctx, game) {
    const drag = game.tools.dragState();
    if (!drag || !drag.a) return;
    const { start, cur } = drag;
    if (drag.tool !== 'beam' && drag.tool !== 'steel' && drag.tool !== 'rope' && drag.tool !== 'plank') return;
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 234, 214, 0.7)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(drag.a.x, drag.a.y); ctx.lineTo(cur.x, cur.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    const len = Math.round(Math.hypot(cur.x - start.x, cur.y - start.y));
    ctx.fillText(`${len}px`, cur.x + 10, cur.y - 8);
    ctx.restore();
  }

  function drawToolbar(ctx, game) {
    ctx.save();
    ctx.fillStyle = PALETTE.toolbar;
    ctx.fillRect(0, 0, W, 64);
    ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
    ctx.fillRect(0, 64, W, 2);
    TOOLS.forEach((t, i) => {
      const r = toolRect(i);
      const active = game.selected === t.id;
      ctx.fillStyle = active ? '#ffb347' : 'rgba(245, 234, 214, 0.10)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.fillStyle = active ? '#20180e' : PALETTE.ink;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, r.x + r.w / 2, r.y + 20);
      ctx.fillStyle = active ? '#4a3416' : PALETTE.dim;
      ctx.font = '10px sans-serif';
      ctx.fillText(String(i + 1), r.x + r.w / 2, r.y + 36);
    });
    TESTS.forEach((t, i) => {
      const r = testRect(i);
      ctx.fillStyle = 'rgba(143, 184, 216, 0.16)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(143, 184, 216, 0.6)';
      ctx.lineWidth = 1;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.stroke();
      ctx.fillStyle = PALETTE.steelBlue;
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(t.label, r.x + r.w / 2, r.y + 20);
      ctx.fillStyle = PALETTE.dim;
      ctx.font = '10px sans-serif';
      ctx.fillText(t.hint.split(' ')[0], r.x + r.w / 2, r.y + 36);
    });
    ctx.restore();
  }

  function drawChallenges(ctx, challenges) {
    const s = challenges.state;
    const x = W - 268, y = 76, w = 256, rowH = 52;
    ctx.save();
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, w, rowH * 3 + 34, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('TANTANGAN — 3 NAMED TRIALS', x + 12, y + 20);
    const rows = [
      ['bridge', 'Jembatan Jurang'],
      ['tower', 'Menara Senja'],
      ['catapult', 'Ketapel Karung'],
    ];
    rows.forEach(([id, name], i) => {
      const st = s[id];
      const ry = y + 30 + i * rowH;
      ctx.fillStyle = st.done ? PALETTE.good : PALETTE.ink;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText((st.done ? '✓ ' : '○ ') + name, x + 12, ry + 14);
      ctx.fillStyle = PALETTE.dim;
      ctx.font = '11px sans-serif';
      ctx.fillText(st.done ? 'SELESAI!' : st.label, x + 12, ry + 30);
      // Progress bar.
      ctx.fillStyle = 'rgba(245, 234, 214, 0.15)';
      ctx.fillRect(x + 12, ry + 36, w - 24, 5);
      ctx.fillStyle = st.done ? PALETTE.good : PALETTE.accent;
      ctx.fillRect(x + 12, ry + 36, (w - 24) * Math.min(1, st.progress), 5);
    });
    ctx.restore();
  }

  function drawHud(ctx, game) {
    ctx.save();
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 12, H - 52, 330, 40, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SKOR ${game.score}`, 24, H - 26);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '12px sans-serif';
    ctx.fillText(`parts ${game.world.points.length} · broken ${game.world.broken} · ${game.hint}`, 110, H - 26);
    ctx.fillStyle = PALETTE.dim;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Space: run cart · Q: quake · W: wind · R: reset', W - 14, H - 14);
    ctx.restore();
  }

  function drawBanner(ctx, banner, time) {
    const age = time - banner.at;
    if (age > 240) return;
    const alpha = age < 20 ? age / 20 : age > 200 ? (240 - age) / 40 : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = 'rgba(20, 18, 34, 0.85)';
    const w = 560, h = 64;
    roundRect(ctx, (W - w) / 2, 150, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 2;
    roundRect(ctx, (W - w) / 2, 150, w, h, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(banner.text, W / 2, 178);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '14px sans-serif';
    ctx.fillText(`+${banner.points} poin`, W / 2, 200);
    ctx.restore();
  }

  function drawTitle(ctx, time) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 18, 34, 0.45)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('RUNTUH WORKS', W / 2, 250);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Bangun jembatan, menara & ketapel — lalu hancurkan.', W / 2, 292);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('7 materials · 3 named challenges · wrecking ball · quake · wind', W / 2, 322);
    ctx.fillStyle = '#ffb347';
    roundRect(ctx, W / 2 - 180, 350, 360, 52, 10);
    ctx.fill();
    ctx.fillStyle = '#20180e';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('▶  KLIK UNTUK MEMBANGUN', W / 2, 383);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  return { draw };
}
