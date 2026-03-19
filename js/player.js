import { GAME_CONFIG, CARDS } from './constants.js';
import { WEAPON_ELEMENTS } from './weapons.js';

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.hp = GAME_CONFIG.PLAYER_START_HP;
    this.maxHp = GAME_CONFIG.PLAYER_MAX_HP;
    this.baseDamage = GAME_CONFIG.PLAYER_BASE_DAMAGE;
    this.defense = 0;
    this.shield = 0;
    this.abilities = [];
    this.cards = [];
    this.floor = 1;
    this.enemiesDefeated = 0;
    this.totalDamageDealt = 0;
    this.totalDamageTaken = 0;
    this.roundsPlayed = 0;
    this.roundsWon = 0;
    this.winStreak = 0;
    this.totalWinStreak = 0;
    this.secondWindUsed = false;
    this.scavengerCounter = 0;
    // Cumulative stat bonuses from abilities
    this.bonusDamage = 0;
    this.bonusDefense = 0;
    this.goldChanceBonus = 0;
    // Gold economy
    this.gold = parseInt(localStorage.getItem('carryoverGold') || '0');
    this.goldEarned = 0;
    // Track purchased shop buffs for display
    this.shopBuffs = [];
    // Weapon variants per RPS type
    this.weapons = {
      rock: WEAPON_ELEMENTS.normal,
      paper: WEAPON_ELEMENTS.normal,
      scissors: WEAPON_ELEMENTS.normal,
    };
  }

  get alive() {
    return this.hp > 0;
  }

  get totalDefense() {
    return this.defense + this.bonusDefense;
  }

  get totalDamage() {
    return this.baseDamage + this.bonusDamage;
  }

  get goldChance() {
    return GAME_CONFIG.GOLD_BASE_CHANCE + this.goldChanceBonus;
  }

  takeDamage(hpDamage, shieldDamage) {
    this.shield = Math.max(0, this.shield - shieldDamage);
    this.hp = Math.max(0, this.hp - hpDamage);
    this.totalDamageTaken += hpDamage + shieldDamage;
  }

  heal(amount) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    return this.hp - before;
  }

  addShield(amount) {
    this.shield += amount;
  }

  addAbility(ability) {
    this.abilities.push(ability);
    // Apply stat-based abilities immediately
    if (ability.effect.stat) {
      this[ability.effect.stat] = (this[ability.effect.stat] || 0) + ability.effect.value;
    }
  }

  hasAbility(abilityId) {
    return this.abilities.some(a => a.id === abilityId);
  }

  addCard(card) {
    if (this.cards.length < GAME_CONFIG.MAX_CARDS_IN_HAND) {
      this.cards.push({ ...card });
      return true;
    }
    return false;
  }

  addRandomCard(rng = Math.random) {
    if (this.cards.length >= GAME_CONFIG.MAX_CARDS_IN_HAND) return null;
    const idx = Math.floor(rng() * CARDS.length);
    const card = { ...CARDS[idx] };
    this.cards.push(card);
    return card;
  }

  removeCard(index) {
    if (index >= 0 && index < this.cards.length) {
      return this.cards.splice(index, 1)[0];
    }
    return null;
  }

  recordWin() {
    this.roundsWon++;
    this.winStreak++;
    if (this.winStreak > this.totalWinStreak) {
      this.totalWinStreak = this.winStreak;
    }
  }

  recordLoss() {
    this.winStreak = 0;
  }

  addGold(amount) {
    this.gold += amount;
    this.goldEarned += amount;
  }

  spendGold(amount) {
    if (this.gold >= amount) {
      this.gold -= amount;
      return true;
    }
    return false;
  }

  recordRound() {
    this.roundsPlayed++;
  }

  getStats() {
    return {
      floor: this.floor,
      enemiesDefeated: this.enemiesDefeated,
      totalDamageDealt: this.totalDamageDealt,
      totalDamageTaken: this.totalDamageTaken,
      roundsPlayed: this.roundsPlayed,
      roundsWon: this.roundsWon,
      longestWinStreak: this.totalWinStreak,
      abilitiesCollected: this.abilities.length,
      goldEarned: this.goldEarned,
    };
  }
}
