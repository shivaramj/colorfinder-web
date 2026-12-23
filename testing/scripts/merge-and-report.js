const fs = require('fs');
const path = require('path');
const { config } = require('../config/env');
const { generateExcel } = require('./generate-excel');
const { generateHtml } = require('./generate-html');

const LABELS = {
  api: 'Backend API',
  database: 'Database',
  validation: 'Validation',
  authentication: 'Authentication',
  integration: 'Integration',
  security: 'Security',
  performance: 'Performance',
  reliability: 'Reliability',
  ai: 'AI / TFLite',
  web: 'Web Selenium',
  accessibility: 'Accessibility',
  android: 'Android Appium',
};

function extractId(title) {
  const m = String(title || '').match(/\b(WEB|AND|API|DB|INT|VAL|AUTH|SEC|PERF|ACC|REL|AI)-\d{3}\b/);
  return m ? m[0] : 'UNKNOWN';
}

function mapSuiteJson(suiteKey, parsed) {
  const label = LABELS[suiteKey] || suiteKey;
  const mapRecord = (t, status) => ({
    id: extractId(t.title),
    title: t.title,
    fullTitle: t.fullTitle,
    suite: suiteKey,
    category: label,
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
    suite: suiteKey,
    label,
    exitCode: (parsed.failures || []).length > 0 ? 1 : 0,
    stats: parsed.stats || {},
    tests,
  };
}

async function mergeAndReport() {
  const jsonDir = path.join(config.paths.reports, 'json');
  const masterPath = path.join(jsonDir, 'master-results.json');
  fs.mkdirSync(jsonDir, { recursive: true });

  const existing = fs.existsSync(masterPath)
    ? JSON.parse(fs.readFileSync(masterPath, 'utf8'))
    : { suites: [], tests: [], summary: {} };

  const suiteMap = new Map();
  for (const s of existing.suites || []) {
    suiteMap.set(s.suite, s);
  }

  for (const file of fs.readdirSync(jsonDir)) {
    if (!file.endsWith('.json') || file === 'master-results.json') continue;
    const key = file.replace(/\.json$/, '');
    if (!LABELS[key]) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(jsonDir, file), 'utf8'));
      const mapped = mapSuiteJson(key, parsed);
      const prev = suiteMap.get(key);
      if (
        mapped.tests.length > 0 &&
        (!prev || mapped.tests.length >= prev.tests.length || process.env.FORCE_OVERWRITE === 'true')
      ) {
        suiteMap.set(key, mapped);
        console.log(`Merged suite "${key}" (${mapped.tests.length} tests)`);
      } else if (prev && mapped.tests.length < prev.tests.length) {
        console.log(`Skipping stale "${key}" (${mapped.tests.length} < existing ${prev.tests.length} tests)`);
      }
    } catch (e) {
      console.warn(`Skipping ${file}: ${e.message}`);
    }
  }

  const suites = Array.from(suiteMap.values());
  const allTests = suites.flatMap((s) => s.tests || []);
  const passed = allTests.filter((t) => t.status === 'PASSED').length;
  const failed = allTests.filter((t) => t.status === 'FAILED').length;
  const blocked = allTests.filter((t) => t.status === 'BLOCKED').length;
  const skipped = allTests.filter((t) => t.status === 'SKIPPED').length;
  const executed = passed + failed;
  const uniqueDesignedCount = Math.max(existing.summary?.uniqueDesignedCount || 0, allTests.length);

  const summary = {
    generatedAt: new Date().toISOString(),
    uniqueDesignedCount,
    totalRecords: allTests.length,
    passed,
    failed,
    blocked,
    skipped,
    executed,
    passPercentage: executed > 0 ? Number(((passed / executed) * 100).toFixed(2)) : 0,
    coveragePercentage: uniqueDesignedCount > 0 ? Number(((executed / uniqueDesignedCount) * 100).toFixed(2)) : 0,
  };

  fs.writeFileSync(masterPath, JSON.stringify({ summary, suites, tests: allTests }, null, 2));
  await generateExcel();
  generateHtml();
  console.table(summary);
}

if (require.main === module) {
  mergeAndReport().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { mergeAndReport };
