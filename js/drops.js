import { CARDS, EQUIPMENT, EQUIPMENT_SLOTS } from './constants.js';
import { getRandomWeaponElement } from './weapons.js';

/**
 * Drop types and their weights per rarity tier.
 */
const DROP_CONFIG = {
  baseDropChance: 0.35,   // 35% chance of any drop per win
  rarity: {
    common:   { weight: 50, color: '#a8a29e', label: 'Common' },
    uncommon: { weight: 30, color: '#4ade80', label: 'Uncommon' },
    rare:     { weight: 15, color: '#60a5fa', label: 'Rare' },
    epic:     { weight: 5,  color: '#c084fc', label: 'Epic' },
  },
};

/**
 * Drop type definitions.
 * Each type has a pool of possible items.
 */
const DROP_TYPES = [
  {
    type: 'card',
    weight: 40,
    label: 'Card',
    generate: (rng) => {
      const card = { ...CARDS[Math.floor(rng() * CARDS.length)] };
      return {
        type: 'card',
        item: card,
        name: card.name,
        icon: card.icon,
        description: card.description,
        rarity: card.rarity,
      };
    },
  },
  {
    type: 'weapon',
    weight: 25,
    label: 'Weapon',
    generate: (rng) => {
      const rpsTypes = ['rock', 'paper', 'scissors'];
      const rpsType = rpsTypes[Math.floor(rng() * rpsTypes.length)];
      const element = getRandomWeaponElement(rng);
      return {
        type: 'weapon',
        item: { rpsType, element },
        name: `${element.name} ${rpsType.charAt(0).toUpperCase() + rpsType.slice(1)}`,
        icon: element.id === 'fire' ? '🔥' : element.id === 'ice' ? '❄️' : element.id === 'thunder' ? '⚡' : '🌑',
        description: element.description,
        rarity: element.rarity || 'uncommon',
      };
    },
  },
  {
    type: 'heal',
    weight: 20,
    label: 'Potion',
    generate: () => {
      return {
        type: 'heal',
        item: { amount: 15 },
        name: 'Health Potion',
        icon: `<img src="assets/item_heal_potion.jpg" class="icon-img">`,
        description: 'Restore 15 HP.',
        rarity: 'common',
      };
    },
  },
  {
    type: 'equipment',
    weight: 10,
    label: 'Equipment',
    generate: (rng) => {
      const slotKey = EQUIPMENT_SLOTS[Math.floor(rng() * EQUIPMENT_SLOTS.length)];
      const pool = EQUIPMENT[slotKey + 's']; // helmets, armors, rings
      const item = { ...pool[Math.floor(rng() * pool.length)] };
      return {
        type: 'equipment',
        item,
        name: item.name,
        icon: item.icon,
        description: item.description,
        rarity: item.rarity,
      };
    },
  },
  {
    type: 'stat',
    weight: 15,
    label: 'Power-Up',
    generate: (rng) => {
      const stats = [
        { name: 'Damage Shard', icon: '⚔️', stat: 'bonusDamage', value: 1, desc: '+1 base damage' },
        { name: 'Shield Shard', icon: '🛡️', stat: 'bonusDefense', value: 1, desc: '+1 defense' },
        { name: 'Max HP Gem', icon: '💎', stat: 'maxHpBonus', value: 5, desc: '+5 max HP' },
        { name: 'Lucky Coin', icon: '🪙', stat: 'goldChanceBonus', value: 0.05, desc: '+5% gold chance' },
      ];
      const s = stats[Math.floor(rng() * stats.length)];
      return {
        type: 'stat',
        item: { stat: s.stat, value: s.value },
        name: s.name,
        icon: s.icon,
        description: s.desc,
        rarity: 'uncommon',
      };
    },
  },
];

function rollRarity(rng = Math.random) {
  const entries = Object.entries(DROP_CONFIG.rarity);
  const totalWeight = entries.reduce((sum, [, r]) => sum + r.weight, 0);
  let roll = rng() * totalWeight;
  for (const [key, val] of entries) {
    roll -= val.weight;
    if (roll <= 0) return key;
  }
  return 'common';
}

function rollDropType(rng = Math.random) {
  const totalWeight = DROP_TYPES.reduce((sum, d) => sum + d.weight, 0);
  let roll = rng() * totalWeight;
  for (const dt of DROP_TYPES) {
    roll -= dt.weight;
    if (roll <= 0) return dt;
  }
  return DROP_TYPES[0];
}

/**
 * Roll for a drop after winning an RPS round.
 * Returns null if no drop, or a drop object.
 */
export function rollDrop(rng = Math.random) {
  if (rng() > DROP_CONFIG.baseDropChance) return null;

  const dropType = rollDropType(rng);
  const drop = dropType.generate(rng);
  return drop;
}

/**
 * Apply a drop to the player.
 */
export function applyDrop(drop, player) {
  const events = [];

  switch (drop.type) {
    case 'card': {
      const added = player.addCard(drop.item);
      if (added) {
        events.push(`Got card: ${drop.name}`);
      } else {
        events.push('Card hand full! Drop lost.');
      }
      break;
    }

    case 'weapon': {
      const { rpsType, element } = drop.item;
      player.weapons[rpsType] = element;
      events.push(`Equipped: ${drop.name}`);
      break;
    }

    case 'heal': {
      const healed = player.heal(drop.item.amount);
      events.push(`Healed ${healed} HP`);
      break;
    }

    case 'equipment': {
      const slot = drop.item.slot;
      if (!player.equipment[slot]) {
        player.equip(drop.item);
        events.push(`Equipped: ${drop.name}`);
      } else {
        // Flag for swap UI — game.js will handle the choice
        drop._pendingEquipChoice = true;
        events.push(`Found: ${drop.name} (${slot} slot occupied)`);
      }
      break;
    }

    case 'stat': {
      const { stat, value } = drop.item;
      if (stat === 'maxHpBonus') {
        player.maxHp += value;
        player.hp += value;
      } else {
        player[stat] = (player[stat] || 0) + value;
      }
      events.push(`${drop.name}: ${drop.description}`);
      break;
    }
  }

  return events;
}

export { DROP_CONFIG };
