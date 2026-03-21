import { Game } from './game.js';
import { Renderer } from './renderer.js';
import { AudioSystem } from './audio.js';
import { Settings } from './settings.js';

// ─── Bootstrap ──────────────────────────────────────────────────────
const settings = new Settings();
const audio = new AudioSystem();
const game = new Game();
const renderer = new Renderer(game, audio);

// ─── Settings Wiring ────────────────────────────────────────────────
audio.setEnabled(settings.get('soundEnabled'));
audio.setVolume(settings.get('volume'));

// Sound toggle
const soundToggle = document.getElementById('setting-sound');
soundToggle.checked = settings.get('soundEnabled');
soundToggle.addEventListener('change', () => {
  const enabled = soundToggle.checked;
  settings.set('soundEnabled', enabled);
  audio.setEnabled(enabled);
  if (enabled) {
    audio.init();
    audio.click();
  }
});

// Volume slider
const volumeSlider = document.getElementById('setting-volume');
volumeSlider.value = settings.get('volume') * 100;
document.getElementById('volume-value').textContent = Math.round(settings.get('volume') * 100) + '%';
volumeSlider.addEventListener('input', () => {
  const vol = volumeSlider.value / 100;
  settings.set('volume', vol);
  audio.setVolume(vol);
  document.getElementById('volume-value').textContent = Math.round(vol * 100) + '%';
});

// ─── Music Settings ─────────────────────────────────────────────────
audio.initMusic();
audio.setMusicEnabled(settings.get('musicEnabled'));
audio.setMusicVolume(settings.get('musicVolume'));

const musicToggle = document.getElementById('setting-music');
musicToggle.checked = settings.get('musicEnabled');
musicToggle.addEventListener('change', () => {
  const enabled = musicToggle.checked;
  settings.set('musicEnabled', enabled);
  audio.setMusicEnabled(enabled);
});

const musicVolumeSlider = document.getElementById('setting-music-volume');
musicVolumeSlider.value = settings.get('musicVolume') * 100;
document.getElementById('music-volume-value').textContent = Math.round(settings.get('musicVolume') * 100) + '%';
musicVolumeSlider.addEventListener('input', () => {
  const vol = musicVolumeSlider.value / 100;
  settings.set('musicVolume', vol);
  audio.setMusicVolume(vol);
  document.getElementById('music-volume-value').textContent = Math.round(vol * 100) + '%';
});

// Atmosphere toggle
const atmosphereToggle = document.getElementById('setting-atmosphere');
atmosphereToggle.checked = settings.get('atmosphereEnabled');
atmosphereToggle.addEventListener('change', () => {
  const enabled = atmosphereToggle.checked;
  settings.set('atmosphereEnabled', enabled);
  if (renderer.atmosphere) {
    if (enabled) renderer.atmosphere.resume();
    else renderer.atmosphere.pause();
  }
});

// Fullscreen toggle
const fullscreenToggle = document.getElementById('setting-fullscreen');
fullscreenToggle.checked = settings.get('fullscreen');
fullscreenToggle.addEventListener('change', () => {
  settings.toggleFullscreen();
  fullscreenToggle.checked = !!document.fullscreenElement;
});

// Listen for fullscreen changes (Esc key, etc.)
document.addEventListener('fullscreenchange', () => {
  fullscreenToggle.checked = !!document.fullscreenElement;
  settings.set('fullscreen', !!document.fullscreenElement);
});

// Apply saved window mode on load
settings.applyWindowMode();

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  if (game.state === 'player_turn') {
    switch (e.key.toLowerCase()) {
      case '1': case 'r': renderer.onRPSClick('rock'); break;
      case '2': case 'p': renderer.onRPSClick('paper'); break;
      case '3': case 's': renderer.onRPSClick('scissors'); break;
    }
  }
  // Skip auto-continue on Space/Enter during resolution
  if (game.state === 'resolution' && game.waitingForContinue) {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      renderer.clearAutoContinue();
      renderer.hideDropOverlay();
      game.continue();
    }
  }
  // Toggle battle log with L key
  if (e.key.toLowerCase() === 'l' && game.state !== 'menu') {
    const logOverlay = document.getElementById('battle-log-overlay');
    if (logOverlay && !logOverlay.classList.contains('hidden')) {
      renderer.hideBattleLog();
    } else {
      renderer.showBattleLog();
    }
  }
  if (e.key === 'f' || e.key === 'F11') {
    e.preventDefault();
    settings.toggleFullscreen();
    fullscreenToggle.checked = !!document.fullscreenElement;
  }
});

// Battle screen settings button
document.getElementById('btn-battle-settings').addEventListener('click', () => {
  audio.click();
  renderer.showSettings();
});

// Prevent context menu in game
document.getElementById('game-container').addEventListener('contextmenu', e => e.preventDefault());

// ─── QA Console Entry Point ──────────────────────────────────────────
window.__QA = {
  game,
  player: game.player,
  renderer,
  runTests() {
    window.open('tools/qa-runner/', '_blank');
    console.log('Opening QA test runner in new tab...');
  },
  listSuites() {
    console.log('Available QA test suites:');
    console.log('  - Combat, Player, Enemy, Abilities, Cards, Weapons, Drops, Boss');
    console.log('  - Shop, Dungeon Map, Settings, Equipment, Game Flow');
    console.log('Run window.__QA.runTests() to open the QA runner page.');
  },
};

// Hidden shortcut: Ctrl+Shift+T opens QA runner
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key === 'T') {
    e.preventDefault();
    window.__QA.runTests();
  }
});
