#!/usr/bin/env python3
"""
ComfyUI Asset Generator for Rogue RPS
======================================
Generates game art assets via a local ComfyUI server.

Prerequisites:
  1. ComfyUI running with --listen 0.0.0.0
  2. Fix the tqdm flush bug in ComfyUI/app/logger.py:
       def flush(self):
           try:
               super().flush()
           except OSError:
               pass
  3. An anime checkpoint (counterfeitV30 or anyloraCheckpoint)

Usage:
  python generate_assets.py                          # Generate all assets
  python generate_assets.py --only shopkeeper        # Generate only shopkeeper
  python generate_assets.py --list                   # List available assets
  python generate_assets.py --server 192.168.0.185   # Custom server IP
  python generate_assets.py --checkpoint "myModel.safetensors"
"""

import argparse
import json
import os
import sys
import time
import urllib.request
import urllib.error

# ─── Configuration ────────────────────────────────────────────────────

DEFAULT_SERVER = "192.168.0.185"
DEFAULT_PORT = 8188
DEFAULT_CHECKPOINT = "counterfeitV30_v30.safetensors"
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")

# ─── Asset Definitions ───────────────────────────────────────────────
# Each asset has: filename, prompt, negative_prompt, size, steps, cfg, seed

ASSETS = {
    # ── Shopkeepers ──────────────────────────────────────────────────
    "shopkeeper_lilith": {
        "filename": "shopkeeper_monster_girl.png",
        "prompt": (
            "masterpiece, best quality, 1girl, succubus, vampire queen, "
            "dark crimson red and deep purple color scheme, small curved black horns, "
            "fangs visible in sly seductive smile, glowing red eyes, pale porcelain skin, "
            "long flowing dark purple hair, low-cut dark gothic dress, bat wing accessories, "
            "holding a glowing dark red magical orb, shelves of dark potions and cursed "
            "artifacts and skulls behind her, dark dungeon shop interior, portrait, "
            "upper body, dark fantasy RPG game art style, moody dramatic lighting, "
            "dark background, red and purple color palette"
        ),
        "negative": (
            "lowres, bad anatomy, bad hands, text, error, missing fingers, "
            "worst quality, low quality, jpeg artifacts, signature, watermark, blurry, "
            "golden color scheme, bright colors, yellow, paladin, holy, light theme, "
            "white background, cheerful, cute, chibi"
        ),
        "width": 512,
        "height": 512,
        "steps": 30,
        "cfg": 7.5,
        "seed": 66642,
    },
    "shopkeeper_paladin": {
        "filename": "shopkeeper_paladin.png",
        "prompt": (
            "masterpiece, best quality, 1boy, handsome paladin knight, "
            "golden and white color scheme, shining holy armor, silver hair, "
            "golden eyes, noble expression, holding a radiant golden staff, "
            "holy light emanating, divine shop interior with sacred relics, "
            "portrait, upper body, dark fantasy RPG game art style, "
            "dramatic holy lighting, golden aura"
        ),
        "negative": (
            "lowres, bad anatomy, bad hands, text, error, missing fingers, "
            "worst quality, low quality, jpeg artifacts, signature, watermark, blurry, "
            "dark theme, evil, demonic, red eyes, feminine"
        ),
        "width": 512,
        "height": 512,
        "steps": 30,
        "cfg": 7.5,
        "seed": 11111,
    },

    # ── Enemy Portraits ──────────────────────────────────────────────
    "slime": {
        "filename": "slime.png",
        "prompt": (
            "masterpiece, best quality, green slime monster, glowing yellow eyes, "
            "gelatinous body, bioluminescent, dark cave background, "
            "dark fantasy RPG creature art, game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, human",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1001,
    },
    "rat": {
        "filename": "rat.png",
        "prompt": (
            "masterpiece, best quality, giant rat monster, beady glowing red eyes, "
            "matted dark fur, sharp teeth and claws, dark dungeon sewer background, "
            "dark fantasy RPG creature art, game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute, pet",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1002,
    },
    "bat": {
        "filename": "bat.png",
        "prompt": (
            "masterpiece, best quality, giant cave bat monster, dark leathery wings spread, "
            "glowing red eyes, sharp fangs, dark cave background with stalactites, "
            "dark fantasy RPG creature art, game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1003,
    },
    "goblin": {
        "filename": "goblin.png",
        "prompt": (
            "masterpiece, best quality, goblin warrior, green skin, pointy ears, "
            "armed with rusty dagger, menacing grin, leather armor, "
            "dark forest dungeon background, dark fantasy RPG creature art, "
            "game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1004,
    },
    "skeleton": {
        "filename": "skeleton.png",
        "prompt": (
            "masterpiece, best quality, skeleton knight boss, full plate armor, "
            "glowing blue eyes in skull, wielding ancient sword and shield, "
            "cursed dark aura, dark dungeon throne room background, "
            "dark fantasy RPG boss art, game art style, epic dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute",
        "width": 512, "height": 512, "steps": 30, "cfg": 7.5, "seed": 1005,
    },
    "zombie": {
        "filename": "zombie.png",
        "prompt": (
            "masterpiece, best quality, undead zombie warrior, rotting flesh, "
            "tattered armor, glowing green eyes, shambling pose, "
            "dark ruins background with fog, dark fantasy RPG creature art, "
            "game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1006,
    },
    "dark_mage": {
        "filename": "dark_mage.png",
        "prompt": (
            "masterpiece, best quality, dark mage sorcerer, hooded dark robes, "
            "glowing purple magical energy in hands, sinister expression, "
            "ancient forbidden tomes floating, dark ritual chamber background, "
            "dark fantasy RPG creature art, game art style, dramatic purple lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1007,
    },
    "orc": {
        "filename": "orc.png",
        "prompt": (
            "masterpiece, best quality, orc warlord, massive muscular green body, "
            "war paint, heavy plate armor, wielding huge war axe, tusks, "
            "battle scarred, dark fortress background, "
            "dark fantasy RPG creature art, game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute, small",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1008,
    },
    "vampire": {
        "filename": "vampire.png",
        "prompt": (
            "masterpiece, best quality, vampire lord, pale aristocratic face, "
            "glowing red eyes, sharp fangs, elegant dark red and black noble clothes, "
            "dark cape, blood red aura, gothic castle interior background, "
            "dark fantasy RPG creature art, game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1009,
    },
    "dragon": {
        "filename": "dragon.png",
        "prompt": (
            "masterpiece, best quality, ancient dragon boss, massive red scales, "
            "huge wings spread, breathing fire, glowing orange eyes, "
            "volcanic mountain lair background, molten lava, "
            "dark fantasy RPG boss art, game art style, epic dramatic fire lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute, small, baby",
        "width": 512, "height": 512, "steps": 30, "cfg": 7.5, "seed": 1010,
    },
    "wraith": {
        "filename": "wraith.png",
        "prompt": (
            "masterpiece, best quality, ghostly wraith specter, ethereal translucent body, "
            "flowing tattered dark robes, glowing white eyes, spectral chains, "
            "dark haunted corridor background with fog, "
            "dark fantasy RPG creature art, game art style, eerie blue lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1011,
    },
    "golem": {
        "filename": "golem.png",
        "prompt": (
            "masterpiece, best quality, stone golem, massive rock body, "
            "glowing rune carvings, ancient moss covered, cracked stone texture, "
            "huge fists, dark underground ruins background, "
            "dark fantasy RPG creature art, game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, small",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1012,
    },
    "harpy": {
        "filename": "harpy.png",
        "prompt": (
            "masterpiece, best quality, harpy monster, bird woman hybrid, "
            "large dark feathered wings, sharp talons, fierce predatory expression, "
            "feathered body, dark stormy sky background, "
            "dark fantasy RPG creature art, game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, nsfw",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1013,
    },
    "lich": {
        "filename": "lich.png",
        "prompt": (
            "masterpiece, best quality, lich undead sorcerer, skeletal face under hood, "
            "glowing green eyes, dark ornate robes, holding a glowing phylactery, "
            "necromantic green energy, dark throne room background, "
            "dark fantasy RPG creature art, game art style, dramatic green lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1014,
    },
    "demon_lord": {
        "filename": "demon_lord.png",
        "prompt": (
            "masterpiece, best quality, demon lord boss, large curved horns, "
            "red skin, burning hellfire wings, muscular imposing body, "
            "dark ornate demonic armor, hellfire in hands, "
            "hell throne room background with lava and flames, "
            "dark fantasy RPG boss art, game art style, epic dramatic fire lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute, small",
        "width": 512, "height": 512, "steps": 30, "cfg": 7.5, "seed": 1015,
    },
    "ice_elemental": {
        "filename": "ice_elemental.png",
        "prompt": (
            "masterpiece, best quality, ice elemental creature, crystalline frozen body, "
            "glowing icy blue core, jagged ice shards, frost aura, "
            "frozen cavern background with icicles, "
            "dark fantasy RPG creature art, game art style, cold blue lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, fire, warm",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1016,
    },
    "assassin": {
        "filename": "assassin.png",
        "prompt": (
            "masterpiece, best quality, shadow assassin ninja, all black outfit, "
            "glowing purple eyes visible under mask, dual wielding shadow daggers, "
            "dark smoke and shadows swirling, dark void background, "
            "dark fantasy RPG creature art, game art style, dramatic shadow lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1017,
    },
    "chimera": {
        "filename": "chimera.png",
        "prompt": (
            "masterpiece, best quality, chimera monster, lion head with mane, "
            "goat head, snake tail, multiple heads, muscular beast body, "
            "dark arena background, dark fantasy RPG creature art, "
            "game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1018,
    },
    "death_knight": {
        "filename": "death_knight.png",
        "prompt": (
            "masterpiece, best quality, death knight, dark cursed full plate armor, "
            "glowing red eyes through visor, wielding massive dark greatsword, "
            "dark unholy aura, dark fortress battlefield background, "
            "dark fantasy RPG creature art, game art style, dramatic dark lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1019,
    },
    "chaos_dragon": {
        "filename": "chaos_dragon.png",
        "prompt": (
            "masterpiece, best quality, chaos dragon final boss, enormous multi-colored "
            "iridescent scales shifting between purple red and black, multiple horns, "
            "reality-warping aura, chaotic energy swirling, cosmic void background, "
            "dark fantasy RPG final boss art, game art style, epic dramatic cosmic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality, cute, small, baby",
        "width": 512, "height": 512, "steps": 35, "cfg": 8.0, "seed": 1020,
    },
    "gold_goblin": {
        "filename": "gold_goblin.png",
        "prompt": (
            "masterpiece, best quality, golden goblin, glittering gold skin, "
            "impressive sideburns, hoarding piles of gold coins and treasure, "
            "mischievous greedy grin, wearing gold jewelry, "
            "treasure vault background, dark fantasy RPG creature art, "
            "game art style, dramatic golden lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 1021,
    },

    # ── Player Hero ──────────────────────────────────────────────────
    "player_hero": {
        "filename": "player_hero.png",
        "prompt": (
            "masterpiece, best quality, young adventurer hero, determined expression, "
            "light armor and cape, sword at side, heroic pose, "
            "dungeon entrance background, dark fantasy RPG hero art, "
            "game art style, dramatic lighting"
        ),
        "negative": "lowres, text, watermark, signature, blurry, worst quality",
        "width": 512, "height": 512, "steps": 25, "cfg": 7.0, "seed": 2001,
    },
}

# ─── ComfyUI API Helpers ─────────────────────────────────────────────

def build_workflow(asset, checkpoint):
    """Build a ComfyUI workflow for generating a single image."""
    return {
        "prompt": {
            "1": {
                "class_type": "CheckpointLoaderSimple",
                "inputs": {"ckpt_name": checkpoint},
            },
            "2": {
                "class_type": "CLIPTextEncode",
                "inputs": {"text": asset["prompt"], "clip": ["1", 1]},
            },
            "3": {
                "class_type": "CLIPTextEncode",
                "inputs": {"text": asset["negative"], "clip": ["1", 1]},
            },
            "4": {
                "class_type": "EmptyLatentImage",
                "inputs": {
                    "width": asset["width"],
                    "height": asset["height"],
                    "batch_size": 1,
                },
            },
            "5": {
                "class_type": "KSampler",
                "inputs": {
                    "model": ["1", 0],
                    "positive": ["2", 0],
                    "negative": ["3", 0],
                    "latent_image": ["4", 0],
                    "seed": asset["seed"],
                    "steps": asset["steps"],
                    "cfg": asset["cfg"],
                    "sampler_name": "euler",
                    "scheduler": "karras",
                    "denoise": 1.0,
                },
            },
            "6": {
                "class_type": "VAEDecode",
                "inputs": {"samples": ["5", 0], "vae": ["1", 2]},
            },
            "7": {
                "class_type": "SaveImage",
                "inputs": {
                    "images": ["6", 0],
                    "filename_prefix": "rps_asset",
                },
            },
        }
    }


def api_request(server, port, path, data=None):
    """Make a request to the ComfyUI API."""
    url = f"http://{server}:{port}{path}"
    if data is not None:
        req = urllib.request.Request(
            url,
            data=json.dumps(data).encode("utf-8"),
            headers={"Content-Type": "application/json"},
        )
    else:
        req = urllib.request.Request(url)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.URLError as e:
        print(f"  ERROR: Cannot reach ComfyUI at {url}: {e}")
        return None


def wait_for_completion(server, port, prompt_id, timeout=120):
    """Poll ComfyUI history until the job completes."""
    start = time.time()
    while time.time() - start < timeout:
        time.sleep(2)
        result = api_request(server, port, f"/history/{prompt_id}")
        if result and prompt_id in result:
            return result[prompt_id]
    return None


def download_image(server, port, filename, subfolder, dest_path):
    """Download a generated image from ComfyUI."""
    url = f"http://{server}:{port}/view?filename={filename}&subfolder={subfolder}&type=output"
    try:
        urllib.request.urlretrieve(url, dest_path)
        return True
    except Exception as e:
        print(f"  ERROR downloading: {e}")
        return False


# ─── Main ─────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(description="Generate Rogue RPS assets via ComfyUI")
    parser.add_argument("--server", default=DEFAULT_SERVER, help=f"ComfyUI server IP (default: {DEFAULT_SERVER})")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help=f"ComfyUI server port (default: {DEFAULT_PORT})")
    parser.add_argument("--checkpoint", default=DEFAULT_CHECKPOINT, help=f"Checkpoint model (default: {DEFAULT_CHECKPOINT})")
    parser.add_argument("--only", nargs="+", help="Generate only specific assets (by key name)")
    parser.add_argument("--list", action="store_true", help="List all available assets")
    parser.add_argument("--no-overwrite", action="store_true", help="Skip assets that already exist")
    parser.add_argument("--output", default=OUTPUT_DIR, help=f"Output directory (default: {OUTPUT_DIR})")
    parser.add_argument("--timeout", type=int, default=120, help="Timeout per image in seconds (default: 120)")
    args = parser.parse_args()

    if args.list:
        print("Available assets:")
        for key, asset in ASSETS.items():
            exists = "EXISTS" if os.path.exists(os.path.join(args.output, asset["filename"])) else "MISSING"
            print(f"  {key:25s} -> {asset['filename']:35s} [{exists}]")
        return

    # Check server connectivity
    print(f"Connecting to ComfyUI at {args.server}:{args.port}...")
    stats = api_request(args.server, args.port, "/system_stats")
    if not stats:
        print("FATAL: Cannot reach ComfyUI server. Make sure it's running with --listen 0.0.0.0")
        sys.exit(1)
    gpu = stats.get("devices", [{}])[0]
    print(f"  Connected! GPU: {gpu.get('name', 'unknown')}")
    print(f"  VRAM: {gpu.get('vram_free', 0) / 1e9:.1f} GB free / {gpu.get('vram_total', 0) / 1e9:.1f} GB total")
    print(f"  Checkpoint: {args.checkpoint}")
    print()

    # Determine which assets to generate
    if args.only:
        to_generate = {k: v for k, v in ASSETS.items() if k in args.only}
        not_found = [k for k in args.only if k not in ASSETS]
        if not_found:
            print(f"WARNING: Unknown asset keys: {', '.join(not_found)}")
            print(f"  Use --list to see available assets")
    else:
        to_generate = ASSETS

    if not to_generate:
        print("No assets to generate.")
        return

    os.makedirs(args.output, exist_ok=True)

    success = 0
    failed = 0
    skipped = 0

    for key, asset in to_generate.items():
        dest_path = os.path.join(args.output, asset["filename"])

        if args.no_overwrite and os.path.exists(dest_path):
            print(f"[SKIP] {key} -> {asset['filename']} (already exists)")
            skipped += 1
            continue

        print(f"[GEN]  {key} -> {asset['filename']}...")

        # Submit workflow
        workflow = build_workflow(asset, args.checkpoint)
        result = api_request(args.server, args.port, "/prompt", workflow)
        if not result or "prompt_id" not in result:
            print(f"  FAILED to submit workflow")
            if result and "node_errors" in result:
                print(f"  Errors: {json.dumps(result['node_errors'], indent=2)}")
            failed += 1
            continue

        prompt_id = result["prompt_id"]
        print(f"  Submitted (id: {prompt_id}), waiting...")

        # Wait for completion
        history = wait_for_completion(args.server, args.port, prompt_id, args.timeout)
        if not history:
            print(f"  TIMEOUT after {args.timeout}s")
            failed += 1
            continue

        status = history.get("status", {}).get("status_str", "unknown")
        if status == "error":
            msgs = history.get("status", {}).get("messages", [])
            for m in msgs:
                if m[0] == "execution_error":
                    print(f"  ERROR: {m[1].get('exception_message', 'unknown')}")
                    print(f"  TIP: If OSError flush, fix ComfyUI/app/logger.py (see script header)")
            failed += 1
            continue

        # Download the image
        outputs = history.get("outputs", {})
        if "7" in outputs:
            images = outputs["7"].get("images", [])
            if images:
                img = images[0]
                ok = download_image(
                    args.server, args.port,
                    img["filename"], img.get("subfolder", ""),
                    dest_path,
                )
                if ok:
                    size = os.path.getsize(dest_path)
                    print(f"  OK! Saved to {dest_path} ({size / 1024:.0f} KB)")
                    success += 1
                else:
                    failed += 1
            else:
                print(f"  ERROR: No images in output")
                failed += 1
        else:
            print(f"  ERROR: No output node found")
            failed += 1

    print()
    print(f"Done! {success} generated, {failed} failed, {skipped} skipped")


if __name__ == "__main__":
    main()
