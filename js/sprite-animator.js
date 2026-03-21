/**
 * Sprite Sheet Animation Engine
 * Renders pixel-art sprite sheet animations via CSS background-position + steps() timing.
 * GPU-accelerated, no canvas required.
 */

// Animation state definitions with frame counts and timing
export const ANIM_STATES = {
  idle:    { frames: 4, duration: 800,  loop: true  },
  attack:  { frames: 6, duration: 600,  loop: false },
  hit:     { frames: 3, duration: 300,  loop: false },
  death:   { frames: 6, duration: 800,  loop: false },
  throw:   { frames: 4, duration: 400,  loop: false },
  ambient: { frames: 6, duration: 2400, loop: true  },
};

export class SpriteAnimator {
  /**
   * @param {HTMLElement} container - The DOM element to render into
   * @param {Object} config - Sprite sheet configuration
   * @param {Object} config.sheets - Map of state -> sprite sheet URL
   * @param {number} config.frameWidth - Width of each frame in pixels
   * @param {number} config.frameHeight - Height of each frame in pixels
   * @param {Object} [config.frameCounts] - Override frame counts per state
   */
  constructor(container, config) {
    this.container = container;
    this.config = config;
    this.currentState = null;
    this.element = null;
    this._animEndHandler = null;
    this._destroyed = false;
    this._createElement();
  }

  _createElement() {
    // Clear container and create sprite div
    this.container.innerHTML = '';
    this.element = document.createElement('div');
    this.element.className = 'sprite-sheet';
    this.element.style.width = this.config.frameWidth + 'px';
    this.element.style.height = this.config.frameHeight + 'px';
    this.container.appendChild(this.element);
  }

  /**
   * Play an animation state.
   * @param {string} state - Animation state name (idle, attack, hit, death, throw, ambient)
   * @param {Object} [options]
   * @param {boolean} [options.loop] - Override default loop behavior
   * @param {number} [options.speed] - Speed multiplier (1 = normal)
   * @returns {Promise} Resolves when animation completes (immediately for loops)
   */
  play(state, options = {}) {
    if (this._destroyed || !this.element) return Promise.resolve();

    const stateConfig = ANIM_STATES[state];
    if (!stateConfig) return Promise.resolve();

    const sheetUrl = this.config.sheets?.[state];
    if (!sheetUrl) return Promise.resolve();

    const frameCount = this.config.frameCounts?.[state] ?? stateConfig.frames;
    const loop = options.loop ?? stateConfig.loop;
    const speed = options.speed ?? 1;
    const duration = stateConfig.duration / speed;

    // Clean up previous animation
    this._cleanup();
    this.currentState = state;

    // Set sprite sheet as background
    const el = this.element;
    el.style.backgroundImage = `url('${sheetUrl}')`;
    el.style.backgroundSize = `${frameCount * 100}% 100%`;
    el.style.backgroundPosition = '0 0';
    el.style.backgroundRepeat = 'no-repeat';

    // Apply CSS animation
    const animName = `sprite-step-${state}`;
    const iterationCount = loop ? 'infinite' : '1';
    const fillMode = loop ? 'none' : 'forwards';
    el.style.animation = `${animName} ${duration}ms steps(${frameCount}) ${iterationCount} ${fillMode}`;

    // Force reflow to restart animation
    void el.offsetWidth;

    if (loop) {
      return Promise.resolve();
    }

    // Return promise that resolves when one-shot animation ends
    return new Promise((resolve) => {
      this._animEndHandler = () => {
        this._animEndHandler = null;
        resolve();
      };
      el.addEventListener('animationend', this._animEndHandler, { once: true });
    });
  }

  /**
   * Stop current animation and hold on current frame.
   */
  stop() {
    if (this.element) {
      this.element.style.animationPlayState = 'paused';
    }
    this.currentState = null;
  }

  /**
   * Set a specific frame manually (no animation).
   * @param {string} state - Animation state
   * @param {number} frameIndex - 0-based frame index
   */
  setFrame(state, frameIndex) {
    if (this._destroyed || !this.element) return;

    const sheetUrl = this.config.sheets?.[state];
    if (!sheetUrl) return;

    const frameCount = this.config.frameCounts?.[state] ?? ANIM_STATES[state]?.frames ?? 1;
    const pct = (frameIndex / frameCount) * 100;

    this._cleanup();
    this.element.style.backgroundImage = `url('${sheetUrl}')`;
    this.element.style.backgroundSize = `${frameCount * 100}% 100%`;
    this.element.style.backgroundPosition = `-${pct}% 0`;
    this.element.style.animation = 'none';
  }

  _cleanup() {
    if (!this.element) return;
    if (this._animEndHandler) {
      this.element.removeEventListener('animationend', this._animEndHandler);
      this._animEndHandler = null;
    }
    this.element.style.animation = 'none';
    this.currentState = null;
  }

  destroy() {
    this._destroyed = true;
    this._cleanup();
    if (this.element && this.element.parentNode) {
      this.element.parentNode.removeChild(this.element);
    }
    this.element = null;
  }
}
