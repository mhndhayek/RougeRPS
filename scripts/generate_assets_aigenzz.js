// aigenZZ API Batch Asset Generator for Rogue RPS
// Run with: node scripts/generate_assets_aigenzz.js
// Requires: AIGENZZ_API_KEY environment variable

const https = require('https');
const fs = require('fs');
const path = require('path');

const API_HOST = 'prod.aicloudnetservices.com';
const API_PATH = '/api/external/create';
const API_KEY = process.env.AIGENZZ_API_KEY;
const OUTPUT_DIR = path.join(__dirname, '..', 'assets_raw');

if (!API_KEY) {
  console.error('Error: Set AIGENZZ_API_KEY environment variable.\nGet your key at https://aigenZZ.com/settings');
  process.exit(1);
}

// Ensure output dir exists
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ─── HTTP helpers ───────────────────────────────────────────────

function apiPost(body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = https.request({
      hostname: API_HOST, path: API_PATH, method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
        'x-api-key': API_KEY,
      }
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(d) }); }
        catch { resolve({ status: res.statusCode, body: d }); }
      });
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function downloadImage(url) {
  return new Promise((resolve, reject) => {
    const handler = (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        https.get(res.headers.location, handler).on('error', reject);
        return;
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    };
    https.get(url, handler).on('error', reject);
  });
}

// ─── Rate limiter (avoid hammering the API) ─────────────────────

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ─── Generate a single asset ────────────────────────────────────

let gemsRemaining = null;

async function generate(name, opts) {
  const outFile = path.join(OUTPUT_DIR, `${name}.jpg`);
  if (fs.existsSync(outFile)) {
    console.log(`  skip ${name} (exists)`);
    return;
  }

  const payload = {
    style:           opts.style    || 'Anime XL+',
    filter:          opts.filter   || 'Default',
    emotion:         opts.emotion  || 'Default',
    poses:           opts.poses    || 'Default',
    detail:          opts.detail   ?? 0,
    prompt:          opts.prompt,
    negative_prompt: opts.negPrompt || '',
    seed:            opts.seed     ?? -1,
    quality:         opts.quality  || 'Ultra',
    creativity:      opts.creativity ?? 50,
    image_size:      opts.size     || '512x512',
    restore_faces:   opts.restoreFaces || false,
  };

  process.stdout.write(`  gen ${name}...`);

  const res = await apiPost(payload);

  if (res.status === 401) {
    console.error('\n  ERROR: Invalid API key. Check your AIGENZZ_API_KEY.');
    process.exit(1);
  }
  if (res.status !== 200 || !res.body.image) {
    console.error(`\n  ERROR ${name}: status=${res.status}`, res.body);
    return;
  }

  gemsRemaining = res.body.gems;

  // Response image field is base64-encoded JPEG data
  const imageB64 = res.body.image;
  const imageData = Buffer.from(imageB64, 'base64');
  fs.writeFileSync(outFile, imageData);
  console.log(` ok (${(imageData.length / 1024).toFixed(0)}KB) [${gemsRemaining} gems left]`);

  // Small delay between requests
  await sleep(1500);
}

// ─── Shared negative prompts ────────────────────────────────────

const NEG_MONSTER = "text, letters, words, watermark, blurry, low quality, deformed, person, human face, realistic photo, multiple creatures, busy background, frame, border";
const NEG_ICON = "text, letters, words, watermark, blurry, low quality, deformed, person, human, face, body, anime character, realistic photo, multiple objects, busy background, frame, border";
const NEG_BG = "text, letters, words, watermark, blurry, low quality, deformed, people, characters, UI elements";

// ─── Monster Definitions ────────────────────────────────────────

