// ─── Asset Icon Helpers ──────────────────────────────────────────────
const cardImg = (name) => `<img src="assets/card_${name}.png" class="icon-img">`;
const abilImg = (name) => `<img src="assets/ability_${name}.png" class="icon-img">`;

// ─── Game Configuration ──────────────────────────────────────────────
export const GAME_CONFIG = {
  PLAYER_START_HP: 60,
  PLAYER_MAX_HP: 60,
  PLAYER_BASE_DAMAGE: 5,
  GOLD_BASE_CHANCE: 0.10,
  GOLD_BONUS_DAMAGE: 5,
  DIAMOND_BASE_CHANCE: 0.03,
  DIAMOND_BONUS_DAMAGE: 10,
  MAX_CARDS_IN_HAND: 5,
  ABILITY_SELECT_INTERVAL: 2,
  ABILITY_CHOICES: 3,
  MAX_FLOOR: 20,
  ENDLESS_SCALE_FACTOR: 0.15,
  AUTO_CONTINUE_DELAY: 1200,
  AUTO_CONTINUE_DROP_DELAY: 2000,
  GOLD_PER_WIN_MIN: 10,
  GOLD_PER_WIN_MAX: 20,
  BOSS_KILL_BONUS: 50,
  GOLD_CARRYOVER: 0.5,
  SHOP_INTERVAL_MIN: 3,
  SHOP_INTERVAL_MAX: 5,
  CAMP_HEAL_PERCENT: 0.3,
  GOLD_GOBLIN_REWARD: 500,
};

// ─── RPS Choices ─────────────────────────────────────────────────────
export const RPS = Object.freeze({
  ROCK: 'rock',
  PAPER: 'paper',
  SCISSORS: 'scissors',
});

export const RPS_CHOICES = [RPS.ROCK, RPS.PAPER, RPS.SCISSORS];

// ─── Outcomes ────────────────────────────────────────────────────────
export const OUTCOME = Object.freeze({
  WIN: 'win',
  LOSE: 'lose',
  TIE: 'tie',
});

// ─── RPS Variants ────────────────────────────────────────────────────
export const VARIANT = Object.freeze({
  NORMAL: 'normal',
  GOLD: 'gold',
  DIAMOND: 'diamond',
});

// ─── Game States ─────────────────────────────────────────────────────
export const STATE = Object.freeze({
  MENU: 'menu',
  CHARACTER_SELECT: 'character_select',
  BATTLE_INTRO: 'battle_intro',
  PLAYER_TURN: 'player_turn',
  CARD_SELECT: 'card_select',
  RESOLUTION: 'resolution',
  ENEMY_DEFEATED: 'enemy_defeated',
  ABILITY_SELECT: 'ability_select',
  SHOP: 'shop',
  MAP: 'map',
  CAMP: 'camp',
  GAME_OVER: 'game_over',
  VICTORY: 'victory',
  SETTINGS: 'settings',
});

// ─── RPS Emoji Icons ─────────────────────────────────────────────────
export const RPS_ICONS = Object.freeze({
  [RPS.ROCK]: '✊',
  [RPS.PAPER]: '✋',
  [RPS.SCISSORS]: '✌️',
});

