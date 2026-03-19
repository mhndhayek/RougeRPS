// ComfyUI Batch Asset Generator for Rogue RPS
// Run with: node scripts/generate_assets.js

const http = require('http');
const fs = require('fs');
const path = require('path');

const COMFY_HOST = '127.0.0.1';
const COMFY_PORT = 8188;
const OUTPUT_DIR = path.join(__dirname, '..', 'assets');
const MODEL = 'counterfeitV30_v30.safetensors';

// Ensure output dir exists
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// ─── HTTP helpers ───────────────────────────────────────────────

function httpPost(path, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const req = http.request({ hostname: COMFY_HOST, port: COMFY_PORT, path, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    }, res => { let d = ''; res.on('data', c => d += c); res.on('end', () => resolve(JSON.parse(d))); });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function httpGet(path) {
  return new Promise((resolve, reject) => {
    http.get({ hostname: COMFY_HOST, port: COMFY_PORT, path }, res => {
      if (path.includes('/api/view')) {
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      } else {
        let d = ''; res.on('data', c => d += c); res.on('end', () => resolve(JSON.parse(d)));
      }
    }).on('error', reject);
  });
}

async function waitForImage(promptId) {
  for (let i = 0; i < 120; i++) {
    const history = await httpGet(`/api/history/${promptId}`);
    const entry = history[promptId];
    if (entry && entry.outputs) {
      for (const nodeId of Object.keys(entry.outputs)) {
        const imgs = entry.outputs[nodeId]?.images;
        if (imgs && imgs.length > 0) return imgs[0].filename;
      }
    }
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error(`Timeout waiting for ${promptId}`);
}

async function generate(name, prompt, negPrompt, width, height, seed) {
  const outFile = path.join(OUTPUT_DIR, `${name}.png`);
  if (fs.existsSync(outFile)) {
    console.log(`  ⏭ ${name} already exists, skipping`);
    return;
  }

  const workflow = {
    "3": { class_type: "KSampler", inputs: {
      seed, steps: 30, cfg: 7.5, sampler_name: "dpmpp_2m", scheduler: "karras", denoise: 1.0,
      model: ["4", 0], positive: ["6", 0], negative: ["7", 0], latent_image: ["5", 0]
    }},
    "4": { class_type: "CheckpointLoaderSimple", inputs: { ckpt_name: MODEL }},
    "5": { class_type: "EmptyLatentImage", inputs: { width, height, batch_size: 1 }},
    "6": { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["4", 1] }},
    "7": { class_type: "CLIPTextEncode", inputs: { text: negPrompt, clip: ["4", 1] }},
    "8": { class_type: "VAEDecode", inputs: { samples: ["3", 0], vae: ["4", 2] }},
    "9": { class_type: "SaveImage", inputs: { filename_prefix: `rps_${name}`, images: ["8", 0] }}
  };

  const result = await httpPost('/api/prompt', { prompt: workflow });
  if (result.error) { console.error(`  ✗ ${name}: ${result.error}`); return; }

  process.stdout.write(`  ⏳ ${name}...`);
  const filename = await waitForImage(result.prompt_id);
  const imageData = await httpGet(`/api/view?filename=${encodeURIComponent(filename)}&type=output`);
  fs.writeFileSync(outFile, imageData);
  console.log(` ✓ (${(imageData.length / 1024).toFixed(0)}KB)`);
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

// ─── Main Execution ─────────────────────────────────────────────

async function main() {
  console.log('🎮 Rogue RPS Asset Generator');
  console.log('============================\n');

  // Monsters (512x512)
  console.log(`🐉 Generating ${MONSTERS.length} monster sprites...`);
  for (const m of MONSTERS) {
    await generate(m.name, m.prompt, NEG_MONSTER, 512, 512, m.seed);
  }

  // Cards (512x512)
  console.log(`\n🃏 Generating ${CARDS.length} card icons...`);
  for (const c of CARDS) {
    await generate(c.name, c.prompt, NEG_ICON, 512, 512, c.seed);
  }

  // Abilities (512x512)
  console.log(`\n⚡ Generating ${ABILITIES.length} ability icons...`);
  for (const a of ABILITIES) {
    await generate(a.name, a.prompt, NEG_ICON, 512, 512, a.seed);
  }

  // Weapons (512x512)
  console.log(`\n⚔️ Generating ${WEAPONS.length} weapon variants...`);
  for (const w of WEAPONS) {
    await generate(w.name, w.prompt, NEG_ICON, 512, 512, w.seed);
  }

  // Player (512x512)
  console.log(`\n🧙 Generating player character...`);
  for (const p of PLAYER) {
    await generate(p.name, p.prompt, NEG_MONSTER, 512, 512, p.seed);
  }

  // Biomes (768x512 wide)
  console.log(`\n🏔️ Generating ${BIOMES.length} biome backgrounds...`);
  for (const b of BIOMES) {
    await generate(b.name, b.prompt, NEG_BG, 768, 512, b.seed);
  }

  // Summary
  const files = fs.readdirSync(OUTPUT_DIR).filter(f => f.endsWith('.png'));
  console.log(`\n✅ Done! ${files.length} assets in ${OUTPUT_DIR}`);
}

main().catch(err => { console.error('Fatal error:', err); process.exit(1); });
