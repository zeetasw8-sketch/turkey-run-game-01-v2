// world.js — Turkey Run game state and rules. Pure logic: no DOM, no canvas,
// no Math.random. Everything random comes from world.rng (seeded).
import { CONFIG } from './config.js';
import { createRng } from './random.js';

function dist(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function cameraX(world) {
  return clamp(world.turkey.x - 320, 0, CONFIG.WORLD_W - CONFIG.W);
}

function spawnParticles(world, x, y, count, colors, speed) {
  for (let i = 0; i < count; i++) {
    const a = world.rng.range(0, Math.PI * 2);
    const s = world.rng.range(speed * 0.3, speed);
    world.particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 40,
      life: world.rng.range(0.5, 1.1),
      maxLife: 1.1,
      color: world.rng.pick(colors),
    });
  }
}

function hit(world, kind, sx, sy) {
  const t = world.turkey;
  if (t.invuln > 0 || world.state !== 'play') return;
  world.lives -= 1;
  t.invuln = CONFIG.INVULN_TIME;
  // Knock the turkey away from the source of the hit.
  const dx = t.x - sx;
  const dy = t.y - sy;
  const d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
  t.x = clamp(t.x + (dx / d) * 90, 60, CONFIG.WORLD_W - 80);
  t.y = clamp(t.y + (dy / d) * 90, 90, 710);
  if (kind === 'farmer') world.farmer.stun = 2;
  spawnParticles(world, t.x, t.y, 10, ['#ffffff', '#8b5a2b', '#d9a05b'], 160);
  if (world.lives <= 0) {
    world.state = 'caught';
    world.message = 'Caught! The farmer got you.';
  }
}

export function createWorld(seed) {
  const rng = createRng(seed);
  const ovens = [];
  for (let i = 0; i < CONFIG.OVEN_COUNT; i++) {
    ovens.push({
      x: 900 + i * 620 + rng.range(-80, 80),
      y: rng.range(580, 700),
      r: CONFIG.OVEN_R,
      heat: rng.range(0, Math.PI * 2),
    });
  }
  const corn = [];
  for (let i = 0; i < CONFIG.CORN_COUNT; i++) {
    corn.push({
      x: rng.range(400, 4900),
      y: rng.range(570, 710),
      taken: false,
      bob: rng.range(0, Math.PI * 2),
    });
  }
  return {
    seed,
    rng,
    state: 'title',
    time: 0,
    distance: 0,
    score: 0,
    lives: CONFIG.LIVES,
    cornTaken: 0,
    turkey: { x: 120, y: 680, vx: 0, vy: 0, dir: 1, flap: 0, invuln: 0 },
    farmer: { x: -40, y: 680, speed: CONFIG.FARMER_BASE_SPEED, stun: 0 },
    ovens,
    knives: [],
    corn,
    particles: [],
    knifeTimer: CONFIG.KNIFE_INTERVAL,
    message: '',
  };
}

export function startRun(world) {
  const seed = world.seed;
  const fresh = createWorld(seed);
  // Keep the same object identity, reset every field.
  for (const k of Object.keys(fresh)) world[k] = fresh[k];
  world.state = 'ready';
  world.message = 'Run! Reach the forest gate. Dodge ovens and knives, grab corn.';
}

export function beginPlay(world) {
  if (world.state === 'ready') world.state = 'play';
}

