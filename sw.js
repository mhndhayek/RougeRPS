const CACHE_NAME = 'rogue-rps-v20';
const ASSETS = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/css/atmosphere.css',
  '/js/main.js',
  '/js/game.js',
  '/js/renderer.js',
  '/js/sprites.js',
  '/js/biomes.js',
  '/js/weapons.js',
  '/js/drops.js',
  '/js/player.js',
  '/js/enemy.js',
  '/js/combat.js',
  '/js/abilities.js',
  '/js/cards.js',
  '/js/audio.js',
  '/js/music.js',
  '/js/settings.js',
  '/js/constants.js',
  '/js/detail-popup.js',
  '/js/shop.js',
  '/js/dungeon-map.js',
  '/js/character-creator.js',
  '/js/animation-controller.js',
  '/js/atmosphere.js',
  '/js/sprite-animator.js',
  '/manifest.json',
  '/icons/icon.svg',
  '/icons/icon-512.png',
  // Generated assets — prefer .jpg where available
  '/assets/splash.jpg',
  '/assets/player_hero.png',
  // Monsters (jpg replacements)
  '/assets/slime.jpg', '/assets/rat.jpg', '/assets/goblin.jpg',
  '/assets/skeleton.jpg', '/assets/zombie.jpg', '/assets/dark_mage.jpg', '/assets/orc.jpg',
  '/assets/vampire.jpg', '/assets/wraith.jpg',
  '/assets/lich.jpg', '/assets/demon_lord.jpg', '/assets/ice_elemental.jpg',
  '/assets/assassin.jpg', '/assets/chimera.jpg', '/assets/death_knight.jpg', '/assets/chaos_dragon.jpg',
  '/assets/gold_goblin.jpg',
  // Monsters (png only)
  '/assets/bat.png', '/assets/golem.png', '/assets/harpy.png', '/assets/dragon.png',
  // New enemies
  '/assets/skeleton_queen.jpg', '/assets/arcane_wizard.jpg',
  '/assets/necromancer.jpg', '/assets/succubus.jpg',
  // Weapons
  '/assets/weapon_rock.png', '/assets/weapon_paper.png', '/assets/weapon_scissors.png',
  '/assets/weapon_rock_fire.png', '/assets/weapon_paper_fire.png', '/assets/weapon_scissors_fire.png',
  '/assets/weapon_rock_ice.png', '/assets/weapon_paper_ice.png', '/assets/weapon_scissors_ice.png',
  '/assets/weapon_rock_thunder.png', '/assets/weapon_paper_thunder.png', '/assets/weapon_scissors_thunder.png',
  '/assets/weapon_rock_shadow.png', '/assets/weapon_paper_shadow.png', '/assets/weapon_scissors_shadow.png',
  // Cards (png originals)
  '/assets/card_bomb.png', '/assets/card_fireball.png', '/assets/card_shield.png',
  '/assets/card_heal.png', '/assets/card_mirror.png',
  '/assets/card_double_edge.png', '/assets/card_steal.png', '/assets/card_predict.png', '/assets/card_armor.png',
  // Cards (jpg replacements + new)
  '/assets/card_poison.jpg', '/assets/card_mirror.jpg', '/assets/card_predict.jpg',
  '/assets/card_death_mark.jpg', '/assets/card_sanctuary.jpg', '/assets/card_fireball_alt.jpg',
  // Abilities (mixed formats)
  '/assets/ability_power_strike.png', '/assets/ability_iron_wall.png', '/assets/ability_combo_master.png',
  '/assets/ability_lucky.png', '/assets/ability_berserker.png',
  '/assets/ability_thorns.png', '/assets/ability_second_wind.png',
  '/assets/ability_shield_wall.png', '/assets/ability_poison_blade.png', '/assets/ability_regeneration.png',
  '/assets/ability_critical_eye.png', '/assets/ability_elemental_mastery.png',
  '/assets/ability_deflection.png', '/assets/ability_collector.png',
  '/assets/ability_evasion.jpg', '/assets/ability_gold_rush.jpg',
  '/assets/ability_life_steal.jpg', '/assets/ability_last_stand.jpg',
  // Biomes (jpg replacements)
  '/assets/biome_forest.jpg', '/assets/biome_cave.jpg', '/assets/biome_ruins.jpg',
  '/assets/biome_fortress.jpg', '/assets/biome_peak.jpg',
  // Shopkeepers
  '/assets/shopkeeper_monster_girl.jpg', '/assets/shopkeeper_paladin.png',
  // Enemy room backgrounds (jpg)
  '/assets/room_slime.jpg', '/assets/room_rat.jpg', '/assets/room_bat.jpg', '/assets/room_goblin.jpg',
  '/assets/room_skeleton.jpg', '/assets/room_dark_mage.jpg', '/assets/room_orc.jpg',
  '/assets/room_vampire.jpg', '/assets/room_dragon.jpg', '/assets/room_harpy.jpg',
  '/assets/room_lich.jpg', '/assets/room_demon_lord.jpg', '/assets/room_ice_elemental.jpg',
  '/assets/room_assassin.jpg', '/assets/room_chimera.jpg', '/assets/room_death_knight.jpg',
  '/assets/room_wraith.jpg',
  // Room backgrounds (png only)
  '/assets/room_chaos_dragon.png', '/assets/room_golem.png',
  '/assets/room_zombie.png',
  // New enemy rooms
  '/assets/room_skeleton_queen.jpg', '/assets/room_arcane_wizard.jpg',
  '/assets/room_necromancer.jpg', '/assets/room_succubus.jpg',
  // Screen backgrounds
  '/assets/map_bg.jpg', '/assets/camp_bg.png', '/assets/ability_select_bg.jpg',
  '/assets/gameover_bg.jpg', '/assets/victory_bg.png', '/assets/settings_bg.jpg',
  // Shop item art
  '/assets/item_heal_potion.jpg', '/assets/item_heal_stone.jpg',
  '/assets/item_shield.jpg', '/assets/item_bomb.jpg', '/assets/item_card_poison.jpg',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
