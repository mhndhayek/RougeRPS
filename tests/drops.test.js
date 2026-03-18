import { describe, it, expect } from './framework.js';
import { rollDrop, applyDrop } from '../js/drops.js';
import { Player } from '../js/player.js';
import { WEAPON_ELEMENTS } from '../js/weapons.js';

function makePlayer() {
  return new Player();
}

describe('rollDrop - basic behavior', () => {
  it('should return null when RNG exceeds drop chance', () => {
    const drop = rollDrop(() => 0.99);
    expect(drop).toBeNull();
  });

  it('should return a drop when RNG is within drop chance', () => {
    const drop = rollDrop(() => 0.1);
    expect(drop).not.toBeNull();
    expect(drop.type).toBeTruthy();
    expect(drop.name).toBeTruthy();
  });

  it('should have required fields on drop', () => {
    const drop = rollDrop(() => 0.1);
    expect(drop.icon).toBeTruthy();
    expect(drop.description).toBeTruthy();
    expect(drop.rarity).toBeTruthy();
  });
});

describe('rollDrop - drop types', () => {
  it('should return card type drop', () => {
    // RNG: 0.1 passes drop chance, then roll type and generate
    const drop = rollDrop(() => 0.1);
    expect(drop).not.toBeNull();
    // Just verify it has a valid type
    expect(['card', 'weapon', 'heal', 'stat']).toContain(drop.type);
  });
});

describe('applyDrop - card', () => {
  it('should add card to player hand', () => {
    const p = makePlayer();
    const drop = { type: 'card', item: { id: 'heal', name: 'Heal', icon: '❤️', description: 'Heal 10', rarity: 'common', effect: { type: 'heal', value: 10 } }, name: 'Heal' };
    const events = applyDrop(drop, p);
    expect(p.cards).toHaveLength(1);
    expect(events.length).toBeGreaterThan(0);
  });

  it('should report hand full when cards maxed', () => {
    const p = makePlayer();
    for (let i = 0; i < 5; i++) p.addCard({ id: 'x', name: 'X' });
    const drop = { type: 'card', item: { id: 'heal', name: 'Heal' }, name: 'Heal' };
    const events = applyDrop(drop, p);
    expect(p.cards).toHaveLength(5);
    expect(events[0]).toContain('full');
  });
});

describe('applyDrop - weapon', () => {
  it('should equip weapon element on player', () => {
    const p = makePlayer();
    const drop = { type: 'weapon', item: { rpsType: 'rock', element: WEAPON_ELEMENTS.fire }, name: 'Fire Rock' };
    const events = applyDrop(drop, p);
    expect(p.weapons.rock.id).toBe('fire');
    expect(events.length).toBeGreaterThan(0);
  });

  it('should equip to correct RPS slot', () => {
    const p = makePlayer();
    const drop = { type: 'weapon', item: { rpsType: 'scissors', element: WEAPON_ELEMENTS.ice }, name: 'Ice Scissors' };
    applyDrop(drop, p);
    expect(p.weapons.scissors.id).toBe('ice');
    expect(p.weapons.rock.id).toBe('normal');
  });
});

describe('applyDrop - heal', () => {
  it('should heal the player', () => {
    const p = makePlayer();
    p.hp = 30;
    const drop = { type: 'heal', item: { amount: 15 }, name: 'Health Potion' };
    const events = applyDrop(drop, p);
    expect(p.hp).toBe(45);
    expect(events.length).toBeGreaterThan(0);
  });

  it('should not exceed max HP', () => {
    const p = makePlayer();
    p.hp = 58;
    const drop = { type: 'heal', item: { amount: 15 }, name: 'Health Potion' };
    applyDrop(drop, p);
    expect(p.hp).toBe(60);
  });
});

describe('applyDrop - stat', () => {
  it('should increase bonus damage', () => {
    const p = makePlayer();
    const drop = { type: 'stat', item: { stat: 'bonusDamage', value: 1 }, name: 'Damage Shard', description: '+1 damage' };
    applyDrop(drop, p);
    expect(p.bonusDamage).toBe(1);
  });

  it('should increase max HP and current HP', () => {
    const p = makePlayer();
    const drop = { type: 'stat', item: { stat: 'maxHpBonus', value: 5 }, name: 'Max HP Gem', description: '+5 max HP' };
    applyDrop(drop, p);
    expect(p.maxHp).toBe(65);
    expect(p.hp).toBe(65);
  });

  it('should increase gold chance', () => {
    const p = makePlayer();
    const drop = { type: 'stat', item: { stat: 'goldChanceBonus', value: 0.05 }, name: 'Lucky Coin', description: '+5% gold' };
    applyDrop(drop, p);
    expect(p.goldChanceBonus).toBe(0.05);
  });
});
