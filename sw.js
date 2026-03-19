const CACHE_NAME = 'rogue-rps-v19';
const ASSETS = [
  '/',
  '/index.html',
  '/css/styles.css',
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
  '/manifest.json',
  '/icons/icon.svg',
  '/icons/icon-512.png',
  // Generated assets
  '/assets/splash.png',
  '/assets/player_hero.png',
  // Monsters
  '/assets/slime.png', '/assets/rat.png', '/assets/bat.png', '/assets/goblin.png',
  '/assets/skeleton.png', '/assets/zombie.png', '/assets/dark_mage.png', '/assets/orc.png',
  '/assets/vampire.png', '/assets/dragon.png', '/assets/wraith.png', '/assets/golem.png',
  '/assets/harpy.png', '/assets/lich.png', '/assets/demon_lord.png', '/assets/ice_elemental.png',
  '/assets/assassin.png', '/assets/chimera.png', '/assets/death_knight.png', '/assets/chaos_dragon.png',
  // Weapons
  '/assets/weapon_rock.png', '/assets/weapon_paper.png', '/assets/weapon_scissors.png',
  '/assets/weapon_rock_fire.png', '/assets/weapon_paper_fire.png', '/assets/weapon_scissors_fire.png',
  '/assets/weapon_rock_ice.png', '/assets/weapon_paper_ice.png', '/assets/weapon_scissors_ice.png',
  '/assets/weapon_rock_thunder.png', '/assets/weapon_paper_thunder.png', '/assets/weapon_scissors_thunder.png',
  '/assets/weapon_rock_shadow.png', '/assets/weapon_paper_shadow.png', '/assets/weapon_scissors_shadow.png',
  // Cards
  '/assets/card_bomb.png', '/assets/card_fireball.png', '/assets/card_shield.png',
  '/assets/card_heal.png', '/assets/card_poison.png', '/assets/card_mirror.png',
  '/assets/card_double_edge.png', '/assets/card_steal.png', '/assets/card_predict.png', '/assets/card_armor.png',
  // Abilities
  '/assets/ability_power_strike.png', '/assets/ability_iron_wall.png', '/assets/ability_combo_master.png',
  '/assets/ability_lucky.png', '/assets/ability_life_steal.png', '/assets/ability_berserker.png',
  '/assets/ability_evasion.png', '/assets/ability_thorns.png', '/assets/ability_second_wind.png',
  '/assets/ability_shield_wall.png', '/assets/ability_poison_blade.png', '/assets/ability_regeneration.png',
  '/assets/ability_critical_eye.png', '/assets/ability_gold_rush.png', '/assets/ability_elemental_mastery.png',
  '/assets/ability_deflection.png', '/assets/ability_collector.png', '/assets/ability_last_stand.png',
  // Biomes
  '/assets/biome_forest.png', '/assets/biome_cave.png', '/assets/biome_ruins.png',
  '/assets/biome_fortress.png', '/assets/biome_peak.png',
  // Shopkeepers
  '/assets/shopkeeper_monster_girl.png', '/assets/shopkeeper_paladin.png',
  // Enemy room backgrounds
  '/assets/room_slime.png', '/assets/room_rat.png', '/assets/room_bat.png', '/assets/room_goblin.png',
  '/assets/room_skeleton.png', '/assets/room_zombie.png', '/assets/room_dark_mage.png', '/assets/room_orc.png',
  '/assets/room_vampire.png', '/assets/room_dragon.png', '/assets/room_wraith.png', '/assets/room_golem.png',
  '/assets/room_harpy.png', '/assets/room_lich.png', '/assets/room_demon_lord.png', '/assets/room_ice_elemental.png',
  '/assets/room_assassin.png', '/assets/room_chimera.png', '/assets/room_death_knight.png', '/assets/room_chaos_dragon.png',
  '/assets/gold_goblin.png', '/assets/room_gold_goblin.png',
  // Screen backgrounds
  '/assets/map_bg.png', '/assets/camp_bg.png', '/assets/ability_select_bg.png',
  '/assets/gameover_bg.png', '/assets/victory_bg.png', '/assets/settings_bg.png',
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
