// render.js — Turkey Run drawing. Canvas shapes only, no images.
import { CONFIG } from './config.js';
import { cameraX } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align) {
  ctx.font = 'bold ' + size + 'px sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawTurkey(ctx, t, time) {
  ctx.save();
  ctx.translate(t.x, t.y);
  ctx.scale(t.dir, 1);
  const flap = Math.sin(t.flap) * 0.35;
  // Tail feathers.
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(-Math.PI / 2 + i * 0.38 + flap * 0.4);
    ctx.beginPath();
    ctx.ellipse(-34, 0, 9, 26, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#8b5a2b' : '#a06b32';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-34, -14, 4, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d9a05b';
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 4;
  const step = Math.sin(t.flap) * 8;
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(-6 + step, 30);
  ctx.moveTo(8, 14);
  ctx.lineTo(8 - step, 30);
  ctx.stroke();
  // Body.
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 22, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7a4a21';
  ctx.fill();
  // Wing.
  ctx.beginPath();
  ctx.ellipse(-4, -2, 16, 11, -0.3 + flap * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#5d3717';
  ctx.fill();
  // Head.
  circle(ctx, 26, -22, 13, '#8b5a2b');
  // Beak.
  ctx.beginPath();
  ctx.moveTo(36, -24);
  ctx.lineTo(50, -20);
  ctx.lineTo(36, -16);
  ctx.closePath();
  ctx.fillStyle = '#f5a623';
  ctx.fill();
  // Wattle.
  ctx.beginPath();
  ctx.ellipse(34, -10, 5, 8, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#d63031';
  ctx.fill();
  // Eye.
  circle(ctx, 29, -26, 2.5, '#111');
  ctx.restore();
}

function drawFarmer(ctx, f, time) {
  ctx.save();
  ctx.translate(f.x, f.y);
  const run = Math.sin(time * 10) * 0.2;
  // Legs (overalls).
  ctx.strokeStyle = '#2b4c9b';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-5, 6);
  ctx.lineTo(-5 + run * 30, 30);
  ctx.moveTo(6, 6);
  ctx.lineTo(6 - run * 30, 30);
  ctx.stroke();
  // Shirt.
  rr(ctx, -16, -18, 32, 28, 8);
  ctx.fillStyle = '#c0392b';
  ctx.fill();
  // Overalls straps.
  ctx.fillStyle = '#2b4c9b';
  ctx.fillRect(-12, -18, 6, 14);
  ctx.fillRect(6, -18, 6, 14);
  // Arms.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(-26, 2 - run * 20);
  ctx.moveTo(14, -12);
  ctx.lineTo(26, 2 + run * 20);
  ctx.stroke();
  // Head.
  circle(ctx, 0, -28, 13, '#f1c27d');
  // Straw hat.
  ctx.beginPath();
  ctx.ellipse(0, -36, 20, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c832';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -38, 11, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#f5d76e';
  ctx.fill();
  // Angry brows + shouting mouth.
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-9, -32);
  ctx.lineTo(-3, -29);
  ctx.moveTo(9, -32);
  ctx.lineTo(3, -29);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -20, 4, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7a1f1f';
  ctx.fill();
  // Stun stars.
  if (f.stun > 0) {
    for (let i = 0; i < 3; i++) {
      const a = time * 4 + (i * Math.PI * 2) / 3;
      circle(ctx, Math.cos(a) * 22, -28 + Math.sin(a) * 8 - 12, 3, '#ffd700');
    }
  }
  ctx.restore();
}

function drawOven(ctx, o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  // Body.
  rr(ctx, -o.r, -o.r, o.r * 2, o.r * 2, 10);
  ctx.fillStyle = '#222';
  ctx.fill();
  // Glowing door.
  const glow = 0.75 + Math.sin(o.heat) * 0.2;
  rr(ctx, -o.r + 14, -o.r + 22, o.r * 2 - 28, o.r - 8, 6);
  ctx.fillStyle = 'rgba(255,140,0,' + glow.toFixed(2) + ')';
  ctx.fill();
  // Chimney + smoke.
  ctx.fillStyle = '#333';
  ctx.fillRect(o.r - 26, -o.r - 22, 18, 24);
  circle(ctx, o.r - 17, -o.r - 30 - Math.sin(o.heat) * 4, 8, 'rgba(200,200,200,0.7)');
  circle(ctx, o.r - 12, -o.r - 44, 6, 'rgba(200,200,200,0.5)');
  // HOT sign.
  text(ctx, 'HOT', 0, -o.r - 14, 16, '#ff5a3c', 'center');
  ctx.restore();
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x, k.y);
  ctx.rotate(k.spin);
  // Motion trail.
  ctx.strokeStyle = 'rgba(220,220,230,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(-34, 0);
  ctx.stroke();
  // Blade.
  ctx.beginPath();
  ctx.moveTo(-30, -7);
  ctx.lineTo(34, 0);
  ctx.lineTo(-30, 7);
  ctx.closePath();
  ctx.fillStyle = '#dfe6ee';
  ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Handle.
  rr(ctx, -46, -6, 18, 12, 4);
  ctx.fillStyle = '#6b4423';
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, c) {
  const bob = Math.sin(c.bob) * 5;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd700';
  ctx.fill();
  ctx.fillStyle = '#e6a800';
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      circle(ctx, i * 5, j * 8, 1.6, '#e6a800');
    }
  }
  ctx.beginPath();
  ctx.moveTo(-9, 4);
  ctx.lineTo(-16, 18);
  ctx.lineTo(-4, 12);
  ctx.closePath();
  ctx.fillStyle = '#3e9b4f';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, 4);
  ctx.lineTo(16, 18);
  ctx.lineTo(4, 12);
  ctx.closePath();
  ctx.fillStyle = '#3e9b4f';
  ctx.fill();
  ctx.restore();
}

