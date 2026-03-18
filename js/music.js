// ─── Procedural Background Music System ─────────────────────────────────
// Uses Web Audio API schedule-ahead looping for seamless procedural music.
// Three moods: menu (ambient), battle (rhythmic), boss (tense).
// Separate gain chain from SFX for independent volume control.

import { STATE } from './constants.js';

// ─── Note Frequencies ────────────────────────────────────────────────────
const N = {
  A2: 110.00, B2: 123.47, C3: 130.81, D3: 146.83, Eb3: 155.56,
  E3: 164.81, F3: 174.61, G3: 196.00, Ab3: 207.65, A3: 220.00,
  Bb3: 233.08, B3: 246.94, C4: 261.63, D4: 293.66, E4: 329.63,
  F4: 349.23, G4: 392.00, A4: 440.00,
};

// ─── Track Definitions ──────────────────────────────────────────────────
// Each step is null (rest) or an array of { freq, dur, wave, vol }

const TRACKS = {
  // Menu: gentle ambient, C minor pentatonic, sine pads + triangle plucks
  menu: {
    bpm: 60,
    stepSize: 0.5,
    pattern: [
      [{ freq: N.C3, dur: 3.5, wave: 'sine', vol: 0.14 }],
      null,
      null,
      [{ freq: N.G3, dur: 0.6, wave: 'triangle', vol: 0.18 }],
      null,
      [{ freq: N.Eb3, dur: 0.5, wave: 'triangle', vol: 0.15 }],
      null,
      null,
      [{ freq: N.G3, dur: 3.5, wave: 'sine', vol: 0.13 }],
      null,
      null,
      [{ freq: N.Bb3, dur: 0.6, wave: 'triangle', vol: 0.16 }],
      null,
      [{ freq: N.F3, dur: 0.5, wave: 'triangle', vol: 0.17 }],
      null,
      null,
      [{ freq: N.Eb3, dur: 3.5, wave: 'sine', vol: 0.12 }],
      null,
      [{ freq: N.C3, dur: 0.5, wave: 'triangle', vol: 0.15 }],
      null,
      null,
      null,
      [{ freq: N.G3, dur: 0.4, wave: 'triangle', vol: 0.14 }],
      null,
      [{ freq: N.F3, dur: 3.5, wave: 'sine', vol: 0.13 }],
      null,
      null,
      [{ freq: N.Eb3, dur: 0.6, wave: 'triangle', vol: 0.17 }],
      null,
      [{ freq: N.G3, dur: 0.5, wave: 'triangle', vol: 0.15 }],
      null,
      null,
    ],
  },

  // Battle: A minor pentatonic, bass + melody fragments, more rhythmic
  battle: {
    bpm: 75,
    stepSize: 0.25,
    pattern: [
      // Bar 1: bass on beat 1, melody on beat 2
      [{ freq: N.A2, dur: 0.4, wave: 'triangle', vol: 0.20 }],
      null,
      null,
      null,
      [{ freq: N.C3, dur: 0.3, wave: 'triangle', vol: 0.16 }],
      null,
      [{ freq: N.E3, dur: 0.2, wave: 'sine', vol: 0.14 }],
      null,
      [{ freq: N.A2, dur: 0.3, wave: 'triangle', vol: 0.16 }],
      null,
      null,
      [{ freq: N.D3, dur: 0.2, wave: 'sine', vol: 0.13 }],
      null,
      null,
      [{ freq: N.G3, dur: 0.3, wave: 'sine', vol: 0.15 }],
      null,
      // Bar 2: variation
      [{ freq: N.A2, dur: 0.4, wave: 'triangle', vol: 0.20 }],
      null,
      [{ freq: N.E3, dur: 0.2, wave: 'sine', vol: 0.14 }],
      null,
      [{ freq: N.G3, dur: 0.3, wave: 'triangle', vol: 0.16 }],
      null,
      null,
      null,
      [{ freq: N.A2, dur: 0.3, wave: 'triangle', vol: 0.16 }],
      null,
      [{ freq: N.C3, dur: 0.2, wave: 'sine', vol: 0.13 }],
      null,
      [{ freq: N.E3, dur: 0.3, wave: 'triangle', vol: 0.15 }],
      null,
      [{ freq: N.A3, dur: 0.4, wave: 'sine', vol: 0.14 }],
      null,
    ],
  },

  // Boss: A harmonic minor, low drone + rhythmic tension
  boss: {
    bpm: 85,
    stepSize: 0.25,
    pattern: [
      // Drone + rhythmic hits
      [
        { freq: N.A2, dur: 1.8, wave: 'sawtooth', vol: 0.08 },
        { freq: N.E3, dur: 0.2, wave: 'triangle', vol: 0.20 },
      ],
      null,
      [{ freq: N.F3, dur: 0.15, wave: 'triangle', vol: 0.16 }],
      null,
      [{ freq: N.E3, dur: 0.2, wave: 'triangle', vol: 0.18 }],
      null,
      [{ freq: N.F3, dur: 0.15, wave: 'sine', vol: 0.13 }],
      [{ freq: N.E3, dur: 0.15, wave: 'sine', vol: 0.11 }],
      [
        { freq: N.A2, dur: 1.8, wave: 'sawtooth', vol: 0.08 },
        { freq: N.C3, dur: 0.25, wave: 'triangle', vol: 0.18 },
      ],
      null,
      [{ freq: N.B2, dur: 0.15, wave: 'triangle', vol: 0.15 }],
      null,
      [{ freq: N.C3, dur: 0.2, wave: 'triangle', vol: 0.18 }],
      [{ freq: N.Ab3, dur: 0.15, wave: 'sine', vol: 0.11 }],
      null,
      [{ freq: N.E3, dur: 0.2, wave: 'triangle', vol: 0.16 }],
      // Bar 2: escalation
      [
        { freq: N.A2, dur: 1.8, wave: 'sawtooth', vol: 0.08 },
        { freq: N.F3, dur: 0.2, wave: 'triangle', vol: 0.20 },
      ],
      null,
      [{ freq: N.E3, dur: 0.15, wave: 'triangle', vol: 0.16 }],
      [{ freq: N.F3, dur: 0.1, wave: 'sine', vol: 0.11 }],
      [{ freq: N.Ab3, dur: 0.25, wave: 'triangle', vol: 0.18 }],
      null,
      [{ freq: N.E3, dur: 0.15, wave: 'sine', vol: 0.13 }],
      null,
      [
        { freq: N.A2, dur: 1.8, wave: 'sawtooth', vol: 0.08 },
        { freq: N.E3, dur: 0.2, wave: 'triangle', vol: 0.18 },
      ],
      [{ freq: N.F3, dur: 0.15, wave: 'triangle', vol: 0.13 }],
      null,
      [{ freq: N.C3, dur: 0.2, wave: 'triangle', vol: 0.16 }],
      [{ freq: N.B2, dur: 0.15, wave: 'sine', vol: 0.13 }],
      null,
      [{ freq: N.Ab3, dur: 0.3, wave: 'triangle', vol: 0.18 }],
      null,
    ],
  },
};

