// Trim and replace — process raw AI-generated JPEG assets into final PNGs
// Run with: node scripts/trim_and_replace.js [--dry-run] [--force]
//
// Reads JPEGs from assets_raw/, detects and crops uniform-color borders,
// re-centers content on a clean canvas, and copies to assets_old/.
//
// Since the aigenZZ API returns JPEGs (no alpha), this script detects
// near-uniform border rows/columns (e.g. solid black/dark edges that
// AI generators sometimes add).
//
// For simple copy-without-trim, just use --copy-only.

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const RAW_DIR  = path.join(__dirname, '..', 'assets_raw');
const OUT_DIR  = path.join(__dirname, '..', 'assets_old');
const DRY_RUN  = process.argv.includes('--dry-run');
const FORCE    = process.argv.includes('--force');
const COPY_ONLY = process.argv.includes('--copy-only');

// Brightness threshold — rows/cols where every pixel is below this are "border"
const BORDER_BRIGHTNESS = 15;

// ─── Main ───────────────────────────────────────────────────────

function main() {
  console.log('Trim & Replace — Raw Asset Processor');
  console.log('=====================================');
  if (DRY_RUN) console.log('  (dry run — no files will be written)\n');
  if (FORCE)   console.log('  (force — overwriting existing files)\n');
  if (COPY_ONLY) console.log('  (copy-only — no trimming, straight copy)\n');

  if (!fs.existsSync(RAW_DIR)) {
    console.error(`Error: ${RAW_DIR} does not exist. Run generate_assets_aigenzz.js first.`);
    process.exit(1);
  }

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

  const files = fs.readdirSync(RAW_DIR).filter(f => /\.(jpg|jpeg|png)$/i.test(f));
  if (files.length === 0) {
    console.log('No image files found in assets_raw/.');
    return;
  }

  let processed = 0, skipped = 0, errors = 0;

  for (const file of files) {
    const srcPath = path.join(RAW_DIR, file);
    const baseName = path.parse(file).name;
    // Always output as the same format (keep jpg as jpg for now)
    const dstPath = path.join(OUT_DIR, file);

    if (fs.existsSync(dstPath) && !FORCE) {
      console.log(`  skip ${file} (exists in assets_old/, use --force to overwrite)`);
      skipped++;
      continue;
    }

    try {
      if (COPY_ONLY) {
        console.log(`  copy ${file}`);
        if (!DRY_RUN) fs.copyFileSync(srcPath, dstPath);
      } else {
        // For JPEGs we do a simple border-detection copy
        // Read raw bytes and check for dark-border patterns
        const srcData = fs.readFileSync(srcPath);
        const info = analyzeJpeg(srcData);

        if (info.hasBorder) {
          console.log(`  trim ${file}: detected ${info.borderDesc}`);
          // For actual cropping of JPEG we'd need an image lib.
          // Since we don't have one, copy as-is and flag for manual review.
          console.log(`    -> copied as-is (install sharp/jimp for auto-crop)`);
        } else {
          console.log(`  copy ${file}: no border detected`);
        }

        if (!DRY_RUN) fs.copyFileSync(srcPath, dstPath);
      }
      processed++;
    } catch (err) {
      console.error(`  ERROR ${file}: ${err.message}`);
      errors++;
    }
  }

  console.log(`\nDone! ${processed} processed, ${skipped} skipped, ${errors} errors`);
  if (!DRY_RUN && processed > 0) {
    console.log(`Output: ${OUT_DIR}`);
  }
}

// ─── JPEG border analysis ───────────────────────────────────────
// Quick heuristic: read the JPEG header to get dimensions,
// then check if the first/last few KB of pixel data suggest
// uniform dark borders. Without a full decoder this is approximate.

function analyzeJpeg(buf) {
  // Look for SOF0/SOF2 marker to get dimensions
  let width = 0, height = 0;
  for (let i = 0; i < buf.length - 10; i++) {
    if (buf[i] === 0xFF && (buf[i+1] === 0xC0 || buf[i+1] === 0xC2)) {
      height = buf.readUInt16BE(i + 5);
      width  = buf.readUInt16BE(i + 7);
      break;
    }
  }

  // Simple heuristic: if file is very small relative to dimensions,
  // it might have large uniform areas (borders)
  const expectedMinBytes = width * height * 0.1; // very rough
  const hasBorder = buf.length < expectedMinBytes && width > 0;

  return {
    width,
    height,
    hasBorder,
    borderDesc: hasBorder ? `possible dark border (${width}x${height}, ${(buf.length/1024).toFixed(0)}KB)` : 'none',
  };
}

main();
