// particles.js — one job: dust, debris, sparks and smoke.
// Every break, boom and landing feeds this list; render.js draws it.
export function createParticles() {
  const list = [];

  function burst(x, y, opts = {}) {
    const n = opts.n || 14;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (opts.speed || 3) * (0.4 + Math.random() * 0.8);
      list.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.up || 1),
        life: opts.life || 40, maxLife: opts.life || 40,
        size: (opts.size || 3) * (0.6 + Math.random() * 0.8),
        color: opts.color || '#c9a06a', grav: opts.grav ?? 0.25,
        fade: opts.fade ?? true,
      });
    }
  }

  // Wood chips + dust when a beam snaps.
  function woodBreak(x, y) {
    burst(x, y, { n: 10, color: '#a9713d', speed: 3.2, size: 3.5, life: 34 });
    burst(x, y, { n: 16, color: 'rgba(190, 160, 120, 0.6)', speed: 1.2, size: 5, life: 55, grav: 0.05 });
  }

  // Fireball + smoke for TNT.
  function explosion(x, y) {
    burst(x, y, { n: 26, color: '#ff9a3c', speed: 7, size: 5, life: 26, grav: 0.1 });
    burst(x, y, { n: 18, color: '#ffd76a', speed: 5, size: 3.5, life: 20, grav: 0.05 });
    burst(x, y, { n: 14, color: 'rgba(60, 55, 50, 0.7)', speed: 1.6, size: 8, life: 80, grav: -0.04 });
  }

  // Puffs where a wheel or crate lands hard.
  function dust(x, y, n = 8) {
    burst(x, y, { n, color: 'rgba(190, 160, 120, 0.55)', speed: 1.1, size: 6, life: 45, grav: 0.03, up: 0.4 });
  }

  // Confetti when a challenge is won.
  function celebrate(x, y) {
    const colors = ['#ffb347', '#8fd694', '#8fb8d8', '#e2574c', '#d8c49a'];
    for (let i = 0; i < 60; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const sp = 4 + Math.random() * 6;
      list.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 90, maxLife: 90, size: 3 + Math.random() * 3,
        color: colors[i % colors.length], grav: 0.22, fade: true,
      });
    }
  }

  function step() {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.vy += p.grav;
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.985; p.vy *= 0.985;
      p.life--;
      if (p.life <= 0 || p.y > 810) list.splice(i, 1);
    }
  }

  function draw(ctx) {
    for (const p of list) {
      const a = p.fade ? Math.max(0, p.life / p.maxLife) : 1;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  return { list, burst, woodBreak, explosion, dust, celebrate, step, draw };
}
