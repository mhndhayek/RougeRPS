import { SHOP_ITEMS, CARDS } from './constants.js';
import { WEAPON_ELEMENTS } from './weapons.js';

// ─── Shopkeeper Data ────────────────────────────────────────────────

const SHOPKEEPERS = [
  {
    id: 'monster_girl',
    name: 'Nyx',
    portrait: 'assets/shopkeeper_monster_girl.png',
    greetings: [
      "Welcome, adventurer~ See anything you like?",
      "Ooh, a customer! I've got the best deals in the dungeon!",
      "Step right up! Everything's enchanted, I promise~",
      "Back so soon? I knew you couldn't resist my wares!",
    ],
  },
  {
    id: 'paladin',
    name: 'Sir Aurelion',
    portrait: 'assets/shopkeeper_paladin.png',
    greetings: [
      "Hail, warrior. My wares shall aid your holy quest.",
      "The light guides you well. Let us see what you need.",
      "Another trial awaits. Prepare yourself with my finest goods.",
      "Welcome back. The path ahead grows darker — be ready.",
    ],
  },
];

export function getShopkeeper() {
  return SHOPKEEPERS[Math.floor(Math.random() * SHOPKEEPERS.length)];
}

// ─── Shop Item Generation ───────────────────────────────────────────

export function generateShopItems(player, count = 5) {
  // Shuffle and pick items, exclude items that wouldn't help
  const available = SHOP_ITEMS.filter(item => {
    if (item.id === 'full_heal' && player.hp >= player.maxHp) return false;
    if (item.id === 'heal_potion' && player.hp >= player.maxHp) return false;
    if (item.id === 'random_card' && player.cards.length >= 5) return false;
    return true;
  });

  // Shuffle using Fisher-Yates
  const shuffled = [...available];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Scale prices slightly by floor (later floors = slightly more expensive)
  const floorScale = 1 + (player.floor - 1) * 0.02;
  return shuffled.slice(0, count).map(item => ({
    ...item,
    cost: Math.round(item.cost * floorScale),
  }));
}

// ─── Purchase Logic ─────────────────────────────────────────────────

export function applyShopPurchase(item, player) {
  const events = [];
  switch (item.effect.type) {
    case 'heal': {
      const healed = player.heal(item.effect.value);
      events.push(`Healed ${healed} HP!`);
      break;
    }
    case 'shield':
      player.addShield(item.effect.value);
      events.push(`+${item.effect.value} shield!`);
      break;
    case 'stat':
      player[item.effect.stat] = (player[item.effect.stat] || 0) + item.effect.value;
      player.shopBuffs.push({ name: item.name, icon: item.icon });
      events.push(`+${item.effect.value} ${item.effect.stat === 'bonusDamage' ? 'damage' : 'defense'}!`);
      break;
    case 'maxhp':
      player.maxHp += item.effect.value;
      player.hp += item.effect.value;
      player.shopBuffs.push({ name: item.name, icon: item.icon });
      events.push(`+${item.effect.value} max HP!`);
      break;
    case 'card': {
      const card = player.addRandomCard();
      events.push(card ? `Got: ${card.name}!` : 'Hand is full!');
      break;
    }
    case 'weapon': {
      const elements = Object.keys(WEAPON_ELEMENTS).filter(e => e !== 'normal');
      const element = elements[Math.floor(Math.random() * elements.length)];
      const types = ['rock', 'paper', 'scissors'];
      const rpsType = types[Math.floor(Math.random() * types.length)];
      player.weapons[rpsType] = WEAPON_ELEMENTS[element];
      events.push(`${rpsType} upgraded to ${element}!`);
      break;
    }
    case 'fullheal':
      player.hp = player.maxHp;
      events.push('Fully healed!');
      break;
  }
  return events;
}
