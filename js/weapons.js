/**
 * RPS Weapon variant system.
 * Players start with normal Rock/Paper/Scissors and can find
 * elemental variants as drops that add on-hit effects.
 */

export const WEAPON_ELEMENTS = {
  normal: {
    id: 'normal',
    name: 'Normal',
    color: '#a8a29e',
    glow: 'none',
    bonusDamage: 0,
    description: 'Standard throw.',
    onHit: null,
  },
  fire: {
    id: 'fire',
    name: 'Fire',
    color: '#ef4444',
    glow: '0 0 12px rgba(239,68,68,0.6)',
    bonusDamage: 2,
    rarity: 'uncommon',
    description: '+2 damage. Burns enemy for 2 dmg over 2 rounds.',
    onHit: { type: 'burn', damage: 2, duration: 2 },
  },
  ice: {
    id: 'ice',
    name: 'Ice',
    color: '#38bdf8',
    glow: '0 0 12px rgba(56,189,248,0.6)',
    bonusDamage: 1,
    rarity: 'uncommon',
    description: '+1 damage. Gain 3 shield on hit.',
    onHit: { type: 'freeze', shieldGain: 3 },
  },
  thunder: {
    id: 'thunder',
    name: 'Thunder',
    color: '#eab308',
    glow: '0 0 12px rgba(234,179,8,0.6)',
    bonusDamage: 1,
    rarity: 'rare',
    description: '+1 damage. 30% chance to deal double.',
    onHit: { type: 'shock', doubleChance: 0.3 },
  },
  shadow: {
    id: 'shadow',
    name: 'Shadow',
    color: '#a855f7',
    glow: '0 0 12px rgba(168,85,247,0.6)',
    bonusDamage: 3,
    rarity: 'rare',
    description: '+3 damage. 20% chance to strike twice.',
    onHit: { type: 'shadow', doubleStrike: 0.2 },
  },
};

/**
 * Apply weapon on-hit effect after a winning RPS round.
 * Returns { extraDamage, events, shieldGain }
 */
export function applyWeaponEffect(weapon, enemy, player, rng = Math.random) {
  const result = { extraDamage: 0, events: [], shieldGain: 0 };
  if (!weapon.onHit) return result;

  const hit = weapon.onHit;

  switch (hit.type) {
    case 'burn':
      enemy.addPoison(hit.damage, hit.duration);
      result.events.push(`🔥 Burn! ${hit.damage} dmg for ${hit.duration} rounds`);
      break;

    case 'freeze':
      result.shieldGain = hit.shieldGain;
      player.addShield(hit.shieldGain);
      result.events.push(`❄️ Freeze! +${hit.shieldGain} shield`);
      break;

    case 'shock':
      if (rng() < hit.doubleChance) {
        result.extraDamage = player.totalDamage;
        result.events.push('⚡ Thunder strike! Double damage!');
      }
      break;

    case 'shadow':
      if (rng() < hit.doubleStrike) {
        result.extraDamage = Math.floor(player.totalDamage * 0.5);
        result.events.push('🌑 Shadow strike! Extra hit!');
      }
      break;
  }

  return result;
}

/**
 * Get a random weapon element for drops (not normal).
 */
export function getRandomWeaponElement(rng = Math.random) {
  const elements = Object.values(WEAPON_ELEMENTS).filter(w => w.id !== 'normal');
  return elements[Math.floor(rng() * elements.length)];
}
