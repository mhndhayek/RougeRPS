/**
 * Sprite definitions for enemies and UI elements.
 * Enemy sprites and weapons use AI-generated PNG art.
 */

const enemyImg = (name) => `<img src="assets/${name}.png" alt="${name}" style="width:100%;height:100%;object-fit:contain;border-radius:8px">`;
const weaponImg = (name) => `<img src="assets/${name}.png" alt="${name}" style="width:100%;height:100%">`;

// ─── Enemy Sprites (AI-generated) ───────────────────────────────────
export const ENEMY_SPRITES = {
  slime: enemyImg('slime'),
  rat: enemyImg('rat'),
  bat: enemyImg('bat'),
  goblin: enemyImg('goblin'),
  skeleton: enemyImg('skeleton'),
  zombie: enemyImg('zombie'),
  dark_mage: enemyImg('dark_mage'),
  orc: enemyImg('orc'),
  vampire: enemyImg('vampire'),
  dragon: enemyImg('dragon'),
  wraith: enemyImg('wraith'),
  golem: enemyImg('golem'),
  harpy: enemyImg('harpy'),
  lich: enemyImg('lich'),
  demon_lord: enemyImg('demon_lord'),
  ice_elemental: enemyImg('ice_elemental'),
  assassin: enemyImg('assassin'),
  chimera: enemyImg('chimera'),
  death_knight: enemyImg('death_knight'),
  chaos_dragon: enemyImg('chaos_dragon'),
  gold_goblin: enemyImg('gold_goblin'),
};

// ─── RPS Weapon Icons (AI-generated) ────────────────────────────────
export const WEAPON_SPRITES = {
  rock_normal: weaponImg('weapon_rock'),
  paper_normal: weaponImg('weapon_paper'),
  scissors_normal: weaponImg('weapon_scissors'),
  rock_fire: weaponImg('weapon_rock_fire'),
  paper_fire: weaponImg('weapon_paper_fire'),
  scissors_fire: weaponImg('weapon_scissors_fire'),
  rock_ice: weaponImg('weapon_rock_ice'),
  paper_ice: weaponImg('weapon_paper_ice'),
  scissors_ice: weaponImg('weapon_scissors_ice'),
  rock_thunder: weaponImg('weapon_rock_thunder'),
  paper_thunder: weaponImg('weapon_paper_thunder'),
  scissors_thunder: weaponImg('weapon_scissors_thunder'),
  rock_shadow: weaponImg('weapon_rock_shadow'),
  paper_shadow: weaponImg('weapon_paper_shadow'),
  scissors_shadow: weaponImg('weapon_scissors_shadow'),
};

// ─── Biome Backgrounds (CSS class names) ─────────────────────────────
export const BIOME_DATA = {
  forest: { floors: [1, 2, 3, 4], className: 'biome-forest', label: 'Dark Forest' },
  cave: { floors: [5, 6, 7, 8], className: 'biome-cave', label: 'Underground Cave' },
  ruins: { floors: [9, 10, 11, 12], className: 'biome-ruins', label: 'Haunted Ruins' },
  fortress: { floors: [13, 14, 15, 16], className: 'biome-fortress', label: 'Dark Fortress' },
  peak: { floors: [17, 18, 19, 20], className: 'biome-peak', label: "Dragon's Peak" },
};

export function getBiomeForFloor(floor) {
  const normalized = ((floor - 1) % 20) + 1;
  for (const biome of Object.values(BIOME_DATA)) {
    if (biome.floors.includes(normalized)) return biome;
  }
  return BIOME_DATA.forest;
}