// ─── Enemy Definitions ──────────────────────────────────────────────
export const ENEMY_TYPES = [
  // ── Floors 1-5: Forest & Cave ──
  {
    id: 'slime',
    name: 'Slime',
    emoji: '🟢',
    hp: 15,
    damage: 2,
    defense: 0,
    floor: 1,
    description: 'A wobbly green blob.',
  },
  {
    id: 'rat',
    name: 'Giant Rat',
    emoji: '🐀',
    hp: 18,
    damage: 3,
    defense: 0,
    floor: 2,
    description: 'It has beady red eyes.',
  },
  {
    id: 'bat',
    name: 'Cave Bat',
    emoji: '🦇',
    hp: 20,
    damage: 3,
    defense: 2,
    floor: 3,
    description: 'Swoops from the shadows.',
  },
  {
    id: 'goblin',
    name: 'Goblin',
    emoji: '👺',
    hp: 25,
    damage: 4,
    defense: 3,
    floor: 4,
    description: 'Armed with a rusty dagger.',
  },
  {
    id: 'skeleton',
    name: 'Skeleton Knight',
    emoji: '💀',
    hp: 35,
    damage: 6,
    defense: 5,
    floor: 5,
    isBoss: true,
    description: 'A cursed knight guards the passage.',
  },
  // ── Floors 6-10: Ruins ──
  {
    id: 'zombie',
    name: 'Zombie',
    emoji: '🧟',
    hp: 28,
    damage: 5,
    defense: 4,
    floor: 6,
    description: 'Relentless and slow.',
  },
  {
    id: 'dark_mage',
    name: 'Dark Mage',
    emoji: '🧙',
    hp: 25,
    damage: 7,
    defense: 3,
    floor: 7,
    description: 'Wields forbidden magic.',
  },
  {
    id: 'orc',
    name: 'Orc Warlord',
    emoji: '👹',
    hp: 40,
    damage: 6,
    defense: 8,
    floor: 8,
    description: 'Built like a mountain.',
  },
  {
    id: 'vampire',
    name: 'Vampire Lord',
    emoji: '🧛',
    hp: 35,
    damage: 8,
    defense: 6,
    floor: 9,
    description: 'Drains life with each strike.',
  },
  {
    id: 'dragon',
    name: 'Ancient Dragon',
    emoji: '🐉',
    hp: 55,
    damage: 10,
    defense: 8,
    floor: 10,
    isBoss: true,
    description: 'Fire and fury incarnate.',
  },
  // ── Floors 11-15: Fortress ──
  {
    id: 'wraith',
    name: 'Wraith',
    emoji: '👻',
    hp: 30,
    damage: 8,
    defense: 2,
    floor: 11,
    description: 'Phases through walls.',
  },
  {
    id: 'golem',
    name: 'Stone Golem',
    emoji: '🗿',
    hp: 50,
    damage: 6,
    defense: 12,
    floor: 12,
    description: 'Nearly indestructible.',
  },
  {
    id: 'harpy',
    name: 'Harpy',
    emoji: '🦅',
    hp: 28,
    damage: 10,
    defense: 3,
    floor: 13,
    description: 'Strikes with razor talons.',
  },
  {
    id: 'lich',
    name: 'Lich',
    emoji: '☠️',
    hp: 35,
    damage: 11,
    defense: 5,
    floor: 14,
    description: 'An undead sorcerer supreme.',
  },
  {
    id: 'demon_lord',
    name: 'Demon Lord',
    emoji: '😈',
    hp: 55,
    damage: 10,
    defense: 8,
    floor: 15,
    isBoss: true,
    description: 'Commands hellfire itself.',
  },
  // ── Floors 16-20: Peak ──
  {
    id: 'ice_elemental',
    name: 'Ice Elemental',
    emoji: '❄️',
    hp: 32,
    damage: 9,
    defense: 6,
    floor: 16,
    description: 'Cold burns eternal.',
  },
  {
    id: 'assassin',
    name: 'Shadow Assassin',
    emoji: '🥷',
    hp: 26,
    damage: 13,
    defense: 2,
    floor: 17,
    description: 'Strikes from the void.',
  },
  {
    id: 'chimera',
    name: 'Chimera',
    emoji: '🦁',
    hp: 45,
    damage: 11,
    defense: 7,
    floor: 18,
    description: 'Three heads, three threats.',
  },
  {
    id: 'death_knight',
    name: 'Death Knight',
    emoji: '⚔️',
    hp: 50,
    damage: 12,
    defense: 10,
    floor: 19,
    description: 'Fallen champion of darkness.',
  },
  {
    id: 'chaos_dragon',
    name: 'Chaos Dragon',
    emoji: '🐲',
    hp: 80,
    damage: 14,
    defense: 12,
    floor: 20,
    isBoss: true,
    description: 'Chaos incarnate. The final trial.',
  },
];

// Special encounters (not tied to a floor)
export const SPECIAL_ENEMIES = {
  gold_goblin: {
    id: 'gold_goblin',
    name: 'Gold Goblin',
    emoji: '👺',
    hp: 25,
    damage: 4,
    defense: 3,
    floor: 0,
    description: 'A rare goblin hoarding gold, with impressive sideburns.',
  },
};