// ─── State → Track Mapping ──────────────────────────────────────────────
export function getTrackForState(state, isBoss) {
  switch (state) {
    case STATE.MENU:
      return 'menu';
    case STATE.BATTLE_INTRO:
    case STATE.PLAYER_TURN:
    case STATE.RESOLUTION:
    case STATE.ENEMY_DEFEATED:
      return isBoss ? 'boss' : 'battle';
    default:
      return null; // game over, victory, settings — stop music
  }
}

// ─── MusicSystem Class ──────────────────────────────────────────────────
export class MusicSystem {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.35;
    this.musicGain = null;
    this.filter = null;
    this.currentTrack = null;
    this.schedulerTimer = null;
    this.scheduleAhead = 0.25;
    this.scheduleInterval = 100;
    this.nextNoteTime = 0;
    this.currentStep = 0;
    this.activeOscillators = [];
    this.crossfadeTimer = null;
  }

  init(ctx) {
    this.ctx = ctx;

    // Music gain → lowpass filter → destination (separate from SFX chain)
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = this.enabled ? this.volume : 0;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 5000;
    this.filter.Q.value = 0.5;

    this.musicGain.connect(this.filter);
    this.filter.connect(ctx.destination);
  }

  setVolume(vol) {
    this.volume = vol;
    if (this.musicGain && this.enabled) {
      this.musicGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
    }
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!this.musicGain) return;

    if (enabled) {
      this.musicGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
      if (this.currentTrack) this._startScheduler();
    } else {
      this.musicGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
      this._stopScheduler();
    }
  }

  playTrack(trackKey) {
    if (!this.ctx || !this.enabled) {
      this.currentTrack = trackKey; // remember for when re-enabled
      return;
    }
    if (trackKey === this.currentTrack && this.schedulerTimer) return;

    if (this.currentTrack && this.schedulerTimer) {
      this._crossfadeTo(trackKey);
    } else {
      this.currentTrack = trackKey;
      this.currentStep = 0;
      this.musicGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.musicGain.gain.linearRampToValueAtTime(this.volume, this.ctx.currentTime + 0.5);
      this._startScheduler();
    }
  }

  stop() {
    if (this.crossfadeTimer) {
      clearTimeout(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }
    if (!this.musicGain || !this.ctx) {
      this.currentTrack = null;
      this._stopScheduler();
      return;
    }
    const now = this.ctx.currentTime;
    this.musicGain.gain.setTargetAtTime(0, now, 0.15);
    setTimeout(() => {
      this._stopScheduler();
      this.currentTrack = null;
    }, 600);
  }

  // ─── Scheduler ──────────────────────────────────────────────────────

  _startScheduler() {
    this._stopScheduler();
    this.nextNoteTime = this.ctx.currentTime;
    this.schedulerTimer = setInterval(() => this._schedulerTick(), this.scheduleInterval);
  }

  _stopScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    // Clean up active oscillators
    for (const osc of this.activeOscillators) {
      try { osc.stop(); } catch (_) { /* already stopped */ }
    }
    this.activeOscillators = [];
  }

  _schedulerTick() {
    const track = TRACKS[this.currentTrack];
    if (!track) return;

    while (this.nextNoteTime < this.ctx.currentTime + this.scheduleAhead) {
      this._scheduleStep(track, this.currentStep, this.nextNoteTime);
      const secondsPerBeat = 60.0 / track.bpm;
      this.nextNoteTime += secondsPerBeat * track.stepSize;
      this.currentStep = (this.currentStep + 1) % track.pattern.length;
    }
  }

  _scheduleStep(track, step, time) {
    const events = track.pattern[step];
    if (!events) return;

    for (const note of events) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = note.wave || 'sine';
      osc.frequency.value = note.freq;

      // Gentle attack/decay envelope
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(note.vol || 0.15, time + 0.02);
      gain.gain.setValueAtTime(note.vol || 0.15, time + note.dur * 0.6);
      gain.gain.linearRampToValueAtTime(0, time + note.dur);

      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(time);
      osc.stop(time + note.dur + 0.01);

      osc.onended = () => {
        const idx = this.activeOscillators.indexOf(osc);
        if (idx !== -1) this.activeOscillators.splice(idx, 1);
      };
      this.activeOscillators.push(osc);
    }
  }

  // ─── Crossfade ────────────────────────────────────────────────────

  _crossfadeTo(trackKey) {
    if (this.crossfadeTimer) {
      clearTimeout(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }

    const now = this.ctx.currentTime;
    // Fade out
    this.musicGain.gain.setTargetAtTime(0, now, 0.15);

    this.crossfadeTimer = setTimeout(() => {
      this._stopScheduler();
      this.currentTrack = trackKey;
      this.currentStep = 0;
      this._startScheduler();

      // Fade in
      const fadeInTime = this.ctx.currentTime;
      this.musicGain.gain.setValueAtTime(0, fadeInTime);
      this.musicGain.gain.linearRampToValueAtTime(this.volume, fadeInTime + 0.5);
      this.crossfadeTimer = null;
    }, 500);
  }
}
