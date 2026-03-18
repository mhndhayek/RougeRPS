import { describe, it, expect } from './framework.js';
import { Player } from '../js/player.js';
import { GAME_CONFIG, ABILITIES, CARDS } from '../js/constants.js';

describe('Player - Initialization', () => {
  it('should start with correct HP', () => {
    const p = new Player();
    expect(p.hp).toBe(GAME_CONFIG.PLAYER_START_HP);
    expect(p.maxHp).toBe(GAME_CONFIG.PLAYER_MAX_HP);
  });

  it('should start with correct base damage', () => {
    const p = new Player();
    expect(p.baseDamage).toBe(GAME_CONFIG.PLAYER_BASE_DAMAGE);
  });

  it('should start with no abilities or cards', () => {
    const p = new Player();
    expect(p.abilities).toHaveLength(0);
    expect(p.cards).toHaveLength(0);
  });

  it('should start on floor 1', () => {
    const p = new Player();
    expect(p.floor).toBe(1);
  });

  it('should be alive at start', () => {
    const p = new Player();
    expect(p.alive).toBe(true);
  });
});

describe('Player - Damage & Healing', () => {
  it('should take HP damage', () => {
    const p = new Player();
    p.takeDamage(10, 0);
    expect(p.hp).toBe(50);
  });

  it('should take shield damage', () => {
    const p = new Player();
    p.shield = 5;
    p.takeDamage(0, 3);
    expect(p.shield).toBe(2);
    expect(p.hp).toBe(GAME_CONFIG.PLAYER_START_HP);
  });

  it('should not go below 0 HP', () => {
    const p = new Player();
    p.takeDamage(999, 0);
    expect(p.hp).toBe(0);
    expect(p.alive).toBe(false);
  });

  it('should heal without exceeding max HP', () => {
    const p = new Player();
    p.hp = 30;
    const healed = p.heal(10);
    expect(p.hp).toBe(40);
    expect(healed).toBe(10);
  });

  it('should cap healing at max HP', () => {
    const p = new Player();
    p.hp = 58;
    const healed = p.heal(10);
    expect(p.hp).toBe(60);
    expect(healed).toBe(2);
  });

  it('should add shield', () => {
    const p = new Player();
    p.addShield(5);
    expect(p.shield).toBe(5);
    p.addShield(3);
    expect(p.shield).toBe(8);
  });

  it('should track total damage taken', () => {
    const p = new Player();
    p.takeDamage(5, 3);
    expect(p.totalDamageTaken).toBe(8);
  });
});

describe('Player - Abilities', () => {
  it('should add an ability', () => {
    const p = new Player();
    const ability = ABILITIES.find(a => a.id === 'power_strike');
    p.addAbility(ability);
    expect(p.abilities).toHaveLength(1);
    expect(p.hasAbility('power_strike')).toBe(true);
  });

  it('should apply stat-based ability effects', () => {
    const p = new Player();
    const ability = ABILITIES.find(a => a.id === 'power_strike');
    p.addAbility(ability);
    expect(p.bonusDamage).toBe(3);
    expect(p.totalDamage).toBe(GAME_CONFIG.PLAYER_BASE_DAMAGE + 3);
  });

  it('should apply defense ability', () => {
    const p = new Player();
    const ability = ABILITIES.find(a => a.id === 'iron_skin');
    p.addAbility(ability);
    expect(p.bonusDefense).toBe(3);
    expect(p.totalDefense).toBe(3);
  });

  it('should apply gold chance bonus', () => {
    const p = new Player();
    const ability = ABILITIES.find(a => a.id === 'gold_fever');
    p.addAbility(ability);
    expect(p.goldChance).toBe(GAME_CONFIG.GOLD_BASE_CHANCE + 0.15);
  });

  it('should return false for missing ability', () => {
    const p = new Player();
    expect(p.hasAbility('nonexistent')).toBe(false);
  });
});

describe('Player - Cards', () => {
  it('should add a card', () => {
    const p = new Player();
    const card = { ...CARDS[0] };
    expect(p.addCard(card)).toBe(true);
    expect(p.cards).toHaveLength(1);
  });

  it('should not exceed max cards', () => {
    const p = new Player();
    for (let i = 0; i < GAME_CONFIG.MAX_CARDS_IN_HAND; i++) {
      p.addCard({ ...CARDS[0] });
    }
    expect(p.addCard({ ...CARDS[0] })).toBe(false);
    expect(p.cards).toHaveLength(GAME_CONFIG.MAX_CARDS_IN_HAND);
  });

  it('should remove a card by index', () => {
    const p = new Player();
    p.addCard({ ...CARDS[0] });
    p.addCard({ ...CARDS[1] });
    const removed = p.removeCard(0);
    expect(removed).not.toBeNull();
    expect(p.cards).toHaveLength(1);
  });

  it('should return null for invalid card index', () => {
    const p = new Player();
    expect(p.removeCard(5)).toBeNull();
  });

  it('should add a random card', () => {
    const p = new Player();
    const card = p.addRandomCard(() => 0);
    expect(card).not.toBeNull();
    expect(p.cards).toHaveLength(1);
  });

  it('should not add random card when hand is full', () => {
    const p = new Player();
    for (let i = 0; i < GAME_CONFIG.MAX_CARDS_IN_HAND; i++) {
      p.addCard({ ...CARDS[0] });
    }
    expect(p.addRandomCard()).toBeNull();
  });
});

describe('Player - Win Streak', () => {
  it('should track win streak', () => {
    const p = new Player();
    p.recordWin();
    p.recordWin();
    p.recordWin();
    expect(p.winStreak).toBe(3);
    expect(p.totalWinStreak).toBe(3);
  });

  it('should reset streak on loss', () => {
    const p = new Player();
    p.recordWin();
    p.recordWin();
    p.recordLoss();
    expect(p.winStreak).toBe(0);
    expect(p.totalWinStreak).toBe(2);
  });

  it('should preserve best streak', () => {
    const p = new Player();
    p.recordWin();
    p.recordWin();
    p.recordWin();
    p.recordLoss();
    p.recordWin();
    expect(p.winStreak).toBe(1);
    expect(p.totalWinStreak).toBe(3);
  });
});

describe('Player - Reset', () => {
  it('should fully reset player state', () => {
    const p = new Player();
    p.hp = 10;
    p.shield = 5;
    p.floor = 7;
    p.addAbility(ABILITIES[0]);
    p.addCard({ ...CARDS[0] });
    p.reset();
    expect(p.hp).toBe(GAME_CONFIG.PLAYER_START_HP);
    expect(p.shield).toBe(0);
    expect(p.floor).toBe(1);
    expect(p.abilities).toHaveLength(0);
    expect(p.cards).toHaveLength(0);
  });
});

describe('Player - Stats', () => {
  it('should return stats object', () => {
    const p = new Player();
    p.recordRound();
    p.recordWin();
    const stats = p.getStats();
    expect(stats.roundsPlayed).toBe(1);
    expect(stats.roundsWon).toBe(1);
    expect(stats.floor).toBe(1);
  });
});
