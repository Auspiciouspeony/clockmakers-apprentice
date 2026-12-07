// The screenshot scenes behind ?shot=cover|play|cat|end. Each one plays the
// real rules forward from a fresh world, clicking the hotspots the way a
// player would, so the frame is what a short game really looks like —
// never a mock-up. The same seed always gives the same frame.
import { LINES } from './config.js';
import { SCREEN_END, SCREEN_PLAY } from './render.js';

// Walk Ada to a hotspot and run its action at once, as a player would.
function click(world, id) {
  const spot = world.state;
  world.useHotspot(id);
  // Step the world until Ada arrives and the action fires.
  for (let i = 0; i < 60 * 10; i += 1) {
    world.step(1 / 60, []);
    if (!spot.walking && !spot.pendingAction) break;
  }
}

// Let the world run a little so pendulums swing and glows settle.
function settle(world, seconds) {
  for (let i = 0; i < seconds * 60; i += 1) world.step(1 / 60, []);
}

export function stageShot(name, world) {
  world.reset();
  const s = world.state;
  if (name === 'play') {
    click(world, 'key');
    click(world, 'oil');
    click(world, 'clock');
    s.dialogue = { speaker: 'Ada', text: LINES.clockWound };
    s.adaX = 330;
    settle(world, 2);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'cat') {
    click(world, 'cat');
    click(world, 'key');
    click(world, 'oil');
    click(world, 'clock');
    click(world, 'cuckoo');
    s.dialogue = { speaker: 'Biscuit', text: LINES.catBringsGear };
    s.adaX = 800;
    settle(world, 1.5);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    click(world, 'cat');
    click(world, 'key');
    click(world, 'oil');
    click(world, 'clock');
    click(world, 'cuckoo');
    click(world, 'clock'); // fit the gear the cat brought
    click(world, 'chain');
    s.adaX = 480;
    settle(world, 2.5);
    return { screen: SCREEN_END };
  }
  // cover: the first thing a player sees, a few steps in — key and oil
  // already in her pockets, the great clock waiting, Biscuit asleep.
  click(world, 'key');
  click(world, 'oil');
  s.dialogue = { speaker: 'Ada', text: LINES.intro };
  s.adaX = 560;
  settle(world, 1);
  return { screen: SCREEN_PLAY };
}
