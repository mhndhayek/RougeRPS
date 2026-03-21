import { ENEMY_TYPES, SPECIAL_ENEMIES, GAME_CONFIG, BOSS_ABILITIES, RPS } from './constants.js';

export class Enemy {
  constructor(template, floorScaling = 0) {
    this.id = template.id;
    this.name = template.name;
    this.emoji = template.emoji;
    this.description = template.description;
    this.isBoss = template.isBoss || false;
    this.isMiniBoss = template.isMiniBoss || false;

    // Scale stats for endless mode (floors beyond MAX_FLOOR)
    const scale = 1 + floorScaling * GAME_CONFIG.ENDLESS_SCALE_FACTOR;
    this.maxHp = Math.floor(template.hp * scale);
    this.hp = this.maxHp;
    this.damage = Math.floor(template.damage * scale);
    this.defense = Math.floor(template.defense * scale);

    // Status effects
    this.poison = 0;
    this.poisonDuration = 0;
    this.inferno = 0;
    this.infernoDuration = 0;
    this.damageCurseMultiplier = 1;
    this.damageCurseDuration = 0;

    // Boss ability system
    this.bossAbilities = [];
    this.bossAbilityName = '';
    this.roundsPlayed = 0;
    this.damageShieldCharges = 0;
    this.enraged = false;
    this.phaseShiftImmune = false;
    this.playerChoiceHistory = [];

    // Load boss abilities if applicable
    if (this.isBoss && BOSS_ABILITIES[this.id]) {
      const config = BOSS_ABILITIES[this.id];
      this.bossAbilityName = config.name;
      this.bossAbilities = [...config.abilities];
      // Initialize damage shield charges
      const shieldAbility = this.bossAbilities.find(a => a.id === 'damageShield');
      if (shieldAbility) {
        this.damageShieldCharges = shieldAbility.charges;
      }
    }
  }

  get alive() {
    return this.hp > 0;
  }

  get hpPercent() {
    return this.hp / this.maxHp;
  }

  takeDamage(amount) {
    const actual = Math.min(this.hp, amount);
    this.hp = Math.max(0, this.hp - amount);
    return actual;
  }

  applyPoison() {
    if (this.poisonDuration > 0) {
      const dmg = this.takeDamage(this.poison);
      this.poisonDuration--;
      if (this.poisonDuration <= 0) {
        this.poison = 0;
      }
      return dmg;
    }
    return 0;
  }

  addPoison(damage, duration) {
    this.poison = damage;
    this.poisonDuration = duration;
  }

  addInferno(damage, duration) {
    this.inferno = damage;
    this.infernoDuration = duration;
  }

  applyInferno() {
    if (this.infernoDuration > 0) {
      const dmg = this.takeDamage(this.inferno);
      this.infernoDuration--;
      if (this.infernoDuration <= 0) {
        this.inferno = 0;
      }
      return dmg;
    }
    return 0;
  }

  addDamageCurse(multiplier, duration) {
    this.damageCurseMultiplier = multiplier;
    this.damageCurseDuration = duration;
  }

  tickDamageCurse() {
    if (this.damageCurseDuration > 0) {
      this.damageCurseDuration--;
      if (this.damageCurseDuration <= 0) {
        this.damageCurseMultiplier = 1;
      }
    }
  }

  // ─── Boss Ability Methods ──────────────────────────────────────────

  /**
   * Check if boss dodges the player's attack.
   * Returns true if dodged.
   */
  shouldDodge(rng = Math.random) {
    const dodgeAbility = this.bossAbilities.find(a => a.id === 'dodge');
    if (!dodgeAbility) return false;
    return rng() < dodgeAbility.chance;
  }

  /**
   * Calculate bonus damage from counter-attack + enrage.
   */
  getBonusDamage() {
    let bonus = 0;
    const counter = this.bossAbilities.find(a => a.id === 'counterAttack');
    if (counter) bonus += counter.bonusDmg;

    if (this.enraged) {
      const enrage = this.bossAbilities.find(a => a.id === 'enrage');
      if (enrage) bonus += enrage.bonusDmg;
    }
    return bonus;
  }

  /**
   * Apply damage shield: reduces incoming damage by 50% for first N hits.
   * Returns the modified damage amount.
   */
  applyDamageShield(damage) {
    if (this.damageShieldCharges > 0) {
      this.damageShieldCharges--;
      return Math.floor(damage * 0.5);
    }
    return damage;
  }

