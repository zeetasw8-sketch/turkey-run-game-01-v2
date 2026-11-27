// audio.js — synthesized WebAudio sounds for Turkey Run. No audio files.
export function createAudio() {
  let ctx = null;
  const audio = { muted: false };

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch (e) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when) {
    const c = ensure();
    if (!c || audio.muted) return;
    const t0 = c.currentTime + (when || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol) {
    const c = ensure();
    if (!c || audio.muted) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.15, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    src.connect(g);
    g.connect(c.destination);
    src.start();
  }

  audio.ensure = ensure;
  audio.toggleMute = function () {
    audio.muted = !audio.muted;
    return audio.muted;
  };
  // A turkey gobble: three quick descending clucks.
  audio.gobble = function () {
    tone(320, 0.09, 'square', 0.1, 0);
    tone(260, 0.09, 'square', 0.1, 0.1);
    tone(200, 0.14, 'square', 0.1, 0.2);
  };
  // Oven/knife danger hiss.
  audio.sizzle = function () {
    noise(0.25, 0.12);
  };
  // Hit thud: low sine drop.
  audio.thud = function () {
    const c = ensure();
    if (!c || audio.muted) return;
    const t0 = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(160, t0);
    o.frequency.exponentialRampToValueAtTime(50, t0 + 0.2);
    g.gain.setValueAtTime(0.25, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + 0.25);
  };
  // Corn pickup: bright two-tone blip.
  audio.pickup = function () {
    tone(880, 0.08, 'sine', 0.12, 0);
    tone(1320, 0.12, 'sine', 0.12, 0.08);
  };
  // Escape fanfare: ascending arpeggio.
  audio.fanfare = function () {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.14, i * 0.12));
  };
  return audio;
}
