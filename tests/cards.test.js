import { describe, it, expect } from './framework.js';
import { applyCard, getRandomCard, dealStartingCards } from '../js/cards.js';
import { Player } from '../js/player.js';
import { Enemy } from '../js/enemy.js';
import { CARDS, ABILITIES, ENEMY_TYPES } from '../js/constants.js';

function makePlayer() {
  return new Player();
}

function makeEnemy() {
  return new Enemy(ENEMY_TYPES[0]);
}

function findCard(id) {
  return { ...CARDS.find(c => c.id === id) };
}

describe('applyCard - Pierce', () => {
  it('should set ignoreDefense modifier', () => {
    const result = applyCard(findCard('pierce'), makePlayer(), makeEnemy());
    expect(result.modifiers.ignoreDefense).toBe(true);
  });

  it('should produce an event message', () => {
    const result = applyCard(findCard('pierce'), makePlayer(), makeEnemy());
    expect(result.events.length).toBeGreaterThan(0);
  });
});

describe('applyCard - Shield', () => {
  it('should add shield to player', () => {
    const p = makePlayer();
    applyCard(findCard('shield'), p, makeEnemy());
    expect(p.shield).toBe(10);
  });
});

describe('applyCard - Heal', () => {
  it('should heal player HP', () => {
    const p = makePlayer();
    p.hp = 30;
    applyCard(findCard('heal'), p, makeEnemy());
    expect(p.hp).toBe(42);
  });

  it('should not exceed max HP', () => {
    const p = makePlayer();
    p.hp = 58;
    applyCard(findCard('heal'), p, makeEnemy());
    expect(p.hp).toBe(60);
  });
});

describe('applyCard - Power', () => {
  it('should set damage multiplier to 2', () => {
    const result = applyCard(findCard('power'), makePlayer(), makeEnemy());
    expect(result.modifiers.damageMultiplier).toBe(2);
  });
});

describe('applyCard - Predict', () => {
  it('should set _predict modifier', () => {
    const result = applyCard(findCard('predict'), makePlayer(), makeEnemy());
    expect(result.modifiers._predict).toBe(true);
  });
});

describe('applyCard - Mirror', () => {
  it('should set _mirror modifier', () => {
    const result = applyCard(findCard('mirror'), makePlayer(), makeEnemy());
    expect(result.modifiers._mirror).toBe(true);
  });
});

describe('applyCard - Poison', () => {
  it('should apply poison to enemy', () => {
    const enemy = makeEnemy();
    applyCard(findCard('poison'), makePlayer(), enemy);
    expect(enemy.poison).toBe(3);
    expect(enemy.poisonDuration).toBe(3);
  });
});

describe('applyCard - Steal', () => {
  it('should set _steal modifier', () => {
    const result = applyCard(findCard('steal'), makePlayer(), makeEnemy());
    expect(result.modifiers._steal).toBe(true);
  });
});

describe('applyCard - Deflect', () => {
  it('should set deflected modifier', () => {
    const result = applyCard(findCard('deflect'), makePlayer(), makeEnemy());
    expect(result.modifiers.deflected).toBe(true);
  });
});

describe('applyCard - Bomb', () => {
  it('should set immediate enemy damage', () => {
    const result = applyCard(findCard('bomb'), makePlayer(), makeEnemy());
    expect(result.immediateEnemyDamage).toBe(10);
  });
});

describe('getRandomCard', () => {
  it('should return a valid card', () => {
    const card = getRandomCard(() => 0);
    expect(card.id).toBe(CARDS[0].id);
  });

  it('should return a card with all required fields', () => {
    const card = getRandomCard();
    expect(card.id).toBeTruthy();
    expect(card.name).toBeTruthy();
    expect(card.effect).toBeTruthy();
  });
});

describe('dealStartingCards', () => {
  it('should deal cards when player has card_draw ability', () => {
    const p = makePlayer();
    p.addAbility(ABILITIES.find(a => a.id === 'card_draw'));
    const events = dealStartingCards(p, () => 0);
    expect(p.cards).toHaveLength(2);
    expect(events.length).toBeGreaterThan(0);
  });

  it('should deal no cards without card_draw ability', () => {
    const p = makePlayer();
    const events = dealStartingCards(p);
    expect(p.cards).toHaveLength(0);
    expect(events).toHaveLength(0);
  });
});
