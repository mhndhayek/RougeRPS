import { STATE, RPS, RPS_ICONS, VARIANT, OUTCOME, RARITY_COLORS, GAME_CONFIG } from './constants.js';
import { ENEMY_SPRITES, WEAPON_SPRITES, getBiomeForFloor } from './sprites.js';
import { DROP_CONFIG } from './drops.js';
import { BIOME_SVGS } from './biomes.js';
import { DetailPopup, attachLongPress } from './detail-popup.js';

export class Renderer {
  constructor(game, audio) {
    this.game = game;
    this.audio = audio;
    this.screens = {};
    this.elements = {};
    this.animating = false;
    this.damageFloatTimer = null;
    this.autoContinueTimer = null;
    this.currentBiomeClass = '';
    this.cacheDOM();
    this.bindEvents();
    this.detailPopup = new DetailPopup(this.game);
    this.attachDetailLongPress();
  }

  // ─── DOM Cache ─────────────────────────────────────────────────

  cacheDOM() {
    // Main container
    this.container = document.getElementById('game-container');
    this.biomeBg = document.getElementById('biome-bg');

    // Screens
    ['menu', 'battle', 'abilities', 'gameover', 'victory', 'settings'].forEach(id => {
      this.screens[id] = document.getElementById(`screen-${id}`);
    });

    // Battle elements
    this.elements = {
      // Enemy
      enemySprite: document.getElementById('enemy-sprite'),
      enemyName: document.getElementById('enemy-name'),
      enemyHpBar: document.getElementById('enemy-hp-bar'),
      enemyHpText: document.getElementById('enemy-hp-text'),
      enemyDefBar: document.getElementById('enemy-def-bar'),
      enemyDefText: document.getElementById('enemy-def-text'),
      enemyDefRow: document.getElementById('enemy-def-row'),
      enemyStatus: document.getElementById('enemy-status'),
      // Player
      playerHpBar: document.getElementById('player-hp-bar'),
      playerHpText: document.getElementById('player-hp-text'),
      playerShieldBar: document.getElementById('player-shield-bar'),
      playerShieldText: document.getElementById('player-shield-text'),
      playerShieldRow: document.getElementById('player-shield-row'),
      playerDefText: document.getElementById('player-def-text'),
      // Battle info
      floorText: document.getElementById('floor-text'),
      biomeText: document.getElementById('biome-text'),
      battleResult: document.getElementById('battle-result'),
      eventLog: document.getElementById('event-log'),
      // Arena display
      playerThrow: document.getElementById('player-throw'),
      enemyThrow: document.getElementById('enemy-throw'),
      vsText: document.getElementById('vs-text'),
      // Predict hint
      predictHint: document.getElementById('predict-hint'),
      // Continue hint
      continueHint: document.getElementById('continue-hint'),
      // RPS buttons
      btnRock: document.getElementById('btn-rock'),
      btnPaper: document.getElementById('btn-paper'),
      btnScissors: document.getElementById('btn-scissors'),
      rpsChoices: document.getElementById('rps-choices'),
      // Cards
      cardsHand: document.getElementById('cards-hand'),
      // Abilities display
      abilitiesList: document.getElementById('abilities-list'),
      // Ability selection
      abilityCards: document.getElementById('ability-cards'),
      // Game over
      gameoverStats: document.getElementById('gameover-stats'),
      gameoverFloor: document.getElementById('gameover-floor'),
      // Victory
      victoryStats: document.getElementById('victory-stats'),
      // Drop overlay
      dropOverlay: document.getElementById('drop-overlay'),
      dropIcon: document.getElementById('drop-icon'),
      dropName: document.getElementById('drop-name'),
      dropDesc: document.getElementById('drop-desc'),
      dropRarity: document.getElementById('drop-rarity'),
      // Damage float
      damageFloat: document.getElementById('damage-float'),
      // Boss ability bar
      bossAbilityBar: document.getElementById('boss-ability-bar'),
      // Battle log
      battleLogOverlay: document.getElementById('battle-log-overlay'),
      battleLogBody: document.getElementById('battle-log-body'),
    };
  }

  // ─── Event Bindings ────────────────────────────────────────────

