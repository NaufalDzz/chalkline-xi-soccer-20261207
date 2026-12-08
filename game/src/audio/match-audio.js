// Procedural Web Audio stadium & match sound synthesizer (100% offline, zero assets).

export function createMatchAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function playTone(type, f0, f1, dur, vol) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playWhistle(kind = 'short') {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const dur = kind === 'full' ? 0.65 : kind === 'goal' ? 0.42 : 0.22;
    const osc = ac.createOscillator();
    const lfo = ac.createOscillator();
    const lfoG = ac.createGain();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2720, now);
    lfo.frequency.setValueAtTime(34, now);
    lfoG.gain.setValueAtTime(110, now);
    lfo.connect(lfoG);
    lfoG.connect(osc.frequency);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  function playNoise(dur, cutoff, vol) {
    const ac = ensureContext();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.7;
    const src = ac.createBufferSource();
    src.buffer = buf;
    const flt = ac.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = cutoff;
    flt.Q.value = 0.85;
    const gain = ac.createGain();
    const now = ac.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + dur * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  return {
    unlock: ensureContext,
    toggleMute() { muted = !muted; return muted; },
    playKick: (power = 0.7) => playTone('triangle', 145 + power * 45, 42, 0.12, 0.24 * power),
    playTriangleChime: (chain = 1) => {
      const f = [392, 493.88, 587.33][Math.max(0, Math.min(2, chain - 1))];
      playTone('sine', f, f * 1.12, 0.22, 0.12);
    },
    playWhistle,
    playWoodwork: () => playTone('square', 620, 310, 0.30, 0.16),
    playNetSwish: () => playNoise(0.32, 1600, 0.18),
    playCrowdSwell: (i = 0.8) => playNoise(1.4, 520 + i * 380, 0.16 * i),
  };
}
