// main.js — Turkey Run entry point: game loop, screens, screenshots.
import { CONFIG } from './config.js';
import { createWorld, startRun, beginPlay, update, cameraX } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { autopilotInput } from './autopilot.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seed = parseInt(params.get('seed') || '5', 10) || 5;
const shot = params.get('shot');
const autoplay = params.get('autoplay') === '1';

const canvas = document.getElementById('game');
canvas.width = CONFIG.W;
canvas.height = CONFIG.H;
const ctx = canvas.getContext('2d');

const world = createWorld(seed);
const input = createInput(canvas);
const audio = createAudio();

let paused = false;
let prevLives = world.lives;
let prevCorn = world.cornTaken;
let prevKnives = 0;
let prevState = world.state;

// Screenshot mode: pose once and render a single frame.
if (shot) {
  applyShot(world, shot);
  render(ctx, world);
} else {
  // Full game.
  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;

  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;

    // One-shot keys.
    if (input.pressed.has('KeyM')) audio.toggleMute();
    if (input.pressed.has('KeyP') && world.state === 'play') paused = !paused;
    if (input.pressed.has('Enter') || input.click) {
      audio.ensure();
      if (world.state === 'title') {
        startRun(world);
        audio.gobble();
      } else if (world.state === 'ready') {
        beginPlay(world);
      }
    }
    if (input.pressed.has('KeyR') && (world.state === 'caught' || world.state === 'escaped')) {
      startRun(world);
      beginPlay(world);
      paused = false;
    }

    if (!paused) {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        let inp;
        if (autoplay && world.state === 'play') {
          inp = autopilotInput(world);
        } else {
          inp = {
            up: input.up,
            down: input.down,
            left: input.left,
            right: input.right,
            target: input.mouse.down
              ? { x: input.mouse.x + cameraX(world), y: input.mouse.y }
              : null,
            click: input.click,
          };
        }
        update(world, inp, STEP);
        // Sounds on events.
        if (world.cornTaken > prevCorn) audio.pickup();
        if (world.lives < prevLives) audio.thud();
        if (world.knives.length > prevKnives) audio.sizzle();
        if (world.state === 'escaped' && prevState !== 'escaped') audio.fanfare();
        if (world.state === 'caught' && prevState !== 'caught') audio.gobble();
        prevCorn = world.cornTaken;
        prevLives = world.lives;
        prevKnives = world.knives.length;
        prevState = world.state;
      }
    }

    render(ctx, world);
    if (paused) {
      ctx.fillStyle = 'rgba(20,16,10,0.6)';
      ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffd700';
      ctx.fillText('PAUSED — press P to resume', CONFIG.W / 2, CONFIG.H / 2);
    }
    input.endFrame();
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}
