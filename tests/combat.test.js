import { describe, it, expect } from './framework.js';
import { resolveRPS, getEnemyChoice, rollVariant, calculatePlayerDamage, calculateEnemyDamage } from '../js/combat.js';
import { RPS, OUTCOME, VARIANT } from '../js/constants.js';

describe('resolveRPS', () => {
  it('should return TIE for same choices', () => {
    expect(resolveRPS(RPS.ROCK, RPS.ROCK)).toBe(OUTCOME.TIE);
    expect(resolveRPS(RPS.PAPER, RPS.PAPER)).toBe(OUTCOME.TIE);
    expect(resolveRPS(RPS.SCISSORS, RPS.SCISSORS)).toBe(OUTCOME.TIE);
  });

  it('should return WIN when rock beats scissors', () => {
    expect(resolveRPS(RPS.ROCK, RPS.SCISSORS)).toBe(OUTCOME.WIN);
  });

  it('should return WIN when paper beats rock', () => {
    expect(resolveRPS(RPS.PAPER, RPS.ROCK)).toBe(OUTCOME.WIN);
  });

  it('should return WIN when scissors beats paper', () => {
    expect(resolveRPS(RPS.SCISSORS, RPS.PAPER)).toBe(OUTCOME.WIN);
  });

  it('should return LOSE when rock loses to paper', () => {
    expect(resolveRPS(RPS.ROCK, RPS.PAPER)).toBe(OUTCOME.LOSE);
  });

  it('should return LOSE when paper loses to scissors', () => {
    expect(resolveRPS(RPS.PAPER, RPS.SCISSORS)).toBe(OUTCOME.LOSE);
  });

  it('should return LOSE when scissors loses to rock', () => {
    expect(resolveRPS(RPS.SCISSORS, RPS.ROCK)).toBe(OUTCOME.LOSE);
  });
});

describe('getEnemyChoice', () => {
  it('should return a valid RPS choice', () => {
    const choice = getEnemyChoice();
    expect([RPS.ROCK, RPS.PAPER, RPS.SCISSORS].includes(choice)).toBe(true);
  });

  it('should use deterministic RNG when provided', () => {
    const rng = () => 0.0; // always returns 0 → first choice (rock)
    expect(getEnemyChoice(null, rng)).toBe(RPS.ROCK);
  });

  it('should use bias when provided', () => {
    // RNG returns 0.05, bias says rock is 100%
    const bias = { rock: 1.0, paper: 0, scissors: 0 };
    expect(getEnemyChoice(bias, () => 0.5)).toBe(RPS.ROCK);
  });

  it('should respect bias weights', () => {
    const bias = { rock: 0, paper: 0, scissors: 1.0 };
    expect(getEnemyChoice(bias, () => 0.5)).toBe(RPS.SCISSORS);
  });
});

describe('rollVariant', () => {
  it('should return NORMAL for high roll', () => {
    expect(rollVariant(0.1, 0.03, () => 0.9)).toBe(VARIANT.NORMAL);
  });

  it('should return DIAMOND for very low roll', () => {
    expect(rollVariant(0.1, 0.03, () => 0.01)).toBe(VARIANT.DIAMOND);
  });

  it('should return GOLD for medium-low roll', () => {
    expect(rollVariant(0.1, 0.03, () => 0.05)).toBe(VARIANT.GOLD);
  });

  it('should return NORMAL when RNG is above thresholds', () => {
    expect(rollVariant(0.1, 0.03, () => 0.5)).toBe(VARIANT.NORMAL);
  });
});