const MONSTERS = [
  { name: "slime", prompt: "game creature icon, cute green slime monster, translucent jelly body, glowing eyes, dark dungeon background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1001 },
  { name: "rat", prompt: "game creature icon, giant grey rat monster, red glowing eyes, long whiskers, matted fur, dark dungeon background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1002 },
  { name: "bat", prompt: "game creature icon, large purple cave bat monster, spread wings, yellow glowing eyes, fangs, dark cave background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1003 },
  { name: "goblin", prompt: "game creature icon, green goblin warrior, pointed ears, evil grin, leather armor, holding dagger, dark forest background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1004 },
  { name: "skeleton", prompt: "game creature icon, undead skeleton warrior, glowing blue eye sockets, rusty sword, tattered cloak, dark crypt background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1005 },
  { name: "zombie", prompt: "game creature icon, rotting zombie, torn clothes, green decaying skin, glowing yellow eyes, dark graveyard background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1006 },
  { name: "dark_mage", prompt: "game creature icon, dark sorcerer, hooded purple robes, glowing magical staff, arcane energy swirling, dark tower background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1007 },
  { name: "orc", prompt: "game creature icon, massive green orc warrior, heavy battle armor, tusks, war paint, battle axe, dark fortress background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1008 },
  { name: "vampire", prompt: "game creature icon, pale vampire lord, red glowing eyes, flowing dark cape, sharp fangs, gothic castle background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1009 },
  { name: "dragon", prompt: "game creature icon, red fire dragon, massive wings spread, glowing orange eyes, breathing fire, scales, mountain peak background, single creature, fantasy RPG monster, centered, epic digital painting, highly detailed", seed: 1010 },
  { name: "wraith", prompt: "game creature icon, ghostly wraith spirit, translucent flowing robes, blue ethereal glow, hollow eyes, dark mist, haunted ruins background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1011 },
  { name: "golem", prompt: "game creature icon, massive stone golem, glowing runic cracks, moss covered, ancient rocky body, crystal eyes, dungeon background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1012 },
  { name: "harpy", prompt: "game creature icon, fierce harpy, woman with bird wings and talons, feathered body, sharp claws, stormy sky background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1013 },
  { name: "lich", prompt: "game creature icon, undead lich king, skeletal face, golden crown, glowing green necromantic energy, tattered royal robes, dark throne room background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1014 },
  { name: "demon_lord", prompt: "game creature icon, massive demon lord, red skin, curved horns, burning wings, hellfire aura, inferno background, single creature, fantasy RPG boss monster, centered, epic digital painting, highly detailed", seed: 1015 },
  { name: "ice_elemental", prompt: "game creature icon, ice elemental creature, crystalline frozen body, glowing blue core, ice shards floating, frozen tundra background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1016 },
  { name: "assassin", prompt: "game creature icon, shadow assassin, dark hooded figure, dual daggers, glowing red eyes under hood, smoke and shadows, dark alley background, single creature, fantasy RPG monster, centered, digital painting, highly detailed", seed: 1017 },
  { name: "chimera", prompt: "game creature icon, mythical chimera beast, lion head with goat and snake heads, wings, multiple animal parts merged, dark arena background, single creature, fantasy RPG boss monster, centered, digital painting, highly detailed", seed: 1018 },
  { name: "death_knight", prompt: "game creature icon, death knight, dark cursed armor, glowing purple visor, massive dark sword, undead aura, battlefield background, single creature, fantasy RPG boss monster, centered, epic digital painting, highly detailed", seed: 1019 },
  { name: "chaos_dragon", prompt: "game creature icon, chaos dragon, multi-colored scales shifting between purple and gold, multiple horns, reality-warping aura, void background with stars, single creature, fantasy RPG final boss, centered, epic digital painting, highly detailed", seed: 1020 },
];

// ─── Card Icons ─────────────────────────────────────────────────

const CARDS = [
  { name: "card_bomb", prompt: "simple game icon, round black bomb with lit fuse, sparks, explosion, dark background, centered, fantasy RPG item icon style, clean composition, single object", seed: 2001 },
  { name: "card_fireball", prompt: "simple game icon, blazing fireball, orange and red flames, magical fire spell, dark background, centered, fantasy RPG spell icon style, clean composition, single object", seed: 2002 },
  { name: "card_shield", prompt: "simple game icon, ornate golden shield with magical barrier, blue energy glow, dark background, centered, fantasy RPG item icon style, clean composition, single object", seed: 2003 },
  { name: "card_heal", prompt: "simple game icon, green healing potion bottle, glowing green cross, magical healing energy, dark background, centered, fantasy RPG item icon style, clean composition, single object", seed: 2004 },
  { name: "card_poison", prompt: "simple game icon, purple poison vial, dripping toxic liquid, skull symbol, green fumes, dark background, centered, fantasy RPG item icon style, clean composition, single object", seed: 2005 },
  { name: "card_mirror", prompt: "simple game icon, magical mirror, ornate frame, reflective surface with mystical glow, dark background, centered, fantasy RPG item icon style, clean composition, single object", seed: 2006 },
  { name: "card_double_edge", prompt: "simple game icon, double-edged glowing sword, red and blue energy, dual blade, dark background, centered, fantasy RPG weapon icon style, clean composition, single object", seed: 2007 },
  { name: "card_steal", prompt: "simple game icon, thief's gloved hand grabbing a glowing card, shadowy, dark background, centered, fantasy RPG skill icon style, clean composition, single object", seed: 2008 },
  { name: "card_predict", prompt: "simple game icon, glowing crystal ball, mystical third eye, purple divination energy, dark background, centered, fantasy RPG spell icon style, clean composition, single object", seed: 2009 },
  { name: "card_armor", prompt: "simple game icon, heavy plate armor chestpiece, metallic shine, defensive aura, dark background, centered, fantasy RPG item icon style, clean composition, single object", seed: 2010 },
];

// ─── Ability Icons ──────────────────────────────────────────────

const ABILITIES = [
  { name: "ability_power_strike", prompt: "simple game icon, glowing fist with red energy impact, power strike, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3001 },
  { name: "ability_iron_wall", prompt: "simple game icon, iron shield wall with blue defensive aura, fortress defense, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3002 },
  { name: "ability_combo_master", prompt: "simple game icon, chain of golden lightning bolts connected, combo streak, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3003 },
  { name: "ability_lucky", prompt: "simple game icon, four-leaf clover with golden sparkles, luck charm, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3004 },
  { name: "ability_life_steal", prompt: "simple game icon, red vampiric fangs draining green life energy, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3005 },
  { name: "ability_berserker", prompt: "simple game icon, red berserker rage aura, cracked fist, flames, fury, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3006 },
  { name: "ability_evasion", prompt: "simple game icon, ghostly afterimage dodge effect, wind trails, speed blur, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3007 },
  { name: "ability_thorns", prompt: "simple game icon, thorny vine shield with spikes, green and red, reflect damage, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3008 },
  { name: "ability_second_wind", prompt: "simple game icon, phoenix feather rising from ashes, golden revival glow, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3009 },
  { name: "ability_shield_wall", prompt: "simple game icon, magical energy shield dome, blue barrier, protective ward, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3010 },
  { name: "ability_poison_blade", prompt: "simple game icon, dagger dripping green poison, toxic blade, venomous, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3011 },
  { name: "ability_regeneration", prompt: "simple game icon, green healing heart, regeneration pulse, nature magic, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3012 },
  { name: "ability_critical_eye", prompt: "simple game icon, glowing red eye with crosshair, critical hit targeting, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3013 },
  { name: "ability_gold_rush", prompt: "simple game icon, pile of gold coins with golden glow, treasure, fortune, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3014 },
  { name: "ability_elemental_mastery", prompt: "simple game icon, four elemental orbs (fire, ice, lightning, shadow) orbiting, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3015 },
  { name: "ability_deflection", prompt: "simple game icon, sword deflecting an arrow with sparks, parry, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3016 },
  { name: "ability_collector", prompt: "simple game icon, glowing treasure chest opening with magical items floating out, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3017 },
  { name: "ability_last_stand", prompt: "simple game icon, cracked but glowing golden armor, last stand defiance, determination aura, dark background, centered, fantasy RPG skill icon, clean, single object", seed: 3018 },
];

// ─── Base Weapons (non-elemental) ───────────────────────────────

const BASE_WEAPONS = [
  { name: "weapon_rock", prompt: "simple game icon, stone boulder, grey rock weapon, solid heavy stone, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4050 },
  { name: "weapon_paper", prompt: "simple game icon, magical scroll, parchment paper weapon, glowing runes on paper, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4051 },
  { name: "weapon_scissors", prompt: "simple game icon, sharp steel scissors blades, metallic sheen, scissors weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4052 },
];

// ─── Elemental Weapon Variants ──────────────────────────────────

const WEAPONS = [
  // Fire variants
  { name: "weapon_rock_fire", prompt: "simple game icon, flaming stone boulder on fire, molten cracks, fire rock weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4001 },
  { name: "weapon_paper_fire", prompt: "simple game icon, burning magical scroll on fire, flaming parchment, fire paper weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4002 },
  { name: "weapon_scissors_fire", prompt: "simple game icon, flaming red hot scissors blades, fire scissors weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4003 },
  // Ice variants
  { name: "weapon_rock_ice", prompt: "simple game icon, frozen ice crystal boulder, blue frost, icicles, ice rock weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4004 },
  { name: "weapon_paper_ice", prompt: "simple game icon, frozen scroll encased in ice crystals, frost paper weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4005 },
  { name: "weapon_scissors_ice", prompt: "simple game icon, ice crystal scissor blades, frozen blue, ice scissors weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4006 },
  // Thunder variants
  { name: "weapon_rock_thunder", prompt: "simple game icon, electrified stone boulder, yellow lightning crackling, thunder rock weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4007 },
  { name: "weapon_paper_thunder", prompt: "simple game icon, scroll crackling with yellow electricity, lightning paper weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4008 },
  { name: "weapon_scissors_thunder", prompt: "simple game icon, electric scissors blades with lightning, yellow energy, thunder scissors weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4009 },
  // Shadow variants
  { name: "weapon_rock_shadow", prompt: "simple game icon, dark void stone boulder, purple shadow energy, dark matter, shadow rock weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4010 },
  { name: "weapon_paper_shadow", prompt: "simple game icon, dark shadow scroll, purple void energy, cursed parchment, shadow paper weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4011 },
  { name: "weapon_scissors_shadow", prompt: "simple game icon, shadow void scissors blades, purple dark energy, shadow scissors weapon, dark background, centered, fantasy RPG item icon, clean, single object", seed: 4012 },
];

// ─── Special Monsters ───────────────────────────────────────────

const SPECIAL_MONSTERS = [
  { name: "gold_goblin", prompt: "game creature icon, golden goblin, shimmering gold skin, jeweled crown, holding bag of gold coins, greedy grin, treasure hoard background, single creature, fantasy RPG rare monster, centered, digital painting, highly detailed", seed: 1050 },
];

// ─── NPCs / Shopkeepers ─────────────────────────────────────────

const NPCS = [
  { name: "shopkeeper_paladin", prompt: "game character portrait, friendly paladin shopkeeper, shining silver armor, warm smile, holy aura, shop counter with potions and weapons, fantasy RPG NPC, bust portrait, dark background, centered, digital painting, highly detailed", seed: 5010 },
  { name: "shopkeeper_monster_girl", prompt: "game character portrait, cute monster girl shopkeeper, horns and tail, friendly expression, apron over dress, shop counter with magical items, fantasy RPG NPC, bust portrait, dark background, centered, digital painting, highly detailed", seed: 5011 },
];

// ─── Player Character ───────────────────────────────────────────

const PLAYER = [
  { name: "player_hero", prompt: "game character portrait, young fantasy adventurer hero, determined expression, light armor, sword at side, glowing amulet, dark fantasy RPG protagonist, bust portrait, dark background, centered, digital painting, highly detailed", seed: 5001 },
];

// ─── Biome Backgrounds ─────────────────────────────────────────

const BIOMES = [
  { name: "biome_forest", prompt: "dark fantasy forest scene, ancient twisted trees, glowing mushrooms, misty atmosphere, moonlight filtering through canopy, dark green and purple tones, atmospheric game background, wide shot, no characters, digital painting, highly detailed", seed: 6001 },
  { name: "biome_cave", prompt: "underground crystal cave scene, glowing blue and purple crystals, stalactites and stalagmites, underground river, bioluminescent fungi, atmospheric game background, wide shot, no characters, digital painting, highly detailed", seed: 6002 },
  { name: "biome_ruins", prompt: "haunted ancient ruins scene, crumbling stone pillars, ghostly green mist, floating magical runes, overgrown with dark vines, moonlit, atmospheric game background, wide shot, no characters, digital painting, highly detailed", seed: 6003 },
  { name: "biome_fortress", prompt: "dark fortress interior scene, stone walls with torches, iron gates, ominous red glow, chains and weapons on walls, gothic architecture, atmospheric game background, wide shot, no characters, digital painting, highly detailed", seed: 6004 },
  { name: "biome_peak", prompt: "dragon mountain peak scene, volcanic rocky summit, lava flows, dark storm clouds, lightning, epic dramatic sky, red and orange glow, atmospheric game background, wide shot, no characters, digital painting, highly detailed", seed: 6005 },
];

// ─── Room Backgrounds (wide scene per monster) ─────────────────

const ROOMS = [
  { name: "room_slime", prompt: "dark dungeon room scene, slimy green puddles on stone floor, dripping walls, dim torchlight, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7001 },
  { name: "room_rat", prompt: "dark sewer room scene, rats nest, dirty stone tunnels, dim light, cobwebs, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7002 },
  { name: "room_bat", prompt: "dark cave chamber scene, stalactites, bat guano, dim blue bioluminescence, rocky ceiling, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7003 },
  { name: "room_goblin", prompt: "goblin camp room scene, crude wooden structures, campfire, stolen loot, dark forest clearing, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7004 },
  { name: "room_skeleton", prompt: "ancient crypt room scene, stone coffins, dusty bones scattered, cobwebs, flickering candles, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7005 },
  { name: "room_zombie", prompt: "dark graveyard scene, tombstones, freshly dug graves, fog, dead trees, moonlight, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7006 },
  { name: "room_dark_mage", prompt: "dark wizard tower interior, arcane circles on floor, floating spell books, purple magical energy, candles, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7007 },
  { name: "room_orc", prompt: "orc war camp scene, battle tents, weapon racks, war drums, burning braziers, dark fortress courtyard, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7008 },
  { name: "room_vampire", prompt: "gothic castle ballroom scene, red velvet curtains, ornate chandelier, dark marble floor, moonlight through stained glass, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7009 },
  { name: "room_dragon", prompt: "dragon lair scene, massive cave with treasure hoard, gold piles, scorched stone, lava glow, smoke, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7010 },
  { name: "room_wraith", prompt: "haunted ruins chamber scene, ghostly mist, broken pillars, ethereal blue glow, crumbling walls, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7011 },
  { name: "room_golem", prompt: "ancient stone workshop scene, runic carvings on walls, broken stone fragments, magical forge, glowing crystals, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7012 },
  { name: "room_harpy", prompt: "mountain cliff nest scene, high altitude rocky ledge, storm clouds, feathers scattered, wind-swept, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7013 },
  { name: "room_lich", prompt: "dark throne room scene, bone throne, necromantic green energy, skull pillars, tattered banners, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7014 },
  { name: "room_demon_lord", prompt: "infernal throne room scene, hellfire, lava pools, demonic statues, burning chains, dark red glow, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7015 },
  { name: "room_ice_elemental", prompt: "frozen cavern scene, ice crystals everywhere, frozen waterfall, blue frost glow, icicle ceiling, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7016 },
  { name: "room_assassin", prompt: "dark alley scene, shadowy back streets, rooftops, moonlight, smoke, wanted posters on walls, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7017 },
  { name: "room_chimera", prompt: "dark arena scene, stone colosseum, claw marks on walls, scattered bones, torches, blood stains, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7018 },
  { name: "room_death_knight", prompt: "cursed battlefield scene, broken swords in ground, dark storm sky, ghostly banners, scorched earth, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7019 },
  { name: "room_chaos_dragon", prompt: "void dimension scene, reality-warping space, floating rock platforms, purple and gold energy, stars and nebula, wide shot, atmospheric game final boss background, no characters, digital painting, highly detailed", seed: 7020 },
  { name: "room_gold_goblin", prompt: "treasure vault room scene, piles of gold coins, gem-encrusted chests, golden glow, marble pillars, wide shot, atmospheric game battle background, no characters, digital painting, highly detailed", seed: 7021 },
];

// ─── UI Backgrounds (tall/portrait) ─────────────────────────────

const UI_BACKGROUNDS = [
  { name: "camp_bg", prompt: "cozy adventurer campsite scene, campfire, bedrolls, cooking pot, starry night sky, forest edge, warm orange glow, atmospheric game menu background, no characters, tall portrait composition, digital painting, highly detailed", seed: 8001 },
  { name: "map_bg", prompt: "fantasy world map on aged parchment, mountains, forests, castles, rivers, compass rose, atmospheric game map background, top-down view, tall portrait composition, digital painting, highly detailed", seed: 8002 },
  { name: "ability_select_bg", prompt: "mystical skill altar scene, glowing rune circle on floor, floating magical orbs, purple energy pillars, dark temple interior, atmospheric game menu background, no characters, tall portrait composition, digital painting, highly detailed", seed: 8003 },
  { name: "settings_bg", prompt: "medieval workshop interior, gear mechanisms, scrolls and tools on workbench, warm candlelight, stone walls, atmospheric game settings background, no characters, tall portrait composition, digital painting, highly detailed", seed: 8004 },
  { name: "gameover_bg", prompt: "dark fallen battlefield scene, broken sword in ground, red stormy sky, ominous clouds, defeat atmosphere, dramatic lighting, atmospheric game over background, no characters, tall portrait composition, digital painting, highly detailed", seed: 8005 },
  { name: "victory_bg", prompt: "triumphant golden throne room scene, sunlight streaming in, golden banners, victory celebration atmosphere, warm golden glow, atmospheric game victory background, no characters, tall portrait composition, digital painting, highly detailed", seed: 8006 },
];

// ─── App Assets ─────────────────────────────────────────────────

const APP_ASSETS = [
  { name: "splash", prompt: "fantasy RPG game splash screen, epic dark fantasy scene, magical energy, sword and shield emblem, dramatic lighting, atmospheric, tall portrait composition, game title screen, digital painting, highly detailed", seed: 9001 },
  { name: "icon", prompt: "fantasy RPG game app icon, simple bold design, magical sword with glowing aura, dark background, clean centered composition, game icon style, digital painting, highly detailed", seed: 9002 },
];

// ─── Main Execution ─────────────────────────────────────────────

async function main() {
  console.log('Rogue RPS Asset Generator (aigenZZ API)');
  console.log('=======================================\n');

  const groups = [
    { label: 'monsters',        items: MONSTERS,         neg: NEG_MONSTER, style: 'Anime XL+',        size: '512x512' },
    { label: 'special monsters', items: SPECIAL_MONSTERS, neg: NEG_MONSTER, style: 'Anime XL+',        size: '512x512' },
    { label: 'card icons',      items: CARDS,            neg: NEG_ICON,    style: 'Illustration XL+', size: '512x512' },
    { label: 'abilities',       items: ABILITIES,        neg: NEG_ICON,    style: 'Illustration XL+', size: '512x512' },
    { label: 'base weapons',    items: BASE_WEAPONS,     neg: NEG_ICON,    style: 'Illustration XL+', size: '512x512' },
    { label: 'weapons',         items: WEAPONS,          neg: NEG_ICON,    style: 'Illustration XL+', size: '512x512' },
    { label: 'NPCs',            items: NPCS,             neg: NEG_MONSTER, style: 'Anime XL+',        size: '512x512' },
    { label: 'player',          items: PLAYER,           neg: NEG_MONSTER, style: 'Anime XL+',        size: '512x512' },
    { label: 'biomes',          items: BIOMES,           neg: NEG_BG,      style: 'Cinematic XL',     size: '768x512' },
    { label: 'room backgrounds', items: ROOMS,           neg: NEG_BG,      style: 'Cinematic XL',     size: '768x512' },
    { label: 'UI backgrounds',  items: UI_BACKGROUNDS,   neg: NEG_BG,      style: 'Cinematic XL',     size: '512x768' },
    { label: 'app assets',      items: APP_ASSETS,       neg: NEG_BG,      style: 'Cinematic XL',     size: '512x512' },
  ];

  let total = 0;
  for (const g of groups) {
    console.log(`\nGenerating ${g.items.length} ${g.label}...`);
    for (const item of g.items) {
      await generate(item.name, {
        prompt:    item.prompt,
        negPrompt: g.neg,
        seed:      item.seed,
        style:     g.style,
        size:      g.size,
      });
      total++;
    }
  }

  // Summary
  const files = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith('.jpg'));
  console.log(`\nDone! ${files.length} assets in ${OUTPUT_DIR}`);
  if (gemsRemaining !== null) console.log(`Gems remaining: ${gemsRemaining}`);
}

main().catch(err => { console.error('Fatal error:', err); process.exit(1); });
