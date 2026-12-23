const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { config } = require('../config/env');
const { verifyCoverage } = require('./verify-coverage');
const { generateExcel } = require('./generate-excel');
const { generateHtml } = require('./generate-html');

const SUITES = [
  { key: 'api', label: 'Backend API', pattern: 'tests/api/**/*.test.js', timeout: 30000 },
  { key: 'database', label: 'Database', pattern: 'tests/database/**/*.test.js', timeout: 30000 },
  { key: 'validation', label: 'Validation', pattern: 'tests/validation/**/*.test.js', timeout: 30000 },
  { key: 'authentication', label: 'Authentication', pattern: 'tests/authentication/**/*.test.js', timeout: 30000 },
  { key: 'integration', label: 'Integration', pattern: 'tests/integration/**/*.test.js', timeout: 45000 },
  { key: 'security', label: 'Security', pattern: 'tests/security/**/*.test.js', timeout: 30000 },
  { key: 'performance', label: 'Performance', pattern: 'tests/performance/**/*.test.js', timeout: 240000 },
  { key: 'reliability', label: 'Reliability', pattern: 'tests/reliability/**/*.test.js', timeout: 45000 },
  { key: 'ai', label: 'AI / TFLite', pattern: 'tests/ai/**/*.test.js', timeout: 45000 },
  { key: 'web', label: 'Web Selenium', pattern: 'tests/web/**/*.test.js', timeout: 240000 },
  { key: 'accessibility', label: 'Accessibility', pattern: 'tests/accessibility/**/*.test.js', timeout: 60000 },
  { key: 'android', label: 'Android Appium', pattern: 'tests/android/**/*.test.js', timeout: 240000 },
];

function extractId(title) {
  const m = String(title || '').match(/\b(WEB|AND|API|DB|INT|VAL|AUTH|SEC|PERF|ACC|REL|AI)-\d{3}\b/);
  return m ? m[0] : 'UNKNOWN';
}

function deriveStatus(test) {
  if (test.state === 'passed') return 'PASSED';
  if (test.state === 'failed') return 'FAILED';
  if (String(test.title || '').includes('BLOCKED:')) return 'BLOCKED';
  return 'SKIPPED';
}

function runSuite(suite) {
  const jsonOut = path.join(config.paths.reports, 'json', `${suite.key}.json`);
  const junitOut = path.join(config.paths.reports, 'junit', `${suite.key}.xml`);
  fs.mkdirSync(path.dirname(jsonOut), { recursive: true });
  fs.mkdirSync(path.dirname(junitOut), { recursive: true });

  console.log(`\n>>> Running suite: ${suite.label} (${suite.pattern})`);
  const mochaBin = path.join(config.paths.root, 'node_modules/mocha/bin/mocha.js');
  const res = spawnSync(
    process.execPath,
    [mochaBin, suite.pattern, '--timeout', String(suite.timeout), '--reporter', 'json', '--reporter-option', `output=${jsonOut}`, '--exit'],
    { cwd: config.paths.root, encoding: 'utf8' }
  );

  // Also emit JUnit XML
  spawnSync(
    process.execPath,
    [mochaBin, suite.pattern, '--timeout', String(suite.timeout), '--reporter', 'mocha-junit-reporter', '--reporter-option', `mochaFile=${junitOut}`, '--exit'],
    { cwd: config.paths.root, encoding: 'utf8' }
  );

  let parsed = { passes: [], failures: [], pending: [], stats: {} };
  if (fs.existsSync(jsonOut)) {
    try {
      parsed = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
    } catch {
      // ignore
    }
  }

  const mapRecord = (t, status) => ({
    id: extractId(t.title),
    title: t.title,
    fullTitle: t.fullTitle,
    suite: suite.key,
    category: suite.label,
    durationMs: t.duration || 0,
    status,
    error: t.err && t.err.message ? t.err.message : null,
    timestamp: new Date().toISOString(),
  });

  const tests = [
    ...(parsed.passes || []).map((t) => mapRecord(t, 'PASSED')),
    ...(parsed.failures || []).map((t) => mapRecord(t, 'FAILED')),
    ...(parsed.pending || []).map((t) =>
      mapRecord(t, String(t.title || '').includes('BLOCKED:') ? 'BLOCKED' : 'SKIPPED')
    ),
  ];

  return {
    suite: suite.key,
    label: suite.label,
    exitCode: res.status,
    stats: parsed.stats || {},
    tests,
  };
}

async function main() {
  const coverage = verifyCoverage();
  const suiteResults = [];
  const allTests = [];

  for (const s of SUITES) {
    const r = runSuite(s);
    suiteResults.push(r);
    allTests.push(...r.tests);
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    uniqueDesignedCount: coverage.total,
    totalRecords: allTests.length,
    passed: allTests.filter((t) => t.status === 'PASSED').length,
    failed: allTests.filter((t) => t.status === 'FAILED').length,
    blocked: allTests.filter((t) => t.status === 'BLOCKED').length,
    skipped: allTests.filter((t) => t.status === 'SKIPPED').length,
  };
  const executed = summary.passed + summary.failed;
  summary.executed = executed;
  summary.passPercentage = executed > 0 ? Number(((summary.passed / executed) * 100).toFixed(2)) : 0;
  summary.coveragePercentage = Number(((executed / coverage.total) * 100).toFixed(2));

  const masterPath = path.join(config.paths.reports, 'json/master-results.json');
  fs.writeFileSync(masterPath, JSON.stringify({ summary, suites: suiteResults, tests: allTests }, null, 2));

  await generateExcel();
  generateHtml();

  console.log('\n=== MASTER EXECUTION SUMMARY ===');
  console.table(summary);

  if (summary.failed > 0) {
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
