// Paints Ada's workshop: a warm wood room at night, the clocks, the cat,
// Ada herself, the glowing hotspots, the dialogue box and the inventory
// strip. Every picture is drawn from the world state, so a screenshot is
// always a real moment of the game.
import { HOTSPOTS, LINES, PALETTE, TITLE, SUBTITLE, VIEW } from './config.js';
import { visibleHotspots } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

const ITEM_DRAW = {
  key: drawKeyIcon,
  oil: drawOilIcon,
  gear: drawGearIcon,
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1 };
  function fit() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = VIEW.width;
    canvas.height = VIEW.height;
    scale.x = rect.width / VIEW.width;
    scale.y = rect.height / VIEW.height;
  }
  fit();
  return {
    fit,
    // Convert a mouse event's client point into the game's own coordinates.
    toGame(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) / scale.x,
        y: (clientY - rect.top) / scale.y,
      };
    },
    draw(state, screen, hover) {
      ctx.save();
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      drawRoom(ctx, state);
      drawWindow(ctx, state);
      drawWallClocks(ctx, state);
      drawGrandfatherClock(ctx, state);
      drawCuckooClock(ctx, state);
      drawWorkbench(ctx, state);
      drawRug(ctx, state);
      drawCat(ctx, state);
      drawAda(ctx, state);
      if (screen !== SCREEN_TITLE) {
        drawHotspots(ctx, state, hover);
        drawDialogue(ctx, state);
        drawInventory(ctx, state);
        drawHint(ctx, state);
      }
      if (screen === SCREEN_TITLE) drawTitle(ctx, state);
      if (screen === SCREEN_END || state.ending) drawEnding(ctx, state);
      if (hover) drawCursor(ctx, hover);
      ctx.restore();
    },
  };
}

// ---- the room ----

function drawRoom(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 620);
  // Wood planks on the wall.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 40; y < 620; y += 62) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
  }
  for (let x = 90; x < VIEW.width; x += 170) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 620); ctx.stroke();
  }
  // Wainscot rail.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 520, VIEW.width, 14);
  ctx.fillStyle = 'rgba(255,220,150,0.08)';
  ctx.fillRect(0, 520, VIEW.width, 3);
  // Floor boards.
  const floor = ctx.createLinearGradient(0, 620, 0, 800);
  floor.addColorStop(0, '#5d3a22');
  floor.addColorStop(1, '#33200f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 620, VIEW.width, 180);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 0; x < VIEW.width; x += 110) {
    ctx.beginPath(); ctx.moveTo(x, 620); ctx.lineTo(x - 40, 800); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 700); ctx.lineTo(VIEW.width, 700); ctx.stroke();
  // Warm lamp glow over the whole room, stronger near the bench.
  const glow = ctx.createRadialGradient(1080, 430, 40, 1080, 430, 620);
  glow.addColorStop(0, 'rgba(255,205,110,0.28)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.width, 800);
  // Vignette: the room's corners fall into night.
  const vig = ctx.createRadialGradient(640, 380, 300, 640, 380, 820);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,5,2,0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.width, 800);
}

function drawWindow(ctx, state) {
  const x = 1040, y = 55, w = 170, h = 210;
  ctx.save();
  // Frame.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x - 10, y - 10, w + 20, h + 20, 10);
  ctx.fill();
  // Night sky.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0e1a33');
  sky.addColorStop(1, PALETTE.nightBlue);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const stars = [[20, 30], [55, 70], [90, 25], [130, 55], [150, 100], [40, 110], [105, 130], [70, 150]];
  for (const [sx, sy] of stars) {
    ctx.beginPath(); ctx.arc(x + sx, y + sy, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // The moon.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(x + 118, y + 52, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,195,220,0.5)';
  ctx.beginPath(); ctx.arc(x + 108, y + 44, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 128, y + 62, 5, 0, Math.PI * 2); ctx.fill();
  // Rooftops below.
  ctx.fillStyle = '#0a1226';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 165); ctx.lineTo(x + 55, y + 140); ctx.lineTo(x + 110, y + 168);
  ctx.lineTo(x + 145, y + 148); ctx.lineTo(x + w, y + 170); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  // Mullions.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + w / 2 - 4, y, 8, h);
  ctx.fillRect(x, y + h / 2 - 4, w, 8);
  // Moonlight spills onto the floor.
  ctx.fillStyle = 'rgba(190,210,240,0.07)';
  ctx.beginPath();
  ctx.moveTo(x + 20, 620); ctx.lineTo(x + 150, 620); ctx.lineTo(x + 220, 800); ctx.lineTo(x - 60, 800);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawWallClocks(ctx, state) {
  const clocks = [
    { x: 400, y: 130, r: 34 }, { x: 480, y: 100, r: 26 },
    { x: 560, y: 140, r: 30 }, { x: 760, y: 110, r: 28 },
    { x: 850, y: 140, r: 36 }, { x: 950, y: 105, r: 24 },
  ];
  for (const c of clocks) drawSmallClock(ctx, c.x, c.y, c.r, state);
}

function drawSmallClock(ctx, x, y, r, state) {
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.sin(a) * (r - 6), y - Math.cos(a) * (r - 6));
    ctx.lineTo(x + Math.sin(a) * (r - 2), y - Math.cos(a) * (r - 2));
    ctx.stroke();
  }
  // Each little clock keeps its own hour; the wound ones tick together.
  const hour = (x % 12) / 12 * Math.PI * 2;
  const minute = state.clockWound ? (state.time * 0.05) % (Math.PI * 2) : 0.6;
  drawHands(ctx, x, y, r, hour, minute);
  ctx.restore();
}

