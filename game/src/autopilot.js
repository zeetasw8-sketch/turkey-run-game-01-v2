// autopilot.js — a simple bot that plays Turkey Run (for demos/screenshots).
import { CONFIG } from './config.js';

export function autopilotInput(world) {
  const t = world.turkey;
  let wantY = t.y;

  // Dodge the nearest oven ahead.
  for (const o of world.ovens) {
    if (o.x > t.x - 40 && o.x < t.x + 240 && Math.abs(o.y - t.y) < 110) {
      wantY = o.y < t.y ? t.y + 130 : t.y - 130;
      break;
    }
  }
  // Dodge the nearest knife ahead.
  for (const k of world.knives) {
    if (k.x > t.x - 40 && k.x < t.x + 280 && Math.abs(k.y - t.y) < 90) {
      wantY = k.y < t.y ? t.y + 110 : t.y - 110;
      break;
    }
  }
  // Steer toward the nearest corn ahead.
  let best = null;
  let bestD = 1e9;
  for (const c of world.corn) {
    if (c.taken || c.x < t.x) continue;
    const d = Math.abs(c.x - t.x) + Math.abs(c.y - t.y);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  if (best && bestD < 500) wantY = best.y;
  // Keep clear of the farmer: if he is very close, run straight right.
  const f = world.farmer;
  if (f.x > t.x - 120 && Math.abs(f.y - t.y) < 70) wantY = t.y;

  wantY = Math.max(560, Math.min(710, wantY));
  return {
    up: false,
    down: false,
    left: false,
    right: true,
    target: { x: t.x + 260, y: wantY },
    click: false,
  };
}