// ─── Boss Ability Definitions ───────────────────────────────────────
export const BOSS_ABILITIES = {
  skeleton: {
    name: 'Bone Shield',
    abilities: [
      { id: 'dodge', chance: 0.2, desc: '20% dodge chance' },
      { id: 'enrage', threshold: 0.5, bonusDmg: 3, desc: '+3 dmg below 50% HP' },
    ],
  },
  dragon: {
    name: "Dragon's Fury",
    abilities: [
      { id: 'dodge', chance: 0.25, desc: '25% dodge chance' },
      { id: 'counterAttack', bonusDmg: 5, desc: '+5 bonus damage on RPS win' },
      { id: 'rpsReads', pattern: 'adaptive', desc: 'Learns your patterns' },
    ],
  },
  demon_lord: {
    name: 'Hellfire Pact',
    abilities: [
      { id: 'dodge', chance: 0.2, desc: '20% dodge chance' },
      { id: 'counterAttack', bonusDmg: 4, desc: '+4 bonus damage on RPS win' },
      { id: 'cardBurn', chance: 0.3, desc: '30% chance to burn a card' },
      { id: 'damageShield', charges: 3, desc: 'First 3 hits deal 50% damage' },
    ],
  },
  chaos_dragon: {
    name: 'Chaos Incarnate',
    abilities: [
      { id: 'dodge', chance: 0.3, desc: '30% dodge chance' },
      { id: 'counterAttack', bonusDmg: 6, desc: '+6 bonus damage on RPS win' },
      { id: 'cardBurn', chance: 0.4, desc: '40% chance to burn a card' },
      { id: 'enrage', threshold: 0.3, bonusDmg: 5, desc: '+5 dmg below 30% HP' },
      { id: 'phaseShift', interval: 4, desc: 'Immune every 4 rounds' },
    ],
  },
};

// ─── Ability Definitions ─────────────────────────────────────────────
export const ABILITIES = [
  // Offensive
  {
    id: 'power_strike',
    name: 'Power Strike',
    icon: abilImg('power_strike'),
    description: '+3 base damage.',
    rarity: 'common',
    type: 'offensive',
    effect: { stat: 'bonusDamage', value: 3 },
  },
  {
    id: 'critical_hit',
    name: 'Critical Hit',
    icon: abilImg('critical_eye'),
    description: '20% chance to deal double damage.',
    rarity: 'rare',
    type: 'offensive',
    effect: { passive: 'criticalHit', chance: 0.20 },
  },
  {
    id: 'armor_pierce',
    name: 'Armor Pierce',
    icon: abilImg('poison_blade'),
    description: 'Ignore 50% of enemy defense.',
    rarity: 'rare',
    type: 'offensive',
    effect: { passive: 'armorPierce', value: 0.50 },
  },
  {
    id: 'combo_master',
    name: 'Combo Master',
    icon: abilImg('combo_master'),
    description: '+1 damage per win streak.',
    rarity: 'uncommon',
    type: 'offensive',
    effect: { passive: 'comboMaster' },
  },
  {
    id: 'gold_fever',
    name: 'Gold Fever',
    icon: abilImg('gold_rush'),
    description: '+15% gold variant chance.',
    rarity: 'uncommon',
    type: 'offensive',
    effect: { stat: 'goldChanceBonus', value: 0.15 },
  },
  {
    id: 'berserker',
    name: 'Berserker',
    icon: abilImg('berserker'),
    description: '+1 damage per 10 HP missing.',
    rarity: 'rare',
    type: 'offensive',
    effect: { passive: 'berserker' },
  },
  {
    id: 'execute',
    name: 'Execute',
    icon: abilImg('last_stand'),
    description: '+10 damage when enemy below 25% HP.',
    rarity: 'epic',
    type: 'offensive',
    effect: { passive: 'execute', value: 10, threshold: 0.25 },
  },
  // Defensive
  {
    id: 'iron_skin',
    name: 'Iron Skin',
    icon: abilImg('iron_wall'),
    description: '+3 defense.',
    rarity: 'common',
    type: 'defensive',
    effect: { stat: 'bonusDefense', value: 3 },
  },
  {
    id: 'regeneration',
    name: 'Regeneration',
    icon: abilImg('regeneration'),
    description: 'Heal 2 HP after each win.',
    rarity: 'uncommon',
    type: 'defensive',
    effect: { passive: 'regeneration', value: 2 },
  },
  {
    id: 'shield_wall',
    name: 'Shield Wall',
    icon: abilImg('shield_wall'),
    description: 'Gain 3 shield on each win.',
    rarity: 'uncommon',
    type: 'defensive',
    effect: { passive: 'shieldWall', value: 3 },
  },
  {
    id: 'block_master',
    name: 'Block Master',
    icon: abilImg('deflection'),
    description: '25% chance to take no damage on loss.',
    rarity: 'rare',
    type: 'defensive',
    effect: { passive: 'blockMaster', chance: 0.25 },
  },
  {
    id: 'second_wind',
    name: 'Second Wind',
    icon: abilImg('second_wind'),
    description: 'Once per battle, heal 15 HP at low health.',
    rarity: 'epic',
    type: 'defensive',
    effect: { passive: 'secondWind', value: 15, threshold: 0.20 },
  },
  {
    id: 'thorns',
    name: 'Thorns',
    icon: abilImg('thorns'),
    description: 'Reflect 3 damage when hit.',
    rarity: 'uncommon',
    type: 'defensive',
    effect: { passive: 'thorns', value: 3 },
  },
  {
    id: 'evasion',
    name: 'Evasion',
    icon: abilImg('evasion'),
    description: '15% chance to dodge attacks.',
    rarity: 'rare',
    type: 'defensive',
    effect: { passive: 'evasion', chance: 0.15 },
  },
  // Utility
  {
    id: 'card_draw',
    name: 'Card Draw',
    icon: abilImg('collector'),
    description: 'Gain 2 random cards each battle.',
    rarity: 'uncommon',
    type: 'utility',
    effect: { passive: 'cardDraw', value: 2 },
  },
  {
    id: 'lucky',
    name: 'Lucky',
    icon: abilImg('lucky'),
    description: 'Ties deal 50% damage instead of 0.',
    rarity: 'rare',
    type: 'utility',
    effect: { passive: 'lucky' },
  },
  {
    id: 'scavenger',
    name: 'Scavenger',
    icon: abilImg('critical_eye'),
    description: 'Gain a card every 2 wins.',
    rarity: 'uncommon',
    type: 'utility',
    effect: { passive: 'scavenger', interval: 2 },
  },
  {
    id: 'collector',
    name: 'Collector',
    icon: abilImg('gold_rush'),
    description: 'Gold variants also grant a card.',
    rarity: 'rare',
    type: 'utility',
    effect: { passive: 'collector' },
  },
  {
    id: 'momentum',
    name: 'Momentum',
    icon: abilImg('elemental_mastery'),
    description: 'After 3 wins in a row, ignore defense.',
    rarity: 'epic',
    type: 'utility',
    effect: { passive: 'momentum', streakRequired: 3 },
  },
  {
    id: 'mind_read',
    name: 'Mind Read',
    icon: abilImg('life_steal'),
    description: '30% chance to see enemy choice.',
    rarity: 'epic',
    type: 'utility',
    effect: { passive: 'mindRead', chance: 0.30 },
  },
];

