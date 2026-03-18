import { describe, it, expect } from './framework.js';
import { Enemy, createEnemyForFloor } from '../js/enemy.js';
import { ENEMY_TYPES, GAME_CONFIG } from '../js/constants.js';

describe('Enemy - Creation', () => {
  it('should create enemy with correct stats from template', () => {
    const template = ENEMY_TYPES[0]; // Slime
    const enemy = new Enemy(template);
    expect(enemy.name).toBe('Slime');
    expect(enemy.hp).toBe(15);
    expect(enemy.maxHp).toBe(15);
    expect(enemy.damage).toBe(2);
    expect(enemy.defense).toBe(0);
  });

  it('should be alive when created', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]);
    expect(enemy.alive).toBe(true);
  });

  it('should have full HP percentage', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]);
    expect(enemy.hpPercent).toBe(1);
  });

  it('should mark boss correctly', () => {
    const dragon = ENEMY_TYPES.find(e => e.id === 'dragon');
    const enemy = new Enemy(dragon);
    expect(enemy.isBoss).toBe(true);
  });

  it('should mark skeleton as boss', () => {
    const skeleton = ENEMY_TYPES.find(e => e.id === 'skeleton');
    const enemy = new Enemy(skeleton);
    expect(enemy.isBoss).toBe(true);
  });
});

describe('Enemy - Damage', () => {
  it('should take damage correctly', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]);
    enemy.takeDamage(5);
    expect(enemy.hp).toBe(10);
  });

  it('should not go below 0 HP', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]);
    enemy.takeDamage(999);
    expect(enemy.hp).toBe(0);
    expect(enemy.alive).toBe(false);
  });

  it('should return actual damage dealt', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]); // 15 HP
    const actual = enemy.takeDamage(10);
    expect(actual).toBe(10);
  });

  it('should clamp actual damage to remaining HP', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]); // 15 HP
    enemy.takeDamage(10);
    const actual = enemy.takeDamage(10); // only 5 HP left
    expect(actual).toBe(5);
  });

  it('should update HP percentage', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]); // 15 HP
    enemy.takeDamage(3);
    expect(enemy.hpPercent).toBe(12 / 15);
  });
});

describe('Enemy - Poison', () => {
  it('should apply poison effect', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]);
    enemy.addPoison(3, 3);
    expect(enemy.poison).toBe(3);
    expect(enemy.poisonDuration).toBe(3);
  });

  it('should deal poison damage each tick', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]); // 15 HP
    enemy.addPoison(3, 2);
    const dmg1 = enemy.applyPoison();
    expect(dmg1).toBe(3);
    expect(enemy.hp).toBe(12);
    expect(enemy.poisonDuration).toBe(1);
  });

  it('should clear poison after duration expires', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]);
    enemy.addPoison(3, 1);
    enemy.applyPoison();
    expect(enemy.poisonDuration).toBe(0);
    expect(enemy.poison).toBe(0);
    const dmg = enemy.applyPoison();
    expect(dmg).toBe(0);
  });

  it('should deal no poison damage when not poisoned', () => {
    const enemy = new Enemy(ENEMY_TYPES[0]);
    expect(enemy.applyPoison()).toBe(0);
  });
});

describe('Enemy - Scaling', () => {
  it('should scale stats for endless mode', () => {
    const template = ENEMY_TYPES[0]; // Slime: 15 HP, 2 DMG, 0 DEF
    const scaling = 10; // 1 full cycle
    const enemy = new Enemy(template, scaling);
    // scale = 1 + 10 * 0.15 = 2.5
    expect(enemy.maxHp).toBe(Math.floor(15 * 2.5));
    expect(enemy.damage).toBe(Math.floor(2 * 2.5));
  });
});

describe('createEnemyForFloor', () => {
  it('should create correct enemy for floor 1', () => {
    const enemy = createEnemyForFloor(1);
    expect(enemy.name).toBe('Slime');
  });

  it('should create correct enemy for floor 10', () => {
    const enemy = createEnemyForFloor(10);
    expect(enemy.name).toBe('Ancient Dragon');
    expect(enemy.isBoss).toBe(true);
  });

  it('should create wraith for floor 11', () => {
    const enemy = createEnemyForFloor(11);
    expect(enemy.name).toBe('Wraith');
  });

  it('should create scaled enemy for floor 21 (endless)', () => {
    const enemy = createEnemyForFloor(21);
    expect(enemy.name).toBe('Slime'); // cycles back
    expect(enemy.maxHp).toBeGreaterThan(15); // scaled up
  });

  it('should create each floor 1-20 enemy', () => {
    for (let floor = 1; floor <= 20; floor++) {
      const enemy = createEnemyForFloor(floor);
      expect(enemy.alive).toBe(true);
      expect(enemy.hp).toBeGreaterThan(0);
    }
  });
});
