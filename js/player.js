import { GAME_CONFIG, CARDS, EQUIPMENT_SLOTS } from './constants.js';
import { WEAPON_ELEMENTS } from './weapons.js';

export class Player {
  constructor() {
    this.reset();
  }

  reset(raceData, traitData) {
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
    this.sanctuaryDuration = 0;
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

    // Character creator: race & trait
    this.race = raceData?.id || 'human';
    this.raceName = raceData?.name || 'Human';
    this.trait = traitData?.id || null;
    this.traitName = traitData?.name || null;
    this.shopDiscount = 0;
    this.dodgeBonus = 0;

    // Equipment slots
    this.equipment = { helmet: null, armor: null, ring: null };

    // Apply race modifiers
    if (raceData?.modifiers) {
      this._applyModifiers(raceData.modifiers);
    }
    // Apply trait modifiers
    if (traitData?.modifiers) {
      this._applyModifiers(traitData.modifiers);
    }
  }

  _applyModifiers(mods) {
    if (mods.bonusDamage) this.bonusDamage += mods.bonusDamage;
    if (mods.bonusDefense) this.bonusDefense += mods.bonusDefense;
    if (mods.maxHpMod) {
      this.maxHp += mods.maxHpMod;
      this.hp += mods.maxHpMod;
    }
    if (mods.goldChanceBonus) this.goldChanceBonus += mods.goldChanceBonus;
    if (mods.shopDiscount) this.shopDiscount += mods.shopDiscount;
    if (mods.dodgeBonus) this.dodgeBonus += mods.dodgeBonus;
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

  // ─── Equipment ──────────────────────────────────────────────────

  equip(item) {
    if (!item || !item.slot) return null;
    const old = this.equipment[item.slot];
    if (old) this._removeEquipmentBonuses(old);
    this.equipment[item.slot] = item;
    this._applyEquipmentBonuses(item);
    return old;
  }

  unequip(slot) {
    const item = this.equipment[slot];
    if (!item) return null;
    this._removeEquipmentBonuses(item);
    this.equipment[slot] = null;
    return item;
  }

  _applyEquipmentBonuses(item) {
    if (!item?.bonuses) return;
    const b = item.bonuses;
    if (b.bonusDamage) this.bonusDamage += b.bonusDamage;
    if (b.bonusDefense) this.bonusDefense += b.bonusDefense;
    if (b.goldChanceBonus) this.goldChanceBonus += b.goldChanceBonus;
    if (b.dodgeBonus) this.dodgeBonus += b.dodgeBonus;
    if (b.maxHpBonus) {
      this.maxHp += b.maxHpBonus;
      this.hp += b.maxHpBonus;
    }
  }

  _removeEquipmentBonuses(item) {
    if (!item?.bonuses) return;
    const b = item.bonuses;
    if (b.bonusDamage) this.bonusDamage -= b.bonusDamage;
    if (b.bonusDefense) this.bonusDefense -= b.bonusDefense;
    if (b.goldChanceBonus) this.goldChanceBonus -= b.goldChanceBonus;
    if (b.dodgeBonus) this.dodgeBonus -= b.dodgeBonus;
    if (b.maxHpBonus) {
      this.maxHp -= b.maxHpBonus;
      this.hp = Math.min(this.hp, this.maxHp);
    }
  }

  getEquipmentBonus(key) {
    let total = 0;
    for (const slot of EQUIPMENT_SLOTS) {
      const item = this.equipment[slot];
      if (item?.bonuses?.[key]) total += item.bonuses[key];
    }
    return total;
  }
}
