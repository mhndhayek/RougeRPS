/**
 * Animation Controller — Orchestrates combat animation sequences
 * between player and enemy sprites during battle resolution.
 * Coordinates SpriteAnimator instances with CSS class-based animations.
 */

export class AnimationController {
  /**
   * @param {SpriteAnimator|null} enemyAnimator
   * @param {SpriteAnimator|null} playerAnimator
   * @param {HTMLElement} enemyElement - The .enemy-sprite DOM element
   * @param {HTMLElement|null} playerElement - The .player-sprite-container DOM element
   */
  constructor(enemyAnimator, playerAnimator, enemyElement, playerElement) {
    this.enemyAnimator = enemyAnimator;
    this.playerAnimator = playerAnimator;
    this.enemyEl = enemyElement;
    this.playerEl = playerElement;
  }

  /**
   * Play win sequence: player attacks, enemy takes hit.
   * @param {Object} result - Round result from game.playRound()
   * @returns {Promise}
   */
  async playWinSequence(result) {
    // Play throw animations simultaneously
    await this._playThrowPhase();

    // Player attacks
    if (this.playerAnimator) {
      this.playerAnimator.play('attack');
    }

    // Small delay then enemy takes hit
    await this._delay(150);

    if (this.enemyAnimator) {
      await this.enemyAnimator.play('hit');
      if (result.playerDamage > 0) {
        this.enemyAnimator.play('idle');
      }
    }
  }

  /**
   * Play lose sequence: enemy attacks, player takes hit.
   * @param {Object} result
   * @returns {Promise}
   */
  async playLoseSequence(result) {
    await this._playThrowPhase();

    // Enemy attacks
    if (this.enemyAnimator) {
      this.enemyAnimator.play('attack');
    }

    await this._delay(150);

    // Player takes hit
    if (this.playerAnimator) {
      await this.playerAnimator.play('hit');
      this.playerAnimator.play('idle');
    }

    // Resume enemy idle
    if (this.enemyAnimator) {
      await this._delay(200);
      this.enemyAnimator.play('idle');
    }
  }

  /**
   * Play tie sequence: both throw, clash effect.
   * @param {Object} result
   * @returns {Promise}
   */
  async playTieSequence(result) {
    await this._playThrowPhase();

    // Both return to idle after brief pause
    await this._delay(300);

    if (this.enemyAnimator) this.enemyAnimator.play('idle');
    if (this.playerAnimator) this.playerAnimator.play('idle');
  }

  /**
   * Play death sequence for the specified target.
   * @param {'enemy'|'player'} target
   * @returns {Promise}
   */
  async playDeathSequence(target) {
    if (target === 'enemy' && this.enemyAnimator) {
      await this.enemyAnimator.play('death');
    } else if (target === 'player' && this.playerAnimator) {
      await this.playerAnimator.play('death');
    }
  }

  /**
   * Play boss dodge sequence.
   * @returns {Promise}
   */
  async playDodgeSequence() {
    await this._playThrowPhase();

    // Player attacks but enemy dodges
    if (this.playerAnimator) {
      this.playerAnimator.play('attack');
    }
    await this._delay(100);

    // Enemy dodges (CSS handles the dodge animation)
    if (this.enemyAnimator) {
      await this._delay(400);
      this.enemyAnimator.play('idle');
    }
  }

  /**
   * Play entrance sequence for a new enemy.
   * @param {boolean} isBoss
   * @returns {Promise}
   */
  async playEntranceSequence(isBoss) {
    const duration = isBoss ? 1300 : 800;
    await this._delay(duration);

    if (this.enemyAnimator) {
      this.enemyAnimator.play('idle');
    }
    if (this.playerAnimator) {
      this.playerAnimator.play('idle');
    }
  }

  // ─── Internal Helpers ──────────────────────────────────────────

  async _playThrowPhase() {
    const promises = [];

    if (this.playerAnimator) {
      promises.push(this.playerAnimator.play('throw'));
    }
    if (this.enemyAnimator) {
      promises.push(this.enemyAnimator.play('throw'));
    }

    if (promises.length > 0) {
      await Promise.all(promises);
    } else {
      await this._delay(200);
    }
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
