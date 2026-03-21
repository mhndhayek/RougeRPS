import { ABILITIES, GAME_CONFIG } from './constants.js';

/**
 * Pick N random abilities that the player doesn't already have.
 */
export function getAbilityChoices(ownedAbilityIds, count = GAME_CONFIG.ABILITY_CHOICES, rng = Math.random) {
  const available = ABILITIES.filter(a => !ownedAbilityIds.includes(a.id));
  const choices = [];
  const pool = [...available];

  while (choices.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length);
    choices.push(pool.splice(idx, 1)[0]);
  }

  return choices;
}

/**
 * Build combat modifiers based on the player's passive abilities.
 * Called before damage calculation.
 *
 * @param {import('./player.js').Player} player
 * @param {import('./enemy.js').Enemy} enemy
 * @param {string} outcome – 'win', 'lose', 'tie'
 * @param {object} rng
 * @returns {object} modifiers for damage calculation
 */
export function buildPlayerModifiers(player, enemy, outcome, rng = Math.random) {
  const mods = {
    bonusDamage: 0,
    ignoreDefense: false,
    armorPierce: 0,
    damageMultiplier: 1,
    executeBonus: 0,
    comboBonus: 0,
    berserkerBonus: 0,
  };

  for (const ability of player.abilities) {
    const e = ability.effect;
    if (!e.passive) continue;

    switch (e.passive) {
      case 'criticalHit':
        if (rng() < e.chance) {
          mods.damageMultiplier *= 2;
        }
        break;

      case 'armorPierce':
        mods.armorPierce = Math.max(mods.armorPierce, e.value);
        break;

      case 'comboMaster':
        mods.comboBonus = player.winStreak;
        break;

      case 'berserker': {
        const missing = player.maxHp - player.hp;
        mods.berserkerBonus = Math.floor(missing / 10);
        break;
      }

      case 'execute':
        if (enemy.hpPercent < e.threshold) {
          mods.executeBonus = e.value;
        }
        break;

      case 'momentum':
        if (player.winStreak >= e.streakRequired) {
          mods.ignoreDefense = true;
        }
        break;
    }
  }

  // Death Mark curse on enemy amplifies player damage
  if (enemy.damageCurseMultiplier && enemy.damageCurseMultiplier > 1) {
    mods.curseMultiplier = enemy.damageCurseMultiplier;
  }

  return mods;
}

/**
 * Build enemy-attack modifiers (block, evade, etc.).
 */
export function buildEnemyModifiers(player, rng = Math.random) {
  const mods = {
    blocked: false,
    evaded: false,
    deflected: false,
    sanctuary: false,
    thornsDamage: 0,
  };

  // Sanctuary card effect — full damage immunity
  if (player.sanctuaryDuration > 0) {
    mods.sanctuary = true;
  }

  for (const ability of player.abilities) {
    const e = ability.effect;
    if (!e.passive) continue;

    switch (e.passive) {
      case 'blockMaster':
        if (rng() < e.chance) mods.blocked = true;
        break;

      case 'evasion':
        if (rng() < e.chance) mods.evaded = true;
        break;

      case 'thorns':
        mods.thornsDamage = e.value;
        break;
    }
  }

  return mods;
}

/**
 * Apply post-round passive effects (healing, shields, card draws, etc.).
 * Returns an array of event messages.
 */
export function applyPostRoundEffects(player, outcome, wasGold, rng = Math.random) {
  const events = [];

  if (outcome === 'win') {
    player.recordWin();

    for (const ability of player.abilities) {
      const e = ability.effect;
      if (!e.passive) continue;

      switch (e.passive) {
        case 'regeneration': {
          const healed = player.heal(e.value);
          if (healed > 0) events.push(`Regeneration healed ${healed} HP`);
          break;
        }

        case 'shieldWall':
          player.addShield(e.value);
          events.push(`Shield Wall granted ${e.value} shield`);
          break;

        case 'scavenger':
          player.scavengerCounter++;
          if (player.scavengerCounter >= e.interval) {
            player.scavengerCounter = 0;
            const card = player.addRandomCard(rng);
            if (card) events.push(`Scavenger found: ${card.name}`);
          }
          break;

        case 'collector':
          if (wasGold) {
            const card = player.addRandomCard(rng);
            if (card) events.push(`Collector bonus: ${card.name}`);
          }
          break;
      }
    }
  } else if (outcome === 'lose') {
    player.recordLoss();

    // Second Wind check
    if (player.hasAbility('second_wind') && !player.secondWindUsed) {
      const ability = player.abilities.find(a => a.id === 'second_wind');
      if (player.hp > 0 && player.hp / player.maxHp <= ability.effect.threshold) {
        const healed = player.heal(ability.effect.value);
        player.secondWindUsed = true;
        events.push(`Second Wind! Healed ${healed} HP`);
      }
    }
  } else {
    // tie – streak continues for lucky ability
    if (player.hasAbility('lucky')) {
      // Don't break streak on tie with Lucky
    } else {
      // Ties don't affect streak
    }
  }

  return events;
}
