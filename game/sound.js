// BlendSmith sound: tiny WebAudio blips, generated in code — no sound files, no network.
// Muted state lives here so the game logic only calls playTone / playChord.

const SoundFX = (() => {
  let ctx = null;
  let muted = false;

  function context() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }

  function tone(freq, startAt, seconds, kind, loud) {
    const ac = context();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = kind;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ac.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(loud, ac.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + startAt);
    osc.stop(ac.currentTime + startAt + seconds + 0.05);
  }

  return {
    get muted() { return muted; },
    toggleMuted() { muted = !muted; return muted; },
    click() { tone(660, 0, 0.07, "triangle", 0.12); },
    // Two-note rising chime when a blend is forged.
    correct() { tone(523.25, 0, 0.12, "triangle", 0.18); tone(783.99, 0.09, 0.18, "triangle", 0.18); },
    // Low dull thud for a wrong guess.
    wrong() { tone(160, 0, 0.18, "sawtooth", 0.10); },
    // Short tick when a hint reveals a letter.
    hint() { tone(880, 0, 0.06, "sine", 0.10); },
    // Little fanfare at the end of a game.
    fanfare() {
      tone(523.25, 0, 0.14, "triangle", 0.16);
      tone(659.25, 0.12, 0.14, "triangle", 0.16);
      tone(783.99, 0.24, 0.22, "triangle", 0.18);
    },
  };
})();
