// Procedural Web Audio stadium & match sound synthesizer (offline, zero assets).

export function createMatchAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(type, f0, f1, dur, vol) {
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playWhistle(kind = 'short') {
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const dur = kind === 'full' ? 0.65 : kind === 'goal' ? 0.42 : 0.22;
    const osc = ac.createOscillator();
    const lfo = ac.createOscillator();
    const lg = ac.createGain();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2720, now);
    lfo.frequency.setValueAtTime(34, now);
    lg.gain.setValueAtTime(110, now);
    lfo.connect(lg);
    lg.connect(osc.frequency);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  function noise(dur, cutoff, vol) {
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.7;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const flt = ac.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = cutoff;
    flt.Q.value = 0.85;
    const g = ac.createGain();
    const now = ac.currentTime;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + dur * 0.22);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(ac.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  return {
    unlock: ensure,
    toggleMute() { muted = !muted; return muted; },
    playKick: (p = 0.7) => tone('triangle', 145 + p * 45, 42, 0.12, 0.24 * p),
    playTriangleChime: (c = 1) => { const f = [392, 493.88, 587.33][Math.max(0, Math.min(2, c - 1))]; tone('sine', f, f * 1.12, 0.22, 0.12); },
    playWhistle,
    playWoodwork: () => tone('square', 620, 310, 0.30, 0.16),
    playNetSwish: () => noise(0.32, 1600, 0.18),
    playCrowdSwell: (i = 0.8) => noise(1.4, 520 + i * 380, 0.16 * i),
  };
}
