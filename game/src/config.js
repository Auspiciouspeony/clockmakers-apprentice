// The fixed facts of Ada's workshop: the canvas size, the palette, the room's
// geometry, and every hotspot's place in it. Nothing here moves; world.js moves.
export const VIEW = { width: 1280, height: 800, floorY: 640 };

export const PALETTE = {
  wallTop: '#3a2417',
  wallBottom: '#241610',
  woodDark: '#4a2f1d',
  woodMid: '#6b4426',
  woodLight: '#8a5a34',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  brassDark: '#8a6420',
  cream: '#f6e7c8',
  parchment: '#efe0b8',
  ink: '#2e1f14',
  red: '#c0392b',
  scarf: '#d94f3d',
  teal: '#2e6f6a',
  apron: '#3f7d78',
  moon: '#dfe9f5',
  nightBlue: '#1d2b45',
  gold: '#f5c542',
  catOrange: '#d97b2f',
  catCream: '#f2d3a0',
};

// Every thing Ada can click, in the order the game teaches them. `at` is the
// spot Ada walks to; `spot` is where the glow ring is drawn.
export const HOTSPOTS = {
  key: {
    id: 'key', label: 'Brass Key', verb: 'Take',
    spot: { x: 1015, y: 520 }, at: { x: 950, y: 640 },
    radius: 46, needs: null,
  },
  oil: {
    id: 'oil', label: 'Oil Can', verb: 'Take',
    spot: { x: 1095, y: 545 }, at: { x: 950, y: 640 },
    radius: 42, needs: null,
  },
  clock: {
    id: 'clock', label: 'Grandfather Clock', verb: 'Wind',
    spot: { x: 255, y: 330 }, at: { x: 330, y: 640 },
    radius: 90, needs: 'key',
  },
  cuckoo: {
    id: 'cuckoo', label: 'Cuckoo Clock', verb: 'Oil',
    spot: { x: 640, y: 250 }, at: { x: 640, y: 640 },
    radius: 70, needs: 'oil',
  },
  cat: {
    id: 'cat', label: 'Biscuit the Cat', verb: 'Pet',
    spot: { x: 700, y: 640 }, at: { x: 760, y: 640 },
    radius: 60, needs: null,
  },
  drawer: {
    id: 'drawer', label: 'Workbench Drawer', verb: 'Open',
    spot: { x: 905, y: 585 }, at: { x: 950, y: 640 },
    radius: 50, needs: null,
  },
  window: {
    id: 'window', label: 'Moonlit Window', verb: 'Look',
    spot: { x: 1120, y: 180 }, at: { x: 950, y: 640 },
    radius: 70, needs: null,
  },
  chain: {
    id: 'chain', label: 'Chime Chain', verb: 'Pull',
    spot: { x: 255, y: 470 }, at: { x: 330, y: 640 },
    radius: 40, needs: 'gear',
  },
};

// The dialogue the game speaks: Ada's thoughts, Biscuit's replies, and the
// master's note. Each line is short enough to read at a glance.
export const LINES = {
  intro: 'The great clock stopped at eleven — and midnight is coming. Master left me one note: “Wind it, oil it, and mind the cat.”',
  keyTaken: 'A brass key, warm from the lamp. It fits the great clock, I hope.',
  oilTaken: 'Oil can, half full. Enough for one stubborn cuckoo.',
  clockLocked: 'The winding hole is dark. I need the brass key first.',
  clockWound: 'One more turn… there! The pendulum swings. It ticks again — but the cuckoo is stuck fast.',
  cuckooLocked: 'The little door will not budge. Something inside is dry as bone. The oil can, then.',
  cuckooOiled: 'A drop here, a drop there — and the cuckoo bursts out singing! Biscuit wakes with a start.',
  catFirst: 'Biscuit purrs and butts my hand. She will remember this, I know it.',
  catAgain: 'Biscuit blinks at me, slow and fond. Friends remember friends.',
  catBringsGear: 'Mrrp! Biscuit trots over and drops a brass gear at my feet. She remembered — clever girl!',
  drawerEmpty: 'Screws, string, a thimble… no gear. Where would a gear hide?',
  drawerGear: 'Under the thimble — a brass gear! Biscuit watches me, unimpressed.',
  gearInstalled: 'The gear slides home with a satisfying click. Everything is ready.',
  chainLocked: 'The chain hangs still. The gear must be in place before I pull it.',
  ending: 'Midnight — right on time. Every clock in the shop hums together, and Biscuit sings along.',
  window: 'The moon hangs over the rooftops. Somewhere out there, the town is waiting for midnight.',
  masterNote: 'Master’s note, in his shaky hand: “Wind it, oil it, and mind the cat.”',
};

export const TITLE = 'The Clockmaker’s Apprentice';
export const SUBTITLE = 'a point-and-click tale of one stopped clock';
