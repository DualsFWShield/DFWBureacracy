const PENTATONIC_TWO_OCTAVES = [
  261.63, 293.66, 329.63, 392.0, 440.0,
  523.25, 587.33, 659.25, 783.99, 880.0
];

const ERA_THEMES = [
  {
    bpm: 84,
    padWave: 'sine',
    bassWave: 'triangle',
    leadWave: 'sine',
    hatFreq: 5200,
    sectionA: {
      chordProg: [
        [261.63, 329.63, 392.0],
        [220.0, 261.63, 329.63],
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66]
      ],
      bass: [130.81, 0, 0, 164.81, 110.0, 0, 0, 130.81, 87.31, 0, 110.0, 0, 98.0, 0, 146.83, 0],
      melody: [523.25, 0, 659.25, 0, 587.33, 0, 440.0, 0, 349.23, 0, 440.0, 523.25, 392.0, 0, 493.88, 0]
    },
    sectionB: {
      chordProg: [
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66],
        [220.0, 261.63, 329.63],
        [196.0, 293.66, 392.0]
      ],
      bass: [87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0, 110.0, 0, 164.81, 0, 98.0, 0, 123.47, 0],
      melody: [440.0, 0, 523.25, 0, 587.33, 0, 659.25, 0, 523.25, 0, 440.0, 0, 392.0, 0, 440.0, 0]
    }
  },
  {
    bpm: 92,
    padWave: 'triangle',
    bassWave: 'triangle',
    leadWave: 'sine',
    hatFreq: 4800,
    sectionA: {
      chordProg: [
        [293.66, 349.23, 440.0],
        [261.63, 329.63, 392.0],
        [233.08, 293.66, 349.23],
        [220.0, 277.18, 329.63]
      ],
      bass: [146.83, 0, 146.83, 174.61, 130.81, 0, 164.81, 0, 116.54, 0, 146.83, 0, 110.0, 0, 164.81, 0],
      melody: [587.33, 0, 698.46, 0, 659.25, 0, 523.25, 0, 466.16, 0, 587.33, 0, 440.0, 0, 554.37, 0]
    },
    sectionB: {
      chordProg: [
        [233.08, 293.66, 349.23],
        [261.63, 329.63, 392.0],
        [293.66, 349.23, 440.0],
        [220.0, 261.63, 329.63]
      ],
      bass: [116.54, 0, 174.61, 0, 130.81, 0, 196.0, 0, 146.83, 0, 220.0, 0, 110.0, 0, 164.81, 0],
      melody: [698.46, 0, 587.33, 0, 523.25, 0, 659.25, 0, 783.99, 0, 698.46, 0, 523.25, 0, 440.0, 0]
    }
  },
  {
    bpm: 98,
    padWave: 'triangle',
    bassWave: 'triangle',
    leadWave: 'triangle',
    hatFreq: 4400,
    sectionA: {
      chordProg: [
        [220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66],
        [174.61, 220.0, 261.63],
        [164.81, 207.65, 246.94]
      ],
      bass: [110.0, 0, 164.81, 110.0, 98.0, 0, 146.83, 98.0, 87.31, 0, 130.81, 87.31, 82.41, 0, 123.47, 0],
      melody: [440.0, 0, 523.25, 659.25, 587.33, 0, 493.88, 0, 440.0, 0, 523.25, 0, 392.0, 0, 493.88, 0]
    },
    sectionB: {
      chordProg: [
        [174.61, 220.0, 261.63],
        [196.0, 246.94, 293.66],
        [220.0, 261.63, 329.63],
        [246.94, 293.66, 392.0]
      ],
      bass: [87.31, 0, 130.81, 0, 98.0, 0, 146.83, 0, 110.0, 0, 164.81, 0, 123.47, 0, 146.83, 0],
      melody: [523.25, 0, 659.25, 0, 587.33, 0, 783.99, 0, 659.25, 0, 523.25, 0, 493.88, 0, 587.33, 0]
    }
  },
  {
    bpm: 104,
    padWave: 'sine',
    bassWave: 'triangle',
    leadWave: 'triangle',
    hatFreq: 4100,
    sectionA: {
      chordProg: [
        [261.63, 311.13, 392.0],
        [233.08, 293.66, 349.23],
        [207.65, 261.63, 311.13],
        [196.0, 246.94, 293.66]
      ],
      bass: [130.81, 0, 196.0, 130.81, 116.54, 0, 174.61, 116.54, 103.83, 0, 155.56, 103.83, 98.0, 0, 146.83, 0],
      melody: [523.25, 0, 622.25, 0, 587.33, 0, 466.16, 0, 523.25, 0, 622.25, 0, 493.88, 0, 587.33, 0]
    },
    sectionB: {
      chordProg: [
        [207.65, 261.63, 311.13],
        [233.08, 293.66, 349.23],
        [261.63, 311.13, 392.0],
        [293.66, 349.23, 440.0]
      ],
      bass: [103.83, 0, 155.56, 0, 116.54, 0, 174.61, 0, 130.81, 0, 196.0, 0, 146.83, 0, 174.61, 0],
      melody: [622.25, 0, 783.99, 0, 698.46, 0, 587.33, 0, 523.25, 0, 622.25, 0, 587.33, 0, 698.46, 0]
    }
  },
  {
    bpm: 110,
    padWave: 'sine',
    bassWave: 'triangle',
    leadWave: 'sine',
    hatFreq: 4600,
    sectionA: {
      chordProg: [
        [261.63, 329.63, 392.0],
        [293.66, 369.99, 440.0],
        [329.63, 415.3, 493.88],
        [293.66, 369.99, 440.0]
      ],
      bass: [130.81, 0, 196.0, 0, 146.83, 0, 220.0, 0, 164.81, 0, 246.94, 0, 146.83, 0, 196.0, 0],
      melody: [523.25, 0, 659.25, 0, 587.33, 0, 739.99, 0, 659.25, 0, 783.99, 0, 587.33, 0, 659.25, 0]
    },
    sectionB: {
      chordProg: [
        [220.0, 261.63, 329.63],
        [246.94, 293.66, 369.99],
        [261.63, 329.63, 392.0],
        [293.66, 392.0, 493.88]
      ],
      bass: [110.0, 0, 164.81, 0, 123.47, 0, 185.0, 0, 130.81, 0, 196.0, 0, 146.83, 0, 196.0, 0],
      melody: [659.25, 0, 783.99, 0, 739.99, 0, 587.33, 0, 523.25, 0, 659.25, 0, 587.33, 0, 493.88, 0]
    }
  }
];