export function update(world, input, dt) {
  const t = world.turkey;
  const f = world.farmer;

  // Particles always animate.
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 220 * dt;
    p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }

  if (world.state === 'title') {
    // Idle animation on the title screen.
    t.flap += dt * 6;
    f.x = -40 + Math.sin(world.time * 0.8) * 30;
    f.y = 680 + Math.cos(world.time * 0.8) * 20;
    world.time += dt;
    return;
  }
  if (world.state !== 'play') return;

  world.time += dt;
  if (t.invuln > 0) t.invuln -= dt;

  // --- Turkey movement ---
  let mx = 0;
  let my = 0;
  if (input.left) mx -= 1;
  if (input.right) mx += 1;
  if (input.up) my -= 1;
  if (input.down) my += 1;
  if (mx !== 0 || my !== 0) {
    const len = Math.sqrt(mx * mx + my * my);
    t.vx = (mx / len) * CONFIG.TURKEY_SPEED;
    t.vy = (my / len) * CONFIG.TURKEY_SPEED;
  } else if (input.target) {
    const dx = input.target.x - t.x;
    const dy = input.target.y - t.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 8) {
      t.vx = (dx / d) * CONFIG.TURKEY_SPEED;
      t.vy = (dy / d) * CONFIG.TURKEY_SPEED;
    } else {
      t.vx = 0;
      t.vy = 0;
    }
  } else {
    t.vx = 0;
    t.vy = 0;
  }
  t.x = clamp(t.x + t.vx * dt, 60, CONFIG.WORLD_W - 80);
  t.y = clamp(t.y + t.vy * dt, 560, 710);
  if (t.vx !== 0) t.dir = t.vx > 0 ? 1 : -1;
  if (t.vx !== 0 || t.vy !== 0) t.flap += dt * 10;
  else t.flap = Math.max(0, t.flap - dt * 6);

  // --- Distance and score ---
  world.distance = Math.max(world.distance, (t.x - 120) / CONFIG.METER_PX);
  world.score =
    Math.floor(world.distance) * CONFIG.DIST_SCORE +
    world.cornTaken * CONFIG.CORN_SCORE;

  // --- Farmer chase ---
  if (f.stun > 0) {
    f.stun -= dt;
  } else {
    f.speed = Math.min(
      CONFIG.FARMER_BASE_SPEED + world.time * CONFIG.FARMER_RAMP,
      CONFIG.FARMER_MAX_SPEED
    );
    const dx = t.x - f.x;
    const dy = t.y - f.y;
    const d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
    f.x += (dx / d) * f.speed * dt;
    f.y += (dy / d) * f.speed * dt;
    if (d < 46) hit(world, 'farmer', f.x, f.y);
  }

  // --- Ovens (static hazards) ---
  for (const o of world.ovens) {
    o.heat += dt * 3;
    if (t.invuln <= 0 && dist(t.x, t.y, o.x, o.y) < o.r + 22) {
      hit(world, 'oven', o.x, o.y);
    }
  }

  // --- Knives (periodic sweeps) ---
  world.knifeTimer -= dt;
  if (world.knifeTimer <= 0) {
    world.knifeTimer = CONFIG.KNIFE_INTERVAL;
    world.knives.push({
      x: cameraX(world) - 60,
      y: world.rng.range(570, 710),
      vx: CONFIG.KNIFE_SPEED,
      spin: 0,
    });
  }
  const cam = cameraX(world);
  for (let i = world.knives.length - 1; i >= 0; i--) {
    const k = world.knives[i];
    k.x += k.vx * dt;
    k.spin += dt * 9;
    if (k.x > cam + CONFIG.W + 80) {
      world.knives.splice(i, 1);
      continue;
    }
    if (t.invuln <= 0 && dist(t.x, t.y, k.x, k.y) < 40) {
      hit(world, 'knife', k.x, k.y);
      world.knives.splice(i, 1);
    }
  }

  // --- Corn pickups ---
  for (const c of world.corn) {
    c.bob += dt * 4;
    if (!c.taken && dist(t.x, t.y, c.x, c.y) < 34) {
      c.taken = true;
      world.cornTaken += 1;
      spawnParticles(world, c.x, c.y, 6, ['#ffd700', '#ffb700'], 120);
    }
  }

  // --- Escape ---
  if (world.state === 'play' && t.x >= CONFIG.GOAL_X) {
    world.state = 'escaped';
    world.score += CONFIG.ESCAPE_BONUS;
    world.message = 'Escaped! Thanksgiving is cancelled.';
    spawnParticles(world, t.x, t.y, 24, ['#ffd700', '#ffffff', '#8b5a2b'], 220);
  }
}
