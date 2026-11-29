// audio.js — one job: every sound is synthesized, no audio files.
// WebAudio only, created on first user gesture (browsers demand it).
export function createAudio() {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const ac = ensure();
    if (!ac || !enabled) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.15, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  }

  function noise(dur, vol, lowpass) {
    const ac = ensure();
    if (!ac || !enabled) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const g = ac.createGain();
    g.gain.value = vol || 0.2;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass || 1200;
    src.connect(f).connect(g).connect(ac.destination);
    src.start();
  }

  return {
    // A soft wooden knock when a beam lands or a joint seats.
    thud(v = 0.12) { tone(90, 0.12, 'sine', v, 55); },
    // A creak as wood strains: a slow sawtooth wobble.
    creak() { tone(140, 0.35, 'sawtooth', 0.05, 90); },
    // The snap of a breaking beam.
    snap() { noise(0.09, 0.25, 3000); tone(220, 0.08, 'square', 0.08, 110); },
    // TNT: deep boom plus noise.
    boom() { tone(60, 0.5, 'sine', 0.3, 28); noise(0.5, 0.3, 700); },
    // A bright chime when a challenge is won.
    chime() { tone(660, 0.25, 'sine', 0.12); setTimeout(() => tone(880, 0.35, 'sine', 0.12), 110); setTimeout(() => tone(1320, 0.4, 'sine', 0.1), 240); },
    // The cart's little engine putter.
    putt() { tone(70, 0.07, 'square', 0.06, 95); },
    toggle() { enabled = !enabled; return enabled; },
    get enabled() { return enabled; },
  };
}
