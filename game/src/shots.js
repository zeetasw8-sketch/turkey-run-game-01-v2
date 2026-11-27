// shots.js — pose the world for deterministic screenshots (?shot=<name>).
import { CONFIG } from './config.js';
import { startRun, beginPlay, cameraX } from './world.js';

export function applyShot(world, name) {
  if (name === 'start') {
    world.state = 'title';
    return;
  }
  if (name === 'ready') {
    startRun(world);
    return;
  }
  if (name === 'play') {
    startRun(world);
    beginPlay(world);
    const t = world.turkey;
    t.x = 2000;
    t.y = 680;
    world.farmer.x = 1830;
    world.farmer.y = 690;
    world.distance = (t.x - 120) / CONFIG.METER_PX;
    world.score = 1250;
    world.cornTaken = 5;
    world.time = 12.5;
    // A knife mid-flight and some corn already eaten.
    world.knives.push({ x: cameraX(world) + 500, y: 650, vx: CONFIG.KNIFE_SPEED, spin: 1.2 });
    for (let i = 0; i < 5; i++) world.corn[i].taken = true;
    return;
  }
  if (name === 'end') {
    startRun(world);
    beginPlay(world);
    const t = world.turkey;
    t.x = CONFIG.GOAL_X - 40;
    t.y = 680;
    world.farmer.x = CONFIG.GOAL_X - 420;
    world.farmer.y = 690;
    world.distance = (t.x - 120) / CONFIG.METER_PX;
    world.cornTaken = 11;
    world.score = 2450;
    world.time = 48.2;
    world.state = 'escaped';
    world.message = 'Escaped! Thanksgiving is cancelled.';
    for (let i = 0; i < 11; i++) world.corn[i].taken = true;
    return;
  }
  // Unknown shot: title screen.
  world.state = 'title';
}
