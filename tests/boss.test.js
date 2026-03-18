import { describe, it, expect } from './framework.js';
import { Enemy, createEnemyForFloor } from '../js/enemy.js';
import { ENEMY_TYPES, BOSS_ABILITIES, GAME_CONFIG, RPS } from '../js/constants.js';

// ─── Boss Creation ──────────────────────────────────────────────────

describe('Boss - Creation & Detection', () => {
  it('should create 20 floors of enemies', () => {
    for (let floor = 1; floor <= 20; floor++) {
      const enemy = createEnemyForFloor(floor);
      expect(enemy.alive).toBe(true);
      expect(enemy.hp).toBeGreaterThan(0);
    }
  });

  it('floor 5 skeleton is a boss', () => {
    const enemy = createEnemyForFloor(5);
    expect(enemy.name).toBe('Skeleton Knight');
    expect(enemy.isBoss).toBe(true);
  });

  it('floor 10 dragon is a boss', () => {
    const enemy = createEnemyForFloor(10);
    expect(enemy.name).toBe('Ancient Dragon');
    expect(enemy.isBoss).toBe(true);
  });

  it('floor 15 demon lord is a boss', () => {
    const enemy = createEnemyForFloor(15);
    expect(enemy.name).toBe('Demon Lord');
    expect(enemy.isBoss).toBe(true);
  });

  it('floor 20 chaos dragon is a boss', () => {
    const enemy = createEnemyForFloor(20);
    expect(enemy.name).toBe('Chaos Dragon');
    expect(enemy.isBoss).toBe(true);
  });

  it('non-boss floors should not have boss abilities', () => {
    const enemy = createEnemyForFloor(1);
    expect(enemy.isBoss).toBe(false);
    expect(enemy.bossAbilities).toHaveLength(0);
  });

  it('boss should load abilities from BOSS_ABILITIES config', () => {
    const enemy = createEnemyForFloor(5);
    expect(enemy.bossAbilities.length).toBeGreaterThan(0);
    expect(enemy.bossAbilityName).toBe('Bone Shield');
  });
});

// ─── Boss Dodge ──────────────────────────────────────────────────────

describe('Boss - Dodge', () => {
  it('should dodge when rng below chance', () => {
    const enemy = createEnemyForFloor(5); // 20% dodge
    const dodged = enemy.shouldDodge(() => 0.1); // below 0.2
    expect(dodged).toBe(true);
  });

  it('should not dodge when rng above chance', () => {
    const enemy = createEnemyForFloor(5);
    const dodged = enemy.shouldDodge(() => 0.5); // above 0.2
    expect(dodged).toBe(false);
  });

  it('non-boss should never dodge', () => {
    const enemy = createEnemyForFloor(1);
    const dodged = enemy.shouldDodge(() => 0.0);
    expect(dodged).toBe(false);
  });
});

// ─── Boss Enrage ─────────────────────────────────────────────────────

describe('Boss - Enrage', () => {
  it('should enrage when HP drops below threshold', () => {
    const enemy = createEnemyForFloor(5); // 50% threshold
    enemy.takeDamage(enemy.maxHp * 0.6); // drop to 40%
    const event = enemy.checkEnrage();
    expect(enemy.enraged).toBe(true);
    expect(event).not.toBeNull();
  });

  it('should not enrage when HP above threshold', () => {
    const enemy = createEnemyForFloor(5);
    enemy.takeDamage(1); // barely damaged
    const event = enemy.checkEnrage();
    expect(enemy.enraged).toBe(false);
    expect(event).toBeNull();
  });

  it('should not re-enrage once already enraged', () => {
    const enemy = createEnemyForFloor(5);
    enemy.takeDamage(enemy.maxHp * 0.6);
    enemy.checkEnrage();
    const event2 = enemy.checkEnrage();
    expect(event2).toBeNull();
  });

  it('should add enrage bonus damage', () => {
    const enemy = createEnemyForFloor(5);
    enemy.takeDamage(enemy.maxHp * 0.6);
    enemy.checkEnrage();
    const bonus = enemy.getBonusDamage();
    expect(bonus).toBeGreaterThan(0);
  });
});

// ─── Boss Counter-Attack ──────────────────────────────────────────────

describe('Boss - Counter-Attack', () => {
  it('dragon should have counter-attack bonus', () => {
    const enemy = createEnemyForFloor(10);
    const bonus = enemy.getBonusDamage();
    expect(bonus).toBe(5); // counterAttack.bonusDmg
  });

  it('skeleton without counter-attack has no bonus (unless enraged)', () => {
    const enemy = createEnemyForFloor(5);
    const bonus = enemy.getBonusDamage();
    expect(bonus).toBe(0);
  });
});

// ─── Boss Damage Shield ──────────────────────────────────────────────

describe('Boss - Damage Shield', () => {
  it('demon lord should have damage shield charges', () => {
    const enemy = createEnemyForFloor(15);
    expect(enemy.damageShieldCharges).toBe(3);
  });

  it('should reduce damage by 50%', () => {
    const enemy = createEnemyForFloor(15);
    const result = enemy.applyDamageShield(10);
    expect(result).toBe(5);
    expect(enemy.damageShieldCharges).toBe(2);
  });

  it('should not reduce when charges depleted', () => {
    const enemy = createEnemyForFloor(15);
    enemy.damageShieldCharges = 0;
    const result = enemy.applyDamageShield(10);
    expect(result).toBe(10);
  });
});

