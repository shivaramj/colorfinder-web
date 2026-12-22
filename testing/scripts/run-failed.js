const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { config } = require('../config/env');

function runFailed() {
  const masterPath = path.join(config.paths.reports, 'json/master-results.json');
  if (!fs.existsSync(masterPath)) {
    console.log('No master-results.json found. Run npm run test:all first.');
    return;
  }
  const master = JSON.parse(fs.readFileSync(masterPath, 'utf8'));
  const failed = (master.tests || []).filter((t) => t.status === 'FAILED');
  if (failed.length === 0) {
    console.log('No failed tests to rerun.');
    return;
  }
  const mochaBin = path.join(config.paths.root, 'node_modules/mocha/bin/mocha.js');
  const grep = failed.map((f) => f.id).join('|');
  console.log(`Rerunning ${failed.length} failed test(s): ${grep}`);
  const res = spawnSync(
    process.execPath,
    [mochaBin, 'tests/**/*.test.js', '--grep', grep, '--timeout', '60000', '--exit'],
    { cwd: config.paths.root, stdio: 'inherit' }
  );
  process.exitCode = res.status;
}

if (require.main === module) {
  runFailed();
}