function drawHands(ctx, x, y, r, hourAngle, minuteAngle) {
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(hourAngle) * r * 0.5, y - Math.cos(hourAngle) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(minuteAngle) * r * 0.8, y - Math.cos(minuteAngle) * r * 0.8); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
}

// ---- the great clock ----

function drawGrandfatherClock(ctx, state) {
  const x = 140, y = 80, w = 200, h = 540;
  ctx.save();
  // Case.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodMid;
  roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 10);
  ctx.fill();
  // Arched top with a brass moon dial.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 40, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a12';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 40, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(x + w / 2 + 5, y + 36, 10, 0, Math.PI * 2); ctx.fill();
  // Face: stopped at eleven until Ada winds it, then it walks to midnight.
  const faceX = x + w / 2, faceY = y + 130, faceR = 72;
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath(); ctx.arc(faceX, faceY, faceR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(faceX, faceY, faceR, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(faceX + Math.sin(a) * (faceR - 10), faceY - Math.cos(a) * (faceR - 10));
    ctx.lineTo(faceX + Math.sin(a) * (faceR - 4), faceY - Math.cos(a) * (faceR - 4));
    ctx.stroke();
  }
  const hourAngle = state.ending ? 0 : state.clockWound ? -0.35 : -0.52;
  const minuteAngle = state.ending ? 0 : state.clockWound ? (state.time * 0.02) % (Math.PI * 2) : 0;
  drawHands(ctx, faceX, faceY, faceR, hourAngle, minuteAngle);
  // Pendulum window.
  ctx.fillStyle = '#1c110a';
  roundRect(ctx, x + 55, y + 250, w - 110, 240, 8);
  ctx.fill();
  const px = faceX + Math.sin(state.pendulum) * 26;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(faceX, y + 250); ctx.lineTo(px, y + 420); ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.beginPath(); ctx.arc(px, y + 435, 20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(px, y + 435, 20, 0, Math.PI * 2); ctx.stroke();
  // Chime chain, waiting for the gear.
  ctx.strokeStyle = state.gearInstalled ? PALETTE.brassLight : '#6b5a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w - 18, y + 470); ctx.lineTo(x + w - 18, y + 510); ctx.stroke();
  ctx.fillStyle = state.gearInstalled ? PALETTE.gold : '#6b5a3a';
  ctx.beginPath(); ctx.arc(x + w - 18, y + 516, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- the cuckoo clock ----

function drawCuckooClock(ctx, state) {
  const x = 560, y = 150;
  ctx.save();
  // Little house.
  ctx.fillStyle = PALETTE.woodMid;
  ctx.beginPath();
  ctx.moveTo(x, y + 60); ctx.lineTo(x + 80, y); ctx.lineTo(x + 160, y + 60);
  ctx.lineTo(x + 160, y + 150); ctx.lineTo(x, y + 150);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 66); ctx.lineTo(x + 80, y - 8); ctx.lineTo(x + 172, y + 66);
  ctx.lineTo(x + 160, y + 66); ctx.lineTo(x + 80, y + 6); ctx.lineTo(x, y + 66);
  ctx.closePath(); ctx.fill();
  // Face.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath(); ctx.arc(x + 80, y + 105, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 80, y + 105, 34, 0, Math.PI * 2); ctx.stroke();
  drawHands(ctx, x + 80, y + 105, 34, state.cuckooOiled ? -0.2 : 2.4, state.cuckooOiled ? 0.9 : 1.2);
  // The little door: shut until oiled, then the bird sings out.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 66, y + 55, 28, 24);
  if (state.cuckooOiled) {
    ctx.fillStyle = PALETTE.teal;
    ctx.beginPath(); ctx.arc(x + 80, y + 55, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.moveTo(x + 80, y + 40); ctx.lineTo(x + 88, y + 52); ctx.lineTo(x + 80, y + 58); ctx.lineTo(x + 72, y + 52);
    ctx.closePath(); ctx.fill();
    // Song notes.
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('♪', x + 100, y + 30 - Math.sin(state.time * 3) * 6);
    ctx.fillText('♪', x + 118, y + 52 + Math.sin(state.time * 3) * 4);
  }
  // Pinecone weights.
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 55, y + 150); ctx.lineTo(x + 55, y + 185); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 105, y + 150); ctx.lineTo(x + 105, y + 178); ctx.stroke();
  ctx.fillStyle = '#6b5a34';
  ctx.beginPath(); ctx.ellipse(x + 55, y + 195, 8, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 105, y + 188, 8, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- the workbench ----

function drawWorkbench(ctx, state) {
  const x = 880, y = 470, w = 340, h = 170;
  ctx.save();
  // Bench top and legs.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x, y, w, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 12, y + 26, 18, h - 26);
  ctx.fillRect(x + w - 30, y + 26, 18, h - 26);
  // Drawer front.
  ctx.fillStyle = PALETTE.woodMid;
  ctx.fillRect(x + 40, y + 34, 130, 60);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 40, y + 34, 130, 60);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(x + 105, y + 64, 7, 0, Math.PI * 2); ctx.fill();
  if (state.cuckooOiled && !state.gearFound && !state.catFetched) {
    ctx.fillStyle = 'rgba(245,197,66,0.25)';
    ctx.fillRect(x + 40, y + 34, 130, 60);
  }
  // The oil lamp, lit.
  const lampX = x + 250, lampY = y - 6;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(lampX - 4, lampY - 58, 8, 58);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.moveTo(lampX - 26, lampY - 58); ctx.lineTo(lampX + 26, lampY - 58); ctx.lineTo(lampX + 14, lampY - 78); ctx.lineTo(lampX - 14, lampY - 78); ctx.closePath(); ctx.fill();
  const flicker = Math.sin(state.time * 7) * 2;
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.moveTo(lampX, lampY - 100 + flicker);
  ctx.quadraticCurveTo(lampX + 10, lampY - 84, lampX, lampY - 74);
  ctx.quadraticCurveTo(lampX - 10, lampY - 84, lampX, lampY - 100 + flicker);
  ctx.fill();
  const lampGlow = ctx.createRadialGradient(lampX, lampY - 85, 5, lampX, lampY - 85, 120);
  lampGlow.addColorStop(0, 'rgba(255,215,120,0.35)');
  lampGlow.addColorStop(1, 'rgba(255,215,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(lampX - 120, lampY - 205, 240, 240);
  // Tools and gears scattered on the bench.
  ctx.fillStyle = '#7a6a4a';
  for (const [gx, gy, gr] of [[920, 462, 10], [950, 458, 7], [1180, 460, 9]]) {
    drawGear(ctx, gx, gy, gr, state.time * 0.2);
  }
  // The brass key, until Ada takes it.
  if (!state.hasKey) drawKeyIcon(ctx, 1015, 520, 1.6);
  // The oil can, until Ada takes it.
  if (!state.hasOil) drawOilIcon(ctx, 1095, 545, 1.6);
  // The master's note, pinned to the bench.
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(905, 505);
  ctx.rotate(-0.08);
  ctx.fillRect(-28, -18, 56, 36);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.strokeRect(-28, -18, 56, 36);
  ctx.strokeStyle = '#5a4a3a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.moveTo(-20, -8 + i * 9); ctx.lineTo(20, -8 + i * 9); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawGear(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2, -r - 4, 4, 8);
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- the rug and the cat ----

function drawRug(ctx, state) {
  ctx.save();
  ctx.translate(700, 668);
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 220, 46, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9a3d2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 190, 38, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 160, 30, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, state) {
  const x = 700, y = 640;
  ctx.save();
  ctx.translate(x, y);
  if (!state.catAwake) {
    // Biscuit asleep, curled tight, breathing slow.
    const breathe = Math.sin(state.time * 1.2) * 2;
    ctx.fillStyle = PALETTE.catOrange;
    ctx.beginPath(); ctx.ellipse(0, -6 + breathe * 0.3, 52, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-34, -14, 22, 18, 0, 0, Math.PI * 2); ctx.fill();
    // Ears.
    ctx.beginPath(); ctx.moveTo(-50, -26); ctx.lineTo(-44, -40); ctx.lineTo(-36, -28); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26, -30); ctx.lineTo(-20, -44); ctx.lineTo(-14, -28); ctx.closePath(); ctx.fill();
    // Stripes.
    ctx.strokeStyle = '#a85a1e';
    ctx.lineWidth = 3;
    for (const sx of [-20, -4, 12, 26]) {
      ctx.beginPath(); ctx.moveTo(sx, -28); ctx.lineTo(sx + 4, -12); ctx.stroke();
    }
    // Tail wrapped around.
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(30, 4, 26, -0.6, 1.8); ctx.stroke();
    // Closed eye.
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-32, -18, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else {
    // Biscuit awake, sitting up, watching Ada.
    ctx.fillStyle = PALETTE.catOrange;
    ctx.beginPath(); ctx.ellipse(0, -18, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -68, 24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-18, -84); ctx.lineTo(-14, -100); ctx.lineTo(-4, -86); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -86); ctx.lineTo(12, -102); ctx.lineTo(20, -84); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a85a1e';
    ctx.lineWidth = 3;
    for (const sx of [-16, 0, 16]) {
      ctx.beginPath(); ctx.moveTo(sx - 3, -52); ctx.lineTo(sx + 3, -36); ctx.stroke();
    }
    // Tail up, curious.
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(30, -6); ctx.quadraticCurveTo(58, -20, 52, -58); ctx.stroke();
    // Open eyes and nose.
    ctx.fillStyle = '#1e3a2e';
    ctx.beginPath(); ctx.arc(-9, -70, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -70, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c25a7a';
    ctx.beginPath(); ctx.moveTo(-4, -60); ctx.lineTo(4, -60); ctx.lineTo(0, -55); ctx.closePath(); ctx.fill();
    // Cream chest.
    ctx.fillStyle = PALETTE.catCream;
    ctx.beginPath(); ctx.ellipse(0, -22, 16, 26, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ---- Ada ----

function drawAda(ctx, state) {
  const x = state.adaX, feetY = 640;
  const bob = state.walking ? Math.abs(Math.sin(state.walkPhase)) * 4 : Math.sin(state.time * 1.5) * 1.5;
  const dir = state.facing;
  ctx.save();
  ctx.translate(x, feetY - bob);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, bob, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Legs, stepping when she walks.
  const step = state.walking ? Math.sin(state.walkPhase) * 10 : 0;
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -52); ctx.lineTo(-6 + step, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(6 - step, -4); ctx.stroke();
  // Skirt and apron.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-26, -58); ctx.lineTo(26, -58); ctx.lineTo(34, -6); ctx.lineTo(-34, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.apron;
  ctx.beginPath();
  ctx.moveTo(-16, -56); ctx.lineTo(16, -56); ctx.lineTo(22, -10); ctx.lineTo(-22, -10);
  ctx.closePath(); ctx.fill();
  // Blouse and arms.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.moveTo(-20, -108); ctx.lineTo(20, -108); ctx.lineTo(16, -56); ctx.lineTo(-16, -56);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-18, -100); ctx.lineTo(-30, -66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -100); ctx.lineTo(30, -66); ctx.stroke();
  // Red scarf: the one bright thing about her, flying behind.
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(-14, -104); ctx.lineTo(14, -104); ctx.lineTo(12, -88); ctx.lineTo(-12, -88);
  ctx.closePath(); ctx.fill();
  const flutter = Math.sin(state.time * 3) * 4;
  ctx.beginPath();
  ctx.moveTo(-10, -96); ctx.lineTo(-10 - 26 * dir, -92 + flutter); ctx.lineTo(-10 - 22 * dir, -80 + flutter); ctx.lineTo(-6, -88);
  ctx.closePath(); ctx.fill();
  // Head, hair bun, face.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(0, -128, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath(); ctx.arc(0, -132, 20, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(2, -150, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(7 * dir, -128, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a85a4a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(5 * dir, -120, 4, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}

// ---- hotspots, dialogue, inventory ----

function drawHotspots(ctx, state, hover) {
  for (const spot of visibleHotspots(state)) {
    const pulse = 0.6 + Math.sin(state.time * 2.5 + spot.spot.x) * 0.25;
    const isHover = hover && hover.id === spot.id;
    ctx.save();
    ctx.strokeStyle = isHover ? PALETTE.gold : `rgba(245,197,66,${pulse})`;
    ctx.lineWidth = isHover ? 4 : 3;
    ctx.beginPath(); ctx.arc(spot.spot.x, spot.spot.y, spot.radius * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(spot.spot.x, spot.spot.y, spot.radius * 0.35, 0, Math.PI * 2); ctx.stroke();
    drawSparkle(ctx, spot.spot.x, spot.spot.y - spot.radius * 0.75, 7 + pulse * 3, isHover ? PALETTE.gold : '#ffe9a8');
    if (isHover) {
      ctx.font = 'bold 17px Georgia, serif';
      const label = `${spot.verb} ${spot.label}`;
      const w = ctx.measureText(label).width + 22;
      ctx.fillStyle = 'rgba(30,18,8,0.9)';
      roundRect(ctx, spot.spot.x - w / 2, spot.spot.y - spot.radius - 44, w, 30, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'center';
      ctx.fillText(label, spot.spot.x, spot.spot.y - spot.radius - 23);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  }
}

function drawSparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d.text) return;
  ctx.save();
  ctx.fillStyle = 'rgba(24,14,6,0.82)';
  roundRect(ctx, 36, 664, 800, 96, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 36, 664, 800, 96, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(d.speaker.toUpperCase(), 58, 692);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, d.text, 58, 718, 756, 24);
  ctx.restore();
}

function drawInventory(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,14,6,0.82)';
  roundRect(ctx, 856, 664, 388, 96, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 856, 664, 388, 96, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('POCKETS', 876, 690);
  const slots = ['key', 'oil', 'gear'];
  slots.forEach((item, i) => {
    const cx = 906 + i * 110;
    ctx.fillStyle = 'rgba(246,231,200,0.12)';
    roundRect(ctx, cx - 34, 700, 68, 48, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,164,65,0.6)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, cx - 34, 700, 68, 48, 8);
    ctx.stroke();
    if (state.inventory.includes(item)) {
      ITEM_DRAW[item](ctx, cx, 724, 1.1);
    } else {
      ctx.fillStyle = 'rgba(246,231,200,0.25)';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('—', cx, 730);
      ctx.textAlign = 'left';
    }
  });
  ctx.restore();
}

function drawHint(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(24,14,6,0.6)';
  roundRect(ctx, 36, 24, 560, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(`✦  ${state.hint}`, 52, 47);
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,6,2,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, 640, 300);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(SUBTITLE, 640, 345);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '19px Georgia, serif';
  wrapTextCentered(ctx, 'The great clock stopped at eleven, and midnight is coming. Click the glowing things — Ada walks to them, then uses them.', 640, 420, 760, 28);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 22px Georgia, serif';
  const blink = 0.6 + Math.sin(state.time * 3) * 0.4;
  ctx.globalAlpha = blink;
  ctx.fillText('— click anywhere to begin —', 640, 560);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawEnding(ctx, state) {
  ctx.save();
  const g = state.chimeGlow;
  ctx.fillStyle = `rgba(255,205,110,${0.25 * g})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Golden rays from the great clock.
  ctx.translate(240, 210);
  ctx.rotate(0);
  ctx.fillStyle = `rgba(255,220,130,${0.18 * g})`;
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(700, -26); ctx.lineTo(700, 26); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = 'rgba(24,14,6,0.85)';
  roundRect(ctx, 290, 300, 700, 150, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  roundRect(ctx, 290, 300, 700, 150, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Midnight — right on time!', 640, 360);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Every clock in the shop hums together,', 640, 398);
  ctx.fillText('and Biscuit sings along.', 640, 426);
  ctx.textAlign = 'left';
  ctx.restore();
}

// The brass cursor: a ring that says what Ada will do where she stands.
function drawCursor(ctx, hover) {
  ctx.save();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(hover.x, hover.y, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath(); ctx.arc(hover.x, hover.y, 3, 0, Math.PI * 2); ctx.fill();
  if (hover.id) {
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = 'rgba(30,18,8,0.9)';
    const label = hover.verb;
    const w = ctx.measureText(label).width + 16;
    roundRect(ctx, hover.x + 18, hover.y - 26, w, 24, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(label, hover.x + 26, hover.y - 9);
  }
  ctx.restore();
}

// ---- item icons ----

function drawKeyIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-8, 0, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(11, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 7); ctx.stroke();
  ctx.restore();
}

function drawOilIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(-10, -6); ctx.lineTo(10, -6); ctx.lineTo(12, 10); ctx.lineTo(-12, 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(10, -6); ctx.quadraticCurveTo(20, -12, 18, -20); ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-4, -12, 8, 6);
  ctx.restore();
}

function drawGearIcon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  drawGear(ctx, 0, 0, 11, 0.4);
  ctx.restore();
}

// ---- helpers ----

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function wrapTextCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  const lines = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  lines.push(line);
  for (const l of lines) {
    const w = ctx.measureText(l).width;
    ctx.fillText(l, cx - w / 2, cy);
    cy += lineHeight;
  }
}
