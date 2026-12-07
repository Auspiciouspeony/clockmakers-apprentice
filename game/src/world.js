// The state of Ada's night: what she carries, what she has fixed, and what
// Biscuit the cat remembers. The puzzle is a short chain with one kind turn:
// the cat only fetches the missing gear if Ada was kind to her first.
import { HOTSPOTS, LINES } from './config.js';

export const STEP = 1 / 60;

export function createWorld() {
  const state = freshState();
  return {
    state,
    reset() {
      const next = freshState();
      for (const key of Object.keys(next)) state[key] = next[key];
    },
    // One fixed step of the world: Ada walks toward her target, the pendulum
    // swings, the cat breathes. Returns the events that happened this step.
    step(dt, events) {
      const s = state;
      s.time += dt;
      // Ada walks to where she was sent, then the waiting action fires.
      if (s.walking) {
        const target = s.walkTarget;
        const dx = target - s.adaX;
        const speed = 260 * dt;
        if (Math.abs(dx) <= speed) {
          s.adaX = target;
          s.walking = false;
          s.facing = dx >= 0 ? 1 : -1;
          if (s.pendingAction) {
            const action = s.pendingAction;
            s.pendingAction = null;
            this.doAction(action, events);
          }
        } else {
          s.adaX += Math.sign(dx) * speed;
          s.facing = Math.sign(dx);
          s.walkPhase += dt * 10;
        }
      }
      if (s.clockWound) s.pendulum = Math.sin(s.time * 2.2) * 0.35;
      if (s.ending) s.chimeGlow = Math.min(1, s.chimeGlow + dt * 0.5);
      return events;
    },
    // Ada was clicked on a hotspot: walk there, then act.
    useHotspot(id) {
      const s = state;
      const spot = HOTSPOTS[id];
      if (!spot || s.ending) return;
      if (!this.available(id)) {
        s.dialogue = { speaker: 'Ada', text: this.lockedLine(id) };
        return;
      }
      s.walkTarget = spot.at.x;
      s.walking = true;
      s.pendingAction = id;
    },
    // Ada clicked the floor: just walk there.
    walkTo(x) {
      const s = state;
      if (s.ending) return;
      s.walkTarget = Math.max(120, Math.min(1180, x));
      s.walking = true;
      s.pendingAction = null;
    },
    // Is this hotspot usable right now? Finished ones stay lit but quiet.
    available(id) {
      const s = state;
      if (id === 'key') return !s.hasKey;
      if (id === 'oil') return !s.hasOil;
      if (id === 'clock') return (s.hasKey && !s.clockWound) || (s.gearFound && !s.gearInstalled);
      if (id === 'cuckoo') return s.clockWound && s.hasOil && !s.cuckooOiled;
      if (id === 'drawer') return !s.gearFound && s.cuckooOiled;
      if (id === 'chain') return s.gearInstalled && !s.ending;
      return true; // cat and window are always there to visit
    },
    lockedLine(id) {
      const s = state;
      if (id === 'clock') return LINES.clockLocked;
      if (id === 'cuckoo') return s.clockWound ? LINES.cuckooLocked : 'The cuckoo clock is quiet. The great clock comes first, I think.';
      if (id === 'chain') return LINES.chainLocked;
      return LINES.intro;
    },
    // The action itself, once Ada has arrived. Each one changes the world
    // and says so in the dialogue box.
    doAction(id, events) {
      const s = state;
      const say = (speaker, text) => { s.dialogue = { speaker, text }; };
      if (id === 'key') {
        s.hasKey = true;
        s.inventory.push('key');
        say('Ada', LINES.keyTaken);
        events.push('take');
      } else if (id === 'oil') {
        s.hasOil = true;
        s.inventory.push('oil');
        say('Ada', LINES.oilTaken);
        events.push('take');
      } else if (id === 'clock') {
        if (s.clockWound) {
          // The clock already ticks: Ada is here to fit the brass gear.
          s.gearInstalled = true;
          s.inventory = s.inventory.filter((item) => item !== 'gear');
          say('Ada', LINES.gearInstalled);
          events.push('gear');
        } else {
          s.clockWound = true;
          say('Ada', LINES.clockWound);
          events.push('wind');
        }
      } else if (id === 'cuckoo') {
        s.cuckooOiled = true;
        s.catAwake = true;
        say('Ada', LINES.cuckooOiled);
        events.push('cuckoo');
        // Biscuit remembers kindness: a petted cat brings the gear herself.
        if (s.catPetted && !s.gearFound) {
          s.gearFound = true;
          s.inventory.push('gear');
          s.catFetched = true;
          s.dialogue = { speaker: 'Biscuit', text: LINES.catBringsGear };
          events.push('gear');
        }
      } else if (id === 'cat') {
        if (!s.catPetted) {
          s.catPetted = true;
          say('Biscuit', LINES.catFirst);
        } else {
          say('Biscuit', LINES.catAgain);
        }
        events.push('pet');
      } else if (id === 'drawer') {
        if (s.catPetted) {
          // Kindness already paid: the cat fetched it, so the drawer is bare.
          say('Ada', LINES.drawerEmpty);
        } else {
          s.gearFound = true;
          s.inventory.push('gear');
          say('Ada', LINES.drawerGear);
          events.push('gear');
        }
      } else if (id === 'window') {
        say('Ada', LINES.window);
      } else if (id === 'chain') {
        s.ending = true;
        s.chimeGlow = 0;
        say('Ada', LINES.ending);
        events.push('chime');
      }
      // The gear is fitted by returning to the great clock; that path is
      // handled in doAction, so nothing extra is needed here.
      this.updateHints();
    },
    // Install the gear by using it on the great clock: the chain needs it.
    useGearOnClock() {
      const s = state;
      if (s.gearFound && !s.gearInstalled) {
        s.gearInstalled = true;
        s.inventory = s.inventory.filter((item) => item !== 'gear');
        s.dialogue = { speaker: 'Ada', text: LINES.gearInstalled };
        return true;
      }
      return false;
    },
    updateHints() {
      const s = state;
      if (s.ending) { s.hint = 'Midnight, right on time.'; return; }
      if (!s.hasKey) { s.hint = 'Take the brass key from the workbench.'; return; }
      if (!s.clockWound) { s.hint = 'Wind the great clock with the brass key.'; return; }
      if (!s.cuckooOiled) { s.hint = 'Oil the little cuckoo clock.'; return; }
      if (!s.gearFound) { s.hint = s.catPetted ? 'Biscuit will help — she remembers.' : 'Something is missing… check the drawer, or ask Biscuit.'; return; }
      if (!s.gearInstalled) { s.hint = 'Fit the brass gear into the great clock.'; return; }
      s.hint = 'Pull the chime chain — it is midnight!';
    },
  };
}

function freshState() {
  return {
    time: 0,
    adaX: 640,
    facing: 1,
    walking: false,
    walkTarget: 640,
    walkPhase: 0,
    pendingAction: null,
    inventory: [],
    hasKey: false,
    hasOil: false,
    clockWound: false,
    cuckooOiled: false,
    catPetted: false,
    catAwake: false,
    catFetched: false,
    gearFound: false,
    gearInstalled: false,
    ending: false,
    pendulum: 0,
    chimeGlow: 0,
    dialogue: { speaker: 'Ada', text: '' },
    hint: 'Take the brass key from the workbench.',
  };
}

// The hotspots Ada can use right now, in the order the game teaches them.
export function visibleHotspots(state) {
  return Object.values(HOTSPOTS).filter((spot) => {
    if (spot.id === 'drawer') return state.cuckooOiled && !state.gearFound;
    if (spot.id === 'chain') return state.gearInstalled && !state.ending;
    if (spot.id === 'key') return !state.hasKey;
    if (spot.id === 'oil') return !state.hasOil;
    if (spot.id === 'clock') return !state.clockWound || (state.gearFound && !state.gearInstalled);
    if (spot.id === 'cuckoo') return state.clockWound && !state.cuckooOiled;
    return true;
  });
}
