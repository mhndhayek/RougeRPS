import { describe, it, expect } from './framework.js';
import { Settings } from '../js/settings.js';

describe('Settings - Defaults', () => {
  localStorage.removeItem('rogueRPS_settings');

  const settings = new Settings();

  it('should have soundEnabled default to true', () => {
    expect(settings.get('soundEnabled')).toBe(true);
  });

  it('should have volume default to 0.3', () => {
    expect(settings.get('volume')).toBe(0.3);
  });

  it('should have musicEnabled default to true', () => {
    expect(settings.get('musicEnabled')).toBe(true);
  });

  it('should have musicVolume default to 0.35', () => {
    expect(settings.get('musicVolume')).toBe(0.35);
  });

  it('should have atmosphereEnabled default to true', () => {
    expect(settings.get('atmosphereEnabled')).toBe(true);
  });

  it('should have fullscreen default to false', () => {
    expect(settings.get('fullscreen')).toBe(false);
  });
});

describe('Settings - Get/Set', () => {
  localStorage.removeItem('rogueRPS_settings');

  const settings = new Settings();

  it('should get a setting value', () => {
    expect(settings.get('volume')).toBe(0.3);
  });

  it('should set a setting value and read it back', () => {
    settings.set('volume', 0.8);
    expect(settings.get('volume')).toBe(0.8);
  });

  it('should persist to localStorage', () => {
    settings.set('soundEnabled', false);
    const stored = JSON.parse(localStorage.getItem('rogueRPS_settings'));
    expect(stored.soundEnabled).toBe(false);
  });
});

describe('Settings - Load', () => {
  localStorage.removeItem('rogueRPS_settings');

  it('should load saved settings from localStorage', () => {
    localStorage.setItem('rogueRPS_settings', JSON.stringify({ volume: 0.9, musicVolume: 0.5 }));
    const settings = new Settings();
    expect(settings.get('volume')).toBe(0.9);
    expect(settings.get('musicVolume')).toBe(0.5);
    // defaults still present for unset keys
    expect(settings.get('soundEnabled')).toBe(true);
  });

  it('should handle corrupt localStorage data gracefully', () => {
    localStorage.setItem('rogueRPS_settings', '{not valid json!!!');
    const settings = new Settings();
    // should fall back to defaults without throwing
    expect(settings.get('soundEnabled')).toBe(true);
    expect(settings.get('volume')).toBe(0.3);
  });
});
