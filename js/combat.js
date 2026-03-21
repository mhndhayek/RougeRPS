import { RPS, RPS_CHOICES, OUTCOME, VARIANT, GAME_CONFIG } from './constants.js';

/**
 * Resolve an RPS round: returns WIN, LOSE, or TIE from the player's perspective.
 */
export function resolveRPS(playerChoice, enemyChoice) {
  if (playerChoice === enemyChoice) return OUTCOME.TIE;
  if (
    (playerChoice === RPS.ROCK && enemyChoice === RPS.SCISSORS) ||
    (playerChoice === RPS.PAPER && enemyChoice === RPS.ROCK) ||
    (playerChoice === RPS.SCISSORS && enemyChoice === RPS.PAPER)
  ) {
    return OUTCOME.WIN;
  }
  return OUTCOME.LOSE;
}

/**
 * Generate the enemy's RPS choice with optional bias.
 * bias is an object like { rock: 0.5, paper: 0.3, scissors: 0.2 }
 * If no bias, each choice is equally likely.
 */
export function getEnemyChoice(bias = null, rng = Math.random) {
  if (!bias) {
    const idx = Math.floor(rng() * RPS_CHOICES.length);
    return RPS_CHOICES[idx];
  }
  const roll = rng();
  let cumulative = 0;
  for (const choice of RPS_CHOICES) {
    cumulative += (bias[choice] != null ? bias[choice] : 1 / 3);
    if (roll < cumulative) return choice;
  }
  return RPS_CHOICES[RPS_CHOICES.length - 1];
}

/**
 * Determine the variant (normal, gold, diamond) for the player's throw.
 */
export function rollVariant(goldChance, diamondChance = GAME_CONFIG.DIAMOND_BASE_CHANCE, rng = Math.random) {
  const roll = rng();
  if (roll < diamondChance) return VARIANT.DIAMOND;
  if (roll < diamondChance + goldChance) return VARIANT.GOLD;
  return VARIANT.NORMAL;
}

/**
 * Calculate damage dealt by the player to the enemy.
 *
 * @param {object} params
 * @param {number} params.baseDamage     – player's base damage
 * @param {string} params.variant        – normal / gold / diamond
 * @param {number} params.enemyDefense   – enemy defense stat
 * @param {object} params.modifiers      – ability/card modifiers
 *   modifiers.bonusDamage        – flat bonus damage from abilities
 *   modifiers.ignoreDefense      – whether to ignore defense (pierce card, momentum)
 *   modifiers.armorPierce        – fraction of defense to ignore (0-1)
 *   modifiers.damageMultiplier   – multiplier (e.g. 2 for power card / crit)
 *   modifiers.executeBonus       – extra damage from execute ability
 *   modifiers.comboBonus         – extra damage from combo master
 *   modifiers.berserkerBonus     – extra damage from berserker
 * @returns {number} final damage (minimum 1)
 */
export function calculatePlayerDamage({
  baseDamage,
  variant = VARIANT.NORMAL,
  enemyDefense = 0,
  modifiers = {},
}) {
  let variantBonus = 0;
  if (variant === VARIANT.GOLD) variantBonus = GAME_CONFIG.GOLD_BONUS_DAMAGE;
  if (variant === VARIANT.DIAMOND) variantBonus = GAME_CONFIG.DIAMOND_BONUS_DAMAGE;

  let raw = baseDamage + variantBonus;
  raw += modifiers.bonusDamage || 0;
  raw += modifiers.executeBonus || 0;
  raw += modifiers.comboBonus || 0;
  raw += modifiers.berserkerBonus || 0;

  // Multiplier (crit, power card)
  const multiplier = modifiers.damageMultiplier || 1;
  raw = Math.floor(raw * multiplier);

  // Death Mark curse multiplier on the enemy
  if (modifiers.curseMultiplier && modifiers.curseMultiplier > 1) {
    raw = Math.floor(raw * modifiers.curseMultiplier);
  }

  // Defense reduction
  let effectiveDefense = enemyDefense;
  if (modifiers.ignoreDefense) {
    effectiveDefense = 0;
  } else if (modifiers.armorPierce) {
    effectiveDefense = Math.floor(enemyDefense * (1 - modifiers.armorPierce));
  }

  return Math.max(1, raw - effectiveDefense);
}

/**
 * Calculate damage dealt by the enemy to the player.
 *
 * @param {object} params
 * @param {number} params.enemyDamage     – enemy's base damage
 * @param {number} params.playerDefense   – player defense stat
 * @param {number} params.playerShield    – player shield (absorbs first)
 * @param {object} params.modifiers
 *   modifiers.blocked            – blockMaster triggered (no damage)
 *   modifiers.evaded             – evasion triggered (no damage)
 *   modifiers.deflected          – deflect card active (no damage)
 * @returns {{ hpDamage: number, shieldDamage: number, totalDamage: number }}
 */
export function calculateEnemyDamage({
  enemyDamage,
  playerDefense = 0,
  playerShield = 0,
  modifiers = {},
}) {
  if (modifiers.blocked || modifiers.evaded || modifiers.deflected || modifiers.sanctuary) {
    return { hpDamage: 0, shieldDamage: 0, totalDamage: 0 };
  }

  const raw = Math.max(0, enemyDamage - playerDefense);
  const shieldDamage = Math.min(playerShield, raw);
  const hpDamage = raw - shieldDamage;

  return { hpDamage, shieldDamage, totalDamage: raw };
}
