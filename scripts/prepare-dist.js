/**
 * scripts/prepare-dist.js
 * Prepares the production 'dist' directory for GitHub Pages deployment:
 * 1. Copies index.html (legacy dashboard v4.17) and .nojekyll
 * 2. Copies all frontend module scripts required by index.html (Lazada, Shopee, Tax, Silicone)
 * 3. Copies all assets from root 'assets/' to 'dist/assets/' without overwriting Vite chunks
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const distAssetsDir = path.join(distDir, 'assets');
const rootAssetsDir = path.join(rootDir, 'assets');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}
if (!fs.existsSync(distAssetsDir)) {
  fs.mkdirSync(distAssetsDir, { recursive: true });
}

// 1. Files required in dist/ root
const rootFiles = [
  'index.html',
  '.nojekyll',
  'shopee_orders_preloaded.js',
  'shopee_orders_preloaded.json',
  'shopee_summary_module.js',
  'lazada_summary_module.js',
  'marketplace_sale_adjust.js',
  'tax_analysis_module.js',
  'tax_filing_module.js',
  'silicone_kit_bom.js'
];

let copiedFiles = 0;
for (const file of rootFiles) {
  const src = path.join(rootDir, file);
  const dest = path.join(distDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
    copiedFiles++;
  } else {
    console.warn(`[prepare-dist] Warning: Source file not found: ${file}`);
  }
}
console.log(`[prepare-dist] Copied ${copiedFiles}/${rootFiles.length} root files to dist/`);

// 2. Assets required in dist/assets/
if (fs.existsSync(rootAssetsDir)) {
  const assets = fs.readdirSync(rootAssetsDir);
  let copiedAssets = 0;
  for (const asset of assets) {
    const src = path.join(rootAssetsDir, asset);
    const dest = path.join(distAssetsDir, asset);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dest);
      copiedAssets++;
    }
  }
  console.log(`[prepare-dist] Copied ${copiedAssets} asset files from assets/ to dist/assets/`);
}

console.log('[prepare-dist] Distribution bundle fully prepared for GitHub Pages deployment.');
