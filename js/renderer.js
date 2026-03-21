import { STATE, RPS, RPS_ICONS, VARIANT, OUTCOME, RARITY_COLORS, GAME_CONFIG, EQUIPMENT_SLOTS } from './constants.js';
import { ENEMY_SPRITES, WEAPON_SPRITES, getBiomeForFloor, verifySpriteSheets, playerSprite } from './sprites.js';
import { SpriteAnimator } from './sprite-animator.js';
import { AnimationController } from './animation-controller.js';
import { AtmosphereSystem } from './atmosphere.js';
import { DROP_CONFIG } from './drops.js';
import { BIOME_SVGS } from './biomes.js';
import { DetailPopup, attachLongPress } from './detail-popup.js';
import { NODE_ICONS, getAvailableNodes, NODE_TYPE } from './dungeon-map.js';
import { renderCharacterCreator } from './character-creator.js';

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
    this.enemySpriteAnimator = null;
    this.playerSpriteAnimator = null;
    this.animationController = null;
    this.atmosphere = null;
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
    ['menu', 'battle', 'abilities', 'shop', 'map', 'camp', 'gameover', 'victory', 'settings', 'tutorial', 'character-select'].forEach(id => {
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
      playerSpriteContainer: document.getElementById('player-sprite'),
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
      if (!localStorage.getItem('tutorialSeen')) {
        this.showTutorial();
      } else {
        this.game.showCharacterSelect();
      }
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
            e.target.closest('.battle-log-overlay') ||
            e.target.closest('#equip-swap-overlay')) return;
        this.audio.click();
        this.clearAutoContinue();
        this.hideDropOverlay();
        this.game.continue();
        // Check if equipment swap is pending
        if (this.game.pendingEquipSwap) {
          const slot = this.game.pendingEquipSwap.slot;
          const current = this.game.player.equipment[slot];
          if (current) {
            this.showEquipSwapOverlay(current, this.game.pendingEquipSwap);
          }
        }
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
      this.game.showCharacterSelect();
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

    // Replay tutorial button in settings
    document.getElementById('btn-replay-tutorial').addEventListener('click', () => {
      this.audio.click();
      localStorage.removeItem('tutorialSeen');
      this.hideSettings();
      this.showTutorial();
    });

    // Tutorial next button
    document.getElementById('btn-tutorial-next').addEventListener('click', () => {
      this.audio.click();
      this.nextTutorialSlide();
    });

    // Floor badge → run progress
    document.getElementById('floor-text').addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.click();
      this.showRunProgress();
    });

    // Run progress close
    document.getElementById('btn-progress-close').addEventListener('click', () => {
      this.audio.click();
      this.hideRunProgress();
    });
    const progressOverlay = document.getElementById('run-progress-overlay');
    if (progressOverlay) {
      progressOverlay.addEventListener('click', (e) => {
        if (e.target === progressOverlay) { this.audio.click(); this.hideRunProgress(); }
      });
    }

    // Shop continue button
    document.getElementById('btn-shop-continue').addEventListener('click', () => {
      this.audio.click();
      this.game.skipShop();
    });

    // Camp buttons
    document.getElementById('btn-camp-rest').addEventListener('click', () => {
      this.audio.click();
      this.game.campRest();
    });
    document.getElementById('btn-camp-upgrade').addEventListener('click', () => {
      if (!this.game.player.cards.length) return;
      this.audio.click();
      this.showCampCardSelect('upgrade');
    });
    document.getElementById('btn-camp-remove').addEventListener('click', () => {
      if (!this.game.player.cards.length) return;
      this.audio.click();
      this.showCampCardSelect('remove');
    });

    // Equipment swap buttons
    document.getElementById('btn-equip-swap').addEventListener('click', () => {
      this.audio.click();
      this.hideEquipSwapOverlay();
      this.game.equipSwapAccept();
    });
    document.getElementById('btn-equip-keep').addEventListener('click', () => {
      this.audio.click();
      this.hideEquipSwapOverlay();
      this.game.equipSwapDecline();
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
    this.hideRunProgress();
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
        this.showScreen('abilities');
        this.renderAbilitySelect();
        break;

      case STATE.SHOP:
        this.showScreen('shop');
        this.renderShop();
        break;

      case STATE.MAP:
        this.showScreen('map');
        this.renderDungeonMap();
        break;

      case STATE.CAMP:
        this.showScreen('camp');
        this.renderCamp();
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

      case STATE.CHARACTER_SELECT:
        this.showScreen('character-select');
        this.renderCharacterSelect();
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
    if (this.atmosphere) {
      this.atmosphere.pause();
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
    // Play sprite sheet hit animation
    if (this.enemySpriteAnimator) {
      this.enemySpriteAnimator.play('hit').then(() => {
        if (this.game.enemy?.alive) this.enemySpriteAnimator.play('idle');
      });
    }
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
    // Sprite sheet damage animation handled by triggerHitFlash
  }

  // ─── Enemy Attack Lunge ──────────────────────────────────

  triggerEnemyAttack() {
    const sprite = this.elements.enemySprite;
    if (!sprite) return;
    sprite.classList.remove('enemy-attack');
    void sprite.offsetWidth;
    sprite.classList.add('enemy-attack');
    setTimeout(() => sprite.classList.remove('enemy-attack'), 450);
    // Play sprite sheet attack animation
    if (this.enemySpriteAnimator) {
      this.enemySpriteAnimator.play('attack').then(() => {
        if (this.game.enemy?.alive) this.enemySpriteAnimator.play('idle');
      });
    }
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
    // Also play sprite sheet idle if available
    if (this.enemySpriteAnimator) {
      this.enemySpriteAnimator.play('idle');
    }
  }

  stopIdleBreathing() {
    const sprite = this.elements.enemySprite;
    if (sprite) sprite.classList.remove('idle');
    if (this.enemySpriteAnimator) {
      this.enemySpriteAnimator.stop();
    }
  }

  // ─── Battle Rendering ──────────────────────────────────────────

  async renderBattleIntro() {
    const enemy = this.game.enemy;

    // Destroy previous sprite animators
    if (this.enemySpriteAnimator) {
      this.enemySpriteAnimator.destroy();
      this.enemySpriteAnimator = null;
    }

    // Set up enemy sprite — try sprite sheets first, fall back to legacy img
    const spriteConfig = ENEMY_SPRITES[enemy.id];
    const hasSheets = spriteConfig ? await verifySpriteSheets(enemy.id) : false;

    if (hasSheets && spriteConfig) {
      this.enemySpriteAnimator = new SpriteAnimator(this.elements.enemySprite, spriteConfig);
    } else {
      // Legacy: inject static <img>
      const legacyImg = spriteConfig ? spriteConfig.legacyImg : '';
      this.elements.enemySprite.innerHTML = legacyImg;
    }

    // Set up player sprite
    this.setupPlayerSprite();

    // Set biome background on enemy area
    this.updateEnemyAreaBg();
    this.elements.enemyName.textContent = enemy.name;
    this.elements.enemyName.className = 'enemy-name' +
      (enemy.isBoss ? ' boss' : enemy.isMiniBoss ? ' mini-boss' : '');

    this.updateEnemyHP();
    this.updateEnemyDef();
    this.updateEnemyStatus();
    this.updatePlayerStats();
    this.updateGold();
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

    // Initialize animation controller
    this.animationController = new AnimationController(
      this.enemySpriteAnimator,
      this.playerSpriteAnimator,
      this.elements.enemySprite,
      this.elements.playerSpriteContainer
    );

    // Set up atmosphere for current biome
    this.setupAtmosphere();

    // Boss ability bar
    this.updateBossAbilityBar();
  }

  setupPlayerSprite() {
    const container = this.elements.playerSpriteContainer;
    if (!container) return;

    if (this.playerSpriteAnimator) {
      this.playerSpriteAnimator.destroy();
      this.playerSpriteAnimator = null;
    }

    const raceId = this.game.player.race || 'human';
    const spriteConfig = playerSprite(raceId);

    // Try to load player sprite sheets
    const img = new Image();
    img.onload = () => {
      this.playerSpriteAnimator = new SpriteAnimator(container, spriteConfig);
      this.playerSpriteAnimator.play('idle');
    };
    img.onerror = () => {
      // Legacy fallback — show static player image
      container.innerHTML = spriteConfig.legacyImg;
    };
    img.src = spriteConfig.sheets.idle;
  }

  setupAtmosphere() {
    const battleScreen = this.screens.battle;
    if (!battleScreen) return;

    // Create atmosphere layer if it doesn't exist
    let atmosphereLayer = document.getElementById('atmosphere-layer');
    if (!atmosphereLayer) {
      atmosphereLayer = document.createElement('div');
      atmosphereLayer.id = 'atmosphere-layer';
      atmosphereLayer.className = 'atmosphere-layer';
      // Insert after biome-bg
      const biomeBg = document.getElementById('biome-bg');
      if (biomeBg) {
        biomeBg.after(atmosphereLayer);
      } else {
        battleScreen.insertBefore(atmosphereLayer, battleScreen.firstChild);
      }
    }

    if (!this.atmosphere) {
      this.atmosphere = new AtmosphereSystem(atmosphereLayer);
    }

    const biome = getBiomeForFloor(this.game.player.floor);
    this.atmosphere.setEnvironment(biome.className);
  }

  // ─── Player Animation Triggers ──────────────────────────────────

  triggerPlayerAttack() {
    const container = this.elements.playerSpriteContainer;
    if (!container) return;

    if (this.playerSpriteAnimator) {
      this.playerSpriteAnimator.play('attack').then(() => {
        this.playerSpriteAnimator.play('idle');
      });
    }

    container.classList.remove('player-attack');
    void container.offsetWidth;
    container.classList.add('player-attack');
    setTimeout(() => container.classList.remove('player-attack'), 500);
  }

  triggerPlayerHit() {
    const container = this.elements.playerSpriteContainer;
    if (!container) return;

    if (this.playerSpriteAnimator) {
      this.playerSpriteAnimator.play('hit').then(() => {
        this.playerSpriteAnimator.play('idle');
      });
    }

    container.classList.remove('player-hit');
    void container.offsetWidth;
    container.classList.add('player-hit');
    setTimeout(() => container.classList.remove('player-hit'), 300);
  }

  triggerPlayerDeath() {
    const container = this.elements.playerSpriteContainer;
    if (!container) return;

    if (this.playerSpriteAnimator) {
      this.playerSpriteAnimator.play('death');
    }

    container.classList.add('player-death');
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
    this.updateGold();
    this.updateEnemyHP();
    this.updateEnemyDef();
    this.updateEnemyStatus();
    this.updateWeaponButtons();
    this.renderCards();
    this.renderAbilities();
    this.renderEquipment();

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
        // Player attack animation + hit flash + damage squish on enemy
        this.triggerPlayerAttack();
        this.triggerHitFlash();
        this.triggerEnemyDamaged();
      }
    } else if (r.outcome === OUTCOME.LOSE) {
      if (r.playerDodged) {
        this.audio.lose();
        this.elements.vsText.textContent = 'DODGED!';
        this.elements.vsText.className = 'vs-text result-tie';
        this.elements.battleResult.textContent = 'Quick reflexes! You dodged the attack!';
        this.elements.battleResult.className = 'battle-result result-tie';
      } else {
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
          // Screen shake on player damage + enemy attack lunge + player hit
          this.triggerShake();
          this.triggerEnemyAttack();
          this.triggerPlayerHit();
          this.audio.damage();
        }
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
      // Play sprite sheet death animation
      if (this.enemySpriteAnimator) {
        this.enemySpriteAnimator.play('death');
      }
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
    const container = this.elements.abilityCards;
    container.innerHTML = '';

    this.game.abilityChoices.forEach((ability, idx) => {
      const card = document.createElement('div');
      card.className = 'ability-card';
      card.style.borderColor = RARITY_COLORS[ability.rarity];
      card.innerHTML = `
        <div class="ability-card-icon" style="width:40px;height:40px;overflow:hidden;margin:0 auto">${ability.icon}</div>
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

  // ─── Character Select Screen ──────────────────────────────────

  renderCharacterSelect() {
    const container = document.getElementById('cc-container');
    if (!container) return;

    renderCharacterCreator(container, ({ race, trait }) => {
      this.audio.click();
      this.game.startRun(race, trait);
    });
  }

  // ─── Shop Screen ──────────────────────────────────────────────

  renderShop() {
    const keeper = this.game.shopkeeper;
    const items = this.game.shopItems;
    const gold = this.game.player.gold;

    // Shopkeeper
    document.getElementById('shop-keeper-portrait').innerHTML =
      `<img src="${keeper.portrait}" alt="${keeper.name}">`;
    document.getElementById('shop-keeper-name').textContent = keeper.name;
    document.getElementById('shop-keeper-greeting').textContent =
      keeper.greetings[Math.floor(Math.random() * keeper.greetings.length)];

    // Gold
    document.getElementById('shop-gold-text').textContent = gold;

    // Items
    const container = document.getElementById('shop-items');
    container.innerHTML = '';
    items.forEach((item, idx) => {
      const el = document.createElement('div');
      const discount = this.game.player.shopDiscount || 0;
      const effectiveCost = Math.max(1, Math.floor(item.cost * (1 - discount)));
      const affordable = gold >= effectiveCost;
      el.className = 'shop-item' + (affordable ? '' : ' too-expensive');
      const costLabel = discount > 0
        ? `<s style="opacity:0.5">🪙 ${item.cost}</s> 🪙 ${effectiveCost}`
        : `🪙 ${effectiveCost}`;
      el.innerHTML = `
        <div class="shop-item-icon">${item.icon}</div>
        <div class="shop-item-info">
          <div class="shop-item-name">${item.name}</div>
          <div class="shop-item-desc">${item.description}</div>
        </div>
        <div class="shop-item-cost" data-cost="${effectiveCost}">${costLabel}</div>
      `;
      if (affordable) {
        el.addEventListener('click', () => {
          this.audio.click();
          const result = this.game.purchaseShopItem(idx);
          if (result) {
            // Re-render the entire shop to fix indices after splice
            this.renderShop();
          }
        });
      }
      container.appendChild(el);
    });
  }

  updateShopAffordability() {
    const gold = this.game.player.gold;
    const items = document.querySelectorAll('.shop-item:not(.purchased)');
    items.forEach(el => {
      const cost = parseInt(el.querySelector('.shop-item-cost')?.dataset.cost || '0');
      if (gold < cost) {
        el.classList.add('too-expensive');
      } else {
        el.classList.remove('too-expensive');
      }
    });
  }

  // ─── Gold Display ─────────────────────────────────────────────

  updateGold() {
    const el = document.getElementById('gold-text');
    if (el) el.innerHTML = '🪙 ' + this.game.player.gold;
  }

  renderGameOver() {
    const stats = this.game.player.getStats();
    const enemy = this.game.enemy;
    const carryover = Math.floor(this.game.player.gold * GAME_CONFIG.GOLD_CARRYOVER);
    const spriteConf = enemy ? ENEMY_SPRITES[enemy.id] : null;
    const enemySprite = spriteConf ? spriteConf.legacyImg : '';
    this.elements.gameoverFloor.textContent = `Floor ${stats.floor}`;
    this.elements.gameoverStats.innerHTML = `
      ${enemy ? `<div style="text-align:center;margin-bottom:0.4rem"><div style="width:48px;height:48px;margin:0 auto;overflow:hidden;border-radius:8px">${enemySprite}</div><div style="font-size:0.75rem;color:var(--text-dim)">Slain by ${enemy.name}</div></div>` : ''}
      <div class="stat-row"><span>Enemies Defeated</span><span>${stats.enemiesDefeated}</span></div>
      <div class="stat-row"><span>Rounds Won</span><span>${stats.roundsWon} / ${stats.roundsPlayed}</span></div>
      <div class="stat-row"><span>Damage Dealt</span><span style="color:var(--green)">${stats.totalDamageDealt}</span></div>
      <div class="stat-row"><span>Longest Streak</span><span>${stats.longestWinStreak}</span></div>
      <div class="stat-row"><span>Gold Earned</span><span style="color:var(--gold)">🪙 ${stats.goldEarned}</span></div>
      <div class="stat-row"><span>Gold Saved (50%)</span><span style="color:var(--gold)">🪙 ${carryover}</span></div>
    `;
  }

  renderVictory() {
    const stats = this.game.player.getStats();
    const winRate = stats.roundsPlayed > 0 ? Math.round((stats.roundsWon / stats.roundsPlayed) * 100) : 0;
    this.elements.victoryStats.innerHTML = `
      <div style="text-align:center;margin-bottom:0.4rem"><div style="width:48px;height:48px;margin:0 auto;overflow:hidden;border-radius:8px">${ENEMY_SPRITES['chaos_dragon']?.legacyImg || ''}</div><div style="font-size:0.75rem;color:var(--gold)">Chaos Dragon Defeated!</div></div>
      <div class="stat-row"><span>Enemies Defeated</span><span>${stats.enemiesDefeated}</span></div>
      <div class="stat-row"><span>Win Rate</span><span>${stats.roundsWon}/${stats.roundsPlayed} (${winRate}%)</span></div>
      <div class="stat-row"><span>Damage Dealt</span><span style="color:var(--green)">${stats.totalDamageDealt}</span></div>
      <div class="stat-row"><span>Damage Taken</span><span style="color:var(--red)">${stats.totalDamageTaken}</span></div>
      <div class="stat-row"><span>Longest Streak</span><span>${stats.longestWinStreak}</span></div>
      <div class="stat-row"><span>Gold Earned</span><span style="color:var(--gold)">🪙 ${stats.goldEarned}</span></div>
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
    this.elements.enemyHpBar.classList.remove('hp-high','hp-mid','hp-low');
    if (pct > 50) this.elements.enemyHpBar.classList.add('hp-high');
    else if (pct > 25) this.elements.enemyHpBar.classList.add('hp-mid');
    else this.elements.enemyHpBar.classList.add('hp-low');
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

    this.elements.playerHpBar.classList.remove('hp-high','hp-mid','hp-low');
    if (pct > 50) this.elements.playerHpBar.classList.add('hp-high');
    else if (pct > 25) this.elements.playerHpBar.classList.add('hp-mid');
    else this.elements.playerHpBar.classList.add('hp-low');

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

  updateEnemyAreaBg() {
    const enemy = this.game.enemy;
    if (!enemy) return;
    const enemyArea = document.querySelector('.enemy-area');
    if (!enemyArea) return;
    let bg = enemyArea.querySelector('.enemy-area-bg');
    if (!bg) {
      bg = document.createElement('div');
      bg.className = 'enemy-area-bg';
      enemyArea.insertBefore(bg, enemyArea.firstChild);
    }
    // Use per-enemy room background, fallback to biome
    const roomUrlJpg = `assets/room_${enemy.id}.jpg`;
    const roomUrlPng = `assets/room_${enemy.id}.png`;
    // Prefer jpg, fallback to png
    const testImg = new Image();
    testImg.onload = () => { bg.style.backgroundImage = `url('${roomUrlJpg}')`; };
    testImg.onerror = () => { bg.style.backgroundImage = `url('${roomUrlPng}')`; };
    testImg.src = roomUrlJpg;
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

      // Set weapon color via CSS custom property
      if (weapon.color) {
        btn.style.setProperty('--weapon-color', weapon.color);
      } else {
        btn.style.removeProperty('--weapon-color');
      }
      if (weapon.glow && weapon.glow !== 'none') {
        btn.style.setProperty('--weapon-glow', weapon.glow);
      } else {
        btn.style.removeProperty('--weapon-glow');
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
        <span class="card-icon" style="display:inline-block;width:24px;height:24px;overflow:hidden;flex-shrink:0">${card.icon}</span>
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

    // Render ability badges
    p.abilities.forEach(ability => {
      const el = document.createElement('span');
      el.className = 'ability-badge';
      el.style.cssText = 'display:inline-block;width:24px;height:24px;overflow:hidden;flex-shrink:0';
      el.innerHTML = ability.icon;
      el.title = `${ability.name}: ${ability.description}`;
      attachLongPress(el, () => this.detailPopup.buildAbilityDetail(ability, this.game.player));
      container.appendChild(el);
    });

    // Render shop buff badges (gold border to distinguish from abilities)
    p.shopBuffs.forEach(buff => {
      const el = document.createElement('span');
      el.className = 'ability-badge shop-buff';
      el.style.cssText = 'display:inline-block;width:24px;height:24px;overflow:hidden;flex-shrink:0;border:1px solid var(--gold);border-radius:4px';
      el.innerHTML = buff.icon;
      el.title = buff.name;
      container.appendChild(el);
    });
  }

  // ─── Equipment ─────────────────────────────────────────────────

  renderEquipment() {
    const p = this.game.player;
    for (const slot of EQUIPMENT_SLOTS) {
      const el = document.getElementById(`equip-${slot}`);
      if (!el) continue;
      const item = p.equipment[slot];
      const iconEl = el.querySelector('.equip-icon');
      // Remove all rarity classes
      el.classList.remove('equipped', 'rarity-common', 'rarity-uncommon', 'rarity-rare', 'rarity-epic');
      if (item) {
        iconEl.textContent = item.icon;
        el.classList.add('equipped', `rarity-${item.rarity}`);
        el.title = `${item.name}: ${item.description}`;
      } else {
        iconEl.textContent = '--';
        el.title = slot.charAt(0).toUpperCase() + slot.slice(1) + ' (empty)';
      }
    }
  }

  showEquipSwapOverlay(currentItem, newItem) {
    const overlay = document.getElementById('equip-swap-overlay');
    if (!overlay) return;
    document.getElementById('equip-swap-current-icon').textContent = currentItem.icon;
    document.getElementById('equip-swap-current-name').textContent = currentItem.name;
    document.getElementById('equip-swap-current-desc').textContent = currentItem.description;
    document.getElementById('equip-swap-new-icon').textContent = newItem.icon;
    document.getElementById('equip-swap-new-name').textContent = newItem.name;
    document.getElementById('equip-swap-new-desc').textContent = newItem.description;
    overlay.classList.remove('hidden');
    void overlay.offsetWidth;
    overlay.classList.add('drop-show');
  }

  hideEquipSwapOverlay() {
    const overlay = document.getElementById('equip-swap-overlay');
    if (!overlay) return;
    overlay.classList.add('hidden');
    overlay.classList.remove('drop-show');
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

  // ─── Dungeon Map Rendering ─────────────────────────────────────

  renderDungeonMap() {
    const map = this.game.dungeonMap;
    if (!map) return;
    const container = document.getElementById('dungeon-map');
    container.innerHTML = '';

    const available = getAvailableNodes(map, this.game.currentNodeId);
    const availableIds = available.map(n => n.id);

    // Create SVG for edges
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('map-edges');
    svg.setAttribute('viewBox', '0 0 340 420');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    container.appendChild(svg);

    // Act label
    const actNames = ['Dark Forest', 'Crystal Caves', 'Shadow Ruins', 'Dragon\'s Peak'];
    const actLabel = document.createElement('div');
    actLabel.className = 'map-act-label';
    actLabel.textContent = `Act ${map.actNumber}: ${actNames[map.actNumber - 1] || 'Unknown'}`;
    container.appendChild(actLabel);

    // Render floors top to bottom (boss at top, start at bottom)
    for (let f = 4; f >= 0; f--) {
      const row = document.createElement('div');
      row.className = 'map-floor-row';

      const nodes = map.floors[f];
      const spacing = 340 / (nodes.length + 1);

      nodes.forEach((node, i) => {
        const el = document.createElement('div');
        const x = spacing * (i + 1);

        let classes = 'map-node';
        if (node.visited) classes += ' visited';
        if (node.current) classes += ' current';
        if (node.type === NODE_TYPE.BOSS) classes += ' boss';
        if (availableIds.includes(node.id)) classes += ' available';
        else if (!node.visited && !node.current) classes += ' locked';

        el.className = classes;
        el.innerHTML = NODE_ICONS[node.type] || '?';
        el.dataset.nodeId = node.id;

        // Store position for edge drawing
        node._x = x;
        node._y = (4 - f) * 85 + 30; // Boss at top (y=30), start at bottom (y=370)

        // Node type labels
        const typeLabels = { monster: 'Monster Battle', camp: 'Rest Stop', shop: 'Shop', unknown: 'Unknown', gold_goblin: 'Rare Encounter', boss: 'BOSS', start: 'Entrance' };
        el.title = typeLabels[node.type] || node.type;

        if (availableIds.includes(node.id)) {
          el.addEventListener('click', () => {
            this.audio.click();
            this.game.selectMapNode(node.id);
          });
        }

        row.appendChild(el);
      });

      container.appendChild(row);
    }

    // Draw edges
    map.allNodes.forEach(node => {
      node.connections.forEach(targetId => {
        const target = map.allNodes.find(n => n.id === targetId);
        if (!target || !node._x || !target._x) return;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', node._x);
        line.setAttribute('y1', node._y);
        line.setAttribute('x2', target._x);
        line.setAttribute('y2', target._y);
        if (node.visited || node.current) line.classList.add('active');
        svg.appendChild(line);
      });
    });
  }

  // ─── Camp Rendering ───────────────────────────────────────────

  renderCamp() {
    // Reset card select
    const cardSelect = document.getElementById('camp-card-select');
    if (cardSelect) {
      cardSelect.classList.add('hidden');
      cardSelect.innerHTML = '';
    }
    // Update heal amount and show HP
    const p = this.game.player;
    const healAmount = Math.floor(p.maxHp * GAME_CONFIG.CAMP_HEAL_PERCENT);
    const hpPct = Math.round((p.hp / p.maxHp) * 100);
    document.getElementById('btn-camp-rest').querySelector('.camp-btn-desc').textContent = `Heal ${healAmount} HP`;

    // Show HP info in camp title area
    const title = document.querySelector('.camp-title');
    if (title) title.innerHTML = `🏕️ Rest Stop`;
    const desc = document.querySelector('.camp-desc');
    if (desc) desc.innerHTML = `HP: ${p.hp}/${p.maxHp} <span style="color:var(--text-dim)">(${hpPct}%)</span> &nbsp; 🪙 ${p.gold}`;

    // Disable upgrade/remove if no cards
    const upgradeBtn = document.getElementById('btn-camp-upgrade');
    const removeBtn = document.getElementById('btn-camp-remove');
    const hasCards = p.cards.length > 0;
    if (upgradeBtn) { upgradeBtn.classList.toggle('disabled', !hasCards); }
    if (removeBtn) { removeBtn.classList.toggle('disabled', !hasCards); }
  }

  showCampCardSelect(action) {
    const cardSelect = document.getElementById('camp-card-select');
    if (!cardSelect) return;
    const cards = this.game.player.cards;

    if (cards.length === 0) {
      cardSelect.innerHTML = '<div style="color:var(--text-dim);font-size:0.8rem">No cards in hand.</div>';
      cardSelect.classList.remove('hidden');
      return;
    }

    cardSelect.innerHTML = '';
    cards.forEach((card, idx) => {
      const el = document.createElement('div');
      el.className = 'camp-card-option';
      el.innerHTML = `<span style="display:inline-block;width:20px;height:20px;overflow:hidden">${card.icon}</span> ${card.name}`;
      el.addEventListener('click', () => {
        this.audio.click();
        if (action === 'upgrade') {
          this.game.campUpgradeCard(idx);
        } else {
          this.game.campRemoveCard(idx);
        }
      });
      cardSelect.appendChild(el);
    });
    cardSelect.classList.remove('hidden');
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
        // Check if equipment swap is pending
        if (this.game.pendingEquipSwap) {
          const slot = this.game.pendingEquipSwap.slot;
          const current = this.game.player.equipment[slot];
          if (current) {
            this.showEquipSwapOverlay(current, this.game.pendingEquipSwap);
          }
        }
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
        } else if (entry.playerDodged) {
          damageText = 'DODGED!';
          damageClass = 'none';
        } else if (entry.outcome === 'win' || (entry.outcome === 'tie' && entry.playerDamage > 0)) {
          damageText = `${entry.playerDamage}`;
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

  // ─── Tutorial ─────────────────────────────────────────────────

  showTutorial() {
    this.tutorialStep = 0;
    const imgIcon = (src) => `<div style="width:48px;height:48px;overflow:hidden;border-radius:8px;display:inline-block"><img src="${src}" style="width:100%;height:100%;object-fit:cover"></div>`;
    const slides = [
      { title: 'Choose Your Throw',
        icons: `${imgIcon('assets/weapon_rock.png')} ${imgIcon('assets/weapon_paper.png')} ${imgIcon('assets/weapon_scissors.png')}`,
        desc: 'Rock beats Scissors, Scissors beats Paper, Paper beats Rock.',
        sub: 'Tap a button to make your choice each round.' },
      { title: 'Win to Deal Damage',
        icons: `${imgIcon('assets/slime.jpg')} ⚔️ ${imgIcon('assets/player_hero.png')}`,
        desc: 'Win a round to damage the enemy. Lose and they hit you.',
        sub: 'Ties deal no damage. Watch the HP bars!' },
      { title: 'Cards & Abilities',
        icons: `${imgIcon('assets/card_fireball.png')} ${imgIcon('assets/ability_power_strike.png')} ${imgIcon('assets/card_shield.png')}`,
        desc: 'Defeat enemies to earn cards and abilities.',
        sub: 'Cards are one-time plays. Abilities are permanent. Long-press for details!' },
      { title: 'Explore the Dungeon',
        icons: '⚔️ 🏕️ 🪙 ❓ 💀',
        desc: 'Choose your path through branching dungeon floors.',
        sub: 'Fight monsters, rest at camps, shop for upgrades, or find rare encounters!' },
    ];
    this.tutorialSlides = slides;
    this.renderTutorialSlide();

    const screen = document.getElementById('screen-tutorial');
    screen.classList.remove('hidden');
    screen.classList.add('active');
  }

  renderTutorialSlide() {
    const slide = this.tutorialSlides[this.tutorialStep];
    const total = this.tutorialSlides.length;
    const container = document.getElementById('tutorial-slide');
    container.innerHTML = `
      <div class="tutorial-title">${slide.title}</div>
      <div class="tutorial-icons">${slide.icons}</div>
      <div class="tutorial-desc">${slide.desc}</div>
      <div class="tutorial-subdesc">${slide.sub}</div>
    `;
    // Dots
    const dots = document.getElementById('tutorial-dots');
    dots.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.className = 'tutorial-dot' + (i === this.tutorialStep ? ' active' : '');
      dots.appendChild(dot);
    }
    // Button text
    const btn = document.getElementById('btn-tutorial-next');
    if (this.tutorialStep === total - 1) {
      btn.innerHTML = '<span class="btn-icon">⚔️</span> Start!';
    } else {
      btn.innerHTML = '<span class="btn-icon">→</span> Next';
    }
  }

  nextTutorialSlide() {
    this.tutorialStep++;
    if (this.tutorialStep >= this.tutorialSlides.length) {
      this.hideTutorial();
      localStorage.setItem('tutorialSeen', '1');
      this.game.showCharacterSelect();
    } else {
      this.renderTutorialSlide();
    }
  }

  hideTutorial() {
    const screen = document.getElementById('screen-tutorial');
    if (screen) {
      screen.classList.remove('active');
      screen.classList.add('hidden');
    }
  }

  // ─── Run Progress ────────────────────────────────────────────

  showRunProgress() {
    const overlay = document.getElementById('run-progress-overlay');
    const body = document.getElementById('run-progress-body');
    if (!overlay || !body) return;

    const p = this.game.player;
    const maxFloor = 20;
    const floorPct = Math.min((p.floor / maxFloor) * 100, 100);
    const winRate = p.roundsPlayed > 0 ? Math.round((p.roundsWon / p.roundsPlayed) * 100) : 0;

    body.innerHTML = `
      <div class="progress-floor">
        <div class="progress-floor-label">Floor ${p.floor} / ${maxFloor}</div>
        <div class="progress-bar-track"><div class="progress-bar-fill" style="width:${floorPct}%"></div></div>
      </div>
      <div class="progress-divider"></div>
      <div class="progress-stat"><span class="progress-label">Enemies Defeated</span><span class="progress-value">${p.enemiesDefeated}</span></div>
      <div class="progress-stat"><span class="progress-label">Rounds Won</span><span class="progress-value">${p.roundsWon} / ${p.roundsPlayed} (${winRate}%)</span></div>
      <div class="progress-stat"><span class="progress-label">Damage Dealt</span><span class="progress-value" style="color:var(--green)">${p.totalDamageDealt}</span></div>
      <div class="progress-stat"><span class="progress-label">Damage Taken</span><span class="progress-value" style="color:var(--red)">${p.totalDamageTaken}</span></div>
      <div class="progress-divider"></div>
      <div class="progress-stat"><span class="progress-label">HP</span><span class="progress-value">${p.hp} / ${p.maxHp}</span></div>
      <div class="progress-stat"><span class="progress-label">Defense</span><span class="progress-value">${p.totalDefense}</span></div>
      <div class="progress-stat"><span class="progress-label">Attack</span><span class="progress-value">${p.totalDamage}</span></div>
      <div class="progress-divider"></div>
      <div class="progress-stat"><span class="progress-label">Abilities</span><span class="progress-value">${p.abilities.length}</span></div>
      <div class="progress-stat"><span class="progress-label">Cards in Hand</span><span class="progress-value">${p.cards.length}</span></div>
      <div class="progress-stat"><span class="progress-label">Best Streak</span><span class="progress-value">${p.totalWinStreak}</span></div>
    `;

    overlay.classList.remove('hidden');
  }

  hideRunProgress() {
    const overlay = document.getElementById('run-progress-overlay');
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
      this.elements.dropIcon.innerHTML = drop.icon;
      this.elements.dropIcon.style.cssText = 'width:48px;height:48px;overflow:hidden;margin:0.2rem auto';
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
