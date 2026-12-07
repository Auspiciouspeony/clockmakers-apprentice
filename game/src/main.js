// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play, and the midnight ending.
//
// ?shot=cover|play|cat|end stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { LINES } from './config.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, renderer, world);
  let screen = SCREEN_TITLE;
  let last = performance.now();
  let accumulator = 0;
  let ticking = false;

  input.setFirstClick(() => {
    audio.unlock();
    screen = SCREEN_PLAY;
    world.state.dialogue = { speaker: 'Ada', text: LINES.intro };
    announce('Playing. The great clock stopped at eleven.');
  });

  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += dt;
    while (accumulator >= 1 / 60) {
      accumulator -= 1 / 60;
      const events = [];
      world.step(1 / 60, events);
      for (const event of events) {
        if (event === 'take') audio.pluck();
        if (event === 'wind') { audio.wind(); audio.startTicking(); ticking = true; }
        if (event === 'cuckoo') audio.cuckoo();
        if (event === 'chime') audio.chime();
      }
      if (world.state.ending && screen !== SCREEN_END) {
        screen = SCREEN_END;
        announce('Midnight, right on time. The shop hums again.');
      }
    }
    if (world.state.clockWound && !ticking) { audio.startTicking(); ticking = true; }
    renderer.draw(world.state, screen, screen === SCREEN_PLAY ? input.hover : null);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
