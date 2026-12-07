// Small sounds, made on the spot with WebAudio: no files, no network. A
// tick while the great clock runs, a pluck when Ada takes something, and a
// little chime when midnight strikes.
export function createAudio() {
  let ctx = null;
  let tickTimer = null;
  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, at, dur, type, gain) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0, ac.currentTime + at);
    amp.gain.linearRampToValueAtTime(gain || 0.08, ac.currentTime + at + 0.01);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(ac.currentTime + at);
    osc.stop(ac.currentTime + at + dur + 0.05);
  }
  return {
    unlock() { ensure(); },
    pluck() { tone(660, 0, 0.18, 'triangle', 0.07); tone(990, 0.05, 0.15, 'triangle', 0.04); },
    wind() { tone(220, 0, 0.1, 'square', 0.03); tone(330, 0.12, 0.1, 'square', 0.03); tone(440, 0.24, 0.16, 'square', 0.03); },
    cuckoo() { tone(880, 0, 0.12, 'sine', 0.09); tone(1174, 0.14, 0.12, 'sine', 0.09); tone(880, 0.3, 0.12, 'sine', 0.09); tone(1174, 0.44, 0.2, 'sine', 0.09); },
    chime() {
      const notes = [523, 659, 784, 1046, 784, 1046, 1318, 1568];
      notes.forEach((n, i) => tone(n, i * 0.22, 0.5, 'sine', 0.08));
    },
    startTicking() {
      if (tickTimer || !ensure()) return;
      tickTimer = window.setInterval(() => tone(1200, 0, 0.04, 'square', 0.02), 1000);
    },
  };
}
