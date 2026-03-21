/**
 * Atmosphere System — Dark fantasy environmental effects
 * Particle emitters, vignette overlay, film grain, torchlight flicker.
 * All effects are DOM + CSS based, GPU-accelerated.
 */

// ─── Biome atmosphere configurations ─────────────────────────────
const BIOME_CONFIGS = {
  'biome-forest': {
    particles: 'firefly',
    particleCount: 15,
    particleColor: '#fde68a',
    torchColor: 'rgba(100, 180, 80, 0.06)',
    vignetteIntensity: 0.65,
    grainOpacity: 0.03,
  },
  'biome-cave': {
    particles: 'drip',
    particleCount: 8,
    particleColor: '#60a5fa',
    torchColor: 'rgba(60, 100, 200, 0.05)',
    vignetteIntensity: 0.75,
    grainOpacity: 0.04,
  },
  'biome-ruins': {
    particles: 'dust',
    particleCount: 12,
    particleColor: 'rgba(168, 139, 250, 0.6)',
    torchColor: 'rgba(140, 100, 180, 0.05)',
    vignetteIntensity: 0.7,
    grainOpacity: 0.035,
  },
  'biome-fortress': {
    particles: 'ember',
    particleCount: 18,
    particleColor: '#ef4444',
    torchColor: 'rgba(200, 80, 40, 0.08)',
    vignetteIntensity: 0.6,
    grainOpacity: 0.03,
  },
  'biome-peak': {
    particles: 'wind',
    particleCount: 10,
    particleColor: 'rgba(200, 200, 220, 0.4)',
    torchColor: 'rgba(200, 160, 80, 0.04)',
    vignetteIntensity: 0.5,
    grainOpacity: 0.025,
  },
};

export class AtmosphereSystem {
  constructor(container) {
    this.container = container;
    this.particles = [];
    this.currentBiome = null;
    this.paused = false;
    this._createLayers();
  }

  _createLayers() {
    this.container.innerHTML = '';

    // Vignette overlay
    this.vignette = document.createElement('div');
    this.vignette.className = 'atmo-vignette';
    this.container.appendChild(this.vignette);

    // Film grain
    this.grain = document.createElement('div');
    this.grain.className = 'atmo-grain';
    this.container.appendChild(this.grain);

    // Particle container
    this.particleLayer = document.createElement('div');
    this.particleLayer.className = 'atmo-particles';
    this.container.appendChild(this.particleLayer);

    // Torchlight
    this.torch = document.createElement('div');
    this.torch.className = 'atmo-torch';
    this.container.appendChild(this.torch);
  }

  /**
   * Set the atmosphere for a biome.
   * @param {string} biomeClass - CSS class name (e.g., 'biome-forest')
   */
  setEnvironment(biomeClass) {
    const config = BIOME_CONFIGS[biomeClass];
    if (!config) return;

    this.currentBiome = biomeClass;
    this.paused = false;
    this.container.style.display = '';

    // Vignette
    this.vignette.style.background = `radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,${config.vignetteIntensity}) 100%)`;

    // Grain opacity
    this.grain.style.opacity = config.grainOpacity;

    // Torch color
    this.torch.style.background = `radial-gradient(ellipse at 50% 80%, ${config.torchColor}, transparent 70%)`;

    // Particles
    this._clearParticles();
    const isMobile = window.matchMedia('(hover: none)').matches;
    const count = isMobile ? Math.floor(config.particleCount * 0.5) : config.particleCount;
    this._spawnParticles(config.particles, count, config.particleColor);
  }

  _clearParticles() {
    this.particles.forEach(p => p.remove());
    this.particles = [];
  }

  _spawnParticles(type, count, color) {
    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = `atmo-particle atmo-particle-${type}`;

      // Randomize position and timing
      const x = Math.random() * 100;
      const delay = Math.random() * 5;
      const duration = 3 + Math.random() * 4;
      const size = 1 + Math.random() * 2;

      p.style.cssText = `
        left: ${x}%;
        animation-delay: ${delay}s;
        animation-duration: ${duration}s;
        width: ${size}px;
        height: ${size}px;
        background: ${color};
        box-shadow: 0 0 ${size * 2}px ${color};
      `;

      this.particleLayer.appendChild(p);
      this.particles.push(p);
    }
  }

  pause() {
    this.paused = true;
    this.container.style.display = 'none';
  }

  resume() {
    this.paused = false;
    this.container.style.display = '';
  }

  destroy() {
    this._clearParticles();
    this.container.innerHTML = '';
  }
}
