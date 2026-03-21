import { CARDS, GAME_CONFIG } from './constants.js';

/**
 * Apply a card's effect before the RPS round resolves.
 * Returns modifier overrides and immediate effects.
 *
 * @param {object} card – card definition from CARDS
 * @param {import('./player.js').Player} player
 * @param {import('./enemy.js').Enemy} enemy
 * @returns {{ modifiers: object, events: string[], enemyChoice: string|null }}
 */
export function applyCard(card, player, enemy) {
  const result = {
    modifiers: {},
    events: [],
    enemyChoice: null,    // revealed by predict card
    immediateEnemyDamage: 0,
  };

  switch (card.effect.type) {
    case 'pierce':
      result.modifiers.ignoreDefense = true;
      result.events.push('Pierce! Ignoring enemy defense.');
      break;

    case 'shield':
      player.addShield(card.effect.value);
      result.events.push(`Gained ${card.effect.value} shield.`);
      break;

    case 'heal': {
      const healed = player.heal(card.effect.value);
      result.events.push(`Healed ${healed} HP.`);
      break;
    }

    case 'power':
      result.modifiers.damageMultiplier = card.effect.multiplier;
      result.events.push('Power Up! Double damage this round.');
      break;

    case 'predict':
      // Enemy choice will be set by the game before showing to player
      result.events.push('The mists clear...');
      result.modifiers._predict = true;
      break;

    case 'mirror':
      result.modifiers._mirror = true;
      result.events.push('Mirror active! Ties count as wins.');
      break;

    case 'poison':
      enemy.addPoison(card.effect.damage, card.effect.duration);
      result.events.push(`Poisoned! ${card.effect.damage} dmg for ${card.effect.duration} rounds.`);
      break;

    case 'steal':
      result.modifiers._steal = true;
      result.events.push('Steal active! Win to gain a card.');
      break;

    case 'deflect':
      result.modifiers.deflected = true;
      result.events.push('Deflect active! No damage on loss.');
      break;

    case 'bomb':
      result.immediateEnemyDamage = card.effect.damage;
      result.events.push(`Bomb dealt ${card.effect.damage} damage!`);
      break;

    case 'death_mark':
      enemy.addDamageCurse(card.effect.multiplier, card.effect.duration);
      result.events.push(`Death Mark! Enemy takes ${Math.round((card.effect.multiplier - 1) * 100)}% more damage for ${card.effect.duration} rounds.`);
      break;

    case 'sanctuary':
      result.modifiers._sanctuary = card.effect.duration;
      player.sanctuaryDuration = card.effect.duration;
      result.events.push(`Sanctuary! Protected from all damage for ${card.effect.duration} rounds.`);
      break;

    case 'inferno':
      enemy.addInferno(card.effect.damage, card.effect.duration);
      result.events.push(`Inferno! ${card.effect.damage} fire dmg for ${card.effect.duration} rounds.`);
      break;
  }

  return result;
}

/**
 * Get a random card definition.
 */
export function getRandomCard(rng = Math.random) {
  const idx = Math.floor(rng() * CARDS.length);
  return { ...CARDS[idx] };
}

/**
 * Deal starting cards based on abilities.
 */
export function dealStartingCards(player, rng = Math.random) {
  const events = [];
  for (const ability of player.abilities) {
    if (ability.effect.passive === 'cardDraw') {
      for (let i = 0; i < ability.effect.value; i++) {
        const card = player.addRandomCard(rng);
        if (card) events.push(`Card Draw: ${card.name}`);
      }
    }
  }
  return events;
}
