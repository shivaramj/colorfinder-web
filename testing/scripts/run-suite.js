const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { config } = require('../config/env');

const SUITE_MAP = {
  api: { label: 'Backend API', pattern: 'tests/api/**/*.test.js', timeout: 30000 },
  database: { label: 'Database', pattern: 'tests/database/**/*.test.js', timeout: 30000 },
  validation: { label: 'Validation', pattern: 'tests/validation/**/*.test.js', timeout: 30000 },
  authentication: { label: 'Authentication', pattern: 'tests/authentication/**/*.test.js', timeout: 30000 },
  integration: { label: 'Integration', pattern: 'tests/integration/**/*.test.js', timeout: 45000 },
  security: { label: 'Security', pattern: 'tests/security/**/*.test.js', timeout: 30000 },
  performance: { label: 'Performance', pattern: 'tests/performance/**/*.test.js', timeout: 240000 },
  reliability: { label: 'Reliability', pattern: 'tests/reliability/**/*.test.js', timeout: 45000 },
  ai: { label: 'AI / TFLite', pattern: 'tests/ai/**/*.test.js', timeout: 45000 },
  web: { label: 'Web Selenium', pattern: 'tests/web/**/*.test.js', timeout: 240000 },
  accessibility: { label: 'Accessibility', pattern: 'tests/accessibility/**/*.test.js', timeout: 60000 },
  android: { label: 'Android Appium', pattern: 'tests/android/**/*.test.js', timeout: 240000 },
};

const suiteKey = process.argv[2];
const suite = SUITE_MAP[suiteKey];
if (!suite) {
  console.error(`Unknown suite "${suiteKey}". Valid: ${Object.keys(SUITE_MAP).join(', ')}`);
  process.exit(1);
}

const jsonOut = path.join(config.paths.reports, 'json', `${suiteKey}.json`);
fs.mkdirSync(path.dirname(jsonOut), { recursive: true });

const mochaBin = path.join(config.paths.root, 'node_modules/mocha/bin/mocha.js');
const res = spawnSync(
  process.execPath,
  [
    mochaBin,
    suite.pattern,
    '--timeout',
    String(suite.timeout),
    '--reporter',
    'json',
    '--reporter-option',
    `output=${jsonOut}`,
    '--exit',
  ],
  { cwd: config.paths.root, encoding: 'utf8' }
);

if (fs.existsSync(jsonOut)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
    const passCount = (parsed.passes || []).length;
    const failCount = (parsed.failures || []).length;
    const pendCount = (parsed.pending || []).length;
    console.log(`[${suite.label}] PASS: ${passCount}, FAIL: ${failCount}, PENDING: ${pendCount}`);
    for (const f of parsed.failures || []) {
      console.log(`  FAIL: ${f.title} -> ${f.err?.message}`);
    }
  } catch {
    // ignore
  }
}

process.exitCode = res.status ?? 1;