describe('calculatePlayerDamage', () => {
  it('should deal base damage with normal variant', () => {
    const dmg = calculatePlayerDamage({ baseDamage: 5, variant: VARIANT.NORMAL, enemyDefense: 0 });
    expect(dmg).toBe(5);
  });

  it('should add gold bonus damage', () => {
    const dmg = calculatePlayerDamage({ baseDamage: 5, variant: VARIANT.GOLD, enemyDefense: 0 });
    expect(dmg).toBe(10); // 5 base + 5 gold
  });

  it('should add diamond bonus damage', () => {
    const dmg = calculatePlayerDamage({ baseDamage: 5, variant: VARIANT.DIAMOND, enemyDefense: 0 });
    expect(dmg).toBe(15); // 5 base + 10 diamond
  });

  it('should subtract enemy defense', () => {
    const dmg = calculatePlayerDamage({ baseDamage: 5, variant: VARIANT.NORMAL, enemyDefense: 3 });
    expect(dmg).toBe(2);
  });

  it('should enforce minimum 1 damage', () => {
    const dmg = calculatePlayerDamage({ baseDamage: 5, variant: VARIANT.NORMAL, enemyDefense: 100 });
    expect(dmg).toBe(1);
  });

  it('should apply bonus damage modifier', () => {
    const dmg = calculatePlayerDamage({
      baseDamage: 5,
      variant: VARIANT.NORMAL,
      enemyDefense: 0,
      modifiers: { bonusDamage: 3 },
    });
    expect(dmg).toBe(8);
  });

  it('should apply damage multiplier', () => {
    const dmg = calculatePlayerDamage({
      baseDamage: 5,
      variant: VARIANT.NORMAL,
      enemyDefense: 0,
      modifiers: { damageMultiplier: 2 },
    });
    expect(dmg).toBe(10);
  });

  it('should ignore defense when modifier set', () => {
    const dmg = calculatePlayerDamage({
      baseDamage: 5,
      variant: VARIANT.NORMAL,
      enemyDefense: 10,
      modifiers: { ignoreDefense: true },
    });
    expect(dmg).toBe(5);
  });

  it('should apply armor pierce', () => {
    const dmg = calculatePlayerDamage({
      baseDamage: 10,
      variant: VARIANT.NORMAL,
      enemyDefense: 10,
      modifiers: { armorPierce: 0.5 },
    });
    expect(dmg).toBe(5); // 10 - floor(10 * 0.5) = 5
  });

  it('should stack multiple modifiers', () => {
    const dmg = calculatePlayerDamage({
      baseDamage: 5,
      variant: VARIANT.GOLD,
      enemyDefense: 3,
      modifiers: { bonusDamage: 2, executeBonus: 5 },
    });
    // (5 + 5gold + 2bonus + 5execute) = 17 - 3def = 14
    expect(dmg).toBe(14);
  });
});

describe('calculateEnemyDamage', () => {
  it('should deal raw damage with no defense or shield', () => {
    const result = calculateEnemyDamage({ enemyDamage: 5, playerDefense: 0, playerShield: 0 });
    expect(result.hpDamage).toBe(5);
    expect(result.shieldDamage).toBe(0);
  });

  it('should subtract player defense', () => {
    const result = calculateEnemyDamage({ enemyDamage: 8, playerDefense: 3, playerShield: 0 });
    expect(result.hpDamage).toBe(5);
  });

  it('should absorb damage with shield first', () => {
    const result = calculateEnemyDamage({ enemyDamage: 8, playerDefense: 0, playerShield: 5 });
    expect(result.shieldDamage).toBe(5);
    expect(result.hpDamage).toBe(3);
  });

  it('should not overflow shield absorption', () => {
    const result = calculateEnemyDamage({ enemyDamage: 3, playerDefense: 0, playerShield: 10 });
    expect(result.shieldDamage).toBe(3);
    expect(result.hpDamage).toBe(0);
  });

  it('should deal 0 damage when blocked', () => {
    const result = calculateEnemyDamage({ enemyDamage: 10, playerDefense: 0, playerShield: 0, modifiers: { blocked: true } });
    expect(result.hpDamage).toBe(0);
    expect(result.totalDamage).toBe(0);
  });

  it('should deal 0 damage when evaded', () => {
    const result = calculateEnemyDamage({ enemyDamage: 10, playerDefense: 0, playerShield: 0, modifiers: { evaded: true } });
    expect(result.totalDamage).toBe(0);
  });

  it('should deal 0 damage when deflected', () => {
    const result = calculateEnemyDamage({ enemyDamage: 10, playerDefense: 0, playerShield: 0, modifiers: { deflected: true } });
    expect(result.totalDamage).toBe(0);
  });

  it('should not deal negative damage', () => {
    const result = calculateEnemyDamage({ enemyDamage: 3, playerDefense: 10, playerShield: 0 });
    expect(result.hpDamage).toBe(0);
    expect(result.totalDamage).toBe(0);
  });
});
