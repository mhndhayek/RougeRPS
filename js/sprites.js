/**
 * Sprite definitions for enemies and UI elements.
 * Enemy sprites support both legacy static PNGs and animated sprite sheets.
 * When sprite sheets exist, the SpriteAnimator uses them; otherwise falls back to static img.
 */

const enemyImg = (name) => `<img src="assets/${name}.jpg" alt="${name}" style="width:100%;height:100%;object-fit:contain;border-radius:8px" onerror="this.onerror=null;this.src='assets/${name}.png'">`;
const weaponImg = (name) => `<img src="assets/${name}.png" alt="${name}" style="width:100%;height:100%">`;

/**
 * Build a sprite config object for an enemy.
 * @param {string} id - Enemy ID used for asset file naming
 * @param {Object} [opts] - Override options
 * @returns {Object} Sprite configuration with legacy fallback and sheet paths
 */
function enemySprite(id, opts = {}) {
  const fw = opts.frameWidth || 64;
  const fh = opts.frameHeight || 64;
  return {
    id,
    legacyImg: enemyImg(id),
    sheets: {
      idle:    `assets/sprites/${id}_idle.png`,
      attack:  `assets/sprites/${id}_attack.png`,
      hit:     `assets/sprites/${id}_hit.png`,
      death:   `assets/sprites/${id}_death.png`,
      throw:   `assets/sprites/${id}_throw.png`,
      ambient: `assets/sprites/${id}_ambient.png`,
    },
    frameWidth: fw,
    frameHeight: fh,
    frameCounts: {
      idle: 4, attack: 6, hit: 3, death: 6, throw: 4, ambient: 6,
      ...(opts.frameCounts || {}),
    },
  };
}

/**
 * Build a player sprite config for a given race.
 * @param {string} raceId - Race ID (human, dwarf, elf, orc, undead)
 * @returns {Object} Sprite configuration
 */
export function playerSprite(raceId) {
  const id = `player_${raceId}`;
  return {
    id,
    legacyImg: enemyImg('player_hero'),
    sheets: {
      idle:    `assets/sprites/${id}_idle.png`,
      attack:  `assets/sprites/${id}_attack.png`,
      hit:     `assets/sprites/${id}_hit.png`,
      death:   `assets/sprites/${id}_death.png`,
      throw:   `assets/sprites/${id}_throw.png`,
      ambient: `assets/sprites/${id}_ambient.png`,
    },
    frameWidth: 64,
    frameHeight: 64,
    frameCounts: {
      idle: 4, attack: 6, hit: 3, death: 6, throw: 4, ambient: 6,
    },
  };
}

// ─── Enemy Sprites (AI-generated with sprite sheet support) ─────
export const ENEMY_SPRITES = {
  slime:          enemySprite('slime'),
  rat:            enemySprite('rat'),
  bat:            enemySprite('bat'),
  goblin:         enemySprite('goblin'),
  skeleton:       enemySprite('skeleton'),
  zombie:         enemySprite('zombie'),
  dark_mage:      enemySprite('dark_mage'),
  orc:            enemySprite('orc'),
  vampire:        enemySprite('vampire'),
  dragon:         enemySprite('dragon'),
  wraith:         enemySprite('wraith'),
  golem:          enemySprite('golem'),
  harpy:          enemySprite('harpy'),
  lich:           enemySprite('lich'),
  demon_lord:     enemySprite('demon_lord'),
  ice_elemental:  enemySprite('ice_elemental'),
  assassin:       enemySprite('assassin'),
  chimera:        enemySprite('chimera'),
  death_knight:   enemySprite('death_knight'),
  chaos_dragon:   enemySprite('chaos_dragon'),
  gold_goblin:    enemySprite('gold_goblin'),
  skeleton_queen: enemySprite('skeleton_queen'),
  arcane_wizard:  enemySprite('arcane_wizard'),
  necromancer:    enemySprite('necromancer'),
  succubus:       enemySprite('succubus'),
};

/**
 * Check if sprite sheets are available for an enemy (attempts image load).
 * Returns true if the idle sheet exists, false otherwise.
 * Used by renderer to decide between SpriteAnimator and legacy img.
 */
export function hasSpriteSheets(enemyId) {
  const config = ENEMY_SPRITES[enemyId];
  if (!config || !config.sheets) return false;
  // We check via a cached flag set after first load attempt
  return config._sheetsVerified === true;
}

/**
 * Verify sprite sheet availability by attempting to load the idle sheet.
 * Sets _sheetsVerified flag on the config object.
 * @param {string} enemyId
 * @returns {Promise<boolean>}
 */
export function verifySpriteSheets(enemyId) {
  const config = ENEMY_SPRITES[enemyId];
  if (!config || !config.sheets) return Promise.resolve(false);
  if (config._sheetsVerified !== undefined) return Promise.resolve(config._sheetsVerified);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { config._sheetsVerified = true; resolve(true); };
    img.onerror = () => { config._sheetsVerified = false; resolve(false); };
    img.src = config.sheets.idle;
  });
}

// ─── RPS Weapon Icons (AI-generated) ────────────────────────────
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

// ─── Biome Backgrounds (CSS class names) ─────────────────────────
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