// ─── Card Definitions ────────────────────────────────────────────────
export const CARDS = [
  {
    id: 'pierce',
    name: 'Pierce',
    icon: cardImg('double_edge'),
    description: 'Ignore enemy defense this round.',
    rarity: 'uncommon',
    effect: { type: 'pierce' },
  },
  {
    id: 'shield',
    name: 'Shield',
    icon: cardImg('shield'),
    description: 'Gain 10 shield.',
    rarity: 'common',
    effect: { type: 'shield', value: 10 },
  },
  {
    id: 'heal',
    name: 'Heal',
    icon: cardImg('heal'),
    description: 'Restore 12 HP.',
    rarity: 'common',
    effect: { type: 'heal', value: 12 },
  },
  {
    id: 'power',
    name: 'Power Up',
    icon: cardImg('fireball'),
    description: 'Double damage this round.',
    rarity: 'rare',
    effect: { type: 'power', multiplier: 2 },
  },
  {
    id: 'predict',
    name: 'Predict',
    icon: cardImg('predict'),
    description: 'See the enemy\'s next choice.',
    rarity: 'rare',
    effect: { type: 'predict' },
  },
  {
    id: 'mirror',
    name: 'Mirror',
    icon: cardImg('mirror'),
    description: 'Ties count as wins this round.',
    rarity: 'uncommon',
    effect: { type: 'mirror' },
  },
  {
    id: 'poison',
    name: 'Poison',
    icon: cardImg('poison'),
    description: 'Enemy takes 3 damage for 3 rounds.',
    rarity: 'rare',
    effect: { type: 'poison', damage: 3, duration: 3 },
  },
  {
    id: 'steal',
    name: 'Steal',
    icon: cardImg('steal'),
    description: 'Win this round to gain a card.',
    rarity: 'uncommon',
    effect: { type: 'steal' },
  },
  {
    id: 'deflect',
    name: 'Deflect',
    icon: cardImg('armor'),
    description: 'Take no damage if you lose.',
    rarity: 'uncommon',
    effect: { type: 'deflect' },
  },
  {
    id: 'bomb',
    name: 'Bomb',
    icon: cardImg('bomb'),
    description: 'Deal 10 direct damage.',
    rarity: 'epic',
    effect: { type: 'bomb', damage: 10 },
  },
];