  bindEvents() {
    // Menu
    document.getElementById('btn-start').addEventListener('click', () => {
      this.audio.init();
      this.audio.click();
      this.game.startRun();
    });

    document.getElementById('btn-settings').addEventListener('click', () => {
      this.audio.click();
      this.showSettings();
    });

    // RPS buttons
    this.elements.btnRock.addEventListener('click', () => this.onRPSClick(RPS.ROCK));
    this.elements.btnPaper.addEventListener('click', () => this.onRPSClick(RPS.PAPER));
    this.elements.btnScissors.addEventListener('click', () => this.onRPSClick(RPS.SCISSORS));

    // Click-to-skip: listen on the battle screen area (auto-continue runs on timer)
    const battleScreen = this.screens.battle;
    if (battleScreen) {
      battleScreen.addEventListener('click', (e) => {
        if (!this.game.waitingForContinue) return;
        // Don't intercept clicks on interactive elements or overlays
        if (e.target.closest('.card-item') ||
            e.target.closest('.ability-card') ||
            e.target.closest('.rps-btn') ||
            e.target.closest('.detail-popup') ||
            e.target.closest('.battle-log-overlay')) return;
        this.audio.click();
        this.clearAutoContinue();
        this.hideDropOverlay();
        this.game.continue();
      });
    }

    // Battle log button
    document.getElementById('btn-battle-log').addEventListener('click', () => {
      this.audio.click();
      this.showBattleLog();
    });

    // Battle log close button
    document.getElementById('btn-log-close').addEventListener('click', () => {
      this.audio.click();
      this.hideBattleLog();
    });

    // Close battle log on backdrop click
    const logOverlay = document.getElementById('battle-log-overlay');
    if (logOverlay) {
      logOverlay.addEventListener('click', (e) => {
        if (e.target === logOverlay) {
          this.audio.click();
          this.hideBattleLog();
        }
      });
    }

    // Game over / Victory
    document.getElementById('btn-retry').addEventListener('click', () => {
      this.audio.click();
      this.game.startRun();
    });
    document.getElementById('btn-menu-go').addEventListener('click', () => {
      this.audio.click();
      this.game.returnToMenu();
    });

    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      this.audio.click();
      this.game.returnToMenu();
    });
    document.getElementById('btn-endless').addEventListener('click', () => {
      this.audio.click();
      this.game.continueEndless();
    });

    // Settings
    document.getElementById('btn-settings-back').addEventListener('click', () => {
      this.audio.click();
      this.hideSettings();
    });

    // State change callback
    this.game.onStateChange = (state) => this.onStateChange(state);
  }

  // ─── Detail Popup Long-Press ────────────────────────────────────

  attachDetailLongPress() {
    // Enemy area
    const enemyArea = document.querySelector('.enemy-area');
    if (enemyArea) {
      attachLongPress(enemyArea, () => {
        if (this.game.enemy && this.game.player) {
          this.detailPopup.buildEnemyDetail(this.game.enemy, this.game.player);
        }
      });
    }

    // RPS buttons
    ['rock', 'paper', 'scissors'].forEach(type => {
      const btn = this.elements[`btn${type.charAt(0).toUpperCase() + type.slice(1)}`];
      if (btn) {
        attachLongPress(btn, () => {
          if (this.game.player) {
            this.detailPopup.buildRPSDetail(type, this.game.player, this.game.enemy);
          }
        });
      }
    });
  }

  onRPSClick(choice) {
    if (this.game.state !== STATE.PLAYER_TURN || this.animating) return;
    this.audio.click();
    this.game.playRound(choice);
  }

  // ─── State Changes ─────────────────────────────────────────────

  onStateChange(state) {
    this.hideAllScreens();
    this.clearAutoContinue();
    this.hideContinueHint();
    this.hideDropOverlay();
    this.hideBattleLog();
    this.detailPopup.hide();

    switch (state) {
      case STATE.MENU:
        this.showScreen('menu');
        this.clearBiome();
        break;

      case STATE.BATTLE_INTRO:
        this.showScreen('battle');
        this.applyBiome();
        this.renderBattleIntro();
        this.audio.screenTransition();
        break;

      case STATE.PLAYER_TURN:
        this.showScreen('battle');
        this.renderPlayerTurn();
        break;

      case STATE.RESOLUTION:
        this.showScreen('battle');
        this.renderResolution();
        break;

      case STATE.ENEMY_DEFEATED:
        this.showScreen('battle');
        break;

      case STATE.ABILITY_SELECT:
        this.showScreen('battle');
        this.renderAbilitySelect();
        break;

      case STATE.GAME_OVER:
        this.audio.gameOver();
        this.showScreen('gameover');
        this.renderGameOver();
        this.clearBiome();
        break;

      case STATE.VICTORY:
        this.audio.victory();
        this.showScreen('victory');
        this.renderVictory();
        this.clearBiome();
        break;
    }

    // Update background music based on state
    const isBoss = this.game.enemy && this.game.enemy.isBoss;
    this.audio.updateMusic(state, isBoss);
  }

  // ─── Screen Management (active class transitions) ─────────────

  hideAllScreens() {
    Object.values(this.screens).forEach(s => {
      s.classList.remove('active');
      s.classList.add('hidden');
    });
  }

  showScreen(name) {
    const screen = this.screens[name];
    screen.classList.remove('hidden');
    // Force reflow so transition can play
    void screen.offsetWidth;
    screen.classList.add('active');
  }

  showSettings() {
    const s = this.screens.settings;
    s.classList.remove('hidden');
    void s.offsetWidth;
    s.classList.add('active');
  }

  hideSettings() {
    this.screens.settings.classList.remove('active');
    this.screens.settings.classList.add('hidden');
    if (this.game.state === STATE.MENU) {
      this.showScreen('menu');
    }
  }

  // ─── Biome Management ──────────────────────────────────────────

  applyBiome() {
    this.clearBiome();
    const biome = getBiomeForFloor(this.game.player.floor);
    if (this.biomeBg) {
      this.biomeBg.className = 'biome-bg ' + biome.className;
      this.currentBiomeClass = biome.className;
      // Inject SVG environment art
      const svg = BIOME_SVGS[biome.className];
      if (svg) {
        this.biomeBg.innerHTML = svg;
      }
    }
    if (this.elements.biomeText) {
      this.elements.biomeText.textContent = biome.label;
    }
  }

  clearBiome() {
    if (this.biomeBg) {
      this.biomeBg.className = 'biome-bg';
      this.biomeBg.innerHTML = '';
      this.currentBiomeClass = '';
    }
  }

  // ─── Screen Shake ──────────────────────────────────────────────

  triggerShake() {
    if (!this.container) return;
    this.container.classList.remove('shake');
    void this.container.offsetWidth;
    this.container.classList.add('shake');
    setTimeout(() => this.container.classList.remove('shake'), 400);
  }

  // ─── Enemy Hit Flash ──────────────────────────────────────────

  triggerHitFlash() {
    const sprite = this.elements.enemySprite;
    if (!sprite) return;
    sprite.classList.remove('enemy-hit');
    void sprite.offsetWidth;
    sprite.classList.add('enemy-hit');
    setTimeout(() => sprite.classList.remove('enemy-hit'), 300);
  }

  // ─── Enemy Dodge Animation ──────────────────────────────────

  triggerDodge() {
    const sprite = this.elements.enemySprite;
    if (!sprite) return;
    sprite.classList.remove('enemy-dodge');
    void sprite.offsetWidth;
    sprite.classList.add('enemy-dodge');
    setTimeout(() => sprite.classList.remove('enemy-dodge'), 400);
  }

  // ─── Enemy Damage Squish ──────────────────────────────────

  triggerEnemyDamaged() {
    const sprite = this.elements.enemySprite;
    if (!sprite) return;
    sprite.classList.remove('enemy-damaged');
    void sprite.offsetWidth;
    sprite.classList.add('enemy-damaged');
    setTimeout(() => sprite.classList.remove('enemy-damaged'), 450);
  }

  // ─── Enemy Attack Lunge ──────────────────────────────────

  triggerEnemyAttack() {
    const sprite = this.elements.enemySprite;
    if (!sprite) return;
    sprite.classList.remove('enemy-attack');
    void sprite.offsetWidth;
    sprite.classList.add('enemy-attack');
    setTimeout(() => sprite.classList.remove('enemy-attack'), 450);
  }

  // ─── Boss Ability Bar ──────────────────────────────────────

  updateBossAbilityBar() {
    const bar = this.elements.bossAbilityBar;
    if (!bar) return;
    const enemy = this.game.enemy;
    if (!enemy || !enemy.isBoss || enemy.bossAbilities.length === 0) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    bar.classList.remove('hidden');
    let html = `<div class="boss-ability-name">${enemy.bossAbilityName}</div>`;
    enemy.bossAbilities.forEach(a => {
      let label = '';
      let statusClass = 'active';
      switch (a.id) {
        case 'dodge': label = `Dodge ${Math.round(a.chance * 100)}%`; break;
        case 'counterAttack': label = `Counter +${a.bonusDmg}`; break;
        case 'enrage':
          label = enemy.enraged ? 'ENRAGED!' : `Enrage <${Math.round(a.threshold * 100)}%`;
          break;
        case 'cardBurn': label = `Burn ${Math.round(a.chance * 100)}%`; break;
        case 'damageShield':
          label = `Shield x${enemy.damageShieldCharges}`;
          if (enemy.damageShieldCharges <= 0) statusClass = 'depleted';
          break;
        case 'phaseShift':
          label = enemy.phaseShiftImmune ? 'IMMUNE!' : `Phase /${a.interval}`;
          break;
        case 'rpsReads': label = 'Adaptive'; break;
        default: label = a.desc;
      }
      html += `<span class="boss-ability-tag ${statusClass}" data-ability-id="${a.id}">${label}</span>`;
    });
    bar.innerHTML = html;

    // Attach long-press to each boss ability tag
    bar.querySelectorAll('.boss-ability-tag').forEach(tag => {
      const abilityId = tag.dataset.abilityId;
      const abilityObj = enemy.bossAbilities.find(a => a.id === abilityId);
      if (abilityObj) {
        attachLongPress(tag, () => this.detailPopup.buildBossAbilityDetail(abilityObj, enemy));
      }
    });
  }

  // ─── Enemy Idle Breathing ─────────────────────────────────────

  startIdleBreathing() {
    const sprite = this.elements.enemySprite;
    if (sprite) sprite.classList.add('idle');
  }

  stopIdleBreathing() {
    const sprite = this.elements.enemySprite;
    if (sprite) sprite.classList.remove('idle');
  }

  // ─── Battle Rendering ──────────────────────────────────────────

  renderBattleIntro() {
    const enemy = this.game.enemy;

    // Set SVG enemy sprite
    this.elements.enemySprite.innerHTML = ENEMY_SPRITES[enemy.id] || '';
    this.elements.enemyName.textContent = enemy.name;
    this.elements.enemyName.className = 'enemy-name' +
      (enemy.isBoss ? ' boss' : enemy.isMiniBoss ? ' mini-boss' : '');

    this.updateEnemyHP();
    this.updateEnemyDef();
    this.updateEnemyStatus();
    this.updatePlayerStats();
    this.updateFloor();
    this.updateWeaponButtons();
    this.renderCards();
    this.renderAbilities();

    // Clear arena
    this.elements.playerThrow.textContent = '?';
    this.elements.playerThrow.className = 'throw-icon';
    this.elements.enemyThrow.textContent = '?';
    this.elements.enemyThrow.className = 'throw-icon';
    this.elements.vsText.textContent = 'VS';
    this.elements.vsText.className = 'vs-text';
    this.elements.battleResult.textContent = enemy.description;
    this.elements.battleResult.className = 'battle-result';
    this.elements.eventLog.innerHTML = '';
    this.elements.predictHint.classList.add('hidden');
    this.hideContinueHint();

    // Disable buttons during intro
    this.setRPSEnabled(false);

    // Clear previous death animation, stop idle, play entrance
    this.stopIdleBreathing();
    this.elements.enemySprite.classList.remove('enemy-death', 'enemy-hit', 'enemy-dodge', 'enemy-damaged', 'enemy-attack', 'boss-entrance');

    // Boss gets special entrance animation
    if (enemy.isBoss) {
      this.elements.enemySprite.classList.add('boss-entrance');
      this.audio.bossEntrance();
      setTimeout(() => {
        this.elements.enemySprite.classList.remove('boss-entrance');
        this.startIdleBreathing();
      }, 1300);
    } else {
      this.elements.enemySprite.classList.add('enemy-enter');
      setTimeout(() => {
        this.elements.enemySprite.classList.remove('enemy-enter');
        this.startIdleBreathing();
      }, 800);
    }

    // Boss ability bar
    this.updateBossAbilityBar();
  }

  renderPlayerTurn() {
    this.setRPSEnabled(true);
    this.elements.battleResult.textContent = 'Choose your throw!';
    this.elements.battleResult.className = 'battle-result';
    this.elements.playerThrow.textContent = '?';
    this.elements.playerThrow.className = 'throw-icon';
    this.elements.enemyThrow.textContent = '?';
    this.elements.enemyThrow.className = 'throw-icon';
    this.elements.vsText.textContent = 'VS';
    this.elements.vsText.className = 'vs-text';
    this.hideContinueHint();
    this.updatePlayerStats();
    this.updateEnemyHP();
    this.updateEnemyDef();
    this.updateEnemyStatus();
    this.updateWeaponButtons();
    this.renderCards();
    this.renderAbilities();

    // Show predict hint
    if (this.game.revealedEnemyChoice) {
      this.elements.predictHint.textContent =
        `Predicted: ${RPS_ICONS[this.game.revealedEnemyChoice]} ${this.game.revealedEnemyChoice.toUpperCase()}`;
      this.elements.predictHint.classList.remove('hidden');
    } else {
      this.elements.predictHint.classList.add('hidden');
    }

    // Show event log from card plays / start-of-battle
    if (this.game.eventLog.length > 0) {
      this.renderEventLog(this.game.eventLog);
    } else {
      this.elements.eventLog.innerHTML = '';
    }
  }

  renderResolution() {
    this.setRPSEnabled(false);
    const r = this.game.roundResult;
    if (!r) return;

    // Stop idle during combat resolution
    this.stopIdleBreathing();

    // Show throws
    const variantClass = r.variant !== VARIANT.NORMAL ? ` variant-${r.variant}` : '';
    this.elements.playerThrow.textContent = RPS_ICONS[r.playerChoice];
    this.elements.playerThrow.className = 'throw-icon throw-reveal' + variantClass;
    this.elements.enemyThrow.textContent = RPS_ICONS[r.enemyChoice];
    this.elements.enemyThrow.className = 'throw-icon throw-reveal';

    // Play sounds
    if (r.variant === VARIANT.GOLD || r.variant === VARIANT.DIAMOND) {
      this.audio.goldVariant();
    }

    // ─── Boss: Phase shift immunity ──────────────────────────────
    if (r.bossPhaseImmune) {
      this.audio.bossPhaseShift();
      this.elements.vsText.textContent = 'IMMUNE';
      this.elements.vsText.className = 'vs-text result-tie';
      this.elements.battleResult.textContent = `${this.game.enemy.name} is between dimensions!`;
      this.elements.battleResult.className = 'battle-result result-tie';
      this.updateBossAbilityBar();
      this.renderEventLog(r.events);
      this.showContinueHint();
      this.startAutoContinue(false);
      setTimeout(() => this.startIdleBreathing(), 500);
      return;
    }

    // Result text, animations, and floating damage numbers
    if (r.outcome === OUTCOME.WIN) {
      // ─── Boss: Dodge ──────────────────────────────────────
      if (r.bossDodged) {
        this.audio.bossDodge();
        this.triggerDodge();
        this.elements.vsText.textContent = 'DODGED';
        this.elements.vsText.className = 'vs-text result-tie';
        this.elements.battleResult.textContent = `${this.game.enemy.name} dodged!`;
        this.elements.battleResult.className = 'battle-result result-tie';
      } else {
        this.audio.win();
        this.elements.vsText.textContent = 'WIN';
        this.elements.vsText.className = 'vs-text result-win';
        this.elements.battleResult.textContent = `You deal ${r.playerDamage} damage!`;
        this.elements.battleResult.className = 'battle-result result-win';
        this.showDamageFloat(`-${r.playerDamage}`, 'damage-enemy');
        // Hit flash + damage squish on enemy
        this.triggerHitFlash();
        this.triggerEnemyDamaged();
      }
    } else if (r.outcome === OUTCOME.LOSE) {
      this.audio.lose();
      this.elements.vsText.textContent = 'LOSE';
      this.elements.vsText.className = 'vs-text result-lose';
      const dmgText = r.enemyDamage.hpDamage + r.enemyDamage.shieldDamage;
      this.elements.battleResult.textContent = dmgText > 0
        ? `You take ${dmgText} damage!`
        : 'No damage taken!';
      this.elements.battleResult.className = 'battle-result result-lose';
      if (dmgText > 0) {
        this.showDamageFloat(`-${dmgText}`, 'damage-player');
        // Screen shake on player damage + enemy attack lunge
        this.triggerShake();
        this.triggerEnemyAttack();
        this.audio.damage();
      }
    } else {
      this.audio.tie();
      this.elements.vsText.textContent = 'TIE';
      this.elements.vsText.className = 'vs-text result-tie';
      this.elements.battleResult.textContent = r.playerDamage > 0
        ? `Tie! Lucky dealt ${r.playerDamage} damage!`
        : 'Draw! No damage.';
      this.elements.battleResult.className = 'battle-result result-tie';
      if (r.playerDamage > 0) {
        this.showDamageFloat(`-${r.playerDamage}`, 'damage-enemy');
        this.triggerHitFlash();
      }
    }

    // Update bars with animation
    this.updateEnemyHP(true);
    this.updateEnemyDef();
    this.updatePlayerStats(true);
    this.updateEnemyStatus();

    // Event log
    this.renderEventLog(r.events);

    // Update boss ability bar after combat
    this.updateBossAbilityBar();

    // Enemy defeated check
    if (!this.game.enemy.alive) {
      this.audio.enemyDefeated();
      if (this.game.enemy.isBoss) this.audio.bossDefeated();
      this.stopIdleBreathing();
      this.elements.enemySprite.classList.add('enemy-death');
    } else {
      // Resume idle breathing after resolution
      setTimeout(() => this.startIdleBreathing(), 500);
    }

    // Show drop overlay if there is a pending drop
    if (r.drop) {
      this.showDropOverlay(r.drop);
      this.audio.dropPickup();
    }

    // Auto-advance after delay (tap to skip)
    this.showContinueHint();
    this.startAutoContinue(!!r.drop);
  }

  renderAbilitySelect() {
    const s = this.screens.abilities;
    s.classList.remove('hidden');
    void s.offsetWidth;
    s.classList.add('active');
    const container = this.elements.abilityCards;
    container.innerHTML = '';

    this.game.abilityChoices.forEach((ability, idx) => {
      const card = document.createElement('div');
      card.className = 'ability-card';
      card.style.borderColor = RARITY_COLORS[ability.rarity];
      card.innerHTML = `
        <div class="ability-card-icon">${ability.icon}</div>
        <div class="ability-card-name">${ability.name}</div>
        <div class="ability-card-rarity" style="color: ${RARITY_COLORS[ability.rarity]}">${ability.rarity}</div>
        <div class="ability-card-desc">${ability.description}</div>
      `;
      card.addEventListener('click', () => {
        this.audio.abilitySelect();
        this.game.selectAbility(idx);
        s.classList.remove('active');
        s.classList.add('hidden');
      });
      container.appendChild(card);
    });
  }

  renderGameOver() {
    const stats = this.game.player.getStats();
    this.elements.gameoverFloor.textContent = `Floor ${stats.floor}`;
    this.elements.gameoverStats.innerHTML = `
      <div class="stat-row"><span>Enemies Defeated</span><span>${stats.enemiesDefeated}</span></div>
      <div class="stat-row"><span>Rounds Played</span><span>${stats.roundsPlayed}</span></div>
      <div class="stat-row"><span>Rounds Won</span><span>${stats.roundsWon}</span></div>
      <div class="stat-row"><span>Total Damage Dealt</span><span>${stats.totalDamageDealt}</span></div>
      <div class="stat-row"><span>Longest Win Streak</span><span>${stats.longestWinStreak}</span></div>
      <div class="stat-row"><span>Abilities Collected</span><span>${stats.abilitiesCollected}</span></div>
    `;
  }

  renderVictory() {
    const stats = this.game.player.getStats();
    this.elements.victoryStats.innerHTML = `
      <div class="stat-row"><span>Enemies Defeated</span><span>${stats.enemiesDefeated}</span></div>
      <div class="stat-row"><span>Rounds Played</span><span>${stats.roundsPlayed}</span></div>
      <div class="stat-row"><span>Rounds Won</span><span>${stats.roundsWon}</span></div>
      <div class="stat-row"><span>Total Damage Dealt</span><span>${stats.totalDamageDealt}</span></div>
      <div class="stat-row"><span>Damage Taken</span><span>${stats.totalDamageTaken}</span></div>
      <div class="stat-row"><span>Longest Win Streak</span><span>${stats.longestWinStreak}</span></div>
    `;
  }

  // ─── UI Updates ────────────────────────────────────────────────

  updateEnemyHP(animate = false) {
    const enemy = this.game.enemy;
    if (!enemy) return;
    const pct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
    this.elements.enemyHpBar.style.width = pct + '%';
    this.elements.enemyHpText.textContent = `${enemy.hp} / ${enemy.maxHp}`;

    if (animate && pct < 100) {
      this.elements.enemyHpBar.classList.add('flash');
      setTimeout(() => this.elements.enemyHpBar.classList.remove('flash'), 400);
    }

    // Color based on HP
    if (pct > 50) this.elements.enemyHpBar.style.background = 'var(--hp-high)';
    else if (pct > 25) this.elements.enemyHpBar.style.background = 'var(--hp-mid)';
    else this.elements.enemyHpBar.style.background = 'var(--hp-low)';
  }

  updateEnemyDef() {
    const enemy = this.game.enemy;
    if (!enemy) return;

    if (this.elements.enemyDefBar && this.elements.enemyDefText) {
      const row = this.elements.enemyDefRow;
      if (enemy.defense > 0) {
        const defPct = Math.min(100, (enemy.defense / 15) * 100);
        this.elements.enemyDefBar.style.width = defPct + '%';
        this.elements.enemyDefText.textContent = `DEF ${enemy.defense}`;
        if (row) row.classList.remove('hidden');
      } else {
        this.elements.enemyDefBar.style.width = '0%';
        this.elements.enemyDefText.textContent = '';
        if (row) row.classList.add('hidden');
      }
    }
  }

  updateEnemyStatus() {
    const enemy = this.game.enemy;
    if (!enemy) return;
    let status = '';
    if (enemy.poisonDuration > 0) {
      status += `Poison (${enemy.poison}/rnd, ${enemy.poisonDuration} left) `;
    }
    this.elements.enemyStatus.textContent = status;
  }

  updatePlayerStats(animate = false) {
    const p = this.game.player;
    const pct = Math.max(0, (p.hp / p.maxHp) * 100);
    this.elements.playerHpBar.style.width = pct + '%';
    this.elements.playerHpText.textContent = `${p.hp} / ${p.maxHp}`;

    if (pct > 50) this.elements.playerHpBar.style.background = 'var(--hp-high)';
    else if (pct > 25) this.elements.playerHpBar.style.background = 'var(--hp-mid)';
    else this.elements.playerHpBar.style.background = 'var(--hp-low)';

    // Shield as visual bar
    if (this.elements.playerShieldBar && this.elements.playerShieldText) {
      const row = this.elements.playerShieldRow;
      if (p.shield > 0) {
        const shieldPct = Math.min(100, (p.shield / p.maxHp) * 100);
        this.elements.playerShieldBar.style.width = shieldPct + '%';
        this.elements.playerShieldText.textContent = `${p.shield}`;
        if (row) row.classList.remove('hidden');
      } else {
        this.elements.playerShieldBar.style.width = '0%';
        this.elements.playerShieldText.textContent = '';
        if (row) row.classList.add('hidden');
      }
    }

    // Defense badge
    if (this.elements.playerDefText) {
      if (p.totalDefense > 0) {
        this.elements.playerDefText.textContent = `🛡️ DEF ${p.totalDefense}`;
        this.elements.playerDefText.classList.remove('hidden');
      } else {
        this.elements.playerDefText.classList.add('hidden');
      }
    }

    if (animate) {
      this.elements.playerHpBar.classList.add('flash');
      setTimeout(() => this.elements.playerHpBar.classList.remove('flash'), 400);
    }
  }

  updateFloor() {
    const p = this.game.player;
    this.elements.floorText.textContent = `Floor ${p.floor}`;
    const biome = getBiomeForFloor(p.floor);
    if (this.elements.biomeText) {
      this.elements.biomeText.textContent = biome.label;
    }
  }

  // ─── Weapon Display on RPS Buttons ─────────────────────────────

  updateWeaponButtons() {
    const p = this.game.player;
    const choices = [
      { key: RPS.ROCK, btn: this.elements.btnRock },
      { key: RPS.PAPER, btn: this.elements.btnPaper },
      { key: RPS.SCISSORS, btn: this.elements.btnScissors },
    ];

    choices.forEach(({ key, btn }) => {
      if (!btn) return;
      const weapon = p.weapons[key];
      const spriteKey = key + '_' + weapon.id;
      const sprite = WEAPON_SPRITES[spriteKey] || '';

      // Set the weapon SVG icon in the .rps-icon child
      const iconEl = btn.querySelector('.rps-icon');
      if (iconEl) {
        iconEl.innerHTML = sprite;
      }

      // Set weapon name label
      const labelEl = btn.querySelector('.rps-label');
      if (labelEl) {
        labelEl.textContent = RPS_ICONS[key];
      }

      // Set weapon name under the main label
      const weaponLabel = btn.querySelector('.rps-weapon-label');
      if (weaponLabel) {
        weaponLabel.textContent = weapon.id !== 'normal' ? weapon.name : '';
      }

      // Set border color based on weapon element
      btn.style.borderColor = weapon.color || '';
      if (weapon.glow && weapon.glow !== 'none') {
        btn.style.boxShadow = weapon.glow;
      } else {
        btn.style.boxShadow = '';
      }
    });
  }

  // ─── Cards ─────────────────────────────────────────────────────

  renderCards() {
    const container = this.elements.cardsHand;
    container.innerHTML = '';
    const p = this.game.player;

    if (p.cards.length === 0) {
      container.innerHTML = '<div class="cards-empty">No cards</div>';
      return;
    }

    p.cards.forEach((card, idx) => {
      const el = document.createElement('div');
      el.className = 'card-item';
      el.style.borderColor = RARITY_COLORS[card.rarity];
      el.innerHTML = `
        <span class="card-icon">${card.icon}</span>
        <span class="card-name">${card.name}</span>
      `;
      el.title = card.description;
      attachLongPress(el, () => this.detailPopup.buildCardDetail(card));
      el.addEventListener('click', () => {
        if (this.game.state !== STATE.PLAYER_TURN) return;
        this.audio.cardPlay();
        const result = this.game.playCard(idx);
        if (result) {
          this.renderCards();
          this.updatePlayerStats();
          this.updateEnemyHP();
          this.updateEnemyDef();
          this.updateEnemyStatus();
          this.renderEventLog(result.events);
          if (result.enemyDefeated) {
            this.elements.enemySprite.classList.add('enemy-death');
          }
        }
      });
      container.appendChild(el);
    });
  }

  // ─── Abilities ─────────────────────────────────────────────────

  renderAbilities() {
    const container = this.elements.abilitiesList;
    container.innerHTML = '';
    const p = this.game.player;

    if (p.abilities.length === 0) return;

    p.abilities.forEach(ability => {
      const el = document.createElement('span');
      el.className = 'ability-badge';
      el.textContent = ability.icon;
      el.title = `${ability.name}: ${ability.description}`;
      attachLongPress(el, () => this.detailPopup.buildAbilityDetail(ability, this.game.player));
      container.appendChild(el);
    });
  }

  // ─── Event Log ─────────────────────────────────────────────────

  renderEventLog(events) {
    const container = this.elements.eventLog;
    container.innerHTML = '';
    events.forEach(text => {
      const div = document.createElement('div');
      div.className = 'event-item';
      div.textContent = text;
      container.appendChild(div);
    });
  }

  // ─── RPS Button State ──────────────────────────────────────────

  setRPSEnabled(enabled) {
    const btns = [this.elements.btnRock, this.elements.btnPaper, this.elements.btnScissors];
    btns.forEach(btn => {
      btn.disabled = !enabled;
      btn.classList.toggle('disabled', !enabled);
    });
  }

  // ─── Auto-Continue ─────────────────────────────────────────────

  startAutoContinue(hasDrop) {
    this.clearAutoContinue();
    const delay = hasDrop
      ? GAME_CONFIG.AUTO_CONTINUE_DROP_DELAY
      : GAME_CONFIG.AUTO_CONTINUE_DELAY;
    this.autoContinueTimer = setTimeout(() => {
      this.autoContinueTimer = null;
      if (this.game.waitingForContinue) {
        this.hideDropOverlay();
        this.game.continue();
      }
    }, delay);
  }

  clearAutoContinue() {
    if (this.autoContinueTimer) {
      clearTimeout(this.autoContinueTimer);
      this.autoContinueTimer = null;
    }
  }

  // ─── Continue Hint ─────────────────────────────────────────────

  showContinueHint() {
    if (this.elements.continueHint) {
      this.elements.continueHint.textContent = 'Tap to skip';
      this.elements.continueHint.classList.remove('hidden');
      this.elements.continueHint.classList.add('pulse');
    }
  }

  hideContinueHint() {
    if (this.elements.continueHint) {
      this.elements.continueHint.classList.add('hidden');
      this.elements.continueHint.classList.remove('pulse');
    }
  }

  // ─── Battle Log ───────────────────────────────────────────────

  showBattleLog() {
    const overlay = this.elements.battleLogOverlay;
    const body = this.elements.battleLogBody;
    if (!overlay || !body) return;

    body.innerHTML = '';
    const history = this.game.battleHistory;

    if (history.length === 0) {
      body.innerHTML = '<div class="battle-log-empty">No rounds played yet.</div>';
    } else {
      history.forEach(entry => {
        const row = document.createElement('div');
        row.className = 'log-entry';

        const outcomeClass = entry.outcome;
        const outcomeLabel = entry.outcome.toUpperCase();

        let damageText = '';
        let damageClass = 'none';
        if (entry.bossPhaseImmune) {
          damageText = 'IMMUNE';
        } else if (entry.bossDodged) {
          damageText = 'DODGED';
        } else if (entry.outcome === 'win' || (entry.outcome === 'tie' && entry.playerDamage > 0)) {
          damageText = `-${entry.playerDamage}`;
          damageClass = 'dealt';
        } else if (entry.outcome === 'lose') {
          const totalTaken = entry.enemyDamage.hpDamage + entry.enemyDamage.shieldDamage;
          damageText = totalTaken > 0 ? `-${totalTaken}` : '0';
          damageClass = totalTaken > 0 ? 'taken' : 'none';
        } else {
          damageText = '0';
        }

        row.innerHTML = `
          <span class="log-round">${entry.round}</span>
          <span class="log-throws">
            ${RPS_ICONS[entry.playerChoice]}
            <span class="log-vs">vs</span>
            ${RPS_ICONS[entry.enemyChoice]}
          </span>
          <span class="log-outcome ${outcomeClass}">${outcomeLabel}</span>
          <span class="log-damage ${damageClass}">${damageText}</span>
        `;
        body.appendChild(row);
      });

      body.scrollTop = body.scrollHeight;
    }

    overlay.classList.remove('hidden');
  }

  hideBattleLog() {
    const overlay = this.elements.battleLogOverlay;
    if (overlay) overlay.classList.add('hidden');
  }

  // ─── Floating Damage Numbers ───────────────────────────────────

  showDamageFloat(text, cssClass) {
    const el = this.elements.damageFloat;
    if (!el) return;

    // Clear any previous animation
    if (this.damageFloatTimer) {
      clearTimeout(this.damageFloatTimer);
    }
    el.classList.remove('show', 'damage-enemy', 'damage-player');

    // Force reflow to restart animation
    void el.offsetWidth;

    el.textContent = text;
    el.classList.add(cssClass, 'show');

    this.damageFloatTimer = setTimeout(() => {
      el.classList.remove('show', 'damage-enemy', 'damage-player');
    }, 1200);
  }

  // ─── Drop Overlay (Loot Popup) ─────────────────────────────────

  showDropOverlay(drop) {
    const overlay = this.elements.dropOverlay;
    if (!overlay) return;

    // Get rarity color from DROP_CONFIG or RARITY_COLORS
    const rarityInfo = DROP_CONFIG.rarity[drop.rarity];
    const color = rarityInfo ? rarityInfo.color : RARITY_COLORS[drop.rarity] || '#a8a29e';
    const label = rarityInfo ? rarityInfo.label : drop.rarity;

    if (this.elements.dropIcon) {
      this.elements.dropIcon.textContent = drop.icon;
    }
    if (this.elements.dropName) {
      this.elements.dropName.textContent = drop.name;
      this.elements.dropName.style.color = color;
    }
    if (this.elements.dropDesc) {
      this.elements.dropDesc.textContent = drop.description;
    }
    if (this.elements.dropRarity) {
      this.elements.dropRarity.textContent = label;
      this.elements.dropRarity.style.color = color;
    }

    // Set glow based on rarity
    overlay.style.borderColor = color;
    overlay.style.boxShadow = `0 0 20px ${color}44, 0 0 40px ${color}22`;

    overlay.classList.remove('hidden');
    // Trigger entrance animation
    void overlay.offsetWidth;
    overlay.classList.add('drop-show');
  }

  hideDropOverlay() {
    const overlay = this.elements.dropOverlay;
    if (!overlay) return;
    overlay.classList.add('hidden');
    overlay.classList.remove('drop-show');
  }
}