  /**
   * Check and activate enrage if HP below threshold.
   * Returns event string if enrage just activated, null otherwise.
   */
  checkEnrage() {
    if (this.enraged) return null;
    const enrage = this.bossAbilities.find(a => a.id === 'enrage');
    if (!enrage) return null;
    if (this.hpPercent <= enrage.threshold) {
      this.enraged = true;
      return `🔥 ${this.name} is ENRAGED! +${enrage.bonusDmg} damage!`;
    }
    return null;
  }

  /**
   * Try to burn a random card from the player's hand.
   * Returns array of event strings.
   */
  tryCardBurn(player, rng = Math.random) {
    const burnAbility = this.bossAbilities.find(a => a.id === 'cardBurn');
    if (!burnAbility) return [];
    if (player.cards.length === 0) return [];
    if (rng() >= burnAbility.chance) return [];

    const idx = Math.floor(rng() * player.cards.length);
    const card = player.removeCard(idx);
    if (card) {
      return [`🃏 ${this.name} burned your ${card.name} card!`];
    }
    return [];
  }

  /**
   * Check phase shift immunity (every N rounds, immune for 1 round).
   * Call AFTER incrementing roundsPlayed.
   * Returns event string if phase shift activates, null otherwise.
   */
  checkPhaseShift() {
    const phase = this.bossAbilities.find(a => a.id === 'phaseShift');
    if (!phase) return null;
    // Activate on every Nth round (1-indexed)
    if (this.roundsPlayed > 0 && this.roundsPlayed % phase.interval === 0) {
      this.phaseShiftImmune = true;
      return `💠 ${this.name} shifts between dimensions!`;
    }
    this.phaseShiftImmune = false;
    return null;
  }

  /**
   * Record player's choice for adaptive RPS reads.
   */
  recordPlayerChoice(choice) {
    this.playerChoiceHistory.push(choice);
    // Keep last 5 choices
    if (this.playerChoiceHistory.length > 5) {
      this.playerChoiceHistory.shift();
    }
  }

  /**
   * Get RPS bias based on player history (adaptive pattern).
   * Returns a bias object { rock, paper, scissors } or null.
   */
  getBossRPSBias() {
    const reads = this.bossAbilities.find(a => a.id === 'rpsReads');
    if (!reads || this.playerChoiceHistory.length < 2) return null;

    // Count player's choices
    const counts = { rock: 0, paper: 0, scissors: 0 };
    this.playerChoiceHistory.forEach(c => counts[c]++);
    const total = this.playerChoiceHistory.length;

    // Find the most played choice and bias toward its counter
    const most = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
    const counterMap = { rock: RPS.PAPER, paper: RPS.SCISSORS, scissors: RPS.ROCK };
    const counter = counterMap[most];

    // 50% toward counter, 25% each for others
    const bias = { rock: 0.25, paper: 0.25, scissors: 0.25 };
    bias[counter] = 0.5;
    return bias;
  }

  /**
   * Process boss abilities after each round.
   * Call after damage calculation.
   * Returns array of event strings.
   */
  processBossAbilities(playerChoice) {
    const events = [];
    this.roundsPlayed++;

    // Record choice for adaptive RPS
    this.recordPlayerChoice(playerChoice);

    // Check enrage
    const enrageEvent = this.checkEnrage();
    if (enrageEvent) events.push(enrageEvent);

    // Check phase shift for NEXT round
    const phaseEvent = this.checkPhaseShift();
    if (phaseEvent) events.push(phaseEvent);

    return events;
  }
}

/**
 * Create an enemy for the given floor.
 * Floors 1-20 use predefined enemies.
 * Floors 21+ cycle through enemies with scaling.
 */
export function createEnemyForFloor(floor) {
  if (floor <= GAME_CONFIG.MAX_FLOOR) {
    const template = ENEMY_TYPES.find(e => e.floor === floor);
    return new Enemy(template, 0);
  }
  // Endless mode: cycle through enemies with scaling
  const cycle = Math.floor((floor - 1) / GAME_CONFIG.MAX_FLOOR);
  const index = (floor - 1) % GAME_CONFIG.MAX_FLOOR;
  const template = ENEMY_TYPES[index];
  return new Enemy(template, cycle * GAME_CONFIG.MAX_FLOOR);
}

export function createSpecialEnemy(enemyId) {
  const template = SPECIAL_ENEMIES[enemyId];
  if (!template) return createEnemyForFloor(1); // fallback
  return new Enemy(template, 0);
}