// ─── Boss Card Burn ──────────────────────────────────────────────────

describe('Boss - Card Burn', () => {
  it('should burn a card when rng below chance', () => {
    const enemy = createEnemyForFloor(15); // 30% card burn
    const fakePlayer = {
      cards: [{ name: 'Heal', icon: '❤️' }],
      removeCard(idx) { return this.cards.splice(idx, 1)[0]; },
    };
    const events = enemy.tryCardBurn(fakePlayer, () => 0.1); // below 0.3
    expect(events.length).toBeGreaterThan(0);
    expect(fakePlayer.cards).toHaveLength(0);
  });

  it('should not burn when rng above chance', () => {
    const enemy = createEnemyForFloor(15);
    const fakePlayer = {
      cards: [{ name: 'Heal', icon: '❤️' }],
      removeCard(idx) { return this.cards.splice(idx, 1)[0]; },
    };
    const events = enemy.tryCardBurn(fakePlayer, () => 0.9);
    expect(events).toHaveLength(0);
    expect(fakePlayer.cards).toHaveLength(1);
  });

  it('should not burn when player has no cards', () => {
    const enemy = createEnemyForFloor(15);
    const fakePlayer = {
      cards: [],
      removeCard() { return null; },
    };
    const events = enemy.tryCardBurn(fakePlayer, () => 0.1);
    expect(events).toHaveLength(0);
  });
});

// ─── Boss Phase Shift ────────────────────────────────────────────────

describe('Boss - Phase Shift', () => {
  it('chaos dragon should have phase shift', () => {
    const enemy = createEnemyForFloor(20);
    const phaseAbility = enemy.bossAbilities.find(a => a.id === 'phaseShift');
    expect(phaseAbility).not.toBeNull();
  });

  it('should activate immunity on interval rounds', () => {
    const enemy = createEnemyForFloor(20);
    // Phase shift interval = 4
    enemy.roundsPlayed = 4;
    const event = enemy.checkPhaseShift();
    expect(enemy.phaseShiftImmune).toBe(true);
    expect(event).not.toBeNull();
  });

  it('should not activate on non-interval rounds', () => {
    const enemy = createEnemyForFloor(20);
    enemy.roundsPlayed = 3;
    const event = enemy.checkPhaseShift();
    expect(enemy.phaseShiftImmune).toBe(false);
    expect(event).toBeNull();
  });
});

// ─── Boss Adaptive RPS ──────────────────────────────────────────────

describe('Boss - Adaptive RPS', () => {
  it('dragon should have rpsReads ability', () => {
    const enemy = createEnemyForFloor(10);
    const reads = enemy.bossAbilities.find(a => a.id === 'rpsReads');
    expect(reads).not.toBeNull();
  });

  it('should return null bias with less than 2 choices recorded', () => {
    const enemy = createEnemyForFloor(10);
    enemy.recordPlayerChoice(RPS.ROCK);
    const bias = enemy.getBossRPSBias();
    expect(bias).toBeNull();
  });

  it('should bias toward counter of most-played choice', () => {
    const enemy = createEnemyForFloor(10);
    // Player plays rock 3 times, paper once
    enemy.recordPlayerChoice(RPS.ROCK);
    enemy.recordPlayerChoice(RPS.ROCK);
    enemy.recordPlayerChoice(RPS.ROCK);
    enemy.recordPlayerChoice(RPS.PAPER);
    const bias = enemy.getBossRPSBias();
    // Most played = rock, counter = paper
    expect(bias).not.toBeNull();
    expect(bias.paper).toBe(0.5);
  });
});

// ─── Boss Post-Round Processing ──────────────────────────────────────

describe('Boss - Post-Round Processing', () => {
  it('processBossAbilities should record choice and check enrage', () => {
    const enemy = createEnemyForFloor(5);
    enemy.takeDamage(enemy.maxHp * 0.6);
    const events = enemy.processBossAbilities(RPS.ROCK);
    expect(enemy.roundsPlayed).toBe(1);
    expect(enemy.playerChoiceHistory).toHaveLength(1);
    // Should have enrage event
    expect(enemy.enraged).toBe(true);
  });

  it('non-boss processBossAbilities still works without errors', () => {
    const enemy = createEnemyForFloor(1);
    const events = enemy.processBossAbilities(RPS.ROCK);
    expect(events).toHaveLength(0);
  });
});

// ─── Endless Mode with New Enemies ──────────────────────────────────

describe('Endless Mode - 20 Floor Cycle', () => {
  it('floor 21 should cycle back to slime (scaled)', () => {
    const enemy = createEnemyForFloor(21);
    expect(enemy.name).toBe('Slime');
    expect(enemy.maxHp).toBeGreaterThan(15);
  });

  it('floor 40 should cycle to chaos dragon (scaled)', () => {
    const enemy = createEnemyForFloor(40);
    expect(enemy.name).toBe('Chaos Dragon');
    expect(enemy.maxHp).toBeGreaterThan(80);
    expect(enemy.isBoss).toBe(true);
  });
});
