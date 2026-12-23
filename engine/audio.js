/* =====================================================================
   AUDIO — 8-bit sounds made with code (Web Audio API), no audio files.

   How it works: an "oscillator" produces a pure wave at a frequency
   (a note). Square waves sound like old consoles. A "gain" node controls
   the volume, and we fade it out quickly so each note is a short beep.

   The rest of the game just calls BH.sfx('name'). Unknown names are ignored.
   ===================================================================== */
(function () {
  let ctx = null;
  let master = null;
  let noiseBuffer = null;

  // Browsers only allow sound after the first tap/key, so we create
  // (or wake up) the audio system on the first interaction.
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, ensure, { passive: true }));

  // Note name -> frequency. 'A4' = 440 Hz; each semitone multiplies by 2^(1/12).
  const SEMI = { C: -9, 'C#': -8, D: -7, 'D#': -6, E: -5, F: -4, 'F#': -3, G: -2, 'G#': -1, A: 0, 'A#': 1, B: 2 };
  function freq(note) {
    if (typeof note === 'number') return note;
    const m = note.match(/^([A-G]#?)(\d)$/);
    return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] - 4) * 12) / 12);
  }

  // One beep.
  function tone(note, start, dur, opts) {
    const o = Object.assign({ type: 'square', vol: 1, slideTo: null, vibrato: 0 }, opts);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = o.type;
    osc.frequency.setValueAtTime(freq(note), start);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(freq(o.slideTo), start + dur);
    if (o.vibrato) {
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = 6;
      depth.gain.value = o.vibrato;
      lfo.connect(depth);
      depth.connect(osc.frequency);
      lfo.start(start);
      lfo.stop(start + dur + 0.05);
    }
    gain.gain.setValueAtTime(o.vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  // A burst of static (for hits and alarms).
  function noise(start, dur, vol) {
    if (!noiseBuffer) {
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const d = noiseBuffer.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = noiseBuffer;
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(gain);
    gain.connect(master);
    src.start(start);
    src.stop(start + dur);
  }

  // A little melody: notes played one after another (null = rest).
  function melody(notes, step, start, opts) {
    notes.forEach((n, i) => {
      if (n) tone(n, start + i * step, step * 0.95, opts);
    });
  }

  const SOUNDS = {
    blip: (t) => tone(900 + Math.random() * 80, t, 0.025, { vol: 0.22 }),
    tap: (t) => tone('E5', t, 0.04, { vol: 0.3 }),
    select: (t) => melody(['C6', 'G6'], 0.045, t, { vol: 0.35 }),
    row: (t) => tone('A3', t, 0.03, { type: 'triangle', vol: 0.6 }),
    good: (t) => melody(['C5', 'E5', 'G5', 'C6'], 0.07, t, { vol: 0.5 }),
    ok: (t) => melody(['E5', 'G5'], 0.09, t, { vol: 0.4 }),
    strike: (t) => {
      tone('A3', t, 0.35, { type: 'sawtooth', slideTo: 'A1', vol: 0.6 });
      noise(t, 0.18, 0.35);
    },
    count: (t) => tone('C7', t, 0.02, { vol: 0.15 }),

    // Outcome jingles (played by the result screen as 'outcome-<id>')
    'outcome-promoted': (t) => {
      melody(['G4', 'C5', 'E5', 'G5', null, 'E5', 'G5'], 0.11, t, { vol: 0.5 });
      tone('C6', t + 0.8, 0.6, { vol: 0.5, vibrato: 8 });
      tone('E5', t + 0.8, 0.6, { type: 'triangle', vol: 0.5 });
    },
    'outcome-survived': (t) => melody(['C5', 'E5', 'D5', null, 'C5'], 0.12, t, { vol: 0.45 }),
    'outcome-fired': (t) => {
      // The classic "you lost" trombone: three steps down and a sad wobble
      melody(['G4', 'F#4', 'F4'], 0.32, t, { vol: 0.5 });
      tone('E4', t + 0.96, 0.9, { vol: 0.5, vibrato: 10, slideTo: 'D#4' });
    },
  };

  BH.audio = {
    enabled: BH.storage.load().settings.sound !== false,
    play(name) {
      const fn = SOUNDS[name];
      if (!this.enabled || !fn || !ensure()) return;
      fn(ctx.currentTime + 0.01);
    },
    toggle() {
      this.enabled = !this.enabled;
      BH.storage.update((d) => (d.settings.sound = this.enabled));
      return this.enabled;
    },
  };
})();
