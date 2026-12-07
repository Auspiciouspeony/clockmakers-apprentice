// The mouse: hovering a hotspot lights it and names the verb, clicking one
// sends Ada walking to it, and clicking the floor just walks her there.
import { HOTSPOTS } from './config.js';
import { visibleHotspots } from './world.js';

export function createInput(canvas, renderer, world) {
  let hover = null;
  let onFirstClick = null;

  function hotspotAt(point) {
    for (const spot of visibleHotspots(world.state)) {
      const dx = point.x - spot.spot.x;
      const dy = point.y - spot.spot.y;
      if (dx * dx + dy * dy <= spot.radius * spot.radius) return spot;
    }
    return null;
  }

  function track(event) {
    const point = renderer.toGame(event.clientX, event.clientY);
    const spot = hotspotAt(point);
    if (spot) {
      hover = { id: spot.id, verb: spot.verb, x: point.x, y: point.y };
      canvas.style.cursor = 'none';
    } else {
      hover = { id: null, verb: null, x: point.x, y: point.y };
      canvas.style.cursor = 'none';
    }
    return hover;
  }

  canvas.addEventListener('mousemove', track);
  canvas.addEventListener('click', (event) => {
    const point = renderer.toGame(event.clientX, event.clientY);
    if (onFirstClick) {
      const fn = onFirstClick;
      onFirstClick = null;
      fn();
      return;
    }
    const spot = hotspotAt(point);
    if (spot) world.useHotspot(spot.id);
    else if (point.y >= 600) world.walkTo(point.x);
  });
  // Touch: same as a click.
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    const point = renderer.toGame(touch.clientX, touch.clientY);
    const spot = hotspotAt(point);
    if (spot) world.useHotspot(spot.id);
    else if (point.y >= 600) world.walkTo(point.x);
    event.preventDefault();
  }, { passive: false });

  return {
    get hover() { return hover; },
    setFirstClick(fn) { onFirstClick = fn; },
  };
}
