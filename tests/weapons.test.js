import { describe, it, expect } from './framework.js';
import { WEAPON_ELEMENTS, applyWeaponEffect, getRandomWeaponElement } from '../js/weapons.js';
import { Player } from '../js/player.js';
import { Enemy } from '../js/enemy.js';
import { ENEMY_TYPES } from '../js/constants.js';

function makePlayer() {
  return new Player();
}

function makeEnemy() {
  return new Enemy(ENEMY_TYPES[0]);
}

describe('WEAPON_ELEMENTS', () => {
  it('should have 5 elements', () => {
    expect(Object.keys(WEAPON_ELEMENTS)).toHaveLength(5);
  });

  it('should include normal with 0 bonus damage', () => {
    expect(WEAPON_ELEMENTS.normal.bonusDamage).toBe(0);
    expect(WEAPON_ELEMENTS.normal.onHit).toBeNull();
  });

  it('should have fire with +2 bonus damage', () => {
    expect(WEAPON_ELEMENTS.fire.bonusDamage).toBe(2);
    expect(WEAPON_ELEMENTS.fire.onHit.type).toBe('burn');
  });

  it('should have ice with shield gain on hit', () => {
    expect(WEAPON_ELEMENTS.ice.bonusDamage).toBe(1);
    expect(WEAPON_ELEMENTS.ice.onHit.type).toBe('freeze');
    expect(WEAPON_ELEMENTS.ice.onHit.shieldGain).toBe(3);
  });

  it('should have thunder with double chance', () => {
    expect(WEAPON_ELEMENTS.thunder.onHit.type).toBe('shock');
    expect(WEAPON_ELEMENTS.thunder.onHit.doubleChance).toBe(0.3);
  });

  it('should have shadow with double strike', () => {
    expect(WEAPON_ELEMENTS.shadow.bonusDamage).toBe(3);
    expect(WEAPON_ELEMENTS.shadow.onHit.type).toBe('shadow');
  });
});

describe('applyWeaponEffect - normal', () => {
  it('should return no extra damage for normal weapon', () => {
    const result = applyWeaponEffect(WEAPON_ELEMENTS.normal, makeEnemy(), makePlayer());
    expect(result.extraDamage).toBe(0);
    expect(result.events).toHaveLength(0);
    expect(result.shieldGain).toBe(0);
  });
});

describe('applyWeaponEffect - fire (burn)', () => {
  it('should apply burn poison to enemy', () => {
    const enemy = makeEnemy();
    const result = applyWeaponEffect(WEAPON_ELEMENTS.fire, enemy, makePlayer());
    expect(enemy.poison).toBe(2);
    expect(enemy.poisonDuration).toBe(2);
    expect(result.events.length).toBeGreaterThan(0);
  });
});

describe('applyWeaponEffect - ice (freeze)', () => {
  it('should grant shield to player', () => {
    const player = makePlayer();
    const result = applyWeaponEffect(WEAPON_ELEMENTS.ice, makeEnemy(), player);
    expect(player.shield).toBe(3);
    expect(result.shieldGain).toBe(3);
    expect(result.events.length).toBeGreaterThan(0);
  });
});

describe('applyWeaponEffect - thunder (shock)', () => {
  it('should deal double damage when RNG triggers', () => {
    const player = makePlayer();
    const result = applyWeaponEffect(WEAPON_ELEMENTS.thunder, makeEnemy(), player, () => 0.1);
    expect(result.extraDamage).toBe(player.totalDamage);
  });

  it('should deal no extra damage when RNG does not trigger', () => {
    const result = applyWeaponEffect(WEAPON_ELEMENTS.thunder, makeEnemy(), makePlayer(), () => 0.9);
    expect(result.extraDamage).toBe(0);
  });
});

describe('applyWeaponEffect - shadow', () => {
  it('should deal extra hit when RNG triggers', () => {
    const player = makePlayer();
    const result = applyWeaponEffect(WEAPON_ELEMENTS.shadow, makeEnemy(), player, () => 0.1);
    expect(result.extraDamage).toBe(Math.floor(player.totalDamage * 0.5));
  });

  it('should deal no extra damage when RNG does not trigger', () => {
    const result = applyWeaponEffect(WEAPON_ELEMENTS.shadow, makeEnemy(), makePlayer(), () => 0.9);
    expect(result.extraDamage).toBe(0);
  });
});

describe('getRandomWeaponElement', () => {
  it('should return a non-normal element', () => {
    const elem = getRandomWeaponElement(() => 0);
    expect(elem.id).not.toBe('normal');
  });

  it('should return a valid weapon element', () => {
    const elem = getRandomWeaponElement();
    expect(elem.id).toBeTruthy();
    expect(elem.name).toBeTruthy();
  });
});

describe('Player - Weapons', () => {
  it('should start with normal weapons', () => {
    const p = makePlayer();
    expect(p.weapons.rock.id).toBe('normal');
    expect(p.weapons.paper.id).toBe('normal');
    expect(p.weapons.scissors.id).toBe('normal');
  });

  it('should allow equipping weapon elements', () => {
    const p = makePlayer();
    p.weapons.rock = WEAPON_ELEMENTS.fire;
    expect(p.weapons.rock.id).toBe('fire');
    expect(p.weapons.rock.bonusDamage).toBe(2);
  });

  it('should reset weapons on player reset', () => {
    const p = makePlayer();
    p.weapons.rock = WEAPON_ELEMENTS.shadow;
    p.reset();
    expect(p.weapons.rock.id).toBe('normal');
  });
});