/**
 * Procedural Web Audio synthesizer with separate SFX/Music buses, Era themes, and tab suspension.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.noiseBuffer = null;
    this.rubberImpactBuffer = null;
    this.paperNoiseBuffer = null;
    this.hapticsEnabled = true;
    this.sfxVolume = 0.75;
    this.musicVolume = 0.45;
    this.lastAutoSoundTime = 0;
    this.lastChimeTime = 0;
    this.lastChargeTickTime = 0;
    this.musicAccumulator = 0;
    this.musicStep = 0;
  }

  setHapticsEnabled(enabled) {
    this.hapticsEnabled = Boolean(enabled);
  }

  vibrate(pattern) {
    if (!this.hapticsEnabled || !pattern) return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // Ignore vibration errors on unsupported hosts
    }
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.75, this.ctx.currentTime, 0.02);
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.35, this.ctx.currentTime, 0.03);
    }
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      this.ctx = new AudioCtx();
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume * 0.75;
      this.sfxGain.connect(compressor);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume * 0.35;
      this.musicGain.connect(compressor);

      const length = Math.floor(this.ctx.sampleRate * 0.14);
      this.noiseBuffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      // Procedural foley buffer 1: dense rubber-on-desk stamp thud (0.09s)
      const rubLen = Math.floor(this.ctx.sampleRate * 0.09);
      this.rubberImpactBuffer = this.ctx.createBuffer(1, rubLen, this.ctx.sampleRate);
      const rubData = this.rubberImpactBuffer.getChannelData(0);
      let brown = 0;
      for (let i = 0; i < rubLen; i += 1) {
        const t = i / this.ctx.sampleRate;
        brown = brown * 0.72 + (Math.random() * 2 - 1) * 0.28;
        rubData[i] = brown * Math.exp(-t * 48) * 1.9;
      }

      // Procedural foley buffer 2: crisp Cerfa paper rustle (0.24s)
      const papLen = Math.floor(this.ctx.sampleRate * 0.24);
      this.paperNoiseBuffer = this.ctx.createBuffer(1, papLen, this.ctx.sampleRate);
      const papData = this.paperNoiseBuffer.getChannelData(0);
      let pinkPrev = 0;
      for (let i = 0; i < papLen; i += 1) {
        const t = i / this.ctx.sampleRate;
        const white = Math.random() * 2 - 1;
        pinkPrev = pinkPrev * 0.45 + white * 0.55;
        const rustle = 0.55 + 0.45 * Math.sin(t * 75);
        papData[i] = (white - pinkPrev * 0.5) * rustle * Math.exp(-t * 14);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  isReady() {
    return Boolean(this.ctx && this.ctx.state === 'running');
  }

  /**
   * Suspend or resume Web Audio cleanly when browser tab visibility changes.
   */
  setTabHidden(hidden) {
    if (!this.ctx) return;
    if (hidden && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    } else if (!hidden && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Drive reactive procedural office rhythm that evolves with combo, Fever Mode, and Era index.
   */
  tickMusic(dt, combo, feverActive, activeArms, paused, eraIndex = 0, { blackout = false, bossActive = false } = {}) {
    if (paused || this.musicVolume <= 0.01 || !this.isReady() || !this.musicGain) {
      return;
    }

    const theme = ERA_THEMES[Math.min(ERA_THEMES.length - 1, Math.max(0, eraIndex))];
    const bpm = theme.bpm;
    const stepDur = 60 / bpm / 4;
    this.musicAccumulator += dt;
    if (this.musicAccumulator < stepDur) {
      return;
    }
    this.musicAccumulator -= stepDur;

    const now = this.ctx.currentTime;
    const isSectionB = Math.floor(this.musicStep / 64) % 2 === 1;
    const section = isSectionB ? theme.sectionB : theme.sectionA;
    const step = this.musicStep % 16;
    const barIdx = Math.floor((this.musicStep % 64) / 16);
    const isBreathBar = (Math.floor(this.musicStep / 16) % 8) === 7;
    this.musicStep += 1;

    // Layer 1: Warm 4-bar chord pad on beat starts
    if (step % 4 === 0) {
      const chord = section.chordProg[barIdx];
      const padLpf = this.ctx.createBiquadFilter();
      padLpf.type = 'lowpass';
      padLpf.frequency.value = blackout ? 380 : feverActive ? 1200 : 880;
      const padGain = this.ctx.createGain();
      padGain.gain.setValueAtTime(0.001, now);
      padGain.gain.linearRampToValueAtTime(feverActive ? 0.045 : 0.032, now + 0.05);
      padGain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 3.85);
      padLpf.connect(padGain);
      padGain.connect(this.musicGain);

      for (const note of chord) {
        const osc = this.ctx.createOscillator();
        osc.type = theme.padWave;
        osc.frequency.setValueAtTime(note, now);
        osc.connect(padLpf);
        osc.start(now);
        osc.stop(now + stepDur * 3.95);
      }
    }

    // Layer 2: Dynamic 16-step groove bass
    const bassFreq = section.bass[step];
    if (!isBreathBar && bassFreq > 0 && (combo >= 15 || feverActive || bossActive || activeArms > 0 || step % 4 === 0)) {
      const bass = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const bg = this.ctx.createGain();
      bass.type = theme.bassWave;
      bass.frequency.setValueAtTime(bassFreq, now);
      filter.type = 'lowpass';
      filter.frequency.value = blackout ? 360 : eraIndex >= 3 ? 760 : 620;
      const bassPeak = feverActive || bossActive ? 0.16 : combo >= 15 ? 0.11 : 0.068;
      bg.gain.setValueAtTime(0.001, now);
      bg.gain.linearRampToValueAtTime(bassPeak, now + 0.01);
      bg.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 1.45);
      bass.connect(filter);
      filter.connect(bg);
      bg.connect(this.musicGain);
      bass.start(now);
      bass.stop(now + stepDur * 1.55);
    }

    // Layer 3: Kick + Snare + Hi-Hat rhythm (paused during 8th-bar breath)
    if (!isBreathBar && (step % 4 === 0 || ((feverActive || bossActive) && step === 10))) {
      const kick = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      kick.type = 'sine';
      kick.frequency.setValueAtTime(feverActive ? 116 : 94 + eraIndex * 3, now);
      kick.frequency.exponentialRampToValueAtTime(36, now + 0.09);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(feverActive || bossActive ? 0.28 : 0.15, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      kick.connect(g);
      g.connect(this.musicGain);
      kick.start(now);
      kick.stop(now + 0.12);
    }

    if (!isBreathBar && this.noiseBuffer && (step === 4 || step === 12) && (combo >= 15 || activeArms > 0 || feverActive || bossActive)) {
      const snare = this.ctx.createBufferSource();
      snare.buffer = this.noiseBuffer;
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.value = blackout ? 900 : 1650;
      bpf.Q.value = 1.2;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.001, now);
      sg.gain.linearRampToValueAtTime(feverActive ? 0.11 : 0.068, now + 0.003);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      snare.connect(bpf);
      bpf.connect(sg);
      sg.connect(this.musicGain);
      snare.start(now);
      snare.stop(now + 0.085);
    }

    if (!isBreathBar && this.noiseBuffer && ((feverActive && step % 2 === 1) || step === 2 || step === 10)) {
      const hat = this.ctx.createBufferSource();
      hat.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = blackout ? 3400 : theme.hatFreq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(feverActive ? 0.06 : 0.032, now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      hat.connect(hp);
      hp.connect(g);
      g.connect(this.musicGain);
      hat.start(now);
      hat.stop(now + 0.036);
    }

    // Layer 4: Smooth melodic lead (section-alternating, non-repetitive)
    const melodyFreq = section.melody[step];
    if (!isBreathBar && melodyFreq > 0 && (feverActive || bossActive || combo >= 35)) {
      const lead = this.ctx.createOscillator();
      const lpf = this.ctx.createBiquadFilter();
      const lg = this.ctx.createGain();
      lead.type = theme.leadWave;
      lead.frequency.setValueAtTime(melodyFreq, now);
      lpf.type = 'lowpass';
      lpf.frequency.value = blackout ? 700 : 1450;
      lg.gain.setValueAtTime(0.001, now);
      lg.gain.linearRampToValueAtTime(feverActive ? 0.075 : 0.048, now + 0.012);
      lg.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 1.45);
      lead.connect(lpf);
      lpf.connect(lg);
      lg.connect(this.musicGain);
      lead.start(now);
      lead.stop(now + stepDur * 1.55);
    }
  }

  playStamp({ combo = 0, isCrit = false, isSeismic = false, isAuto = false, hitCount = 1 } = {}) {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const nowMs = performance.now();
    if (isAuto) {
      if (nowMs - this.lastAutoSoundTime < 220) {
        return;
      }
      this.lastAutoSoundTime = nowMs;
    }

    const now = this.ctx.currentTime;
    const gainScale = isAuto ? 0.14 : isSeismic ? 0.95 : 0.78;
    const jitter = (Math.random() - 0.5) * 10;

    // Layer 1: Sub-bass desk thud
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime((isSeismic ? 168 : isCrit ? 152 : 134) + jitter, now);
    subOsc.frequency.exponentialRampToValueAtTime(isSeismic ? 26 : 34, now + (isSeismic ? 0.17 : 0.085));
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.65 * gainScale, now + 0.004);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + (isSeismic ? 0.19 : 0.095));
    subOsc.connect(subGain);
    subGain.connect(this.sfxGain);
    subOsc.start(now);
    subOsc.stop(now + 0.21);

    // Layer 2: Resonant wood housing clack
    if (this.noiseBuffer) {
      const clack = this.ctx.createBufferSource();
      clack.buffer = this.noiseBuffer;
      const bandpass = this.ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(isCrit ? 1050 : 820, now);
      bandpass.frequency.exponentialRampToValueAtTime(220, now + 0.055);
      bandpass.Q.value = 2.6;
      const clackGain = this.ctx.createGain();
      clackGain.gain.setValueAtTime(0.001, now);
      clackGain.gain.linearRampToValueAtTime(0.45 * gainScale, now + 0.002);
      clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      clack.connect(bandpass);
      bandpass.connect(clackGain);
      clackGain.connect(this.sfxGain);
      clack.start(now);
      clack.stop(now + 0.07);

      if (!isAuto) {
        if (this.rubberImpactBuffer) {
          const rub = this.ctx.createBufferSource();
          rub.buffer = this.rubberImpactBuffer;
          const lpf = this.ctx.createBiquadFilter();
          lpf.type = 'lowpass';
          lpf.frequency.value = isSeismic ? 720 : 950;
          const rg = this.ctx.createGain();
          rg.gain.setValueAtTime(0.001, now);
          rg.gain.linearRampToValueAtTime(0.5 * gainScale, now + 0.003);
          rg.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
          rub.connect(lpf);
          lpf.connect(rg);
          rg.connect(this.sfxGain);
          rub.start(now);
          rub.stop(now + 0.09);
        }

        if (hitCount >= 3 && this.paperNoiseBuffer) {
          const pap = this.ctx.createBufferSource();
          pap.buffer = this.paperNoiseBuffer;
          const bpf = this.ctx.createBiquadFilter();
          bpf.type = 'bandpass';
          bpf.frequency.value = 2200;
          bpf.Q.value = 1.4;
          const pg = this.ctx.createGain();
          pg.gain.setValueAtTime(0.001, now + 0.015);
          pg.gain.linearRampToValueAtTime(0.24 * gainScale, now + 0.032);
          pg.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
          pap.connect(bpf);
          bpf.connect(pg);
          pg.connect(this.sfxGain);
          pap.start(now + 0.015);
          pap.stop(now + 0.21);
        }

        if (isSeismic) {
          this.vibrate([20, 18, 36]);
        } else if (isCrit) {
          this.vibrate(12);
        }

        const snap = this.ctx.createBufferSource();
        snap.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2600, now);
        const snapGain = this.ctx.createGain();
        snapGain.gain.setValueAtTime(0.001, now + 0.018);
        snapGain.gain.linearRampToValueAtTime(0.18 * gainScale, now + 0.024);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        snap.connect(hp);
        hp.connect(snapGain);
        snapGain.connect(this.sfxGain);
        snap.start(now);
        snap.stop(now + 0.08);
      }
    }

    // Layer 3: 2-octave warm pentatonic chime (rate-limited to avoid rapid-fire shrillness)
    if (hitCount > 0 && !isAuto && nowMs - this.lastChimeTime >= 95) {
      this.lastChimeTime = nowMs;
      const idx = Math.min(PENTATONIC_TWO_OCTAVES.length - 1, Math.floor(combo / 3) % PENTATONIC_TWO_OCTAVES.length);
      const chime = this.ctx.createOscillator();
      const chimeGain = this.ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(PENTATONIC_TWO_OCTAVES[idx] * (isCrit ? 1.125 : 1), now + 0.01);
      chimeGain.gain.setValueAtTime(0.001, now + 0.01);
      chimeGain.gain.linearRampToValueAtTime(0.085 * (isCrit ? 1.25 : 1), now + 0.018);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + (isCrit ? 0.2 : 0.12));
      chime.connect(chimeGain);
      chimeGain.connect(this.sfxGain);
      chime.start(now + 0.01);
      chime.stop(now + 0.22);
    }
  }

  playSeismicChargeTick(progress) {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const nowMs = performance.now();
    if (nowMs - this.lastChargeTickTime < 75) {
      return;
    }
    this.lastChargeTickTime = nowMs;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180 + progress * 340, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playReject(caughtFraud) {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(caughtFraud ? 220 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(caughtFraud ? 440 : 72, now + 0.12);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1200;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);

    if (caughtFraud) {
      this.vibrate(18);
      if (this.paperNoiseBuffer) {
        const pap = this.ctx.createBufferSource();
        pap.buffer = this.paperNoiseBuffer;
        const bpf = this.ctx.createBiquadFilter();
        bpf.type = 'bandpass';
        bpf.frequency.value = 1850;
        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.001, now);
        pg.gain.linearRampToValueAtTime(0.22, now + 0.01);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        pap.connect(bpf);
        bpf.connect(pg);
        pg.connect(this.sfxGain);
        pap.start(now);
        pap.stop(now + 0.16);
      }
      [783.99, 1046.5].forEach((freq, idx) => {
        const bell = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        const t = now + 0.04 + idx * 0.05;
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq, t);
        bg.gain.setValueAtTime(0.001, t);
        bg.gain.linearRampToValueAtTime(0.18, t + 0.008);
        bg.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        bell.connect(bg);
        bg.connect(this.sfxGain);
        bell.start(t);
        bell.stop(t + 0.27);
      });
    }
  }

  playErrorTap() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playComboBreak() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  playBusHorn() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    [0, 0.1].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + offset;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(245, t);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 680;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.075, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  playVipChime() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const bellPartials = [
      [1, 0.11],
      [2.756, 0.045],
      [5.404, 0.016]
    ];
    [880, 1174.66, 1567.98].forEach((freq, idx) => {
      const t = now + idx * 0.035;
      for (const [ratio, peak] of bellPartials) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, t + (ratio === 1 ? 0.2 : 0.11));
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.22);
      }
    });
  }

  playImpostorAlert() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    [740, 523.25].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const lpf = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      const t = now + idx * 0.065;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      lpf.type = 'lowpass';
      lpf.frequency.value = 1600;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(lpf);
      lpf.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  }

  playNova() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    this.vibrate([28, 18, 48]);
    const now = this.ctx.currentTime;
    if (this.paperNoiseBuffer) {
      const pap = this.ctx.createBufferSource();
      pap.buffer = this.paperNoiseBuffer;
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.setValueAtTime(2400, now);
      bpf.frequency.exponentialRampToValueAtTime(750, now + 0.22);
      const pg = this.ctx.createGain();
      pg.gain.setValueAtTime(0.001, now);
      pg.gain.linearRampToValueAtTime(0.32, now + 0.012);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      pap.connect(bpf);
      bpf.connect(pg);
      pg.connect(this.sfxGain);
      pap.start(now);
      pap.stop(now + 0.24);
    }
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(190, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.42);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, now);
    lp.frequency.exponentialRampToValueAtTime(160, now + 0.4);
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.45, now + 0.012);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    sub.connect(lp);
    lp.connect(sg);
    sg.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.46);
  }

  playBuy(pitchBoost = 0) {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const base = 440 * 2 ** (pitchBoost / 12);
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.07);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playFeverStart() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  playEventBell() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const bellPartials = [
      [1, 0.14],
      [2.756, 0.055],
      [5.404, 0.02]
    ];
    [880, 1318.5].forEach((freq, idx) => {
      const t = now + idx * 0.06;
      for (const [ratio, peak] of bellPartials) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(peak, t + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, t + (ratio === 1 ? 0.42 : 0.18));
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.45);
      }
    });
  }

  playClauseComplete() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    this.vibrate([14, 14, 24]);
    const now = this.ctx.currentTime;
    if (this.paperNoiseBuffer) {
      const pap = this.ctx.createBufferSource();
      pap.buffer = this.paperNoiseBuffer;
      const bpf = this.ctx.createBiquadFilter();
      bpf.type = 'bandpass';
      bpf.frequency.value = 2100;
      const pg = this.ctx.createGain();
      pg.gain.setValueAtTime(0.001, now);
      pg.gain.linearRampToValueAtTime(0.24, now + 0.012);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      pap.connect(bpf);
      bpf.connect(pg);
      pg.connect(this.sfxGain);
      pap.start(now);
      pap.stop(now + 0.22);
    }
    [783.99, 1046.5, 1318.51].forEach((freq, idx) => {
      const t = now + idx * 0.045;
      for (const [ratio, peak] of [
        [1, 0.13],
        [2.756, 0.045]
      ]) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * ratio, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.001, t + (ratio === 1 ? 0.34 : 0.14));
        osc.connect(g);
        g.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.36);
      }
    });
  }

  playReform() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  /**
   * Play triumphant ascending 5-note promotion fanfare on Era advancement.
   */
  playEraFanfare() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + idx * 0.07;
      const dur = idx === 4 ? 0.55 : 0.32;
      for (const [type, mult, peak] of [
        ['triangle', 1, 0.16],
        ['sine', 2, 0.07]
      ]) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq * mult, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(peak, t + 0.014);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + dur + 0.03);
      }
    });
  }

  /**
   * Play timpani buildup, planetary stamp impact, and 5-voice major victory chord.
   */
  playVictorySymphony() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;

    // Timpani roll buildup (0.0s -> 2.35s)
    const rolls = 16;
    for (let i = 0; i < rolls; i += 1) {
      const progress = i / (rolls - 1);
      const t = now + progress * 2.3;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(92 + progress * 55, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.14);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08 + progress * 0.22, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.18);
    }

    // Planetary Seal Impact at t = 2.45s
    const impactT = now + 2.45;
    setTimeout(() => this.vibrate([40, 25, 90]), 2450);
    const sub = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(165, impactT);
    sub.frequency.exponentialRampToValueAtTime(32, impactT + 0.65);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, impactT);
    lp.frequency.exponentialRampToValueAtTime(140, impactT + 0.65);
    sg.gain.setValueAtTime(0.001, impactT);
    sg.gain.linearRampToValueAtTime(0.55, impactT + 0.016);
    sg.gain.exponentialRampToValueAtTime(0.001, impactT + 0.72);
    sub.connect(lp);
    lp.connect(sg);
    sg.connect(this.sfxGain);
    sub.start(impactT);
    sub.stop(impactT + 0.75);

    if (this.noiseBuffer) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, impactT);
      ng.gain.linearRampToValueAtTime(0.32, impactT + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.001, impactT + 0.18);
      nSrc.connect(ng);
      ng.connect(this.sfxGain);
      nSrc.start(impactT);
      nSrc.stop(impactT + 0.2);
    }

    // Grand 5-voice Major Fanfare Chord (C4 - E4 - G4 - B4 - C5 - E5)
    const chord = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25];
    chord.forEach((freq, idx) => {
      const ct = impactT + 0.08 + idx * 0.03;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ct);
      gain.gain.setValueAtTime(0.001, ct);
      gain.gain.linearRampToValueAtTime(0.14, ct + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ct + 1.8);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(ct);
      osc.stop(ct + 1.85);
    });
  }

  playChainZap() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [660, 990, 1320].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + idx * 0.028;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.45, t + 0.06);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  playDefuseJackpot() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) return;
    this.vibrate([18, 12, 32]);
    const now = this.ctx.currentTime;
    [523.25, 783.99, 1046.5, 1567.98].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + idx * 0.04;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.17, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  playBlackoutSwitch(isStart) {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isStart ? 240 : 130, now);
    osc.frequency.exponentialRampToValueAtTime(isStart ? 55 : 440, now + 0.28);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  playGoldenCatch() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    [1046.5, 1318.51, 1567.98].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + idx * 0.032;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  playSectorClear() {
    if (this.sfxVolume <= 0.01 || !this.isReady() || !this.sfxGain) return;
    this.vibrate([20, 15, 36]);
    const now = this.ctx.currentTime;
    [440, 554.37, 659.25, 880, 1108.73].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + idx * 0.05;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }
}
