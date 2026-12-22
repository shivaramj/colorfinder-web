const fs = require('fs');
const path = require('path');
const { config } = require('../config/env');

function copyDirSync(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function setupIsolatedPhpBackend() {
  const src = config.paths.phpBackendSrc;
  const dest = config.paths.phpBackendIsolated;
  if (!fs.existsSync(src)) {
    throw new Error(`PHP backend source not found at ${src}`);
  }
  if (fs.existsSync(dest)) {
    fs.rmSync(dest, { recursive: true, force: true });
  }
  copyDirSync(src, dest);

  // Override DB_NAME in isolated copy ONLY to point to colorfinder_test
  const cfgPath = path.join(dest, 'config.php');
  let cfg = fs.readFileSync(cfgPath, 'utf8');
  cfg = cfg.replace("define('DB_NAME', 'colorfinder');", `define('DB_NAME', '${config.db.database}');`);
  fs.writeFileSync(cfgPath, cfg, 'utf8');

  // Copy color_lookup.json so lookup_color.php works in isolated test env
  const lookupSrc = path.join(config.paths.webRoot, 'public/data/color_lookup.json');
  if (fs.existsSync(lookupSrc)) {
    fs.copyFileSync(lookupSrc, path.join(dest, 'color_lookup.json'));
  }

  console.log(`Isolated PHP backend prepared at: ${dest} (DB: ${config.db.database})`);
}

if (require.main === module) {
  setupIsolatedPhpBackend();
}

module.exports = { setupIsolatedPhpBackend };
