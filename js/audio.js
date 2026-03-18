/**
 * Enhanced procedural audio system using Web Audio API.
 * Features: reverb bus, master compressor, filter sweeps, layered sounds.
 * No external sound files needed.
 */
import { MusicSystem, getTrackForState } from './music.js';

export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.3;
    this.masterGain = null;
    this.compressor = null;
    this.reverbNode = null;
    this.reverbGain = null;
    this.dryGain = null;
    this.music = null;
  }

  // ─── Music Integration ──────────────────────────────────────────

  initMusic() {
    if (!this.ctx) this.init();
    if (!this.music) {
      this.music = new MusicSystem();
      this.music.init(this.ctx);
    }
  }

  setMusicEnabled(enabled) {
    if (this.music) this.music.setEnabled(enabled);
  }

  setMusicVolume(vol) {
    if (this.music) this.music.setVolume(vol);
  }

  updateMusic(state, isBoss) {
    if (!this.music) return;
    const trackKey = getTrackForState(state, isBoss);
    if (trackKey) {
      this.music.playTrack(trackKey);
    } else {
      this.music.stop();
    }
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._setupMasterChain();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _setupMasterChain() {
    // Master gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;

    // Compressor for better dynamic range
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -18;
    this.compressor.knee.value = 12;
    this.compressor.ratio.value = 4;
    this.compressor.attack.value = 0.003;
    this.compressor.release.value = 0.15;

    // Dry path
    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.85;

    // Reverb path
    this.reverbGain = this.ctx.createGain();
    this.reverbGain.gain.value = 0.2;
    this.reverbNode = this._createReverb(1.5);

    // Chain: source → masterGain → [dry → compressor → dest]
    //                             → [reverb → reverbGain → compressor → dest]
    this.masterGain.connect(this.dryGain);
    this.dryGain.connect(this.compressor);

    this.masterGain.connect(this.reverbNode);
    this.reverbNode.connect(this.reverbGain);
    this.reverbGain.connect(this.compressor);

    this.compressor.connect(this.ctx.destination);
  }

  _createReverb(duration) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const buffer = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        // Exponential decay with random noise
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
      }
    }
    const convolver = this.ctx.createConvolver();
    convolver.buffer = buffer;
    return convolver;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  // Route sound through master chain (with reverb)
  _getOutput() {
    return this.masterGain || this.ctx.destination;
  }

  _playTone(freq, duration, type = 'sine', attack = 0.01, decay = 0.1) {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = this.ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.6, t + attack);
    gain.gain.linearRampToValueAtTime(0, t + duration - decay);
    osc.connect(gain);
    gain.connect(this._getOutput());
    osc.start(t);
    osc.stop(t + duration);
  }

  _playNotes(notes, startTime = 0) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime + startTime;
    const output = this._getOutput();
    notes.forEach(([freq, start, dur, type]) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t + start);
      gain.gain.linearRampToValueAtTime(0.5, t + start + 0.02);
      gain.gain.linearRampToValueAtTime(0, t + start + dur);
      osc.connect(gain);
      gain.connect(output);
      osc.start(t + start);
      osc.stop(t + start + dur);
    });
  }

  // ─── Sound Effects ─────────────────────────────────────────────

  click() {
    this._playTone(800, 0.05, 'square', 0.005, 0.02);
  }

  win() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const output = this._getOutput();
    const notes = [
      [523, 0, 0.12],     // C5
      [659, 0.1, 0.12],   // E5
      [784, 0.2, 0.2],    // G5
    ];
    // Rising low-pass filter for warmth
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, t);
    filter.frequency.linearRampToValueAtTime(4000, t + 0.3);
    filter.Q.value = 2;

    notes.forEach(([freq, start, dur]) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t + start);
      gain.gain.linearRampToValueAtTime(0.5, t + start + 0.02);
      gain.gain.linearRampToValueAtTime(0, t + start + dur);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(t + start);
      osc.stop(t + start + dur);
    });
    filter.connect(output);
  }

  lose() {
    this._playNotes([
      [392, 0, 0.15, 'sawtooth'],    // G4
      [330, 0.12, 0.15, 'sawtooth'], // E4
      [262, 0.24, 0.3, 'sawtooth'],  // C4
    ]);
  }

  tie() {
    this._playNotes([
      [440, 0, 0.1, 'triangle'],
      [440, 0.15, 0.1, 'triangle'],
    ]);
  }

  goldVariant() {
    this._playNotes([
      [1047, 0, 0.08, 'sine'],
      [1319, 0.06, 0.08, 'sine'],
      [1568, 0.12, 0.08, 'sine'],
      [2093, 0.18, 0.15, 'sine'],
    ]);
  }

  abilitySelect() {
    this._playNotes([
      [440, 0, 0.1, 'sine'],
      [554, 0.08, 0.1, 'sine'],
      [659, 0.16, 0.1, 'sine'],
      [880, 0.24, 0.3, 'sine'],
    ]);
  }

  cardPlay() {
    this._playNotes([
      [600, 0, 0.06, 'square'],
      [900, 0.05, 0.08, 'square'],
    ]);
  }

  enemyDefeated() {
    this._playNotes([
      [523, 0, 0.1, 'sine'],
      [659, 0.08, 0.1, 'sine'],
      [784, 0.16, 0.1, 'sine'],
      [1047, 0.24, 0.3, 'sine'],
      [1319, 0.4, 0.4, 'triangle'],
    ]);
  }

  gameOver() {
    this._playNotes([
      [392, 0, 0.3, 'sawtooth'],
      [349, 0.3, 0.3, 'sawtooth'],
      [330, 0.6, 0.3, 'sawtooth'],
      [262, 0.9, 0.6, 'sawtooth'],
    ]);
  }

  victory() {
    this._playNotes([
      [523, 0, 0.15, 'sine'],
      [659, 0.12, 0.15, 'sine'],
      [784, 0.24, 0.15, 'sine'],
      [1047, 0.36, 0.2, 'sine'],
      [1319, 0.50, 0.15, 'sine'],
      [1568, 0.62, 0.15, 'sine'],
      [2093, 0.74, 0.4, 'sine'],
    ]);
  }

  // ─── Boss Sound Effects ────────────────────────────────────────

  // Deep rumbling entrance with rising tone
  bossEntrance() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const output = this._getOutput();

    // Deep rumble
    const sub = this.ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(40, t);
    sub.frequency.linearRampToValueAtTime(80, t + 0.8);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0, t);
    subGain.gain.linearRampToValueAtTime(0.3, t + 0.2);
    subGain.gain.linearRampToValueAtTime(0, t + 1.0);
    sub.connect(subGain);
    subGain.connect(output);
    sub.start(t);
    sub.stop(t + 1.0);

    // Rising brass-like tone
    this._playNotes([
      [196, 0.3, 0.25, 'sawtooth'],   // G3
      [262, 0.5, 0.25, 'sawtooth'],   // C4
      [330, 0.7, 0.35, 'sawtooth'],   // E4
      [392, 0.9, 0.4, 'sawtooth'],    // G4
    ]);
  }

  // Quick whoosh dodge sound
  bossDodge() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const output = this._getOutput();

    const bufferLen = Math.floor(this.ctx.sampleRate * 0.15);
    const buffer = this.ctx.createBuffer(1, bufferLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      const env = Math.sin((i / bufferLen) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.3;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.exponentialRampToValueAtTime(4000, t + 0.1);
    filter.Q.value = 3;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.2;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(output);
    source.start(t);
  }

  // Dimensional shift sound
  bossPhaseShift() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const output = this._getOutput();

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2000, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 0.4);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.4);
    osc.connect(gain);
    gain.connect(output);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  // Triumphant boss defeat fanfare
  bossDefeated() {
    this._playNotes([
      [523, 0, 0.12, 'sine'],        // C5
      [659, 0.1, 0.12, 'sine'],      // E5
      [784, 0.2, 0.12, 'sine'],      // G5
      [1047, 0.3, 0.2, 'sine'],      // C6
      [784, 0.45, 0.1, 'sine'],      // G5
      [1047, 0.55, 0.15, 'sine'],    // C6
      [1319, 0.65, 0.15, 'sine'],    // E6
      [1568, 0.75, 0.3, 'sine'],     // G6
      [2093, 0.9, 0.5, 'triangle'],  // C7
    ]);
  }

  // Layered damage sound: noise burst + sub-bass thump
  damage() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const output = this._getOutput();

    // Noise burst through bandpass filter
    const bufferLen = Math.floor(this.ctx.sampleRate * 0.12);
    const buffer = this.ctx.createBuffer(1, bufferLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferLen, 1.5);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1200;
    noiseFilter.Q.value = 1.5;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.3;
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(output);
    noise.start(t);

    // Sub-bass thump
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(80, t);
    sub.frequency.exponentialRampToValueAtTime(30, t + 0.15);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.4, t);
    subGain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
    sub.connect(subGain);
    subGain.connect(output);
    sub.start(t);
    sub.stop(t + 0.15);
  }

  // Screen transition whoosh (filtered noise sweep)
  screenTransition() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const output = this._getOutput();

    const bufferLen = Math.floor(this.ctx.sampleRate * 0.25);
    const buffer = this.ctx.createBuffer(1, bufferLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      const env = Math.sin((i / bufferLen) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.3;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(200, t);
    filter.frequency.exponentialRampToValueAtTime(3000, t + 0.12);
    filter.frequency.exponentialRampToValueAtTime(400, t + 0.25);
    filter.Q.value = 2;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.15;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(output);
    source.start(t);
  }

  // Drop pickup sparkle (ascending notes with harmonic overtones)
  dropPickup() {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const output = this._getOutput();
    const notes = [
      [880, 0],
      [1108, 0.06],
      [1318, 0.12],
      [1760, 0.18],
      [2217, 0.24],
    ];

    notes.forEach(([freq, start]) => {
      // Fundamental
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, t + start);
      gain.gain.linearRampToValueAtTime(0.25, t + start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.01, t + start + 0.15);
      osc.connect(gain);
      gain.connect(output);
      osc.start(t + start);
      osc.stop(t + start + 0.15);

      // Harmonic overtone (softer, one octave up)
      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = freq * 2;
      const gain2 = this.ctx.createGain();
      gain2.gain.setValueAtTime(0, t + start);
      gain2.gain.linearRampToValueAtTime(0.08, t + start + 0.01);
      gain2.gain.exponentialRampToValueAtTime(0.01, t + start + 0.12);
      osc2.connect(gain2);
      gain2.connect(output);
      osc2.start(t + start);
      osc2.stop(t + start + 0.12);
    });
  }
}