function drawBackground(ctx, cam, time) {
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.H);
  sky.addColorStop(0, '#7ec8f7');
  sky.addColorStop(0.6, '#cfeefb');
  sky.addColorStop(1, '#fdf3c4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
  // Sun.
  circle(ctx, 1120, 90, 42, '#ffd93b');
  ctx.strokeStyle = 'rgba(255,217,59,0.7)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + time * 0.05;
    ctx.beginPath();
    ctx.moveTo(1120 + Math.cos(a) * 52, 90 + Math.sin(a) * 52);
    ctx.lineTo(1120 + Math.cos(a) * 66, 90 + Math.sin(a) * 66);
    ctx.stroke();
  }
  // Clouds (parallax 0.2).
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 520 - cam * 0.2 + time * 8) % 1500 + 1500) % 1500 - 100;
    const cy = 70 + i * 55;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 50, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hills.
  ctx.fillStyle = '#8fd07a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= CONFIG.W; x += 20) {
    ctx.lineTo(x, 540 + Math.sin((x + cam * 0.5) * 0.006) * 40);
  }
  ctx.lineTo(CONFIG.W, CONFIG.H);
  ctx.lineTo(0, CONFIG.H);
  ctx.closePath();
  ctx.fill();
  // Ground.
  ctx.fillStyle = '#6fae56';
  ctx.fillRect(0, 620, CONFIG.W, 180);
  // Dirt path.
  ctx.fillStyle = '#d9b380';
  ctx.fillRect(0, 660, CONFIG.W, 70);
  ctx.fillStyle = '#c9a06e';
  for (let i = 0; i < 12; i++) {
    const px = ((i * 137 - cam) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.ellipse(px, 695, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarn(ctx, cam) {
  // Drawn inside the world-translated context: use world coordinates.
  if (350 > cam - 200 && 350 < cam + CONFIG.W + 200) {
    ctx.save();
    ctx.translate(350, 0);
    // Body.
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(-90, 420, 180, 200);
    // Roof.
    ctx.beginPath();
    ctx.moveTo(-105, 420);
    ctx.lineTo(0, 340);
    ctx.lineTo(105, 420);
    ctx.closePath();
    ctx.fillStyle = '#7a2a20';
    ctx.fill();
    // Door.
    ctx.fillStyle = '#5d1f16';
    ctx.fillRect(-35, 520, 70, 100);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(-35, 520, 70, 100);
    ctx.beginPath();
    ctx.moveTo(0, 520);
    ctx.lineTo(0, 620);
    ctx.stroke();
    // Hayloft.
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(-20, 440, 40, 30);
    ctx.restore();
  }
  // Fence posts + rail along the path, in world coordinates.
  ctx.fillStyle = '#8a6d3b';
  const startX = Math.floor((cam - 120) / 120) * 120;
  for (let wx = startX; wx < cam + CONFIG.W + 120; wx += 120) {
    ctx.fillRect(wx - 4, 640, 8, 26);
  }
  ctx.fillRect(cam - 100, 646, CONFIG.W + 200, 5);
}

function drawGate(ctx, cam) {
  // Drawn inside the world-translated context: use world coordinates.
  if (CONFIG.GOAL_X < cam - 150 || CONFIG.GOAL_X > cam + CONFIG.W + 150) return;
  ctx.save();
  ctx.translate(CONFIG.GOAL_X, 0);
  // Two gate trees.
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(s * 70 - 10, 470, 20, 150);
    circle(ctx, s * 70, 430, 55, '#2e7d32');
    circle(ctx, s * 70, 380, 40, '#388e3c');
  }
  // Arch.
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 470, 80, Math.PI, 0);
  ctx.stroke();
  // Sign.
  rr(ctx, -70, 330, 140, 44, 8);
  ctx.fillStyle = '#8a6d3b';
  ctx.fill();
  text(ctx, 'FREEDOM', 0, 353, 22, '#fff', 'center');
  ctx.restore();
}

function drawHUD(ctx, world) {
  text(ctx, 'Score: ' + world.score, 24, 36, 30, '#fff');
  text(ctx, Math.floor(world.distance) + ' m', 24, 72, 22, '#fff');
  // Progress bar to the goal.
  const goalM = CONFIG.GOAL_X / CONFIG.METER_PX;
  const p = Math.min(1, world.distance / goalM);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, 24, 88, 200, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffd700';
  if (p > 0) {
    rr(ctx, 24, 88, Math.max(14, 200 * p), 14, 7);
    ctx.fill();
  }
  // Lives as hearts.
  for (let i = 0; i < CONFIG.LIVES; i++) {
    const x = CONFIG.W - 40 - i * 44;
    const y = 36;
    ctx.fillStyle = i < world.lives ? '#e63946' : 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 14, y - 6, x - 6, y - 14, x, y - 6);
    ctx.bezierCurveTo(x + 6, y - 14, x + 14, y - 6, x, y + 8);
    ctx.fill();
  }
  text(ctx, Math.floor(world.time) + 's', CONFIG.W / 2, 36, 24, '#fff', 'center');
  text(ctx, 'Arrows / WASD or mouse to run — P pause — M mute', CONFIG.W / 2, CONFIG.H - 24, 15, '#fff', 'center');
}

