/* Original Web Audio score. The scene changes the tempo, harmony and percussion arrangement. */
(() => {
  "use strict";
  const themes = {
    home:   [96,  [33, 29, 36, 31], [0, 3, 7, 10, 7, 12, 10, 7], 0],
    map:    [104, [35, 31, 38, 33], [0, 7, 3, 10, 12, 10, 7, 3], 0],
    signal: [128, [33, 36, 29, 31], [0, 7, 10, 7, 3, 12, 7, 10], 1],
    energy: [133, [31, 31, 27, 29], [0, 3, 7, 12, 10, 3, 7, 15], 2],
    cargo:  [125, [34, 30, 37, 32], [0, 7, 3, 12, 10, 7, 15, 10], 1],
    rail:   [137, [33, 31, 36, 34], [0, 12, 7, 10, 7, 3, 10, 7], 2],
    memory: [120, [37, 33, 35, 32], [0, 3, 10, 7, 12, 7, 3, 10], 1],
    rescue: [141, [35, 35, 30, 33], [0, 12, 3, 7, 15, 10, 12, 3], 2],
    boss:   [150, [32, 32, 29, 30], [0, 6, 7, 3, 12, 10, 6, 15], 3],
    win:    [106, [36, 31, 33, 29], [0, 4, 7, 12, 16, 12, 7, 9], -1]
  };
  let ctx, master, music, effects, echo, bufferedNoise, scene = "home", next = 0, beat = 0, scheduler;
  let prefs = { mute: false, music: .58, effects: .62 };
  const frequency = note => 440 * 2 ** ((note - 69) / 12);
  function init() {
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try { ctx = new Context(); } catch { return; }
      master = ctx.createGain();
      music = ctx.createGain();
      effects = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -15;
      limiter.ratio.value = 6;
      const delay = ctx.createDelay(1);
      delay.delayTime.value = .26;
      echo = ctx.createGain();
      echo.gain.value = .17;
      echo.connect(delay).connect(music);
      music.connect(master);
      effects.connect(master);
      master.connect(limiter).connect(ctx.destination);
      bufferedNoise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .27), ctx.sampleRate);
      const samples = bufferedNoise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      apply();
    }
    if (ctx.state === "suspended" || ctx.state === "interrupted") ctx.resume().catch(() => {});
    if (!scheduler) scheduler = setInterval(tick, 40);
  }
  function note(n, at, duration, amp, type, out, slide = 0, cutoff = 0) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency(n), at);
    if (slide) osc.frequency.exponentialRampToValueAtTime(frequency(n + slide), at + duration * .88);
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(amp, at + Math.min(.018, duration / 4));
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    if (cutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, at);
      filter.frequency.exponentialRampToValueAtTime(Math.max(105, cutoff * .29), at + duration);
      filter.Q.value = 2.6;
      osc.connect(filter).connect(gain);
    } else osc.connect(gain);
    gain.connect(out);
    osc.start(at);
    osc.stop(at + duration + .025);
  }
  function noise(at, duration, amp, cutoff, bus) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = bufferedNoise;
    filter.type = "highpass";
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(amp, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
    source.connect(filter).connect(gain).connect(bus);
    source.start(at);
    source.stop(at + duration);
  }
  function tick() {
    if (!ctx || ctx.state !== "running") return;
    if (next < ctx.currentTime) next = ctx.currentTime + .02;
    const [tempo, roots, melody, intensity] = themes[scene];
    const step = 60 / tempo / 4;
    while (next < ctx.currentTime + .10) {
      const bar = Math.floor(beat / 16) % 8, offset = beat % 16, root = roots[bar % 4];
      const at = next + (offset % 2 ? step * .13 : 0);
      if (offset === 0) {
        const chord = intensity === -1 && bar % 4 < 2 ? [0, 4, 7] : [0, 3, 7];
        chord.forEach((interval, index) => note(root + 24 + interval, at + index * .016, step * 15, .032, "triangle", music));
      }
      if ([0, 4, 7, 8, 10, 12, 15].includes(offset) || (intensity >= 2 && offset % 2 === 0)) {
        note(root + (offset === 7 || offset === 15 ? 12 : 0), at, step * (offset % 4 ? 1.25 : 2.8), .113, "sawtooth", music, 0, intensity >= 2 ? 820 : 490);
      }
      if ((intensity >= 2 ? offset % 2 === 1 || offset % 4 === 0 : offset % 4 === 2) && (bar % 4 < 3 || offset < 9)) {
        const n = root + 36 + melody[(Math.floor(offset / 2) + bar) % melody.length];
        note(n, at, step * 1.6, .042, "triangle", music);
        note(n, at, step * 1.32, .051, "sine", echo);
      }
      if (intensity >= 0 && (offset % 4 === 0 || (intensity === 3 && offset === 14))) {
        note(48, at, .205, .23, "sine", music, -20);
        if (intensity >= 2) noise(at, .026, .057, 2400, music);
      }
      if (intensity >= 1 && offset % 8 === 4) {
        noise(at, .15, .094, 1100, music);
        note(53, at, .12, .076, "triangle", music, -12);
      }
      if (offset % 4 === 2 || (intensity >= 2 && offset % 2 === 1)) noise(at, offset % 4 === 2 ? .072 : .036, .043, 6200, music);
      next += step;
      beat++;
    }
  }
  function apply() {
    if (!ctx) return;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(prefs.mute ? 0 : .67, now, .026);
    music.gain.setTargetAtTime(prefs.music, now, .04);
    effects.gain.setTargetAtTime(prefs.effects, now, .04);
  }
  function effect(kind) {
    if (!ctx || prefs.mute || ctx.state !== "running") return;
    const at = ctx.currentTime + .01;
    const play = (n, delay, dur, amp, type, slide = 0) => note(n, at + delay, dur, amp, type, effects, slide);
    if (kind === "hit") {
      play(76, 0, .13, .16, "triangle", 9);
      play(89, .055, .155, .095, "sine");
      noise(at, .066, .095, 2800, effects);
    } else if (kind === "hurt") {
      play(54, 0, .22, .13, "sawtooth", -12);
      noise(at, .135, .15, 850, effects);
    } else if (kind === "unlock" || kind === "victory") {
      (kind === "victory" ? [60, 67, 72, 76, 79, 84] : [67, 72, 79]).forEach((n, i) => play(n, i * .078, .43, .13, "triangle"));
    } else if (kind === "boss") {
      play(56, 0, .55, .18, "triangle", -19);
      play(63, .08, .32, .12, "square", -9);
    } else if (kind === "comms") {
      play(72, 0, .064, .085, "square");
      play(79, .075, .098, .075, "triangle");
    } else play(72, 0, .053, .075, "sine", -3);
  }
  window.ZeroSound = { init, effect, prefs(nextPrefs) { prefs = { ...prefs, ...nextPrefs }; apply(); },
    scene(name) {
      if (!themes[name] || name === scene) return;
      scene = name;
      beat = 0;
      if (ctx) next = Math.max(next, ctx.currentTime + .025);
    } };
})();