// ─── Rarity Colors ───────────────────────────────────────────────────
export const RARITY_COLORS = Object.freeze({
  common: '#b0b0b0',
  uncommon: '#4caf50',
  rare: '#2196f3',
  epic: '#9c27b0',
  legendary: '#ff9800',
});

// ─── Shop Items ─────────────────────────────────────────────────────
export const SHOP_ITEMS = [
  { id: 'heal_potion', name: 'Heal Potion', icon: cardImg('heal'), cost: 15, description: 'Restore 20 HP.', effect: { type: 'heal', value: 20 } },
  { id: 'shield_potion', name: 'Shield Potion', icon: cardImg('shield'), cost: 20, description: 'Gain 15 shield.', effect: { type: 'shield', value: 15 } },
  { id: 'damage_shard', name: 'Damage Shard', icon: abilImg('power_strike'), cost: 30, description: '+2 base damage.', effect: { type: 'stat', stat: 'bonusDamage', value: 2 } },
  { id: 'defense_shard', name: 'Defense Shard', icon: abilImg('iron_wall'), cost: 25, description: '+2 defense.', effect: { type: 'stat', stat: 'bonusDefense', value: 2 } },
  { id: 'max_hp_gem', name: 'Max HP Gem', icon: abilImg('regeneration'), cost: 35, description: '+10 max HP.', effect: { type: 'maxhp', value: 10 } },
  { id: 'random_card', name: 'Random Card', icon: abilImg('collector'), cost: 20, description: 'Add a random card.', effect: { type: 'card' } },
  { id: 'weapon_reforge', name: 'Weapon Reforge', icon: abilImg('elemental_mastery'), cost: 40, description: 'Upgrade a random weapon.', effect: { type: 'weapon' } },
  { id: 'full_heal', name: 'Full Heal', icon: abilImg('second_wind'), cost: 50, description: 'Restore to max HP.', effect: { type: 'fullheal' } },
];

// ─── Equipment Definitions ──────────────────────────────────────────
export const EQUIPMENT_SLOTS = ['helmet', 'armor', 'ring'];

export const EQUIPMENT = {
  helmets: [
    { id: 'iron_helm', name: 'Iron Helm', slot: 'helmet', icon: '🪖', description: '+3 defense', rarity: 'common',
      bonuses: { bonusDefense: 3 }, cost: 25 },
    { id: 'crown_insight', name: 'Crown of Insight', slot: 'helmet', icon: '👑', description: '+15% mind read chance', rarity: 'rare',
      bonuses: { mindReadBonus: 0.15 }, cost: 45 },
    { id: 'skull_cap', name: 'Skull Cap', slot: 'helmet', icon: '💀', description: '+2 damage, -1 defense', rarity: 'uncommon',
      bonuses: { bonusDamage: 2, bonusDefense: -1 }, cost: 30 },
  ],
  armors: [
    { id: 'chain_mail', name: 'Chain Mail', slot: 'armor', icon: '🛡️', description: '+5 defense, -1 damage', rarity: 'common',
      bonuses: { bonusDefense: 5, bonusDamage: -1 }, cost: 30 },
    { id: 'shadow_cloak', name: 'Shadow Cloak', slot: 'armor', icon: '🧥', description: '+10% dodge chance', rarity: 'rare',
      bonuses: { dodgeBonus: 0.10 }, cost: 45 },
    { id: 'berserker_vest', name: 'Berserker Vest', slot: 'armor', icon: '🦺', description: '+3 damage, take 10% more', rarity: 'uncommon',
      bonuses: { bonusDamage: 3, damageTakenMultiplier: 0.10 }, cost: 35 },
  ],
  rings: [
    { id: 'gold_ring', name: 'Gold Ring', slot: 'ring', icon: '💍', description: '+10% gold chance', rarity: 'uncommon',
      bonuses: { goldChanceBonus: 0.10 }, cost: 30 },
    { id: 'ring_vitality', name: 'Ring of Vitality', slot: 'ring', icon: '💎', description: '+15 max HP', rarity: 'rare',
      bonuses: { maxHpBonus: 15 }, cost: 40 },
    { id: 'thorn_band', name: 'Thorn Band', slot: 'ring', icon: '🌹', description: 'Reflect 2 damage when hit', rarity: 'uncommon',
      bonuses: { thornsDamage: 2 }, cost: 35 },
  ],
};

export const ALL_EQUIPMENT = [...EQUIPMENT.helmets, ...EQUIPMENT.armors, ...EQUIPMENT.rings];