function banner(ctx, lines, accent) {
  const w = 640;
  const h = 64 + lines.length * 44;
  const x = (CONFIG.W - w) / 2;
  const y = (CONFIG.H - h) / 2 - 40;
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  lines.forEach((ln, i) => {
    text(ctx, ln.s, CONFIG.W / 2, y + 44 + i * 44, ln.size || 26, ln.color || '#fff', 'center');
  });
  if (accent) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 18);
    ctx.stroke();
  }
}

export function render(ctx, world) {
  const cam = cameraX(world);
  drawBackground(ctx, cam, world.time);
  ctx.save();
  ctx.translate(-cam, 0);
  drawBarn(ctx, cam);
  drawGate(ctx, cam);
  // Trees scattered along the yard.
  for (let i = 0; i < 14; i++) {
    const tx = 500 + i * 360;
    if (tx < cam - 100 || tx > cam + CONFIG.W + 100) continue;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(tx - 7, 560, 14, 60);
    circle(ctx, tx, 530, 34, '#2e7d32');
    circle(ctx, tx - 18, 548, 22, '#388e3c');
    circle(ctx, tx + 18, 548, 22, '#388e3c');
  }
  // Corn.
  for (const c of world.corn) {
    if (!c.taken) drawCorn(ctx, c);
  }
  // Ovens.
  for (const o of world.ovens) drawOven(ctx, o);
  // Farmer (behind the turkey).
  drawFarmer(ctx, world.farmer, world.time);
  // Turkey (blink while invulnerable).
  const t = world.turkey;
  if (!(t.invuln > 0 && Math.floor(world.time * 10) % 2 === 0)) {
    drawTurkey(ctx, t, world.time);
  }
  // Knives.
  for (const k of world.knives) drawKnife(ctx, k);
  // Particles.
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    circle(ctx, p.x, p.y, 4, p.color);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawHUD(ctx, world);

  if (world.state === 'title') {
    banner(ctx, [
      { s: 'TURKEY RUN', size: 56, color: '#ffd700' },
      { s: 'Escape the farmer before Thanksgiving dinner!', size: 24 },
      { s: 'Press Enter or click to start', size: 22, color: '#ffd700' },
    ], '#ffd700');
  } else if (world.state === 'ready') {
    banner(ctx, [
      { s: 'Get ready...', size: 40, color: '#ffd700' },
      { s: world.message, size: 20 },
    ], '#ffd700');
  } else if (world.state === 'caught') {
    banner(ctx, [
      { s: 'CAUGHT!', size: 52, color: '#ff5a3c' },
      { s: world.message, size: 22 },
      { s: 'Score: ' + world.score + '  •  Distance: ' + Math.floor(world.distance) + ' m', size: 22 },
      { s: 'Press R to try again', size: 20, color: '#ffd700' },
    ], '#ff5a3c');
  } else if (world.state === 'escaped') {
    banner(ctx, [
      { s: 'ESCAPED!', size: 52, color: '#7dff6a' },
      { s: world.message, size: 22 },
      { s: 'Score: ' + world.score + '  •  Distance: ' + Math.floor(world.distance) + ' m', size: 22 },
      { s: 'Press R to play again', size: 20, color: '#ffd700' },
    ], '#7dff6a');
  }
}
