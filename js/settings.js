const STORAGE_KEY = 'rogueRPS_settings';

const DEFAULTS = {
  fullscreen: false,
  soundEnabled: true,
  volume: 0.3,
  musicEnabled: true,
  musicVolume: 0.35,
  atmosphereEnabled: true,
};

export class Settings {
  constructor() {
    this.values = { ...DEFAULTS };
    this.load();
  }

  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        Object.assign(this.values, JSON.parse(saved));
      }
    } catch {
      // ignore corrupt data
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.values));
    } catch {
      // ignore storage errors
    }
  }

  get(key) {
    return this.values[key];
  }

  set(key, value) {
    this.values[key] = value;
    this.save();
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      this.set('fullscreen', true);
    } else {
      document.exitFullscreen().catch(() => {});
      this.set('fullscreen', false);
    }
  }

  applyWindowMode() {
    if (this.values.fullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }
}
