import { describe, it, expect } from './framework.js';
import { getAbilityChoices, buildPlayerModifiers, buildEnemyModifiers, applyPostRoundEffects } from '../js/abilities.js';
import { Player } from '../js/player.js';
import { Enemy } from '../js/enemy.js';
import { ABILITIES, ENEMY_TYPES } from '../js/constants.js';

function makeEnemy(overrides = {}) {
  return new Enemy({ ...ENEMY_TYPES[0], ...overrides });
}

describe('getAbilityChoices', () => {
  it('should return 3 choices by default', () => {
    const choices = getAbilityChoices([]);
    expect(choices).toHaveLength(3);
  });

  it('should not include owned abilities', () => {
    const choices = getAbilityChoices(['power_strike', 'iron_skin']);
    const ids = choices.map(a => a.id);
    expect(ids.includes('power_strike')).toBe(false);
    expect(ids.includes('iron_skin')).toBe(false);
  });

  it('should return fewer choices if pool is exhausted', () => {
    const allIds = ABILITIES.map(a => a.id);
    const almostAll = allIds.slice(0, -1);
    const choices = getAbilityChoices(almostAll, 3);
    expect(choices).toHaveLength(1);
  });

  it('should return empty array if all abilities owned', () => {
    const allIds = ABILITIES.map(a => a.id);
    const choices = getAbilityChoices(allIds);
    expect(choices).toHaveLength(0);
  });

  it('should use deterministic RNG', () => {
    const choices1 = getAbilityChoices([], 3, () => 0.1);
    const choices2 = getAbilityChoices([], 3, () => 0.1);
    expect(choices1.map(a => a.id)).toEqual(choices2.map(a => a.id));
  });
});

describe('buildPlayerModifiers - Critical Hit', () => {
  it('should apply crit when RNG is below chance', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'critical_hit'));
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win', () => 0.1);
    expect(mods.damageMultiplier).toBe(2);
  });

  it('should not apply crit when RNG is above chance', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'critical_hit'));
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win', () => 0.9);
    expect(mods.damageMultiplier).toBe(1);
  });
});

describe('buildPlayerModifiers - Armor Pierce', () => {
  it('should set armor pierce value', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'armor_pierce'));
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win');
    expect(mods.armorPierce).toBe(0.5);
  });
});

describe('buildPlayerModifiers - Combo Master', () => {
  it('should add combo bonus based on win streak', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'combo_master'));
    p.winStreak = 5;
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win');
    expect(mods.comboBonus).toBe(5);
  });
});

describe('buildPlayerModifiers - Berserker', () => {
  it('should add berserker bonus based on missing HP', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'berserker'));
    p.hp = 25; // missing 35 HP (maxHp=60)
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win');
    expect(mods.berserkerBonus).toBe(3); // floor(35/10)
  });

  it('should give 0 bonus at full HP', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'berserker'));
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win');
    expect(mods.berserkerBonus).toBe(0);
  });
});

describe('buildPlayerModifiers - Execute', () => {
  it('should add execute bonus when enemy is low HP', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'execute'));
    const enemy = makeEnemy();
    enemy.hp = 2; // below 25%
    const mods = buildPlayerModifiers(p, enemy, 'win');
    expect(mods.executeBonus).toBe(10);
  });

  it('should not add execute bonus when enemy HP is high', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'execute'));
    const enemy = makeEnemy();
    const mods = buildPlayerModifiers(p, enemy, 'win');
    expect(mods.executeBonus).toBe(0);
  });
});

describe('buildPlayerModifiers - Momentum', () => {
  it('should ignore defense at 3+ win streak', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'momentum'));
    p.winStreak = 3;
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win');
    expect(mods.ignoreDefense).toBe(true);
  });

  it('should not ignore defense below streak', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'momentum'));
    p.winStreak = 2;
    const mods = buildPlayerModifiers(p, makeEnemy(), 'win');
    expect(mods.ignoreDefense).toBe(false);
  });
});

describe('buildEnemyModifiers', () => {
  it('should trigger block master with low RNG', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'block_master'));
    const mods = buildEnemyModifiers(p, () => 0.1);
    expect(mods.blocked).toBe(true);
  });

  it('should not trigger block master with high RNG', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'block_master'));
    const mods = buildEnemyModifiers(p, () => 0.9);
    expect(mods.blocked).toBe(false);
  });

  it('should set thorns damage', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'thorns'));
    const mods = buildEnemyModifiers(p);
    expect(mods.thornsDamage).toBe(3);
  });
});

describe('applyPostRoundEffects', () => {
  it('should heal with regeneration on win', () => {
    const p = new Player();
    p.hp = 40;
    p.addAbility(ABILITIES.find(a => a.id === 'regeneration'));
    const events = applyPostRoundEffects(p, 'win', false);
    expect(p.hp).toBe(42);
    expect(events.length).toBeGreaterThan(0);
  });

  it('should add shield with shield wall on win', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'shield_wall'));
    applyPostRoundEffects(p, 'win', false);
    expect(p.shield).toBe(3);
  });

  it('should not apply win effects on loss', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'regeneration'));
    p.hp = 40;
    applyPostRoundEffects(p, 'lose', false);
    expect(p.hp).toBe(40);
  });

  it('should record win on win', () => {
    const p = new Player();
    applyPostRoundEffects(p, 'win', false);
    expect(p.winStreak).toBe(1);
    expect(p.roundsWon).toBe(1);
  });

  it('should reset streak on loss', () => {
    const p = new Player();
    p.winStreak = 3;
    applyPostRoundEffects(p, 'lose', false);
    expect(p.winStreak).toBe(0);
  });

  it('should increment scavenger counter on win', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'scavenger'));
    applyPostRoundEffects(p, 'win', false, () => 0);
    expect(p.scavengerCounter).toBe(1);
  });

  it('should grant card at scavenger interval', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'scavenger'));
    applyPostRoundEffects(p, 'win', false, () => 0);
    applyPostRoundEffects(p, 'win', false, () => 0);
    expect(p.cards.length).toBeGreaterThanOrEqual(1);
  });

  it('should grant card from collector on gold variant win', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'collector'));
    applyPostRoundEffects(p, 'win', true, () => 0);
    expect(p.cards).toHaveLength(1);
  });

  it('should not grant card from collector on normal variant', () => {
    const p = new Player();
    p.addAbility(ABILITIES.find(a => a.id === 'collector'));
    applyPostRoundEffects(p, 'win', false, () => 0);
    expect(p.cards).toHaveLength(0);
  });
});
